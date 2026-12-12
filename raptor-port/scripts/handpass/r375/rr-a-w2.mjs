// rr-a-w2 v1 (walker A) — W2 far month, W4 top man from Edit Schedule, W5 left from Balances then Undo on Inputs
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, check, row, G, brief, setView, press } = L
console.log('rr-a-w2 v1')
const cover = g => !!(g.toast && g.col && g.rowOverToast && !(g.col.right <= g.toast.left || g.col.left >= g.toast.right))

// ---- W2: a far month, the column and the row in one go (the grid sent back to January, the page to the top)
{
  const { s, ids } = await L.world(L.DESK, 'w2')
  const pid = ids[ids.length - 1], DAY = '2026-10-15'
  await L.placeLL(s, pid, DAY, 'w2-01')
  await setView(s, { y: 0, x: 0 })
  const b = await G(s, pid, DAY)
  row('W2 before: day out of view (grid at January) and row out of view', !b.inView && b.col && !b.col.inView ? 'PASS' : 'FAIL', brief(b))
  await shot(s, 'w2-02-before')
  await L.goTo(s, 'inputs'); await sleep(800)
  await L.undo(s, 'w2-03-undo', 2000)
  const a = await G(s, pid, DAY)
  check('W2 Undo from Inputs: war forward, row in view AND day in view in one go, LL gone', a.page === 'leavewar' && a.inView && a.col && a.col.inView && !/LL/.test(a.col.text), brief(a))
  row('W2 passing note against the changed cell (RECORD; day cell vs note box)', 'RECORD', { toast: a.toast, dayCell: a.col && [a.col.left, a.col.right], row: [a.rowTop, a.rowBottom], noteCoversCell: cover(a) })
  await shot(s, 'w2-03b-after-settled')
  // Redo from the war with everything in view: nothing moves
  await sleep(400)
  await L.redo(s, 'w2-04-redo', 1500)
  const r = await G(s, pid, DAY)
  check('W2 Redo with row and day in view: nothing moves, LL back', Math.abs(r.y - a.y) < 2 && Math.abs(r.x - a.x) < 2 && /LL/.test(r.col?.text || ''), { before: [a.y, a.x], after: [r.y, r.x], day: r.col?.text })
}

// ---- W4: the top man, Undo pressed on Edit Schedule — no up or down move
for (const y0 of [0, 300]) {
  const { s, ids } = await L.world(L.DESK, 'w4-y' + y0)
  const pid = ids[0], DAY = '2026-02-09'
  await L.placeLL(s, pid, DAY, `w4y${y0}-01`)
  await setView(s, { y: y0 })
  const b = await G(s, pid, DAY)
  say('  W4 before', brief(b))
  await shot(s, `w4y${y0}-02-before`)
  await L.goTo(s, 'editsched'); await sleep(900)
  const mid = await s.page.evaluate(() => ({ page: window.CURPAGE, y: Math.round(scrollY) }))
  await L.undo(s, `w4y${y0}-03-undo`, 1800)
  const a = await G(s, pid, DAY)
  check(`W4 (war scrolled to y=${y0}, top man in view: ${b.inView}) Undo on Edit Schedule: war forward, no up/down move, LL gone`, b.inView && a.page === 'leavewar' && Math.abs(a.y - b.y) < 2 && a.inView && !/LL/.test(a.col?.text || ''), { before: brief(b), onEditSchedule: mid, after: brief(a) })
}

// ---- W5: the war left from Balances, then Undo on Inputs
{
  const { s, ids } = await L.world(L.DESK, 'w5')
  const pid = ids[ids.length - 1], DAY = '2026-02-09'
  await L.placeLL(s, pid, DAY, 'w5-01')
  await setView(s, { y: 0 })
  await press(s, '[data-testid="lw-tab-balances"]', 'w5-02-balances', 1200)
  const bal = await s.page.evaluate(() => ({ balVisible: !!document.querySelector('[data-testid="lw-tab-balances"].on, [data-testid="lw-tab-balances"][aria-selected="true"], [data-testid="lw-tab-balances"].active'), y: Math.round(scrollY), page: window.CURPAGE }))
  say('  on Balances:', bal)
  await L.goTo(s, 'inputs'); await sleep(900)
  await L.undo(s, 'w5-03-undo', 2000)
  const a = await G(s, pid, DAY)
  const gridUp = await s.page.evaluate(id => { const r = document.querySelector(`#page-leavewar [data-testid="row-${id}"]`); return !!r && r.getBoundingClientRect().height > 0 }, pid)
  check('W5 Undo on Inputs after leaving the war from Balances: the Grid forward, his row in view, the day in view, LL gone', a.page === 'leavewar' && gridUp && a.inView && a.col && a.col.inView && !/LL/.test(a.col.text), { ...brief(a), gridDrawn: gridUp })
  await sleep(500)
  // back to Balances: does it keep its view?
  await press(s, '[data-testid="lw-tab-balances"]', 'w5-04-balances-again', 1200)
  row('W5 (RECORD) Balances pressed again after the Undo', 'RECORD', await s.page.evaluate(() => ({ y: Math.round(scrollY), page: window.CURPAGE })))
}
await L.finish()
