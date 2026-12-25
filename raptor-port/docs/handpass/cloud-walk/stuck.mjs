// Where a finger's swipe back at y 700 stops on Wednesday 22 July: what lies under it.
import * as L from './lib.mjs'
const c = await L.open({ state: process.env.STATE }); const { p } = c
try {
  await p.evaluate(() => window.loadWeek('20/07/2026')); await L.park(p, 3)
  console.log(await p.evaluate(() => { let e = document.elementFromPoint(80, 700), o = []; while (e && e.id !== 'eWeek') { const s = getComputedStyle(e); o.push(e.tagName + '.' + e.className + ' ta:' + s.touchAction + ' ox:' + s.overflowX + ' ' + e.scrollWidth + '/' + e.clientWidth); e = e.parentElement } return o.join(' < ') }))
  await L.pic(p, 'stuck-wed')
  await L.finger(p, c.cdp, L.line(80, 230, 10, 150)); await p.waitForTimeout(700)
  console.log(await p.evaluate(() => Math.round(document.getElementById('eWeek').scrollLeft)))
} finally { await c.b.close() }
