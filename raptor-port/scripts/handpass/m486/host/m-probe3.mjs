// m-probe3 v1 (chat 488, 20 Dec 26) - the last of the route, on the build joined with the guard branch: a holiday declared
// over work already filed, so that the OIL list opens by itself, on the desktop and by the phone's own door.
// READS only: no line here is a verdict on the app. Run by booked places (docs/shipping-steps.md, The checks):
//   WALK_PORT=4600 WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-probe3.mjs
import * as L from './m-more.mjs'
import { addPerson, tickOn } from './m-world.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep } = L
say('m-probe3 v1')
const t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000) + 's'
let bad = 0
const lane = async (name, opener, fn) => {
  const s = await opener()
  try { await fn(s) } catch (e) { bad++; say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs), secs()); await L.done(s)
}
const TUE = '2026-07-21', CELL = L.cell
const lists = async (s, at) => say('  OIL list', at, J(await L.oil(s)))

await lane('world', () => L.open(), async s => {
  await L.signIn(s, 'saber')
  await L.adminCat(s, 'Squadrons'); await L.hit(s, '#sqNew', 500)
  await s.page.fill('#sqNewNum', '150'); await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' }); await L.hit(s, '#sqNewSave', 700)
  await L.users(s); await sleep(400); await L.setLines(s, 'Hunter', { 149: 'plan', 150: 'view' })
  say('lark', await addPerson(s, { cs: 'Lark', ini: 'LK', seat: 'Pilot', iso: L.ISO.fri }))
  say('ticks', J([await tickOn(s, 'Saber', 'sched'), await tickOn(s, 'Hunter', 'sched')]))
  /* two 149 men's duty on a working Tuesday: nothing to ask yet */
  await L.war(s, '149'); say('picked', J(await L.pickDays(s, CELL('kes9', TUE), CELL('osp9', TUE))))
  await L.fileFor(s, 'OD'); await lists(s, 'after filing on a working day'); await shot(s, 'p3-filed')
  await L.saveWorld(s, 'probe3')
})
const W = L.world('probe3')
const run = who => async s => {
  await L.signIn(s, 'hunter'); await L.war(s, '149'); await shot(s, who + '-before')
  await L.holiday(s, TUE, 'Probe Day'); await lists(s, 'opened by itself'); await shot(s, who + '-holiday')
  await L.oilPress(s, 'yesall'); await lists(s, 'yes to all'); await L.oilPress(s, 'save'); await lists(s, 'saved'); await shot(s, who + '-saved')
  say('bell', J(await L.bellNow(s)))
}
await Promise.all([lane('desk', () => L.open({ state: W }), run('p3-desk')), lane('phone', () => L.open({ state: W, phone: true }), run('p3-phone'))])
await L.closeAll(); say('done', secs())
await finishWalk(bad ? 1 : 0)
