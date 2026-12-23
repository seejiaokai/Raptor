// A reader's proofs on the first look's third design (chat 541, 23 Dec 26; D4382). No browser.
// All names, addresses and ids are made up. Each proof has its control beside it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {runInNewContext} from 'node:vm'
import {guard} from './limits-guard.mjs'

// Borrow the made-up window of the first look's own test file. Its tests do not run here.
const file=new URL('./limits-first-look-fix.test.mjs?reader541',import.meta.url)
const hook=registerHooks({load(u,c,nextLoad) {
  const m=nextLoad(u,c)
  if(u!==file.href) return m
  const from="import test,{describe} from 'node:test'",source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{},describe=()=>{}')+'\nexport {stepping,upTo,soon,made,login}'}
}})
const {stepping,upTo,soon,made,login}=await import(file.href).finally(()=>hook.deregister())

// 1. A refusal that did not hold (fault 2). The browser's first word that a refused request was answered after all
// is "response"; "finished" comes only when the answer's body ends, and for an answer that never ends it never comes.
test('F541-1 in the sign-in step, a file the stop refused that the browser reports as answered trips the stop, with no end reported',async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  assert.equal(r.g.failed(),undefined,'control: refused, it trips nothing')
  r.heard.response?.({request:()=>picture})
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN','the stop does not listen for the browser saying that a refused request was answered')
})
test('F541-1 with that same refused and answered file open, the step does not end in a passed wait',async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  r.heard.response?.({request:()=>picture})
  const end=await (async()=>{
    await upTo('done',r)
    await r.g.leave(r.tab)
    await soon(r.g.readStates)
    return 'the step ends and the wait passes'
  })().catch(e=>e.code)
  assert.notEqual(end,'the step ends and the wait passes')
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN')
})
test('F541-1 control: the same file reported as finished trips at once (fault 2 as fixed)',async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  r.heard.requestfinished(picture)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN')
})
test('F541-1 control: an answer the stop itself gave is reported as answered and finished, and trips nothing',async()=>{
  const r=await stepping('signin'),page=r.req(login+'/login',{method:'POST',body:'a=b',headers:{origin:login}})
  r.heard.request(page)
  await r.send(page,{fetch:async()=>r.res(200)})
  r.heard.response?.({request:()=>page})
  r.heard.requestfinished(page)
  assert.equal(r.g.failed(),undefined)
})
// The same door from the other side: an answer the stop fetched and then withheld, because he had moved on.
test('F541-1b in the step, a page whose answer the stop withheld that the browser reports as finished trips the stop',async()=>{
  const r=await stepping('signin'),old=r.req(login+'/one'),newer=r.req(login+'/two')
  let release
  const held=new Promise(resolve=>{release=resolve})
  let aborted=0
  r.heard.request(old)
  const first=r.send(old,{fetch:async()=>{await held;return r.res(200)},abort:async()=>{aborted++}})
  r.heard.request(newer)
  await r.send(newer,{fetch:async()=>r.res(200)})
  r.heard.requestfinished(newer)
  release()
  await first
  assert.deepEqual([aborted,r.g.failed()],[1,undefined],'control: the replaced page’s answer was withheld, and that trips nothing')
  r.heard.requestfinished(old)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN','the browser has an answer the stop never gave it')
})

// 2. fetchLater (part 3a). The design says the page "has none". The stop's own start-up scripts, run as the browser
// runs them, on a window that has fetchLater.
async function startScripts() {
  const r=made(),scripts=[]
  r.tab.frames=()=>[]
  const context={on() {},pages:()=>[r.tab],async close() {},async route() {},async routeWebSocket() {},
    async addInitScript(fn) {scripts.push(fn)}}
  await guard({...r.w,policy:r.policy},'A').attach(context)
  return scripts
}
const pageAfter=(scripts,ask)=>runInNewContext(scripts.map(fn=>'('+fn+')();').join('')+ask,
  {fetchLater() {return 'left for later'},Worker:function() {},SharedWorker:function() {},RTCPeerConnection:function() {},
    webkitRTCPeerConnection:function() {},WebTransport:function() {}})
test('F541-2 after the stop’s start-up scripts a first look’s page has no fetchLater, whichever way the page asks',async()=>{
  const scripts=await startScripts()
  assert.equal(scripts.length,2,'control: the first look adds its own script')
  assert.equal(pageAfter(scripts,'typeof fetchLater'),'undefined','control: the way W19’s page asks')
  assert.equal(pageAfter(scripts,'"fetchLater" in globalThis'),false,'a page that asks "is it in the window" is told yes, and its call then throws')
})
test('F541-2 control: a page that asks by type leaves nothing for later and runs on',async()=>{
  const scripts=await startScripts()
  assert.equal(pageAfter(scripts,'typeof fetchLater==="function"?fetchLater():"runs on"'),'runs on')
})
test('F541-2 as it stands: a page that asks "in" stops at that statement',async()=>{
  const scripts=await startScripts()
  assert.equal(pageAfter(scripts,'(()=>{try {return "fetchLater" in globalThis?fetchLater():"runs on"} catch(e) {return e.constructor.name}})()'),'runs on')
})
