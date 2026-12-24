// Whose a thing is, by counting (D4542): the design's own cases, typed, against the one stand-in of
// limits-tables-run.test.mjs. No browser, nothing is sent anywhere. All names and ids are made up. The proofs of the two
// readers of the mends (chat 580) stand in here: security P1 and P1b in O1, P2 in O9; Fable's F-A in O3.
import test from 'node:test'
import assert from 'node:assert/strict'
import {liveReads} from './limits-live.mjs'
import {Refusal} from './limits-lib.mjs'
import * as shapes from './limits-shapes.mjs'
import {busy,done,failed,Microsoft,minute,no,standing,stopped,taken,upTo,whileClosing} from './limits-tables-run.test.mjs'

const only=(n,how)=>({step:k=>k===n?how:undefined}),order=[4,5,3,2,1],day=24*60*minute
const live=m=>m.things.filter(x=>x.from<=m.now&&!(x.until<=m.now))
const said=(x,word)=>x.told.filter(y=>y.startsWith(word))
// Microsoft's six codes that say "Cannot start the requested operation".
const six=['0x8004F061','0x8004F062','0x8004F063','0x8004F064','0x8004F067','0x80090412']
const look=stopped('SENT_UNCONFIRMED')

test('O1 busy, with nothing started, made nothing: what stands there later is another’s, for both runs, once or twice busy or refused after it',async()=>{
  for(const code of six) for(const second of [undefined,{status:400,code:no},{status:503,code}]) for(const n of code===six[0]?[1,2,3,4,5]:[3]) for(const next of ['make','remove']) {
    const m=new Microsoft(),why=[code,second?.code,n,next].join(' '),x=await m.run('make',{at:only(n,{status:400,code})})
    assert.deepEqual([x.said,m.stage(n).open],[stopped('SENT_UNCONFIRMED'),0],why)
    if(second) await m.run('make',{later:11*minute,at:only(n,second)})
    assert.equal(m.stage(n).open,0,why)
    m.now+=day
    const theirs=m.put(n,{stranger:true})
    if(next==='make') {
      const y=await m.run('make')
      assert.deepEqual([y.said,y.sent,y.told],second?.code===no?[stopped('ROUTE_NO_SWITCH'),[],['refused before '+n]]:[stopped('EXISTS'),[],['there, and not ours '+n]],why)
    }
    const z=await m.run('remove')
    assert.deepEqual([z.said,z.told[0],theirs.until],[n===2?failed('ROUTE_NO_SWITCH'):done,'there, and not ours '+n,undefined],why)
  }
  // Another's came just as Microsoft was busy: it is not taken either.
  const m=new Microsoft(),x=await m.run('make',{at:{step:n=>{
    if(n!==4) return
    m.put(4,{stranger:true,from:Date.now()})
    return {status:400,code:six[0]}
  }}})
  assert.deepEqual([x.said,x.told,m.stage(4).ids],[stopped('SENT_UNCONFIRMED'),['busy, and there 4'],[]])
})
test('O2 every end that does not say what was made: found by its name the making goes on; the removal stops once, says so, and the word again clears it',async()=>{
  const ends=[{lost:true},{lost:true,late:7*minute},{closes:true},{id:''},{status:400,code:busy,make:true},{status:403,make:true},{status:500,make:true},{status:404,make:true}]
  for(const how of ends) for(const n of [1,2,3,4,5]) {
    const m=new Microsoft(),why=n+' '+JSON.stringify(how)
    let x=await m.run('make',{at:only(n,how)})
    if(how.closes) x=await m.run('make')
    assert.deepEqual([x.said,said(x,'sent without')],[done,['sent without a clear answer '+n]],why)
    const {ids:[own]}=m.stage(n),a=await m.run('remove',{later:day})
    assert.deepEqual([a.said,a.sent,a.told],[look,[],['by its name alone '+n]],why)
    const b=await m.run('remove')
    assert.deepEqual([b.said,b.sent,b.told],[done,order,['sent without a clear answer '+n]],why)
    assert.ok(m.arrived.some(y=>y.id===own))
  }
  // An answer that names the thing leaves nothing to look at.
  const m=new Microsoft()
  assert.deepEqual(said(await m.run('make'),'sent without'),[])
  assert.deepEqual((await m.run('remove')).said,done)
})
test('O3 sent twice, both answers lost, both land: both are ours by their name, one stop, and both are cleared',async()=>{
  for(const n of [1,2,3,4,5]) for(const first of ['before the removal','as it reads']) {
    const m=new Microsoft()
    await m.run('make',{at:only(n,{lost:true,late:60*minute})})
    const b=await m.run('make',{later:minute,at:only(n,{lost:true})})
    assert.deepEqual([b.said,m.stage(n).open,m.stage(n).ids.length],[done,2,1],'control')
    const c=await m.run('remove',{later:first==='as it reads'?minute:60*minute})
    assert.deepEqual([c.said,c.sent,c.told],[look,[],['by its name alone '+n]])
    const d=await m.run('remove',{later:first==='as it reads'?60*minute:0})
    if(first==='as it reads') assert.deepEqual([d.said,d.sent,d.told],[look,[],['by its name alone '+n]],'the second one came after he was told')
    const e=first==='as it reads'?await m.run('remove'):d
    assert.deepEqual([e.said,e.sent.length,live(m)],[done,6,[]],n+' '+first)
  }
})
test('O4 one thing more than was sent: none goes, FAILED TARGET; cleared by hand, the word goes on',async()=>{
  const m=standing(new Microsoft(),{...upTo(3),4:['sent',30]}),a=m.put(4),b=m.put(4,{stranger:true})
  for(const part of ['make','remove']) {
    const x=await m.run(part)
    assert.deepEqual([x.said,x.sent,said(x,'there')],[failed('TARGET'),[],['there, and more than was sent 4']],part)
  }
  b.until=m.now
  assert.deepEqual((await m.run('remove')).said,look)
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent,a.until!==undefined],[done,[4,3,2,1],true])
  // Taken by its name, told and cleared; then another one comes: one sending cannot have made both.
  const n=standing(new Microsoft(),{...upTo(3),4:['sent',30]})
  n.put(4)
  await n.run('remove')
  let late
  const y=await n.run('remove',{at:{step:k=>{if(k===4) late=n.put(4,{from:Date.now()+1000})}}})
  assert.deepEqual([y.said,y.sent,said(y,'there'),late.until],[failed('TARGET'),[4],['there, and more than was sent 4'],undefined])
})
test('O5 several steps by their name alone: one stop names them all; a thing that is gone by then is not named',async()=>{
  const at={step:n=>[3,5].includes(n)?{lost:true}:undefined}
  const m=new Microsoft()
  assert.deepEqual((await m.run('make',{at})).said,done)
  const a=await m.run('remove')
  assert.deepEqual([a.said,a.told],[look,['by its name alone 3','by its name alone 5']])
  assert.deepEqual((await m.run('remove')).said,done)
  const k=new Microsoft()
  await k.run('make',{at})
  for(const x of k.things) if(x.name==='talon_event'||x.table==='talon_event') x.until=k.now
  const b=await k.run('remove')
  assert.deepEqual([b.said,b.told],[look,['by its name alone 3']])
  const c=await k.run('remove')
  assert.deepEqual([c.said,c.told],[done,['on record, and not there 5','sent without a clear answer 3','sent without a clear answer 5']])
  // Two under one name, one of them cleared by hand: that is said by the run that marks its row, and not again.
  const two=standing(new Microsoft(),upTo(4)),other=two.put(4)
  two.raw.put('tables',{...two.journal,stages:two.journal.stages.with(3,{...two.stage(4),ids:[...two.stage(4).ids,other.id]})})
  other.until=two.now
  const d=await two.run('remove',{at:only(4,{status:400,code:no})}),e=await two.run('remove')
  assert.deepEqual([d.told,e.said,e.told],[['on record, and not there 4','delete refused 4'],done,[]])
})
test('O6 the look says that it is another’s, and its maker takes it away: the word again ends DONE and nothing of his was asked to go',async()=>{
  const m=standing(new Microsoft(),{...upTo(3),4:['sent',30]}),theirs=m.put(4,{stranger:true}),a=await m.run('remove')
  assert.deepEqual([a.said,a.sent],[look,[]])
  theirs.until=m.now
  const b=await m.run('remove')
  assert.deepEqual([b.said,b.sent],[done,[3,2,1]])
})
test('O7 killed at each point of a removal that must tell him: nothing goes by its name before a run has told him, and the word ends it',async()=>{
  const start=()=>{
    const m=standing(new Microsoft(),{...upTo(3),4:['sent',30],5:['not sent']})
    m.put(4)
    return m
  }
  const all=start()
  await all.run('remove')
  const {length}=all.points
  for(let cut=1;cut<=length;cut++) {
    const m=start()
    let told=(await m.run('remove',{cut})).told.length,x
    for(let i=0;i<3;i++) {
      x=await m.run('remove')
      if(x.sent.length) break
      told+=x.told.length
    }
    assert.ok(told>0,'told first: cut at '+cut)
    assert.deepEqual([x.said,x.sent],[done,[4,3,2,1]],'cut at '+cut)
  }
})
test('O8 the id in an answer is kept with it: killed right after, or listed late, the next making waits for it; still not there, it says gone',async()=>{
  for(const n of [1,3,5,8]) {
    const m=new Microsoft(),x=await m.run('make',{at:{step:k=>k===n?{late:6*minute}:undefined,pause:()=>{throw Error('the power went')}}})
    assert.deepEqual([x.said,m.stage(n).state,m.stage(n).ids.length,m.stage(n).open],[stopped('INTERNAL'),'made',1,0],String(n))
    const y=await m.run('make')
    assert.deepEqual([y.said,y.sent.includes(n),m.things.length],[done,false,8],String(n))
  }
  const m=new Microsoft(),x=await m.run('make',{at:only(3,{late:40*minute})})
  assert.deepEqual([x.said,x.told],[failed('SENT_UNCONFIRMED'),['not there after 10 minutes 3']])
  const y=await m.run('make')
  assert.deepEqual([y.said,y.sent,y.told],[failed('TABLE_MISMATCH'),[],['gone 3']],'Microsoft said that it made it: it is not sent again')
  const gone=structuredClone(m.journal),z=await m.run('make',{later:40*minute})
  assert.deepEqual([z.said,gone.stages[2].ids],[done,m.stage(3).ids])
  const k=new Microsoft()
  await k.run('make',{at:only(3,{late:40*minute})})
  const r=await k.run('remove')
  assert.deepEqual([r.said,r.sent,r.told],[done,[2,1],['on record, and not there 3']])
})
test('O9 a delete refused, with a code or without one: its list is read before anything is said',async()=>{
  for(const code of [undefined,no]) for(const how of ['went','stands','unread']) {
    const m=standing(new Microsoft(),upTo(8)),x=await m.run('remove',{at:{step:n=>n===4?{status:403,code,make:how==='went'}:undefined,read:()=>how==='unread'&&m.arrived.length===1?500:undefined}})
    assert.deepEqual([x.said,x.told],how==='went'?[done,[]]:[failed('ROUTE_NO_SWITCH'),['delete refused 4']],[code,how].join(' '))
  }
})
test('O10 his sign-in tab closed while the reads’ tab still answers: no further instruction leaves',async()=>{
  for(const [part,first] of [['make',2],['remove',4]]) {
    const m=part==='make'?new Microsoft():standing(new Microsoft(),upTo(8)),real=Date.now
    let shut=false
    Object.assign(m,{s:{ahead:0},at:{step:n=>{if(n===first) shut=true}}})
    Date.now=()=>m.now+m.s.ahead
    try {
      const {proveLook}=liveReads({store:m.w.store,readPrivate:m.w.readPrivate,details() {},ask:m.ask,tableRead:m.tableRead,tableStep:m.tableStep,pause:m.pause})
      await assert.rejects(proveLook({word:'tables',part,letter:'A'},{keep() {},alive() {if(shut) throw new Refusal('INTERRUPTED','A')}}),{code:'INTERRUPTED'})
    } finally {Date.now=real}
    assert.deepEqual(m.arrived.map(x=>x.n),part==='make'?[1,2]:[4])
    if(part==='make') assert.equal(m.stage(3).state,'not sent','not marked as sent either')
  }
})
test('O11 the window’s note says OK and the line stops: the run’s own note ends with “not done”; a good run’s does not',async()=>{
  const start={make:()=>new Microsoft(),remove:()=>standing(new Microsoft(),upTo(8))},ready={make:m=>m.arrived.length===8&&m.stage(8).state==='made',remove:m=>m.arrived.length===5}
  const ways=[...taken.map(([name,take])=>[name,m=>void take(m),stopped('FIRST_LOOK_CHANGED')]),['the stop trips',m=>void m.s.heard['Target.targetCreated']?.({targetInfo:{type:'shared_worker'}}),failed('UNROUTED')],
    ['another writer',m=>void m.raw.put('ledger',[]),stopped('FIRST_LOOK_CHANGED')],['nothing',()=>{},done]]
  for(const part of ['make','remove']) for(const [name,act,line] of ways) {
    const m=start[part](),x=await m.run(part,{at:whileClosing(m,()=>ready[part](m),()=>act(m))}),why=part+', '+name
    assert.deepEqual([x.said,x.window.at(-1).code],[line,'OK'],why)
    const last=x.notes.at(-1)
    if(line===done) assert.ok(!x.told.includes('not done'),why)
    else assert.equal(last.detail,'not done',why)
  }
})
test('O12 a making after a removal was begun, or after a table was cleared by hand, says what is gone, though a link was still on its way',async()=>{
  const m=standing(new Microsoft(),{...upTo(6),7:['sent',30]})
  m.things=m.things.filter(x=>x.name!=='talon_event')
  for(let i=0;i<2;i++) {
    const x=await m.run('make')
    assert.deepEqual([x.said,x.sent,x.told],[failed('TABLE_MISMATCH'),[],['gone 5']])
  }
})
test('O13 what an answer says of nothing being made',()=>{
  for(const code of six) for(const status of [400,429,503]) assert.equal(shapes.madeNothing(3,{status,code}),true,code)
  assert.equal(shapes.madeNothing(3,{status:400,code:no}),true)
  for(const x of [{status:400,code:busy},{status:400,code:busy.toLowerCase()},{status:400,code:null},{status:403},{status:500,code:no},{status:204},{status:null,code:null}]) assert.equal(shapes.madeNothing(3,x),false,JSON.stringify(x))
  assert.deepEqual([shapes.madeNothing(5,{status:404,code:no}),shapes.madeNothing(6,{status:404,code:no})],[true,false])
})
