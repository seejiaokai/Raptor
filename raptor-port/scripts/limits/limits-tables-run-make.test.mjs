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
import {admin,busy,done,double,failed,forms,lastOf,Microsoft,minute,no,place,setTables,standing,stopped,upTo} from './limits-tables-run.test.mjs'

// Killed at each point of a good run, then the word again (the second list's: limits-tables-run-cut.test.mjs).
export async function killed(form) {
  const m=new Microsoft({form})
  await m.run('make')
  const {length}=m.points
  assert.ok(length>90,'control')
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
// Every step made once, each with the id that stands there; five rows, each with its id; one thing under each name.
function complete(m,why,{refused=false}={}) {
  const last=lastOf(m.form),wanted=refused?last-1:last,stages=m.journal.stages
  assert.equal(m.journal.closed,null,why)
  assert.deepEqual(stages.map(x=>x.state),stages.map(x=>x.n<=wanted?'made':'refused'),why)
  assert.equal(m.things.length,wanted,why)
  for(const x of m.things) assert.deepEqual(stages.find(y=>m.step(y.n).name===x.name&&m.step(y.n).table===x.table).ids,[x.id],why)
  assert.deepEqual(m.ledger,all(5).map(n=>({kind:kinds[n-1],id:m.stage(n).ids[0],name:m.step(n).name,operation:'make tables'})),why)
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
  const refused=new Microsoft(),y=await refused.run('make',{at:{...only(4,{status:400}),read:()=>refused.arrived.length===4?500:undefined}})
  assert.deepEqual([y.said,refused.stage(4).state],[failed('ROUTE_NO_SWITCH'),'refused'])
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
test('P10 another id than the answer’s, or two things of one name: all recorded, FAILED TARGET; no word builds on it, and the removal clears both',async()=>{
  for(const [how,name] of [[{id:id(77)},'another id'],[{twice:true},'two']]) for(const n of [1,2,3,5]) {
    const m=new Microsoft()
    let other
    const x=await m.run('make',{at:{step:k=>{
      if(k!==n) return
      if(how.twice) other=m.put(n,{from:Date.now()+1000}).id
      return how
    }}}),why=name+' '+n
    assert.deepEqual([x.said,x.sent,x.told],[failed('TARGET'),all(n),['two things '+n]],why)
    assert.deepEqual(m.stage(n).ids.length,2,why)
    assert.ok(m.stage(n).ids.includes(other??id(77)),why)
    assert.equal(m.ledger.length,n+1,'each has its row')
    const again=await m.run('make')
    assert.deepEqual([again.said,again.sent],[failed('TARGET'),[]],why)
    const gone=await m.run('remove')
    assert.deepEqual([gone.said,gone.sent.length],[done,how.twice?n+1:n],why)
  }
  // Found only by a later run: a second that landed under a step already made.
  const m=standing(new Microsoft(),upTo(5)),two=m.put(5),x=await m.run('make')
  assert.deepEqual([x.said,x.sent,m.stage(5).ids.includes(two.id)],[failed('TARGET'),[],true])
  // Sent again, refused as a double, and two stand there.
  const both=standing(new Microsoft(),{...upTo(3),4:['sent',20]}),b=await both.run('make',{at:{step:k=>{
    if(k===4) for(let i=0;i<2;i++) both.put(4,{from:Date.now()})
  }}})
  assert.deepEqual([b.said,b.sent,both.stage(4).ids.length],[failed('TARGET'),[4],2])
  // The first is gone and another stands under its name: both are kept, and nothing is built on it.
  const swapped=standing(new Microsoft(),upTo(4)),[first]=swapped.stage(4).ids
  swapped.things=swapped.things.filter(z=>z.id!==first)
  const second=swapped.put(4),z=await swapped.run('make')
  assert.deepEqual([z.said,z.sent,swapped.stage(4).ids],[failed('TARGET'),[],[first,second.id]])
  // An answer that names no id: the list's own is taken.
  const bare=new Microsoft(),y=await bare.run('make',{at:only(3,{id:null})})
  assert.deepEqual(y.said,done)
  complete(bare)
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
    assert.deepEqual([x.said,x.sent,m.waits,m.stage(4).state],[said,[1,2,3,4],1,'sent'])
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
    [j=>({...j,stages:tableSteps(admin,'single').map(({n})=>({n,state:'not sent',absentAt:null,sentAt:null,ids:[],answer:null}))}),'NOT_APPROVED'],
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
