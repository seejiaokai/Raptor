// Close real Chromium windows during assisted sign-in. The fixture serves
// only made-up accounts and replies on the local machine.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {url} from './fixtures.mjs'
import {mark} from './limits-live-standin.mjs'
import {Refusal} from './limits-lib.mjs'

// Give just this fixture copy access to the member windows. Do not depend
// on which of the other tests loaded the original fixture first.
const file=new URL('./fable-fixread-408.test.mjs?window',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  const source=String(result.source).replace("import test from 'node:test'",'const test=()=>{}')
    .replace('open.admin=()=>admin','open.admin=()=>admin;open.context=a=>contexts.get(a)')
  return {...result,source:source+'\nexport {chain}'}
}})
const fixture=import(file.href).finally(()=>hook.deregister())

async function prepareRetry(t,letter='B') {
  const {chain}=await fixture
  const options={}
  const s=await chain(t,false,options)
  const {run,w,open,opened,arrivals}=s
  assert.equal(typeof open.context,'function')
  await run('signin')
  await run('first-look')
  await run('signin-data')
  const users=w.replies.more.value
  w.replies.more.value=[]
  await run('before-record')
  w.replies.more.value=users
  const windows=letter==='C'?['A','B','C']:letter==='B'?['A','B']:['A']
  for(const member of windows.slice(1)) {
    await run('signin',member)
    await run('signin-data',member)
  }
  const {store}=w
  if(letter==='C') {
    await assert.rejects(run('bind'),{code:'NOT_APPROVED'})
    const proposal=store.entries('pending').find(row=>row.kind==='bindings')
    const approval=mark(proposal)
    store.put('given:'+approval.digest,approval)
  }
  const original=store.get('signins')
  assert.ok(original[letter].data)
  const retired=structuredClone(original)
  delete retired[letter].data
  store.put('signins',retired)
  const address=store.get('lookAddress')
  options.interactive=true
  const retry=()=>letter==='C'?run('bind'):run('observe',letter)

  // Wait for both the command and the action at the prompt. Check the
  // stored result before asking which refusal the caller received.
  async function stopAtPrompt(action) {
    let prompted,actionError
    Object.defineProperty(options,'waited',{configurable:true,set(){
      prompted??=action().catch(error=>{actionError=error})
    }})
    opened.length=arrivals.length=0
    const error=await retry().catch(e=>e)
    assert.ok(prompted,'the prompt was reached')
    await prompted
    if(actionError) throw actionError
    delete options.waited
    assert.deepEqual(opened,windows)
    assert.ok(arrivals.some(([a,m,u])=>a===letter&&m==='POST'&&u===url+'/'),'the reply reached the database')
    assert.deepEqual(store.get('signins'),retired)
    assert.equal(store.get('observations')?.[letter],undefined)
    assert.equal(store.get('pins'),undefined)
    assert.equal(store.get('lookAddress'),address)
    return error
  }
  return {open,opened,arrivals,options,store,original,retry,stopAtPrompt}
}

function interrupted(error,letter) {
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.code,error.letter,error.status],['INTERRUPTED',letter,undefined])
}

test('W1 closing only the admin tab interrupts A and a fresh retry restores B',async t=>{
  const s=await prepareRetry(t)
  const error=await s.stopAtPrompt(()=>s.open.admin().page.close())
  interrupted(error,'A')
  s.opened.length=s.arrivals.length=0
  assert.equal((await s.retry()).difference,'unchanged')
  assert.deepEqual(s.opened,['A','B'])
  assert.deepEqual(s.store.get('signins'),s.original)
})

test('W2 an ordinary refusal on A does not replace the interruption',async t=>{
  const {open,stopAtPrompt}=await prepareRetry(t)
  const error=await stopAtPrompt(async()=>{
    const {page,g,context}=open.admin()
    await page.evaluate(()=>fetch('https://elsewhere.invalid/made-up').catch(()=>{}))
    assert.equal(g.reason(),'HOST')
    await context.close()
  })
  interrupted(error,'A')
})

test('W3 when the guard closes A its failure is preserved',async t=>{
  const {open,stopAtPrompt}=await prepareRetry(t)
  const error=await stopAtPrompt(async()=>{
    const {page,g,context}=open.admin()
    const closed=page.waitForEvent('close')
    assert.throws(()=>context.browser,{code:'UNROUTED'})
    assert.equal(g.reason(),'UNROUTED')
    await closed
  })
  assert.ok(error instanceof Refusal,error?.message)
  assert.deepEqual([error.code,error.letter,error.status],['UNROUTED','A','FAILED'])
})

test('W4 closing A during the prompt for C interrupts A and binds nothing',async t=>{
  const {open,stopAtPrompt}=await prepareRetry(t,'C')
  interrupted(await stopAtPrompt(()=>open.admin().context.close()),'A')
})

for(const [id,letter] of [['W5','B'],['W6','A']]) {
  test(id+' closing '+letter+' after its own reply interrupts '+letter,async t=>{
    const {open,stopAtPrompt}=await prepareRetry(t,letter)
    const error=await stopAtPrompt(async()=>{
      const context=open.context(letter)
      await context.pages().at(-1).getByText('Finished').waitFor()
      await context.close()
    })
    interrupted(error,letter)
  })
}

test('W7 B closed during the admin check still gets a refusal naming B',async t=>{
  const {open,options,stopAtPrompt}=await prepareRetry(t)
  let closed
  const error=await stopAtPrompt(async()=>{
    // Release the admin identity reply only after the member window closes.
    options.holdWho=reply=>{closed=open.context('B').close().then(reply)}
  })
  assert.ok(closed,'the admin identity read followed the prompt')
  await closed
  assert.ok(error instanceof Refusal,error?.message)
  assert.equal(error.letter,'B')
})

test('W8 an unrelated prompt error reaches the caller unchanged',async t=>{
  const {options,store,opened,retry}=await prepareRetry(t)
  const before=store.get('signins')
  const address=store.get('lookAddress')
  const failure=Error('made-up failure')
  Object.defineProperty(options,'waited',{set(){throw failure}})
  opened.length=0
  await assert.rejects(retry(),error=>error===failure)
  assert.deepEqual(opened,['A','B'])
  assert.deepEqual(store.get('signins'),before)
  assert.equal(store.get('observations')?.B,undefined)
  assert.equal(store.get('pins'),undefined)
  assert.equal(store.get('lookAddress'),address)
})
