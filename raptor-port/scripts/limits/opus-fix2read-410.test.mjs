// Second fix read (Opus seat), chat 410, of commit 16e014cd4 (copy ce71eb70f). Made-up values only.
// Each test states the safe or intended behaviour and fails on that commit. Not in index.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EventEmitter } from 'node:events'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import { world, approve, id, pair, app } from './fixtures.mjs'
import { guard, structure } from './limits-guard.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { sample, prepare, mark, gateRecord } from './limits-live-standin.mjs'
import { byRoute, routeGate } from './limits-live.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
import { Refusal } from './limits-lib.mjs'

// OF2-1. K1 with no conditional save: both saves succeed, the server applies
// B's then C's, but B's reply reaches us last (two browsers, two connections).
// The fresh read holds C's row. K1 compares it with the reply that resolved
// last (B's) and throws ROW, so the double it exists to measure ends FAILED.
test('OF2-1 K1 counts two successful saves whatever order their replies arrive in',async()=>{
  const rows=new Map()
  let serial=0,hold=false
  const x={day:'day',capabilities:{conditional:false},
    create:(table,title)=>({table,data:{title}}),
    async write(a,r){
      const rowId=r.id??++serial
      const row={table:r.table,id:rowId,data:structuredClone(r.data),version:(rows.get(rowId)?.version??0)+1}
      rows.set(rowId,row)
      const copy=structuredClone(row)
      if(hold){hold=false;await new Promise(done=>setTimeout(done,5))}
      return {status:'success',row:copy,id:rowId}
    },
    read:(a,t,rowId)=>({status:'success',row:structuredClone(rows.get(rowId))}),
    fresh:(a,t,rowId)=>structuredClone(rows.get(rowId))??null,
    async race(order,read,save){
      const both=await Promise.all(order.map(read))
      hold=true
      return Promise.all(order.map((a,i)=>save(a,both[i])))
    }}
  let result,code
  try {result=await scripts.K1(x)} catch(e) {code=e.code}
  assert.equal(code,undefined,'a reply arriving after the later-applied save ended K1 as ROW')
  assert.equal(result.before,'not possible')
  assert.equal(result.observations.doubles,30)
})

// The guard test's own in-memory browser, reduced to what approveConnection needs.
async function browser() {
  const w=world()
  await approve(w)
  const context=new EventEmitter(),page=new EventEmitter()
  w.store.put('state',{pin:app.id})
  w.store.put('ledger',[])
  const view={...pair('A'),control:pair('A').directory,surface:'work',settled:true}
  const groups=['table','publisher','solution','app','role','flow','connection','plugin','sharing']
  const live=Object.fromEntries(groups.map(k=>[k,[]]))
  live.app=w.inventory
  const maker='https://maker.invalid'
  Object.assign(w,{view,context,page,live,seen:[],observe:()=>structuredClone(view),list:()=>structuredClone(live),
    evidence:r=>w.seen.push(r),hosts:{maker,data:maker,signin:'https://signin.invalid',app:maker,flow:maker}})
  page.url=()=>maker+'/environments/'+id(1)+'/home'
  context.pages=()=>[page]
  context.route=async()=>{}
  context.routeWebSocket=async()=>{}
  context.close=async()=>{w.closed=true}
  w.g=guard(w,'A')
  await w.g.attach(context)
  await w.g.check(page)
  return w
}

// OF2-2. Fix 6 covers an approval that throws or says no. It does not cover
// the checks after his click: when the page he leaves is not the work page
// (a panel still open, or he ended on another maker page), check() throws
// before the inventory is read. The connection he made goes on no record,
// and removal later reports the remote side cleared.
test('OF2-2 a connection made in his click is on record even when the page he leaves fails the check',async()=>{
  const w=await browser()
  const made={id:id(74),name:'example'}
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    w.live.connection.push(made)
    w.view.surface='dialog'
    return true
  }),{status:'FAILED'})
  assert.ok((w.store.get('ledger')??[]).some(x=>x.kind==='connection'),
    'the connection his click made is on no record')
})

// OF2-3. A clear refusal of a documented "make role" (STOPPED ROUTE_NO_SWITCH)
// made nothing, but byRoute leaves its receipt pending. If a role with the
// declared name then appears by any other means (he makes it by hand after
// the refusal), the next round adopts it onto the ledger as ours; the round
// then sets its rights and removal deletes it.
test('OF2-3 a refused documented make cannot adopt a role someone else made later',async()=>{
  const w=sample()
  w.store.put('route',gateRecord('A','the documented interface'))
  const role=permissionTable().roles.own,t={kind:'role',name:role.name,data:role.rights}
  await assert.rejects(byRoute(w,'make role',t,'documented',{documented:()=>{
    const e=new Refusal('ROUTE_NO_SWITCH');e.status='STOPPED';throw e}}),{code:'ROUTE_NO_SWITCH'})
  const his={name:role.name,id:id(64)}
  w.inventoryNow=()=>({role:[his]})
  await assert.rejects(recoverRole(w,[his],role),{code:'EXISTS'},
    'a role this test did not make was adopted onto the ledger')
})

// OF2-4. The his-click id check reads only hex tokens after an environment
// key. The Default environment's name is "Default-" plus the tenant id, which
// is a known id, so a body naming the Default environment passes. hostKind
// refuses "default-" in the address, but the body is never checked for it.
test('OF2-4 his click refuses a body that names the Default environment',async()=>{
  const w=prepare(sample()),full=w.store.get('hosts')
  await approve(w)
  full.hosts.find(x=>x.kind==='maker').changes=true
  full.hisClick=[{method:'POST',host:'maker',path:'/connect'}]
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(full)})
  const page={},p=readPolicy(w,'A',{first:false,mode:'act'})
  p.connection(page)
  const other='Default-'+id(2)
  const body=JSON.stringify({properties:{environment:{id:'/providers/Microsoft.PowerApps/environments/'+other,name:other}}})
  const req={method:()=>'POST',url:()=>'https://maker.invalid/connect',postData:()=>body,headers:()=>({}),
    frame:()=>({page:()=>page})}
  assert.throws(()=>p.check(req,'connection'),'a change naming the Default environment rode on his click')
})

// OF2-5. Fix 9 refuses aliases by declaration and recording members on any
// receiver. A page handed to a function as an argument is still unnamed
// inside it: its request helper (a sender the context route does not see)
// passes the structure test of the real file.
test('OF2-5 the structure test names a page passed as an argument',()=>{
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const line="const send=x=>x.request.post('https://other.invalid/');send(profiles.A.data)"
  assert.deepEqual(structure('limits-live.mjs',source+'\n'+line),[source.split('\n').length+1],
    'a page passed as an argument sent outside the guard')
})

// OF2-6. Fix 1 accepts any writer line that begins "the Opus chat (chat N),",
// whatever follows the comma — including a line that says a script wrote it.
test('OF2-6 a writer line that says a script wrote the record keeps both routes closed',()=>{
  const w=sample(),r=gateRecord('A','the documented interface')
  r.question.put_to_him='2026-12-15'
  Object.assign(r.his_answer,{his_words:'A',his_words_before:'a question',told_in_reply:'a reply'})
  Object.assign(r,{written_at:'2026-12-15',ruling:'D4100',retry_by_clicking:'ask first',
    written_by:'the Opus chat (chat 402), by hand from his reply in chat — never by a script of the build'})
  w.store.put('route',r)
  assert.equal(routeGate(w,'make role'),'documented','control: the real form opens the route')
  w.store.put('route',{...r,written_by:'the Opus chat (chat 402), written by a script of the build'})
  assert.throws(()=>routeGate(w,'make role'),{code:'ROUTE_CLOSED'},'a record its writer line says a script wrote opened the documented route')
})

