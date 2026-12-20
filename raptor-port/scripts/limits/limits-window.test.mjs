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

// Round 4. Only the fixture changes for these windows. Hold a picture on the local server,
// expire a particular identity read and let a prompt action finish before returning.
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {privateStore} from './limits-local.mjs'
import {maker,fixtures} from './limits-live-standin.mjs'
import {approve,id} from './fixtures.mjs'
import {visit} from './limits-live.mjs'

const windowsFile=new URL('./fable-fixread-408.test.mjs?windows492',import.meta.url)
const windowsHook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==windowsFile.href) return result
  let source=String(result.source)
  function insert(anchor,replacement) {
    assert.equal(source.split(anchor).length,2,anchor)
    source=source.replace(anchor,()=>replacement)
  }
  insert("import test from 'node:test'",'const test=()=>{}')
  insert('open.admin=()=>admin','open.admin=()=>admin;open.context=a=>contexts.get(a)')
  insert('arrivals.push([actor, req.method, address])',
    'arrivals.push([actor, req.method, address]);if(address===options.picture) return options.hold(res)')
  insert('if (options.expired && name === options.expired)',
    'if (options.expire?.(actor,name) || options.expired && name === options.expired)')
  insert('const handle=keepProfile(src,a,c,g)','await optionsForRun.opened?.(a,g,c);const handle=keepProfile(src,a,c,g)')
  insert('await new Promise(r => setTimeout(r, 600))',
    "await new Promise(r => setTimeout(r, 600));await options.prompt?.(letter)")
  return {...result,source:source+'\nexport {chain,revise,fullFields}'}
}})
const windowsFixture=import(windowsFile.href).finally(()=>windowsHook.deregister())

async function setupWindows(t,member) {
  const {chain,revise,fullFields}=await windowsFixture
  const options={},s=await chain(t,false,options),{w,run}=s
  const folder=mkdtempSync(join(tmpdir(),'limits-windows-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const reopen=()=>privateStore(folder),disk=reopen(),{store}=w,{get,put}=store
  const names=['signins','observations','pins','lookAddress','cBefore']
  store.get=k=>names.includes(k)?disk.get(k):get(k)
  store.put=(k,v)=>{if(names.includes(k)) disk.put(k,v);put(k,v)}
  if(member) {
    await run('signin')
    await run('first-look')
    await run('signin-data')
    const users=w.replies.more.value
    w.replies.more.value=[]
    await run('before-record')
    w.replies.more.value=users
    await run('signin',member)
    await run('signin-data',member)
  }
  function retire(a) {
    const stamps=store.get('signins')
    assert.ok(stamps[a].data)
    delete stamps[a].data
    store.put('signins',stamps)
  }
  // Read every expected record through a new store, even on an unexpected success.
  async function stopped(command,code,letter,status,later=[],retiring) {
    const expected=names.map(k=>store.get(k))
    if(retiring) delete expected[0][retiring].data
    const error=await command().catch(e=>e)
    const saved=reopen()
    assert.deepEqual(names.map(k=>saved.get(k)),expected)
    assert.ok(error instanceof Refusal,error?.message)
    assert.deepEqual([error.code,error.letter,error.status,(error.later??[]).map(x=>[x.code,x.letter,x.status])],
      [code,letter,status,later])
    return error
  }
  async function bind() {
    await approve(w)
    revise(w,'hosts',list=>{list.fields=fullFields})
    assert.ok(reopen().get('pins'))
  }
  return {...s,options,retire,stopped,bind}
}

function tripAdmin(open) {
  const {g,context}=open.admin()
  assert.throws(()=>context.browser,{code:'UNROUTED'})
  assert.equal(g.reason(),'UNROUTED')
}

for(const busy of [false,true])
test('W9 A trips at its own sign-in prompt, load in flight='+busy,{timeout:60000},async t=>{
  const {open,io,options,stopped}=await setupWindows(t)
  let reached=false
  async function prompt() {
    const {page}=open.admin()
    await page.waitForLoadState('networkidle')
    let response
    if(busy) {
      const held=Promise.withResolvers()
      options.picture=maker+'/made-up.png'
      options.hold=held.resolve
      await page.evaluate(address=>{new Image().src=address},options.picture)
      response=await held.promise
    }
    const closed=page.waitForEvent('close')
    try {
      tripAdmin(open)
      await closed
      reached=true
    } finally {response?.end()}
  }
  await stopped(()=>visit(io,new Map(),'signin','A',open,prompt),'UNROUTED','A','FAILED')
  assert.ok(reached)
})

for(const [number,code] of [[10,'UNROUTED'],[11,'UNROUTED'],[14,'REQUEST_UNCERTAIN'],[15,'UNROUTED']])
test('W'+number+' A during B’s assisted sign-in',{timeout:60000},async t=>{
  const {open,options,run,retire,stopped}=await setupWindows(t,'B')
  retire('B')
  let acted
  options.interactive=true
  options.prompt=async a=>{
    assert.equal(a,'B')
    const {page,context}=open.admin()
    if(number===10) {
      const closed=page.waitForEvent('close')
      tripAdmin(open)
      await (acted=Promise.all([closed,open.context('B').close()]))
    } else if(number===15) {
      page.once('request',()=>{acted=context.close()})
    } else {
      options.holdWho=reply=>{
        if(number===11) {
          tripAdmin(open)
          acted=Promise.resolve()
          reply()
        } else acted=context.close().then(reply)
      }
    }
  }
  await stopped(()=>run('observe','B'),code,'A','FAILED',number===10?[['INTERRUPTED','B',undefined]]:[])
  assert.ok(acted,'the chosen point after B signed in was reached')
  await acted
})

// In the bound case the first prompt earns a new sign-in. Expire the second WhoAmI,
// inside the maker check, before that stamp can be saved.
for(const [which,member,closed] of [['a','B','A'],['b','B','B'],['c','B','A'],['c','C','A']])
test('W12'+which+' closing '+closed+' during '+member+' renewal',{timeout:60000},async t=>{
  const {options,run,open,arrivals,retire,stopped,bind}=await setupWindows(t,member)
  const bound=which==='c'
  if(bound) {await bind();retire(member)}
  const target=bound?2:1
  let reads=0,prompts=0,acted=false
  arrivals.length=0
  options.interactive=true
  options.expire=(a,name)=>a===member&&name==='WhoAmI'&&++reads===target
  options.prompt=async a=>{
    assert.equal(a,member)
    if(++prompts!==target) return
    await open.context(closed).close()
    acted=true
  }
  await stopped(()=>run('observe',member),'INTERRUPTED',closed,undefined,[],member)
  assert.deepEqual([acted,prompts,reads],[true,target,target])
  assert.equal(arrivals.filter(([a,,address])=>a===member&&address===fixtures.WhoAmI.url).length,target)
})

test('W13 a trip after the last sign-in step prevents the stamp',async t=>{
  const {open,io,options,stopped}=await setupWindows(t)
  let tripped=false
  options.opened=(_,g)=>{
    const leave=g.leave
    g.leave=async page=>{await leave(page);tripAdmin(open);tripped=true}
  }
  await stopped(()=>visit(io,new Map(),'signin','A',open,async()=>{}),'UNROUTED','A','FAILED')
  assert.ok(tripped)
})

// The member drains after the second inventory, before the admin compares the two.
for(const mode of ['trip','closed','open'])
test((mode==='trip'?'W16':'W17')+' A at B’s last drain, '+mode,{timeout:60000},async t=>{
  const {open,io,options,stopped,run}=await setupWindows(t,'B')
  const inventory=io.inventoryNow
  let reads=0,drained=false
  io.inventoryNow=async partial=>{
    const value=await inventory(partial)
    if(++reads===2&&mode!=='trip') value.table.push({id:id(88),name:'Extra'})
    return value
  }
  options.opened=(a,g)=>{
    if(a!=='B') return
    const drain=g.readStates
    g.readStates=async()=>{
      const result=await drain()
      if(reads===2) {
        if(mode==='trip') tripAdmin(open)
        if(mode==='closed') await open.admin().context.close()
        drained=true
      }
      return result
    }
  }
  const observe=()=>run('observe','B')
  if(mode==='trip') await stopped(observe,'UNROUTED','A','FAILED')
  else await stopped(observe,'UNEXPLAINED_DIFFERENCE','A',undefined,mode==='closed'?[['INTERRUPTED','A',undefined]]:[])
  assert.ok(drained)
})

for(const wording of ['page.goto: Target page, context or browser has been closed',
  'page.goto: net::ERR_ABORTED; maybe frame was detached?'])
test('W18 quiet close mid-command with '+wording,{timeout:60000},async t=>{
  const {open,io,stopped,run}=await setupWindows(t,'B')
  // Close the real window at a quiet point. Supply the two observed messages deterministically.
  const failure=Error(wording)
  io.inventoryNow=async()=>{
    const {page,context}=open.admin()
    await page.waitForLoadState('networkidle')
    await context.close()
    throw failure
  }
  const error=await stopped(()=>run('observe','B'),'INTERRUPTED','A')
  assert.equal(error.cause,failure)
})

test('W19 A closed while B opens, in the browser’s own words',{timeout:60000},async t=>{
  const {open,options,stopped,run}=await setupWindows(t,'B')
  let wording
  options.opened=async(a,g,c)=>{
    if(a!=='B') return
    await open.admin().context.close()
    await c.close()
    await c.newPage().catch(error=>{wording=error.message;throw error})
  }
  await stopped(()=>run('observe','B'),'INTERNAL','B',undefined,[['INTERRUPTED','A',undefined]])
  assert.match(wording,/Target page, context or browser has been closed/)
})
