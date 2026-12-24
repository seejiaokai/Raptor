// What a look's answers mean (D4522): the one table, row by row, and what of it reaches the stop, the note, the store
// and him. No browser. All names, addresses and ids are made up. The runs: limits-looks-run.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,realpathSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {id,mail,pair,url} from './fixtures.mjs'
import {userRows} from './limits-live-standin.mjs'
import {guard,mayLook} from './limits-guard.mjs'
import * as guardLive from './limits-guard-live.mjs'
import * as live from './limits-live.mjs'
import {privateStore,tellOwner} from './limits-local.mjs'
import {fingerprint} from './limits-lib.mjs'
import {shape} from './limits-shapes.mjs'
import {boundTo,clock,code,moment,relay,today,world} from './limits-looks.test.mjs'

const v=world().privateValues,saved=moment(today-1000)
const who={UserId:id(10),OrganizationId:id(7),BusinessUnitId:id(9)},place={TenantId:id(2),EnvironmentId:id(1),OrganizationId:id(7)}
const rows=(change=()=>{})=>{
  const people=structuredClone(userRows)
  change(people)
  return people
}
const bindLook=(cell='none',again=false)=>({word:'bind',letter:'A',cell,again,saved:cell==='none'?undefined:saved})
const verdict=(look,answers,binding,file=v)=>live.lookVerdict(look,file,{who,place,people:rows(),...answers},binding,today)
// The binding that this list gives, as a first bind saves it.
const first=()=>verdict(bindLook()).proposed
const told=x=>[x?.code,x?.letter,x?.detail,Boolean(x?.proposed)]
const good='A enabled B enabled C enabled email file'

test('Y1 row 2: another Microsoft account, environment or organisation, before the list is asked',()=>{
  for(const [change,said] of [[{TenantId:id(50)},'BINDING_MISMATCH'],[{EnvironmentId:id(50)},'ENVIRONMENT'],[{OrganizationId:id(50)},'ORGANISATION']])
    for(const people of [undefined,rows()])
      assert.deepEqual(told(verdict(bindLook(),{place:{...place,...change},people})),[said,'A',undefined,false])
  assert.equal(verdict(bindLook(),{people:undefined}),undefined,'the place is right: go on to the list')
  const upper=x=>Object.fromEntries(Object.entries(x).map(([k,y])=>[k,y.toUpperCase()]))
  assert.equal(verdict(bindLook(),{who:upper(who),place:upper(place)}).code,undefined,'letter case never counts')
})
const [a,b,c]=[0,1,2]
const accountRows=[
  // Rows 3 to 5, account by account: the line, and the note with all three states.
  ['no row for the admin',p=>{p.splice(a,1)},'ACCOUNT','A','A absent B enabled C enabled'],
  ['the admin is switched off',p=>{p[a].isdisabled=true},'ACCOUNT','A','A disabled B enabled C enabled'],
  ['the admin twice',p=>{p.push({...p[a],systemuserid:id(60)})},'ACCOUNT','A','A doubled B enabled C enabled'],
  ['the admin’s user on another row',p=>{p.push({...p[a],azureactivedirectoryobjectid:id(61)})},'ACCOUNT','A','A doubled B enabled C enabled'],
  ['another admin is signed in',p=>{p[a].systemuserid=id(60)},'ACCOUNT','A','A other B enabled C enabled'],
  ['the admin has another name',p=>{p[a].domainname=mail('old')},'BINDING_MISMATCH','A','A name B enabled C enabled'],
  ['the admin has no name',p=>{p[a].domainname=null},'BINDING_MISMATCH','A','A name B enabled C enabled'],
  ['the admin’s name on another row',p=>{p[a].domainname='';p.push({...p[a],systemuserid:id(60),azureactivedirectoryobjectid:null,domainname:mail('one')})},
    'BINDING_MISMATCH','A','A name elsewhere B enabled C enabled'],
  ['no row for the member',p=>{p.splice(b,1)},'ACCOUNT','B','A enabled B absent C enabled'],
  ['the member’s name under another id',p=>{p[b].azureactivedirectoryobjectid=id(61)},'ACCOUNT','B','A enabled B absent elsewhere C enabled'],
  ['the member is switched off',p=>{p[b].isdisabled=true},'ACCOUNT','B','A enabled B disabled C enabled'],
  ['the member twice',p=>{p.push({...p[b],systemuserid:id(60)})},'ACCOUNT','B','A enabled B doubled C enabled'],
  ['the member has another name',p=>{p[b].domainname=mail('old')},'BINDING_MISMATCH','B','A enabled B name C enabled'],
  ['the member has a blank name',p=>{p[b].domainname=' '},'BINDING_MISMATCH','B','A enabled B name C enabled'],
  ['before he adds the third account',p=>{p.splice(c,1)},'ACCOUNT','C','A enabled B enabled C absent'],
  ['the third account’s name under another id',p=>{p[c].azureactivedirectoryobjectid=id(61)},'ACCOUNT','C','A enabled B enabled C absent elsewhere'],
  ['its mailbox address as a name under another id',p=>{Object.assign(p[c],{azureactivedirectoryobjectid:id(61),domainname:mail('inbox'),internalemailaddress:null})},
    'ACCOUNT','C','A enabled B enabled C absent elsewhere'],
  ['its mailbox address as an email under another id',p=>{Object.assign(p[c],{azureactivedirectoryobjectid:null,domainname:null})},
    'ACCOUNT','C','A enabled B enabled C absent elsewhere'],
  ['the third account is switched off',p=>{p[c].isdisabled=true},'ACCOUNT','C','A enabled B enabled C disabled'],
  ['the third account twice',p=>{p.push({...p[c],systemuserid:id(60)})},'ACCOUNT','C','A enabled B enabled C doubled'],
  ['the third account has another name',p=>{p[c].domainname=mail('inbox')},'BINDING_MISMATCH','C','A enabled B enabled C name'],
  // Account by account: an earlier account's name comes before a later account's row.
  ['the admin’s name, then no member',p=>{p[a].domainname=null;p.splice(b,1)},'BINDING_MISMATCH','A','A name B absent C enabled'],
  ['the member’s name, then no third account',p=>{p[b].domainname=mail('old');p.splice(c,1)},'BINDING_MISMATCH','B','A enabled B name C absent'],
]
for(const [name,change,said,letter,detail] of accountRows)
test('Y2 rows 3 to 5: '+name+' is '+said+' '+letter,()=>{
  for(const [look,binding] of [[bindLook()],[bindLook('fits'),first()],[bindLook('fits',true),first()],[bindLook('other'),{made:'up'}]])
    assert.deepEqual(told(verdict(look,{people:rows(change)},binding)),[said,letter,detail,false],look.cell)
})
test('Y3 rows 6 and 7: the third account’s email and other people’s blanks never stop; names count letter case aside',()=>{
  for(const [email,word,kept] of [[mail('inbox'),'file',mail('inbox')],[mail('INBOX'),'file',mail('inbox')],[null,'blank',null],[' ','blank',null],
    [mail('three'),'same',null],[mail('other'),'other',null]]) {
    const x=verdict(bindLook(),{people:rows(p=>{p[c].internalemailaddress=email})})
    assert.deepEqual([x.code,x.detail,x.proposed.accounts.C.email],[undefined,'A enabled B enabled C enabled email '+word+' saved',kept],String(email))
  }
  const blank=rows(p=>p.push({systemuserid:id(62),azureactivedirectoryobjectid:null,domainname:null,internalemailaddress:null,isdisabled:true}))
  assert.equal(verdict(bindLook(),{people:blank}).detail,good+' saved')
  assert.equal(verdict(bindLook(),{people:rows(p=>{for(const x of p) x.domainname=x.domainname.toUpperCase()})}).detail,good+' saved')
})
test('Y4 row 8: what is saved is the database’s ids in lower case and his file’s spelling, and it fits his file',()=>{
  const file={...v,LT_B_SIGNIN:'Two@contoso.onmicrosoft.com'},letters=rows(p=>{for(const x of p) x.systemuserid=x.systemuserid.toUpperCase()})
  const x=verdict(bindLook(),{who:{...who,UserId:id(10).toUpperCase(),OrganizationId:id(7).toUpperCase()},people:letters},undefined,file)
  const {people,...rest}=x.proposed,{people:_,...expected}=boundTo(file,{saved:moment(today)})
  assert.deepEqual(rest,expected)
  assert.deepEqual([people.rows,people.enabled,/^[a-f0-9]{64}$/.test(people.digest)],[3,3,true])
  assert.equal(live.cellOf(file,x.proposed),'fits')
  assert.deepEqual(first().people,people,'neither letter case nor the order of the rows is a difference')
  assert.deepEqual(verdict(bindLook(),{people:rows(p=>p.reverse())}).proposed.people,people)
  for(const change of [p=>{p.push({...p[a],systemuserid:id(63),azureactivedirectoryobjectid:null})},p=>{p[b].systemuserid=id(63)}])
    assert.notEqual(verdict(bindLook(),{people:rows(change)}).proposed.people.digest,people.digest)
})
const more=(on,n=70)=>({systemuserid:id(n),azureactivedirectoryobjectid:null,domainname:null,internalemailaddress:null,isdisabled:!on})
const lists=[['one more, on',[],[more(true)],'list added enabled'],['one more, off',[],[more(false)],'list added'],
  ['one fewer, on',[more(true)],[],'list gone disabled'],['one fewer, off',[more(false)],[],'list gone'],
  ['one switched on',[more(false)],[more(true)],'list enabled'],['one switched off',[more(true)],[more(false)],'list disabled'],
  ['one for another',[more(true)],[more(true,71)],'list other'],['one gone, two came',[more(true)],[more(false,71),more(false,72)],'list added disabled']]
test('Y5 rows 9 and 11: with a binding that fits, the same answers save nothing, and other people are a difference',()=>{
  assert.deepEqual(told(verdict(bindLook('fits'),{},first())),[undefined,undefined,good+' compared',false])
  for(const [name,before,after,words] of lists) {
    const binding=verdict(bindLook(),{people:[...rows(),...before]}).proposed,people=[...rows(),...after]
    assert.deepEqual(told(verdict(bindLook('fits'),{people},binding)),['UNEXPLAINED_DIFFERENCE','A',good+' '+words,false],name)
    // He says that the list is right as it stands, or his file was corrected: saved anew, and the note says how it differs.
    for(const look of [bindLook('fits',true),bindLook('other')]) {
      const x=verdict(look,{people},binding)
      assert.deepEqual(told(x),[undefined,undefined,good+' '+words+' saved',true],name)
      assert.equal(x.proposed.saved,moment(today))
    }
  }
  assert.equal(verdict(bindLook('other'),{},{made:'up'}).detail,good+' saved','a malformed one says nothing of the list')
  assert.equal(verdict(bindLook('fits',true),{},first()).detail,good+' saved','the same list')
})
test('Y6 row 10: with a binding that fits, another organisation, then another user, then the people',()=>{
  const binding=first(),with3=change=>{
    const other=structuredClone(binding)
    change(other)
    return other
  }
  assert.deepEqual(told(verdict(bindLook('fits'),{people:[...rows(),more(true)]},with3(x=>{x.destination.organisation=id(50);x.accounts.B.user=id(51)}))),
    ['ORGANISATION','A',good,false])
  for(const letter of 'ABC') {
    const changed=with3(x=>{x.accounts[letter].user=id(51)})
    assert.deepEqual(told(verdict(bindLook('fits'),{people:[...rows(),more(true)]},changed)),
      ['BINDING_MISMATCH',letter,'A enabled B enabled C enabled email file'.replace(letter+' enabled',letter+' user'),false])
    assert.equal(verdict(bindLook('fits',true),{},changed).code,undefined,'he asked again: it is recorded as it stands')
  }
})
test('Y7 only the third account’s email changed: saved anew without asking him',()=>{
  const binding=first(),gone=rows(p=>{p[c].internalemailaddress=null})
  const x=verdict(bindLook('fits'),{people:gone},binding)
  assert.deepEqual(told(x),[undefined,undefined,'A enabled B enabled C enabled email blank saved',true])
  assert.equal(x.proposed.accounts.C.email,null)
  const back=verdict(bindLook('fits'),{},x.proposed)
  assert.deepEqual([back.detail,back.proposed.accounts.C.email],[good+' saved',mail('inbox')])
  assert.equal(verdict(bindLook('fits'),{people:gone},x.proposed).detail,'A enabled B enabled C enabled email blank compared')
})
test('Y8 an id of his file that is the database’s own id for something else is never saved',()=>{
  for(const key of [id(7),id(11)]) assert.deepEqual(told(verdict(bindLook(),{},undefined,{...v,LT_HOSTING_APP_ID:key})),
    ['BINDING_MISMATCH','A',good+' user',false])
})
test('Y9 a sign-in: another organisation, another user, or DONE, by its own letter',()=>{
  for(const letter of 'BC') {
    const look={word:'signin',letter,cell:'fits',again:false,saved},mine={...who,UserId:pair(letter).user}
    const at=answer=>told(live.lookVerdict(look,v,{who:answer},first(),today))
    assert.deepEqual(at({...mine,OrganizationId:id(50)}),['ORGANISATION',letter,undefined,false])
    assert.deepEqual(at(who),['ACCOUNT',letter,'other',false],'the admin in this window')
    assert.deepEqual(at({...mine,UserId:mine.UserId.toUpperCase()}),[undefined,undefined,undefined,false])
  }
})

// The stop's own half: what may be asked, and the note.
const login='https://signin.invalid',form={'content-type':'application/x-www-form-urlencoded'}
function tab() {
  const page={at:'about:blank',url:()=>page.at,isClosed:()=>false},frame={page:()=>page}
  page.mainFrame=()=>frame
  return page
}
async function proven(look) {
  const w=world({bound:look.cell==='fits'}),policy=guardLive.readPolicy(w,look.letter,{first:true,mode:'observe',prove:true,look}),page=tab()
  const req=(address,origin)=>({url:()=>address,method:()=>origin?'POST':'GET',postData:()=>origin?'a=b':null,isNavigationRequest:()=>true,
    frame:()=>page.mainFrame(),headers:()=>origin?{...form,origin}:{}})
  const res=(status,value)=>({status:()=>status,headersArray:()=>value?[{name:'Location',value}]:[]})
  const authorize=login+'/authorize?redirect_uri='+encodeURIComponent(relay+'/')
  policy.proveStart(page)
  await policy.reply(policy.check(req(url+'/'),'prove'),res(302,authorize))
  policy.check(req(authorize),'prove')
  page.at=authorize
  await policy.reply(policy.check(req(relay+'/',login),'prove'),res(200))
  page.at=relay+'/'
  await policy.reply(policy.check(req(url+'/',relay),'prove'),res(200))
  policy.proved()
  const reading=tab()
  const ask=name=>{
    const request=shape(name,{url})
    reading.goto=async()=>{
      policy.check({...req(request.url),frame:()=>reading.mainFrame()},false)
      return {status:()=>200,json:async()=>({ok:1})}
    }
    reading.evaluate=async()=>{
      policy.check({...req(request.url),frame:()=>reading.mainFrame()},false)
      return {ok:1}
    }
    return policy.database(reading,request,name,{}).then(()=>{reading.at=url+'/';return 'asked'},e=>e.code)
  }
  const note=(...said)=>{
    policy.note(...said)
    return w.store.entries('looks').at(-1)[0]
  }
  return {w,policy,ask,note}
}
const three=['WhoAmI','RetrieveCurrentOrganization','systemusers']
test('Y10 the stop lets the admin’s window ask three questions and the other two one',async t=>{
  clock(t)
  const mine=await proven(bindLook())
  for(const name of three) assert.equal(await mine.ask(name),'asked',name)
  for(const letter of 'BC') {
    const his=await proven({word:'signin',letter,cell:'fits',again:false,saved})
    assert.equal(await his.ask('WhoAmI'),'asked')
    for(const name of three.slice(1)) assert.equal(await his.ask(name),'NOT_ON_READ_LIST',letter+' '+name)
  }
})
test('Y11 a look’s note has its moment and the words of its table; a sign-in’s has the moment of its binding; the first look’s has neither',async t=>{
  clock(t)
  const mine=(await proven(bindLook())).note('OK','A enabled B name elsewhere C absent email file blank same list added gone saved compared')
  assert.deepEqual([mine.letter,mine.at,Object.hasOwn(mine,'saved')],['A',moment(today),false])
  const his=(await proven({word:'signin',letter:'B',cell:'fits',again:false,saved})).note('ACCOUNT','other')
  assert.deepEqual([his.letter,his.code,his.detail,his.at,his.saved],['B','ACCOUNT','other',moment(today),saved])
  const w=world(),policy=guardLive.readPolicy(w,'A',{first:true,mode:'observe',prove:true})
  policy.note('OK')
  assert.deepEqual(Object.keys(w.store.entries('looks').at(-1)[0]),['letter','stage','code','detail','read','root','post','again','refused'])
  assert.equal(code(()=>policy.note('OK','compared')),'NO_SHAPE','a first look has its own words only')
  const {policy:mineToo}=await proven(bindLook())
  assert.equal(code(()=>mineToo.note('OK','one@contoso.onmicrosoft.com')),'NO_SHAPE','nothing out of an answer')
})
test('Y12 a look is made for a proving window of its own letter only',t=>{
  clock(t)
  assert.equal(code(()=>guardLive.readPolicy(world(),'A',{look:bindLook()})),'OBSERVE_ONLY')
  assert.equal(code(()=>guardLive.readPolicy(world(),'B',{first:true,mode:'observe',prove:true,look:bindLook()})),'NOT_APPROVED')
})
test('Y13 a look may be left with a binding on file, a first look may not',async t=>{
  clock(t)
  for(const [look,bound,said] of [[bindLook('fits'),true,'passed'],[bindLook(),false,'passed'],[undefined,false,'passed'],[undefined,true,'INTERRUPTED']]) {
    const w=world({bound}),policy=guardLive.readPolicy(w,'A',{first:true,mode:'observe',prove:true,look}),page={on() {},url:()=>'about:blank',mainFrame:()=>({})}
    const g=guard({...w,policy:{...policy,proved() {}}},'A')
    await g.attach({pages:()=>[page],on() {},async route() {},async routeWebSocket() {},async newCDPSession() {return {on() {},async send() {}}}})
    g.hisClick('prove')
    assert.equal(await g.leave(page).then(()=>'passed',e=>e.code),said,JSON.stringify([look?.cell,bound]))
  }
})

// What he is told, and what the disk keeps.
test('Y14 his sentence names the window’s account; the first look’s is today’s',()=>{
  const said=(...args)=>{
    const lines=[],{write}=process.stdout
    process.stdout.write=text=>{lines.push(text);return true}
    try {tellOwner(...args)} finally {process.stdout.write=write}
    return lines.join('')
  }
  const start="A window has opened on your database's address. ",end='If Microsoft refuses a try, try again there or choose another way to sign in. '+
    'Press nothing here: this carries on by itself once the sign-in is through, and gives up after 15 minutes.\n'
  assert.equal(said('A'),start+'Sign in there as the test admin. '+end)
  assert.equal(said('A',{}),start+'Sign in there as the test admin only. Signing in there as the member or the third account could add that account to the test environment. '+end)
  assert.equal(said('B',{}),start+'Sign in there as the member only. '+end)
  assert.equal(said('C',{}),start+'Sign in there as the third account only. '+end)
})
test('Y15 on the disk the pin can be replaced, and the one before it is kept; what is written once stays so',t=>{
  const folder=mkdtempSync(join(realpathSync.native(tmpdir()),'limits-looks-'))
  t.after(()=>rmSync(folder,{recursive:true}))
  const store=privateStore(folder)
  store.put('base',fingerprint(1))
  store.put('base',fingerprint(2))
  assert.equal(store.get('base'),fingerprint(2))
  store.put('cBefore',{added:false})
  assert.throws(()=>store.put('cBefore',{added:true}),{code:'C_BEFORE_RECORD'})
  store.put('publishPath',1)
  assert.throws(()=>store.put('publishPath',2),{code:'NOT_APPROVED'})
})
test('the table: two letters at once, or none, are no letter of any look',()=>{
  const yes=()=>true,facts={mark:yes,made:yes,file:yes,base:yes,hosts:yes,cell:()=>'fits',again:()=>false}
  assert.deepEqual([mayLook('bind','A',facts),mayLook('signin','B',facts),mayLook('signin','C',facts)],[true,true,true])
  for(const [word,letter] of [['signin','BC'],['signin',''],['bind',''],['signin','A'],['bind','B'],['signin',undefined],['bind',['A']]])
    assert.equal(mayLook(word,letter,facts),'ARGUMENTS',word+' '+letter)
})
