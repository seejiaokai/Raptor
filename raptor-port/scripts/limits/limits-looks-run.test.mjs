// Whole runs of the looks (D4522), as they are typed: the real command, reads, stop, closing and printer, behind the made-up
// browser and servers of the first look's list (limits-first-look-list.test.mjs). What he sees, the note, and what is on
// file afterwards. No browser. All names, addresses and ids are made up. The table itself: limits-looks-verdict.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {id,mail,pair} from './fixtures.mjs'
import {userRows} from './limits-live-standin.mjs'
import {firstSettings,fingerprint} from './limits-lib.mjs'
import {liveIO,lookVerdict} from './limits-live.mjs'
import {code,moment,pinOf,setMark,today,world} from './limits-looks.test.mjs'
import {typedRun as whole} from './limits-first-look-list.test.mjs'

const who={UserId:id(10),OrganizationId:id(7)},place={TenantId:id(2),EnvironmentId:id(1),OrganizationId:id(7)}
// The binding that a good bind saved for this file and these people, a second before the day of these tests.
export const saved=(v,people=userRows,at=today-1000)=>
  lookVerdict({word:'bind',letter:'A',cell:'none',again:false},v,{who,place,people},undefined,at).proposed
export const lookRun=(change=()=>{},more={})=>({words:['bind'],day:today,...more,world() {
  const w=world()
  change(w)
  return w
}})
// The member's or the third account's own window: a good binding is on file, and the database knows that account in it.
const his=letter=>w=>{
  w.store.put('pins',saved(w.privateValues))
  w.replies.WhoAmI.UserId=pair(letter).user
}
// Each run that the sitting has, with its usual end.
export const runs={
  before:lookRun(w=>{w.replies.more.value=[]},{usual:'STOPPED ACCOUNT'}),
  saving:lookRun(()=>{},{usual:'DONE OK'}),
  comparing:lookRun(w=>w.store.put('pins',saved(w.privateValues)),{usual:'DONE OK'}),
  signinB:lookRun(his('B'),{words:['signin','B'],usual:'DONE OK'}),
  signinC:lookRun(his('C'),{words:['signin','C'],usual:'DONE OK'}),
}
const nothing=()=>{}
// One run on a world that is kept, so that another can follow it.
const on=(w,more={})=>whole(nothing,0,undefined,{words:['bind'],day:today,...more,world:()=>w})
const start=(change=nothing)=>{
  const w=world()
  change(w)
  return w
}
const good='A enabled B enabled C enabled email file'
const kept=w=>[w.store.get('base'),w.store.get('pins')]
// However a look ends, the base values are let go: a changed file is refused again.
function letGo({w},why='') {
  const {PA_ADMIN_SIGNIN:name}=w.privateValues
  w.privateValues.PA_ADMIN_SIGNIN=mail('another')
  assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED','the base values are let go '+why)
  w.privateValues.PA_ADMIN_SIGNIN=name
}
// What he sees, the note, and what is saved: the last two only as the test says.
function ends(x,lines,note,why) {
  assert.deepEqual([x.said,x.exit],[lines,lines[0].startsWith('DONE')?0:1],why)
  assert.deepEqual(x.note&&[x.note.letter,x.note.code,x.note.detail??undefined],note,why)
  assert.equal(x.w.store.get('lookAddress')??null,null,'nothing of an earlier pass is left')
  letGo(x,why)
}

if(import.meta.main) {
test('Z1 before he adds the third account: ACCOUNT C, its note says who is there, nothing is saved, and it can be taken again',async()=>{
  const w=start(w=>{w.replies.more.value=[]}),before=kept(w)
  for(let n=0;n<2;n++) {
    const x=await on(w)
    ends(x,['STOPPED ACCOUNT C 0 results/'],['A','ACCOUNT','A enabled B enabled C absent'])
    assert.match(x.note.at,/^2026-12-28T\d\d:\d\d:\d\d\.\d{3}Z$/)
    assert.deepEqual(kept(w),before)
  }
  w.replies.more.value=userRows.slice(2)
  ends(await on(w),['DONE OK A 0 results/'],['A','OK',good+' saved'])
})
test('Z2 a good bind saves the binding, the next one compares and saves nothing, and he is told whose window it is',async()=>{
  const w=start(),[pin]=kept(w),x=await on(w)
  ends(x,['DONE OK A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual([x.s.told[0],x.s.told[1].word],['A','bind'])
  const binding=w.store.get('pins')
  assert.deepEqual([w.store.get('base'),{...binding,saved:0}],[pin,{...saved(w.privateValues),saved:0}])
  assert.ok(x.trace.indexOf('save pins')>x.trace.lastIndexOf('close'),'it is saved after the window has closed')
  assert.equal(x.trace.at(-1),'save pins','and nothing follows it')
  const next=await on(w)
  ends(next,['DONE OK A 0 results/'],['A','OK',good+' compared'])
  assert.deepEqual([kept(w),next.trace.filter(k=>/^save (?:pins|base)$/.test(k))],[[pin,binding],[]])
})
const more={systemuserid:id(70),azureactivedirectoryobjectid:null,domainname:null,internalemailaddress:null,isdisabled:false}
test('Z3 the list has changed since: a difference, until he says it is right as it stands',async()=>{
  const w=start(w=>{
    w.store.put('pins',saved(w.privateValues))
    w.replies.more.value.push(more)
  }),before=kept(w)
  ends(await on(w),['STOPPED UNEXPLAINED_DIFFERENCE A 0 results/'],['A','UNEXPLAINED_DIFFERENCE',good+' list added enabled'])
  assert.deepEqual(kept(w),before)
  setMark(w,{again:moment(today)})
  ends(await on(w,{day:today+1}),['DONE OK A 0 results/'],['A','OK',good+' list added enabled saved'])
  assert.equal(w.store.get('pins').people.rows,4)
  ends(await on(w,{day:today+2}),['DONE OK A 0 results/'],['A','OK',good+' compared'],'his word counts once')
})
test('Z4 only the third account’s email changed: DONE, and saved without asking him',async()=>{
  const w=start(w=>{
    w.store.put('pins',saved(w.privateValues))
    w.replies.more.value[0].internalemailaddress=null
  })
  ends(await on(w),['DONE OK A 0 results/'],['A','OK','A enabled B enabled C enabled email blank saved'])
  assert.equal(w.store.get('pins').accounts.C.email,null)
})

// Section 6 of the design, its first table: a value of his file typed wrong, what it shows as, and how it is put right.
const typedWrong=[
  ['PA_ADMIN_SIGNIN',mail('slip'),true,'BINDING_MISMATCH A','A name B enabled C enabled'],
  ['PA_MEMBER_OBJECT_ID',id(81),true,'ACCOUNT B','A enabled B absent elsewhere C enabled'],
  ['LT_B_SIGNIN',mail('slip'),false,'BINDING_MISMATCH B','A enabled B name C enabled'],
  ['LT_C_OBJECT_ID',id(81),false,'ACCOUNT C','A enabled B enabled C absent elsewhere'],
  ['LT_C_SIGNIN',mail('slip'),false,'BINDING_MISMATCH C','A enabled B enabled C name'],
]
for(const [key,slip,base,said,detail] of typedWrong)
test('Z5 '+key+' typed wrong: '+said+', only its note is kept; corrected'+(base?' and asked again':'')+', bind is DONE',async()=>{
  const w=start(w=>{
    w.privateValues[key]=slip
    w.store.put('base',pinOf(w.privateValues))
  }),before=kept(w),right=world().privateValues
  const x=await on(w)
  ends(x,['STOPPED '+said+' 0 results/'],['A',said.split(' ')[0],detail])
  assert.deepEqual([kept(w),x.trace.filter(k=>k.startsWith('save '))],[before,['save looks']])
  Object.assign(w.privateValues,right)
  if(base) {
    const y=await on(w)
    assert.deepEqual([y.said,y.s.stop],[['STOPPED BASE_CHANGED A 0 results/'],undefined],'no window before he asks again')
    assert.deepEqual(kept(w),before)
    setMark(w,{again:moment(today)})
  }
  const y=await on(w,{day:today+1})
  ends(y,['DONE OK A 0 results/'],['A','OK',good+' saved'])
  assert.equal(w.store.get('base'),pinOf(right))
  assert.ok(!base||y.trace.indexOf('save base')<y.trace.indexOf('save pins'),'the pin first')
  // The next one needs no new word of his.
  ends(await on(w,{day:today+2}),['DONE OK A 0 results/'],['A','OK',good+' compared'])
})
for(const [key,slip,detail] of [['LT_C_MAIL',mail('slip'),'A enabled B enabled C enabled email other'],['LT_HOSTING_APP_ID',id(81),good]])
test('Z6 '+key+' typed wrong never stops; corrected, bind saves anew',async()=>{
  const w=start(w=>{w.privateValues[key]=slip})
  ends(await on(w),['DONE OK A 0 results/'],['A','OK',detail+' saved'])
  Object.assign(w.privateValues,world().privateValues)
  ends(await on(w,{day:today+1}),['DONE OK A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual({...w.store.get('pins'),saved:0},{...saved(w.privateValues),saved:0})
})
for(const [name,change,said] of [['a base value',w=>{w.privateValues.PA_TENANT_ID=id(81)},'BASE_CHANGED'],
  ['the address',w=>{w.privateValues.LT_ORG_URL='https://slip.example.invalid'},'ADDRESS'],['a value missing',w=>{delete w.privateValues.LT_C_MAIL},'PRIVATE_INCOMPLETE'],
  ['a value malformed',w=>{w.privateValues.LT_C_OBJECT_ID='slip'},'PRIVATE_INCOMPLETE'],['a value twice',w=>{w.privateValues.LT_C_SIGNIN=w.privateValues.LT_B_SIGNIN},'PRIVATE_INCOMPLETE']])
test('Z7 '+name+' wrong after the first look: '+said+', no window, no note, nothing saved',async()=>{
  const w=start(change),before=kept(w),x=await on(w)
  assert.deepEqual([x.said,x.s.stop,x.note,kept(w),x.trace.filter(k=>k.startsWith('save '))],[['STOPPED '+said+' A 0 results/'],undefined,undefined,before,[]])
})
for(const [key,said] of [['TenantId','BINDING_MISMATCH'],['EnvironmentId','ENVIRONMENT'],['OrganizationId','ORGANISATION']])
test('Z7a another '+key+': '+said+', and the list of users is never asked for',async()=>{
  const w=start(w=>{w.replies.RetrieveCurrentOrganization.Detail[key]=id(81)}),before=kept(w),x=await on(w)
  ends(x,['STOPPED '+said+' A 0 results/'],['A',said,undefined])
  assert.deepEqual([x.trace.filter(k=>k==='body').length,kept(w)],[2,before],'two questions, two answers')
})
test('Z8 his file was corrected beside a binding of the old one: it is replaced, and the note says how the list differs',async()=>{
  const w=start(w=>{
    w.store.put('pins',saved({...w.privateValues,LT_C_SIGNIN:mail('old')},[...userRows.slice(0,2),{...userRows[2],domainname:mail('old')},more]))
  })
  ends(await on(w),['DONE OK A 0 results/'],['A','OK',good+' list gone disabled saved'])
  assert.deepEqual({...w.store.get('pins'),saved:0},{...saved(w.privateValues),saved:0})
})

// Section 6, its second table: where a good run lands when something happens near its end.
const trip=s=>void s.heard['Network.requestWillBeSentExtraInfo']({requestId:'1'})
const corrected=()=>{
  const w=start()
  w.store.put('base',fingerprint('the pin of a wrong name'))
  setMark(w,{again:moment(today)})
  return w
}
const at=async(where,fire,{make=start,base}={})=>{
  const {trace}=await on(make()),w=make(),before=kept(w)
  const x=await whole(fire,where(trace),base,{words:['bind'],day:today,world:()=>w})
  return {x,w,before}
}
// Before the stop's own last look before the note; right after the note is saved; as the window begins to close.
const lookBefore=trace=>trace.lastIndexOf('stop',trace.indexOf('save looks')),atNote=trace=>trace.indexOf('save looks')+1
const closing=trace=>trace.indexOf('close')+1
for(const [name,make] of [['a first binding',start],['a corrected pin too',corrected]]) {
test('Z9 '+name+': a trip before the note is told alone and is the note; after it, up to the window’s closing, it is told alone beside OK; nothing is saved',async()=>{
  for(const [where,note] of [[lookBefore,'UNROUTED'],[trace=>lookBefore(trace)+1,'OK'],[atNote,'OK'],[closing,'OK'],
    // Between the closing's own last look at the stop and the last act's.
    [trace=>trace.lastIndexOf('stop'),'OK']]) {
    const {x,w,before}=await at(where,trip,{make})
    assert.equal(x.fired.tripped,'UNROUTED','control')
    ends(x,['FAILED UNROUTED A 0 results/'],['A',note,note==='OK'?good+' saved':undefined])
    assert.deepEqual(kept(w),before)
  }
})
test('Z10 '+name+': a window that will not close is one line and no DONE, a trip in it a second one; nothing is saved',async()=>{
  const stuck=await at(()=>0,nothing,{make,base:s=>{s.broken.close=true}})
  ends(stuck.x,['FAILED INTERNAL A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual(kept(stuck.w),stuck.before)
  // The stop closes the window too when it trips: two who tried, one failed closing. It trips once the closing is under way.
  const both=await at(closing,s=>void Promise.resolve().then(()=>trip(s)),{make,base:s=>{s.broken.close=true}})
  assert.equal(both.x.tripped,'UNROUTED','control')
  ends(both.x,['FAILED INTERNAL A 0 results/','FAILED UNROUTED A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual(kept(both.w),both.before)
})
const changes=[['his private file',s=>{s.w.privateValues.LT_C_MAIL=mail('moved')}],['a base value of his file',s=>{s.w.privateValues.PA_ADMIN_SIGNIN=mail('moved')}],
  ['his private file cannot be read',s=>{s.broken.read=true}],['the pin',s=>s.w.store.put('base',fingerprint('moved'))],
  ['the binding',s=>s.w.store.put('pins',saved(s.w.privateValues))],['something is made',s=>s.w.store.put('ledger',[{kind:'table',id:id(30),name:'Talon',operation:'made'}])],
  ['his mark is taken back',s=>{
    const {looks:_,...lists}=s.w.store.get('lists')
    s.w.store.put('lists',lists)
  }],['his mark is given again',s=>setMark(s.w,{...s.w.store.get('lists').looks,date:'2026-12-28T01:00:00.001Z'})],
  ['he asked again',s=>setMark(s.w,{again:moment(today-1)})],['the first look’s list',s=>s.w.store.put('firstLook',{made:'up'})]]
for(const [what,change] of changes)
test('Z11 '+name+': '+what+' changed before the save: FIRST_LOOK_CHANGED alone, the note OK, nothing saved',async()=>{
  for(const where of [atNote,closing,trace=>trace.lastIndexOf('stop')+1]) {
    // What stands on file right after the change must stand there at the end.
    let left
    const {x,w}=await at(where,s=>{
      change(s)
      left=kept(s.w)
    },{make})
    assert.deepEqual([x.said,x.exit,x.note.code],[['STOPPED FIRST_LOOK_CHANGED A 0 results/'],1,'OK'],x.fired.kind)
    assert.deepEqual([kept(w),x.trace.filter(k=>/^save (?:pins|base)$/.test(k)).length],[left,0])
    assert.equal(w.store.get('pins')?.saved??'none',what==='the binding'?moment(today-1000):'none')
  }
})
}
test('Z12 the save fails: PRIVATE alone, the note OK. A pin saved without its binding keeps signin shut, and the next bind mends it',async()=>{
  const first=await at(atNote,s=>{s.broken.save=true})
  ends(first.x,['STOPPED PRIVATE A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual(kept(first.w),first.before)
  const {x,w}=await at(trace=>trace.indexOf('save base')+1,s=>{s.broken.save=true},{make:corrected})
  ends(x,['STOPPED PRIVATE A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual(kept(w),[pinOf(w.privateValues),undefined],'the pin is saved, the binding is not')
  x.s.broken.save=false
  for(const letter of ['B','C']) {
    const y=await on(w,{words:['signin',letter]})
    assert.deepEqual([y.said,y.s.stop],[['STOPPED NO_BINDING '+letter+' 0 results/'],undefined])
  }
  ends(await on(w,{day:today+1}),['DONE OK A 0 results/'],['A','OK',good+' saved'])
  // The same with an older binding on file: his word still counts, so it is of no use to signin.
  const old=()=>{
    const w=corrected()
    w.store.put('pins',saved(w.privateValues))
    return w
  }
  const third=await at(trace=>trace.indexOf('save base')+1,s=>{s.broken.save=true},{make:old})
  ends(third.x,['STOPPED PRIVATE A 0 results/'],['A','OK',good+' saved'])
  assert.deepEqual(kept(third.w),[pinOf(third.w.privateValues),third.before[1]])
  third.x.s.broken.save=false
  assert.deepEqual((await on(third.w,{words:['signin','B']})).said,['STOPPED BINDING_MISMATCH B 0 results/'])
  ends(await on(third.w,{day:today+1}),['DONE OK A 0 results/'],['A','OK',good+' saved'])
})
const bound=(change=nothing)=>()=>start(w=>{
  w.store.put('pins',saved(w.privateValues))
  change(w)
})
// What the table judged, each changed by itself. The last one is what is made at Microsoft.
const others=[['his word to record again is taken back',corrected,w=>setMark(w)],
  ['he asks to record again',bound(),w=>setMark(w,{again:moment(today)})],
  ['a binding has come',start,w=>w.store.put('pins',saved(w.privateValues))],
  ['another binding has come, of the same settings',bound(),w=>w.store.put('pins',saved(w.privateValues,userRows,today-2000))],
  ['another binding has come, of the same moment',bound(),w=>w.store.put('pins',saved({...w.privateValues,LT_HOSTING_APP_ID:id(81)}))],
  ['the pin has changed',start,w=>w.store.put('base',fingerprint('moved'))],
  ['a value of his file that is no base value has changed',bound(),w=>{w.privateValues.LT_C_MAIL=mail('moved')}],
  ['signin B: such a value of his file has changed',()=>start(his('B')),w=>{w.privateValues.LT_C_MAIL=mail('moved')},'B'],
  ['signin C: he asks to record again',()=>start(his('C')),w=>setMark(w,{again:moment(today)}),'C'],
  ['something is made at Microsoft',start,w=>w.store.put('ledger',[{kind:'table',id:id(30),name:'Talon',operation:'made'}])]]
// The change is made once, just before the first reading that `at` names.
async function changedAt(at,make,change,letter='A') {
  const w=make(),{get}=w.store
  let fired=false,left
  w.store.get=key=>{
    if(!fired&&at(key)) {
      fired=true
      change(w)
      left=kept(w)
    }
    return get(key)
  }
  const x=await on(w,{words:letter==='A'?['bind']:['signin',letter]})
  assert.deepEqual([fired,x.said,kept(w)],[true,['STOPPED FIRST_LOOK_CHANGED '+letter+' 0 results/'],left])
  return x
}
for(const [name,make,change,letter] of others)
test('Z13 after the table was asked and before the window, '+name+': no window opens, nothing is noted or saved',async()=>{
  // The first thing that the run reads after the table.
  const x=await changedAt(key=>key==='lookAddress',make,change,letter)
  assert.deepEqual([x.s.stop,x.note],[undefined,undefined],'a window opened, and he signed in for nothing')
})
// Between the table's own readings and the answer it takes. That answer holds the change already, so the last act tells it.
const within=()=>{
  let pinned=false
  return key=>{
    pinned||=key==='base'
    return pinned&&key==='lists'
  }
}
for(const [name,make,change,letter] of others.slice(0,-1))
test('Z13a while the table is being asked, '+name+': stopped, nothing saved',async()=>{
  const x=await changedAt(within(),make,change,letter)
  assert.ok(x.s.stop,'control: the window opened')
})
// Only what is made is asked for once more by itself: the start and the last act hold the same answer, and it is in both.
for(const [letter,make] of [['A',start],['B',()=>start(his('B'))],['C',()=>start(his('C'))]])
test('Z13b while the table is being asked, something is made at Microsoft, '+letter+': no window opens, nothing is noted or saved',async()=>{
  const x=await changedAt(within(),make,others.at(-1).at(2),letter)
  assert.deepEqual([x.s.stop,x.note],[undefined,undefined])
})
test('Z20 the same for signin: something made at Microsoft after the table was asked is no DONE',async()=>{
  const w=start(his('B')),{get}=w.store
  let asked=0
  w.store.get=key=>{
    if(key==='lookAddress'&&!asked++) w.store.put('ledger',[{kind:'table',id:id(30),name:'Talon',operation:'made'}])
    return get(key)
  }
  assert.deepEqual([(await on(w,{words:['signin','B']})).said,asked>0],[['STOPPED FIRST_LOOK_CHANGED B 0 results/'],true])
})
for(const [name,moment] of [['a list',at=>[at]],['an object',at=>({at})],['a number',()=>5],['missing',()=>undefined]])
test('Z21 a binding on file whose saving moment is '+name+' is of other settings: the next bind saves anew',async()=>{
  const w=start(w=>{
    const binding=saved(w.privateValues)
    w.store.put('pins',JSON.parse(JSON.stringify({...binding,saved:moment(binding.saved)})))
  })
  ends(await on(w),['DONE OK A 0 results/'],['A','OK',good+' saved'])
  assert.equal(typeof w.store.get('pins').saved,'string')
})
for(const [name,at,day] of [['before he asked',today-1000,today],['later than now, by a clock that was wrong',today+86400000,today]])
test('Z22 the list of users has changed and he asks for the accounts to be recorded again, beside a binding saved '+name+': it is replaced',async()=>{
  const w=start(w=>{
    w.store.put('pins',saved(w.privateValues,userRows,at))
    w.replies.more.value.push({systemuserid:id(70),azureactivedirectoryobjectid:null,domainname:null,internalemailaddress:null,isdisabled:false})
    setMark(w,{again:moment(today)})
  })
  assert.deepEqual((await on(w,{day})).said,['DONE OK A 0 results/'])
  assert.ok(Date.parse(w.store.get('pins').saved)<today+3600000,'saved anew, by the clock as it is')
})
// The clock moves straight after the window has opened, before he signs in.
const wordAndBinding=(again,at)=>()=>start(w=>{
  w.store.put('pins',saved(w.privateValues,userRows,today+at))
  setMark(w,{again:moment(today+again)})
})
const hour=3600000
for(const [name,make,moves,letter,said] of [
  ['the binding was saved a second before his word, and two minutes pass (control)',wordAndBinding(0,-1000),120000,'A','DONE OK'],
  ['the binding was saved a minute later than now, and no time passes (control)',wordAndBinding(-hour,60000),0,'A','DONE OK'],
  ['the binding was saved a day later than now, and two minutes pass (control)',wordAndBinding(-hour,24*hour),120000,'A','DONE OK'],
  ['the binding was saved a minute later than now, by a clock that was wrong, and two minutes pass',wordAndBinding(-hour,60000),120000,'A','DONE OK'],
  ['the binding is a good one, and the clock is put back by five minutes',()=>start(w=>{
    his('B')(w)
    setMark(w,{again:moment(today-hour)})
  }),-300000,'B','DONE OK'],
  ['his mark ends meanwhile: its end goes by the clock as it is (control)',()=>start(w=>setMark(w,{until:moment(today+60000)})),120000,'A','STOPPED FIRST_LOOK_CHANGED']])
test('Z25 whether his word to record again still counts goes by the moment of the start: '+name+': '+said,async()=>{
  const w=make(),before=kept(w),x=await whole(s=>{s.ahead+=moves},1,undefined,{words:letter==='A'?['bind']:['signin',letter],day:today,world:()=>w})
  assert.deepEqual([x.fired.phase,Boolean(x.s.stop)],['opening',true],'control: it moved once the window was there')
  assert.deepEqual(x.said,[said+' '+letter+' 0 results/'],'the note says '+x.note?.code)
  if(letter==='B'||said!=='DONE OK') assert.deepEqual(kept(w),before)
  else assert.ok(Math.abs(Date.parse(w.store.get('pins').saved)-today-moves)<50000,'saved anew, by the clock as it is')
})
test('Z26 a binding on file whose people’s fingerprint is a list is of other settings: the next bind saves anew',async()=>{
  const w=start(w=>{
    const binding=saved(w.privateValues)
    w.store.put('pins',{...binding,people:{...binding.people,digest:[binding.people.digest]}})
  })
  ends(await on(w),['DONE OK A 0 results/'],['A','OK',good+' saved'])
  assert.equal(typeof w.store.get('pins').people.digest,'string')
})
for(const words of [['bind'],['signin','B'],['signin','C']])
test('Z24 '+words.join(' ')+': something made at Microsoft after the table was asked and before the window: no window opens, and there is no note',async()=>{
  const [,letter='A']=words,fresh=()=>letter==='A'?world():start(his(letter)),line=said=>[said+' '+letter+' 0 results/']
  const control=await on(fresh(),{words})
  assert.deepEqual([control.said,Boolean(control.s.stop)],[line('DONE OK'),true],'control')
  const w=fresh(),{get}=w.store
  let asked=0
  w.store.get=key=>{
    if(key==='lookAddress'&&!asked++) w.store.put('ledger',[{kind:'table',id:id(30),name:'Talon',operation:'made'}])
    return get(key)
  }
  const x=await on(w,{words})
  assert.deepEqual([asked>0,x.said,x.s.stop,x.note],[true,line('STOPPED FIRST_LOOK_CHANGED'),undefined,undefined])
})
for(const key of ['relay','firstLook','vocabulary']) for(const [name,date,said] of [['given before',moment(today-86400000),'DONE OK'],
  ['whose moment has not come',moment(today+86400000),'STOPPED NOT_APPROVED']])
test('Z23 the mark '+key+' '+name+': '+said,async()=>{
  const w=start(w=>{
    const lists=w.store.get('lists')
    w.store.put('lists',{...lists,[key]:{...lists[key],date}})
  })
  assert.deepEqual((await on(w)).said,[said+' A 0 results/'])
  assert.equal(w.store.get('pins')===undefined,said!=='DONE OK')
})
test('Z16 a look that stops for a reason, and a trip that nobody has told yet: the reason first, then the trip',async()=>{
  const none=()=>start(w=>{w.replies.more.value=[]})
  for(const where of [lookBefore,trace=>trace.lastIndexOf('stop',trace.indexOf('save looks'))+1,atNote,closing]) {
    const {x,w,before}=await at(where,trip,{make:none}),first=where===lookBefore
    // Heard before the stop's last look, the trip is the line that leads, as in a first look.
    assert.deepEqual(x.said,first?['FAILED UNROUTED A 0 results/','STOPPED ACCOUNT C 0 results/']:['STOPPED ACCOUNT C 0 results/','FAILED UNROUTED A 0 results/'])
    assert.deepEqual([x.note.code,kept(w)],[first?'UNROUTED':'ACCOUNT',before])
  }
})
for(const letter of ['B','C']) {
const words=['signin',letter],late='2026-12-28T01:59:59.000Z'
test('Z17 signin '+letter+': one question, DONE, its note names the binding it was held to, and nothing else is saved',async()=>{
  const w=start(his(letter)),before=kept(w),x=await on(w,{words})
  ends(x,['DONE OK '+letter+' 0 results/'],[letter,'OK',undefined])
  assert.deepEqual([x.note.saved,x.s.told[0],x.s.told[1].word],[late,letter,'signin'])
  assert.deepEqual([kept(w),x.trace.filter(k=>k.startsWith('save ')),x.trace.filter(k=>k==='body').length],[before,['save looks'],1])
})
test('Z18 signin '+letter+': another user, another organisation, a trip, a window that will not close and a change of his each end by that letter',async()=>{
  for(const other of ['A','B','C'].filter(x=>x!==letter)) {
    const w=start(his(letter)),before=kept(w)
    w.replies.WhoAmI.UserId=pair(other).user
    ends(await on(w,{words}),['STOPPED ACCOUNT '+letter+' 0 results/'],[letter,'ACCOUNT','other'])
    assert.deepEqual(kept(w),before)
  }
  const place=start(his(letter))
  place.replies.WhoAmI.OrganizationId=id(82)
  ends(await on(place,{words}),['STOPPED ORGANISATION '+letter+' 0 results/'],[letter,'ORGANISATION',undefined])
  const {trace}=await on(start(his(letter)),{words}),at=async(n,fire,base)=>{
    const w=start(his(letter))
    return whole(fire,n,base,{words,day:today,world:()=>w})
  }
  ends(await at(lookBefore(trace),trip),['FAILED UNROUTED '+letter+' 0 results/'],[letter,'UNROUTED',undefined])
  ends(await at(closing(trace),trip),['FAILED UNROUTED '+letter+' 0 results/'],[letter,'OK',undefined])
  ends(await at(0,nothing,s=>{s.broken.close=true}),['FAILED INTERNAL '+letter+' 0 results/'],[letter,'OK',undefined])
  ends(await at(closing(trace),s=>setMark(s.w,{date:'2026-12-28T01:00:00.001Z'})),['STOPPED FIRST_LOOK_CHANGED '+letter+' 0 results/'],[letter,'OK',undefined])
})
}
test('Z19 no look reaches the old readers of the accounts',async()=>{
  const old=['session','databaseUsers','beforeRecord','proveDatabase','firstLook','confirmAddress']
  for(const [name,run] of Object.entries(runs)) {
    const reached=[],names={liveIO(...a) {
      const io=liveIO(...a)
      for(const key of old) {
        assert.equal(typeof io[key],'function','control: '+key)
        io[key]=()=>{
          reached.push(key)
          throw Error(key)
        }
      }
      return io
    }}
    assert.deepEqual([(await whole(nothing,0,undefined,{...run,names})).lines.join(),reached],[run.usual,[]],name)
  }
})
test('Z14 his file or the pin changed while the window is open: stopped, nothing saved',async()=>{
  for(const change of [s=>{s.w.privateValues.PA_ADMIN_SIGNIN=mail('moved')},s=>{s.w.privateValues.LT_C_MAIL=mail('moved')},s=>s.w.store.put('base',fingerprint('moved'))])
    for(const make of [start,corrected]) {
      let left
      const {x,w}=await at(trace=>trace.indexOf('left')+1,s=>{
        change(s)
        left=kept(s.w)
      },{make})
      assert.equal(x.exit,1)
      assert.match(x.said.join(),/^STOPPED (?:FIRST_LOOK_CHANGED|BASE_CHANGED|BINDING_MISMATCH) A 0 results\/$/)
      assert.deepEqual(kept(w),left)
    }
})
test('Z15 two runs at once, each with its own store over one record: the one that ends later never writes over the other',async()=>{
  for(const make of [start,corrected]) {
    const w=make(),other={...w,store:{...w.store}}
    let second
    // The second is typed while the first waits for his sign-in, and is over before the first goes on.
    const first=await whole(nothing,0,undefined,{words:['bind'],day:today,world:()=>w,during:async()=>{second=await on(other,{day:today+5000})}})
    assert.deepEqual(second.said,['DONE OK A 0 results/'])
    assert.match(first.said.join(),/^STOPPED (?:FIRST_LOOK_CHANGED|BASE_CHANGED) A 0 results\/$/)
    assert.deepEqual([w.store.get('pins').saved>=moment(today+5000),w.store.get('base')],[true,pinOf(w.privateValues)])
    letGo({w})
  }
})
}
