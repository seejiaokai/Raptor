// Security read (D1411), chat 408. Each test asserts the SAFE behaviour and
// fails on the current code. Written in the exported copy only.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { approve, id } from './fixtures.mjs'
import { sample, prepare } from './limits-live-standin.mjs'
import { abandonLocal } from './limits-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'

function profiles(w,letters=['A']) {
  const present=new Set(letters)
  w.store.put('madeHere',[...letters])
  w.profilesLocal={list:()=>[...present],remove:l=>present.delete(l)}
  return present
}

// MEDIUM. abandon-local says "Nothing made yet" while a first publish / set-up
// is journalled as started: the tool may already have made the app at Microsoft.
test('S408-1 abandon-local never says "nothing made yet" while a send is journalled as started',async()=>{
  const w=prepare(sample())
  await approve(w)
  profiles(w)
  w.store.put('journal',{op:'init',status:'started',before:[]})
  const result=await abandonLocal(w)
  assert.notEqual(w.store.get('owed').remote,'nothing made yet',
    'the owed record says nothing was made while an app set-up was in flight')
  assert.doesNotMatch(result.line,/Nothing made yet/,'the closing line tells the Opus chat nothing is owed')
})

// MEDIUM. Same for the kit's table batch: started, nothing yet on the ledger.
test('S408-2 abandon-local never says "nothing made yet" while the kit batch is started',async()=>{
  const w=prepare(sample())
  await approve(w)
  profiles(w)
  w.store.put('installation',{status:'started',before:{table:[]},rows:[]})
  const result=await abandonLocal(w)
  assert.doesNotMatch(result.line,/Nothing made yet/,'three tables, a solution and a publisher may exist')
})

// LOW-MEDIUM. The test admin's Windows account entry is on the ledger (sign-in
// material on his PC) and is not removed by abandon-local, yet the line says
// nothing is owed.
test('S408-3 abandon-local does not report clean while the Windows entry is still owed',async()=>{
  const w=prepare(sample())
  await approve(w)
  profiles(w)
  w.store.put('ledger',[{kind:'windows',id:id(3),name:'admin',operation:'signin'}])
  const result=await abandonLocal(w)
  assert.doesNotMatch(result.line,/Nothing made yet/,'the Windows account entry is still on his PC')
})

// MEDIUM. His sign-in (§11 steps 1 and 6; §13.4 step 2 "his sign-in is left by
// the limited leave check") has no guarded entry: no command calls hisClick or
// leave, so a fresh profile can only be signed in outside the guard.
test('S408-4 the live entry has a guarded step for his sign-in',()=>{
  const text=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  assert.ok(/\.hisClick\(|\.leave\(/.test(text),'no live command opens sign-in mode or leaves it by the limited check')
})

// LOW. The guard deletes WebTransport from the page's main world only. A
// dedicated worker, which the guard allows, still has it; WebTransport (HTTP/3)
// is not seen by the context route.
test('S408-5 no WebTransport constructor inside a dedicated worker of a guarded page or the context closes',{timeout:12000},async t=>{
  const s=createServer((_,res)=>{res.setHeader('content-type','text/html');res.end('<p>ok</p>')})
  s.listen(0,'127.0.0.1')
  await once(s,'listening')
  t.after(()=>{s.closeAllConnections();s.close()})
  const origin='http://127.0.0.1:'+s.address().port
  const options=profileOptions()
  const b=await chromium.launch({args:[...(options.args??[]),'--disable-background-networking']})
  t.after(()=>b.close())
  const c=await b.newContext(options)
  // Only the guard's own attach-time hardening is exercised; the route is a pass-through here.
  const g=guard({hosts:{},store:{get:()=>undefined},evidence:()=>{}},'A')
  await g.attach({...c,pages:()=>c.pages(),on:()=>{},route:async()=>{},routeWebSocket:async()=>{},
    addInitScript:c.addInitScript.bind(c),newCDPSession:undefined,close:c.close.bind(c)})
  const page=await c.newPage()
  await page.goto(origin+'/')
  const inWorker=await page.evaluate(()=>new Promise(done=>{
    const code='postMessage(typeof WebTransport)'
    const w=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})))
    w.onmessage=e=>done(e.data)
  }))
  const inPage=await page.evaluate(()=>typeof WebTransport)
  assert.equal(inPage,'undefined')
  assert.ok(options.args.includes('--disable-features=WebTransport'))
  if(inWorker!=='undefined') {
    const live=await b.newContext(options),p=await live.newPage()
    const attached=guard({standIn:true,hosts:{maker:origin},store:{get:()=>undefined},evidence:()=>{}},'A')
    await attached.attach(live)
    const closed=once(live,'close')
    await p.evaluate(()=>{new Worker(URL.createObjectURL(new Blob(['postMessage(typeof WebTransport)'])))})
      .catch(()=>{})
    await closed
    assert.equal(attached.reason(),'UNROUTED')
  }
})

// MEDIUM (a reading of D4100, for the Opus chat). His "A" replaced clicking for
// "the practice roles, the Teams flow and removal" only; the gate opens the
// documented route for every flow, so the callable flows C3/C1 would be made,
// edited and switched on by a method he approved for the Teams flow alone.
import { decideRoute } from './limits-live.mjs'
import { gateRecord } from './limits-live-standin.mjs'
test('S408-6 the documented route stays closed for a flow other than the Teams flow',()=>{
  const w=prepare(sample())
  w.store.put('route',gateRecord('A','the documented interface'))
  assert.throws(()=>decideRoute(w,'make flow','documented',{target:{kind:'flow',name:'Talon C3'}}),
    {code:'ROUTE_CLOSED'},'the callable data flow goes by the documented interface on an answer about the Teams flow')
})
