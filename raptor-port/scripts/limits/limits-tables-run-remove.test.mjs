// `tables remove`, typed (D4526, part 5): the design's section 5, on journals written by hand, against the one stand-in of
// Microsoft in limits-tables-run.test.mjs. No browser. All names and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {id} from './fixtures.mjs'
import {madeKinds,tablesStand} from './limits-local.mjs'
import {userRows} from './limits-live-standin.mjs'
import {fingerprint} from './limits-lib.mjs'
import {moment} from './limits-looks.test.mjs'
import {busy,done,failed,forms,lastOf,Microsoft,minute,no,setTables,standing,stopped,taken,upTo,whileClosing} from './limits-tables-run.test.mjs'

const fresh=(form,states,more)=>standing(new Microsoft({form}),states,more)
// Nothing of the test is left at Microsoft, every row is marked, the journal is closed, and nothing is owed.
function cleared(m,why) {
  assert.deepEqual(m.visibleNow().filter(x=>!x.stranger),[],why)
  assert.ok(m.ledger.every(x=>x.removed===true),why)
  assert.match(m.journal.closed,/^\d{4}-/,why)
  assert.deepEqual([tablesStand(m.w.store),madeKinds(m.w.store)],[false,[]],why)
}
Microsoft.prototype.visibleNow=function() {return this.things.filter(x=>x.from<=this.now&&!(x.until<=this.now))}

for(const form of forms)
test('R1 '+form+': from every part-made state, in the removal’s order, and only what was made',async()=>{
  for(let n=0;n<=lastOf(form);n++) {
    const m=fresh(form,upTo(n)),x=await m.run('remove'),why='made up to '+n
    assert.deepEqual([x.said,x.exit],[done,0],why)
    assert.deepEqual(x.sent,[4,5,3,2,1].filter(k=>k<=n),why)
    cleared(m,why)
  }
})
test('R2 each delete goes after its own list and who is signed in, and its thing is read gone before the next',async()=>{
  const m=fresh('whole',upTo(8)),x=await m.run('remove')
  assert.deepEqual(x.said,done)
  const steps=m.trail.map((name,i)=>name.startsWith('step')?m.trail.slice(i-2,i+2):undefined).filter(Boolean)
  assert.deepEqual(steps,[[4,'tableList'],[5,'tableList'],[3,'tableList'],[2,'solutionList'],[1,'publisherList']].map(([n,list])=>[list,'WhoAmI','step '+n,list]))
  assert.deepEqual(m.trail.slice(0,2),['WhoAmI','RetrieveCurrentOrganization'],'the two answers first')
  assert.ok(!m.trail.includes('systemusers')&&!m.trail.some(name=>/Columns|columnList|linkList|organisation/.test(name)),'a removal has three lists')
})
// What is not ours still stands there, never asked to go, and no word of the test's own record names it; and he is told.
function left(m,theirs,x,n) {
  assert.ok(!m.arrived.some(y=>y.id===theirs.id),'never asked to go: '+n)
  assert.equal(theirs.until,undefined)
  assert.ok(!JSON.stringify([m.journal,m.ledger]).includes(theirs.id),'in no record: '+n)
  assert.equal(x.told.filter(y=>y==='there, and not ours '+n).length,1,'told once: '+n)
}
test('R3 two ids of one name on record: both go, each once',async()=>{
  const m=fresh('whole',upTo(8)),two=m.put(4)
  m.raw.put('tables',{...m.journal,stages:m.journal.stages.with(3,{...m.stage(4),ids:[...m.stage(4).ids,two.id]})})
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent,x.told],[done,[4,4,5,3,2,1],[]])
  assert.equal(new Set(m.arrived.map(y=>y.id)).size,6)
  assert.equal(m.ledger.length,6,'the second has its row too')
  cleared(m)
})
test('R3a a name of which one id is on record, and that shows another: ours goes, the other is left and told, there from the start or later',async()=>{
  for(const n of [1,3,4,5]) for(const from of [0,5*minute]) {
    const m=fresh('whole',{...upTo(5),6:['sent',from?2:30]}),theirs=m.put(n,{stranger:true,from:from&&m.now+from}),x=await m.run('remove')
    assert.deepEqual([x.said,x.sent,m.ledger.length],[done,[4,5,3,2,1],5],n+' '+from)
    left(m,theirs,x,n)
    cleared(m)
  }
  // The same once ours was cleared by hand, and with the second list; a solution in the way of our publisher is told first.
  for(const form of forms) for(const n of [1,2,3,4,5]) {
    const m=fresh(form,upTo(lastOf(form),3*24*60)),{name}=m.step(n)
    m.things=m.things.filter(x=>x.name!==name&&x.table!==name)
    const theirs=m.put(n,{stranger:true}),x=await m.run('remove')
    assert.deepEqual([x.said,x.sent],n===2?[failed('ROUTE_NO_SWITCH'),[4,5,3,1]]:[done,[4,5,3,2,1].filter(k=>k!==n)],form+' '+n)
    if(n===2) assert.deepEqual(x.told,['on record, and not there 2','there, and not ours 2','delete refused 1'])
    left(m,theirs,x,n)
    if(n!==2) cleared(m)
  }
})
test('R3c ours was made two minutes ago and is not listed yet, and another stands under its name: it waits for ours',async()=>{
  const m=fresh('whole',{...upTo(4),5:['made',2]}),[own]=m.stage(5).ids
  m.things=m.things.filter(x=>x.id!==own)
  const theirs=m.put(5,{stranger:true})
  m.put(5,{id:own,from:m.now+5*minute})
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]])
  assert.ok(m.arrived.some(y=>y.id===own))
  left(m,theirs,x,5)
  cleared(m)
})
test('R3b a made thing with no row, gone by hand since: its row is written, marked, and the journal closes',async()=>{
  const m=fresh('whole',upTo(8),{ledger:false})
  m.things=m.things.filter(x=>x.name!=='talon_event'&&x.table!=='talon_event')
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent,m.ledger.length],[done,[4,3,2,1],5])
  cleared(m)
  // All five gone by hand.
  const none=fresh('whole',upTo(8),{ledger:false})
  none.things.length=0
  const y=await none.run('remove')
  assert.deepEqual([y.said,y.sent,none.ledger.length],[done,[],5])
  cleared(none)
})
for(const form of forms)
test('R4 '+form+': a column or a link sent under 10 minutes ago: no delete before its 10 minutes are up',async()=>{
  for(const n of [6,lastOf(form)]) for(const state of ['sent','refused','made']) {
    const m=fresh(form,{...upTo(n-1),[n]:[state,2]}),begins=m.now
    let first
    const x=await m.run('remove',{at:{step(){first??=Date.now()}}})
    assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]],state+' '+n)
    assert.ok(first>=begins+8*minute,state+' '+n+': not before')
    assert.ok(first<begins+8*minute+4*minute,'and not long after')
    cleared(m)
  }
  const old=fresh(form,{...upTo(5),6:['sent',11]}),x=await old.run('remove')
  assert.deepEqual([x.said,old.waits],[done,5],'11 minutes ago: nothing to wait for but the second reading after each delete')
})
for(const form of forms)
test('R5 '+form+': a refused column, and the run cut after its table is deleted: the next run ends DONE',async()=>{
  const last=lastOf(form),m=fresh(form,{...upTo(last-1),[last]:['refused',30]})
  const cut=await m.run('remove',{at:{read:()=>{if(m.arrived.length===2) throw Error('the power went')}}})
  assert.deepEqual([cut.said,cut.sent],[stopped('INTERNAL'),[4,5]])
  assert.equal(m.journal.closed,null)
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent],[done,[3,2,1]])
  cleared(m)
})
test('R6 busy: STOPPED, and noted; the word again: it is sent once more',async()=>{
  for(const status of [400,429,500]) {
    const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{step:n=>n===5?{status,code:busy}:undefined}})
    assert.deepEqual([x.said,x.exit,x.sent,x.told],[stopped('REMOVAL_INTERRUPTED'),1,[4,5],['busy 5']])
    assert.equal(tablesStand(m.w.store),true)
    const next=await m.run('remove',{later:10*minute})
    assert.deepEqual([next.said,next.sent],[done,[5,3,2,1]])
    cleared(m)
  }
  // Another change had it gone all the same: the list decides.
  const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{step:n=>n===5?{status:400,code:busy,make:true}:undefined}})
  assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]])
  // After "busy" a list that says nothing is still "busy".
  const unread=fresh('whole',upTo(8)),y=await unread.run('remove',{at:{step:()=>({status:400,code:busy}),read:()=>unread.arrived.length?500:undefined}})
  assert.deepEqual([y.said,y.told],[stopped('REMOVAL_INTERRUPTED'),['busy 4']])
})
test('R7 a sent step under 10 minutes old: the window waits, reading, and then settles it: absent, it goes on; there, he is told, and the word again clears it',async()=>{
  for(const n of [1,2,3,4,5]) for(const lands of [undefined,4*minute]) {
    const m=fresh('whole',{...upTo(n-1),[n]:['sent',2]}),begins=m.now
    if(lands) m.put(n,{from:begins+lands})
    let x=await m.run('remove')
    const deletes=[4,5,3,2,1].filter(k=>lands?k<=n:k<n)
    assert.ok(m.waits>5,'it waited')
    if(lands) {
      assert.deepEqual([x.said,x.sent,x.told],[stopped('SENT_UNCONFIRMED'),[],['by its name alone '+n]],n+' '+lands)
      x=await m.run('remove')
    }
    assert.deepEqual([x.said,x.sent],[done,deletes],n+' '+lands)
    if(!lands) assert.ok(m.now>=begins+8*minute,'absent is said only 10 minutes on')
    assert.equal(m.stage(n).state,lands?'made':'not sent')
    cleared(m)
  }
  // Never sent back, only waited for: a step refused or made that does not show yet.
  for(const state of ['refused','made']) {
    const m=fresh('whole',{...upTo(4),5:[state,2,false,state==='refused']}),begins=m.now
    m.things=m.things.filter(x=>x.name!=='talon_event')
    m.put(5,{from:begins+5*minute,...(state==='made'?{id:m.stage(5).ids.at(0)}:{})})
    if(state==='refused') assert.deepEqual((await m.run('remove')).said,stopped('SENT_UNCONFIRMED'))
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]],state)
    cleared(m)
  }
})
test('R8 a refusal stops the run; nothing is sent twice in it, and the next one sends that delete again',async()=>{
  for(const n of [4,5,3,2,1]) for(const status of [400,403,405,412]) {
    const before=[4,5,3,2,1].slice(0,[4,5,3,2,1].indexOf(n)+1),m=fresh('whole',upTo(8))
    const x=await m.run('remove',{at:{step:k=>k===n?{status,code:no}:undefined}})
    assert.deepEqual([x.said,x.exit,x.sent,x.told],[failed('ROUTE_NO_SWITCH'),1,before,['delete refused '+n]])
    assert.deepEqual([x.notes[0].status,x.notes[0].code],[status,no])
    assert.deepEqual(m.ledger.filter(y=>y.removed).length,before.length-1,'only what is gone is marked')
    const next=await m.run('remove')
    assert.deepEqual([next.said,next.sent],[done,[4,5,3,2,1].slice(before.length-1)])
    cleared(m)
  }
  // Of the answer only its number and a code in the code's own form are kept.
  const m=fresh('whole',upTo(1)),x=await m.run('remove',{at:{step:()=>({status:403,code:'someone@example.invalid'})}})
  assert.equal(x.notes[0].code,null)
})
test('R9 a thing of our name that the journal never sent is never deleted, and it is told',async()=>{
  for(const n of [1,2,3,4,5]) {
    const m=fresh('whole',upTo(n-1)),theirs=m.put(n,{stranger:true}),x=await m.run('remove')
    // A stranger's solution of our publisher, or his table, may hold ours: then Microsoft refuses, and that is told.
    assert.ok(!m.arrived.some(y=>y.id===theirs.id),String(n))
    assert.ok(!x.sent.includes(n))
    assert.equal(theirs.until,undefined)
    assert.deepEqual(x.said,n===2?failed('ROUTE_NO_SWITCH'):done)
    left(m,theirs,x,n)
  }
})
test('R9a a step refused at its only sending is not ours, whatever stands under its name later: it is left, and told',async()=>{
  for(const form of forms) for(const n of [1,2,3,4,5]) for(const ago of [2,24*60]) {
    const m=fresh(form,{...upTo(n-1,ago+1),[n]:['refused',ago]}),theirs=m.put(n,{stranger:true}),x=await m.run('remove'),why=[form,n,ago].join(' ')
    assert.deepEqual([x.said,x.sent],[n===2?failed('ROUTE_NO_SWITCH'):done,[4,5,3,2,1].filter(k=>k<n)],why)
    left(m,theirs,x,n)
    assert.equal(m.stage(n).state,'refused',why)
    if(n!==2) cleared(m,why)
  }
  // Nothing there: nothing to tell, and nothing to wait for.
  const m=fresh('whole',{...upTo(2,3),3:['refused',2]}),x=await m.run('remove')
  assert.deepEqual([x.said,x.sent,x.told,m.waits],[done,[2,1],[],2],'but for the second reading after each delete')
  cleared(m)
})
test('R9b the same through the making itself: refused, or refused and there; what stands there a day later is left',async()=>{
  for(const at of ['later','at once']) {
    const m=new Microsoft()
    let theirs
    const x=await m.run('make',{at:{step:n=>{
      if(n!==3) return
      if(at==='later') return {status:400,code:no}
      theirs=m.put(3,{stranger:true,from:Date.now()})
    }}})
    assert.deepEqual([x.said,x.told],[failed('ROUTE_NO_SWITCH'),[at==='later'?'refused 3':'refused, and there 3']],'control')
    theirs??=m.put(3,{stranger:true,from:m.now+24*60*minute})
    const y=await m.run('remove',{later:24*60*minute+minute})
    assert.deepEqual([y.said,y.sent],[done,[2,1]])
    left(m,theirs,y,3)
    cleared(m)
  }
})
test('R9c a name that is not ours is read as well as the others: a list that says nothing stops the run, and the word again ends it',async()=>{
  for(const states of [upTo(2),{...upTo(2),3:['refused',30]}]) {
    const m=fresh('whole',states),x=await m.run('remove',{at:{read:name=>name==='tableList'?500:undefined}})
    assert.deepEqual([x.said,x.sent,tablesStand(m.w.store)],[stopped('FORM'),[],true])
    const next=await m.run('remove')
    assert.deepEqual([next.said,next.sent],[done,[2,1]])
    cleared(m)
  }
})
test('R10 it opens and ends DONE after a changed list of users, a new solution of Microsoft’s, his mark’s end, another list in his mark, and with no binding',async()=>{
  const cases=[m=>{m.w.replies.more.value=[...userRows,...userRows]},m=>m.things.push({kind:'solution',name:'msft_new',id:id(80),body:{},from:0,stranger:true}),
    m=>setTables(m.w,{until:moment(m.now-1)}),m=>setTables(m.w,{list:fingerprint('other')}),m=>m.w.store.put('pins',undefined)]
  for(const change of cases) {
    const m=fresh('whole',upTo(8))
    change(m)
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]])
    cleared(m)
  }
})
test('R11 still there after 10 minutes, whatever was answered: FAILED REMOVAL_INTERRUPTED, and the next run ends it',async()=>{
  for(const how of [{status:204,make:false},{lost:true,make:false},{status:404,make:false},{status:500,make:false},{status:429,make:false},{status:401,make:false}]) {
    const m=fresh('whole',upTo(8)),begins=m.now,x=await m.run('remove',{at:{step:n=>n===4?how:undefined}})
    assert.deepEqual([x.said,x.sent,x.told],[failed('REMOVAL_INTERRUPTED'),[4],['still there after 10 minutes 4']],JSON.stringify(how))
    assert.ok(m.now>=begins+10*minute)
    assert.equal(m.ledger.some(y=>y.removed),false)
    const next=await m.run('remove')
    assert.deepEqual([next.said,next.sent],[done,[4,5,3,2,1]])
  }
})
test('R12 a slow or lost answer, and a 404: the list decides, and what is gone is marked',async()=>{
  for(const how of [{lost:true,make:true},{lost:true,make:true,late:9*minute},{status:404,make:true},{status:500,make:true,late:3*minute},{slow:4*minute},{late:9*minute}]) {
    const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{step:n=>n===4?how:undefined}})
    assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1]],JSON.stringify(how))
    cleared(m)
  }
})
test('R13 a read that is not known stops it, wherever it comes, and the word again ends it',async()=>{
  const whole=fresh('whole',upTo(8))
  await whole.run('remove')
  const reads=whole.trail.filter(name=>/List$/.test(name)).length
  assert.ok(reads>12,'control')
  for(let k=1;k<=reads;k++) for(const said of [500,429,404]) {
    let n=0
    const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{read:()=>++n===k?said:undefined}})
    assert.deepEqual([x.said,tablesStand(m.w.store)],[stopped('FORM'),true],'read '+k)
    const next=await m.run('remove')
    assert.deepEqual(next.said,done,'read '+k)
    assert.equal(new Set(m.arrived.map(y=>y.id)).size,5)
    assert.equal(m.arrived.length,5,'nothing gone is sent again')
    cleared(m)
  }
})
test('R14 under 15 of the 45 minutes left: no delete begins, STOPPED, noted; one begun with 15 left is sent',async()=>{
  for(const [ahead,ends] of [[31*minute,stopped('INTERRUPTED')],[28*minute,done]]) {
    const m=fresh('whole',upTo(1)),x=await m.run('remove',{at:{ask:(name,n)=>{if(name==='RetrieveCurrentOrganization') m.tick(ahead)}}})
    assert.deepEqual([x.said,x.sent,x.told],[ends,ends===done?[1]:[],ends===done?[]:['time']])
    assert.equal(tablesStand(m.w.store),ends!==done)
  }
})
test('R15 the window closes, or the stop trips, while it waits: STOPPED or the stop’s own line, and the word again ends it',async()=>{
  const m=fresh('whole',{...upTo(5),6:['sent',2]}),x=await m.run('remove',{at:{pause:()=>m.s.close()}})
  assert.deepEqual([x.said,x.sent,m.waits],[stopped('INTERRUPTED'),[],1])
  const trips=fresh('whole',{...upTo(5),6:['sent',2]}),y=await trips.run('remove',{at:{pause:()=>trips.s.heard['Target.targetCreated']({targetInfo:{type:'shared_worker'}})}})
  assert.deepEqual([y.said,y.sent,trips.waits],[failed('UNROUTED'),[],1])
  for(const z of [m,trips]) {
    assert.deepEqual((await z.run('remove')).said,done)
    cleared(z)
  }
})
test('R16 the stop’s own word is passed on as it is: sign-in server, approval, private file, a refused instruction',async()=>{
  for(const code of ['HOSTS_CHANGED','NOT_APPROVED','BASE_CHANGED','FIRST_LOOK_CHANGED','INTERRUPTED','STATE_MISMATCH','TARGET','ACCOUNT','FORM','REQUEST']) {
    const m=fresh('whole',upTo(8)),{journal,ledger}=m,x=await m.run('remove',{at:{step:()=>({stop:'before',code})}}),{removing,...others}=m.journal
    // All as it was, but that a delete was about to leave: that is on file before the stop is asked for it.
    assert.deepEqual([x.said,x.sent,others,m.ledger,typeof removing],[code==='REQUEST'?failed(code):stopped(code),[],journal,ledger,'string'],code)
  }
  const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{step:()=>({stop:'before',code:'REQUEST',failed:true})}})
  assert.deepEqual([x.said,x.sent],[failed('REQUEST'),[]])
  const file=fresh('whole',upTo(8)),y=await file.run('remove',{at:{read:(name,{n})=>{if(name==='publisherList') file.w.privateValues.PA_ADMIN_SIGNIN='x@'+file.w.privateValues.PA_ADMIN_SIGNIN.split('@')[1]}}})
  assert.deepEqual([y.said,y.sent],[stopped('BASE_CHANGED'),[]],'his private file, seen by the next question')
})
test('R16a he closes the window while a delete is out: one line, the journal stands, and the word again ends it',async()=>{
  for(const make of [true,false]) {
    const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{step:n=>n===5?{closes:true,make}:undefined}})
    assert.deepEqual([x.said,x.exit,x.sent,m.journal.closed],[stopped('INTERRUPTED'),1,[4,5],null])
    const next=await m.run('remove')
    assert.deepEqual([next.said,next.sent],[done,make?[3,2,1]:[5,3,2,1]])
    cleared(m)
  }
})
test('R17 a thing refused as a double because its first sending landed late: found, recorded, told, and removed when the word is typed again',async()=>{
  for(const n of [1,2,3,4,5]) {
    const m=fresh('whole',{...upTo(n-1),[n]:['refused',30,true,true]})
    assert.deepEqual((await m.run('remove')).said,stopped('SENT_UNCONFIRMED'),'he is told first')
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent],[done,[4,5,3,2,1].filter(k=>k<=n)],String(n))
    assert.equal(m.stage(n).state,'made')
    assert.ok(m.ledger.some(y=>y.id===m.stage(n).ids.at(0)&&y.removed))
    cleared(m)
  }
  // The same for one that a run set back as absent, and that came after all.
  const m=fresh('whole',{...upTo(3),4:['not sent',30,true]})
  assert.deepEqual((await m.run('remove')).said,stopped('SENT_UNCONFIRMED'))
  const x=await m.run('remove')
  assert.deepEqual([x.said,x.sent],[done,[4,3,2,1]])
  cleared(m)
})
test('R18 two answers and who is signed in: another place or another account stops it, before any list and before each delete',async()=>{
  const cases=[['tenant',r=>{r.RetrieveCurrentOrganization.Detail.TenantId=id(70)},'BINDING_MISMATCH'],['environment',r=>{r.RetrieveCurrentOrganization.Detail.EnvironmentId=id(70)},'ENVIRONMENT'],
    ['organisation',r=>{r.RetrieveCurrentOrganization.Detail.OrganizationId=id(70)},'ORGANISATION'],['its organisation',r=>{r.WhoAmI.OrganizationId=id(70)},'ORGANISATION'],
    ['who',r=>{r.WhoAmI.UserId=id(11)},'ACCOUNT']]
  for(const [name,change,code] of cases) {
    const m=fresh('whole',upTo(8))
    change(m.w.replies)
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent],[stopped(code),[]],name)
    assert.ok(!m.trail.some(y=>/List/.test(y)),name)
  }
  for(let k=2;k<=6;k++) for(const [wrong,code] of [[{UserId:id(11),OrganizationId:id(7),BusinessUnitId:id(9)},'ACCOUNT'],[{UserId:id(10),OrganizationId:id(70),BusinessUnitId:id(9)},'ORGANISATION']]) {
    const m=fresh('whole',upTo(8)),x=await m.run('remove',{at:{ask:(name,n)=>name==='WhoAmI'&&n===k?wrong:undefined}})
    assert.deepEqual([x.said,x.sent.length],[stopped(code),k-2])
  }
  // The place and the admin are the journal's own.
  const other=fresh('whole',upTo(8))
  other.raw.put('tables',{...other.journal,admin:id(11)})
  assert.deepEqual((await other.run('remove')).said,stopped('ACCOUNT'))
  const address=fresh('whole',upTo(8))
  address.raw.put('tables',{...address.journal,destination:{...address.journal.destination,url:'https://other.example.invalid'}})
  assert.deepEqual((await address.run('remove')).said,stopped('BINDING_MISMATCH'))
})
test('R19 a journal that cannot be read right: STATE_MISMATCH, nothing asked, nothing sent, and it stands as it was',async()=>{
  for(const change of [j=>({...j,destination:{organisation:id(7)}}),j=>({...j,stages:j.stages.slice(1)}),j=>({...j,closed:'yes'}),j=>({...j,stages:j.stages.with(3,{...j.stages.at(3),state:'gone'})})]) {
    const m=fresh('whole',upTo(8)),broken=change(m.journal)
    m.raw.put('tables',broken)
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent,m.trail,m.journal],[stopped('STATE_MISMATCH'),[],[],broken])
  }
})
test('R20 DONE marks every row, closes the journal as the last act after the window has closed, and lets the lock go',async()=>{
  const m=fresh('whole',upTo(8)),tools={kind:'tools',id:m.stage(5).ids[0],name:'kit-run',operation:'prepare'}
  m.raw.put('ledger',[...m.ledger,tools])
  const x=await m.run('remove')
  assert.deepEqual(x.said,done)
  assert.ok(m.ledger.filter(y=>y.kind!=='tools').every(y=>y.removed))
  assert.deepEqual(m.ledger.find(y=>y.kind==='tools'),tools,'nothing of another kind is marked, whatever its id')
  const saves=x.trace.filter(k=>/^save |^close$/.test(k))
  assert.deepEqual(saves.slice(-2),['close','save tables'])
  await m.w.store.lock(()=>{})
  assert.deepEqual((await m.run('remove')).said,stopped('NOT_MADE_HERE'),'nothing is left to clear')
})
test('R21 a stop that trips while the window closes: not DONE, the journal stands, and the word again closes it',async()=>{
  const m=fresh('whole',upTo(8))
  let trip=false
  const x=await m.run('remove',{at:{read:()=>{
    if(m.arrived.length===5&&!trip) {
      trip=true
      const {close}=m.s.context
      m.s.context.close=()=>{
        m.s.heard['Target.targetCreated']?.({targetInfo:{type:'shared_worker'}})
        return close()
      }
    }
  }}})
  assert.deepEqual([x.said,x.exit,m.journal.closed],[failed('UNROUTED'),1,null])
  const next=await m.run('remove')
  assert.deepEqual([next.said,next.sent],[done,[]])
  cleared(m)
})
test('R21a his mark is taken back, or his private file changes, while the window closes: no DONE, the journal stands, and the word again closes it with nothing sent twice',async()=>{
  for(const [name,take] of [...taken,['nothing',()=>()=>{}]]) {
    const m=fresh('whole',upTo(8))
    let back
    const x=await m.run('remove',{at:whileClosing(m,()=>m.arrived.length===5,()=>{back=take(m)})})
    assert.ok(back,'control: it was done as the window closed')
    if(name==='nothing') {
      assert.deepEqual(x.said,done,'control')
      continue
    }
    assert.deepEqual([x.said,x.exit,x.sent,m.journal.closed],[stopped('FIRST_LOOK_CHANGED'),1,[4,5,3,2,1],null],name)
    back()
    const next=await m.run('remove')
    assert.deepEqual([next.said,next.sent,m.arrived.length],[done,[],5],name)
    cleared(m)
  }
})
test('R22 another writer of the journal or the ledger stops it before anything more is sent',async()=>{
  for(const [key,change] of [['tables',j=>({...j,opened:moment(0)})],['ledger',l=>[...l,{kind:'tools',id:id(60),name:'x',operation:'prepare'}]]])
    for(const after of [0,1,4,5]) {
      const m=fresh('whole',upTo(8))
      let did=false
      const x=await m.run('remove',{at:{read:()=>{
        if(did||m.arrived.length!==after) return
        did=true
        m.raw.put(key,change(m.raw.get(key)))
      }}})
      assert.deepEqual([x.said,x.sent.length],[stopped('FIRST_LOOK_CHANGED'),after],key+' '+after)
      assert.equal(m.journal.closed,null)
    }
})
test('R23 killed at each point, then the word again: DONE, and nothing that is gone is asked to go again',async()=>{
  const all=fresh('whole',upTo(8))
  await all.run('remove')
  const {length}=all.points
  assert.ok(length>30,'control')
  for(let cut=1;cut<=length;cut++) {
    const m=fresh('whole',upTo(8),{ledger:cut%2===0})
    await m.run('remove',{cut})
    // Its last act closes the journal. Killed only then, nothing is left to clear. (With a row to write there is a point more.)
    const over=cut===length&&cut%2===0
    assert.equal(m.journal.closed!==null,over,'cut at '+cut)
    const before=m.arrived.length,x=await m.run('remove')
    assert.deepEqual(x.said,over?stopped('NOT_MADE_HERE'):done,'cut at '+cut+': '+m.points)
    assert.equal(m.arrived.length,5,'cut at '+cut)
    assert.ok(before<=5)
    assert.equal(m.ledger.length,5)
    cleared(m,'cut at '+cut)
  }
})
test('R24 a role, a flow or an app that appears after the word was typed shuts it before anything is asked',async()=>{
  for(const kind of ['role','flow','app']) {
    const m=fresh('whole',upTo(8)),{lock}=m.w.store
    m.w.store.lock=fn=>{
      m.raw.put('ledger',[{kind,id:id(61),name:'Talon '+kind,operation:'make'}])
      return lock(fn)
    }
    const x=await m.run('remove')
    assert.deepEqual([x.said,m.trail],[stopped('REMOVAL_NOT_READY'),[]])
  }
})
test('R25 a thing that shows again after its delete is not asked to go twice in one run',async()=>{
  // After one reading that lacked it, it is not gone yet: the run waits on. After two it is.
  for(const [nth,said,sent] of [[2,done,[4,5,3,2,1]],[3,failed('REMOVAL_INTERRUPTED'),[4]]]) {
    const m=fresh('whole',upTo(8))
    let n=0
    const x=await m.run('remove',{at:{read:(name,{value})=>name==='tableList'&&m.arrived.length===1&&++n===nth?[...value,{MetadataId:m.arrived[0].id,LogicalName:'talon_item'}]:undefined}})
    assert.deepEqual([x.said,x.sent,n>=nth],[said,sent,true],String(nth))
  }
})
