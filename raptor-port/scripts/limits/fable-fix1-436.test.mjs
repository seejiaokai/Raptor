// Fresh Fable seat, blind read of fix round 1 (98d6389136, chat 436). Made-up values only; nothing leaves 127.0.0.1.
// Run alone: node --test raptor-port/scripts/limits/fable-fix1-436.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { structure } from './limits-guard.mjs'
import { finishSign } from './limits-guard-live.mjs'
import { approve } from './fixtures.mjs'

// The committed fixture of fable-fixread-408.test.mjs, unchanged, loaded as a second copy whose own tests are not
// registered again.
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL('./fable-fixread-408.test.mjs?fablefix1',import.meta.url).href) return r
  return {...r,source:String(r.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {chain,openMaker,checkedTabs,show,outcomeOf,trace}'}
}})
const fixture=import('./fable-fixread-408.test.mjs?fablefix1').finally(()=>hook.deregister())

// N1 (medium) — fix 2(a) retires the data stamp before the renewal's sign-in window opens (limits-live.mjs · liveIO ·
// renew → dataStamp). When he is not there to sign in, the command stops DATA_SIGNIN_NEEDED and its outcome line says
// "run the same command with --signin" (limits-privacy.mjs · outcome). That same command now stops SIGNIN_NEEDED at
// visit · requireSign, before any browser opens: the stamp it needs was retired by a renewal that learned nothing
// about the account. Before the fix the advised command renewed the sign-in with him and finished.
test('fable-fix1-436 N1 the command the DATA_SIGNIN_NEEDED line names still runs',{timeout:90000},async t=>{
  const {chain,outcomeOf}=await fixture
  const options={}
  const {w,run}=await chain(t,true,options)
  w.replies.more.value=[]
  await run('signin')
  await run('first-look')
  await run('signin-data')
  options.expired='WhoAmI'
  assert.equal(await outcomeOf(()=>run('before-record')),'DATA_SIGNIN_NEEDED','control: he was not there to sign in')
  // He does as the line says: the same command with --signin, and this time he presses Continue.
  Object.assign(options,{renew:true,probes:[],interactive:true})
  assert.equal(await outcomeOf(()=>run('before-record')),'DONE',
    'the command the outcome line named stopped before opening a browser')
})

// N2 (low) — the press-free surface check returns surface:'his' to every caller of a kept look, but
// limits-live.mjs · liveIO · outside does not look at it: a dialog showing at the pairing read, the race's release or
// the publishing proof is reported PAIRING (a wrong app), and the guard is not told it is his step.
test('fable-fix1-436 N2 a dialog at the pairing read says HIS_CLICK, not PAIRING',{timeout:90000},async t=>{
  const {checkedTabs,show,outcomeOf}=await fixture
  const s=await checkedTabs(t)
  await s.g.check(s.player)
  assert.equal(await outcomeOf(()=>s.io.outside('A')),'DONE','control: the pairing read passes with no dialog')
  await show(s.player,'alertdialog','Consent')
  assert.equal(await outcomeOf(()=>s.io.outside('A')),'HIS_CLICK')
})

// N3 (low) — limits-guard-live.mjs · browserSource · details returns keptLook's answer unchecked. keptLook answers
// undefined when an interruption ends the look while the surface check is waiting on the page (its own comment), and
// limits-guard.mjs · finishPersonal then reads s.settled of undefined: the stop is a TypeError (outcome INTERNAL), not
// a refusal. policy.expire() here is exactly what the guard's interrupt() does when a tab navigates at that moment.
test('fable-fix1-436 N3 an interruption during the surface check stops finishPersonal with a refusal',{timeout:90000},async t=>{
  const {chain,openMaker,outcomeOf}=await fixture
  const {w,open,io,source}=await chain(t,false)
  await approve(w)
  const {page,policy,g}=await openMaker(io,open,{first:false})
  g.hisClick()
  await source.details('A')
  assert.ok(policy.lookNow(),'control: a look is kept')
  const step=outcomeOf(()=>finishSign(io,'A',true))
  policy.expire()
  assert.equal(await step,'INTERRUPTED')
  assert.ok(page)
})

// N4 (low) — fix 13 refuses the other presses by the spelled member name and exempts check() by the receiver's
// spelling (limits-guard.mjs · structure). A press taken by destructuring, or a locator held in a variable called
// run, still passes outside sessionLook.
const file='limits-guard-live.mjs'
for(const planted of [
  "const run=page.getByRole('checkbox');await run.check()",
  "const {dispatchEvent:d}=page.locator('#copy');await d.call(page.locator('#copy'),'click')",
]) test('fable-fix1-436 N4 structure refuses in observe: '+planted,()=>{
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  const start=source.indexOf('async function observe(')
  const at=source.indexOf('\n',start)
  const line=source.slice(0,at).split('\n').length+1
  assert.deepEqual(structure(file,source),[],'control: the real file passes')
  assert.ok(structure(file,source.slice(0,at)+'\n    '+planted+source.slice(at),null).includes(line),
    'a press other than the two pinned clicks and two Escapes passed the structure check')
})

// Variant of fault 7 that holds (a control, not a finding): he opens the fixture's own Settings panel himself and
// leaves it open. The next inspection stops HIS_CLICK with nothing sent.
test('fable-fix1-436 V1 the panel he left open himself stops the next inspection, nothing sent',{timeout:90000},async t=>{
  const {checkedTabs,outcomeOf,trace}=await fixture
  const s=await checkedTabs(t)
  await s.g.check(s.player)
  await s.page.getByRole('button',{name:'Settings',exact:true}).click()
  const before=await trace(s.page)
  s.arrivals.length=0
  assert.deepEqual([await outcomeOf(()=>s.g.inventory(s.player)),s.arrivals.length],['HIS_CLICK',0])
  assert.deepEqual(await trace(s.page),before)
})
