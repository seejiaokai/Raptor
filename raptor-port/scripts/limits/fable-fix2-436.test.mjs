// Fresh Fable seat, blind read of fix round 2 (f770510e1e, chat 436). Made-up values only; nothing leaves 127.0.0.1.
// Run alone: node --test raptor-port/scripts/limits/fable-fix2-436.test.mjs
// F1 is the one finding (it fails on f770510e1e). V1–V6 are variants that hold (controls).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { structure } from './limits-guard.mjs'
import { visit } from './limits-live.mjs'
import { approve, url } from './fixtures.mjs'
import { fixtures } from './limits-live-standin.mjs'

// The committed fixture of fable-fixread-408.test.mjs, unchanged, as a private copy whose tests are not registered.
const name='./fable-fixread-408.test.mjs?fablefix2'
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL(name,import.meta.url).href) return r
  return {...r,source:String(r.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {chain,openMaker,checkedTabs,show,outcomeOf,trace,revise,fullFields}'}
}})
const fixture=import(name).finally(()=>hook.deregister())
const signedIn=arrivals=>arrivals.filter(([,method,address])=>method==='POST'&&address===url+'/').map(([a])=>a)
const identities=(arrivals,letter)=>arrivals.filter(([a,,address])=>a===letter&&address===fixtures.WhoAmI.url).length

async function start(t,record=true) {
  const {chain}=await fixture
  const options={}
  const s=await chain(t,false,options)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  const more=s.w.replies.more
  const users=more.value
  more.value=[]
  if(record) {
    await s.run('before-record')
    more.value=users
  }
  return {...s,store:s.w.store,options}
}
function retire(store,letter) {
  const original=store.get('signins')
  assert.ok(original[letter].data)
  store.put('signins',{...original,[letter]:{maker:original[letter].maker}})
  return original
}
function clear(s) {
  s.arrivals.length=0
  s.opened.length=0
  s.options.waited=false
}

// F1 (low) — finding 6's sixth rule (limits-guard.mjs · structure: inside sessionLook a plain function call must be
// one of ten named helpers) looks only at a callee that is a bare name. The same helper called through a comma
// expression, a conditional, a tagged template or `new` passes, so `await helper(page)` is refused (D27) and
// `await (0,helper)(page)` is not.
const file='limits-guard-live.mjs'
for(const planted of ['await (0,observePages)(io,letter)','await (letter?observePages:observePages)(io,letter)',
  'observePages`x`','new observePages(io,letter)']) test('fable-fix2-436 F1 structure refuses in sessionLook: '+planted,()=>{
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  const start=source.indexOf('async function sessionLook(')
  const at=source.indexOf('\n',start)
  const line=source.slice(0,at).split('\n').length+1
  assert.deepEqual(structure(file,source),[],'control: the real file passes')
  assert.ok(structure(file,source.slice(0,at)+'\n    await observePages(io,letter)'+source.slice(at),null).includes(line),
    'control: the bare call is refused')
  assert.ok(structure(file,source.slice(0,at)+'\n    '+planted+source.slice(at)).includes(line),
    'a helper outside the ten named ones was called inside sessionLook and passed the structure check')
})

// V1 — the order's doubt 2, the case R9 leaves out: a bound member's assisted retry (finishPersonal, the admin's
// session, the member's session, checkMaker, then the stamp).
test('fable-fix2-436 V1 bound observe B --signin earns B\'s stamp after B\'s own database answer',{timeout:120000},async t=>{
  const s=await start(t)
  await s.run('signin','B')
  await s.run('signin-data','B')
  await approve(s.w)
  const {revise,fullFields}=await fixture
  revise(s.w,'hosts',list=>list.fields=fullFields)
  const original=retire(s.store,'B')
  clear(s)
  await assert.rejects(s.run('observe','B'),{code:'SIGNIN_NEEDED'})
  assert.deepEqual(signedIn(s.arrivals),[])
  clear(s)
  s.options.interactive=true
  const atWrite=[]
  const put=s.store.put
  s.store.put=(key,value)=>{
    if(key==='signins'&&value.B.data) atWrite.push(identities(s.arrivals,'B'))
    put(key,value)
  }
  const result=await s.run('observe','B')
  assert.equal(result.difference,'unchanged')
  assert.deepEqual(s.opened,['A','B'])
  assert.deepEqual(signedIn(s.arrivals),['B'])
  assert.equal(atWrite.length,1)
  assert.ok(atWrite[0]>=1,'the stamp came back before B\'s database answered who it is')
  assert.deepEqual(s.store.get('signins'),original)
})

// V2 — the assisted sign-in stops midway: the database session has expired, he is asked (twice: the assisted step,
// then its one renewal) and presses Enter without signing in. The stamp must stay maker-only, an ordinary retry must
// still stop before any window, and a later assisted retry he does finish must end DONE.
test('fable-fix2-436 V2 an assisted sign-in he leaves unfinished keeps no stamp and can be tried again',{timeout:120000},async t=>{
  const s=await start(t,false)
  const original=retire(s.store,'A')
  clear(s)
  Object.assign(s.options,{expired:'WhoAmI',renew:true,probes:[]})
  const handles=[]
  const open=async(a,o)=>{const h=await s.open(a,o);handles.push(h);return h}
  let asked=0
  const {outcomeOf}=await fixture
  const code=await outcomeOf(()=>visit(s.io,new Map(),'before-record','A',open,async()=>{asked++},['--signin']))
  for(const h of handles) await h.close()
  assert.equal(code,'DATA_SIGNIN_NEEDED')
  assert.equal(asked,2)
  assert.deepEqual(s.opened,['A'])
  assert.deepEqual(signedIn(s.arrivals),[])
  assert.deepEqual(s.store.get('signins').A,{maker:original.A.maker})
  clear(s)
  await assert.rejects(s.run('before-record'),{code:'SIGNIN_NEEDED'})
  assert.deepEqual([s.arrivals,s.opened],[[],[]])
  s.options.interactive=true
  await s.run('before-record')
  assert.deepEqual(signedIn(s.arrivals),['A'])
  assert.deepEqual(s.store.get('signins'),original)
})

// V3 — nearest variant of finding 3: the full check stops at the address rule, before the page is read.
test('fable-fix2-436 V3 a full check stopped at the address rule ends the look',{timeout:120000},async t=>{
  const {checkedTabs,trace,outcomeOf}=await fixture
  const {w,g,page,player,arrivals}=await checkedTabs(t)
  const before=await trace(page)
  const state=w.store.get('state')
  w.store.put('state',{...state,pin:state.pin.replace(/.$/,c=>c==='0'?'1':'0')})
  arrivals.length=0
  const code=await outcomeOf(()=>g.check(player))
  w.store.put('state',state)
  assert.equal(code,'ENVIRONMENT')
  assert.equal(arrivals.length,0)
  await g.check(player)
  assert.deepEqual(await trace(page),{clicks:[...before.clicks,'Settings','Session details'],
    keys:[...before.keys,'Escape','Escape'],copies:0})
})

// V4 — the design's doubt 3: outside() stops HIS_CLICK without telling the guard. Nothing may be read or sent on
// the strength of the earlier check, and a later full check must look afresh.
test('fable-fix2-436 V4 after HIS_CLICK at the pairing read the old check permits nothing',{timeout:120000},async t=>{
  const {checkedTabs,show,outcomeOf,trace}=await fixture
  const s=await checkedTabs(t)
  await s.g.check(s.player)
  const before=await trace(s.page)
  await show(s.player,'alertdialog','Consent')
  assert.equal(await outcomeOf(()=>s.io.outside('A')),'HIS_CLICK')
  await s.player.evaluate(()=>document.getElementById('owner').remove())
  s.arrivals.length=0
  assert.equal(await outcomeOf(()=>s.g.inventory(s.player)),'ACCOUNT')
  assert.equal(s.arrivals.length,0)
  assert.equal(await outcomeOf(()=>s.io.outside('A')),'INTERRUPTED')
  await s.g.check(s.player)
  assert.deepEqual((await trace(s.page)).clicks,[...before.clicks,'Settings','Session details'])
  assert.equal(await outcomeOf(()=>s.io.outside('A')),'DONE')
})

// V5 — nearest variant of finding 5: the look ends during the surface check inside session().
test('fable-fix2-436 V5 a look ended during session\'s surface check stops with a refusal, nothing sent',{timeout:120000},async t=>{
  const {chain,openMaker,outcomeOf}=await fixture
  const {io,open,source,arrivals}=await chain(t,false)
  const {policy}=await openMaker(io,open)
  await source.details('A')
  assert.ok(policy.lookNow(),'control: a look is kept')
  arrivals.length=0
  const step=outcomeOf(()=>io.confirmAddress())
  policy.expire()
  assert.equal(await step,'INTERRUPTED')
  assert.equal(arrivals.filter(x=>x[2].startsWith(url+'/')).length,0)
})

// V6 — other spellings near finding 6 that are refused.
test('fable-fix2-436 V6 structure refuses these other spellings',()=>{
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  const passed=[]
  for(const [owner,planted] of [
    ['sessionLook','await (observePages)(io,letter)'],
    ['sessionLook','await observePages?.(io,letter)'],
    ['sessionLook','await [observePages][0](io,letter)'],
    ['sessionLook','await (async()=>observePages(io,letter))()'],
    ['sessionLook','const alias=run;alias.check()'],
    ['observe',"await page.getByRole('radio')['check']()"],
    ['observe',"const c='check';await page.getByRole('radio')[c]()"],
    ['observe','const {guard}=p;await guard.check(page)'],
  ]) {
    const start=source.indexOf('async function '+owner+'(')
    const at=source.indexOf('\n',start)
    const line=source.slice(0,at).split('\n').length+1
    if(!structure(file,source.slice(0,at)+'\n    '+planted+source.slice(at),null).includes(line)) passed.push(owner+': '+planted)
  }
  assert.deepEqual(passed,[])
})
