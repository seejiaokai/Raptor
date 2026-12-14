// Regression cases from the blind Opus read (chat 402). Made-up values only.
import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { win32 as path } from 'node:path'
import { world, approve, id, pair, url, app } from './fixtures.mjs'
import { fingerprint, tables } from './limits-lib.mjs'
import { guard, removeMade } from './limits-guard.mjs'
import { rootOf } from './limits-kit-files.mjs'
import { flowEvidence } from './limits-flows.mjs'
import { permissionTable, checkProbe } from './limits-perms.mjs'

const maker='https://maker.invalid', login='https://signin.invalid'
const base='/environments/'+id(1)
const role={ kind:'role', name:'Talon own', id:id(71), operation:'make role' }
const row={ action:'create', table:'talon_item', data:{title:'paper'} }
const groups=['table','publisher','solution','app','role','flow','connection','plugin','sharing']
const practice=(rows=[row],letter='B',attempt='G1')=>({letter,try:attempt,rows,digest:fingerprint(rows)})
const save=(target,operation='create',origin=url)=>({
  method:'POST',url:origin+base+'/rows/'+encodeURIComponent(operation),
  body:{environment:id(1),organisation:id(7),account:pair(target.letter).directory,try:target.try,rows:target.rows},
})
// Same shape as limits-guard.test.mjs's helper (not exported there).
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
  Object.assign(w,{view,context,page,letter,origin,live:inventory,seen:[],sent:[],
    observe:()=>structuredClone(view), list:()=>structuredClone(inventory),
    active:()=>w.attempt,attempt:practice(), evidence:r=>w.seen.push(r),
    hosts:{maker,data:origin,signin:login,app:origin,flow:maker},
    names:{role:['Talon own','Talon none'],flow:['Talon trial']}})
  page.url=()=>maker+base+'/home'
  context.pages=()=>[page]
  context.route=async (_,fn)=>{ w.intercept=fn }
  context.routeWebSocket=async (_,fn)=>{ w.socket=fn }
  context.close=async ()=>{ w.closed=true }
  w.g=guard(w,letter)
  await w.g.attach(context)
  await w.g.check(page)
  w.request=async r=>{
    const req={url:()=>r.url,method:()=>r.method,postData:()=>JSON.stringify(r.body),
      headers:()=>({'content-type':'application/json'}),frame:()=>({page:()=>page}),isNavigationRequest:()=>false}
    context.emit('request',req)
    await w.intercept({request:()=>req,fetch:async ()=>{
      w.sent.push(r)
      return {status:()=>200,headers:()=>({}),json:async()=>({id:r.body?.id??id(73)})}
    },abort:async()=>{w.aborted=true},fulfill:async()=>{w.fulfilled=true}},req)
    context.emit('requestfinished',req)
  }
  return w
}

test('OPUS-1 a role Microsoft made and answered is left off the ledger when the click helper fails afterwards',async()=>{
  const w=await browser()
  const target={kind:'role',name:'Talon none',data:permissionTable().roles.none.rights}
  const r={method:'POST',url:maker+base+'/role',body:{environment:id(1),organisation:id(7),name:'Talon none',data:target.data}}
  let error
  try {
    await w.g.operate(w.page,'make role',target,async()=>{
      await w.request(r)
      w.live.role.push({id:id(73),name:'Talon none'})
      throw new Error('the click helper timed out waiting for the page')
    })
  } catch(e) { error=e }
  assert.equal(error?.code,'SENT_UNCONFIRMED')
  assert.equal(w.sent.length,1,'the make request did not reach the stand-in')
  assert.ok(w.live.role.some(x=>x.id===id(73)),'precondition: the role exists at Microsoft')
  const ledger=w.store.get('ledger')??[]
  assert.ok(ledger.some(x=>x.id===id(73)),
    'the role exists at Microsoft, its id was in the reply, and the ledger does not hold it: removal will never delete it')
})

test('OPUS-2 removal deletes through the guard while an installation is outstanding',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.store.put('installation',{status:'started',before:{},binding:'x',names:{},token:'t',folder:'D:/x'})
  w.inventoryNow=()=>w.g.inventory(w.page)
  w.remove=async (_,item,ticket)=>{
    await w.g.operate(w.page,'delete made',item,async()=>{
      await w.request({method:'DELETE',url:maker+base+'/role/'+item.id,
        body:{environment:id(1),organisation:id(7),id:item.id,name:item.name}})
      w.live.role=[]
    },ticket)
  }
  let code='ALLOWED'
  try { await removeMade(w) } catch(e) { code=e.code }
  assert.equal(w.sent.length,0,'a set-up deletion was sent while the installation was recorded as started')
  assert.equal(code,'INSTALL_OUTSTANDING')
})

test('OPUS-3 a Directory.Packages.props in a parent of the run folder is not refused',()=>{
  const io={paths:{tools:'D:/practice/tools',stage:'D:/practice/harness',project:'C:/project',
    source:'D:/practice/source',hosting:'C:/hosting'},realpath:p=>p,
    parents:()=>['Directory.Packages.props']}
  let code='ALLOWED'
  try { rootOf(io) } catch(e) { code=e.code }
  assert.equal(code,'PARENT_CONFIG','an MSBuild file every build of the kit imports passed the parent check')
})

test('OPUS-4 a practice save passes to a local address instead of the bound database',async()=>{
  const w=await browser('B','http://127.0.0.1:9')
  let code='ALLOWED'
  try { await w.g.operate(w.page,'create',w.attempt,()=>w.request(save(w.attempt,'create','http://127.0.0.1:9'))) }
  catch(e) { code=e.code }
  assert.equal(w.sent.length,0,'a practice save went to 127.0.0.1, not the bound database address')
  assert.equal(code,'BINDING_MISMATCH')
})

test('OPUS-5 owner and connection account the same: the report still says the flow ran as its owner',()=>{
  const sheet={kind:'message',owner:'A',actions:[{connector:'Microsoft Teams',connection:id(101)}],
    connections:[{id:id(100),account:'A'},{id:id(101),account:'A'}]}
  const facts=flowEvidence(sheet,'B',[{sender:'A'}])
  assert.equal(facts.authority,'owner and connection the same — not told apart',
    "\"runs as the flow's owner\" written although the message is equally explained by the connection's account")
})

test('OPUS-6 an empty reply for a different record is scored as a refused read',()=>{
  const old={id:id(50),owner:'B',version:1,data:{title:'before'}}
  const e={actor:'B',table:tables[1],id:old.id,before:old,after:old,want:old,
    reply:{status:'empty',row:null,id:id(99)},reopened:{status:'empty',row:null,id:id(99)},
    adminFresh:true,actorFresh:true}
  assert.equal(checkProbe('read','refused',e),'NOT_SHOWN',
    'the actor asked for another record, got nothing, and the read was counted as refused')
})
