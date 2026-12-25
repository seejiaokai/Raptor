// Lead A, counted: the phone's board, every ordered pair of eleven boxes: type in the first, press straight into the second. Does the caret arrive?
// HALF=0|1 takes every other pair. PLACE=week does the same on Edit Schedule.
import * as L from './lib.mjs'
const keys = ['dr:6.0.0.str', 'dr:6.0.0.rmks', 'dn:6.0', 'gr:6.0.prog', 'gr:6.0.rmks', 'sr:6.oft.0.str', 'sr:6.oft.0.rmks', 'ff:6.0.0.to', 'pn:6', 'gn:6', 'fr:6.0.0.0']
const W = +(process.env.W || 402), week = process.env.PLACE === 'week'
async function run(half) {
  const c = await L.open({ w: W, phone: W < 600, state: process.env.STATE }), { p } = c, miss = []; let n = 0
  const sel = k => week ? `#eWeek .day[data-day="6"]:not(.peek) [data-txt="${k}"]` : `#schedBoard [data-bfld="${k}"]`
  const press = async s => { const b = p.locator(s).filter({ visible: true }).first(); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(80); if (c.phone) await b.tap(); else await b.click() }
  const v = (k, i) => /to$/.test(k) ? '12' + (10 + i % 40) : /str/.test(k) ? '07' + (10 + i % 40) : 'W' + i
  try {
    await L.park(p, 6); if (!week) { await press('#eWeek .day[data-day="6"]:not(.peek) [data-sbday="6"]'); await p.waitForTimeout(500) }
    const pairs = keys.flatMap(a => keys.filter(b => b !== a).map(b => [a, b])).filter((_, i) => i % 3 === half)
    for (const [a, b] of pairs) {
      n++; await press(sel(a)); await p.waitForTimeout(60); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type(v(a, n)); await p.waitForTimeout(120)
      await press(sel(b)); await p.waitForTimeout(250)
      const h = await L.held(p); if (h !== b) { miss.push(`${a}>${b}`); if (miss.length === 1) await L.pic(p, `lead3-${week ? 'week' : 'board'}-${W}-${half}`) }
      if ((await L.saved(p, a) || '').replace(':', '') !== v(a, n)) miss.push(`${a} not saved`)
    }
  } finally { await c.b.close() }
  return [n, miss]
}
const r = await Promise.all([0, 1, 2].map(run)), n = r.reduce((s, x) => s + x[0], 0), m = r.flatMap(x => x[1])
L.say(`lead3-${week ? 'week' : 'board'}-${W}`, null, `${n} pairs, the caret missing after the press ${m.length} times: ${m.join(', ') || 'none'}`)
