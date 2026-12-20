// Security seat, fix round 3 (chat 456). Proofs only; nothing reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {url} from './fixtures.mjs'
import {Refusal} from './limits-lib.mjs'
import {structure} from './limits-guard.mjs'

// --- X1 (low). limits-live.mjs · visit · inWindow reads the guard's LAST reason. After the guard
// fails (reason UNROUTED, its window closing), a WebSocket the page opens before the close lands
// sets reason to OBSERVE_ONLY (limits-guard.mjs · attach · the socket handler has no `closed` check),
// so the stop reads INTERRUPTED A — "the window was closed" — not FAILED UNROUTED A.
const file=new URL('./fable-fixread-408.test.mjs?security-fix3',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  const source=String(result.source).replace("import test from 'node:test'",'const test=()=>{}')
    .replace('open.admin=()=>admin','open.admin=()=>admin;open.context=a=>contexts.get(a)')
  return {...result,source:source+'\nexport {chain}'}
}})
const fixture=import(file.href).finally(()=>hook.deregister())

// The same preparation as limits-window.test.mjs (W1–W8), for member B.
async function prepareRetry(t) {
  const {chain}=await fixture
  const options={}
  const {run,w,open,opened,arrivals}=await chain(t,false,options)
  await run('signin')
  await run('first-look')
  await run('signin-data')
  const users=w.replies.more.value
  w.replies.more.value=[]
  await run('before-record')
  w.replies.more.value=users
  await run('signin','B')
  await run('signin-data','B')
  const {store}=w
  const retired=structuredClone(store.get('signins'))
  delete retired.B.data
  store.put('signins',retired)
  options.interactive=true
  async function stopAtPrompt(action) {
    let prompted,actionError
    Object.defineProperty(options,'waited',{configurable:true,set(){
      prompted??=action().catch(error=>{actionError=error})
    }})
    opened.length=arrivals.length=0
    const error=await run('observe','B').catch(e=>e)
    assert.ok(prompted,'the prompt was reached')
    await prompted
    if(actionError) throw actionError
    delete options.waited
    assert.ok(arrivals.some(([a,m,u])=>a==='B'&&m==='POST'&&u===url+'/'),'the reply reached the database')
    assert.deepEqual(store.get('signins'),retired)
    return error
  }
  return {open,stopAtPrompt}
}

test('X1 a guard failure on A stays a failure when the page opens a socket before the close',async t=>{
  const {open,stopAtPrompt}=await prepareRetry(t)
  let after
  const error=await stopAtPrompt(async()=>{
    const {page,g,context}=open.admin()
    // The guard fails (as in W3) in the moment between the page opening a socket and the guard's
    // socket handler running: the real portal opens its own sockets, so this moment is ordinary.
    const closed=page.waitForEvent('close')
    // The page opens a socket 20 ms from now. Node is held busy for 300 ms (no timer, no I/O), so the
    // browser's socket notice is already waiting when the guard fails; Node then reads it in order.
    await page.evaluate(()=>{setTimeout(()=>{new WebSocket('wss://elsewhere.invalid/')},20)})
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,300)
    assert.throws(()=>context.browser,{code:'UNROUTED'})
    assert.equal(g.reason(),'UNROUTED')
    await closed
    after=g.reason()
  })
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.code,error.letter,error.status,after],['UNROUTED','A','FAILED','OBSERVE_ONLY'],
    'the guard failed and closed A itself, but the stop reads '+error.code+' (the guard\'s reason became '+after+')')
})

// --- X2 (low, a test gap). limits-guard.mjs · approvedParts refuses a declaration out of the table's
// order or repeated (`index<=lastIndex`). Nothing in the suite holds that rule: with it reduced to
// `index<0`, limits-approved and every reader proof stay green. This test holds it.
test('X2 two whole declarations swapped keep their fingerprints and are still refused',()=>{
  const source=readFileSync(new URL('./limits-guard-live.mjs',import.meta.url),'utf8')
  const a=source.indexOf('\nconst sessions=new WeakMap()'),b=source.indexOf('\nfunction profile(io,letter)')
  const c=source.indexOf('\nexport function profileAt(')
  assert.ok(a>0&&b>a&&c>b)
  // Each part runs from the end of the declaration before it, so the comment above `sessions` moves with it.
  const start=source.lastIndexOf('}',a)+1
  const swapped=source.slice(0,start)+source.slice(b,c)+source.slice(start,b)+source.slice(c)
  assert.equal(swapped.length,source.length)
  assert.deepEqual(structure('limits-guard-live.mjs',swapped,null),[],'control: the lists alone pass the swap')
  assert.notDeepEqual(structure('limits-guard-live.mjs',swapped),[],'a reordered file passed the approved table')
})
