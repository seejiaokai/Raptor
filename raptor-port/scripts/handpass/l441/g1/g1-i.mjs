// g1-i v1: phone F31/A33 finish: pick -> Keep editing, pick -> Discard, member view with the form half-typed
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, users, pick, hit, press, W, row, barSq, badge, openBurger, closeBurger, openPicker, pickRow, map } from './g1-lib.mjs'
say('g1-i v1 PHONE')
const s = await mk({ state: W('g1'), phone: true })
const obs = (id, what) => row('P.' + id, 'OBS', what, [])
const q = () => s.page.evaluate(() => /Discard what you typed\?/.test(document.body.innerText))
const form = () => s.page.evaluate(() => ({ cs: document.querySelector('#accAddCs')?.value ?? null, open: !!document.querySelector('#accAddBlock') && document.querySelector('#accAddBlock').getBoundingClientRect().height > 1 }))
const btn = re => vis(s, 'button').filter({ hasText: re }).first()
try {
  await signIn(s, 'hunter'); await users(s); await sleep(500)
  await hit(s, '#accAddOpen', 500); await s.page.fill('#accAddCs', 'Probe3'); await s.page.fill('#accAddIni', 'PD')
  // pick 149 -> question -> Keep editing
  await openPicker(s); await press(s, pickRow(s, 149), 'i-pick149', 800); obs('pick-question', J({ q: await q(), bar: await barSq(s) }))
  await press(s, btn(/^Keep editing/), 'i-keep', 700); await closeBurger(s); obs('after-keep', J({ bar: await barSq(s), form: await form() }))
  // pick 149 -> Discard
  await openPicker(s); await press(s, pickRow(s, 149), 'i-pick149b', 800)
  await press(s, btn(/^Discard/), 'i-discard', 1000); await closeBurger(s); obs('after-discard', J({ bar: await barSq(s), form: await form() }))
  await users(s); obs('149-users', J({ addForm: (await map(s)).toks.includes('ADDFORM'), probe: (await map(s)).toks.filter(k => /Probe3/.test(k)) }))
  // back to 142, half-typed again, member view
  await openPicker(s); await press(s, pickRow(s, 142), 'i-pick142', 900); await closeBurger(s); await users(s)
  await hit(s, '#accAddOpen', 500); await s.page.fill('#accAddCs', 'Probe4'); await s.page.fill('#accAddIni', 'PE')
  await openBurger(s); await press(s, btn(/Switch to the member view/), 'i-memberview', 900)
  obs('member-view-question', J({ q: await q(), badge: await badge(s) }))
  await press(s, btn(/^Keep editing/), 'i-member-keep', 700); await closeBurger(s); obs('member-keep', J({ badge: await badge(s), form: await form() }))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'i-error').catch(() => {}) } finally { await done(s); await closeAll() }
