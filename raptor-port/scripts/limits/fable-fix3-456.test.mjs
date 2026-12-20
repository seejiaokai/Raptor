// Fresh Fable seat, blind read of fix round 3 (f5d400f789, chat 456). Made-up values only; nothing leaves 127.0.0.1.
// Run alone: node --test raptor-port/scripts/limits/fable-fix3-456.test.mjs
// P1, P2a, P2b, P3 and P4 are findings (each fails on f5d400f789). C1 and C2 are variants that hold (controls).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { mark, maker } from './limits-live-standin.mjs'
import { Refusal } from './limits-lib.mjs'
import { structure } from './limits-guard.mjs'

// The committed fixture of fable-fixread-408.test.mjs as a private copy whose tests are not registered. Three
// additions, all in the test's own stand-in: the member windows (as limits-window.test.mjs adds), an action at the
// prompt of a maker sign-in, and one reply the stand-in server holds back.
const file=new URL('./fable-fixread-408.test.mjs?fablefix3',import.meta.url)
const swap=(source,from,to)=>{
  assert.ok(source.includes(from),'fixture anchor missing: '+from)
  return source.replace(from,()=>to)
}
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  let source=swap(String(result.source),"import test from 'node:test'",'const test=()=>{}')
  source=swap(source,'open.admin=()=>admin','open.admin=()=>admin;open.context=a=>contexts.get(a)')
  source=swap(source,"if(op !== 'signin-data' && !options.interactive) return",
    "if(options.atPrompt) await options.atPrompt(letter)\n        if(op !== 'signin-data' && !options.interactive) return")
  source=swap(source,'arrivals.push([actor, req.method, address])',
    "arrivals.push([actor, req.method, address])\n    if(options.heldAddress&&address===options.heldAddress) {options.held=()=>res.end();return}")
  return {...result,source:source+'\nexport {chain}'}
}})
const fixture=import(file.href).finally(()=>hook.deregister())

async function start(t) {
  const {chain}=await fixture
  const options={}
  const s=await chain(t,false,options)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  const users=s.w.replies.more.value
  s.w.replies.more.value=[]
  await s.run('before-record')
  s.w.replies.more.value=users
  return {...s,options,store:s.w.store}
}
// The retired data stamp of limits-window.test.mjs · prepareRetry, for B (observe) or C (bind).
async function retired(t,letter='B') {
  const s=await start(t)
  for(const member of letter==='C'?['B','C']:['B']) {
    await s.run('signin',member)
    await s.run('signin-data',member)
  }
  if(letter==='C') {
    await assert.rejects(s.run('bind'),{code:'NOT_APPROVED'})
    const approval=mark(s.store.entries('pending').find(row=>row.kind==='bindings'))
    s.store.put('given:'+approval.digest,approval)
  }
  const stamps=structuredClone(s.store.get('signins'))
  delete stamps[letter].data
  s.store.put('signins',stamps)
  s.options.interactive=true
  return {...s,stamps}
}
// Run the command; at its prompt do the action; hand back what the command threw.
async function atPrompt(s,command,action) {
  let acted,actionError
  Object.defineProperty(s.options,'waited',{configurable:true,set(){
    acted??=action().catch(error=>{actionError=error})
  }})
  const error=await command().catch(e=>e)
  assert.ok(acted,'the prompt was reached')
  await acted
  if(actionError) throw actionError
  delete s.options.waited
  return error
}
// One picture the read policy lets through, whose reply the stand-in holds: a load in flight.
async function inFlight(s,tab,address) {
  s.options.heldAddress=address
  await tab.evaluate(a=>{new Image().src=a},address)
  const until=Date.now()+5000
  while(!s.options.held&&Date.now()<until) await new Promise(r=>setTimeout(r,25))
  assert.ok(s.options.held,'control: the picture reached the stand-in and is held there')
}

// P1 (medium) — limits-live.mjs · visit · inWindow reads the guard's failure from handle.reason(), which is the
// code of the LAST refused request, not a failure mark. A's guard fails during B's prompt ("An unchecked request
// left the browser. Stop and tell the owner.") and closes A itself; a load of A that was in flight at that moment
// dies with the window, and the route's catch (limits-guard.mjs · createGuard · route) overwrites the reason with
// REQUEST. The stop then reads STOPPED INTERRUPTED A — "you closed A's window" — and the guard's failure is in no
// outcome line. W3 shows the same failure with nothing in flight: FAILED UNROUTED A.
test('fable-fix3-456 P1 the guard\'s own failure is still FAILED when one of A\'s loads was in flight',{timeout:120000},async t=>{
  const s=await retired(t)
  let after
  const error=await atPrompt(s,()=>s.run('observe','B'),async()=>{
    const {page,g,context}=s.open.admin()
    await inFlight(s,page,maker+'/made-up.png')
    const closed=page.waitForEvent('close')
    assert.throws(()=>context.browser,{code:'UNROUTED'})
    assert.equal(g.reason(),'UNROUTED','control: the guard failed')
    await closed
    // The dead load's own error reaches the guard a moment after the close.
    const settle=Date.now()+3000
    while(g.reason()==='UNROUTED'&&Date.now()<settle) await new Promise(r=>setTimeout(r,25))
    after=g.reason()
    s.options.held()
  })
  assert.equal(after,'REQUEST','control: the last refusal code replaced the failure')
  assert.deepEqual(s.store.get('signins'),s.stamps,'control: the stamp stays retired')
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.letter,error.status,['UNROUTED','REQUEST_UNCERTAIN'].includes(error.code)],['A','FAILED',true],
    'the guard closed A after an unchecked access, and the stop says he interrupted it: '+error.code)
})

// P2 (low) — the same owner action as W5 and W6 (he closes the window the prompt is about) is INTERRUPTED only
// where the first touch after the prompt is a raw library call inside inWindow.
// P2a: at the maker sign-in (`signin`, the sitting's first prompt) the first page touch is the look, inside
// finishSign; the look turns the closed window into its own code before inWindow could see it.
for(const letter of ['A','B']) test('fable-fix3-456 P2a '+letter+'\'s own window closed at the maker sign-in prompt interrupts '+letter,{timeout:120000},async t=>{
  let s
  if(letter==='A') {
    const options={}
    s={...await (await fixture).chain(t,false,options),options}
  } else s=await start(t)
  const before=structuredClone(s.w.store.get('signins'))
  let closed
  s.options.atPrompt=async()=>{
    const context=s.open.context(letter)
    await context.pages()[0].waitForLoadState('networkidle')
    await new Promise(r=>setTimeout(r,500))
    closed=context.close()
    await closed
  }
  const error=await s.run('signin',letter).catch(e=>e)
  assert.ok(closed,'the prompt was reached')
  assert.deepEqual(s.w.store.get('signins'),before,'control: no stamp was earned')
  assert.ok(error instanceof Refusal,'a raw browser error: '+error?.message)
  assert.deepEqual([error.code,error.letter,error.status],['INTERRUPTED',letter,undefined],
    'his closed window is reported as a fault of the Session details look')
})
// P2b: at the database sign-in the first touch is the guard's readStates. One load of the sign-in page in flight
// when he closes the window never ends; readStates waits its 10 seconds and reports the guard's own failure.
test('fable-fix3-456 P2b B closed during its own database sign-in with one load in flight interrupts B',{timeout:120000},async t=>{
  const s=await retired(t)
  const error=await atPrompt(s,()=>s.run('observe','B'),async()=>{
    const context=s.open.context('B')
    const tab=context.pages().at(-1)
    await tab.getByText('Finished').waitFor()
    await inFlight(s,tab,'https://signin.invalid/made-up.png')
    await context.close()
    s.options.held()
  })
  assert.deepEqual(s.store.get('signins'),s.stamps,'control: the stamp stays retired')
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.code,error.letter,error.status],['INTERRUPTED','B',undefined],
    'his closed window is reported as the guard\'s failure')
})

// C1 (holds) — the same close for another member: B closed during C's prompt in bind is caught when the prompt returns.
test('fable-fix3-456 C1 B closed during the prompt for C still gets a refusal naming B, nothing bound',{timeout:120000},async t=>{
  const s=await retired(t,'C')
  const error=await atPrompt(s,()=>s.run('bind'),()=>s.open.context('B').close())
  assert.ok(error instanceof Refusal,'a raw browser error: '+error?.message)
  assert.deepEqual([error.code,error.letter],['INTERRUPTED','B'])
  assert.equal(s.store.get('pins'),undefined)
  assert.deepEqual(s.store.get('signins').B,s.stamps.B)
})

// C1 control: leave B open but show two boxes when the next look opens Session details.
test('C1 control an unreadable box in B’s open window still stops with LOOK_BOX B',{timeout:120000},async t=>{
  const s=await retired(t,'C')
  let page
  const error=await atPrompt(s,()=>s.run('bind'),async()=>{
    page=s.open.context('B').pages()[0]
    await page.evaluate(()=>{
      document.querySelector('#details').addEventListener('click',()=>{
        const copy=document.querySelector('#box').cloneNode(true)
        copy.hidden=false
        document.body.append(copy)
      })
    })
  })
  assert.ok(page)
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.code,error.letter,error.status,error.later??[]],['LOOK_BOX','B',undefined,[]])
  assert.equal(s.store.get('pins'),undefined)
  assert.deepEqual(s.store.get('signins').B,s.stamps.B)
})

// C2 (holds) — W1's stop by the stand-in's own log, not the harness's word: after A's tab closes nothing more
// arrives from A, and no window is opened again.
test('fable-fix3-456 C2 after A\'s tab closes the stand-in hears nothing more from A and no window reopens',{timeout:120000},async t=>{
  const s=await retired(t)
  s.opened.length=0
  let from
  const error=await atPrompt(s,()=>s.run('observe','B'),async()=>{
    await s.open.admin().page.close()
    from=s.arrivals.length
  })
  assert.deepEqual([error.code,error.letter,error.status],['INTERRUPTED','A',undefined])
  assert.deepEqual(s.opened,['A','B'])
  assert.deepEqual(s.arrivals.slice(from).filter(([actor])=>actor==='A'),[])
  assert.ok(s.arrivals.slice(from).every(([,method,address])=>method==='GET'||address.endsWith('.invalid/')),
    'after the close only B\'s own reply and page loads arrive')
})

// P4 (low, a test gap) — limits-guard.mjs · approvedParts refuses a whole declaration moved to another place (its
// order rule: the build's own addition to the design). No test moves one: with the rule removed, every test of
// limits-approved.test.mjs (T1–T7) still passes. This runs a private copy of that file against a private copy of
// the guard with the rule removed.
test('fable-fix3-456 P4 T1–T7 notice when the order rule is removed',async()=>{
  const collected=[]
  globalThis.fableFix3Tests=collected
  const guardCopy=new URL('./limits-guard.mjs?fablefix3-order',import.meta.url)
  const testsCopy=new URL('./limits-approved.test.mjs?fablefix3-order',import.meta.url)
  const mutate=registerHooks({load(u,c,next){
    const result=next(u,c)
    if(u===guardCopy.href) return {...result,source:swap(String(result.source),'if(index<=lastIndex) report(from,end)','if(false) report(from,end)')}
    if(u!==testsCopy.href) return result
    let source=swap(String(result.source),"import test from 'node:test'",
      'const test=(name,run)=>globalThis.fableFix3Tests.push([name,run])')
    source=swap(source,"from './limits-guard.mjs'","from './limits-guard.mjs?fablefix3-order'")
    return {...result,source}
  }})
  const {structure:withoutRule}=await import(guardCopy.href)
  await import(testsCopy.href).finally(()=>mutate.deregister())
  delete globalThis.fableFix3Tests
  const name='limits-guard-live.mjs'
  const source=readFileSync(new URL(name,import.meta.url),'utf8')
  const a=source.indexOf('\nfunction profile(io,letter) {'),b=source.indexOf('\nexport function profileAt('),
    c=source.indexOf('\nexport function keepProfile(')
  assert.ok(a>=0&&b>a&&c>b)
  const moved=source.slice(0,a)+source.slice(b,c)+source.slice(a,b)+source.slice(c)
  assert.notDeepEqual(structure(name,moved),[],'control: two declarations that changed places are refused today')
  assert.deepEqual(structure(name,moved,null),[],'control: the lists pass it')
  assert.deepEqual(withoutRule(name,moved),[],'control: only the order rule refuses it')
  assert.equal(collected.length,112,'control: all of T1–T7 were collected')
  const noticed=[]
  for(const [title,run] of collected) try {await run()} catch {noticed.push(title)}
  assert.notDeepEqual(noticed,[],'every test of limits-approved.test.mjs passes with the order rule removed')
})

// P3 (medium, the design) — the table approves limits-guard-live.mjs only. limits-guard.mjs holds the same pages
// and keeps the lists alone, so round 2's spellings (S3 a–b, the indirect eval) and even the plain call of the
// live file's button presser pass there unchanged. `leave` is on the first look's own path
// (limits-guard-live.mjs · finishSign -> the guard's leave).
const guardFile='limits-guard.mjs'
const guardSource=readFileSync(new URL(guardFile,import.meta.url),'utf8')
function plantGuard(owner,line) {
  const start=guardSource.indexOf('  async function '+owner+'(')
  assert.ok(start>=0,'no '+owner)
  const at=guardSource.indexOf('\n',start)
  return {line:guardSource.slice(0,at).split('\n').length+1,text:guardSource.slice(0,at)+'\n'+line+guardSource.slice(at)}
}
const swatch="page.getByRole('radio',{name:'Dark',exact:true})"
for(const planted of ['{const swatch='+swatch+';await swatch[`check`]()}',
  "{const swatch="+swatch+";await swatch['che'+'ck']()}",
  "{const out=page.getByRole('button',{name:'Sign out',exact:true});const k='cli'+'ck';await out[k]()}",
  "await submit(page,null,false,{control:'publish'})",
  "(0,eval)('1')",
]) test('fable-fix3-456 P3 structure refuses in the guard\'s leave: '+planted,()=>{
  assert.deepEqual(structure(guardFile,guardSource),[],'control: the real file passes')
  const direct=plantGuard('leave','    await '+swatch+'.check()')
  assert.ok(structure(guardFile,direct.text,null).includes(direct.line),'control: the plain press is refused')
  const {line,text}=plantGuard('leave','    '+planted)
  assert.ok(structure(guardFile,text).includes(line),'round 2\'s spelling passed the structure check one file over')
})
