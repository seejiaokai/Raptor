// Whose a thing is, by counting (D4542): the design's own cases, typed, against the one stand-in of
// limits-tables-run.test.mjs. No browser, nothing is sent anywhere. All names and ids are made up. The proofs of the two
// readers of the mends (chat 580) stand in here: security P1 and P1b in O1, P2 in O9; Fable's F-A in O3. Those of the two
// readers of the counting (chat 592): S1 in O14, S1b, S1c and F1b in O15, S1a in O7, S2 in O16, S3 in O17. Those of the two
// readers of that mend: security SM1 in O20, SM2 in O22, SM4 in O23; Fable's A in O21. The last Fable's: F1 and F2 in O24,
// F3 in O25. Those of Astra's first seat: 1 in O26 and O27, 2 in O28, 3 in O29, 4 in O30, 5 in O31. Those of the reader of
// that cure: 1 in O32, 2 in O33, 3 in O29, O33 and O34, 4 in O35, and for a removal in O36 and O37.
import test from 'node:test'
import assert from 'node:assert/strict'
import {isDeepStrictEqual} from 'node:util'
import {id} from './fixtures.mjs'
import {liveReads} from './limits-live.mjs'
import {madeKinds} from './limits-local.mjs'
import {Refusal} from './limits-lib.mjs'
import * as shapes from './limits-shapes.mjs'
import {setMark} from './limits-looks.test.mjs'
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
  // Two under one name, one of them cleared by hand. The run that marks its row says so. If a list had shown it, as its row
  // says, that is the end of it; if not, it may never have landed yet, and it is named again. A later step sent, or none.
  for(const n of [4,5]) for(const shown of [true,undefined]) {
    const two=standing(new Microsoft(),upTo(n)),other=two.put(4)
    two.raw.put('tables',{...two.journal,stages:two.journal.stages.with(3,{...two.stage(4),ids:[...two.stage(4).ids,other.id]})})
    if(shown) two.raw.put('ledger',[...two.ledger,{kind:'table',id:other.id,name:other.name,operation:'make tables',shown}])
    other.until=two.now
    const d=await two.run('remove',{at:only(4,{status:400,code:no})}),e=await two.run('remove')
    assert.deepEqual([d.told,e.said,e.told],[['on record, and not there 4','delete refused 4'],done,shown?[]:['on record, and not there 4']],n+' '+shown)
  }
})
test('O6 the look says that it is another’s, and its maker takes it away: the word again ends DONE and nothing of his was asked to go',async()=>{
  const m=standing(new Microsoft(),{...upTo(3),4:['sent',30]}),theirs=m.put(4,{stranger:true}),a=await m.run('remove')
  assert.deepEqual([a.said,a.sent],[look,[]])
  theirs.until=m.now
  const b=await m.run('remove')
  assert.deepEqual([b.said,b.sent],[done,[3,2,1]])
})
test('O7 killed at each point of a removal that must tell him: nothing goes by its name before a run has ended with that line, and the word ends it',async()=>{
  const start=()=>{
    const m=standing(new Microsoft(),{...upTo(3),4:['sent',30],5:['not sent']})
    m.put(4)
    return m
  }
  const all=start()
  await all.run('remove')
  const {length}=all.points
  assert.equal(all.points.at(-1),'saved tables','the mark that he was told is the last thing that such a run does')
  for(let cut=1;cut<=length;cut++) {
    const m=start()
    // A killed run has printed no line, whatever is in its note.
    await m.run('remove',{cut})
    let told=false,x
    for(let i=0;i<3;i++) {
      x=await m.run('remove')
      if(x.sent.length) break
      told||=isDeepStrictEqual(x.said,look)
    }
    // The one place that is left: cut between that last save and the line, which is printed right after it.
    assert.equal(told,cut<length,'told first: cut at '+cut)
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
const trip=m=>void m.s.heard['Target.targetCreated']?.({targetInfo:{type:'shared_worker'}})
// Another's thing under the name of step 4, and our own sending of it lost.
const begin=()=>{
  const m=standing(new Microsoft(),{...upTo(3),4:['sent',30],5:['not sent']})
  return {m,theirs:m.put(4,{stranger:true})}
}
test('O14 “he was told” is on file only once the window has closed and that refusal leads the line: cut before, or another line, and the next word tells him, and deletes nothing',async()=>{
  const c=begin(),{lock,put}=c.m.w.store
  let before,held=false,under
  c.m.w.store.lock=fn=>lock(async()=>{
    held=true
    try {return await fn()} finally {held=false}
  })
  c.m.w.store.put=(key,value)=>{
    if(key==='tables'&&value.stages.some(x=>x.told)) under=held
    put(key,value)
  }
  const x=await c.m.run('remove',{at:whileClosing(c.m,()=>true,()=>{before=c.m.stage(4).told})})
  assert.deepEqual([x.said,x.sent,before,c.m.stage(4).told,under,held],[look,[],false,true,true,false],'false until the window is told to close, and saved under the lock')
  const y=await c.m.run('remove')
  assert.deepEqual([y.said,y.sent,c.theirs.until!==undefined],[done,[4,3,2,1],true],'control')
  const both=[failed('UNROUTED')[0],look[0]]
  for(const [name,options,line] of [['cut while its window closes',m=>({at:whileClosing(m,()=>true,()=>{m.dead=true})})],
    ['the stop trips as the last list is read',m=>({at:{read:key=>{if(key==='tableList') trip(m)}}}),both]]) {
    const {m,theirs}=begin(),a=await m.run('remove',options(m))
    if(line) assert.deepEqual(a.said,line,name)
    assert.deepEqual([m.arrived.length,m.stage(4).byName?.length,m.stage(4).told,theirs.until],[0,1,false,undefined],name)
    const b=await m.run('remove')
    assert.deepEqual([b.said,b.sent,b.told,theirs.until],[look,[],['by its name alone 4'],undefined],name)
    assert.deepEqual((await m.run('remove')).said,done,name)
  }
  // A window that he closes, or a stop that trips, after that refusal follows it on the line: he was told.
  for(const [name,options] of [['the window closed',m=>({at:{read:key=>{if(key==='tableList') m.closing=true}}})],['a trip while closing',m=>({at:whileClosing(m,()=>true,()=>trip(m))})]]) {
    const {m}=begin(),{put}=m.w.store
    // Closed just after his note is written, so that nothing is read any more.
    m.w.store.put=(key,value)=>{
      put(key,value)
      if(m.closing&&key.startsWith('looks:')) m.s.close()
    }
    const a=await m.run('remove',options(m))
    assert.deepEqual([a.said[0],a.said.length,m.stage(4).told],[look[0],2,true],name)
    assert.deepEqual((await m.run('remove')).said,done,name)
  }
})
test('O15 several to tell of: one save for them all. Whatever is cut or fails in between, nothing goes that no line had named to him',async()=>{
  // The folder's sending refused with an earlier one open, and the day's lost: both stand by their names alone.
  const start=()=>{
    const m=standing(new Microsoft(),{...upTo(2),3:['sent',30]}),j=m.journal
    m.put(3,{stranger:true})
    m.raw.put('tables',{...j,stages:j.stages.with(1,{...j.stages[1],state:'refused',ids:[],open:1,answer:{status:400,code:no}})})
    m.raw.put('ledger',m.ledger.filter(y=>y.kind!=='solution'))
    return m
  }
  const words=['by its name alone 2','by its name alone 3'],all=start(),whole=await all.run('remove')
  assert.deepEqual([whole.said,whole.told],[look,words],'control: both in one go')
  // `x` is the run before, unless it was killed: he saw its line, and it counts if that one leads.
  const finish=async(m,why,x)=>{
    const named=new Set()
    for(let i=0;i<4;i++) {
      if(x?.said[0]===look[0]) for(const y of x.told) named.add(Number(y.at(-1)))
      x=await m.run('remove')
      assert.deepEqual(x.sent.filter(n=>[2,3].includes(n)&&!named.has(n)),[],why+': deleted, and no line had named it')
      if(x.said[0]===done[0]) return
    }
    assert.fail('no way on: '+why)
  }
  for(let cut=1;cut<all.points.length;cut++) {
    const m=start()
    await m.run('remove',{cut})
    await finish(m,'cut at '+cut)
  }
  // Each saving of that run fails in its turn: the note's, the journal's, the ledger's.
  let failures=0,marks=0
  for(let k=1;;k++) {
    const m=start(),{put}=m.w.store
    let left=k
    m.w.store.put=(key,value)=>{
      if(--left===0) throw Error('EPERM')
      put(key,value)
    }
    const x=await m.run('remove')
    m.w.store.put=put
    if(left>0) break
    failures++
    // The mark's own save is the last one. If it fails nothing says so, and he is told once more.
    if(isDeepStrictEqual(x.said,look)) {
      assert.deepEqual([m.stage(2).told,m.stage(3).told],[false,false])
      const again=await m.run('remove')
      assert.deepEqual([again.said,again.sent,again.told],[look,[],words])
      marks++
    }
    await finish(m,'save '+k+' fails',x)
  }
  assert.deepEqual([failures>5,marks],[true,1])
})
test('O16 on record, and no list ever showed it: every removal names it until DONE, and that DONE too; one that a list had shown, or that this test deleted, is not named again',async()=>{
  const refused={step:n=>n===2?{status:400,code:no}:undefined},gone='on record, and not there 3'
  const start=async()=>{
    const m=new Microsoft()
    await m.run('make',{at:only(3,{late:60*minute})})
    return m
  }
  const c=await start(),one=await c.run('remove')
  assert.deepEqual([one.said,one.told],[done,[gone]],'control: one run, and its DONE says it')
  const m=await start(),a=await m.run('remove',{at:refused}),b=await m.run('remove',{at:refused}),z=await m.run('remove')
  assert.deepEqual([a.said,a.told],[failed('ROUTE_NO_SWITCH'),[gone,'delete refused 2']])
  assert.deepEqual([b.said,b.told],[failed('ROUTE_NO_SWITCH'),[gone,'delete refused 2']])
  assert.deepEqual([z.said,z.told],[done,[gone]])
  m.now+=60*minute
  assert.deepEqual(live(m).map(x=>x.name),['talon_day'],'ours has landed after that DONE')
  // Cut between the row's mark and the word: the next run says it.
  const k=await start(),all=await start(),marks=await all.run('remove',{at:refused})
  assert.deepEqual(marks.told,[gone,'delete refused 2'])
  await k.run('remove',{cut:all.points.lastIndexOf('saved ledger')+1})
  assert.deepEqual([k.ledger.filter(x=>x.removed).length,(await k.run('remove')).told],[1,[gone]])
  // It lands between two removals: the second deletes it, and after that nobody says that it may come.
  const l=await start()
  await l.run('remove',{at:refused})
  const d=await l.run('remove',{later:60*minute,at:refused}),e=await l.run('remove')
  assert.deepEqual([d.sent,d.told,e.said,e.told],[[3,2],['delete refused 2'],done,[]])
  // Taken from a list by its name, or built on: a list had shown it. Cleared by hand it is gone, and named once.
  for(const states of [{...upTo(2),3:['sent',30]},upTo(4)]) {
    const s=standing(new Microsoft(),states),day=s.things.find(x=>x.name==='talon_day')??s.put(3)
    if(!s.stage(3).ids.length) await s.run('remove')
    day.until=s.now
    assert.deepEqual((await s.run('remove',{at:refused})).told.filter(x=>x===gone).length,1)
    const last=await s.run('remove')
    assert.deepEqual([last.said,last.told.filter(x=>x===gone)],[done,[]])
  }
})
test('O17 the journal keeps the moment of every sending of a step: the look needs that of the one that is open, not only the last',async()=>{
  const m=new Microsoft()
  // Sent, the answer lost; it lands only as it is sent again, and the second sending is refused as a double of it.
  await m.run('make',{at:only(4,{lost:true,make:false})})
  const first=m.stage(4).sentAt
  assert.deepEqual(m.stage(4).moments,[first])
  const b=await m.run('make',{later:30*minute,at:{step:n=>{if(n===4) m.put(4,{from:Date.now()})}}}),its=m.stage(4)
  assert.deepEqual([b.said,its.open,its.byName?.length],[done,1,1],'one open sending, the first one, and the thing is ours by its name')
  assert.notEqual(its.sentAt,first)
  assert.deepEqual(its.moments,[first,its.sentAt])
  assert.deepEqual((await m.run('remove')).said,look)
  assert.deepEqual(m.stage(4).moments,[first,its.sentAt])
})
test('O18 the last step refused while an earlier sending of it is open: a column that has landed by the comparison is taken by its name and compared; more than are open are not',async()=>{
  for(const form of ['whole','single']) {
    const last=form==='whole'?8:26
    const start=async()=>{
      const m=new Microsoft({form}),x=await m.run('make',{at:only(last,{lost:true,make:false})})
      assert.deepEqual([x.said,m.stage(last).open],[failed('SENT_UNCONFIRMED'),1])
      const y=await m.run('make',{at:only(last,{status:400,code:no})})
      assert.deepEqual([y.said,m.stage(last).state,m.stage(last).open,y.told.includes('serial refused')],[done,'refused',1,true],'not landed yet')
      return m
    }
    const m=await start()
    m.put(last)
    const a=await m.run('make')
    assert.deepEqual([a.said,a.sent,m.stage(last).state,a.told.filter(x=>/serial|refused|there|sent/.test(x))],[done,[],'made',['sent without a clear answer '+last]],form)
    const wrong=await start(),bad=wrong.put(last)
    bad.body={...bad.body,MaxLength:5}
    const b=await wrong.run('make')
    assert.deepEqual([b.said,b.told.at(-1)],[failed('TABLE_MISMATCH'),'talon_event talon_serial length'],'compared like any other')
    const two=await start()
    two.put(last)
    two.put(last,{stranger:true})
    const d=await two.run('make')
    assert.deepEqual([d.said,two.stage(last).state,d.told.at(-1)],[failed('TARGET'),'refused','there, and more than was sent '+last])
  }
})
test('O19 busy, in the words that do not say that nothing was started: it may have made something, and the step can be sent again',async()=>{
  for(const code of [busy,'0x80071151','0x8004F077','0x80090447','0x80090446','0x80048563','0x80048543']) {
    assert.equal(shapes.madeNothing(3,{status:400,code}),false,code)
    const m=new Microsoft(),x=await m.run('make',{at:only(3,{status:400,code})})
    assert.deepEqual([x.said,x.told,m.stage(3).open],[stopped('SENT_UNCONFIRMED'),['busy 3'],1],code)
    assert.deepEqual((await m.run('make',{later:11*minute})).said,done,code)
    // The folder's removal beside another's of the kind: stopped, never "refused".
    const y=await m.run('remove',{at:only(2,{status:400,code})})
    assert.deepEqual([y.said,y.told.at(-1)],[stopped('REMOVAL_INTERRUPTED'),'busy 2'],code)
  }
})
const gone='on record, and not there 3',refuses=n=>only(n,{status:400,code:no})
// The answer named the day, and the power went before any list was read.
const answered=async()=>{
  const m=new Microsoft(),x=await m.run('make',{at:{read:name=>{if(name==='tableList'&&m.arrived.length===3) throw Error('the power went')}}})
  assert.deepEqual([x.said,x.sent,m.stage(3).state,m.ledger.length],[stopped('INTERNAL'),[1,2,3],'made',2],'control: on record, and no row says that a list has shown it')
  return m
}
const rowOfDay=m=>m.ledger.find(x=>x.name==='talon_day')
test('O20 “a list has shown it” is on file the moment any list shows it: once it is gone, one run says so, and no later one says that it may still land',async()=>{
  // The removal deletes it itself, and its window closes before the answer: its own list, read just before, had shown it.
  for(const start of [()=>standing(new Microsoft(),upTo(3)),answered]) {
    const m=await start(),a=await m.run('remove',{at:only(3,{closes:true})})
    assert.deepEqual([a.sent,m.things.find(x=>x.name==='talon_day').until!==undefined,rowOfDay(m).shown],[[3],true,true],'the delete arrived, and it went')
    const b=await m.run('remove',{at:refuses(2)}),c=await m.run('remove',{later:day})
    assert.deepEqual([b.told,c.said,c.told],[[gone,'delete refused 2'],done,[]])
  }
  // The making's list had shown it, and nothing was sent after it. Cleared by hand.
  const k=new Microsoft(),x=await k.run('make',{at:only(4,{stop:'before',code:'HOSTS_CHANGED'})})
  assert.deepEqual([x.said,k.stage(4).sentAt,rowOfDay(k).shown],[stopped('HOSTS_CHANGED'),null,true])
  k.things.find(y=>y.name==='talon_day').until=k.now
  const d=await k.run('remove',{at:refuses(2)}),e=await k.run('remove')
  assert.deepEqual([d.told,e.said,e.told],[[gone,'delete refused 2'],done,[]])
  // Two on record under one name. One shows while the run still waits for the other, and he closes the window.
  const w=standing(new Microsoft(),upTo(4)),[own]=w.stage(4).ids,late=w.put(4,{from:w.now+60*minute})
  w.raw.put('tables',{...w.journal,stages:w.journal.stages.with(3,{...w.stage(4),sentAt:new Date(w.now-minute).toISOString(),ids:[own,late.id]})})
  w.raw.put('ledger',w.ledger.filter(y=>y.name!=='talon_item'))
  const f=await w.run('remove',{at:{pause:()=>w.s.close()}})
  assert.deepEqual([f.said,w.ledger.filter(y=>y.name==='talon_item').map(y=>[y.id,y.shown])],[stopped('INTERRUPTED'),[[own,true],[late.id,undefined]]])
  // A row that was marked, and its thing shows after all: it is not removed. Cleared by hand after that, it is named anew.
  const m=new Microsoft()
  await m.run('make',{at:only(3,{late:60*minute})})
  assert.deepEqual((await m.run('remove',{at:refuses(2)})).told,[gone,'delete refused 2'])
  assert.deepEqual([rowOfDay(m).removed,rowOfDay(m).shown],[true,undefined])
  assert.deepEqual((await m.run('remove',{later:60*minute,at:refuses(3)})).told,['delete refused 3'])
  assert.deepEqual([rowOfDay(m).removed,rowOfDay(m).shown],[undefined,true])
  m.things.find(y=>y.name==='talon_day').until=m.now
  assert.deepEqual((await m.run('remove',{at:refuses(2)})).told,[gone,'delete refused 2'])
  const z=await m.run('remove')
  assert.deepEqual([z.said,z.told],[done,[]])
})
test('O21 the word comes before the row is marked: cut at any point, or a save that fails, and by DONE some run has said that it was not there',async()=>{
  const start=()=>{
    const m=standing(new Microsoft(),upTo(4))
    m.things.find(x=>x.name==='talon_day').until=m.now
    return m
  }
  const all=start(),x=await all.run('remove')
  assert.deepEqual([x.said,x.told.filter(y=>y===gone)],[done,[gone]],'control')
  assert.deepEqual([all.points.includes('saved ledger'),all.points.at(-1)],[true,'saved tables'],'the last save closes the journal')
  const ends=async(m,told,why)=>{
    const y=await m.run('remove')
    assert.deepEqual(y.said,done,why)
    assert.ok([...told,...y.told].includes(gone),'DONE, and no run ever said it: '+why)
  }
  for(let cut=1;cut<all.points.length;cut++) {
    const m=start()
    await ends(m,(await m.run('remove',{cut})).told,'cut at '+cut)
  }
  for(let k=1;;k++) {
    const m=start(),{put}=m.w.store
    let left=k
    m.w.store.put=(key,value)=>{
      if(--left===0) throw Error('EPERM')
      put(key,value)
    }
    const {told,said:line}=await m.run('remove')
    m.w.store.put=put
    if(left>0) break
    assert.notDeepEqual(line,done)
    await ends(m,told,'save '+k+' fails')
  }
})
test('O22 at the comparison a list that is not well formed is “not known”, never “absent”: FORM, and nothing is said of what it lacks',async()=>{
  const bad={MetadataId:null,LogicalName:'x',SchemaName:'x'},compared=m=>m.arrived.length===8
  // The running number refused at its only sending, and a column of its name that another made just then.
  const refused=async read=>{
    const m=new Microsoft()
    return m.run('make',{at:{step:n=>{
      if(n!==8) return
      m.put(8,{stranger:true,from:Date.now()+3000})
      return {status:400,code:no}
    },read:(name,{logical,value})=>read&&name==='columnList'&&logical==='talon_event'&&m.stage(8).state==='refused'?[...value,bad]:undefined}})
  }
  const c=await refused(false),x=await refused(true)
  assert.deepEqual([c.said,c.told.includes('there, and not ours 8')],[done,true],'control')
  assert.deepEqual([x.said,x.told],[stopped('FORM'),['refused 8']])
  // A listed table, column or link that such a list lacks is not called missing.
  for(const [list,logical] of [['tableList'],['columnList','talon_day'],['columnList','talon_event'],['linkList','talon_item']]) for(const how of ['lacks','is not well formed']) {
    const m=new Microsoft(),its={tableList:'talon_day',columnList:logical==='talon_day'?'talon_title':'talon_serial',linkList:'talon_item_day'}[list]
    let asked=false
    const y=await m.run('make',{at:{read:(name,{logical:of,value})=>{
      // Of the last step its own list is read once more before the comparison begins with the environment.
      if(name==='organisation'&&compared(m)) asked=true
      if(!asked||name!==list||of!==logical) return
      const rest=value.filter(z=>(z.LogicalName??z.SchemaName)!==its)
      assert.equal(rest.length,value.length-1,'control: it was there')
      return how==='lacks'?rest:[...rest,bad]
    }}})
    assert.deepEqual(y.said,how==='lacks'?failed('TABLE_MISMATCH'):stopped('FORM'),[list,logical,how].join(' '))
    if(how!=='lacks') assert.deepEqual(y.told,[],[list,logical].join(' '))
  }
})
test('O23 the accounts’ mark comes between the command’s first reading and the table’s last question: a making opens no window beside it; a removal still opens',async()=>{
  // `change` is made just before reading number `nth` of his approvals: 1 is the command's own, 2 is the table's last question.
  const changed=async(m,part,nth)=>{
    const {get}=m.w.store
    let n=0
    m.w.store.get=key=>{
      if(key==='lists'&&++n===nth) setMark(m.w)
      return get(key)
    }
    const x=await m.run(part)
    assert.ok(n>=nth,'control: it was read so often')
    return x
  }
  for(const [nth,line] of [[1,'NOT_APPROVED'],[2,'FIRST_LOOK_CHANGED'],[3,'FIRST_LOOK_CHANGED'],[4,'FIRST_LOOK_CHANGED']]) {
    const m=new Microsoft(),x=await changed(m,'make',nth)
    assert.deepEqual([x.said,x.sent,m.trail],[stopped(line),[],[]],String(nth))
  }
  assert.deepEqual((await changed(standing(new Microsoft(),upTo(8)),'remove',2)).said,done)
})
const begun=stopped('REMOVAL_INTERRUPTED'),item=m=>m.things.find(x=>x.name==='talon_item'),marked=m=>m.journal.removing!==undefined
// The word is refused before any window: nothing is asked, nothing is sent, and a note says why.
async function shutOut(m,why) {
  const before=m.journal,x=await m.run('make')
  assert.deepEqual([x.said,x.exit,x.sent,m.trail,x.trace.includes('close'),x.window.map(y=>[y.stage,y.code,y.detail])],
    [begun,1,[],[],false,[['start','REMOVAL_INTERRUPTED','removal begun']]],why)
  assert.deepEqual(m.journal,before,why)
}
// Everything goes, the journal closes, and the next making opens its own, which the old one does not bind.
async function startsClean(m,why) {
  const x=await m.run('remove')
  assert.deepEqual([x.said,m.journal.closed!==null],[done,true],why)
  const y=await m.run('make')
  assert.deepEqual([y.said,y.sent.length,marked(m)],[done,m.form==='whole'?8:26,false],why)
}
test('O24 once a removal has sent a delete, a making is refused before its window until a removal has ended DONE: the delete may still be under way',async()=>{
  // Microsoft takes the delete of talon_item and is slow, and the window closes before its answer.
  for(const form of ['whole','single']) for(const n of [5,form==='whole'?8:26]) {
    const m=standing(new Microsoft({form}),upTo(n)),a=await m.run('remove',{at:only(4,{late:5*minute,closes:true})})
    assert.deepEqual([a.said,a.sent,item(m).until>m.now],[stopped('INTERRUPTED'),[4],true],'control: it still stands, and is on its way out')
    for(const later of [0,minute,10*minute]) {
      m.now+=later
      await shutOut(m,[form,n,later].join(' '))
    }
    assert.ok(item(m).until<=m.now,'control: it is gone, and that changes nothing')
    await startsClean(m,form+' '+n)
  }
  // Whatever its answer was: a clear refusal, busy, a number, none, gone at once, or refused by the door itself.
  for(const how of [{status:400,code:no},{status:400,code:busy},{status:500,make:true,late:20*minute},{status:404,make:false},{lost:true,make:true,late:20*minute},{lost:true,make:false},
    {closes:true},{late:20*minute},{stop:'before',code:'HOSTS_CHANGED'},{stop:'before',code:'REQUEST',failed:true}]) {
    const m=standing(new Microsoft(),upTo(8)),a=await m.run('remove',{at:only(4,how)})
    assert.notDeepEqual(a.said,done)
    await shutOut(m,JSON.stringify(how))
    m.now+=30*minute
    await startsClean(m,JSON.stringify(how))
  }
  // Three have gone, the fourth is refused; and the moment on file is that of the last delete.
  const m=standing(new Microsoft(),upTo(8)),a=await m.run('remove',{at:only(2,{status:400,code:no})})
  assert.deepEqual([a.sent,m.journal.removing>m.journal.opened,Date.parse(m.journal.removing)<=m.now],[[4,5,3,2],true,true])
  await shutOut(m,'three gone')
  const first=m.journal.removing
  await m.run('remove',{at:only(2,{status:400,code:no}),later:minute})
  assert.ok(m.journal.removing>first)
  await startsClean(m,'three gone')
})
test('O24a killed at any point of a removal, or a save that fails: a delete never leaves before the journal says so, and only a removal that came so far shuts the making',async()=>{
  const start=()=>standing(new Microsoft(),upTo(8)),all=start(),met=new Set()
  await all.run('remove')
  // One of two things is so after such a run, and nothing between them.
  const after=async(m,why)=>{
    if(m.journal.closed) return
    if(m.arrived.length) assert.ok(marked(m),'a delete had left, and nothing on file says so: '+why)
    met.add([m.arrived.length>0,marked(m)].join())
    if(marked(m)) return shutOut(m,why)
    const x=await m.run('make')
    assert.deepEqual([x.said,x.sent],[done,[]],why)
  }
  for(let cut=1;cut<=all.points.length;cut++) {
    const m=start()
    await m.run('remove',{cut,at:only(4,{late:5*minute})})
    await after(m,'cut at '+cut)
  }
  for(let k=1;;k++) {
    const m=start(),{put}=m.w.store
    let left=k
    m.w.store.put=(key,value)=>{
      if(--left===0) throw Error('EPERM')
      put(key,value)
    }
    await m.run('remove')
    m.w.store.put=put
    if(left>0) break
    await after(m,'save '+k+' fails')
  }
  assert.deepEqual([...met].sort(),['false,false','false,true','true,true'],'before the mark, between the mark and the delete, and after it')
})
test('O24b a removal that sent no delete shuts nothing; and the run asks the journal once more itself, under the lock',async()=>{
  // It waited for a link on its way, and he closed the window.
  const m=standing(new Microsoft(),{...upTo(5),6:['sent',2,true]}),a=await m.run('remove',{at:{pause:()=>m.s.close()}})
  assert.deepEqual([a.said,a.sent,marked(m)],[stopped('INTERRUPTED'),[],false])
  assert.deepEqual((await m.run('make')).said,done)
  // Another console's removal sent its first delete after the command had asked.
  for(const removing of ['2026-12-28T02:00:00.000Z',null,'x']) {
    const k=standing(new Microsoft(),upTo(8)),{lock}=k.w.store
    k.w.store.lock=fn=>{
      k.raw.put('tables',{...k.journal,removing})
      return lock(fn)
    }
    const x=await k.run('make')
    assert.deepEqual([x.said,x.sent,x.told,k.trail],[begun,[],['removal begun'],[]],String(removing))
  }
})
test('O25 only a row of what this journal holds is marked as shown or loses “removed”: never that of a closed journal’s thing, nor of anybody else’s',async()=>{
  // A first making's table is named by its answer and lands a day late. Its removal says so, ends DONE and closes the journal.
  const m=new Microsoft()
  await m.run('make',{at:only(3,{late:day})})
  const old=m.things.find(x=>x.name==='talon_day'),row=()=>m.ledger.find(x=>x.id===old.id)
  assert.deepEqual([(await m.run('remove')).said,row().removed,row().shown,madeKinds(m.w.store)],[done,true,undefined,[]],'control')
  const was=row()
  // The second making: the old table lands between its first look and its own step, which stops on it.
  const c=await m.run('make',{at:{read:(name,{n})=>{
    if(name!=='tableList'||n!==2) return
    old.from=0
    return m.rows('tableList')
  }}})
  assert.deepEqual([c.said,c.told],[stopped('EXISTS'),['there and never sent 3']],'control')
  assert.deepEqual(row(),was,'after the second making')
  const d=await m.run('remove')
  assert.deepEqual([d.said,d.told,m.journal.closed!==null],[done,['there, and not ours 3'],true])
  old.until=m.now
  assert.deepEqual([row(),madeKinds(m.w.store)],[was,[]],'nothing of ours is left, and nothing is owed')
  // The old thing taken by its name, while a sending of the second journal is open: it is this journal's from then on.
  const t=new Microsoft()
  await t.run('make',{at:only(3,{late:day})})
  await t.run('remove')
  const its=t.things.find(x=>x.name==='talon_day'),e=await t.run('make',{at:{step:k=>{
    if(k!==3) return
    its.from=0
    return {lost:true,make:false}
  }}}),now=t.ledger.find(x=>x.id===its.id)
  assert.deepEqual([e.said,t.stage(3).ids,now.shown,now.removed],[done,[its.id],true,undefined])
  assert.deepEqual((await t.run('remove')).said,look)
  assert.deepEqual([(await t.run('remove')).said,t.ledger.every(x=>x.removed),madeKinds(t.w.store)],[done,true,[]])
  // A row of another's thing of the same kind, which the same list shows.
  const k=new Microsoft(),theirs={kind:'publisher',id:id(90),name:'microsoft',operation:'x',removed:true}
  k.raw.put('ledger',[theirs])
  for(const part of ['make','remove']) {
    assert.deepEqual((await k.run(part)).said,done)
    assert.deepEqual(k.ledger.find(x=>x.name==='microsoft'),theirs,part)
  }
})

// Astra's first seat (chat 592). Everything on record stands there under its own id, alone, on every list that a making reads.
// Somebody takes our thing of step n away and puts his own under its name (swap), only takes it (gone), or puts his beside
// it. His is made like ours, and what stood in our table stands in his: only the ids tell them apart.
function meddle(m,n,how) {
  const now=Date.now()
  if(how!=='beside') m.things.find(x=>x.id===m.stage(n).ids[0]).until=now
  if(how!=='gone') m.put(n,{stranger:true,from:now})
}
// The steps whose things an instruction names: the folder, and the tables of a column or a link.
const names=(m,n)=>n<3?[]:n<6?[2]:[2,...m.step(n).kind==='link'?[3]:[],[3,4,5].find(k=>m.step(k).name===m.step(n).table)]
const listOf={publisher:'publisherList',solution:'solutionList',table:'tableList',column:'columnList',link:'linkList'}
const itsList=(m,n)=>listOf[m.step(n).kind]+(n>5?' '+m.step(n).table:'')
test('O26 a thing on record replaced, taken away or doubled after any reading of a making: the next list of its kind ends the run, and nothing that names it leaves after that list',async()=>{
  // Every fifth way of the first list and every 101st of the second; all of the first were tried once (the build order).
  for(const [form,every] of [['whole',5],['single',101]]) {
    const good=new Microsoft({form}),made=new Map()
    let reads=0
    await good.run('make',{at:{read() {
      reads++
      for(const x of good.journal?.stages??[]) if(x.ids.length&&!made.has(x.n)) made.set(x.n,reads)
    }}})
    let tried=0,turn=0
    const met=new Set()
    for(const [n,first] of made) for(let k=first;k<=reads;k++) for(const how of ['swap','gone','beside']) {
      if(turn++%every) continue
      const m=new Microsoft({form}),{tableStep}=m,seen=new Map(),why=[form,how,'step '+n,'reading '+k].join(', ')
      const bad=[]
      let count=0,sent=0
      const after=b=>seen.get(itsList(m,b))>k
      m.tableStep=order=>{
        for(const b of names(m,order.n)) {
          if(!(seen.get(itsList(m,b))>sent)) bad.push('it did not look at '+b+' since the last instruction, before '+order.n)
          if(b===n&&after(n)) bad.push('built on it: '+order.n)
        }
        sent=count
        return tableStep(order)
      }
      const x=await m.run('make',{at:{read(name,{logical}) {
        seen.set(name+(logical?' '+logical:''),++count)
        if(count===k) meddle(m,n,how)
      }}})
      assert.deepEqual(bad,[],why)
      const end=how==='gone'?[failed('TABLE_MISMATCH'),'gone '+n]:[failed('TARGET'),'there, and not ours '+n]
      tried++
      met.add([how,after(n)].join())
      if(after(n)) {
        assert.deepEqual([x.said,x.told.at(-1)],end,why)
        continue
      }
      // Its list was not read again. The next word finds it, before anything is sent.
      if(how==='swap') assert.deepEqual(x.said,done,why)
      const next=await m.run('make')
      assert.deepEqual([next.said,next.sent,next.told.at(-1)],[end[0],[],end[1]],why)
    }
    assert.ok(tried>50,'control: '+tried)
    assert.equal(met.size,6,[...met].join(' '))
  }
})
test('O27 a list a little behind lacks what is on record, wherever a making reads it: it looks again, sends nothing twice and ends DONE',async()=>{
  const lists=Object.values(listOf),good=new Microsoft()
  let reads=0,waited=0
  await good.run('make',{at:{read:name=>{if(lists.includes(name)) reads++}}})
  for(let k=1;k<=reads;k++) {
    const m=new Microsoft()
    let count=0,from
    const x=await m.run('make',{at:{read(name,{value}) {
      if(!lists.includes(name)) return
      if(++count===k) from=Date.now()
      if(!m.journal||from===undefined||Date.now()-from>=40000) return
      const ours=new Set(m.journal.stages.flatMap(y=>y.ids))
      return value.filter(y=>!ours.has(y.publisherid??y.solutionid??y.MetadataId))
    }}})
    assert.deepEqual([x.said,x.sent,m.things.length],[done,[1,2,3,4,5,6,7,8],8],String(k))
    if(m.waits) waited++
  }
  assert.ok(waited>25,'control: '+waited)
})
test('O28 the first check: a publisher whose prefix the answer leaves out, or gives as no text, is “not known”: FORM, nothing saved and nothing sent; one that has none is in nobody’s way',async()=>{
  for(const [prefix,line] of [[undefined,stopped('FORM')],[7,stopped('FORM')],[{},stopped('FORM')],['Talon',stopped('EXISTS')],[null,done],['',done],['other',done]]) {
    const its={publisherid:id(80),uniquename:'other',...prefix===undefined?{}:{customizationprefix:prefix}}
    const m=new Microsoft(),x=await m.run('make',{at:{read:(name,{value})=>name==='publisherList'?[its,...value]:undefined}})
    assert.deepEqual([x.said,x.sent.length,m.journal===undefined],[line,line===done?8:0,line!==done],String(prefix))
  }
})
test('O29 the comparison: a row of the four typed lists that cannot be read, or one of ours that its list lacks, is “not known”, never a difference: FORM, one fixed word of what was not known, and the word again ends it',async()=>{
  const ours={textColumns:['talon_title',{MaxLength:null},{MaxLength:'300'},{AutoNumberFormat:undefined},{AutoNumberFormat:7}],longColumns:['talon_contents',{MaxLength:undefined}],
    wholeColumns:['talon_pos',{MinValue:null},{MaxValue:undefined},{MaxValue:'x'}],dateColumns:['talon_date',{Format:undefined},{DateTimeBehavior:null},{DateTimeBehavior:{}}]}
  const words={MaxLength:'length',AutoNumberFormat:'format',MinValue:'range',MaxValue:'range',Format:'behaviour',DateTimeBehavior:'behaviour'}
  for(const [list,[name,...facts]] of Object.entries(ours)) {
    const itself={textColumns:'text',longColumns:'long',wholeColumns:'whole',dateColumns:'date'}[list]+' columns'
    const one=change=>v=>v.map(x=>x.LogicalName===name?{...x,...change}:x)
    for(const [why,change,word=itself] of [['null',v=>[null,...v.slice(1)]],['no name',v=>[{...v[0],LogicalName:undefined},...v.slice(1)]],['a name that is no text',v=>[...v,{LogicalName:7}]],['lacks it',v=>v.filter(x=>x.LogicalName!==name)],
      ['twice',v=>[...v,...v]],...facts.map(x=>[JSON.stringify(x),one(x),words[Object.keys(x)[0]]])]) {
      const m=new Microsoft(),x=await m.run('make',{at:{read:(key,{logical,value})=>key===list&&logical===(list==='dateColumns'?'talon_day':'talon_event')?change(value):undefined}})
      assert.deepEqual([x.said,x.sent.length,x.told],[stopped('FORM'),8,[word+' not known']],list+', '+why)
      const again=await m.run('make')
      assert.deepEqual([again.said,again.sent],[done,[]])
    }
    // Of a column that is not ours nothing is asked but its name.
    const m=new Microsoft(),x=await m.run('make',{at:{read:(key,{value})=>key===list?[...value,{LogicalName:'createdon'}]:undefined}})
    assert.deepEqual(x.said,done,list)
  }
})
test('O30 the change log as it reads back, of each column of ours, each table and the environment: on, off or not known, and no other text',async()=>{
  const secret='someone@example.invalid',states=[[{Value:true},'on'],[{Value:false},'off'],[undefined,'not known'],[null,'not known'],[{},'not known'],[{Value:secret},'not known']]
  for(const [state,word] of states) {
    const m=new Microsoft(),x=await m.run('make',{at:{read(name,{logical,value}) {
      if(name==='columnList'&&logical==='talon_day') return value.map(y=>y.LogicalName==='talon_title'?{...y,IsAuditEnabled:state}:y)
      if(name==='tableList') return value.map(y=>y.LogicalName==='talon_item'?{...y,IsAuditEnabled:state,ChangeTrackingEnabled:word==='not known'?undefined:false}:y)
      if(name==='organisation') return [{...value[0],isauditenabled:state?.Value}]
    }}}),[day,item,event]=x.notes
    assert.deepEqual(x.said,done)
    assert.deepEqual(day.audit,[['talon_dayid','on'],['talon_name','on'],['talon_title',word],['talon_contents','on'],['talon_date','on']])
    assert.deepEqual([item,event].map(y=>[y.audit.length,y.audit.every(([,z])=>z==='on')]),[[6,true],[16,true]])
    assert.deepEqual(x.told.slice(3),word==='on'?[]:['change log switch '+word,'talon_item change log '+word,...word==='off'?[]:['talon_item change tracking not known']])
    assert.ok(!JSON.stringify(x.notes).includes(secret))
  }
})
test('O31 a trip that comes just as the window’s note is written: no DONE, and the run’s own note still ends with “not done”',async()=>{
  for(const part of ['make','remove']) for(const how of ['trip','frame','the note is not saved','nothing']) {
    const m=part==='make'?new Microsoft():standing(new Microsoft(),upTo(8)),{put}=m.w.store
    m.w.store.put=(key,value)=>{
      const its=key.startsWith('looks:')&&value.at(-1).code==='OK'
      if(its&&how==='the note is not saved') throw Error('EPERM')
      put(key,value)
      if(its&&how==='trip') trip(m)
      if(its&&how==='frame') m.s.tab.heard.frameattached({})
    }
    const x=await m.run(part),why=part+', '+how
    if(how==='nothing') {
      assert.deepEqual([x.said,x.told.includes('not done')],[done,false],why)
      continue
    }
    assert.deepEqual([x.said[0],x.notes.at(-1).detail,x.window.at(-1)?.code],how==='the note is not saved'?[stopped('INTERNAL')[0],'not done',undefined]:[failed('UNROUTED')[0],'not done','OK'],why)
    if(part==='remove') assert.equal(m.journal.closed,null,why)
  }
})

// The reader of that cure (chat 592).
test('O32 the running number refused, and another’s column of its name, whatever it is made like: told, left, compared with nothing; DONE, and the removal goes on',async()=>{
  for(const form of ['whole','single']) {
    const last=form==='whole'?8:26
    for(const change of [{},{MaxLength:100},{AutoNumberFormat:undefined},{AttributeType:'Memo','@odata.type':'Microsoft.Dynamics.CRM.MemoAttributeMetadata'}]) {
      const m=new Microsoft({form}),why=form+' '+JSON.stringify(change)
      const x=await m.run('make',{at:{step:n=>{
        if(n!==last) return
        m.put(last,{stranger:true,body:{...JSON.parse(m.step(last).body),...change}})
        return {status:400,code:no}
      }}})
      assert.deepEqual([x.said,m.stage(last).state,m.stage(last).ids],[done,'refused',[]],why)
      assert.deepEqual(x.told.filter(y=>!y.endsWith('read back')),['refused, and there '+last,'there, and not ours '+last,'serial refused'],why)
      const again=await m.run('make')
      assert.deepEqual([again.said,again.sent],[done,[]],why)
      assert.deepEqual((await m.run('remove')).said,done,why)
    }
  }
})
test('O33 the comparison: an ownership, a set name, a kind or a link’s own words that an answer leaves out are “not known”, never a difference: FORM, its one fixed word, and the word again ends it',async()=>{
  const cases=[['tableList',undefined,'LogicalName','talon_day','OwnershipType','ownership'],['tableList',undefined,'LogicalName','talon_event','EntitySetName','set name'],['columnList','talon_day','LogicalName','talon_title','AttributeType','kind'],
    ['columnList','talon_item','LogicalName','talon_dayid','AttributeType','kind'],...['ReferencedEntity','ReferencingEntity','ReferencingAttribute','CascadeConfiguration'].map(key=>['linkList','talon_item','SchemaName','talon_item_day',key,'link'])]
  for(const [list,logical,by,name,key,word] of cases) for(const value of [undefined,null,'']) {
    const m=new Microsoft(),why=[list,key,String(value)].join(' ')
    const x=await m.run('make',{at:{read:(k,{logical:of,value:all})=>k===list&&of===logical?all.map(y=>y[by]===name?{...y,[key]:value}:y):undefined}})
    assert.deepEqual([x.said,x.sent.length,x.told],[stopped('FORM'),8,[word+' not known']],why)
    const again=await m.run('make')
    assert.deepEqual([again.said,again.sent],[done,[]],why)
  }
})
test('O34 a FORM that would come back every time says on file what was not known, in our own words: the prefix of a publisher, or a fact of the comparison; a list that failed says nothing',async()=>{
  const secret='someone@example.invalid',run=async read=>{
    const x=await new Microsoft().run('make',{at:{read}})
    assert.deepEqual(x.said,stopped('FORM'))
    assert.ok(!JSON.stringify([x.notes,x.window]).includes(secret))
    return [x.sent.length,x.told]
  }
  const on=(list,change)=>(name,{value})=>name===list?change(value):undefined
  assert.deepEqual(await run(on('publisherList',v=>v.map(({customizationprefix:_,...x})=>x))),[0,['publisher prefix not known']])
  assert.deepEqual(await run(on('publisherList',v=>v.map(x=>({...x,customizationprefix:{Value:secret}})))),[0,['publisher prefix not known']])
  assert.deepEqual(await run(on('publisherList',()=>500)),[0,[]])
  // Left out of every column that has none, in all three tables: one word.
  assert.deepEqual(await run(on('textColumns',v=>v.map(({AutoNumberFormat:f,...x})=>f?{...x,AutoNumberFormat:f}:x))),[8,['format not known']])
  assert.deepEqual(await run(on('textColumns',v=>v.map(x=>({...x,MaxLength:secret,AutoNumberFormat:{Value:secret}})))),[8,['length not known','format not known']])
  assert.deepEqual(await run(on('textColumns',()=>500)),[8,[]])
})
test('O35 a thing on record that one reading lacks, long after its sending, is looked for once more, 15 seconds on: gone only if that one lacks it too',async()=>{
  for(const [form,every] of [['whole',1],['single',4]]) {
    const last=form==='whole'?8:26,lists=Object.values(listOf)
    // `lacks` says of the reading number k, and of those that follow, whether each lacks all that is ours, or how it fails.
    const tried=async(k,...lacks)=>{
      const m=standing(new Microsoft({form}),upTo(last)),ours=new Set(m.journal.stages.flatMap(y=>y.ids)),lacked=[]
      let count=0
      const x=await m.run('make',{at:{read(name,{logical,value}) {
        if(!lists.includes(name)) return
        const how=lacks[++count-k]
        if(how!==true) return how||undefined
        const rest=value.filter(y=>!ours.has(y.publisherid??y.solutionid??y.MetadataId))
        if(rest.length===value.length) return
        lacked.push([name+(logical?' '+logical:''),Date.now()])
        return rest
      }}})
      return {m,x,lacked,count}
    }
    const {count:reads,x:good}=await tried(0)
    assert.deepEqual(good.said,done)
    let met=0
    for(let k=1;k<=reads;k+=every) {
      const one=await tried(k,true),why=form+' '+k
      assert.deepEqual([one.x.said,one.x.sent,one.m.waits,one.x.told.some(y=>y.startsWith('gone'))],[done,[],one.lacked.length,false],why)
      if(!one.lacked.length) continue
      met++
      assert.equal(one.count,reads+1,'one reading more, '+why)
      const [[key]]=one.lacked,n=Array.from({length:last},(_,i)=>i+1).find(y=>itsList(one.m,y)===key)
      const two=await tried(k,true,true)
      assert.deepEqual([two.x.said,two.x.sent,two.x.told],[failed('TABLE_MISMATCH'),[],['gone '+n]],why)
      assert.deepEqual(two.lacked.map(([y])=>y),[key,key],why)
      assert.ok(two.lacked[1][1]-two.lacked[0][1]>=15000,why)
      // Two that lack it, but not in a row; and a second one that says nothing.
      assert.deepEqual((await tried(k,true,false,true)).x.said,done,why)
      const failing=await tried(k,true,500)
      assert.deepEqual([failing.x.said,failing.x.told],[stopped('FORM'),[]],why)
    }
    assert.ok(met>5,'control: '+met)
  }
  // Two in a row, and each lacks another table: neither is gone.
  const two=standing(new Microsoft(),upTo(8)),missing=['talon_day','talon_item']
  const each=await two.run('make',{at:{read(name,{value}) {
    if(name!=='tableList'||!missing.length) return
    const its=missing.shift()
    return value.filter(y=>y.LogicalName!==its)
  }}})
  assert.deepEqual([each.said,each.sent,missing,two.waits],[done,[],[],2])
  // The reader's own: in mid-making, the folder's list, once.
  const m=new Microsoft({form:'single'})
  let hit=false
  const x=await m.run('make',{at:{step:()=>({slow:40000}),read(name,{value}) {
    if(name!=='solutionList'||hit||m.arrived.length<20) return
    hit=true
    return value.slice(0,1)
  }}})
  assert.deepEqual([x.said,x.sent.length,hit],[done,26,true])
})
// One reading alone lacks what is on record, though it stands there. `k` counts a removal's lists; `lacks` says of number k
// and of those that follow whether each lacks all that is ours, or how it fails.
async function slipping(m,how,k,...lacks) {
  const lists=Object.values(listOf),ours=new Set(m.journal.stages.flatMap(y=>y.ids)),lacked=[]
  let count=0
  const x=await m.run('remove',{at:{step:how,read(name,{value}) {
    if(!lists.includes(name)) return
    const said=lacks[++count-k]
    if(said!==true) return said||undefined
    const rest=value.filter(y=>!ours.has(y.publisherid??y.solutionid??y.MetadataId))
    if(rest.length===value.length) return
    lacked.push(name)
    return rest
  }}})
  return {x,lacked,count}
}
const gives=m=>[m.stage(1).ids,m.ledger.map(x=>[x.name,x.removed]),m.journal.closed!==null,live(m).filter(x=>['publisher','solution','table'].includes(x.kind)).map(x=>x.name)]
test('O36 a removal: one reading that lacks what is on record changes nothing, wherever it comes: at the first look, after a delete, at the last look',async()=>{
  // The name tag, the folder and a table, each lacking once at the last look: before, the first ended DONE with it still there.
  for(const [list,nth] of [['publisherList',2],['solutionList',2],['tableList',4],['publisherList',1],['solutionList',1],['tableList',1]]) {
    const m=standing(new Microsoft(),upTo(8))
    let n=0
    const x=await m.run('remove',{at:{read(name,{value}) {if(name===list&&++n===nth) return value.slice(0,1)}}})
    assert.deepEqual([x.said,x.told,x.sent,m.waits>0],[done,[],order,true],list+' '+nth)
    assert.deepEqual([live(m).length,m.ledger.every(y=>y.removed),m.journal.closed!==null],[0,true,true],list+' '+nth)
  }
  // At any reading of a removal of any kind he sees, reads and gets just what he would have.
  const whole=()=>standing(new Microsoft(),upTo(8)),byHand=()=>{
    const m=whole()
    m.things.find(y=>y.name==='talon_day').until=m.now
    return m
  }
  const byName=async()=>{
    const m=new Microsoft()
    await m.run('make',{at:only(4,{lost:true})})
    return m
  }
  for(const [why,start,how] of [['plain',whole],['26',()=>standing(new Microsoft({form:'single'}),upTo(26))],['each delete slow',whole,()=>({late:40000})],['refused',whole,n=>n===2?{status:400,code:no}:undefined],
    ['busy',whole,n=>n===3?{status:400,code:busy}:undefined],['refused, and gone all the same',whole,n=>n===2?{status:400,code:no,make:true}:undefined],['lost',whole,n=>n===5?{lost:true}:undefined],['one cleared by hand',byHand],['by its name alone',byName]]) {
    const good=await start(),one=await slipping(good,how,0)
    let met=0
    for(let k=1;k<=one.count;k++) {
      const m=await start(),y=await slipping(m,how,k,true)
      assert.deepEqual([y.x.said,y.x.told,y.x.sent,...gives(m)],[one.x.said,one.x.told,one.x.sent,...gives(good)],why+', reading '+k)
      met+=y.lacked.length
    }
    assert.ok(met>=(why==='by its name alone'?4:9),why+' '+met)
  }
})
test('O37 a removal calls a thing of ours absent only when two readings in a row, 15 seconds apart, lack it: only then its row is marked and the word is said; a second that shows it goes on, one that is not known is FORM',async()=>{
  // Cleared by hand: nothing is on file of it before the second reading.
  for(const [n,list] of [[1,'publisherList'],[2,'solutionList'],[3,'tableList']]) {
    const m=standing(new Microsoft(),upTo(n)),{name}=m.step(n),row=()=>m.ledger.find(x=>x.name===name),at=[]
    m.things.find(x=>x.name===name).until=m.now
    const x=await m.run('remove',{at:{read(key) {
      if(key!==list||row().removed) return
      at.push(Date.now())
      const words=m.w.store.entries('looks').flat().filter(y=>y.stage==='remove').length
      assert.deepEqual([row().removed,words],[undefined,0],'nothing on file yet, reading '+at.length)
    }}})
    assert.deepEqual([x.said,x.told,row().removed],[done,['on record, and not there '+n],true],name)
    assert.ok(at.length>1&&at[1]-at[0]>=15000,name+': two, 15 seconds apart')
  }
  // The second one fails: nothing is said, nothing is marked, and the word again ends it.
  const good=await slipping(standing(new Microsoft(),upTo(8)),undefined,0)
  let shown=0
  for(let k=1;k<=good.count;k++) {
    const m=standing(new Microsoft(),upTo(8)),{x,lacked}=await slipping(m,undefined,k,true,500)
    if(!lacked.length) continue
    shown++
    assert.deepEqual([x.said,x.told,m.ledger.filter(y=>y.removed&&live(m).some(z=>z.id===y.id))],[stopped('FORM'),[],[]],String(k))
    const again=await m.run('remove')
    assert.deepEqual([again.said,m.arrived.length,live(m).length],[done,5,0],String(k))
  }
  assert.ok(shown>=9,'control: '+shown)
  // After a delete that Microsoft is slow with, one that lacks it is no end of the wait; and it is sent once.
  const m=standing(new Microsoft(),upTo(8))
  let after=0
  const x=await m.run('remove',{at:{step:n=>n===5?{late:3*minute}:undefined,read(name,{value}) {
    if(name==='tableList'&&m.arrived.some(y=>y.n===5)&&++after===3) return value.filter(y=>y.LogicalName!=='talon_event')
  }}})
  assert.deepEqual([x.said,x.sent,x.told,after>10],[done,order,[],true])
  // What it costs: one reading and its 15 seconds more for each of the five.
  const plain=standing(new Microsoft(),upTo(8)),p=await plain.run('remove')
  assert.deepEqual([p.said,plain.waits,p.took<2.5*minute],[done,5,true])
})
test('O38 a removal: a thing that was absent at its turn, and that a later list shows, has its turn again before the next: DONE, everything gone, each delete once',async()=>{
  for(const upto of [5,8]) for(const [n,name,sent] of [[4,'talon_item',[5,4,3,2,1]],[5,'talon_event',[4,3,5,2,1]]]) {
    // It is on record, and lands only once its row has been marked: too late for its turn.
    const m=standing(new Microsoft(),upTo(upto)),its=m.things.find(x=>x.name===name),row=()=>m.ledger.find(x=>x.id===its.id),why=name+' '+upto
    const links=m.things.filter(x=>x.table===name)
    for(const x of [its,...links]) x.from=Infinity
    // With its link it would hold the day, so it lands while the event's own turn goes on; the event has no link here.
    const x=await m.run('remove',{at:{read() {if(row().removed) for(const y of [its,...n===4||upto===5?links:[]]) y.from=Math.min(y.from,Date.now())}}})
    assert.deepEqual([x.said,x.sent,x.told],[done,sent,['on record, and not there '+n]],why)
    assert.deepEqual([live(m).length,m.ledger.every(y=>y.removed),m.journal.closed!==null],[0,true,true],why)
  }
})
