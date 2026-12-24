// `tables make`, typed (D4526, part 6): the design's section 3 and every row of its section 4, against the one stand-in of
// Microsoft in limits-tables-run.test.mjs. No browser. All names and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,realpathSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {id} from './fixtures.mjs'
import {madeKinds,privateStore,tablesStand} from './limits-local.mjs'
import {fingerprint} from './limits-lib.mjs'
import {liveReads} from './limits-live.mjs'
import {listMark,tableSteps} from './limits-shapes.mjs'
import {moment} from './limits-looks.test.mjs'
import {admin,busy,done,double,failed,forms,lastOf,Microsoft,minute,no,place,setTables,standing,stopped,taken,upTo,whileClosing} from './limits-tables-run.test.mjs'

// Killed at each point of a good run, then the word again (the second list's: limits-tables-run-cut.test.mjs).
export async function killed(form) {
  const m=new Microsoft({form})
  await m.run('make')
  const {length}=m.points
  assert.ok(length>80,'control: '+length)
  for(let cut=1;cut<=length;cut++) {
    const k=new Microsoft({form})
    await k.run('make',{cut})
    const x=await k.run('make',{later:cut%2?11*minute:0}),why='cut at '+cut
    assert.deepEqual(x.said,done,why)
    complete(k,why)
  }
}
const all=n=>Array.from({length:n},(_,i)=>i+1)
const only=(n,how)=>({step:k=>k===n?how:undefined})
const kinds=['publisher','solution','table','table','table']
// Every step made once, each with the id that stands there; five rows, each with its id and that a list has shown it; one
// thing under each name.
function complete(m,why,{refused=false}={}) {
  const last=lastOf(m.form),wanted=refused?last-1:last,stages=m.journal.stages
  assert.equal(m.journal.closed,null,why)
  assert.deepEqual(stages.map(x=>x.state),stages.map(x=>x.n<=wanted?'made':'refused'),why)
  assert.equal(m.things.length,wanted,why)
  for(const x of m.things) assert.deepEqual(stages.find(y=>m.step(y.n).name===x.name&&m.step(y.n).table===x.table).ids,[x.id],why)
  assert.deepEqual(m.ledger,all(5).map(n=>({kind:kinds[n-1],id:m.stage(n).ids[0],name:m.step(n).name,operation:'make tables',shown:true})),why)
  assert.equal(m.arrived.filter(x=>x.does).length,wanted,why)
}

if(import.meta.main) {
for(const form of forms)
test('P1 '+form+': a whole good run: DONE, each instruction once and in order, the journal and five rows, and what it read back',async()=>{
  const m=new Microsoft({form}),x=await m.run('make'),last=lastOf(form)
  assert.deepEqual([x.said,x.exit,x.sent],[done,0,all(last)])
  complete(m)
  assert.deepEqual([m.journal.list,m.journal.destination,m.journal.admin],[listMark(form),place,admin])
  // What is asked before anything is saved, in this order.
  assert.deepEqual(m.trail.slice(0,8),['WhoAmI','RetrieveCurrentOrganization','systemusers','systemusers','organisation','publisherList','solutionList','tableList'])
  // Each instruction: its own list, who is signed in, and its list again.
  for(const n of all(last)) {
    const at=m.trail.indexOf('step '+n)
    assert.equal(m.trail[at-1],'WhoAmI')
    assert.equal(m.trail[at-2],m.trail[at+1])
  }
  assert.deepEqual(x.told,['talon_day read back','talon_item read back','talon_event read back'])
  assert.deepEqual(x.notes.map(({address,microsoft,links})=>[address,microsoft,links]),[['talon_days',1,[]],
    ['talon_items',1,[['talon_item_day','talon_item_day','talon_dayid']]],['talon_events',1,[['talon_event_day','talon_event_day','talon_dayid']]]])
  assert.deepEqual([x.window.length,x.window[0].code],[1,'OK'])
  assert.deepEqual([tablesStand(m.w.store),madeKinds(m.w.store).includes('practice tables')],[true,true],'"made" is a standing journal')
  assert.ok(m.arrived.every(y=>y.making),'none of the five deletes was sent')
  await m.w.store.lock(()=>{})
  // Typed again on a finished journal: nothing is sent, and it is compared once more.
  const again=await m.run('make')
  assert.deepEqual([again.said,again.sent,again.told.length],[done,[],3])
  assert.ok(!m.trail.includes('systemusers'),'the list of users is asked once, before there is a journal')
  complete(m)
})
for(const form of forms)
test('P1a '+form+': made, then removed: nothing of it is left, and a new making opens a new journal',async()=>{
  const m=new Microsoft({form})
  assert.deepEqual((await m.run('make')).said,done)
  const gone=await m.run('remove')
  assert.deepEqual([gone.said,gone.sent],[done,[4,5,3,2,1]])
  const {opened}=m.journal
  assert.deepEqual((await m.run('make')).said,done)
  assert.notEqual(m.journal.opened,opened)
  assert.equal(m.ledger.filter(x=>!x.removed).length,5)
})

// The store's own lock and files, in a folder of this test.
async function onDisk(run) {
  const folder=mkdtempSync(join(realpathSync.native(tmpdir()),'limits-tables-run-'))
  try {
    const disk=privateStore(folder),other=privateStore(folder)
    const m=new Microsoft({change(w) {
      const {get,put}=w.store,here=key=>['tables','ledger'].includes(key)
      Object.assign(w.store,{get:key=>here(key)?disk.get(key):get(key),put:(key,value)=>here(key)?disk.put(key,value):put(key,value),lock:fn=>disk.lock(fn)})
    }})
    await run(m,other)
  } finally {rmSync(folder,{recursive:true})}
}
test('P2 against the real lock and files: a whole run, and what it holds until its window has closed',async()=>{
  await onDisk(async(m,other)=>{
    const seen=new Set(),tries=[]
    let closing
    const x=await m.run('make',{at:{
      ask(name) {
        if(name!=='WhoAmI'||closing!==undefined) return
        closing=0
        const {close}=m.s.context
        m.s.context.close=()=>{
          closing++
          tries.push(other.lock(()=>{}).then(()=>'open',e=>e.code))
          return close()
        }
      },
      step:()=>void tries.push(other.lock(()=>{}).then(()=>'open',e=>e.code)),
      read:()=>void tries.push(other.lock(()=>{}).then(()=>'open',e=>e.code))}})
    for(const said of await Promise.all(tries)) seen.add(said)
    assert.deepEqual([x.said,[...seen]],[done,['LOCKED']])
    assert.ok(closing>0,'while the window closes too')
    complete(m)
    assert.equal(await other.lock(()=>'open'),'open','and lets go')
  })
})
test('P2a a second console holds the lock: LOCKED, nothing asked, nothing saved',async()=>{
  await onDisk(async(m,other)=>{
    let x
    await other.lock(async()=>{x=await m.run('make')})
    assert.deepEqual([x.said,m.trail,m.journal],[stopped('LOCKED'),[],undefined])
  })
})
test('P2b another writer of the journal or the ledger trips it: FIRST_LOOK_CHANGED, and nothing more is sent',async()=>{
  for(const key of ['tables','ledger']) for(const n of [1,3,8]) await onDisk(async(m,other)=>{
    let did=false
    const x=await m.run('make',{at:{ask(name) {
      if(did||name!=='WhoAmI'||m.arrived.length!==n-1||!m.journal) return
      did=true
      other.put(key,key==='tables'?{...other.get(key),opened:moment(0)}:[...other.get(key)??[],{kind:'tools',id:id(60),name:'x',operation:'prepare'}])
    }}})
    assert.deepEqual([x.said,x.sent.length],[stopped('FIRST_LOOK_CHANGED'),n-1],key+' '+n)
    const {opened}=m.journal
    assert.equal(opened===moment(0),key==='tables','what the other wrote is left as it is')
  })
  // Beside an instruction: what the stop wrote is the one change this run did not make, and nothing else passes with it.
  for(const change of [m=>m.raw.put('tables',{...m.journal,opened:moment(0)}),m=>m.raw.put('tables',{...m.journal,stages:m.journal.stages.with(1,{...m.stage(2),sentAt:moment(Date.now()-20*minute)})})]) {
    const m=new Microsoft(),{tableStep}=m
    m.tableStep=async order=>{
      const reply=await tableStep(order)
      if(order.n===2) change(m)
      return reply
    }
    const x=await m.run('make')
    assert.deepEqual([x.said,x.sent],[stopped('FIRST_LOOK_CHANGED'),[1,2]])
  }
  // A stop that did not write "sent" is no stop of ours either.
  const m=new Microsoft()
  m.tableStep=async()=>({status:204})
  assert.deepEqual((await m.run('make')).said,stopped('FIRST_LOOK_CHANGED'))
})

test('P3 step 3 refused whole; no word sends it again; removed, his mark for the second list, and made: DONE',async()=>{
  const m=new Microsoft(),x=await m.run('make',{at:only(3,{status:400,code:no})})
  assert.deepEqual([x.said,x.exit,x.sent,x.told],[failed('ROUTE_NO_SWITCH'),1,[1,2,3],['refused 3']])
  assert.deepEqual(m.stage(3),{...m.stage(3),state:'refused',ids:[],answer:{status:400,code:no}})
  const journal=m.journal,again=await m.run('make',{later:60*minute})
  assert.deepEqual([again.said,again.sent,again.told,m.journal],[stopped('ROUTE_NO_SWITCH'),[],['refused before 3'],journal],'as it was')
  setTables(m.w,{list:listMark('single')})
  assert.deepEqual((await m.run('make')).said,stopped('NOT_APPROVED'),'a journal of the other list')
  assert.deepEqual([(await m.run('remove')).said,m.things.filter(y=>!y.until).length],[done,0])
  m.form='single'
  m.things.length=m.arrived.length=0
  m.raw.put('ledger',[])
  assert.deepEqual((await m.run('make')).said,done)
  complete(m)
})
for(const form of forms)
test('P3a '+form+': each step refused, by each number that is a refusal: what is on file, and what he sees',async()=>{
  const last=lastOf(form)
  for(const n of all(last)) for(const status of [400,403,405,412,404]) {
    const m=new Microsoft({form}),x=await m.run('make',{at:only(n,{status,code:no})}),why=n+' '+status
    if(status===404&&n>5) {
      assert.deepEqual([x.said,x.told,m.stage(n).state,m.stage(n).answer],[stopped('SENT_UNCONFIRMED'),['not known '+n],'sent',{status,code:no}],why)
      continue
    }
    assert.deepEqual([m.stage(n).state,m.stage(n).answer,x.sent],['refused',{status,code:no},all(n)],why)
    if(n<last) assert.deepEqual([x.said,x.told],[failed('ROUTE_NO_SWITCH'),['refused '+n]],why)
    else {
      assert.deepEqual([x.said,x.told.includes('serial refused')],[done,true],why)
      complete(m,why,{refused:true})
      // Typed again: it is compared, and the refused one is not sent.
      const again=await m.run('make')
      assert.deepEqual([again.said,again.sent],[done,[]],why)
    }
  }
})
for(const form of forms)
test('P4 '+form+': busy: STOPPED and noted; the word again 10 minutes on: sent once more and made; busy again: back to the agent',async()=>{
  for(const n of [1,3,5,6,lastOf(form)]) for(const status of [400,429,500]) {
    const m=new Microsoft({form}),x=await m.run('make',{at:only(n,{status,code:busy})}),why=n+' '+status
    assert.deepEqual([x.said,x.exit,x.told,x.sent],[stopped('SENT_UNCONFIRMED'),1,['busy '+n],all(n)],why)
    assert.deepEqual([m.stage(n).state,m.stage(n).answer],['sent',{status,code:busy}],why)
    const again=await m.run('make',{later:10*minute,at:only(n,{status,code:busy})})
    assert.deepEqual([again.said,again.told,again.sent],[stopped('ROUTE_NO_SWITCH'),['busy twice '+n],[n]],why)
    const next=await m.run('make',{later:10*minute})
    assert.deepEqual([next.said,next.sent],[done,all(lastOf(form)).slice(n-1)],why)
    complete(m,why)
  }
  // Busy, then something else, then busy: not twice running.
  const m=new Microsoft({form})
  for(const [how,said] of [[{status:400,code:busy},'busy 2'],[{status:500},'not known 2'],[{status:400,code:busy},'busy 2'],[{lost:true,make:false},'not there after 10 minutes 2'],[{status:400,code:busy},'busy 2']])
    assert.deepEqual((await m.run('make',{later:11*minute,at:only(2,how)})).told,[said])
})
test('P5 the word typed 2 minutes after a lost answer: the window waits, reading, and then goes on',async()=>{
  for(const lands of [undefined,4*minute]) {
    const m=standing(new Microsoft(),{...upTo(3),4:['sent',2]}),begins=m.now
    if(lands) m.put(4,{from:begins+lands})
    let first
    const x=await m.run('make',{at:{step(){first??=Date.now()}}})
    assert.deepEqual([x.said,x.sent],[done,lands?[5,6,7,8]:[4,5,6,7,8]])
    assert.ok(first>=begins+(lands??8*minute))
    if(!lands) assert.ok(first<begins+12*minute)
    assert.equal(m.things.length,8)
  }
})
test('P6 an answer not known: STOPPED after one read, its number kept; there all the same: made, and it goes on',async()=>{
  for(const status of [401,429,500,503,200,302]) {
    const m=new Microsoft(),x=await m.run('make',{at:only(4,{status})})
    assert.deepEqual([x.said,x.sent,x.told,m.stage(4).state,m.stage(4).answer],[stopped('SENT_UNCONFIRMED'),[1,2,3,4],['not known 4'],'sent',{status,code:null}],String(status))
    assert.equal(m.trail.slice(m.trail.indexOf('step 4')).length,2,'one read')
    const next=await m.run('make')
    assert.deepEqual([next.said,next.sent],[done,[4,5,6,7,8]])
    complete(m)
    const there=new Microsoft(),y=await there.run('make',{at:only(4,{status,make:true})})
    assert.deepEqual([y.said,y.sent],[done,all(8)])
    complete(there)
  }
  // The one read says nothing: the same end.
  const m=new Microsoft(),x=await m.run('make',{at:{...only(4,{status:500}),read:()=>m.arrived.length===4?500:undefined}})
  assert.deepEqual([x.said,x.told],[stopped('SENT_UNCONFIRMED'),['not known 4']])
  const refused=new Microsoft(),y=await refused.run('make',{at:{...only(4,{status:400,code:no}),read:()=>refused.arrived.length===4?500:undefined}})
  assert.deepEqual([y.said,refused.stage(4).state],[failed('ROUTE_NO_SWITCH'),'refused'])
})
// D4538. A refusal that does not carry Microsoft's own code says nothing: the thing may be there after all, and is then ours.
for(const form of forms)
test('P6a '+form+': a bare refusal settles nothing: STOPPED, the step stays sent; its thing, landed late, is found by the next making, or told by the removal and then cleared',async()=>{
  for(const n of [1,2,3,5,6,lastOf(form)]) for(const status of [400,403,405,412,404]) for(const next of ['make','remove','absent']) {
    const m=new Microsoft({form}),why=[n,status,next].join(' ')
    const x=await m.run('make',{at:only(n,{status,make:next!=='absent',late:3*minute})})
    assert.deepEqual([x.said,x.sent,x.told],[stopped('SENT_UNCONFIRMED'),all(n),['not known '+n]],why)
    assert.deepEqual([m.stage(n).state,m.stage(n).answer],['sent',{status,code:null}],why)
    let y=await m.run(next==='remove'?'remove':'make',{later:4*minute})
    if(next==='remove'&&n<6) {
      assert.deepEqual([y.said,y.sent,y.told],[stopped('SENT_UNCONFIRMED'),[],['by its name alone '+n]],why)
      y=await m.run('remove')
    }
    assert.deepEqual(y.said,done,why)
    if(next==='remove') assert.deepEqual([y.sent,m.things.filter(z=>!z.until).length],[[4,5,3,2,1].filter(k=>k<=n),0],why)
    else {
      assert.deepEqual(y.sent,all(lastOf(form)).slice(next==='make'?n:n-1),why)
      complete(m,why)
    }
  }
})
for(const form of forms)
test('P7 '+form+': no answer, or accepted, and not there after 10 minutes: FAILED SENT_UNCONFIRMED; sent again only if absent 10 minutes on',async()=>{
  for(const n of [1,2,4,6,lastOf(form)]) for(const how of [{lost:true,make:false},{status:204,make:false}]) {
    const m=new Microsoft({form}),x=await m.run('make',{at:only(n,how)}),why=n+' '+JSON.stringify(how)
    assert.deepEqual([x.said,x.exit,x.sent,x.told],[failed('SENT_UNCONFIRMED'),1,all(n),['not there after 10 minutes '+n]],why)
    assert.deepEqual([m.stage(n).state,m.stage(n).answer.status],['sent',how.status??null],why)
    const sent=Date.parse(m.stage(n).sentAt)
    assert.ok(m.now-sent>=10*minute&&m.now-sent<17*minute,why)
    // It lands after all, before he types again.
    const late=m.put(n),next=await m.run('make')
    assert.deepEqual([next.said,next.sent,m.stage(n).ids],[done,all(lastOf(form)).slice(n),[late.id]],why)
    assert.equal(m.things.length,lastOf(form))
  }
})
test('P7a one that appears 5 minutes late, after an answer or without one: made, and nothing is sent twice',async()=>{
  for(const n of all(8)) for(const how of [{late:5*minute},{late:5*minute,lost:true},{slow:4.5*minute},{late:14*minute,lost:true}]) {
    const m=new Microsoft(),x=await m.run('make',{at:only(n,how)})
    assert.deepEqual([x.said,x.sent],[done,all(8)],n+' '+JSON.stringify(how))
    complete(m)
  }
})
test('P8 a stranger’s thing: before the journal, EXISTS and nothing saved; between two runs, EXISTS and never recorded',async()=>{
  for(const [n,word] of [[1,'publisher'],[2,'solution'],[3,'table'],[5,'table']]) {
    const m=new Microsoft()
    m.put(n)
    const x=await m.run('make')
    assert.deepEqual([x.said,x.exit,x.sent,x.told,m.journal,m.ledger],[stopped('EXISTS'),1,[],[word],undefined,[]])
  }
  for(const [name,more] of [['publisherList',{publisherid:id(80),uniquename:'someone',customizationprefix:'Talon'}],['publisherList',{publisherid:id(80),uniquename:'TalonX',customizationprefix:'x'}],
    ['solutionList',{solutionid:id(80),uniquename:'Talon_other'}],['tableList',{MetadataId:id(80),LogicalName:'talon_other'}]]) {
    const m=new Microsoft(),x=await m.run('make',{at:{read:(key,{value})=>key===name?[...value,more]:undefined}})
    assert.deepEqual([x.said,x.sent,m.journal],[stopped('EXISTS'),[],undefined],JSON.stringify(more))
  }
  for(const n of all(8)) {
    const m=standing(new Microsoft(),upTo(n-1)),journal=m.journal,ledger=m.ledger,theirs=m.put(n),x=await m.run('make')
    assert.deepEqual([x.said,x.sent,x.told,m.journal,m.ledger],[stopped('EXISTS'),[],['there and never sent '+n],journal,ledger],String(n))
    assert.ok(!JSON.stringify([m.journal,m.ledger]).includes(theirs.id))
  }
  // Refused, and there, on its first sending: it came between the reading and the sending, and is not taken for ours.
  const m=new Microsoft(),x=await m.run('make',{at:{step:n=>{if(n===4) m.put(4,{from:Date.now()})}}})
  assert.deepEqual([x.said,x.told,m.stage(4).state,m.stage(4).ids,m.stage(4).answer.code],[failed('ROUTE_NO_SWITCH'),['refused, and there 4'],'refused',[],double])
  assert.equal(m.ledger.length,3)
})
test('P9 absent and sent again: refused as a double because the first landed late: made, and it goes on',async()=>{
  for(const n of all(8)) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',20]})
    let late
    const x=await m.run('make',{at:{step:k=>{if(k===n) late=m.put(n,{from:Date.now()})}}})
    assert.deepEqual([x.said,x.sent],[done,all(8).slice(n-1)],String(n))
    assert.deepEqual([m.stage(n).state,m.stage(n).ids,m.stage(n).answer.code],['made',[late.id],double])
    if(n<6) assert.equal(m.ledger.filter(y=>y.id===late.id).length,1)
  }
})
test('P9a sent again and refused: there, it is made; absent, refused; a list that says nothing: STOPPED FORM, still sent with its answer, and the word again settles it',async()=>{
  for(const n of all(8)) for(const [found,code] of [['there',double],['absent',no]]) for(const unread of [false,true]) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',20]}),why=[n,found,unread].join(' ')
    let own,once=unread
    const x=await m.run('make',{at:{step:k=>{
      if(k!==n) return
      if(found==='there') own=m.put(n,{from:Date.now()}).id
      return {status:400,code}
    },read:()=>{
      if(!once||m.arrived.length!==1) return
      once=false
      return 503
    }}})
    let last=x
    if(unread) {
      assert.deepEqual([x.said,x.sent,m.stage(n).state,m.stage(n).answer],[stopped('FORM'),[n],'sent',{status:400,code}],why)
      last=await m.run('make')
      if(found==='absent') assert.ok(!last.sent.includes(n),'a refused step is not sent again: '+why)
    }
    const sent=[...unread?x.sent:[],...last.sent]
    if(found==='there') {
      assert.deepEqual([last.said,sent],[done,all(8).slice(n-1)],why)
      assert.deepEqual([m.stage(n).state,m.stage(n).ids,m.stage(n).answer],['made',[own],{status:400,code}],why)
      continue
    }
    assert.deepEqual([m.stage(n).state,m.stage(n).answer,m.stage(n).ids,sent],['refused',{status:400,code},[],[n]],why)
    if(n===8) {
      assert.deepEqual([last.said,last.told.includes('serial refused')],[done,true],why)
      continue
    }
    assert.deepEqual([last.said,last.told],unread?[stopped('ROUTE_NO_SWITCH'),['refused before '+n]]:[failed('ROUTE_NO_SWITCH'),['refused '+n]],why)
    // Its first sending may still land: what then stands there is ours by its name. The removal tells him, and the word again clears it.
    if(n>5) continue
    const late=m.put(n)
    assert.deepEqual((await m.run('remove')).said,stopped('SENT_UNCONFIRMED'),why)
    const gone=await m.run('remove')
    assert.deepEqual([gone.said,m.arrived.some(y=>y.id===late.id)],[done,true],why)
  }
})
test('P9b its first sending lands as the second is refused, and that one read says nothing: the next making finds it',async()=>{
  const m=new Microsoft(),first=await m.run('make',{at:only(4,{lost:true,make:true,late:20*minute})})
  assert.deepEqual([first.said,m.stage(4).state],[failed('SENT_UNCONFIRMED'),'sent'],'control')
  let unread=false
  const second=await m.run('make',{at:{step(n) {
    if(n!==4) return
    for(const x of m.things) if(x.name==='talon_item') x.from=0
    unread=true
    return {status:400,code:double}
  },read(name) {
    if(!unread||name!=='tableList') return
    unread=false
    return 503
  }}})
  assert.deepEqual([second.said,second.sent,m.stage(4).state],[stopped('FORM'),[4],'sent'])
  const third=await m.run('make')
  assert.deepEqual([third.said,third.sent],[done,[5,6,7,8]])
  complete(m)
})
test('P9c the running number refused at its only sending, and a column of that name there: each run that ends DONE says that it is not ours',async()=>{
  for(const form of forms) {
    const n=lastOf(form),m=new Microsoft({form}),x=await m.run('make',{at:{step:k=>{if(k===n) m.put(n,{from:Date.now()})}}})
    assert.deepEqual([x.said,x.told.filter(y=>/there/.test(y))],[done,['refused, and there '+n,'there, and not ours '+n]])
    const again=await m.run('make')
    assert.deepEqual([again.said,again.sent,again.told.filter(y=>/there/.test(y))],[done,[],['there, and not ours '+n]])
    assert.deepEqual([m.stage(n).state,m.stage(n).ids],['refused',[]])
    // Refused at a later sending: the first may have landed since, and nothing is said of it.
    const twice=standing(new Microsoft({form}),{...upTo(n-1),[n]:['refused',30,true,true]}),y=await twice.run('make')
    assert.deepEqual([y.said,y.sent,y.told.filter(z=>/there/.test(z))],[done,[],[]])
  }
})
test('P9d a step sent again and refused as a double of its own first sending, killed at each point: the word again ends DONE, each thing there once',async()=>{
  const start=()=>standing(new Microsoft(),{...upTo(3),4:['sent',20]})
  // Its first sending lands as the second arrives, in whichever run that is.
  const at=m=>({step:n=>{if(n===4&&!m.has('table','talon_item').length) m.put(4,{from:Date.now()})}})
  const all=start(),x=await all.run('make',{at:at(all)}),{length}=all.points
  assert.deepEqual([x.said,all.stage(4).answer.code],[done,double],'control')
  for(let cut=1;cut<=length;cut++) {
    const m=start()
    await m.run('make',{cut,at:at(m)})
    const y=await m.run('make',{later:cut%2?11*minute:0,at:at(m)}),why='cut at '+cut
    assert.deepEqual(y.said,done,why)
    assert.deepEqual(m.journal.stages.map(z=>[z.state,z.ids.length]),Array(8).fill(['made',1]),why)
    assert.deepEqual([m.things.length,m.ledger.length],[8,5],why)
  }
})
test('P10 sent twice, and another id than the answer’s, or two things of one name: both recorded, FAILED TARGET; no word builds on it, and the removal tells him and then clears both; more than were sent: neither',async()=>{
  for(const [how,name] of [[{id:id(77)},'another id'],[{twice:true},'two']]) for(const n of [1,2,3,5]) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',20]})
    let other
    const x=await m.run('make',{at:{step:k=>{
      if(k!==n) return
      if(how.twice) other=m.put(n,{from:Date.now()+1000}).id
      return how
    }}}),why=name+' '+n
    assert.deepEqual([x.said,x.sent,x.told],[failed('TARGET'),[n],['sent without a clear answer '+n,'two things '+n]],why)
    assert.deepEqual(m.stage(n).ids.length,2,why)
    assert.ok(m.stage(n).ids.includes(other??id(77)),why)
    assert.equal(m.ledger.length,n+1,'each has its row')
    const again=await m.run('make')
    assert.deepEqual([again.said,again.sent],[failed('TARGET'),[]],why)
    assert.deepEqual((await m.run('remove')).said,stopped('SENT_UNCONFIRMED'),why)
    const gone=await m.run('remove')
    assert.deepEqual([gone.said,gone.sent.length],[done,how.twice?n+1:n],why)
  }
  // Found only by a later run, under a step already made: ours is on record, so the other is not taken, and not built on.
  const m=standing(new Microsoft(),upTo(5)),ids=m.stage(5).ids,ledger=m.ledger
  m.put(5)
  const x=await m.run('make')
  assert.deepEqual([x.said,x.sent,x.told,m.stage(5).ids,m.ledger],[failed('TARGET'),[],['there, and not ours 5'],ids,ledger])
  // Sent again, refused as a double, and two stand there: one sending is open, so one at most is ours, and nobody can say which.
  const both=standing(new Microsoft(),{...upTo(3),4:['sent',20]}),b=await both.run('make',{at:{step:k=>{
    if(k===4) for(let i=0;i<2;i++) both.put(4,{from:Date.now()})
  }}})
  assert.deepEqual([b.said,b.sent,both.stage(4).ids.length,b.told.at(-1)],[failed('TARGET'),[4],0,'there, and more than was sent 4'])
  // The first is gone and another stands under its name: it is not taken for ours, and nothing is built on it.
  const swapped=standing(new Microsoft(),upTo(4)),[first]=swapped.stage(4).ids
  swapped.things=swapped.things.filter(z=>z.id!==first)
  swapped.put(4)
  const z=await swapped.run('make')
  assert.deepEqual([z.said,z.sent,z.told,swapped.stage(4).ids],[failed('TARGET'),[],['there, and not ours 4'],[first]])
  // An answer that names no id: the list's own is taken.
  const bare=new Microsoft(),y=await bare.run('make',{at:only(3,{id:''})})
  assert.deepEqual([y.said,y.told[0]],[done,'sent without a clear answer 3'])
  complete(bare)
})
test('P10a at its only sending the answer names what was made: only that is recorded, whatever else its name shows, and the removal leaves the other',async()=>{
  for(const [how,name] of [[{id:id(77)},'another id'],[{twice:true},'two']]) for(const n of [1,2,3,5]) {
    const m=new Microsoft()
    const x=await m.run('make',{at:{step:k=>{
      if(k!==n) return
      if(how.twice) m.put(n,{from:Date.now()+1000})
      return how
    }}}),why=name+' '+n,own=how.id??m.things.at(-1).id,other=m.things.find(y=>y.name===m.step(n).name&&y.id!==own)
    assert.deepEqual([x.said,x.sent,x.told],[failed('TARGET'),all(n),['there, and not ours '+n]],why)
    assert.deepEqual([m.stage(n).state,m.stage(n).ids,m.ledger.length],['made',[own],n],why)
    const again=await m.run('make')
    assert.deepEqual([again.said,again.sent,again.told],[failed('TARGET'),[],['there, and not ours '+n]],why)
    const gone=await m.run('remove')
    // A solution of another hand holds our publisher: Microsoft refuses that delete, and both are told.
    assert.deepEqual(gone.said,n===2?failed('ROUTE_NO_SWITCH'):done,why)
    assert.ok(gone.told.includes('there, and not ours '+n),why)
    assert.deepEqual([m.arrived.some(y=>y.id===other.id),other.until],[false,undefined],why)
  }
})
test('P11 the list of users has changed since he bound it: noted, DONE; the admin’s own row must be right',async()=>{
  const more={systemuserid:id(70),azureactivedirectoryobjectid:null,domainname:null,internalemailaddress:null,isdisabled:false}
  for(const [change,word] of [[r=>r.more.value.push(more),'users list added enabled'],[r=>{r.more.value=[]},'users list gone disabled'],[r=>{r.more.value[0].isdisabled=true},'users list disabled'],
    [r=>{r.more.value[0].systemuserid=id(71)},'users list other']]) {
    const m=new Microsoft()
    change(m.w.replies)
    const x=await m.run('make')
    assert.deepEqual([x.said,x.told[0]],[done,word])
    complete(m)
  }
  for(const [change,word] of [[r=>{r.systemusers.value[0].isdisabled=true},'disabled'],[r=>r.systemusers.value.shift(),'absent'],[r=>r.more.value.push({...r.systemusers.value[0],systemuserid:id(72)}),'doubled'],
    [r=>r.more.value.push({...more,systemuserid:admin}),'doubled'],[r=>{r.systemusers.value[0].systemuserid=id(73)},'other']]) {
    const m=new Microsoft()
    change(m.w.replies)
    const x=await m.run('make')
    assert.deepEqual([x.said,x.window[0].detail,m.journal],[stopped('ACCOUNT'),word,undefined])
  }
})
test('P12 a ledger row is written once a thing, with its id, and none before its id is known',async()=>{
  const m=new Microsoft(),seen=[]
  await m.run('make',{at:{read:()=>void seen.push([m.arrived.length,m.ledger.length,m.ledger.every(x=>x.id&&m.things.some(y=>y.id===x.id))])}})
  for(const [arrived,rows,own] of seen) assert.ok(own&&rows>=Math.min(arrived-1,5)&&rows<=Math.min(arrived,5),arrived+' '+rows)
  // A run writes first the row that any made thing lacks.
  const lacks=standing(new Microsoft(),upTo(5),{ledger:false})
  let first
  const x=await lacks.run('make',{at:{read:()=>{first??=lacks.ledger.length}}})
  assert.deepEqual([x.said,first,lacks.ledger.length],[done,5,5])
})
test('P13 the two answers against the binding, before anything else; and who is signed in, before each instruction',async()=>{
  for(const [change,code] of [[r=>{r.RetrieveCurrentOrganization.Detail.TenantId=id(70)},'BINDING_MISMATCH'],[r=>{r.RetrieveCurrentOrganization.Detail.EnvironmentId=id(70)},'ENVIRONMENT'],
    [r=>{r.RetrieveCurrentOrganization.Detail.OrganizationId=id(70)},'ORGANISATION'],[r=>{r.WhoAmI.OrganizationId=id(70)},'ORGANISATION'],[r=>{r.WhoAmI.UserId=id(11)},'ACCOUNT']]) {
    const m=new Microsoft()
    change(m.w.replies)
    const x=await m.run('make')
    assert.deepEqual([x.said,m.trail,m.journal,x.window.length],[stopped(code),['WhoAmI','RetrieveCurrentOrganization'],undefined,1])
  }
  for(let k=2;k<=9;k++) {
    const m=new Microsoft(),x=await m.run('make',{at:{ask:(name,n)=>name==='WhoAmI'&&n===k?{UserId:id(11),OrganizationId:id(7),BusinessUnitId:id(9)}:undefined}})
    assert.deepEqual([x.said,x.sent],[stopped('ACCOUNT'),all(k-2)])
    assert.equal(m.stage(k-1).state,'not sent')
    assert.deepEqual((await m.run('make')).said,done)
    complete(m)
  }
})
test('P14 the environment’s language and its row: another language is ENVIRONMENT, a row that is not one is FORM; the change log off is written down',async()=>{
  const row={organizationid:id(7),languagecode:1033,isauditenabled:true}
  for(const [value,said] of [[[{...row,languagecode:1031}],'ENVIRONMENT'],[[],'FORM'],[[row,row],'FORM'],[[{...row,organizationid:id(70)}],'FORM'],[[{...row,languagecode:undefined}],'FORM'],[{status:500,body:{value:[row]}},'FORM']]) {
    const m=new Microsoft(),x=await m.run('make',{at:{read:name=>name==='organisation'?value:undefined}})
    assert.deepEqual([x.said,x.sent,m.journal],[stopped(said),[],undefined],JSON.stringify(value))
  }
  const m=new Microsoft(),x=await m.run('make',{at:{read:name=>name==='organisation'?[{...row,isauditenabled:false}]:undefined}})
  assert.deepEqual([x.said,x.told.at(-1)],[done,'change log switch off'])
})
test('P15 a read that is not known, wherever it comes: STOPPED, nothing sent after it, and the word again ends it',async()=>{
  const whole=new Microsoft()
  await whole.run('make')
  const reads=whole.points.filter(name=>name.startsWith('read')).length
  assert.equal(reads,40,'control')
  for(let k=1;k<=reads;k++) {
    let n=0
    const m=new Microsoft(),x=await m.run('make',{at:{read:()=>++n===k?[500,429,401][k%3]:undefined}})
    assert.deepEqual(x.said,stopped('FORM'),'read '+k)
    assert.equal(n,k,'nothing is asked after it')
    assert.deepEqual((await m.run('make')).said,done,'read '+k)
    complete(m,'read '+k)
  }
})
test('P16 under 15 of the 45 minutes left: no step begins, STOPPED, noted; and the word carries on',async()=>{
  const m=new Microsoft(),x=await m.run('make',{at:only(4,{slow:31*minute})})
  assert.deepEqual([x.said,x.sent,x.told,m.stage(5).state],[stopped('INTERRUPTED'),[1,2,3,4],['time'],'not sent'])
  assert.deepEqual((await m.run('make')).said,done)
  complete(m)
  const near=new Microsoft()
  assert.deepEqual((await near.run('make',{at:only(4,{slow:28*minute})})).said,done)
})
test('P17 the window closes, or the stop trips, while it waits; and the stop’s own word at an instruction, before and after "sent"',async()=>{
  for(const [event,said] of [[m=>m.s.close(),stopped('INTERRUPTED')],[m=>m.s.heard['Target.targetCreated']({targetInfo:{type:'shared_worker'}}),failed('UNROUTED')]]) {
    const m=new Microsoft(),x=await m.run('make',{at:{...only(4,{late:3*minute}),pause:()=>event(m)}})
    assert.deepEqual([x.said,x.sent,m.waits,m.stage(4).state],[said,[1,2,3,4],1,'made'],'its answer has named it')
    assert.deepEqual((await m.run('make')).said,done)
    complete(m)
  }
  for(const code of ['HOSTS_CHANGED','NOT_APPROVED','BASE_CHANGED','FIRST_LOOK_CHANGED','INTERRUPTED','STATE_MISMATCH','TARGET','ACCOUNT','FORM','REQUEST']) for(const stop of ['before','sent']) for(const own of code==='REQUEST'?[false,true]:[false]) {
    const m=new Microsoft(),x=await m.run('make',{at:only(4,{stop,code,failed:own})}),said=code==='REQUEST'?failed(code):stopped(code)
    assert.deepEqual([x.said,x.sent,m.stage(4).state,m.stage(4).answer],[said,[1,2,3],stop==='before'?'not sent':'sent',null],code+' '+stop)
    assert.deepEqual(m.journal.stages.filter(y=>y.state==='made').map(y=>y.n),[1,2,3])
    assert.deepEqual((await m.run('make',{later:minute})).said,done)
    complete(m)
  }
  const file=new Microsoft(),y=await file.run('make',{at:{read:(name,{n})=>{if(name==='solutionList'&&n===2) file.w.privateValues.PA_ADMIN_SIGNIN='x@'+file.w.privateValues.PA_ADMIN_SIGNIN.split('@')[1]}}})
  assert.deepEqual([y.said,y.sent],[stopped('BASE_CHANGED'),[1]])
})
test('P17a he closes the window while an instruction is out: one line, the step stays sent with no answer, and the word again settles it',async()=>{
  for(const make of [true,false]) for(const n of [1,4,8]) {
    const m=new Microsoft(),x=await m.run('make',{at:only(n,{closes:true,make})})
    assert.deepEqual([x.said,x.exit,x.sent],[stopped('INTERRUPTED'),1,all(n)])
    assert.deepEqual([m.stage(n).state,m.stage(n).answer],['sent',{status:null,code:null}])
    const next=await m.run('make')
    assert.deepEqual([next.said,next.sent],[done,all(8).slice(make?n:n-1)])
    complete(m)
  }
})
const wrongs=[['a column left out','columnList','talon_event',v=>v.filter(x=>x.LogicalName!=='talon_week'),'talon_event talon_week missing'],
  ['another kind','columnList','talon_item',v=>v.map(x=>x.LogicalName==='talon_kind'?{...x,AttributeType:'Memo'}:x),'talon_item talon_kind kind'],
  ['another length','textColumns','talon_day',v=>v.map(x=>x.LogicalName==='talon_title'?{...x,MaxLength:100}:x),'talon_day talon_title length'],
  ['another long length','longColumns','talon_day',v=>v.map(x=>({...x,MaxLength:2000})),'talon_day talon_contents length'],
  ['a day that moves with the clock','dateColumns','talon_day',v=>v.map(x=>({...x,DateTimeBehavior:{Value:'UserLocal'}})),'talon_day talon_date behaviour'],
  ['no running number','textColumns','talon_event',v=>v.map(x=>({...x,AutoNumberFormat:''})),'talon_event talon_serial format'],
  ['a link that deletes on','linkList','talon_item',v=>v.map(x=>({...x,CascadeConfiguration:{Delete:'Cascade'}})),'talon_item talon_item_day link'],
  ['a running number that was made and is not there','columnList','talon_event',v=>v.filter(x=>x.LogicalName!=='talon_serial'),'talon_event talon_serial missing'],
  ['a table that is not listed','tableList',undefined,v=>v.filter(x=>x.LogicalName!=='talon_item'),'talon_item missing'],
  ['another ownership','tableList',undefined,v=>v.map(x=>x.LogicalName==='talon_day'?{...x,OwnershipType:'UserOwned'}:x),'talon_day ownership'],
  ['another set name','tableList',undefined,v=>v.map(x=>x.LogicalName==='talon_day'?{...x,EntitySetName:'talon_daies'}:x),'talon_day set name']]
test('P18 the comparison fails: FAILED TABLE_MISMATCH, all made, the note in fixed words; a read corrected later ends it',async()=>{
  for(const [name,list,table,change,word] of wrongs) {
    const m=new Microsoft(),x=await m.run('make',{at:{read:(key,{logical,value})=>key===list&&logical===table&&m.arrived.length===8&&m.trail.lastIndexOf('organisation')>m.trail.indexOf('step 8')?change(value):undefined}})
    assert.deepEqual([x.said,x.exit,x.told.at(-1)],[failed('TABLE_MISMATCH'),1,word],name)
    complete(m,name)
    assert.deepEqual((await m.run('make')).said,done)
  }
  // Written down, and nothing more.
  const noted=new Microsoft(),x=await noted.run('make',{at:{read:(key,{logical,value})=>key==='columnList'&&logical==='talon_day'?[...value,{MetadataId:id(95),LogicalName:'talon_date_base',AttributeType:'String',IsCustomAttribute:true}]:
    key==='tableList'?value.map(y=>({...y,IsAuditEnabled:{Value:false},ChangeTrackingEnabled:true})):undefined}})
  assert.deepEqual([x.said,x.told.slice(3)],[done,['talon_day change log off','talon_day change tracking on','talon_day extra column','talon_item change log off','talon_item change tracking on','talon_event change log off','talon_event change tracking on']])
  // No text of theirs is written, only names in the form of ours.
  const odd=new Microsoft(),y=await odd.run('make',{at:{read:(key,{value})=>key==='tableList'?value.map(z=>({...z,EntitySetName:'someone@example.invalid'})):undefined}})
  assert.deepEqual([y.said,y.told.slice(-3)],[failed('TABLE_MISMATCH'),['talon_day set name','talon_item set name','talon_event set name']])
  assert.equal(JSON.stringify([y.said,y.told,y.notes]).includes('someone'),false)
  assert.deepEqual(y.notes.filter(z=>'address' in z&&z.address!==undefined).map(z=>z.address),[null,null,null])
})
test('P19 a made thing that is gone: FAILED TABLE_MISMATCH, and nothing is sent after it',async()=>{
  for(const n of [1,2,3]) {
    const m=standing(new Microsoft(),upTo(4))
    m.things=m.things.filter(x=>x.name!==m.step(n).name)
    const x=await m.run('make')
    assert.deepEqual([x.said,x.sent,x.told],[failed('TABLE_MISMATCH'),[],['gone '+n]])
  }
})
test('P20 killed at each point, then the word again: DONE, each thing made once, each row once',()=>killed('whole'))
test('P21 a journal of another list, place or admin than the binding’s, or one that is not whole: nothing is sent',async()=>{
  const cases=[[j=>({...j,admin:id(11)}),'BINDING_MISMATCH'],[j=>({...j,destination:{...j.destination,organisation:id(70)}}),'BINDING_MISMATCH'],
    [j=>({...j,stages:tableSteps(admin,'single').map(({n})=>({n,state:'not sent',absentAt:null,sentAt:null,open:0,ids:[],answer:null}))}),'NOT_APPROVED'],
    [j=>({...j,stages:j.stages.with(3,{...j.stages.at(3),state:'gone'})}),'STATE_MISMATCH']]
  for(const [change,code] of cases) {
    const m=standing(new Microsoft(),upTo(2)),journal=change(m.journal)
    m.raw.put('tables',journal)
    const x=await m.run('make')
    assert.deepEqual([x.said,m.trail,m.journal],[stopped(code),[],journal],code)
  }
  // Changed between the word and the lock: judged again under it.
  const other=new Microsoft(),{lock:hold}=other.w.store
  let once=0
  other.w.store.lock=fn=>{
    if(once++===0) other.raw.put('tables',{...standing(new Microsoft(),{}).journal,list:fingerprint('other')})
    return hold(fn)
  }
  assert.deepEqual((await other.run('make')).said,stopped('NOT_APPROVED'))
  assert.deepEqual(other.trail,[])
  const late=new Microsoft(),{lock}=late.w.store
  let taken=0
  late.w.store.lock=fn=>{
    if(!taken++) setTables(late.w,{by:'Opus'})
    return lock(fn)
  }
  assert.deepEqual((await late.run('make')).said,stopped('NOT_APPROVED'))
  assert.deepEqual(late.trail,[])
})
test('P21a a binding that no longer fits his file when the run begins: BINDING_MISMATCH, nothing asked',async()=>{
  for(const change of [()=>undefined,pins=>({...pins,settings:fingerprint('other')})]) {
    const m=new Microsoft()
    m.w.store.put('pins',change(m.w.store.get('pins')))
    const {proveLook}=liveReads({store:m.w.store,readPrivate:m.w.readPrivate,details() {},ask:m.ask,tableRead:m.tableRead,tableStep:m.tableStep})
    await assert.rejects(proveLook({word:'tables',part:'make',letter:'A'},{keep() {},alive() {}}),{code:'BINDING_MISMATCH'})
    assert.deepEqual([m.trail,m.journal],[[],undefined])
  }
})
test('P21b another writer while it compares: no DONE',async()=>{
  const m=new Microsoft(),x=await m.run('make',{at:{read:(name,{logical})=>{if(name==='linkList'&&logical==='talon_event'&&m.arrived.length===8&&m.stage(8).state==='made') m.raw.put('ledger',[])}}})
  assert.deepEqual([x.said,x.exit],[stopped('FIRST_LOOK_CHANGED'),1])
})
test('P22 the order of the closing: the window closes, the stop is asked a last time; one that trips then is no DONE, and the word again is',async()=>{
  const m=new Microsoft()
  let trip=false
  const x=await m.run('make',{at:{read:()=>{
    if(m.arrived.length!==8||trip) return
    trip=true
    const {close}=m.s.context
    m.s.context.close=()=>{
      m.s.heard['Target.targetCreated']?.({targetInfo:{type:'shared_worker'}})
      return close()
    }
  }}})
  assert.deepEqual([x.said,x.exit],[failed('UNROUTED'),1])
  complete(m)
  assert.deepEqual((await m.run('make')).said,done)
})
test('P22a his mark is taken back, or his private file changes, while the window closes: no DONE, and the word again is, with nothing sent twice',async()=>{
  for(const [name,take] of [...taken,['nothing',()=>()=>{}]]) {
    const m=new Microsoft()
    let back
    const x=await m.run('make',{at:whileClosing(m,()=>m.arrived.length===8&&m.stage(8).state==='made',()=>{back=take(m)})})
    assert.ok(back,'control: it was done as the window closed')
    assert.deepEqual([x.said,x.exit,x.sent],name==='nothing'?[done,0,all(8)]:[stopped('FIRST_LOOK_CHANGED'),1,all(8)],name)
    complete(m)
    back()
    const next=await m.run('make')
    assert.deepEqual([next.said,next.sent,m.arrived.length],[done,[],8],name)
    complete(m)
  }
})
test('P23 a journal or a row that cannot be saved: PRIVATE, and nothing is sent after it',async()=>{
  for(const [key,n] of [['tables',0],['ledger',1]]) {
    const m=new Microsoft(),{put}=m.w.store
    m.w.store.put=(name,value)=>{
      if(name===key) throw Error('EPERM: rename')
      put(name,value)
    }
    const x=await m.run('make')
    assert.deepEqual([x.said,x.sent.length],[stopped('PRIVATE'),n],key)
  }
})
test('P24 only a store in memory may bring its own way of waiting: the real one waits its 15 seconds each time',async()=>{
  const now=Date.now,real=globalThis.setTimeout
  for(const disk of [true,false]) {
    const m=standing(new Microsoft(),{1:['sent',2]}),slept=[]
    m.s={ahead:0}
    Date.now=()=>m.now+m.s.ahead
    globalThis.setTimeout=(fn,ms)=>{slept.push(ms);m.s.ahead+=ms;return real(fn,0)}
    // Only the first question, which decides the waiting, finds a real store: the made-up one has no real list of hosts.
    let asked=0
    Object.defineProperty(m.w.store,'disk',{get:()=>disk&&!asked++})
    let own=0
    try {
      const {proveLook}=liveReads({store:m.w.store,readPrivate:m.w.readPrivate,details() {},ask:m.ask,tableRead:m.tableRead,tableStep:m.tableStep,
        async pause(ms) {own++;m.s.ahead+=ms}})
      const {end}=await proveLook({word:'tables',part:'remove',letter:'A'},{keep() {},alive() {}})
      end()
    } finally {
      Date.now=now
      globalThis.setTimeout=real
    }
    assert.ok(disk?slept.length>20&&slept.every(ms=>ms===15000)&&own===0:own>20&&slept.length===0,String(disk))
  }
})
}
