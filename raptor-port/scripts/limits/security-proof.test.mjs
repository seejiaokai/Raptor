// Regression cases from the security read (D1411, chat 402).
import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { world, approve, id, pair, url, app, staged } from './fixtures.mjs'
import { fingerprint } from './limits-lib.mjs'
import { guard, checkDriver, removeMade, profileOptions } from './limits-guard.mjs'
import { checkFlow } from './limits-flows.mjs'
import { tables } from './limits-lib.mjs'

const maker='https://maker.invalid', login='https://signin.invalid'
const base='/environments/'+id(1)
const role={ kind:'role', name:'Talon own', id:id(71), operation:'make role' }
const groups=['table','publisher','solution','app','role','flow','connection','plugin','sharing']
async function browser(letter='A',origin=url) {
  const w=world()
  await approve(w)
  const context=new EventEmitter(), page=new EventEmitter()
  w.store.put('state',{pin:app.id})
  w.store.put('ledger',[role])
  const view={...pair(letter),control:pair(letter).directory,selected:role.id,surface:'work',settled:true}
  const inventory=Object.fromEntries(groups.map(k=>[k,[]]))
  inventory.role.push(role)
  inventory.app=w.inventory
  const row={action:'create',table:'talon_item',data:{title:'paper'}}
  Object.assign(w,{view,context,page,letter,origin,live:inventory,seen:[],sent:[],
    observe:()=>structuredClone(view), list:()=>structuredClone(inventory),
    active:()=>w.attempt,attempt:{letter,try:'G1',rows:[row],digest:fingerprint([row])},evidence:r=>w.seen.push(r),
    hosts:{maker,data:origin,signin:login,app:origin,flow:maker},
    names:{role:['Talon own','Talon none'],flow:['Talon trial']}})
  page.url=()=>w.address??maker+base+'/home'
  context.pages=()=>[page]
  context.route=async (_,fn)=>{ w.intercept=fn }
  context.routeWebSocket=async (_,fn)=>{ w.socket=fn }
  context.close=async ()=>{ w.closed=true }
  w.g=guard(w,letter)
  await w.g.attach(context)
  await w.g.check(page)
  w.request=async r=>{
    const req={url:()=>r.url,method:()=>r.method,postData:()=>r.body===undefined?null:JSON.stringify(r.body),
      headers:()=>({'content-type':'application/json'}),frame:()=>({page:()=>page}),isNavigationRequest:()=>false}
    context.emit('request',req)
    await w.intercept({request:()=>req,fetch:async()=>{ w.sent.push(r); return {status:()=>200,headers:()=>({}),json:async()=>({})} },
      abort:async()=>{},fulfill:async()=>{}},req)
    context.emit('requestfinished',req)
  }
  return w
}
// Real browser coverage is alongside D10.
test('SEC-1 guarded launches disable shared workers',()=>{
  assert.ok(profileOptions().args?.includes('--disable-shared-workers'))
})

// MEDIUM. A data flow whose actions run with the connection's rights, on the test
// admin's connection, lets B or C act with the admin's rights on every talon_ table.
test('SEC-2 a data flow running with the admin connection\'s rights is refused',async()=>{
  const pins=await approve(world())
  const connections=[{connector:'Microsoft Dataverse',id:id(100),account:'A',approvedBy:'owner',approvedAt:'2026-12-15T01:00:00Z'}]
  const actions=['create','read','change','delete'].flatMap(operation=>tables.map(table=>
    ({connector:'Microsoft Dataverse',operation,table,connection:id(100),rights:'connection'})))
  const sheet={kind:'data',owner:'A',trigger:{operation:'code app',runAs:'caller'},actions,connections,
    starters:['B','C'],state:'off',solution:id(103),try:'C3'}
  const bindings={...pins,solution:sheet.solution,connections:structuredClone(connections)}
  assert.notEqual(checkFlow(sheet,structuredClone(sheet),bindings),'OK',
    'B and C may start a flow that deletes any talon_ row with the test admin\'s rights')
})

// MEDIUM. Local removal checks only "same id and name as the ledger", not that the
// thing lies inside the test's own folder on D.
test('SEC-3 removal never deletes a local item outside the test folder',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.inventoryNow=w.list
  const hostingBuild={kind:'build',id:'C:/hosting/raptor-port/dist-powerapps',name:'dist-powerapps',operation:'build'}
  w.store.put('ledger',[hostingBuild])
  w.localList=()=>[hostingBuild]
  const deleted=[]
  w.remove=(op,x)=>{ deleted.push(x.id) }
  await assert.rejects(removeMade(w),{code:'TARGET'})
  assert.deepEqual(deleted,[],'the hosting build folder was handed to the delete step')
})

// MEDIUM. Set-up is not journalled: an interrupted init that created an app leaves it
// off the ledger and invisible, and a second init runs without reconciling.
test('SEC-4 an interrupted set-up that created an app blocks a second set-up',async()=>{
  const w=await staged('empty')
  w.before=op=>{
    if(op!=='init') return null
    w.inventory.push({...app,id:id(30)})
    return {status:1,stdout:'',stderr:'lost'}
  }
  const first=await w.command('init')
  w.before=null
  const second=await w.command('init')
  const onLedger=(w.store.get('ledger')??[]).some(x=>x.id===id(30))
  assert.ok(onLedger && second.status!=='DONE',
    'first set-up '+first.code+', second set-up '+second.status+'; the orphan app is on the ledger: '+onLedger)
})

// LOW. The structure test is a deny-list; page-side APIs that run code or submit a form pass.
test('SEC-5 the structure test names every page-side action',()=>{
  for(const line of ['page.$eval("form",f=>f.submit())','page.locator("form").evaluateAll(f=>f[0].submit())',
    'page.waitForFunction(()=>document.forms[0].submit()||1)','page.addScriptTag({content:"go()"})','page.setContent(html)'])
    assert.deepEqual(checkDriver('// driver()\n'+line),[2],line+' passed structure checking')
})

// LOW. A read naming another environment under a key the pattern does not list passes.
test('SEC-6 a read naming another environment as environmentName is refused',async()=>{
  const w=await browser()
  await w.request({method:'GET',url:maker+base+'/home?environmentName='+id(9)})
  assert.equal(w.sent.length,0,'a read for another environment was fetched')
})

// MEDIUM. Nothing in the build writes the local kinds (Windows' account entry, the three
// browser profiles, the kit's run folder) or his approved connections to the ledger, so a
// removal run from the ledger finishes "done" and leaves them all on his PC and in the tenant.
test('SEC-8 removal cannot finish while the test admin is still in Windows account list',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.inventoryNow=w.list
  w.localList=k=>k==='windows'?[{id:id(3),name:'test admin'}]:[]
  w.remove=(op,x)=>{ w.live[x.kind]=(w.live[x.kind]??[]).filter(y=>y.id!==x.id) }
  let finished=true
  try { await removeMade(w) } catch { finished=false }
  assert.equal(finished,false,'removal reported done with the test admin still in the Windows account list')
})

// LOW. Sign-in mode is entered by any request to the sign-in host, not only by his step.
test('SEC-7 a background request to the sign-in host does not open sign-in mode',async()=>{
  const w=await browser()
  await w.request({method:'GET',url:login+'/authorize?prompt=none'})
  await w.request({method:'POST',url:login+'/token',body:{grant:'x'}})
  assert.equal(w.sent.length,0,'a POST to the sign-in host passed without his click')
})
