/* walker B: Astra 12's control — Unpublish pressed with NO window open: does one press withdraw, or does it arm first?
   (tells whether the first press with the window open was taken by closing the window) */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, openAir, closeAir, dayAir } = T
const SIZE = process.env.SIZE || 'D'
log('tf-walk-B-probe-unpub v1', SIZE)
const { b, p } = await L.world(SIZE)
p._scen = 'A12c'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await T.setTraffic(p, 3, 0, ['C ORIG']); await L.publishDay(p, 3)
await T.setTraffic(p, 3, 0, ['C AL1']); log('AL1', (await L.publishAL(p, 3)).st)
for (let i = 0; i < 2; i++) {
  const un = p.locator('#eWeek [data-unpub="3"]').filter({ visible: true }).first()
  await un.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 200)
  const label = (await un.textContent()).trim(), title = await un.getAttribute('title')
  await un.click(); await L.wait(p, 700)
  const after = p.locator('#eWeek [data-unpub="3"]').filter({ visible: true }).first()
  log('press', i, { label, title, state: await L.dayState(p, 3), note: await L.note(p), now: (await after.count()) ? (await after.textContent()).trim() : 'gone', pic: await pic(p, 'A12c', `nowindow-press${i}`, '#eWeek section.day[data-day="3"] .day-head', 10) })
  if ((await L.dayState(p, 3)).als.length === 0) break
}
log('errors', p.errs)
await b.close()
