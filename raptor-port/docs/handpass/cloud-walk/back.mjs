// Why a run of swipes back ended on a white page: where the page is after each swipe, a box held or not.
import * as L from './lib.mjs'
const run = async (hold, pause, stepMs) => {
  const c = await L.open({ state: process.env.STATE }); const { p } = c, log = []
  try {
    await p.evaluate(() => window.loadWeek('20/07/2026')); await L.park(p, 6)
    if (hold) await L.type(c, L.box(p, '[data-txt="dr:6.0.0.str"]', 6), '0900')
    for (let k = 0; k < 8; k++) {
      await L.finger(p, c.cdp, L.line(80, 230), stepMs); await p.waitForTimeout(pause)
      log.push(await p.evaluate(() => { const w = document.getElementById('eWeek'); return location.href.slice(0, 22) + ' ' + window.CURWEEK + ' x' + (w && Math.round(w.scrollLeft)) + ' y' + Math.round(scrollY) }))
      if (log.at(-1).startsWith('about')) break
    }
  } finally { console.log(`hold ${hold} pause ${pause} step ${stepMs}\n  ` + log.join('\n  ')); await c.b.close() }
}
await Promise.all([run(true, 650, 16), run(false, 650, 16), run(true, 1200, 16), run(false, 1200, 16)])
