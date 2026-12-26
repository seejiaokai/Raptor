// c299-b-explore2 v1 (Walker B) — can a member file an input from the Inputs page; what lines come
import * as W from './c299-b-world.mjs'
W.lot('explore2', 'v1')
const { s } = await W.world()
await W.signOut(s)
for (const u of ['us', 'us9']) {
  await W.signIn(s, u)
  await W.go(s, 'inputs')
  await W.shot(s, u + '-inputs')
  const days = await s.page.evaluate(() => [...document.querySelectorAll('[data-icday]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.icday).slice(0, 40))
  W.row('days-' + u, 'RECORD', { n: days.length, days: days.slice(0, 40) })
  const iso = days.find(d => d >= '2026-12-07') || days[10]
  await W.press(s, `[data-icday="${iso}"]`, null, 600)
  await W.press(s, '#icPopAdd', u + '-add', 700)
  W.row('opts-' + u, 'RECORD', { iso, opts: await W.personOptions(s) })
  if (await W.shown(s, '#inpEditCancel')) await W.press(s, '#inpEditCancel', null, 400)
  await W.signOut(s)
}
await W.finish()
