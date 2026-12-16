// Fresh Fable seat, blind read of aa542c4e88 (chat 436). Made-up values only; nothing leaves 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'
import * as live from './limits-guard-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'
import { prepare, sample, mark, home, makerPage } from './limits-live-standin.mjs'
import { firstSettings } from './limits-lib.mjs'
import { lookStep } from './limits-shapes.mjs'
import { approve, pair } from './fixtures.mjs'

// F1 — a look stops LOOK_BOX whenever any request of the profile is still in flight at one of its checkpoints
// (limits-guard.mjs · busy counts pending.size; limits-guard-live.mjs · readPolicy › permitted asks it at lookStart
// and at every run.check()). The owner's picture shows theme swatches in the Settings panel: pictures the page
// fetches when the panel opens. Such a fetch is an approved page load (pageLoad: GET image from the maker host), and
// the design's §2.2 says the look goes on. Here the panel's picture takes 1.5 s; the look must still read the box.
async function setup(t,delay,fault='',acting=false) {
  const arrivals=[]
  const server=createServer((req,res)=>{
    arrivals.push(req.method+' '+req.url)
    if(req.url==='/swatch.png') return setTimeout(()=>{res.setHeader('Content-Type','image/png');res.end(Buffer.alloc(0))},delay)
    res.setHeader('Content-Type','text/html')
    res.end(makerPage('A',{fault})+`<script>document.querySelector('#gear').addEventListener('click',()=>{
      const img=new Image();img.alt='';img.src='/swatch.png';document.querySelector('#settings').append(img)})</script>`)
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  const origin='http://127.0.0.1:'+server.address().port
  const w=prepare(sample(),origin)
  if(acting) await approve(w)
  firstSettings(w)
  const browser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  const page=await context.newPage()
  const policy=w.policy=live.readPolicy(w,'A',acting?{mode:'act',first:false}:{})
  const g=guard(w,'A')
  await g.attach(context)
  live.keepProfile(w,'A',context,g)
  policy.resume()
  await page.goto(origin+home)
  await g.readStates()
  return {w,policy,g,page,arrivals}
}
for(const delay of [0,1500]) test('F1 a panel picture still loading ('+delay+' ms) does not stop the look',async t=>{
  const s=await setup(t,delay)
  let code='OK'
  try {await live.sessionLook(s.page,'A',structuredClone(lookStep),s.policy)} catch(e) {code=e.code}
  await s.g.readStates()
  assert.ok(s.arrivals.includes('GET /swatch.png'),'control: the picture was an approved page load and did arrive')
  assert.equal(code,'OK','an approved picture of the Settings panel, still loading, stopped the look')
})
test('F1 a picture still loading on the page when the look is asked does not stop the look',async t=>{
  const s=await setup(t,1500)
  await s.page.evaluate(()=>{const img=new Image();img.alt='';img.src='/swatch.png';document.body.append(img)})
  let code='OK'
  try {await live.sessionLook(s.page,'A',structuredClone(lookStep),s.policy)} catch(e) {code=e.code}
  await s.g.readStates()
  assert.equal(code,'OK','an approved page load in flight stopped the look')
})

// F3 — the look's private record starts every label at "missing" (limits-guard-live.mjs · readPolicy › lookStart)
// and only the box's reader changes it. A look that stopped before the box was ever opened is therefore recorded as
// five labels missing: the record says more than happened, and reads like Microsoft having renamed its labels.
test('F3 a look that never opened the box does not record its labels as missing',async t=>{
  const s=await setup(t,0,'rename')
  await assert.rejects(live.sessionLook(s.page,'A',structuredClone(lookStep),s.policy),{code:'LOOK_CONTROL'})
  const record=s.w.store.entries('looks').flat().at(-1)
  assert.equal(record.stage,'settings','control: the stop was at the gear, before any box')
  assert.ok(!Object.values(record.labels).includes('missing'),'labels recorded as missing though no box was read')
})

// F4 — in a full check every stop of the look is renamed ACCOUNT (limits-guard.mjs · inspect: its catch translates
// whatever io.observe threw). A box that would not close, a renamed control or a label that moved is then reported to
// him as a wrong account. The design's §2.1 says the outcome line always carries the look's own code.
test('F4 a full check whose box will not close says LOOK_BOX, not ACCOUNT',async t=>{
  const s=await setup(t,0,'stuck',true)
  // As limits-live.mjs · liveIO › observe does on a fresh check: the look's own refusal travels up unchanged.
  s.w.observe=async()=>({...pair('A'),...await live.sessionLook(s.page,'A',structuredClone(lookStep),s.policy)})
  let code
  try {await s.g.check(s.page)} catch(e) {code=e.code}
  assert.equal(s.w.store.entries('looks').flat().at(-1)?.code,'LOOK_BOX','control: the look itself stopped LOOK_BOX')
  assert.equal(code,'LOOK_BOX','the full check reported a wrong account for a box that would not close')
})

// F5 — the design bounds every wait of the look (15 s for the gear, 5 s for each later stage). The two clicks and the
// two key presses carry no bound of their own (limits-guard-live.mjs · sessionLook: settings.click(), item.click(),
// box.press('Escape'), panel.press('Escape')), so each waits Playwright's 30 s when something that is not a dialog
// lies over the control — a banner or a notice, as at the top of the owner's picture.
test('F5 a gear covered by a plain notice stops the look within the design’s bounds',{timeout:60000},async t=>{
  const s=await setup(t,0)
  await s.page.evaluate(()=>{
    const cover=document.createElement('div')
    cover.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.01)'
    document.body.append(cover)
  })
  const started=Date.now()
  await assert.rejects(live.sessionLook(s.page,'A',structuredClone(lookStep),s.policy),{code:'LOOK_CONTROL'})
  assert.ok(Date.now()-started<20000,'the look hung '+Math.round((Date.now()-started)/1000)+' s on one click')
})
