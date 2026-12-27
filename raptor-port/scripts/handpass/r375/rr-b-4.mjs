// rr-b-4 v1 (walker B) - W17 phone pinch (Chromium 402x874 touch + CDP two fingers, the library's finger()/cdp() route; WebKit cannot pinch)
import * as L from './rr-b-lib.mjs'
const { sleep, say, shot, row } = L
console.log('rr-b-4 v1')
const DAY = '2026-02-09'
const CH = { eng: 'chromium', w: 402, h: 874, scale: 3, touch: true }
L.lot('w17', 'rr-b-4 v1')
const s = await L.newRun(CH)
await L.signIn(s, 'ad'); await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await L.rowIds(s); const pid = ids[ids.length - 1]
const short = r => ({ row: [r.rowTop, r.rowBottom], band: [r.bandTop, r.bandBottom], sy: r.scrollY, sx: r.scrollX, cell: r.col && [r.col.left, r.col.right, r.col.text] })
const cw = async () => { const r = await L.rowPlace(s, pid, DAY); return r.col ? r.col.right - r.col.left : null }
const toTopL = async () => { await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(500) }
async function pinch(d0, d1, cx = 200, cy = 520) {
  const c = await L.cdp(s)
  const pts = d => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }]
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(d0) })
  const n = 14
  for (let i = 1; i <= n; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d0 + (d1 - d0) * i / n) }); await sleep(30) }
  await sleep(150)
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900)
}
await L.placeLL(s, pid, DAY, 'w17-01')
const w0 = await cw(); say('cell width at start', w0, short(await L.rowPlace(s, pid, DAY)))
// zoom out to the smallest
let w = w0, tries = 0
for (; tries < 3; tries++) {
  await pinch(260, 60); const w2 = await cw(); say('pinch in try', tries + 1, 'cell width', w2); await shot(s, `w17-02-pinch-out-${tries + 1}`)
  if (w2 !== null && w2 < w - 0.5) { w = w2; if (tries >= 1 && w2 >= w - 0.5) break } else break
}
say('smallest width reached', w, 'ratio to start', w / w0)
await toTopL(); await shot(s, 'w17-03-small-top')
const b1 = await L.rowPlace(s, pid, DAY); say('before Undo at small zoom', short(b1))
if (!(w < w0 * 0.7)) { row('W17a / A12, F40 phone: zoom 0.4', 'NOT WALKED', { reason: 'the pinch did not change the grid zoom', w0, w, tries: tries + 1 }, []); await L.finish(); process.exit(0) }
const m1 = await L.tapMeasure(s, '#undoBtn', 'w17-04-undo-small', pid, DAY, 1500)
const w1 = await cw()
row('W17a / A12, F40 phone (Chromium 402x874 touch): zoom at its smallest, row above-out of view, Undo', m1.r1.inView && Math.abs(w1 - w) < 0.6 ? 'PASS' : 'FAIL', { cellWidthBefore: w, cellWidthAfter: w1, ratioToStart: w / w0, before: short(b1), after: short(m1.r1), topbar: m1.c1.topbar, note: m1.c1.note }, m1.pics)
// zoom in to the largest
let wl = w1
for (let t = 0; t < 3; t++) { await pinch(60, 330); const w2 = await cw(); say('pinch out try', t + 1, 'cell width', w2); await shot(s, `w17-05-pinch-in-${t + 1}`); if (w2 !== null && w2 > wl + 0.5) wl = w2; else break }
say('largest width reached', wl, 'ratio to start', wl / w0, 'ratio to smallest', wl / w)
await toTopL(); await shot(s, 'w17-06-large-top')
const b2 = await L.rowPlace(s, pid, DAY); say('before Redo at large zoom', short(b2))
const m2 = await L.tapMeasure(s, '#redoBtn', 'w17-07-redo-large', pid, DAY, 1500)
const w3 = await cw()
row('W17b / A11, F41 phone (Chromium 402x874 touch): zoom at its largest, row out of view, Redo', wl > w * 2 && m2.r1.inView && Math.abs(w3 - wl) < 0.8 ? 'PASS' : 'FAIL', { cellWidthBefore: wl, cellWidthAfter: w3, ratioToSmallest: wl / w, before: short(b2), after: short(m2.r1), topbar: m2.c1.topbar, months: m2.c1.months, note: m2.c1.note }, m2.pics)
await L.finish()
