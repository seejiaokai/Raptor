// Lead D: Undo in next week, a new change saved in this week, then Redo: what Redo does. And lead 4's tap window, finer, on the board.
import * as L from './lib.mjs'
const c = await L.open({ state: process.env.STATE }), { p } = c, OFT = '[data-txt="sr:6.oft.0.str"]', TO = '[data-txt="ff:6.0.0.to"]', vis = s => p.locator(s).filter({ visible: true }).first()
const go = async w => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350); await L.park(p, 6) }
try {
  await go(L.WK.next); await L.type(c, L.box(p, OFT, 6), '0625'); await L.box(p, '[data-txt="gr:6.0.rmks"]', 6).tap(); await p.waitForTimeout(400)
  await vis('#undoBtn').tap(); await p.waitForTimeout(500)
  await go(L.WK.now); await L.type(c, L.box(p, TO, 6), '1225'); await L.box(p, '[data-txt="gr:6.0.rmks"]', 6).tap(); await p.waitForTimeout(500)
  const dis = await vis('#redoBtn').isDisabled(), ttl = await vis('#redoBtn').getAttribute('title'); if (!dis) await vis('#redoBtn').tap(); await p.waitForTimeout(600)
  const wk = await L.week(p), o = await L.seen(p, OFT, 6); await go(L.WK.now); const t = await L.seen(p, TO, 6)
  L.say('leadD', null, `after a new change in this week Redo is ${dis ? 'greyed' : `lit ("${ttl}")`}; pressed: on ${wk}, that week's sim start "${o}"; this week's take-off "${t}"`, await L.pic(p, 'leadD'))
} finally { await c.b.close() }
