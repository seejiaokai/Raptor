import {after} from './limits-lib.mjs'
import {beforeKey} from './limits-guard-live.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { id,url,trial,mail,approve,pair } from './fixtures.mjs'
import { fingerprint,bind,bindAccounts,establish,current } from './limits-lib.mjs'
import { sample,home,maker,userRows,readServer } from './limits-live-standin.mjs'

import { prepare,mark,api } from './limits-live-standin.mjs'
import { parseFirstLook } from './limits-lib.mjs'
import { readPolicy,shapeRecord,hostKind,states,difference,outline } from './limits-guard-live.mjs'
import { readersFor,checkRow,matchRequest,shape,rows,firstReads,condition,checkCondition } from './limits-shapes.mjs'
import { routeGate,decideRoute,byRoute,liveReads,profileRecord,abandonLocal,effectiveDepth } from './limits-live.mjs'
const limited=()=>{const w=sample();for(const k of Object.keys(w.privateValues)) if(k.startsWith('LT_C_')) delete w.privateValues[k];return w}
const code=async(fn,want,why)=>{let got='allowed';try{await fn()}catch(e){got=e.code??e.name}
  assert.equal(got,want,why)}
test('B8 first check accepts the settings before the third person exists',()=>{
  const w=limited()
  assert.doesNotThrow(()=>parseFirstLook(w.readPrivate()),'the complete settings check stopped the first look')
})
test('B8 no request to the unconfirmed database',async t=>{
  const w=prepare(limited())
  const arrivals=await readServer(t,w)
  w.details=l=>({...pair(l),address:'https://other.invalid'})
  const result=liveReads(w)
  await code(()=>result.firstLook(),'BINDING_MISMATCH','the typed address was believed and the database asked')
  assert.ok(!w.received.some(x=>x.startsWith(url)))
  assert.deepEqual(arrivals,[])
})
test('B6 page two counts in full',async t=>{
  const w=prepare(sample())
  const arrivals=await readServer(t,w)
  w.replies.more.value.push({...userRows[1],systemuserid:id(81)})
  const io=liveReads(w)
  await io.firstLook()
  await code(()=>io.databaseUsers(),'BINDING_MISMATCH','the first-page reader missed the duplicate')
  assert.ok(arrivals.at(-1).endsWith('=more'))
})
test('B6 nothing shared yet',async()=>{
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await code(()=>io.read('RetrieveSharedPrincipalsAndAccess'),'READ_NOT_DUE','asked for a nonexistent row')
})
const secret={method:'POST',url:maker+'/Ava/'+id(90)+'?code=12345',headers:{cookie:'never'},
  body:{Ava:mail('person'),xy:'secret',roless:id(22),[id(23)]:41}}
test('P9 words and labels are not evidence',()=>{
  const record=shapeRecord(secret,'maker',{})
  assert.doesNotMatch(JSON.stringify(record),/Ava|12345|secret|roless|never|person|fa0000/,'the recorder kept private words')
})
test('P10 no profile contents in evidence',async()=>{
  await code(()=>profileRecord({file:'profiles/A/Browser data'}),'EVIDENCE','a file inside a profile reached the record')
})
test('P11 abandon early without the database',async()=>{
  const w=sample(),found=new Set(['A','B'])
  w.store.put('madeHere',['A','B'])
  w.profilesLocal={list:()=>[...found],remove:l=>found.delete(l)}
  await assert.doesNotReject(abandonLocal(w),'the binding check left two profiles on this PC')
  assert.equal(found.size,0)
})
test('D13 a browser request with no guard decision stops work',async()=>{
  await code(()=>states([{}]),'REQUEST_UNCERTAIN','the missing decision was lost')
})
test('D14 an extra operation in a create is refused',async()=>{
  await code(()=>matchRequest('make role',{url,name:'Talon own',unit:id(9)},
    {method:'POST',url:url+'/api/data/v9.2/roles',body:{name:'Talon own',extra:true}}),'REQUEST','the address-only match passed')
})
test('D15 no stand-in request',async()=>{
  await code(()=>matchRequest('invented',{url},{url:url+'/rows/create'}),'NO_SHAPE','accepted the stand-in')
})
test('D16 a listed host is not enough',async()=>{
  const w=prepare(sample())
  await code(()=>hostKind(w,maker,true),'HOST','the read-only host took a change')
})
test('D19 an early before-record would hide automatic addition',async()=>{
  const w=prepare(limited()),io=liveReads(w)
  await io.firstLook()
  await code(()=>io.beforeRecord(),'C_BEFORE_RECORD','the check recorded absence before the user existed')
})
test('D19 no guessed cause',async()=>{
  await code(()=>difference([],['new'],[]),'UNEXPLAINED_DIFFERENCE','a difference was attributed to Microsoft')
})
test('D20 unknown word prevents approval',async()=>{
  await code(()=>checkRow({record:{key:'unknown word'}}),'UNRESOLVED','a private label became a row')
})
test('D21 the literal clicking answer cannot open the documented route',()=>{
  const w=sample()
  w.store.put('route',gateRecord('B','clicking'))
  assert.equal(routeGate(w),'clicking','the opposite route was opened')
})
test('D21 no switch even after a refusal',async()=>{
  const w=sample()
  w.store.put('route',gateRecord('A','the documented interface'))
  await code(()=>decideRoute(w,'make role','clicking',{failed:'documented'}),'ROUTE_NO_SWITCH','the refusal switched routes')
})
test('D24 a new host needs the security reader',()=>{
  const base={pageRows:{},hosts:[{kind:'maker',origin:maker}],rows,firstReads:['WhoAmI']}
  assert.deepEqual(readersFor(base,base),['Opus','Astra'])
  for(const missing of ['rows','firstReads']){
    const copy={...base}
    delete copy[missing]
    assert.ok(readersFor(copy,copy).includes('security'))
  }
  for(const delta of [{hosts:[...base.hosts,{kind:'maker',origin:'https://other.invalid'}]},
    {rows:{...rows,extra:{method:'PATCH'}}},{firstReads:[...base.firstReads,'roles']}])
    assert.ok(readersFor(base,{...base,...delta}).includes('security'))
})
function gateRecord(literal,method){
  return {question:{text:question,sha256:fingerprintQuestion,lettering:{A:'the documented interface',B:'clicking'}},
    his_answer:{literal,date:'2026-12-15'},written_by:'Opus',method,covers:['roles','flows','removal']}
}
const question="**Question R — How should I set up the test and clean up afterwards?**\n\nWhen we sit down together, you’ll sign in as your test admin. I’ll set up the practice roles (who can see and change what) and the Teams flow (what sends a Teams message when something changes). I’ll remove everything we set up at the end.\n\nYou’ve already agreed that I can do this by clicking through Microsoft’s admin pages. There’s another way. From the same browser, I can send Microsoft’s published instructions straight to the database. Both ways give you the same result.\n\n**Why this matters:** My safety check examines every change before the browser sends it. The difference is how I know what to check for.\n\n**A — Send the instructions directly. I recommend this.** Microsoft publishes exactly what each instruction should look like. That leaves fewer unknowns for the safety check. I need your permission because you previously agreed to clicking.\n\n**B — Click through Microsoft’s pages. Astra recommends keeping this as the default.** This is what you already agreed to. During the first part of our sitting, while I’m only looking, I’ll learn what the pages send behind the scenes. The safety check will then compare each change against what I’ve learned.\n\n**Either way**, I’ll work only on your test account. I’ll never touch your work account or the app already there for the hosting trial. You keep control of sign-ins, approvals and extending the trial.\n\n---\n\n**Note:** A requires explicit permission. B remains the default until then.  \n**Rulings:** None. No files changed."
const fingerprintQuestion=['5a7da676de0d1216','50c172743064b8af','c1a7eff8cbcda9d8','58a5346308f4474f'].join('')

import { fixtures,values,answers } from './limits-live-standin.mjs'
import { capturedUpdate,limitedLeave } from './limits-guard-live.mjs'
import { digest } from './limits-lib.mjs'
import { readFileSync,mkdtempSync,rmSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { privateStore,profileFolders } from './limits-local.mjs'
import { sweep } from './limits-privacy.mjs'
test('P9 the fixture and source pass the sweep',()=>{
  const files={}
  for(const name of ['limits-shapes','limits-live','limits-guard-live','limits-live-standin','limits-live.test'])
    files[name]=readFileSync(new URL('./'+name+'.mjs',import.meta.url))
  assert.deepEqual(sweep(files,{refuse:[id(991)]}),[])
})
test('P9 silence, names, unrelated headers and free text',()=>{
  assert.equal(shapeRecord(secret,'signin'),undefined)
  assert.equal(shapeRecord(secret,'maker',{},true),undefined)
  assert.equal(outline([],true),undefined)
  for(const label of [mail('example'),'June','xy','roless',maker]) {
    assert.deepEqual(outline([{role:'button',label,text:'never'}]),[{role:'button',label:'unknown label'}])
  }
  assert.deepEqual(shapeRecord({...secret,headers:{}},'maker'),shapeRecord(secret,'maker'))
})
for(const k of ['LT_C_MAIL','LT_C_SIGNIN','LT_C_OBJECT_ID','LT_ORG_URL','LT_HOSTING_APP_ID','LT_B_SIGNIN'])
  test('B8 limited settings '+k,()=>{
    const w=limited()
    if(!k.startsWith('LT_C_')) {
      delete w.privateValues[k]
      assert.throws(()=>parseFirstLook(w.readPrivate()),{code:'PRIVATE_INCOMPLETE'})
    }
    for(const v of ['','bad',trial.PA_ADMIN_OBJECT_ID===trial[k]?'':k.endsWith('ID')?id(3):mail('one')]) {
      w.privateValues[k]=v
      assert.throws(()=>parseFirstLook(w.readPrivate()),{code:'PRIVATE_INCOMPLETE'})
    }
  })
const leave=(w,l)=>limitedLeave(w,l,maker+home,{...pair(l),settled:true,surface:'work'})
test('B8 from empty through one ordinary operation with a separate one-use approval',async t=>{
  const w=limited()
  assert.equal(w.store.get('pins'),undefined)
  prepare(w)
  const arrivals=await readServer(t,w)
  const io=liveReads(w)
  leave(w,'A')
  await io.firstLook()
  assert.equal(arrivals.length,4)
  assert.deepEqual(w.received,[fixtures.WhoAmI.url,fixtures.RetrieveCurrentOrganization.url,
    fixtures.systemusers.url,fixtures.systemusers.url+'&$skiptoken=more'])
  assert.equal(w.store.get('pins'),undefined)
  assert.throws(()=>current(io),{code:'PRIVATE_INCOMPLETE'})
  Object.assign(w.privateValues,trial)
  assert.throws(()=>current(io),{code:'NO_BINDING'})
  assert.throws(()=>leave(w,'C'),{code:'C_BEFORE_RECORD'})
  const users=w.replies.more.value
  w.replies.more.value=[]
  await io.beforeRecord()
  const record=w.store.get('cBefore')
  w.replies.more.value=users
  await assert.rejects(io.beforeRecord(),{code:'C_BEFORE_RECORD'})
  assert.deepEqual(w.store.get('cBefore'),record)
  for(const l of ['B','C']) leave(w,l)
  const binding=await bind(io,await establish(io))
  const apply=()=>bindAccounts(io,binding,{approve:io.approveBindings})
  let key
  const put=w.store.put
  w.store.put=(k,v)=>{if(k.startsWith('pending:')) key=k;put(k,v)}
  await assert.rejects(apply(),{code:'NOT_APPROVED'})
  const proposal=w.store.get(key)
  assert.equal(key,'pending:'+fingerprint(proposal))
  put('given:'+fingerprint(proposal),mark(proposal))
  const pins=await apply()
  assert.equal(current(io).accounts.C.email,trial.LT_C_MAIL)
  assert.deepEqual(Object.keys(pins),['destination','accounts','settings'])
  await assert.rejects(apply(),{code:'NOT_APPROVED'})
  await assert.rejects(bindAccounts(io,binding,{approve:()=>true}),{code:'NOT_APPROVED'})
})
for(const key of ['environment','tenant','directory']) test('B8 maker mismatch '+key,async()=>{
  const w=prepare(limited())
  w.details=l=>({...pair(l),address:url,[key]:id(42)})
  await assert.rejects(liveReads(w).firstLook(),{code:'BINDING_MISMATCH'})
  assert.deepEqual(w.received,[])
})
for(const fault of ['EnvironmentId','OrganizationId','TenantId','Detail','user','disabled','page','missing'])
  test('B6 refuse '+fault,async()=>{
    const w=prepare(sample()),io=liveReads(w)
    const r=w.replies
    if(fault==='Detail') delete r.RetrieveCurrentOrganization.Detail
    else if(fault==='disabled') r.systemusers.value[1].isdisabled=true
    else if(fault==='user') delete r.WhoAmI.UserId
    else if(fault==='missing') delete r.more.value[0].internalemailaddress
    else if(fault==='page') r.systemusers['@odata.nextLink']=maker+'/users'
    else r.RetrieveCurrentOrganization.Detail[fault]=id(42)
    await assert.rejects(async()=>{await io.firstLook();await io.databaseUsers()},
      {code:['Detail','missing','user','page'].includes(fault)?'FORM':'BINDING_MISMATCH'})
    assert.equal(w.store.get('pins'),undefined)
    assert.ok(!w.received.includes(maker+'/users'))
  })
test('B6 form-check the first answer once the object exists',async()=>{
  const w=prepare(sample()),io=liveReads(w)
  Object.assign(w.replies,structuredClone(answers))
  await io.firstLook()
  const params={letter:'B',table:'talon_item',id:id(24),team:id(25),right:'Read'}
  const count=w.received.length
  for(const [name,row] of Object.entries(rows)) if(row.requires)
    await assert.rejects(io.read(name,params),{code:'READ_NOT_DUE'})
  assert.equal(w.received.length,count)
  w.store.put('ledger',[{kind:'table',id:id(23),name:'talon_item'},{kind:'row',fixture:true,id:id(24),name:'talon_item'},
    {kind:'flow',id:id(22),name:'Talon sample'}])
  for(const name of Object.keys(answers)) {
    const p=name==='flow'?{id:id(22)}:params
    const old=w.replies[name]
    w.replies[name]={}
    await assert.rejects(io.read(name,p),{code:'FORM'})
    w.replies[name]=old
    await io.read(name,p)
    assert.equal(w.received.at(-1),fixtures[name].url)
  }
  const grants=answers.RetrieveUserPrivilegeByPrivilegeId
  assert.equal(effectiveDepth(grants,id(26)),'Global')
  assert.equal(effectiveDepth({RolePrivileges:[]},id(26)),'none')
  assert.throws(()=>effectiveDepth({},id(26)),{code:'RIGHTS_INCOMPLETE'})
  assert.throws(()=>effectiveDepth({...grants,'@odata.nextLink':'more'},id(26)),{code:'RIGHTS_INCOMPLETE'})
})
for(const [name,row] of Object.entries(rows)) test('D14 D15 exact slots and evidence '+name,()=>{
  const s={...values,url:name==='environment'?api:url},wire=fixtures[name]
  assert.equal(matchRequest(name,s,wire),true)
  const refused=[]
  for(const key of row.slots) {
    const alternate={url:'https://other.invalid',name:'Talon other',logical:'talon_day',collection:'talon_days',
      rights:[],definition:values.definition+' '}
    const changed=shape(name,{...s,[key]:alternate[key]??id(99)})
    assert.throws(()=>matchRequest(name,s,changed),{code:'REQUEST'})
    refused.push(key)
  }
  checkRow({name,fixture:wire,evidence:row.evidence,refused})
  assert.throws(()=>checkRow({name,fixture:wire,evidence:row.evidence,refused:[]}),{code:'NO_SHAPE'})
  for(const bad of [{url:wire.url+'?extra=1'},{body:'{"extra":true}'},{headers:{...wire.headers,mscrmcallerid:id(33)}},
    {body:JSON.stringify([wire,wire])}]) assert.throws(()=>matchRequest(name,s,{...wire,...bad}),{code:'REQUEST'})
  if(row.method==='GET') return
  for(const evidence of [undefined,['Wrong page']])
    assert.throws(()=>checkRow({name,fixture:wire,evidence,refused}),{code:'NO_EVIDENCE'})
  const headers={...wire.headers}
  if(row.kind==='update') delete headers['if-match']
  else headers['if-none-match']='*'
  assert.throws(()=>matchRequest(name,s,{...wire,headers}),{code:'REQUEST'})
})
test('D14 page update and operation-specific conditions',async()=>{
  assert.deepEqual(condition('create by id'),{'if-none-match':'*'})
  assert.deepEqual(condition('update'),{'if-match':'*'})
  assert.deepEqual(condition('create'),{})
  for(const kind of ['create by id','update']) {
    checkCondition(kind,condition(kind))
    assert.throws(()=>checkCondition(kind,{}),{code:'REQUEST'})
    assert.throws(()=>checkCondition(kind,condition(kind==='update'?'create by id':'update')),{code:'REQUEST'})
  }
  let pressed=0
  const read=()=>({id:id(23),created:1})
  await capturedUpdate(id(23),read,()=>pressed++)
  await assert.rejects(capturedUpdate(id(23),()=>null,()=>pressed++),{code:'TARGET_GONE'})
  assert.equal(pressed,1)
  await assert.rejects(capturedUpdate(id(23),()=>({...read(),created:pressed}),()=>pressed++),{status:'FAILED'})
})
test('D20 equal records need separate evidence',()=>{
  const record={Depth:'number'}
  assert.throws(()=>checkRow({record,choice:'on'},[{record,choice:'off'}]),{code:'AMBIGUOUS_SHAPE'})
})
test('D24 mixed batches use the widest reader set',()=>{
  const base={pageRows:{systemusers:{method:'GET',form:[]}},hosts:[],vocabulary:[],rows,firstReads}
  const compare=pageRows=>readersFor(base,{...base,pageRows:{...base.pageRows,...pageRows}})
  assert.deepEqual(compare({systemusers:{method:'GET',form:['name']}}),['Opus','Astra'])
  assert.ok(compare({'make role':{method:'POST'}}).includes('security'))
  const practice={table:'talon_day',operation:'create'}
  assert.deepEqual(compare({practice}),['Opus','Astra','Fable'])
  for(const key of ['signin','host','roles','sharing','starters','vocabulary','kept','changes'])
    assert.deepEqual(compare({practice,other:{label:'fixture',[key]:true}}),['Opus','Astra','Fable','security'])
})

test('D21 exact wording and both answers across all three operations',()=>{
  assert.equal(digest(question),fingerprintQuestion)
  const w=sample(),good=gateRecord('A','the documented interface')
  const cases=[undefined,gateRecord('B','clicking'),gateRecord('A','clicking'),
    gateRecord('B',good.method),gateRecord('A ',good.method),gateRecord(['A','B'],good.method),
    gateRecord('yes'),gateRecord(undefined,good.method),{...good,his_answer:{told_in_reply:true}},
    {...good,covers:['roles']},{...good,question:{...good.question,text:question+' '}},
    {...good,question:{...good.question,sha256:digest('other')}},{...good,written_by:'script'},
    {...good,his_answer:{literal:'A'}},{...good,his_answer:{...good.his_answer,answers:['A','B']}},
    {...good,question:{...good.question,lettering:{A:'clicking',B:good.method}}}]
  for(const op of ['make role','switch on','delete table']) {
    for(const record of cases) {
      w.store.put('route',record)
      assert.throws(()=>decideRoute(w,op,'documented'),{code:'ROUTE_CLOSED'})
      if(record===undefined||record===cases[1]) assert.equal(decideRoute(w,op,'clicking'),'clicking')
      else assert.throws(()=>decideRoute(w,op,'clicking'),{code:'ROUTE_CLOSED'})
    }
    w.store.put('route',cases[2])
    assert.throws(()=>decideRoute(w,op,'documented'),e=>e.line.includes('contradict'))
    w.store.put('route',good)
    const target={kind:'flow',name:'Talon M1'}
    assert.equal(decideRoute(w,op,'documented',{target}),'documented')
    assert.throws(()=>decideRoute(w,op,'clicking',{target}),{code:'ROUTE_NO_SWITCH'})
  }
})
test('D21 a restart does not switch routes, retry is scoped, read and spent',async()=>{
  const w=sample(),op='edit role',target={id:id(23)},inventory=[target],reviewed=digest('capture')
  const steps={documented:()=>false,clicking:()=>true,reviewed:()=>reviewed}
  w.inventoryNow=()=>inventory
  w.store.put('route',gateRecord('A','the documented interface'))
  const attempt=choice=>byRoute(w,op,target,choice,steps)
  await assert.rejects(attempt('documented'),{code:'ROUTE_NO_SWITCH'})
  await assert.rejects(attempt('clicking'),{code:'ROUTE_NO_SWITCH'})
  const key='retry:'+fingerprint([op,target])
  const retry={by:'Opus',operation:op,target,why:'refusal',inventory:fingerprint(inventory),row:reviewed}
  for(const patch of [{by:'script'},{operation:'delete role'},{target:{}},{row:'other'},{inventory:'old'},{}]) {
    w.store.put(key,{...retry,...patch})
    await assert.rejects(attempt('clicking'),{code:'ROUTE_NO_SWITCH'})
  }
  const approval=mark({kind:'retry',value:{op,target,reviewed,inventory:retry.inventory},attempt:0})
  w.store.put('given:'+approval.digest,approval)
  assert.ok(await attempt('clicking'))
  w.store.put('route',gateRecord('B','clicking'))
  steps.clicking=()=>false
  await assert.rejects(attempt('clicking'),{code:'ROUTE_NO_SWITCH'})
  w.store.put('route',gateRecord('A','the documented interface'))
  await assert.rejects(attempt('documented'),{code:'ROUTE_NO_SWITCH'})
})
test('D21 P10 disk records protect the external decisions and profile contents',t=>{
  const dir=mkdtempSync(join(tmpdir(),'test-order-'))
  t.after(()=>rmSync(dir,{recursive:true}))
  const store=privateStore(dir)
  for(const key of ['route','lists','hosts','review','firstLook','retry:'+digest('retry'),'given:'+digest('approval')])
    assert.throws(()=>store.put(key,{}),{code:'NOT_APPROVED'})
  assert.throws(()=>store.put('owed',{file:'profiles/A/Cookies'}),{code:'EVIDENCE'})
  assert.throws(()=>store.put('shapes:../folder',[]),{code:'PRIVATE'})
  writeFileSync(join(dir,'route-gate.json'),'{"method":"one","method":"two"}')
  assert.throws(()=>routeGate({store}),{code:'ROUTE_CLOSED'})
  store.put('cBefore',{record:1})
  assert.throws(()=>store.put('cBefore',{}),{code:'C_BEFORE_RECORD'})
  assert.deepEqual(store.get('cBefore'),{record:1})
})
for(const stage of ['early','bound','later']) test('P11 interrupted clean-up '+stage,async()=>{
  const w=prepare(sample())
  if(stage!=='early') await approve(w)
  const ledger=stage==='later'?[{kind:'role',id:id(70),name:'Talon own'}]:[]
  if(ledger.length) w.store.put('ledger',ledger)
  w.store.put('madeHere',['A','B','C'])
  const present=new Set(['A','B','C'])
  let stop=true
  w.profilesLocal={list:()=>[...present],remove:l=>{
    present.delete(l)
    if(stop){stop=false;throw Error('killed')}
  }}
  w.readPrivate=w.inventoryNow=w.ask=()=>assert.fail('unreachable')
  await assert.rejects(abandonLocal(w),/killed/)
  assert.equal(present.size,2)
  const result=await abandonLocal(w)
  assert.equal(present.size,0)
  assert.deepEqual(w.store.get('owed').ledger,ledger)
  if(ledger.length) assert.match(result.line,/owed/)
  present.add('other')
  w.store.put('madeHere',['A','../elsewhere'])
  await assert.rejects(abandonLocal(w),{code:'NOT_MADE_HERE'})
  assert.deepEqual([...present],['other'])
})
test('D16 exact approved hosts and B8 list digests',()=>{
  const w=prepare(sample())
  const host='https://signin.invalid'
  assert.throws(()=>hostKind(w,host),{code:'INTERRUPTED'})
  assert.equal(hostKind(w,host,false,true,'signin'),'signin')
  for(const mode of [true,'connection',false]) assert.throws(()=>hostKind(w,host,false,true,mode),{code:'INTERRUPTED'})
  assert.throws(()=>hostKind(w,'https://other.invalid'),{code:'HOST'})
  const list=w.store.get('hosts')
  list.hosts.push({origin:'https://'+id(99)+'.invalid',format:'guid',kind:'api'})
  w.store.put('hosts',list)
  assert.throws(()=>hostKind(w,url,false,false),{code:'HOSTS_CHANGED'})
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(list)})
  assert.throws(()=>hostKind(w,list.hosts.at(-1).origin,false,false),{code:'ENVIRONMENT'})
  w.store.put('firstLook',list)
  assert.throws(()=>hostKind(w,host),{code:'FIRST_LOOK_CHANGED'})
  w.store.put('firstLook',undefined)
  assert.throws(()=>hostKind(w,host),{code:'FIRST_LOOK_CHANGED'})
})
test('D19 independent evidence and uncertain or off-list arrivals',()=>{
  const trial=[{approved:true,reply:true,fetched:true},{aborted:true,failed:true}]
  assert.deepEqual(states(trial),['confirmed','refused'])
  assert.equal(difference([],['new'],trial,{system:'Microsoft',difference:fingerprint([[],['new']])}),'Microsoft')
  assert.throws(()=>difference([],['new'],[{fetched:true,reply:true}]),{status:'FAILED',code:'UNROUTED'})
  assert.throws(()=>difference([],['new'],[{fetched:true,approved:true}]),{status:'FAILED',code:'REQUEST_UNCERTAIN'})
})
test('B8 no environment window, early database access and sign-in silence',async()=>{
  const w=prepare(limited()),p=readPolicy(w,'A')
  const req=(url,method='GET')=>({method:()=>method,url:()=>url,postData:()=>null,resourceType:()=>'fetch'})
  assert.throws(()=>p.check(req(url),true),{code:'DEST_NOT_CONFIRMED'})
  assert.throws(()=>p.check(req(maker,'POST'),true),{code:'OBSERVE_ONLY'})
  assert.throws(()=>p.check(req(url),false),{code:'DEST_NOT_CONFIRMED'})
  const wire=fixtures.environment
  assert.deepEqual(p.observed(),[])
  assert.equal('environment' in p,false,'no window can authorise an API read')
  p.resume()
  for(const address of [wire.url+'&extra=1',wire.url])
    assert.throws(()=>p.check(req(address),false),{code:'FIRST_LOOK_FORM'})
  assert.deepEqual(p.observed().map(r=>r.host),['api','api'])
  await assert.rejects(p.database(null,wire,'environment'),{code:'NOT_ON_READ_LIST'})
  assert.throws(()=>limitedLeave(w,'A',maker+home,{...pair('B'),settled:true,surface:'work'}),{code:'ACCOUNT'})
})

import { documentedRequest } from './limits-live.mjs'
import { permissionTable } from './limits-perms.mjs'
import { checkClass } from './limits-guard-live.mjs'
test('D14 guarded sources for roles, principals and removal, D21 closed by default',async()=>{
  const w=prepare(sample())
  await approve(w)
  w.names={role:['Talon own']}
  w.read=name=>name==='WhoAmI'?w.replies.WhoAmI:answers[name].value
  const role={kind:'role',id:id(21),name:'Talon own'}
  const table={kind:'table',id:id(23),name:'talon_item'}
  const flow={kind:'flow',id:id(22),name:'Talon M1'}
  w.read=name=>name==='workflows'?[{workflowid:flow.id,name:flow.name}]:
    name==='WhoAmI'?w.replies.WhoAmI:answers[name].value
  const made=[role,table,flow]
  w.store.put('ledger',made)
  const admin={...pair('A'),settled:true,surface:'work'}
  for(const [op,target] of [['make role',{kind:'role',name:role.name}],['switch off',flow],['delete table',table]]) {
    const view={...admin,selected:target.id}
    w.store.put('route',undefined)
    await assert.rejects(documentedRequest(w,op,target,view),{code:'ROUTE_CLOSED'})
    w.store.put('route',gateRecord('A','the documented interface'))
    for(const user of [pair('B').user,undefined])
      await assert.rejects(documentedRequest(w,op,target,{...view,user}),{code:'ACCOUNT'})
    let request
    await assert.doesNotReject(async()=>{request=await documentedRequest(w,op,target,view)})
    assert.deepEqual(request,fixtures[op])
  }
  const view={...admin,selected:role.id}
  for(const op of ['give role','remove role']) {
    for(const letter of ['A','D']) await assert.rejects(documentedRequest(w,op,{...role,letter},view),{code:'ACCOUNT'})
    assert.deepEqual(await documentedRequest(w,op,{...role,letter:'B'},view),fixtures[op])
    await assert.rejects(documentedRequest(w,op,{...role,letter:'C'},view,fixtures[op]),{code:'REQUEST'})
  }
  assert.deepEqual(await documentedRequest(w,'edit role',role,view),fixtures['edit role'])
  w.read=()=>[]
  await assert.rejects(documentedRequest(w,'edit role',role,view),{code:'TARGET_GONE'})
  const rights=permissionTable().roles.own.rights
  const names=['Create','Read','Write','Delete','Append','AppendTo']
  w.read=(_,s)=>({Privileges:names.map((PrivilegeType,i)=>({PrivilegeType,
    PrivilegeId:id(100+10*Object.keys(rights).indexOf(s.table)+i)}))})
  const result=await documentedRequest(w,'set rights',{...role,data:rights},view)
  assert.deepEqual(JSON.parse(result.body).Privileges.map(x=>x.Depth),[...Array(2).fill('Global'),...Array(5).fill('Basic')])
  w.store.put('ledger',[])
  await assert.rejects(documentedRequest(w,'delete role',role,view),{code:'TARGET'})
})
test('D16 class boundaries and split environment names',()=>{
  const classes={never:['*.private.invalid'],signin:['*.signin.invalid'],api:[],pageOnly:['service.invalid'],
    assets:[],playerAssets:['*.static.invalid'],environmentApi:['*.bound.invalid'],initial:['api.invalid']}
  const check=(host,kind,extra={},first=true,change=false)=>checkClass(classes,host,{kind,...extra},first,change)
  assert.throws(()=>check('other.private.invalid','signin'),{code:'HOST'})
  assert.throws(()=>check('othersignin.invalid','signin'),{code:'HOST'})
  check('one.signin.invalid','signin')
  assert.throws(()=>check('one.static.invalid','assets',{playerOnly:true}),{code:'HOST'})
  check('one.static.invalid','assets',{playerOnly:true},false)
  assert.throws(()=>check('service.invalid','api',{pageOnly:true},false,true),{code:'HOST'})
  const w=prepare(sample())
  for(const n of [1,2]) {
    const raw=id(n).replaceAll('-','')
    const origin='https://'+raw.slice(0,30)+'.'+raw.slice(30)+'.bound.invalid'
    const table=w.store.get('hosts')
    table.hosts.push({kind:'api',format:'split',origin})
    w.store.put('hosts',table)
    w.store.put('lists',{...w.store.get('lists'),hosts:mark(table)})
    if(n===1) assert.equal(hostKind(w,origin,false,false),'api')
    else assert.throws(()=>hostKind(w,origin,false,false),{code:'ENVIRONMENT'})
  }
})

import { mkdirSync,existsSync,renameSync } from 'node:fs'
import { checkDriver } from './limits-guard.mjs'
test('P10 no driver may inspect a profile',()=>{
  for(const verb of ['readFileSync','readdirSync','copyFileSync','cpSync']) {
    assert.deepEqual(checkDriver('fs.'+verb+'(profile)'),[1])
  }
  for(const name of ['guard','guard-live','shapes','live']) {
    const text=readFileSync(new URL('./limits-'+name+'.mjs',import.meta.url),'utf8')
    assert.doesNotMatch(text,/node:fs|\.storageState\(|\.cookies\(/)
  }
})
test('P11 disk cleanup verifies the exact directory, even after replacement',async t=>{
  const root=mkdtempSync(join(tmpdir(),'limits-scratch-'))
  const dir=join(root,'private'),profiles=join(root,'profiles')
  t.after(()=>rmSync(root,{recursive:true}))
  mkdirSync(dir)
  mkdirSync(join(dir,'approvals'))
  writeFileSync(join(dir,'approvals','console.json'),JSON.stringify({profiles}))
  const store=privateStore(dir),disk=profileFolders(store,root)
  const path=join(profiles,'A')
  assert.throws(()=>disk.madeHere('A',root),{code:'NOT_MADE_HERE'})
  disk.madeHere('A',path)
  assert.deepEqual(store.get('madeHere'),['A'])
  disk.madeHere('A',path)
  disk.madeHere('B',join(profiles,'B'))
  renameSync(path,join(profiles,'other'))
  mkdirSync(path)
  assert.throws(()=>disk.madeHere('A',path),{code:'NOT_MADE_HERE'})
  await assert.rejects(abandonLocal({store,profilesLocal:disk}),{code:'NOT_MADE_HERE'})
  assert.ok(existsSync(path)&&existsSync(join(profiles,'other')))
  assert.ok(!existsSync(join(profiles,'B')))
})

import {tables} from './limits-lib.mjs'
import {compareTables} from './limits-kit.mjs'
import {checkRoleState} from './limits-perms.mjs'
test('B6 new table ids come from the after-list before the kit records them',async()=>{
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await approve(w)
  const expected=tables.map((name,i)=>({name,ownership:i?'user':'organisation',
    columns:[{name:'title',length:72},{name:'priority',choices:[1,2]}],
    links:i?[{to:tables[0],onDelete:'restrict'}]:[]}))
  const records=tables.map((LogicalName,i)=>({MetadataId:id(51+i),LogicalName}))
  const journal={status:'started',binding:fingerprint(current(io)),before:{table:[]},rows:expected}
  w.store.put('installation',journal)
  const ask=w.ask.bind(w)
  w.ask=(letter,name,request,s)=>{
    if(name==='tables') return {value:records}
    if(name==='EntityDefinitions') return {...answers[name],MetadataId:s.table,LogicalName:s.logical,
      OwnershipType:s.logical===tables[0]?'OrganizationOwned':'UserOwned',Attributes:[
        ...answers[name].Attributes,{LogicalName:'talon_priority',AttributeType:'Picklist',IsCustomAttribute:true}]}
    if(name==='RelationshipDefinitions') return {value:s.logical===tables[0]?[]:[
      {...answers[name].value[0],ReferencingEntity:s.logical}]}
    if(['lengths','choices'].includes(name)) return answers[name]
    return ask(letter,name,request,s)
  }
  compareTables(expected,await io.readTables())
  w.store.put('installation',{...journal,before:{table:[{name:tables[0],id:records[0].MetadataId}]}})
  await assert.rejects(io.readTables(),{code:'READ_NOT_DUE'})
})
test('D19 only a positive absence record permits the next profile',()=>{
  const w=prepare(sample())
  w.store.put('cBefore',{settings:beforeKey(trial),added:true})
  assert.throws(()=>leave(w,'C'),{code:'C_BEFORE_RECORD'})
})
test('B8 proof of a maker read cannot be supplied by the caller',()=>{
  const w=prepare(sample())
  assert.throws(()=>readPolicy(w,'A').confirm(url,{...pair('A'),address:url}),{code:'DEST_NOT_CONFIRMED'})
})


test('B6 direct roles, team roles, shares and per-right reads reach the role check',async()=>{
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await approve(w)
  w.store.put('cBefore',{settings:beforeKey(trial),added:false})
  const roleFacts={base:['Open'],unit:id(9),directory:{B:'none'}}
  const hosts={...w.store.get('hosts'),roleFacts}
  w.store.put('hosts',hosts)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(hosts)})
  const ledger=[{kind:'role',name:'Talon none',id:id(60)},
    ...tables.map((name,i)=>({kind:'table',id:id(61+i),name})),
    ...[0,1,1,2,2].map((j,i)=>({kind:'row',fixture:true,id:id(71+i),name:tables[j]}))]
  w.store.put('ledger',ledger)
  const ask=w.ask.bind(w)
  const calls=[]
  let granted=false
  w.ask=(letter,name,request,s)=>{
    if(name==='direct') return {value:[{roleid:id(59),name:'Open'},{roleid:id(60),name:'Talon none'}]}
    if(name==='EntityDefinitions') return {...answers[name],MetadataId:s.table,LogicalName:s.logical,
      Privileges:['Create','Read','Write','Delete','Append','AppendTo'].map((PrivilegeType,i)=>({
        PrivilegeType,PrivilegeId:id(100+tables.indexOf(s.logical)*10+i)}))}
    if(name==='RetrieveUserPrivileges') return {RolePrivileges:[]}
    if(name==='RetrieveUserPrivilegeByPrivilegeId') {
      calls.push(s.privilege)
      return {RolePrivileges:granted?[{Depth:'Global',PrivilegeId:s.privilege,BusinessUnitId:id(9)}]:[]}
    }
    if(name==='RetrieveSharedPrincipalsAndAccess') return {PrincipalAccesses:[]}
    if(['teams','teamRoles'].includes(name)) return answers[name]
    return ask(letter,name,request,s)
  }
  const check=async()=>checkRoleState(await io.roleState('B'),{actor:'B',role:'none',base:roleFacts.base,unit:id(9)})
  assert.equal(await check(),'OK')
  assert.equal(new Set(calls).size,18)
  granted=true
  assert.equal(await check(),'ROLE_STATE')
})


import {documentedReply} from './limits-shapes.mjs'
import {changeAnswers} from './limits-live-standin.mjs'
test('D14 documented change replies are empty, creation ids come from the exact collection',()=>{
  for(const [name,row] of Object.entries(rows)) {
    if(row.method==='GET') continue
    const reply=changeAnswers[name]
    assert.deepEqual(documentedReply(name,url,reply),row.created?{id:name==='make role'?values.role:values.flow}:{})
    for(const patch of [{body:{id:id(11)}},{status:200},{headers:{'OData-EntityId':maker+'/roles('+id(2)+')'}}])
      assert.throws(()=>documentedReply(name,url,{...reply,...patch}),{code:'FORM'})
    if(row.created) assert.throws(()=>documentedReply(name,url,{...reply,headers:{}}),{code:'FORM'})
  }
})
test('D15 a review digest cannot stand in for a live clicking row',async()=>{
  const w=sample()
  w.store.disk=true
  await assert.rejects(byRoute(w,'make role',{},'clicking',{
    reviewed:()=>digest('stand-in'),clicking:()=>assert.fail('pressed')}),{code:'NO_SHAPE'})
})

test('6a5 the by-hand route record opens the documented role route only for the stated writer',()=>{
  const w=sample(),r=gateRecord('A','the documented interface')
  r.question.put_to_him='2026-12-15'
  Object.assign(r.his_answer,{his_words:'A',his_words_before:'a question',told_in_reply:'a reply'})
  Object.assign(r,{written_at:'2026-12-15',ruling:'D4100',retry_by_clicking:'ask first',
    written_by:'the Opus chat (chat 402), by hand from his reply in chat — never by a script of the build'})
  w.store.put('route',r)
  assert.equal(routeGate(w,'make role'),'documented')
  for(const written_by of ['a '+r.written_by,'the Opus chat (chat x)','the opus chat (chat 402)','the Opus chat (chat 402)other']){
    w.store.put('route',{...r,written_by})
    assert.throws(()=>routeGate(w,'make role'),{code:'ROUTE_CLOSED'})
  }
})
test('6a5 two approvals of the same kind have independent attempts',async()=>{
  const {proposalFor,consume}=await import('./limits-live.mjs')
  const w=sample(),one=proposalFor(w,'generated',{n:1}),two=proposalFor(w,'generated',{n:2})
  for(const value of [one,two]){
    assert.equal(consume(w,value.kind,value.value),false)
    w.store.put('given:'+fingerprint(value),mark(value))
  }
  assert.ok(consume(w,one.kind,one.value))
  assert.equal(proposalFor(w,one.kind,one.value).attempt,1)
  assert.ok(consume(w,two.kind,two.value))
})
test('6a5 session rejects the other database user even before binding',async()=>{
  const w=prepare(sample())
  w.replies.WhoAmI.UserId=pair('B').user
  await assert.rejects(liveReads(w).firstLook(),{code:'BINDING_MISMATCH'})
})
test('6a5 only a pending documented make can recover a role after a second matching inventory',async()=>{
  const {recoverRole}=await import('./limits-tries.mjs')
  const w=sample(),role=permissionTable().roles.own,t={kind:'role',name:role.name,data:role.rights}
  const key='routes:'+fingerprint(['make role',t]),found={name:t.name,id:id(62)}
  let reads=0
  w.inventoryNow=()=>{reads++;return {role:[found]}}
  for(const record of [{route:'clicking',pending:true},{route:'documented',pending:false}]){
    w.store.put(key,record)
    await assert.rejects(recoverRole(w,[found],role),{code:'EXISTS'})
  }
  await approve(w)
  const receipt={route:'documented',pending:true,sent:true,written:1000}
  const origin={roleid:found.id,name:t.name,createdon:new Date(2000).toISOString(),_createdby_value:pair('A').user}
  w.read=(name,args)=>{assert.equal(name,'roleOrigin');assert.equal(args.id,found.id);return origin}
  w.store.put(key,receipt)
  await assert.rejects(recoverRole(w,[],role),{code:'EXISTS'})
  await assert.rejects(recoverRole(w,[found,found],role),{code:'EXISTS'})
  await assert.rejects(recoverRole(w,[{...found,id:id(63)}],role),{code:'EXISTS'})
  assert.equal(await recoverRole(w,[found],role),found.id)
  assert.equal(reads,3)
  assert.equal(w.store.get('ledger').at(-1).id,found.id)
  assert.equal(w.store.get(key).pending,false)
})

test('6a5 sign-in failure leaves the earlier maker and database record intact',async()=>{
  const {visit}=await import('./limits-live.mjs')
  const w=prepare(sample()),saved={A:{maker:'prior',data:'prior'}}
  w.store.put('signins',saved)
  const {keepProfile}=await import('./limits-guard-live.mjs')
  w.policy=readPolicy(w,'A')
  const page={goto:async()=>{}}
  const open=letter=>keepProfile(w,letter,{pages:()=>[page]},{hisClick(){},failed(){}})
  await assert.rejects(visit(w,new Map(),'signin','A',open,letter=>{
    assert.equal(letter,'A')
    throw Error('cancelled')
  }),/cancelled/)
  assert.deepEqual(w.store.get('signins'),saved)
})

test('6a6 documented role reads have independent fixtures and evidence',()=>{
  for(const name of ['roleOrigin','RetrieveRolePrivilegesRole']){
    assert.ok(rows[name]?.evidence.length)
    assert.ok(matchRequest(name,{...values,url},fixtures[name]))
  }
})
test('6a6 a make receipt distinguishes an unsent step and a refusal after dispatch',async()=>{
  const w=sample(),role=permissionTable().roles.own,t={kind:'role',name:role.name,data:role.rights}
  const key='routes:'+fingerprint(['make role',t])
  w.store.put('route',gateRecord('A','the documented interface'))
  for(const sent of [false,true]){
    await assert.rejects(byRoute(w,'make role',t,'documented',{documented:()=>{
      if(sent) w.store.put(key,{...w.store.get(key),sent})
      throw Object.assign(new Error(),{status:'STOPPED',code:sent?'ROUTE_NO_SWITCH':'ACCOUNT'})
    }}))
    assert.equal(w.store.get(key).pending,sent)
    if(sent) assert.ok(w.store.get(key).refused)
  }
})

test('6a6 no unrelated host or change during either database sign-in',()=>{
  const w=prepare(sample())
  for(const first of [true,false]){
    const p=readPolicy(w,'A',{first,mode:first?'observe':'act'})
    for(const [method,address] of [['GET',maker+home],['POST',maker+home],['GET','https://other.invalid/'],['POST',url+'/roles']]){
      const req={method:()=>method,url:()=>address,postData:()=>method==='GET'?null:'{}',headers:()=>({}),
        resourceType:()=>'document',isNavigationRequest:()=>true,frame:()=>({page:()=>({})})}
      assert.throws(()=>p.check(req,'signin-data'),e=>e.code==='HOST'||e.code==='DEST_NOT_CONFIRMED',address)
    }
  }
})

test('6a6 a pending make needs a sent receipt, creator and compatible creation date',async()=>{
  const {recoverRole}=await import('./limits-tries.mjs')
  const w=sample(),role=permissionTable().roles.own,t={kind:'role',name:role.name,data:role.rights}
  await approve(w)
  const key='routes:'+fingerprint(['make role',t]),found={name:t.name,id:id(62)}
  w.inventoryNow=()=>({role:[found]})
  for(const [change,patch] of [[{sent:false},{}],[{refused:true},{}],[{},{_createdby_value:pair('B').user}],
    [{},{createdon:new Date(-2000).toISOString()}],[{},{roleid:id(63)}]]){
    w.store.put(key,{route:'documented',pending:true,sent:true,written:1000,...change})
    w.read=()=>({roleid:found.id,name:t.name,createdon:new Date(2000).toISOString(),_createdby_value:pair('A').user,...patch})
    await assert.rejects(recoverRole(w,[found],role),{code:'EXISTS'})
  }
  w.inventoryNow=()=>({role:[]})
  assert.equal(await recoverRole(w,[],role),undefined)
})

test('6a6 the origin read checks the exact declared role, creator and timestamp',async()=>{
  const w=prepare(sample()),io=liveReads(w),role=permissionTable().roles.own
  const target={kind:'role',name:role.name,data:role.rights}
  const key='routes:'+fingerprint(['make role',target])
  await io.firstLook()
  const read=()=>io.read('roleOrigin',{id:id(21),roleName:role.name})
  await assert.rejects(read(),{code:'READ_NOT_DUE'})
  w.store.put(key,{route:'documented',pending:true,sent:true,written:1000})
  const record={roleid:id(21),name:role.name,createdon:new Date(2000).toISOString(),_createdby_value:pair('A').user}
  w.replies.roleOrigin=record
  assert.deepEqual(await read(),record)
  for(const patch of [{createdon:'2027'},{roleid:id(22)},{_createdby_value:null}]){
    w.replies.roleOrigin={...record,...patch}
    await assert.rejects(read(),{code:'FORM'})
  }
})

test('6a6 every environment id and name must match, including after a nested property',async()=>{
  const w=prepare(sample()),full=w.store.get('hosts'),page={}
  await approve(w)
  full.hisClick=[{method:'PUT',host:'maker',path:'/connect'}]
  full.hosts.find(x=>x.kind==='maker').changes=true
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(full)})
  const p=readPolicy(w,'A',{first:false,mode:'act'})
  function submit(environmentReference){
    p.endConnection()
    p.connection(page)
    return p.check({method:()=>'PUT',url:()=>maker+'/connect',headers:()=>({}),
      frame:()=>({page:()=>page}),postData:()=>JSON.stringify({environmentReference})},'connection')
  }
  for(const field of [{name:'unrelated'},{id:''},{id:id(2)},{name:null}])
    assert.throws(()=>submit({details:{},...field}),{code:'ENVIRONMENT'})
  const short=id(1).replaceAll('-','')
  assert.ok(submit({details:{},id:id(1),name:id(1)}))
  assert.ok(submit({name:short.slice(0,30)+'.'+short.slice(30)}))
})

test('6a7 lost role recovery bounds the measured clock difference and checks the answer',async()=>{
  const {recoverRole}=await import('./limits-tries.mjs')
  for(const [skewMs,answered,age,allowed] of [
    [{low:2000,high:3000},500,-1699,false],[{low:2000,high:3000},500,-1700,true],
    [{low:-120000,high:0},500,1300,true],[{low:-120000,high:1},500,-5000,false],
    [{low:119000,high:120000},500,-118700,true],[{low:119000,high:120001},500,-120001,false],
    [{low:-120001,high:-119001},500,-1000,false],[{low:0,high:NaN},500,-1000,false],
    [3000,500,-999,false],[{low:2000,high:3000},500,-1000,false],[3000,503,-1000,false],[-3000,500,5000,false],[-3000,503,5001,false],
    [3000,503,-1700,true],[-3000,500,4300,true],
    [120000,undefined,-118000,false],[-120000,undefined,122000,false],
    [120000,undefined,-118700,true],[-120000,undefined,121300,true],
    [120001,undefined,-120001,false],[-120001,undefined,-1000,false],
    [0,204,-1000,true],[0,299,2000,false],[0,299,1300,true],[0,300,-1000,false],[0,199,-1000,false],
    [0,499,-1000,false],[NaN,undefined,-1000,false]]){
    const w=sample(),role=permissionTable().roles.own,t={kind:'role',name:role.name,data:role.rights}
    await approve(w)
    w.clock={skewMs}
    const found={name:t.name,id:id(62)}
    w.inventoryNow=()=>({role:[found]})
    w.store.put('routes:'+fingerprint(['make role',t]),{route:'documented',pending:true,sent:true,
      written:200700,...(answered===undefined?{}:{answered})})
    w.read=()=>({roleid:found.id,name:t.name,createdon:new Date(200000-age).toISOString(),_createdby_value:pair('A').user})
    const result=recoverRole(w,[found],role)
    if(allowed) assert.equal(await result,found.id)
    else await assert.rejects(result,{code:'EXISTS'})
  }
})

test('6a10 no account reads or sign-in records for a missing, partial or unknown letter',async()=>{
  const {visit,liveReads}=await import('./limits-live.mjs')
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  const asks=[]
  w.ask=(...a)=>asks.push(a)
  for(const letter of [undefined,'','AB','D']) {
    await assert.rejects(io.read('direct',{letter}),{code:'ACCOUNT'})
    await assert.rejects(visit(w,new Map(),'signin',letter,()=>assert.fail('opened')),{code:'ACCOUNT'})
  }
  assert.deepEqual(asks,[])
})

for(const [op,arg] of [['send','check'],['kit','make']]) for(const fails of [false,true])
test('6a10 standalone '+op+' closes after final read, fails='+fails,async()=>{
  const {runInNewContext}=await import('node:vm')
  const {readFileSync}=await import('node:fs')
  const text=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=text.slice(text.indexOf('async function command(argv)'),text.indexOf('if(import.meta.main)'))
    .replaceAll('await import(','await fixture(')
  const events=[],failure=Error('inventory failed')
  const run=async()=>{
    await new Promise(resolve=>setImmediate(resolve))
    events.push('last read')
    if(fails) throw failure
    return 'done'
  }
  let handle
  const noop=()=>{}
  const io={signinOption:noop,profileIO:noop,paths:{},session:()=>({user:1,organisation:2})}
  const command=runInNewContext('('+body+')',{
    after,visits:[],personalSteps:[],need:assert.ok,matches:assert.ok,
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:()=>io,
    current:()=>({accounts:{A:{user:1}},destination:{organisation:2}}),
    profileAt:(_,a)=>a==='A'?handle:undefined,
    fixture:()=>({openProfile(){events.push('open');return handle={close(){events.push('close')}}},
      run,kit:()=>({run}),diskKit:noop}),
    profileFolder:noop,openWork:noop,checkMaker:noop,localRemoval:()=>({}),
    sendServices:noop,requireSend:noop,log:noop,results:null,discover:noop
  })
  const pending=command([op,arg])
  if(fails) await assert.rejects(pending,e=>e===failure)
  else assert.equal(await pending,'done')
  assert.deepEqual(events,['open','last read','close'])
})

async function runWithProfiles(args,visit,closeError,mismatch){
  const {runInNewContext}=await import('node:vm')
  const {Refusal,need}=await import('./limits-lib.mjs')
  const {outcome}=await import('./limits-privacy.mjs')
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=(src.slice(src.indexOf('const personalSteps='),src.indexOf('export async function visit'))+
    src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records')))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const events=[],closed=[],noop=()=>{},log=line=>events.push(line)
  const process={argv:['node','test',...args]}
  const pins={accounts:{},destination:{organisation:1,tenant:2}}
  for(const a of 'ABC') pins.accounts[a]={user:a,directory:a}
  const io={signinOption:noop,profileIO:noop,log,session:a=>({...pins.accounts[a],...pins.destination,...(a===mismatch?{user:'wrong'}:{})})}
  await runInNewContext('(async()=>{'+body+'})()',{
    after,process,need,Refusal,outcome,log,matches:(ok,a)=>need(ok,'BINDING_MISMATCH',a),equal:(await import('node:util')).isDeepStrictEqual,
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:(_,profiles)=>{io.profiles=profiles;return io},
    current:()=>pins,profileAt:(_,a)=>io.profiles.get(a),driverIO:()=>io,visit,
    fixture:()=>({openProfile:(_,a)=>({async close(){
      closed.push(a)
      if(a==='B'&&closeError) throw closeError
    }}),round:async()=>{events.push('round');return {status:'FAILED',line:outcome('FAILED','SENT_UNCONFIRMED','A',0),code:'SENT_UNCONFIRMED',results:[]}}}),
    profileFolder:noop,openWork:noop,checkMaker:noop,localRemoval:()=>({}),
    sendServices:noop,requireSend:noop,waitForOwner:noop
  })
  return {events,closed,exit:process.exitCode}
}

test('6a12 a close failure cannot replace a failed round with a stop',async()=>{
  const {closed,exit,events}=await runWithProfiles(['round'],undefined,Error('private closing details'))
  assert.deepEqual(closed,['A','B','C'])
  assert.equal(exit,1)
  assert.deepEqual(events,['round','FAILED SENT_UNCONFIRMED A 0 results/','FAILED INTERNAL B 0 results/'])
})

test('6a12 personal completions and refusals keep the account, including an explicit failure elsewhere',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  for(const op of ['signin','signin-data','observe']){
    const args=[op,'C']
    assert.deepEqual((await runWithProfiles(args,()=>{})).events,['DONE OK C 0 results/'])
    for(const letter of [undefined,'B']){
      const stop=()=>{throw Object.assign(new Refusal('ACCOUNT'),{letter})}
      assert.deepEqual((await runWithProfiles(args,stop)).events,['STOPPED ACCOUNT '+(letter??'C')+' 0 results/'])
    }
  }
})
test('6a13 a refusal survives a separate private close error',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const refuse=async(io,profiles,op,letter,open)=>{
    await open('B')
    throw Object.assign(new Refusal('SIGNIN_NEEDED'),{letter:'A'})
  }
  const {events,closed,exit}=await runWithProfiles(['observe','C'],refuse,Error('private details'))
  assert.deepEqual(closed,['B'])
  assert.equal(exit,1)
  assert.deepEqual(events,['FAILED INTERNAL B 0 results/','STOPPED SIGNIN_NEEDED A 0 results/'])
})

test('6a13 round recheck names the account that changed',async()=>{
  for(const a of ['B','C']){
    const {events,exit}=await runWithProfiles(['round'],undefined,undefined,a)
    assert.equal(exit,1)
    assert.deepEqual(events,['STOPPED BINDING_MISMATCH '+a+' 0 results/'])
  }
})

test('6a15 local refusal survives a broken final listing',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=prepare(sample())
  w.store.put('madeHere',['B'])
  let tried=false
  w.profilesLocal={
    list(){if(tried) throw Error('disk');return ['B']},
    remove(){tried=true;throw new Refusal('NOT_MADE_HERE','B')}
  }
  await assert.rejects(abandonLocal(w),e=>{
    assert.equal(e.code,'NOT_MADE_HERE')
    assert.equal(e.letter,'B')
    assert.equal(e.later?.[0].code,'INTERNAL')
    return true
  })
  assert.ok(w.store.get('owed'))
})

test('6a15 the initial round check comes before the profile close error',async()=>{
  const {events}=await runWithProfiles(['round'],undefined,Error('private'),'B')
  assert.deepEqual(events,['STOPPED BINDING_MISMATCH B 0 results/','FAILED INTERNAL B 0 results/'])
})

test('6a15 a failed shape note leaves the read refusal intact',()=>{
  const w=prepare(limited()),policy=readPolicy(w,'A')
  policy.resume()
  const put=w.store.put.bind(w.store)
  w.store.put=(key,v)=>{if(key.startsWith('shapes:'))throw Error('disk');put(key,v)}
  assert.throws(()=>policy.check({method:()=>'GET',url:()=>url,postData:()=>null},false),e=>{
    assert.equal(e.code,'DEST_NOT_CONFIRMED')
    assert.equal(e.later?.[0].code,'INTERNAL')
    return true
  })
})
