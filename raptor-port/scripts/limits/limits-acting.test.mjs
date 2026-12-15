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
const manual=()=>({by:'Opus',date:'2026-12-15',who:'owner',steps:['Select the test entry and remove it.']})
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
  assert.deepEqual(structure('limits-guard-live.mjs',source+'\ncontext.route("**",fn)'),[source.split('\n').length+1],'a second browser route was accepted')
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
for(const path of ['setup','publish']) test('S21 D25 rehearsal '+path,async()=>{
  const {makePage}=await import(pathToFileURL(base+'page.mjs'))
  const {scripts}=await import(pathToFileURL(base+'tries.mjs'))
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs'].map(name=>[name,read('@'+name)]))
  const result=await simulate({source,scripts,makePage,interruptRemoval:true,
    join:rehearsal(path,gateRecord('A','the documented interface'),manual())})
  assert.equal(result.code,'OK')
  assert.equal(result.milestone.length,10)
  assert.equal(result.results.length,13)
  assert.ok(result.removed&&result.resumed&&!result.anyOn)
})

test('D17 the actual guard, driver and harness reject each planted action',()=>{
  for(const file of ['limits-live.mjs','limits-guard.mjs','limits-guard-live.mjs','limits-tries.mjs',
    '@driver.mjs','@live.mjs','@data.mjs','@page.mjs','@tries.mjs']){
    const source=read(file)
    const name=file.replace('@','')
    assert.deepEqual(structure(name,source),[],name)
    for(const line of ['page.click("save")','page.evaluate(()=>fetch(url))','page.route("**",fn)',
        'document.cookie','browser.cookies()','context.storageState()','sessionStorage.getItem("session")',
        ...(name==='limits-guard.mjs'?[]:['import {chromium} from "playwright"']),
        ...(name==='data.mjs'?[]:['OtherService.create({})'])])
      assert.deepEqual(structure(name,source+'\n'+line),[source.split('\n').length+1],name+' '+line)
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
    bindings:()=>bindings,make:()=>{on=true},off:()=>{on=false},on:()=>{on=true}}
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
