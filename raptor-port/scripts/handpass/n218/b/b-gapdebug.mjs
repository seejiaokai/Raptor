// b-gapdebug v1 - walker B: what closes Hunter's typed add form at 00:00:00.3 before the app's 00:00:01 wake (F-S8's
// set-up found the form already closed). The clock stepped by pauseAt to 23:59:59.900, then 00:00:00.000, .100, .300,
// reading the form, the bar, the badge and the note log at each; pictures at each step. Move PLANTED as in b-walk.
import { world, mk, open, signIn, plantMove, unitIdOf, adminCat, press, pic, formNow, noteNow, nlog, barSq, badge, FACT, say, closeAll, sleep, T } from './b-lib.mjs'
say('b-gapdebug v1')
const W = await world()
const s = await mk('d', { storageState: W })
await open(s)
await plantMove(s, { pid: 'prowler', from: 'u142', to: await unitIdOf(s, 150) })
await signIn(s, 'ad2')
await adminCat(s, 'Users')
await press(s, '#accAddOpen', null, 600)
await press(s, '#accAddCs', null, 200); await s.page.keyboard.type('Bandit')
/* the app's own timers: how many are waiting, and when (read off the installed clock is not possible; we step) */
for (const t of ['2026-07-15T23:59:59.900', '2026-07-16T00:00:00.000', '2026-07-16T00:00:00.100', '2026-07-16T00:00:00.300', '2026-07-16T00:00:00.900']) {
  await s.page.clock.pauseAt(T(t)); await sleep(700)
  FACT('at ' + t, { now: await s.page.evaluate(() => new Date().toISOString()), form: await formNow(s), bar: await barSq(s), badge: await badge(s), note: await noteNow(s), log: (await nlog(s)).map(e => [e.why, e.text.slice(0, 80), e.op, new Date(e.d).toISOString()]) })
  await pic(s, 'dbg-gap-' + t.slice(11).replace(/[:.]/g, ''))
}
await s.page.clock.resume(); await sleep(4000)
FACT('after resume', { form: await formNow(s), bar: await barSq(s), badge: await badge(s), log: (await nlog(s)).map(e => [e.why, e.text.slice(0, 80), e.op, new Date(e.d).toISOString()]) })
await s.ctx.close(); await closeAll()
