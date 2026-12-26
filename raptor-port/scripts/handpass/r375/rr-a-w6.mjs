// rr-a-w6 v2 (walker A) — W6 row below / W7 row above / W8 column out, row in / W9 both in / W10 half-cut rows / W11 touching edges
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, check, row, G, brief, setView, rowAt, dayAt } = L
console.log('rr-a-w6 v2')
const same = (a, b) => Math.abs(a.rowTop - b.rowTop) < 2 && Math.abs(a.x - b.x) < 2
const maxY = s => s.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
const DAY = '2026-02-09'

// ---- W6: row below, day in view -> down only
{
  const { s, ids } = await L.world(L.DESK, 'w6')
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, 'w6-01')
  await setView(s, { y: 0 })
  const g = await dayAt(s, pid, DAY, 'mid'); const b = await G(s, pid, DAY)
  say('  W6 before', brief(b))
  await shot(s, 'w6-02-before')
  await L.undo(s, 'w6-03-undo', 1800)
  const a = await G(s, pid, DAY)
  check('W6 Undo on the war, row below the window, day in view: down only (x unchanged), row in view, LL gone', !b.inView && b.col.inView && a.inView && Math.abs(a.x - b.x) < 2 && a.y > b.y && a.col.inView && !/LL/.test(a.col.text), { before: brief(b), after: brief(a), dy: a.y - b.y, dx: a.x - b.x })
  await setView(s, { y: 0 })
  const b2 = await G(s, pid, DAY)
  await L.redo(s, 'w6-04-redo', 1800)
  const a2 = await G(s, pid, DAY)
  check('W6 Redo, row below again: down only, LL back', !b2.inView && a2.inView && Math.abs(a2.x - b2.x) < 2 && a2.y > b2.y && /LL/.test(a2.col.text), { before: brief(b2), after: brief(a2) })
}

// ---- W7: row above, day in view -> lands below the pinned date row
{
  const { s, ids } = await L.world(L.DESK, 'w7')
  const pid = ids[0]
  await L.placeLL(s, pid, DAY, 'w7-01')
  await setView(s, { y: await maxY(s) })
  await dayAt(s, pid, DAY, 'mid'); const b = await G(s, pid, DAY)
  say('  W7 before', brief(b))
  await shot(s, 'w7-02-before')
  await L.undo(s, 'w7-03-undo', 1800)
  const a = await G(s, pid, DAY)
  check('W7 Undo, top man above the pinned date row: row brought down to sit at/below the pinned date row (rowTop >= bandTop), sideways untouched, LL gone', b.rowBottom < b.bandTop && a.inView && a.rowTop >= a.bandTop - 1 && Math.abs(a.x - b.x) < 2 && a.y < b.y && !/LL/.test(a.col?.text || ''), { before: brief(b), after: brief(a), bandTop: a.bandTop, rowTop: a.rowTop })
  await setView(s, { y: await maxY(s) })
  const b2 = await G(s, pid, DAY)
  await L.redo(s, 'w7-04-redo', 1800)
  const a2 = await G(s, pid, DAY)
  check('W7 Redo, row above again: lands below the pinned date row, no sideways move, LL back', b2.rowBottom < b2.bandTop && a2.inView && a2.rowTop >= a2.bandTop - 1 && Math.abs(a2.x - b2.x) < 2 && /LL/.test(a2.col?.text || ''), { before: brief(b2), after: brief(a2) })
}

// ---- W8: column out, row in -> sideways only (four cases: part behind names, far right, wholly behind names, part past the right edge)
{
  const { s, ids } = await L.world(L.DESK, 'w8')
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, 'w8-01')
  await setView(s, { y: await maxY(s) })
  const cases = [['left', 'Undo', 'part of the day behind the frozen names'], ['rightfar', 'Redo', 'day far off the right edge'], ['leftfar', 'Undo', 'day wholly left of the names'], ['right', 'Redo', 'day half off the right edge']]
  let n = 0
  for (const [mode, act, what] of cases) {
    n++
    await setView(s, { y: await maxY(s) })
    const pre = await dayAt(s, pid, DAY, mode)
    const b = await G(s, pid, DAY)
    await shot(s, `w8-${n}a-before-${mode}`)
    await (act === 'Undo' ? L.undo : L.redo)(s, `w8-${n}b-${act.toLowerCase()}`, 1800)
    const a = await G(s, pid, DAY)
    const ok = b.inView && (b.col ? !b.col.inView : true) && a.inView && a.col && a.col.inView && Math.abs(a.rowTop - b.rowTop) < 2 && a.x !== b.x
    check(`W8.${n} ${act}, ${what}: sideways only, row stays put`, ok, { before: brief(b), after: brief(a), dy: a.y - b.y, dx: a.x - b.x, rowMoved: a.rowTop - b.rowTop })
  }
}

// ---- W9: both in view -> Undo, Redo, Undo: nothing moves
{
  const { s, ids } = await L.world(L.DESK, 'w9')
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, 'w9-01')
  await setView(s, { y: await maxY(s) })
  await dayAt(s, pid, DAY, 'nearleft')
  let prev = await G(s, pid, DAY)
  say('  W9 before', brief(prev))
  await shot(s, 'w9-02-before')
  let i = 0
  for (const [act, fn] of [['Undo', L.undo], ['Redo', L.redo], ['Undo', L.undo]]) {
    i++
    await fn(s, `w9-0${2 + i}-${act.toLowerCase()}`, 1700)
    const a = await G(s, pid, DAY)
    check(`W9.${i} ${act} with row and day in view: nothing moves (dy ${a.y - prev.y}, dx ${a.x - prev.x})`, prev.inView && prev.col.inView && same(prev, a) && a.inView, { before: brief(prev), after: brief(a) })
    prev = a
  }
}

// ---- W10: half-cut rows (top under the pinned date row; foot under the window's edge), a middle man
{
  const { s, ids } = await L.world(L.DESK, 'w10')
  const pid = ids[20]
  say('  W10 man', pid)
  await L.placeLL(s, pid, DAY, 'w10-01')
  // top: row's upper 10px under the pinned date row
  await setView(s, { y: 400 }); // scrolled past the head so the pinned copy shows
  let g = await G(s, pid, DAY)
  await setView(s, { y: g.pageTop - (g.bandTop - 10) })
  await dayAt(s, pid, DAY, 'mid')
  const b = await G(s, pid, DAY)
  say('  W10 top before', brief(b))
  await shot(s, 'w10-02-before-top')
  await L.undo(s, 'w10-03-undo', 1800)
  const a = await G(s, pid, DAY)
  check('W10 top: row part-hidden under the pinned date row; Undo brings the WHOLE row clear of it, day does not move sideways', !b.inView && b.rowTop < b.bandTop && b.rowBottom > b.bandTop && a.inView && a.rowTop >= a.bandTop - 1 && Math.abs(a.x - b.x) < 2, { before: brief(b), after: brief(a), bandTop: a.bandTop })
  // foot: only the top 11px of the row shows above the window's foot
  g = await G(s, pid, DAY)
  await setView(s, { y: g.pageTop - (g.bandBottom - 11) })
  const b2 = await G(s, pid, DAY)
  say('  W10 foot before', brief(b2))
  await shot(s, 'w10-04-before-foot')
  await L.redo(s, 'w10-05-redo', 1800)
  const a2 = await G(s, pid, DAY)
  check('W10 foot: only the upper part of the row shows at the window foot; Redo brings the WHOLE row into view, no sideways move, LL back', !b2.inView && b2.rowTop < b2.bandBottom && b2.rowBottom > b2.bandBottom && a2.inView && Math.abs(a2.x - b2.x) < 2 && /LL/.test(a2.col?.text || ''), { before: brief(b2), after: brief(a2) })
  row('W10 (RECORD) passing note against the row after Redo', 'RECORD', { toast: a2.toast, row: [a2.rowTop, a2.rowBottom], overlap: a2.rowOverToast, dayCell: a2.col && [a2.col.left, a2.col.right] })
}

// ---- W11: a row touching the edges counts as in view: no move
{
  const { s, ids } = await L.world(L.DESK, 'w11')
  const pid = ids[20]
  await L.placeLL(s, pid, DAY, 'w11-01')
  await setView(s, { y: 400 })
  let g = await G(s, pid, DAY)
  await setView(s, { y: g.pageTop - g.bandTop })
  await dayAt(s, pid, DAY, 'mid')
  const b = await G(s, pid, DAY)
  say('  W11 top-touch before', brief(b))
  await shot(s, 'w11-02-before-top')
  await L.undo(s, 'w11-03-undo', 1800)
  const a = await G(s, pid, DAY)
  check(`W11 row touching the pinned date row (rowTop ${b.rowTop} vs band ${b.bandTop}): Undo moves nothing`, b.inView && same(b, a) && !/LL/.test(a.col?.text || ''), { before: brief(b), after: brief(a), dy: a.y - b.y })
  g = await G(s, pid, DAY)
  const rh = g.rowBottom - g.rowTop
  await setView(s, { y: g.pageTop - (g.bandBottom - rh) })
  const b2 = await G(s, pid, DAY)
  say('  W11 foot-touch before', brief(b2))
  await shot(s, 'w11-04-before-foot')
  await L.redo(s, 'w11-05-redo', 1800)
  const a2 = await G(s, pid, DAY)
  check(`W11 row touching the window foot (rowBottom ${b2.rowBottom} vs ${b2.bandBottom}): Redo moves nothing, LL back`, b2.inView && same(b2, a2) && /LL/.test(a2.col?.text || ''), { before: brief(b2), after: brief(a2), dy: a2.y - b2.y })
}
await L.finish()
