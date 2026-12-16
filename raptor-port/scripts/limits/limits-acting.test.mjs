import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {world,id,pair,app,approve,tables,fileHash,mail} from './fixtures.mjs'
import {current,fingerprint,need,pagePin,Refusal} from './limits-lib.mjs'
import {prepare,answers} from './limits-live-standin.mjs'
import {checkFlow,captureStart,firstRun,installFlow} from './limits-flows.mjs'
import {removalReady,removalOrder,verifyBatch} from './limits-acting.mjs'
import {removeMade} from './limits-guard.mjs'
const base='D:/raptor-work/398-db-limits/harness-src/'
const read=n=>readFileSync(n.startsWith('@')?base+n.slice(1):new URL('./'+n,import.meta.url),'utf8')
const clone=structuredClone
async function refused(fn,code,harm) {
  let got='allowed'
  try {await fn()} catch(e){got=e.code??e.name}
  assert.equal(got,code,harm)
}
const setup=async (path='publish')=>{
  const w=prepare(world())
  await approve(w)
  w.liveReads=true
  w.store.put('route',gateRecord('A','the documented interface'))
  w.store.put('procedure:app',manual())
  w.store.put('procedure:sharing',manual())
  w.approve=()=>true
  w.after=op=>{
    if(op==='init'&&path==='setup'){w.plant({appId:app.id});w.inventory.push({...app})}
    if(op==='push') w.inventory.at(-1).version+='a'
  }
  for(const op of ['init','bring-in']) assert.equal((await w.command(op)).code,'OK')
  return w
}
const manual=()=>({by:'Opus',date:'2026-12-15',who:'owner',captureUnreadable:{by:'Opus',date:'2026-12-15'},steps:['Select the test entry and remove it.']})
async function give(w) {
  const put=w.store.put.bind(w.store)
  let hash
  w.store.put=(key,v)=>{
    if(key.startsWith('pending:')) hash=key.slice(8)
    put(key,v)
  }
  try {assert.equal((await w.command('approve-generated')).code,'NOT_APPROVED')}
  finally {w.store.put=put}
  assert.ok(hash)
  put('given:'+hash,{digest:hash,by:'Opus',date:'2026-12-15'})
  return w.command('approve-generated')
}
test('S16 verified absence alone justifies an inert version',async()=>{
  const w=await setup()
  assert.equal((await give(w)).code,'OK','the skeleton with proved absence was refused')
})
test('S18 missing dependency must stop before the tool',async()=>{
  const w=await setup('setup')
  delete w.proof
  await w.command('add-table',tables[0])
  assert.equal(w.sends.length,1,'the tool was reached with verification missing')
})
test('S19 no account pins, no approval',async()=>{
  const w=await setup('setup')
  for(const t of tables) await w.command('add-table',t)
  await w.command('add-identity-query')
  assert.equal((await w.command('approve-generated')).code,'INCOMPLETE','the version without pins was approved')
})
test('S20 second success condition never applies at setup',async()=>{
  const w=await setup('setup')
  w.before=()=>({status:1,requiresApp:true})
  await w.command('add-table',tables[0])
  w.before=undefined
  assert.equal((await give(w)).code,'OK')
  w.after=()=>{}
  assert.equal((await w.command('push','--first')).code,'PUBLISH_OUTSTANDING','unchanged version accepted as updated')
})
test('S21 the old table-first order on a verified absence',async()=>{
  const w=await setup()
  assert.equal((await w.command('add-table',tables[0])).code,'PUBLISH_PATH','the first table went out under an unknown app id')
})
test('D22 do not create an app without removal',async()=>{
  const w=prepare(world())
  await approve(w)
  w.liveReads=true
  assert.equal((await w.command('init')).code,'REMOVAL_NOT_READY','setup ran with no removal')
})
const conn=(account,n,connector='Microsoft Dataverse')=>({kind:'connection',name:connector,account,id:id(n),
  profile:account,approvedBy:'owner',approvedAt:'2026-12-15',operation:'approved'})
const set=()=>[conn('A',81),conn('A',82,'Microsoft Teams'),conn('B',83),conn('C',84)]
const flow={kind:'flow',name:'Talon C3',id:id(80),try:'C3',callable:true,operation:'make flow'}
const body={properties:{definition:{actions:{save:{inputs:{host:{connectionName:'caller'}}}}},connectionReferences:{}}}
const bad=clone(body)
bad.properties.definition.actions.save.inputs.host.connectionName='admin'
test('F11 compare inside the saved text',async()=>{
  await refused(()=>definition({clientdata:JSON.stringify(bad)},body),'DEFINITION','approved substituted action inside the text')
})
test('F12 add-flow refuses an unbound action list',async()=>{
  await refused(()=>flowEntry(flow,{try:'C3',kind:'data',actions:[{table:tables[0],operation:'change'}]}),'TARGET','used a callable without its actions')
})
test('F13 another flow still running',async()=>{
  await refused(()=>quiet([{...flow,on:true}],false),'FLOW_ON','first event delivered with another flow on')
})
test('F14 the admin cannot supply both callers',async()=>{
  await refused(()=>connections(set().slice(0,2),set()),'CALLER_AUTHORITY','B saved under the admin')
})
test('D17 real files and a second route',()=>{
  const source=read('limits-guard-live.mjs')
  assert.deepEqual(structure('limits-guard-live.mjs',source+'\ncontext.route("**",fn)',null),[source.split('\n').length+1],'a second browser route was accepted')
})
test('D18 a delete with no approved operation is still owed',async()=>{
  const w=await setup()
  const role={kind:'role',name:'Talon own',id:id(42),operation:'make role'}
  w.store.put('ledger',[role])
  w.store.put('route',undefined)
  const inventory={role:[role],table:[],publisher:[],solution:[],app:w.inventory,flow:[],connection:[],sharing:[],plugin:[]}
  w.inventoryNow=()=>inventory
  w.remove=()=>{inventory.role=[]}
  await refused(()=>removeMade(w),'REMOVAL_NOT_READY','marked the role removed unseen')
})
test('D23 a missing practice row cannot be pressed',async()=>{
  await refused(()=>requirePractice([],{try:'G1',rows:[{action:'delete',table:tables[1],id:id(31)}]}),'NO_PRACTICE_ROW','pressed delete on an invented row')
})
test('D25 a script cannot approve the next capture',async()=>{
  const w=world()
  w.approve=()=>true
  await refused(()=>awaitBatch(w,{name:'fixtures',records:[{method:'POST'}]}),'AWAIT_READ','the script approved its own capture')
})
test('B7 the identity query names someone else',async()=>{
  const w=world()
  await approve(w)
  const ctx={app:{appId:app.id,environmentId:id(1)},user:{tenantId:id(2),objectId:id(3)}}
  await refused(()=>matchPage({context:async()=>ctx,identity:async()=>({UserId:id(11),OrganizationId:id(7)})},
    {A:pagePin(current(w),'A',app.id)}),'PAIRING','the page enabled after a mismatched user')
})
test('R7 a team gives more than the summary reports',async()=>{
  const grants=answers.RetrieveUserPrivilegeByPrivilegeId.RolePrivileges
  assert.equal(depth({RolePrivileges:grants},id(26)),'Global','the summary hid organisation-wide rights')
})
test('T7 the table file has no fourth table',async()=>{
  const extra={MetadataId:id(91),LogicalName:'talon_extra'}
  await refused(()=>checkTablesMade([], [extra]),'TABLE_MISMATCH','accepted a fourth practice table')
})
test('K28 take the second inventory from the guarded source',async()=>{
  const old={role:[]}
  const live=async()=>({role:[{id:id(45),name:'Other'}]})
  await refused(async()=>need(fingerprint(old)===fingerprint(await freshInventory(old,live)),'INVENTORY_MOVED'),'INVENTORY_MOVED','the program started using a cached inventory')
})
import {effectiveDepth as depth} from './limits-live.mjs'
import {awaitBatch,checkTablesMade,requirePractice,freshInventory} from './limits-acting.mjs'
import {connections,definition,quiet,flowEntry} from './limits-flows.mjs'
import {structure} from './limits-guard.mjs'
const matchPage=async(...args)=>(await import(pathToFileURL(base+'live.mjs'))).matchPage(...args)

import {gateRecord} from './limits-live-standin.mjs'
import {simulate} from './limits-standin.mjs'
import {rehearsal} from './limits-rehearsal.mjs'
async function sampleClock(offset,fraction){
  const {sample,fixtures,values}=await import('./limits-live-standin.mjs')
  const {addressKey,readPolicy}=await import('./limits-guard-live.mjs')
  const w=prepare(sample()),policy=readPolicy(w,'A')
  const pc=Date.parse('2026-12-15T09:00:00Z')+fraction
  w.now=()=>pc
  w.store.put('lookAddress',addressKey(w))
  const page={url:()=>values.url,async evaluate(){
    const request={method:()=>'GET',url:()=>fixtures.WhoAmI.url,headers:()=>({}),postData:()=>null}
    const date=new Date(pc+offset).toUTCString()
    await policy.reply(policy.check(request,false),{status:()=>200,headers:()=>({date})})
    return w.replies.WhoAmI
  }}
  policy.dataSignin(page,values.url)
  await policy.database(page,fixtures.WhoAmI,'WhoAmI')
  return policy.skew()
}
for(const path of ['setup','publish']) for(const fallback of [true,false])
test('S21 D25 rehearsal '+path+(fallback?' fallback':' ordinary'),async()=>{
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs','timing.mjs'].map(name=>[name,read('@'+name)]))
  const offset=path==='setup'?-60000:60000
  const fraction=fallback?900:0
  const skewMs=await sampleClock(offset,fraction)
  assert.deepEqual(skewMs,{low:offset-fraction,high:offset+1000-fraction})
  const result=await simulate({source,scripts,makePage,interruptRemoval:true,offset,skewMs,
    join:rehearsal(path,gateRecord('A','the documented interface'),manual(),fallback)})
  const measured=id=>result.results.find(x=>x.id===id)
  assert.equal(measured('C2').observations[fallback?'substitution':'wins'],fallback?'confirmed':8)
  assert.equal(measured('C1').route,fallback?'code app':'conditional update')
  assert.equal(measured('K1').before,fallback?'not possible':'works as today')
  assert.equal(measured('K1').observations.doubles,fallback?30:0)
  const timing=measured('M1').observations
  assert.equal(timing.delays.length,151)
  assert.ok(timing.delays.every(n=>Number.isFinite(n)&&n>0))
  assert.equal(timing.deliveryTime,1)
  assert.equal(timing.deliverySpread,0)
  assert.equal(timing.arrivals.length,151)
  const start=timing.collected-timing.creationTime-timing.collectionTime
  // This rehearsal supplies exact creation timestamps, so they bound
  // the common offset at both ends, alongside the original message bounds.
  const lower=Math.max(skewMs.low,...timing.timestamps.map(t=>t.arrival-timing.collected),
    ...timing.timestamps.map(t=>Date.parse(t.createdon)-t.replyAt))
  const upper=Math.min(skewMs.high,...timing.timestamps.map(t=>t.arrival-t.sentAt),
    ...timing.timestamps.map(t=>Date.parse(t.createdon)-t.sentAt))
  assert.ok(upper>=offset&&upper<skewMs.high)
  if(fallback) assert.ok(lower>skewMs.low)
  for(const [i,bounds] of timing.arrivals.entries()){
    const {arrival,createdon}=timing.timestamps[i]
    const actual=arrival-offset-start
    assert.ok(actual>0&&actual<=timing.replyTimes[i])
    assert.equal(arrival-Date.parse(createdon),1)
    assert.ok(timing.timestamps[i].sentAt<=arrival-offset)
    assert.deepEqual(bounds,{low:arrival-start-upper,high:arrival-start-lower})
  }
  assert.deepEqual(timing.delayClocks,Array(151).fill('Microsoft'))
  assert.equal(result.report.find(x=>x.id==='M1').burst,'not tested')
  assert.equal(measured('E1').verdict,'not tested')
  assert.equal(measured('E1').observations.directory,'not tested')
  assert.equal(result.code,'OK')
  assert.equal(result.milestone.length,10)
  assert.equal(result.results.length,13)
  assert.ok(result.removed&&result.resumed&&!result.anyOn)
})

test('D17 the actual guard, driver and harness reject each planted action',()=>{
  for(const file of ['limits-live.mjs','limits-guard.mjs','limits-guard-live.mjs','limits-tries.mjs',
    '@driver.mjs','@live.mjs','@data.mjs','@page.mjs','@tries.mjs','@timing.mjs']){
    const source=read(file)
    const name=file.replace('@','')
    assert.deepEqual(structure(name,source),[],name)
    for(const line of ['page.click("save")','page.evaluate(()=>fetch(url))','page.route("**",fn)',
        'document.cookie','browser.cookies()','context.storageState()','sessionStorage.getItem("session")',
        ...(name==='limits-guard.mjs'?[]:['import {chromium} from "playwright"']),
        ...(name==='data.mjs'?[]:['OtherService.create({})'])])
      assert.deepEqual(structure(name,source+'\n'+line,null),[source.split('\n').length+1],name+' '+line)
  }
})
test('S18 the binding is checked again after the tool account check',async()=>{
  const w=await setup('setup')
  const original=w.run
  w.run=async function(...args){
    const r=await original.apply(this,args)
    if(args[1][0]==='auth') w.privateValues.LT_C_MAIL=mail('changed')
    return r
  }
  const result=await w.command('add-table',tables[0])
  assert.equal(result.status,'STOPPED')
  assert.equal(w.sends.length,1)
})

test('S16 S18 self-approval, reused approval and missing inventory',async()=>{
  const w=await setup()
  assert.equal((await give(w)).code,'OK')
  assert.equal((await w.command('approve-generated')).code,'NOT_APPROVED')
  const path=w.store.get('publishPath')
  delete path.after
  w.store.put('publishPath',path)
  assert.equal((await w.command('approve-generated')).code,'INERT_NOT_JUSTIFIED')
})
test('S18 a stand-in dependency is rejected before tool discovery',async()=>{
  const w=await setup()
  w.reset()
  w.proof.standIn=true
  assert.equal((await w.command('add-table',tables[0])).code,'IO_INCOMPLETE')
  assert.deepEqual(w.events,[])
})
test('S19 S20 verify the version with pins, not the inert app',async()=>{
  const w=await setup()
  assert.equal((await w.command('add-pins')).code,'PUBLISH_PATH')
  assert.equal((await give(w)).code,'OK')
  assert.equal((await w.command('push','--first')).code,'OK')
  assert.equal((await w.command('share','B')).code,'INERT')
  for(const name of tables) assert.equal((await w.command('add-table',name)).code,'OK')
  for(const op of ['add-identity-query','add-pins']) assert.equal((await w.command(op)).code,'OK')
  const paths=w.store.get('state')
  w.store.put('state',{...paths,pins:{...paths.pins,app:id(85)}})
  assert.equal((await w.command('approve-generated')).code,'PAIRING')
  w.store.put('state',paths)
  assert.equal((await give(w)).code,'OK')
  assert.equal((await w.command('push')).code,'OK')
  assert.equal((await w.command('share','B')).code,'NOT_VERIFIED')
  w.proof=()=>({...pair('A'),commit:'previous'})
  assert.equal((await w.command('verify')).code,'VERIFY_FAILED')
  assert.equal((await w.command('share','B')).code,'NOT_VERIFIED')
  const args=w.sends.map(x=>x.args).filter(x=>x[1]==='add')
  assert.deepEqual(args,[...tables.map(t=>['app','add','data-source','--connector','dataverse','--table',t]),
    ['app','add','dataverse-api','--api-name','WhoAmI']])
})
test('S20 setup cannot create a second app',async()=>{
  const w=await setup('setup')
  w.before=()=>({status:1,requiresApp:true})
  assert.equal((await w.command('add-table',tables[0])).code,'APP_REQUIRED')
  w.before=undefined
  assert.equal((await give(w)).code,'OK')
  w.after=()=>{w.inventory.at(-1).version++;w.inventory.push({...app,id:id(91)})}
  assert.equal((await w.command('push','--first')).code,'APP_DELTA')
  assert.equal((await w.command('reconcile')).code,'APP_DELTA')
})
test('S19 refit changes only the reviewed adapter before approval',async()=>{
  const w=prepare(world())
  await approve(w)
  w.liveReads=true
  w.store.put('procedure:app',manual())
  w.source['data.mjs']='export const shape=1'
  w.review.digest=fileHash(w.source)
  for(const op of ['init','bring-in']) assert.equal((await w.command(op)).code,'OK')
  w.source['data.mjs']='export const shape=2'
  w.review.digest=fileHash(w.source)
  assert.equal((await w.command('refit')).code,'OK')
  assert.equal(w.files['data.mjs'],w.source['data.mjs'])
  w.source['index.html']='another change'
  w.review.digest=fileHash(w.source)
  assert.equal((await w.command('refit')).code,'SOURCE_CHANGED')
  assert.equal((await give(w)).code,'OK')
  assert.equal((await w.command('refit')).code,'NOT_APPROVED')
})
const inventory=w=>({app:w.inventory,table:[],role:[],flow:[],connection:[],publisher:[],solution:[],plugin:[],sharing:[]})
for(const code of ['ROUTE_NO_SWITCH','SENT_UNCONFIRMED']) test('408 removal preserves '+code,async()=>{
  const w=await setup()
  const role={kind:'role',name:'Talon own',id:id(62),operation:'make role'}
  w.store.put('ledger',[role])
  w.inventoryNow=()=>({...inventory(w),role:[role]})
  const status=code==='ROUTE_NO_SWITCH'?'STOPPED':'FAILED'
  w.remove=()=>{throw Object.assign(new Refusal(code),{status})}
  await assert.rejects(removeMade(w),{code,status})
  assert.equal(w.store.get('removal').status,'started')
})
test('408 a contradictory record is named even if caught by the sender',async()=>{
  const fresh=prepare(world())
  await approve(fresh)
  fresh.liveReads=true
  fresh.store.put('route',gateRecord('A','clicking'))
  assert.equal((await fresh.command('init')).code,'ROUTE_CLOSED')
  assert.match(fresh.logs.at(-1),/contradict/)
})
test('D18 interrupted profile cleanup and a Windows entry still present',async()=>{
  const w=await setup()
  const local=[{kind:'windows',name:'A',id:pair('A').directory,operation:'signin'},
    ...['A','B','C'].map(name=>({kind:'profile',name,id:'D:/raptor-work/398-db-limits/example/'+name,operation:'open'}))]
  w.store.put('local',local)
  w.store.put('ledger',local)
  w.localList=kind=>local.filter(x=>x.kind===kind)
  w.inventoryNow=()=>inventory(w)
  w.remove=()=>{}
  await assert.rejects(removeMade(w),{code:'REMOVAL_INTERRUPTED'})
  assert.ok(w.store.get('ledger').every(x=>!x.removed))
  local.shift()
  await assert.rejects(removeMade(w),{code:'REMOVAL_INTERRUPTED'})
  const removed=[]
  w.remove=(_,row)=>{
    assert.equal(local.shift().id,row.id)
    removed.push(row.name)
    if(row.name==='A') throw new Refusal('INTERRUPTED')
  }
  await assert.rejects(removeMade(w),{code:'REMOVAL_INTERRUPTED'})
  await removeMade(w)
  assert.deepEqual(removed,['A','B','C'])
  assert.ok(w.store.get('ledger').every(x=>x.removed))
  w.store.put('initial',undefined)
  await assert.rejects(removeMade(w),{code:'NO_BINDING'})
})
test('D22 all five, part finished, telling and removal verified by id',async()=>{
  const w=await setup()
  const record={...manual(),partial:removalOrder,toldHim:{date:'2026-12-15',message:'Five removals'},
    ...Object.fromEntries(removalOrder.map(k=>[k,'delete '+k.split(':')[0]]))}
  for(const field of [...removalOrder,'partial','toldHim','by']) {
    const b=clone(record)
    delete b[field]
    w.store.put('procedure:kit-batch',b)
    assert.throws(()=>removalReady(w,'kit-batch'),{code:'REMOVAL_NOT_READY'})
  }
  w.store.put('procedure:kit-batch',record)
  const ledger=removalOrder.map((key,i)=>({kind:key.split(':')[0],name:key.split(':')[1]??key,id:id(120+i),operation:'make tables'}))
  w.store.put('installation',{status:'done'})
  w.store.put('ledger',ledger)
  for(const k of ['role','flow','app','sharing']) assert.throws(()=>removalReady(w,k),{code:'REMOVAL_NOT_READY'})
  verifyBatch(w,ledger)
  assert.equal(removalReady(w,'role'),'delete role')
  assert.throws(()=>removalReady(w,'table',{...ledger[0],id:id(199)}),{code:'REMOVAL_NOT_READY'})
  const partial=[ledger[0],ledger[4]]
  w.store.put('installation',{status:'partial-confirmed',names:{publisher:'publisher',solution:'solution'}})
  w.store.put('ledger',partial)
  verifyBatch(w,partial,true)
  assert.throws(()=>removalReady(w,'app'),{code:'REMOVAL_NOT_READY'})
  const live=inventory(w)
  for(const row of partial) live[row.kind].push(row)
  w.inventoryNow=()=>live
  const removed=[]
  w.remove=(_,row)=>{removed.push(row.id);live[row.kind]=[]}
  await removeMade(w)
  assert.deepEqual(removed,partial.map(x=>x.id))
})
test('D22 manual removals need an owner and the reader',async()=>{
  const w=await setup()
  for(const k of ['connection','sharing','app']) for(const field of ['by','who','steps']){
    const value=manual()
    delete value[field]
    w.store.put('procedure:'+k,value)
    assert.throws(()=>removalReady(w,k),{code:'REMOVAL_NOT_READY'})
  }
})
function dataFlow(){
  const c=connections(set(),set())
  const sheet={owner:'A',kind:'data',try:'C3',solution:id(35),trigger:{operation:'code app',runAs:'caller'},
    actions:[{connector:'Microsoft Dataverse',operation:'change',connection:{B:id(83),C:id(84)},rights:'caller',table:tables[0]}],
    connections:c.slice(2),starters:['B','C'],state:'off'}
  const bindings={live:true,solution:id(35),accounts:{A:{},B:{},C:{}},connections:c}
  return {sheet,bindings}
}
test('F11 F13 first start with no off-state request and an unexpected on state',async()=>{
  const {sheet,bindings}=dataFlow()
  let on=false,reads=0
  const service={target:{name:'Talon C3',kind:'flow',id:id(77)},draft:false,documented:true,
    preflight:()=>{reads++},inventory:()=>({exists:true,on}),read:()=>({...sheet,state:on?'on':'off'}),
    bindings:()=>bindings,make:()=>{on=true},switchOff:()=>{on=false},on:()=>{on=true}}
  await assert.rejects(installFlow(service,sheet),{code:'FLOW_STATE'})
  assert.equal(on,false)
  await assert.rejects(captureStart(service,sheet,()=>null),{code:'NO_SHAPE'})
  service.firstProcedure=true
  assert.deepEqual(await captureStart(service,sheet,()=>on?{method:'POST'}:null),[{method:'POST'}])
  assert.equal(on,false)
  await assert.rejects(firstRun(service,sheet,{read:false}),{code:'AWAIT_READ'})
  const old=reads
  await firstRun(service,sheet,{read:true,start:()=>assert.equal(on,true),verify:()=>assert.equal(on,false)})
  assert.ok(reads>old)
})
test('F14 callers must keep their own connections throughout',()=>{
  const {sheet,bindings}=dataFlow()
  assert.equal(checkFlow(sheet,sheet,bindings),'OK')
  for(const account of ['B','C']) {
    const changed=clone(sheet)
    changed.actions[0].connection[account]=id(81)
    assert.equal(checkFlow(sheet,changed,bindings),'CALLER_AUTHORITY')
    assert.throws(()=>connections(set().filter(x=>x.account!==account),set()),{code:'CALLER_AUTHORITY'})
    assert.throws(()=>connections(set().map(x=>x.account===account?{...x,profile:'A'}:x),set()),{code:'APPROVAL'})
  }
})

import {sweep} from './limits-privacy.mjs'
test('P3 new files contain no private material or addresses',()=>{
  const names=['limits-acting.mjs','limits-rehearsal.mjs','limits-acting.test.mjs',
    '@live.mjs','@data.mjs','@live.test.mjs','@driver.mjs']
  assert.deepEqual(sweep(Object.fromEntries(names.map(f=>[f,read(f)])),{refuse:[id(991)]}),[])
})

import {readings} from './limits-rehearsal.mjs'
import {compareTables} from './limits-kit.mjs'
import {checkRoleState,permissionTable} from './limits-perms.mjs'
async function measured(){
  const w=world()
  await approve(w)
  const role={kind:'role',...permissionTable().roles.none,id:id(88)}
  w.live={table:tables.map((name,i)=>({kind:'table',name,id:id(200+i)}))}
  w.store.put('ledger',[role,...w.live.table,
    ...[0,1,1,2,2].map((i,n)=>({id:id(205+n),kind:'row',name:tables[i],fixture:true}))])
  await readings(w,{B:[role]})
  return w
}
test('R7 a failed, incomplete or intermediate depth is never a denial',async()=>{
  const w=await measured()
  const expected={actor:'B',role:'none',unit:id(9),base:['Open']}
  assert.equal(checkRoleState(await w.roleState('B'),expected),'OK')
  const grants=(...depths)=>({RolePrivileges:depths.map(Depth=>({Depth,PrivilegeId:id(100),BusinessUnitId:id(9)}))})
  for(const reply of [null,{},grants('Deep'),grants('Local'),{...grants(),'@odata.nextLink':'more'}]) {
    w.alter=(name,value,s)=>s?.privilege===id(100)?reply:value
    await assert.rejects(w.roleState('B'),{code:'RIGHTS_INCOMPLETE'})
  }
  for(const [reply,level] of [[grants('Basic'),'own'],[grants('Basic','Global'),'all']]){
    w.alter=(name,value,s)=>s?.privilege===id(100)?reply:value
    const state=await w.roleState('B')
    assert.equal(state.rights[tables[0]].C,level)
    assert.equal(checkRoleState(state,expected),'ROLE_STATE')
  }
  w.alter=(name,value)=>name==='RetrieveSharedPrincipalsAndAccess'?
    {PrincipalAccesses:[{Principal:{teamid:id(315)},AccessMask:'ReadAccess'}]}:value
  assert.equal(checkRoleState(await w.roleState('B'),expected),'ROLE_STATE')
})
test('T7 table differences from the guarded metadata rows',async()=>{
  const w=await measured()
  const baseline=await w.readTables()
  for(const [op,edit] of [
    ['EntityDefinitions',x=>{x.OwnershipType='UserOwned'}],
    ['lengths',x=>{x.value[0].MaxLength++}],
    ['RelationshipDefinitions',x=>{if(x.value[0]) x.value[0].CascadeConfiguration={Delete:'Cascade'}}],
    ['EntityDefinitions',x=>{x.Attributes.push({LogicalName:'talon_extra',IsCustomAttribute:true,AttributeType:'Integer'})}]
  ]){
    w.alter=(name,value)=>{
      const reply=clone(value)
      if(name===op) edit(reply)
      return reply
    }
    await assert.rejects(async()=>compareTables(baseline,await w.readTables()),{code:'TABLE_MISMATCH'})
  }
  w.alter=undefined
  w.live.table.push({name:'talon_extra',id:id(410)})
  w.store.put('installation',{status:'started',before:{table:[]}})
  await assert.rejects(w.readTables(),{code:'TABLE_MISMATCH'})
})

const windowsLine=(person=id(3),tenant=id(2))=>
  'Account: u:'+person+'.'+tenant+', user: '+mail('someone')+', authority: https://login.microsoftonline.com/'+tenant+'.'
const listing=(one=[],two=[])=>['Call ListAccounts to list WAM accounts from the current user profile.',
  'User accounts:',...one,'Accounts found: '+one.length+'.','Application accounts:',...two,
  'Accounts found: '+two.length+'.','Default account: '+('ab'.repeat(16))+', user: '+mail('someone')].join('\r\n')
const ids={PA_ADMIN_OBJECT_ID:id(3),PA_TENANT_ID:id(2)}
import {windowsRead,listed} from './limits-kit-files.mjs'
import {decodeFlow,checkConnection} from './limits-flows.mjs'
import {retryProof,verifyDeletion,practiceReply} from './limits-acting.mjs'
for(const arg of ['/CleanupAccounts','/leave','/join','/RefreshPrt','','/status /leave',undefined,['/status','/leave']])
  test('6a3 D18 refuse Windows argument '+String(arg),async()=>{
    let starts=0
    await refused(()=>windowsRead(Array.isArray(arg)?arg:arg===undefined?[]:[arg],()=>{starts++}),
      'ARGUMENTS','a forbidden Windows program started')
    assert.equal(starts,0)
  })
test('6a3 D18 only the two ids and matching authority count',()=>{
  assert.equal(listed(listing([windowsLine(id(5))],[windowsLine(id(3),id(8))]),ids),false,'email alone marked the account present')
  for(const text of [listing([windowsLine()]),listing([],[windowsLine()])]) assert.equal(listed(text,ids),true)
})
test('6a3 D18 inconsistent sections cannot clear the obligation',async()=>{
  const good=listing([windowsLine()])
  for(const text of [good.replace('found: 1','found: 0'),good.replace('u:','u:?'),good.replace('/'+id(2),'/'+id(9)),
    good.replace('Application accounts:',''),good.replace('authority:','field:'),good.replace('Default account:','Account:')])
    await refused(()=>listed(text,ids),'FORM','an incomplete Windows answer cleared the obligation')
})
test('6a3 F11 a saved action behind the string cannot change',async()=>{
  const {sheet}=dataFlow()
  await refused(()=>decodeFlow({clientdata:JSON.stringify(bad)},sheet),'FORM','the top-level reader approved an invented definition')
})
test('6a3 F14 only his approval in the right profile',async()=>{
  await refused(()=>checkConnection('B','Microsoft Dataverse',{name:'Microsoft Dataverse',account:'A'}),
    'CALLER_AUTHORITY','the admin connection replaced the caller')
})
test('6a3 D25 an empty generated reply cannot prove a successful save',async()=>{
  await refused(()=>practiceReply('create',{success:true},tables[1],{}),'FORM','the page claimed a save without a row')
})
const retryRow={table:tables[1],action:'delete',id:id(710)}
const retryTarget={try:'C4',letter:'B',retry:true,rows:[retryRow],digest:fingerprint([retryRow])}
const removedRow={kind:'row',try:'C4',creator:'B',removed:true,name:tables[1],id:id(710),operation:'create',
  deletion:{letter:'B',digest:retryTarget.digest}}
test('6a3 D23 C4 only a proven same-account retry may reach the page',async()=>{
  for(const ledger of [[],[{...removedRow,deletion:null}],[{...removedRow,creator:'C'}],[{...removedRow,fixture:true}]])
    await refused(()=>retryProof(ledger,retryTarget),'NO_PRACTICE_ROW','a never-made or unrelated row was sent')
  assert.equal(retryProof([removedRow],retryTarget),true)
  await refused(()=>retryProof([removedRow],{...retryTarget,rows:[{...retryRow,action:'change'}]}),
    'TARGET_GONE','a change would have revived a deleted row')
})
test('6a3 D14 C4 after-read rejects both a revival and another row',async()=>{
  for(const after of [[id(710)],[id(711)]])
    await refused(()=>verifyDeletion([],after,id(710)),'SENT_UNCONFIRMED','a new row went unreported')
})

test('6a3 D18 direct read in the current profile, result only',()=>{
  for(const word of ['/status','/ListAccounts']) {
    const result=windowsRead([word],(exe,args,options)=>{
      assert.match(exe,/System32[\\/]dsregcmd\.exe$/i)
      assert.deepEqual(args,[word])
      assert.equal(options.shell,false)
      assert.equal(options.env,undefined)
      return {status:0,stdout:listing(),stderr:''}
    },ids)
    assert.equal(result,word==='/status'?listing():false)
  }
  assert.throws(()=>windowsRead(['/ListAccounts'],()=>({status:1,stdout:listing()})),{code:'REMOVAL_INTERRUPTED'})
})

import {encodeFlow} from './limits-flows.mjs'
function savedFlow(message=false) {
  const {sheet,bindings}=dataFlow()
  if(message) {
    Object.assign(sheet,{kind:'message',try:'M1',starters:[],connections:bindings.connections.slice(0,2),
      trigger:{operation:'added',table:tables[2],connection:id(81),runAs:'connection',condition:'always'},
      actions:[{operation:'send',recipient:mail('practice'),connector:'Microsoft Teams',connection:id(82),rights:'connection'}]})
  } else for(const index of [1,2,2,2,2,2])
    sheet.actions.push({...sheet.actions[0],table:tables[index],operation:'create'})
  const row={workflowid:id(87),category:5,name:'Talon '+sheet.try,clientdata:encodeFlow(sheet),statecode:0}
  const facts={id:row.workflowid,solution:sheet.solution,owner:'A',starters:sheet.starters,
    connections:sheet.connections.map(({id,account,connector})=>({id,account,connector}))}
  return {sheet,row,facts}
}
test('6a3 F14 an embedded administrator in the actual saved caller reference is named',()=>{
  const {sheet,row,facts}=savedFlow()
  const data=JSON.parse(row.clientdata)
  const [db]=Object.values(data.properties.connectionReferences)
  Object.assign(db,{runtimeSource:'embedded',connection:{name:id(81)}})
  assert.throws(()=>decodeFlow({...row,clientdata:JSON.stringify(data)},sheet,facts),{code:'CALLER_AUTHORITY'})
})
test('6a3 F11 only a cloud flow of the declared name and category can pass',()=>{
  for(const message of [true,false]) {
    const {sheet,row,facts}=savedFlow(message)
    assert.deepEqual(decodeFlow(row,sheet,facts),sheet)
    for(const edit of [{category:0},{name:'Talon other'}])
      assert.throws(()=>decodeFlow({...row,...edit},sheet,facts),{code:'FORM'})
    const data=JSON.parse(row.clientdata)
    const {actions}=data.properties.definition
    if(message) actions.Notify.inputs.parameters['body/recipient']=mail('other')
    else delete actions.Save.actions.Save_3
    assert.throws(()=>decodeFlow({...row,clientdata:JSON.stringify(data)},sheet,facts),{code:'DEFINITION'})
  }
})
test('6a3 D11 cannot silently send a normal save instead of a declared failed step',async()=>{
  const {practiceCommand}=await import('./limits-acting.mjs')
  const row={table:tables[0],action:'create',data:{title:'test'}}
  const t={letter:'B',try:'C3',rows:[row],failAt:2}
  assert.throws(()=>practiceCommand('grouped save',t,{}),{code:'ROW'})
})
test('6a3 D23 retry is refused outside C4 or with a substituted declaration',()=>{
  for(const edit of [{letter:'C'},{try:'G1'},{digest:'other'},{rows:[{...retryRow,data:{}}]}])
    assert.throws(()=>retryProof([removedRow],{...retryTarget,...edit}),{code:'NO_PRACTICE_ROW'})
})

test('6a3 D14 a make outside the named solution must be refused before it leaves',async()=>{
  const {values}=await import('./limits-live-standin.mjs')
  const {shape,matchRequest}=await import('./limits-shapes.mjs')
  const wire=shape('make flow',values)
  delete wire.headers['mscrm.solutionuniquename']
  assert.throws(()=>matchRequest('make flow',values,wire),{code:'REQUEST'})
})

test('6a3 F11 F13 a plain scope cannot stand for the atomic changeset',()=>{
  const {sheet,row,facts}=savedFlow()
  const value=JSON.parse(row.clientdata)
  value.properties.definition.actions.Save.type='Scope'
  assert.throws(()=>decodeFlow({...row,clientdata:JSON.stringify(value)},sheet,facts),{code:'DEFINITION'})
})
test('6a3 F13 no off-state request is a limit only for the recognised answer',async()=>{
  const {readPolicy}=await import('./limits-guard-live.mjs')
  const w=await setup()
  const policy=readPolicy(Object.assign(w,{offStart:{firstProcedure:true,
    offResponse:r=>r?.error?.code==='FlowDisabled'}}),'B',{first:false,mode:'act'})
  policy.resume()
  const t={letter:'B',try:'C3',capture:true,on:false,rows:[{action:'start flow'}]}
  await assert.rejects(policy.captureOne(t,()=>undefined),{code:'NO_SHAPE'})
  const off=()=>({success:false,error:{code:'FlowDisabled'}})
  await assert.rejects(policy.captureOne({...t,on:true},off),{code:'NO_SHAPE'})
  assert.equal(await policy.captureOne(t,off),null)
})

async function joinedRefusal(code,install){
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs','timing.mjs'].map(name=>[name,read('@'+name)]))
  const join=rehearsal('setup',gateRecord('A','the documented interface'),manual())
  const bind=join.bind
  join.bind=async(w,...args)=>{await bind(w,...args);install(w)}
  await assert.rejects(simulate({source,scripts,makePage,join}),error=>{
    assert.equal(error.cause?.code,code)
    if(code==='SENT_UNCONFIRMED') assert.equal(error.cause.status,'FAILED')
    return true
  })
}
test('6a3 D25 missing approved row stops the live driver before its first fixture',async()=>{
  let count
  await joinedRefusal('NO_SHAPE',w=>{
    w.reviewedRow=()=>undefined
    const run=w.practiceRows
    w.practiceRows=(...args)=>{count=(count??0)+1;return run(...args)}
  })
  assert.equal(count,undefined)
})
test('6a3 D11 a different body at the player never reaches the generated service',async()=>{
  await joinedRefusal('REQUEST',w=>{
    const row=w.reviewedRow
    w.reviewedRow=(...args)=>({request:(...values)=>({...row(...args).request(...values),body:'{}'})})
  })
})
for(const revive of [true,false]) test('6a3 D14 live retry reads back '+(revive?'a revival':'an extra row'),async()=>{
  let reads=0
  await joinedRefusal('SENT_UNCONFIRMED',w=>{
    const read=w.practiceRows
    w.practiceRows=(a,table,id)=>{
      const data=read(a,table,id)
      const t=w.active('B')
      if(a==='A'&&t?.retry&&table===tables[1]&&++reads===2)
        data.push({...data[0],[table+'id']:revive?t.rows[0].id:pair('B').user})
      return data
    }
  })
  assert.equal(reads,2)
})

test('6a3 R3 a direct refusal is distinct from an empty answer and a broken read',async()=>{
  const w=await measured()
  const target={letter:'B',table:tables[1],id:id(206)}
  w.practiceRows=()=>[]
  assert.deepEqual(await w.read('practiceOne',target),[])
  w.alter=(name,r)=>name==='practiceOne'?{error:{code:'failed'}}:r
  await assert.rejects(w.read('practiceOne',target),{code:'FORM'})
  w.alter=(name,r)=>name==='practiceOne'?403:r
  assert.equal(await w.read('practiceOne',target),'privilege')
  w.alter=(name,r)=>name==='practiceRows'?403:r
  await assert.rejects(w.read('practiceRows',target),{code:'FORM'})
})

test('6a3 D7 the added driver calls belong only to the driver',async()=>{
  const {checkNonDriver}=await import('./limits-guard.mjs')
  for(const method of ['raceRelease','resumeRate','retryChange']){
    for(const receiver of ['page','context','other','io.page'])
      assert.deepEqual(checkNonDriver(receiver+'.'+method+'()'),[1])
    assert.deepEqual(checkNonDriver('io.'+method+'()'),[])
  }
})
test('6a3 D11 a mixed group must carry the destination and intent of every row',async()=>{
  const {practiceCommand}=await import('./limits-acting.mjs')
  const rows=[{table:tables[0],action:'change',id:id(355),data:{title:'saved'}},
    ...[1,2].map(i=>({table:tables[i],action:'create',data:{title:'new',parent:id(355)}}))]
  const command=practiceCommand('grouped save',{try:'C3',rows},{})
  assert.deepEqual(command.data.map(x=>[x.table,x.action,x.id]),rows.map(x=>[x.table,x.action,x.id]))
})

test('6a5 reviewed services match the adapter and every relative import has accepted text',()=>{
  const text=read('limits-generated.json')
  assert.doesNotMatch(text,/:\/\/|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}|[a-f\d]{30}\.?[a-f\d]{2}/i)
  const manifest=JSON.parse(text)
  const adapter=read('@data.mjs')
  const services=[]
  for(const [addition,files] of Object.entries(manifest)){
    const service=Object.keys(files).find(path=>path.startsWith('generated/services/'))
    const name=service.split('/').at(-1).slice(0,-3)
    services.push(service)
    assert.ok(adapter.includes("'./"+service+"':"+name+"Module"))
    assert.ok(adapter.includes(name+'Module?.'+name))
    assert.ok(files[service].includes('export class '+name+' {'))
    for(const method of tables.includes(addition)?['get','getAll','create','update','delete']:[addition==='WhoAmI'?'WhoAmI':'Run']){
      assert.ok(files[service].includes('public static async '+method+'('))
      assert.ok(adapter.includes('.'+method+'('))
    }
    for(const [,path] of files[service].matchAll(/from ['"]([^'"]+)['"]/g)){
      if(path==='@microsoft/power-apps/data') continue
      const file=new URL(path+'.ts','file:///'+service).pathname.slice(1)
      assert.ok(files[file]?.trim(),file)
    }
  }
  assert.deepEqual(services.sort(),[...adapter.matchAll(/'\.\/(generated\/services\/[^']+)'\s*:/g)].map(m=>m[1]).sort())
})

test('6a6 every non-test module has its browser actions checked',async()=>{
  const {readdirSync}=await import('node:fs')
  for(const name of readdirSync(new URL('.',import.meta.url)).filter(n=>n.endsWith('.mjs')&&!n.endsWith('.test.mjs'))){
    const text=read(name)
    assert.deepEqual(structure(name,text),[],name)
    if(!['limits-guard.mjs','limits-guard-live.mjs'].includes(name))
      assert.deepEqual(structure(name,text+'\ntab.request'),[text.split('\n').length+1],name)
  }
})
for(const key of ['request','keyboard','mouse','touchscreen','dispatchEvent','dblclick','$eval','$$eval',
  'evaluateHandle','waitForFunction','exposeFunction','addScriptTag','unrouteAll','type','check'])
  test('6a6 ordinary receivers cannot call '+key,()=>{
    assert.deepEqual(structure('limits-live.mjs','tab.'+key+'()'),[1])
  })
test('6a6 page arguments only go to the named helpers',()=>{
  for(const s of ['profiles[letter]','holder.profiles[letter]','profiles.A[key]','page[key]','other(p.maker)','other(p.player)','other(p.data)'])
    assert.deepEqual(structure('limits-live.mjs',s),[1],s)
})
test('6a6 generated texts reject literal addresses and identifiers and resolve approved pins',async()=>{
  const {generatedText}=await import('./limits-send.mjs')
  const w=world()
  await approve(w)
  const pins=current(w)
  for(const text of ['x://example.invalid',id(22),id(23).replaceAll('-',''),'{{unknown}}'])
    assert.throws(()=>generatedText(text,pins),{code:'GENERATED'})
  assert.equal(generatedText('{{url}} {{environment}} {{A.user}}',pins),
    [pins.destination.url,id(1),pair('A').user].join(' '))
})
test('6a6 the shared dependency follows the actual flow additions in order',async()=>{
  const {generatedFiles}=await import('./limits-send.mjs')
  for(const flows of [['C3'],['C1','C3'],['C3','C1']]){
    const files=generatedFiles(flows.at(-1),id(80),[...tables,'WhoAmI',...flows])
    const shared=files['.power/appschemas/dataSourcesInfo.ts']
    assert.deepEqual(shared.match(/talonc[13]/g),flows.map(x=>'talon'+x.toLowerCase()))
  }
})

test('6a7 M1 pairs each save with its message and permits measured skew only on the Microsoft clock',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const rows=[],messages=[]
  const now=Date.parse('2026-12-15T09:00:01Z')
  // Dispatch the first save in time for the recorded creation second.
  // The sixth keeps the old, impossible dispatch as a negative control.
  let pc=now-2000
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:1000,messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const i=rows.length
      row={...row,id:rows.length}
      rows.push(row)
      messages.unshift({recipient:'C',text:row.data.title,at:now+(i===1?1001:i===2?1:1000)})
      const createdon=i===1?new Date(now+1000).toISOString():i===2||i===3?undefined:i===4?'2026-12-15':'2026-12-15T09:00:00Z'
      const sentAt=pc
      pc=now
      return {status:'success',id:row.id,row,createdon,sentAt,replyAt:now}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.deepEqual(o.delayClocks.slice(0,5),['Microsoft','Microsoft','PC','PC','Microsoft'])
  assert.deepEqual(o.delays.slice(0,5),[{low:1000,high:2000},'unmeasured','unmeasured','unmeasured','unmeasured'])
  assert.equal(o.delays[5],'unmeasured')
  assert.ok(o.inconsistentSaves.includes(5))
  assert.equal(o.inconsistentSaves.includes(1),false)
  assert.equal(o.deliveryTime,'unmeasured')
})

for(const offset of [-60000,60000,NaN,undefined]) test('6a8 M1 converts dispatch and arrival, offset '+offset,async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const rows=[],messages=[],pc=100000
  let now=pc
  const {observations:o}=await scripts.M1({event:'event',now:()=>now,skewMs:offset,messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const at=pc+(offset||0)
      messages.push({recipient:'C',text:row.data.title,at:at+30})
      row={...row,id:rows.length}
      rows.push(row)
      return {status:'success',id:row.id,row,sentAt:pc,...(rows.length%2?{createdon:new Date(at).toISOString()}:{})}
    },
    fresh:()=>rows[0],deliver(){now+=30},reopen(){},scan:()=>rows,flowEvidence(){}})
  const measured=Number.isFinite(offset)
  assert.deepEqual(o.arrivals,Array(151).fill(measured?30:'unmeasured'))
  assert.deepEqual(o.delays,Array(151).fill(measured?30:'unmeasured'))
  assert.equal(o.deliveryTime,measured?30:'unmeasured')
  assert.equal(o.deliverySpread,measured?0:'unmeasured')
})

test('6a10 M1 intersects all messages once, retaining an inclusive constraint below the exclusive sample end',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const batch=async(last,whole=false)=>{
    const messages=[],rows=[]
    let pc=10000
    const {observations}=await scripts.M1({event:'event',now:()=>pc,skewMs:{low:0,high:1000},messages,
      create:(table,title)=>({table,data:{title}}),
      write(a,row){
        const sentAt=pc
        row={...row,id:rows.length}
        rows.push(row)
        pc+=1000
        const at=sentAt+(whole?1200:rows.length===151?1000+last:300)
        messages.push({recipient:'C',text:row.data.title,at})
        const createdon=whole?new Date(sentAt).toISOString().replace('.000Z','Z'):undefined
        return {status:'success',id:row.id,row,createdon,sentAt,replyAt:pc}
      },
      fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}})
    return observations
  }
  const possible=await batch(100)
  assert.deepEqual(possible.arrivals[0],{low:0,high:200})
  assert.deepEqual(possible.delays.at(-1),{low:800,high:1000})
  assert.deepEqual(possible.deliveryTime,{low:800,high:1000})
  assert.equal(possible.deliverySpread,800)
  const impossible=await batch(301)
  assert.match(impossible.clocks,/inconsistent/i)
  assert.deepEqual(impossible.delays,Array(151).fill('unmeasured'))
  assert.deepEqual(impossible.timestamps.at(-1),{sentAt:160000,arrival:161301})
  const coarse=await batch(0,true)
  // Collection puts the clock at least 200 ms ahead. Creation cannot
  // precede dispatch, excluding the first 200 ms of each stamped second.
  assert.deepEqual(coarse.delays[0],{low:200,high:1000})
  assert.deepEqual(coarse.deliveryTime,{low:200,high:1000})
  assert.deepEqual(coarse.deliverySpread,{low:0,high:800})
})

test('6a10 C2 refuses a third reply before looking up its opposite',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const row={table:'item',id:'chosen',owner:'B',data:{title:'chosen'}}
  const replies=[{},{},{id:'chosen',status:'success'}]
  const lookups=[]
  replies.at=index=>{lookups.push(index);return Array.prototype.at.call(replies,index)}
  await assert.rejects(scripts.C2({
    item:'item',chosen:parts=>parts[0]==='trial'?row.id:'next',create:()=>row,write:()=>({status:'success',row,id:row.id}),
    scan:()=>[row],fresh:()=>row,race:()=>replies
  }),{code:'ROW'})
  assert.deepEqual(lookups,[])
})

test('6a10 V1 refuses a negative position before reading the seed list',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const lookups=[]
  await assert.rejects(scripts.V1({
    seed(size){
      const records=Array.from({length:size},(_,id)=>({id}))
      records.at=index=>{lookups.push(index);return Array.prototype.at.call(records,index)}
      return {records}
    },
    now:()=>1,reopen(){},
    pageOf:()=>({status:'success',rows:[{id:2000,data:{index:-1,date:-1}}],next:null})
  }),{code:'ROW'})
  assert.deepEqual(lookups,[])
})

test('6a11 C1 uses the later saved version in both orders and labels reply bounds',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  let now=0,row,reverse,wrong,serial=0
  const x={day:'day',capabilities:{conditional:true},now:()=>++now,
    create:(table,title)=>({table,data:{title}}),
    write(a,cmd){
      const saved={table:cmd.table,id:cmd.id??++serial,data:cmd.data,version:(row?.version??0)+1}
      if(wrong&&cmd.action==='change') saved.data={...cmd.data,title:a==='B'?'C':'B'}
      row=saved
      return {status:'success',row:saved,id:saved.id}
    },
    fresh:()=>row,read:()=>({status:'success',row}),
    async race(order,read,save) {
      const before=await Promise.all(order.map(read))
      const [last,first]=await Promise.all([save(order[1],before[1]),save(order[0],before[0])])
      if(reverse) row=last.row
      return [first,last]
    }}
  const r=await scripts.C1(x)
  const measured=r.observations.trials.filter(t=>t.gaps)
  assert.deepEqual(measured.map(t=>t.method),['baseline','conditional','compare'])
  for(const t of measured){
    assert.equal(t.lost,2)
    assert.deepEqual(t.gapSources,Array(4).fill('upper bound'))
  }
  reverse=true
  await assert.rejects(scripts.C1(x),{code:'ROW'})
  reverse=false
  wrong=true
  await assert.rejects(scripts.C1(x),{code:'ROW'})
})

test('6a11 paired callbacks count only their declared calls in the rehearsal',async()=>{
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const p=await approve(world()),log=[]
  const page=makePage({letter:'C',pin:pagePin(p,'C',app.id),observe:()=>pair('C'),
    enable(){},log:entry=>log.push(entry.op)})
  await page.start()
  await page.arm(()=>page.call('read',()=>1),value=>page.call('change',()=>value+1))
  await page.confirm()
  assert.equal(await page.fire(),2)
  assert.equal(page.count(),2)
  assert.deepEqual(log,['read','change'])
})

test('6a12 a recorded C3 failure consumes its saved approval count',async()=>{
  let driver,carried,failed
  await joinedRefusal('ROW',w=>{
    driver=()=>w.store.get('driver')
    w.scripts={...w.scripts,C3(){
      carried=driver().calls
      throw new Refusal('ROW')
    }}
    const record=w.record
    w.record=row=>{
      if(row.id==='C3') failed=row
      return record(row)
    }
  })
  assert.equal(failed.status,'FAILED')
  assert.ok(carried>0&&failed.count>=carried)
  assert.equal(driver().calls,undefined)
})
test('6a13 a creation stamp narrows the clock for every PC delay',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const rows=[],messages=[]
  let pc=10000
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+1200})
      pc+=100
      return {status:'success',id:row.id,row,sentAt,replyAt:pc,
        createdon:rows.length===1?new Date(sentAt+500).toISOString():undefined}
    },
    deliver(){pc+=2000},fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.deepEqual(o.delays.slice(1),Array(150).fill({low:700,high:800}))
  assert.deepEqual(o.deliveryTime,{low:700,high:800})
})
test('6a13 switch-off failure alone fails the run and keeps the cleanup account',async()=>{
  const {runFlow}=await import('./limits-flows.mjs')
  const {sheet,bindings}=dataFlow()
  let on=false
  const service={target:{name:'Talon C3',kind:'flow',id:id(77)},bindings:()=>bindings,
    inventory:()=>({exists:true,on}),read:()=>({...sheet,state:on?'on':'off'}),on(){on=true},
    switchOff(){throw Object.assign(new Refusal('HIS_CLICK'),{letter:'C'})}}
  await assert.rejects(runFlow(service,sheet,()=>true),{code:'HIS_CLICK',status:'FAILED',letter:'C'})
})

test('6a13 a failed flow and its failed switch-off are both reported',async()=>{
  const lines=[]
  await joinedRefusal('SENT_UNCONFIRMED',w=>{
    w.log=line=>lines.push(line)
    let sent=false
    const flow=w.flow
    w.flow=async id=>{
      const f=await flow(id),off=f.service.switchOff
      f.service.switchOff=async()=>{
        if(!sent) return off()
        throw Object.assign(new Refusal('HIS_CLICK'),{letter:'C'})
      }
      return f
    }
    w.scripts={...w.scripts,C3(){
      sent=true
      throw Object.assign(new Refusal('SENT_UNCONFIRMED'),{letter:'B'})
    }}
  })
  assert.match(lines.at(-2),/^FAILED SENT_UNCONFIRMED B /)
  assert.match(lines.at(-1),/^FAILED HIS_CLICK C .*switch-off/i)
})

async function practiceHarness(){
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs','timing.mjs'].map(name=>[name,read('@'+name)]))
  return {scripts,makePage,source}
}

test('6a14 an invalid harness account retains the pairing refusal',async()=>{
  const {scripts,makePage,source}=await practiceHarness()
  const r=await simulate({makePage,source,scripts:{...scripts,G1(){
    throw Object.assign(Error('private'),{code:'PAIRING',letter:'other'})
  }}})
  assert.equal(r.code,'PAIRING')
  assert.equal(r.letter??'A','A')
})

test('6a14 a failed record keeps carried time and count, even with two later errors',async()=>{
  let saved,attempted=false
  const lines=[]
  await joinedRefusal('SENT_UNCONFIRMED',w=>{
    w.log=line=>lines.push(line)
    const record=w.record
    w.record=row=>{
      if(row.id!=='C3') return record(row)
      attempted=true
      throw Error('private disk details')
    }
    w.scripts={...w.scripts,C3(){
      saved=()=>w.store.get('driver')
      throw Object.assign(new Refusal('SENT_UNCONFIRMED','B'),{switchOffFailure:new Refusal('HIS_CLICK','C')})
    }}
  })
  assert.ok(attempted&&saved().calls>0&&saved().duration>0)
  assert.match(lines.at(-3),/^FAILED SENT_UNCONFIRMED B 4 /)
  assert.match(lines.at(-2),/^FAILED HIS_CLICK C 4 /)
  assert.match(lines.at(-1),/^FAILED INTERNAL A 4 /)
  assert.doesNotMatch(lines.join(' '),/private disk/)
})

test('6a14 a failed checkpoint keeps the successful result visible',async()=>{
  const lines=[]
  await joinedRefusal('INTERNAL',w=>{
    w.log=line=>lines.push(line)
    const put=w.store.put.bind(w.store)
    w.store.put=(key,value)=>{
      if(key==='driver'&&value.steps.includes('G1')) throw Error('private checkpoint')
      return put(key,value)
    }
  })
  assert.match(lines.at(-2),/^FAILED INTERNAL A 1 /)
  assert.match(lines.at(-1),/^FAILED INTERNAL A 1 /)
})

test('6a14 an admin failure reading the directory for B is labelled A',async()=>{
  const {liveReads}=await import('./limits-live.mjs')
  const {sample}=await import('./limits-live-standin.mjs')
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await approve(w)
  const {beforeKey,complete}=await import('./limits-guard-live.mjs')
  w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  const ask=w.ask.bind(w)
  w.ask=(a,key,...rest)=>{
    if(key==='systemusers') throw new Refusal('FORM')
    return ask(a,key,...rest)
  }
  await assert.rejects(io.session('B'),{code:'FORM',letter:'A'})
})

test('6a14 G1 rejects a changed reply differing from the fresh row',async()=>{
  const {scripts,makePage,source}=await practiceHarness()
  const r=await simulate({source,makePage,until:'G1',scripts:{...scripts,G1:x=>scripts.G1({...x,async write(a,cmd){
    const reply=await x.write(a,cmd)
    if(cmd.action==='change') reply.row.data.title='different'
    return reply
  }})}})
  assert.deepEqual([r.code,r.letter],['ROW','B'])
})
test('6a14 C3 rejects a repeated child identity even with the right titles',async()=>{
  const {scripts,makePage,source}=await practiceHarness()
  const r=await simulate({source,makePage,until:'C3',scripts:{...scripts,C3:(x,f)=>scripts.C3({...x,async scan(a,t,p){
    const rows=await x.scan(a,t,p)
    if(t===x.event&&p==='group good') rows[1].id=rows[0].id
    return rows
  }},f)}})
  assert.deepEqual([r.code,r.letter],['ROW','C'])
})

test('6a14 missing directory record in the admin read while checking B',async()=>{
  const {liveReads}=await import('./limits-live.mjs')
  const {sample}=await import('./limits-live-standin.mjs')
  const {beforeKey,complete}=await import('./limits-guard-live.mjs')
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  w.replies.systemusers.value.pop()
  await assert.rejects(io.session('B'),{code:'BINDING_MISMATCH',letter:'A'})
})

test('6a14 C1 cannot credit two separate new days with the same identity',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  let now=0,row
  const x={day:'day',capabilities:{conditional:true},now:()=>++now,
    create:(table,title)=>({table,action:'create',data:{title}}),
    write(a,cmd){
      row={table:'day',id:1,data:cmd.data,version:(row?.version??0)+1}
      return {status:'success',row,id:row.id}
    },
    fresh:()=>row,read:()=>({status:'success',row}),
    async race(order,read,save) {
      const before=await Promise.all(order.map(read))
      return Promise.all(order.map((a,i)=>save(a,before[i])))
    }}
  await assert.rejects(scripts.C1(x),{code:'ROW',letter:'A'})
})
test('6a14 extra lines preserve the count even for a sign-in stop',async()=>{
  const {scripts,makePage,source}=await practiceHarness()
  const r=await simulate({makePage,source,scripts:{...scripts,G1(){
    throw Object.assign(new Refusal('ROW','B'),{switchOffFailure:new Refusal('DATA_SIGNIN_NEEDED','C')})
  }}})
  assert.match(r.cleanupLine,/^FAILED DATA_SIGNIN_NEEDED C 1 results\//)
})

test('6a14 attribution for an invalid date returned by C',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  await assert.rejects(scripts.T1({time:()=>({day:'invalid'}),dateIn:()=>''}),{code:'ROW',letter:'C'})
})

test('6a14 attribution for a changed admin read in the G1 refusal control',async()=>{
  const {scripts,makePage,source}=await practiceHarness()
  const r=await simulate({source,makePage,until:'G1',scripts:{...scripts,G1:x=>scripts.G1({...x,async probe(...args){
    const e=await x.probe(...args)
    e.after=null
    return e
  }})}})
  assert.equal(r.code,'ROW')
  assert.equal(r.letter,'A')
})

test('6a14 P2 keeps the submitted copy when a read object is reused',async()=>{
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const rows=[]
  await assert.rejects(scripts.P2({event:'event',create:(table,title)=>({table,data:{title}}),
    write(a,cmd){
      if(cmd.action){
        rows[0].data.title='rewritten'
        return {status:'privilege'}
      }
      const row={...cmd,id:rows.length}
      rows.push(row)
      return {status:'success',id:row.id,row}
    },
    fresh:(a,t,id)=>rows[id]}),{code:'ROW',letter:'A'})
})

test('6a14 attribution of an unmeasured page interval keeps both raw readings',async()=>{
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const values=[10,20,11,30],events=[]
  const page=makePage({letter:'B',pin:pagePin(await approve(world()),'B',app.id),
    observe:()=>pair('B'),enable(){},now:()=>values.shift(),log:event=>events.push(event)})
  await page.start()
  await page.call('read',()=>null)
  await page.call('read',()=>null)
  assert.equal(events[1].elapsed,'unmeasured')
  assert.deepEqual(events[1].readings,[11,30])
})

for(const order of [['B','C'],['C','B']]) test('6a15 competing failures '+order.join(''),async()=>{
  const lines=[]
  await joinedRefusal('SENT_UNCONFIRMED',w=>{
    w.log=line=>lines.push(line)
    w.scripts={...w.scripts,C1:()=>w.raceRelease(order,()=>order.map(a=>
      Promise.reject(new Refusal(a==='B'?'PAIRING':'SENT_UNCONFIRMED',a))))}
  })
  assert.match(lines.at(-2),/^FAILED SENT_UNCONFIRMED C 3 /)
  assert.match(lines.at(-1),/^FAILED PAIRING B 3 /)
})

test('6a15 switch-off does not hide the unconfirmed connection notice',async()=>{
  const lines=[]
  await joinedRefusal('CONNECTION',w=>{
    w.log=line=>lines.push(line)
    const flow=w.flow
    let running=false
    w.flow=async id=>{
      const f=await flow(id),off=f.service.switchOff
      f.service.switchOff=()=>{
        if(running) throw new Refusal('HIS_CLICK','C')
        return off()
      }
      return f
    }
    w.scripts={...w.scripts,C3(){
      running=true
      throw Object.assign(new Refusal('CONNECTION','B'),{status:'FAILED',connectionUnconfirmed:true})
    }}
  })
  assert.match(lines.at(-2),/^FAILED CONNECTION B .*connection could not be confirmed/i)
  assert.match(lines.at(-1),/^FAILED HIS_CLICK C .*switch-off/i)
})

test('6a15 a recorded G1 is not recorded twice after checkpoint failure',async()=>{
  let world,count=0
  await joinedRefusal('INTERNAL',w=>{
    world=w
    const put=w.store.put.bind(w.store),record=w.record
    let fail=true
    w.store.put=(k,v)=>{
      if(fail&&k==='driver'&&v.steps.includes('G1')){fail=false;throw Error('disk')}
      put(k,v)
    }
    w.record=row=>{
      if(row.id==='G1') count++
      return record(row)
    }
  })
  assert.equal(count,1)
  const {round}=await import('./limits-tries.mjs')
  const next=await round(world,false)
  assert.equal(count,1)
  assert.ok(next.results.some(r=>r.id==='G1'),next.code)
  assert.equal(next.code,'AWAIT_READ')
})

test('6a15 a refused live read survives a failed drain',async()=>{
  const {readPolicy,keepProfile,browserSource}=await import('./limits-guard-live.mjs')
  const w=prepare(world())
  w.policy=readPolicy(w,'A')
  const context={pages:()=>[{context:()=>context}],newPage:()=>({context:()=>context}),close(){}}
  const handle=keepProfile(w,'A',context,{readStates(){throw new Refusal('REQUEST_UNCERTAIN','A')}})
  const service=browserSource(w,new Map([['A',handle]]))
  await assert.rejects(service.ask('A','missing',{}),e=>{
    assert.equal(e.code,'NOT_ON_READ_LIST')
    assert.equal(e.later.at(0).code,'REQUEST_UNCERTAIN')
    return true
  })
  await handle.close()
})

test('6a15 C1 reads its run clock once after each race and catches a backwards reply',async()=>{
  const {scripts,timing}=await import(pathToFileURL(base+'tries.mjs'))
  let pc=0,row,id=0,races=0,samples=0
  const tick=timing.clock()
  const {observations:o}=await scripts.C1({day:'day',capabilities:{},now:()=>++pc,
    tick:n=>{samples++;return tick(n)},
    create:(table,title)=>({table,data:{title}}),
    write(a,c){
      row={...c,id:c.id??++id,version:++pc}
      const sentAt=++pc
      return {status:'success',id:row.id,row,sentAt,replyAt:a==='B'?sentAt-1:++pc}
    },
    fresh:()=>row,read:()=>({status:'success',row}),
    async race(order,read,save){
      const before=await Promise.all(order.map(read))
      const replies=await Promise.all(order.map((a,i)=>save(a,before[i])))
      races++
      return replies
    }})
  assert.equal(samples,races)
  for(const t of o.trials.filter(t=>t.gaps))
    assert.deepEqual(t.gaps.map(Number.isFinite),[false,true,true,false])
})

test('6a15 nested sends leave printing to the round and a failed receipt stops fallback',async()=>{
  const w=await setup('setup')
  const {run}=await import('./limits-send.mjs')
  const {publish}=await import('./limits-tries.mjs')
  const put=w.store.put.bind(w.store),commands=[]
  w.log=line=>commands.push(line)
  w.before=()=>({status:1,requiresApp:true})
  w.store.put=(key,v)=>{
    if(key==='state'&&v.requiresApp) throw Error('disk')
    put(key,v)
  }
  w.command=(...args)=>{
    commands.push(args.at(0))
    return run(args,w,false)
  }
  await assert.rejects(publish(w),e=>{
    assert.equal(e.code,'APP_REQUIRED')
    assert.equal(e.status,'FAILED')
    assert.equal(e.later[0].code,'INTERNAL')
    return true
  })
  assert.deepEqual(commands,['add-table'])
})
