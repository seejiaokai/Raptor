// b-jump v1 - walker B: F-S8's first run found Hunter's typed add form CLOSED at 00:00:00.300 (bar still 142, badge Admin)
// when the page clock jumped there in ONE step from 23:40 (pauseAt fires every timer that fell due on the way, with the
// clock already past midnight - as a phone's throttled timer fires late). Reproduce it, with the note log, from several
// start points; fill as F-S8 (Bandit, BD, Pilot, CAT C). Move PLANTED (host's call 1). Pictures dbg-jump-*.
import { world, mk, open, signIn, plantMove, unitIdOf, adminCat, press, pic, formNow, noteNow, nlog, barSq, badge, curPage, FACT, say, closeAll, sleep, T } from './b-lib.mjs'
say('b-jump v1')
const W = await world()
const runs = (process.env.RUNS || 'a,b,c').split(',')
const plan = { a: [], d: [], b: ['2026-07-15T23:59:00'], c: ['2026-07-15T23:59:59.900'] }
for (const r of runs) {
  const s = await mk('d', { storageState: W })
  try {
    await open(s)
    await plantMove(s, { pid: 'prowler', from: 'u142', to: await unitIdOf(s, 150) })
    await signIn(s, 'ad2')
    await adminCat(s, 'Users')
    await press(s, '#accAddOpen', null, 600)
    await press(s, '#accAddCs', null, 200); await s.page.keyboard.type('Bandit')
    await press(s, '#accAddIni', null, 200); await s.page.keyboard.type('BD')
    await s.page.selectOption('#accAddSeat', 'FCP'); await s.page.selectOption('#accAddCat', 'C'); await sleep(300)
    for (const t of plan[r]) { await s.page.clock.pauseAt(T(t)); await sleep(500); FACT(r + ' at ' + t, { form: (await formNow(s)).open, bar: await barSq(s) }) }
    await s.page.clock.pauseAt(T('2026-07-16T00:00:00.300')); await sleep(800)
    const n = await noteNow(s)
    FACT(r + ' at 00:00:00.300', { now: await s.page.evaluate(() => new Date().toString()), form: await formNow(s), bar: await barSq(s), badge: await badge(s), page: await curPage(s), note: n, log: (await nlog(s)).map(e => [e.why, e.text, e.op]) })
    await pic(s, `dbg-jump-${r}-0003`)
    if (r === 'd') {
      /* still paused before the wake, the opener back on 142's page: open the form again, type, press Add */
      const p0 = await s.page.evaluate(() => Math.round(performance.now()))
      await press(s, '#accAddOpen', null, 600)
      FACT('d opener pressed in the gap', { form: await formNow(s), note: await noteNow(s), log: (await nlog(s)).map(e => [e.why, e.text, e.op]) })
      await pic(s, `dbg-jump-${r}-opener`)
      await s.page.clock.runFor(100); await sleep(400)
      FACT('d after 100ms of clock', { form: await formNow(s), note: await noteNow(s) })
      if (!(await formNow(s)).open) throw new Error('the form did not open in the gap')
      await press(s, '#accAddCs', null, 200); await s.page.keyboard.type('Bandit')
      await s.page.selectOption('#accAddSeat', 'FCP'); await s.page.selectOption('#accAddCat', 'C'); await sleep(300)
      await pic(s, `dbg-jump-${r}-retyped`)
      await press(s, '#accAdd', null, 600)
      FACT('d pressed Add again in the gap', { note: await noteNow(s), form: await formNow(s), bar: await barSq(s), badge: await badge(s), stored: await s.page.evaluate(() => Object.keys(localStorage).filter(k => (localStorage.getItem(k) || '').includes('"Bandit"'))), log: (await nlog(s)).map(e => [e.why, e.text, e.op]) })
      await pic(s, `dbg-jump-${r}-pressed`)
    }
    await s.page.clock.resume(); await sleep(5000)
    FACT(r + ' after wake', { form: await formNow(s), bar: await barSq(s), badge: await badge(s), page: await curPage(s), log: (await nlog(s)).map(e => [e.why, e.text, e.op]) })
    await pic(s, `dbg-jump-${r}-wake`)
  } catch (e) { say('ERR', String(e).slice(0, 200)) } finally { await s.ctx.close() }
}
await closeAll()
