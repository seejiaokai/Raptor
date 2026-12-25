// Lead C: swipes back from a scrolled Sunday 26 July, day by day to Monday and over the edge: where the strip stands after each.
import * as L from './lib.mjs'
async function run(hold, y, pause) {
  const c = await L.open({ state: process.env.STATE }), { p } = c, log = []
  try {
    await p.evaluate(v => window.loadWeek(v), L.WK.next); await L.park(p, 6)
    if (hold) await L.type(c, L.box(p, '[data-txt="dr:6.0.0.rmks"]', 6), 'KEYS')
    await p.evaluate(() => window.scrollTo(0, 450)); await p.waitForTimeout(300)
    for (let k = 0; k < 9; k++) {
      await L.finger(p, c.cdp, L.line(80, 230, 6, y), 8); await p.waitForTimeout(pause)
      log.push(await p.evaluate(yy => { const w = document.getElementById('eWeek'), e = document.elementFromPoint(80, yy); return window.CURWEEK.slice(0, 2) + ' x' + Math.round(w.scrollLeft) + ' y' + Math.round(scrollY) + ' under:' + (e.className || e.tagName) }, y))
      if (log.at(-1).startsWith('13')) break
    }
  } finally { console.log(`${L.TAG}hold ${hold} y ${y} pause ${pause}: ` + log.join(' | ')); await c.b.close() }
}
await Promise.all([run(true, 150, 600), run(false, 150, 600), run(false, 430, 600), run(false, 150, 1500)])
