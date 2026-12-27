// rr-a-w11b v1 (walker A) — W11 follow-up: how close to the pinned date row / the window's foot may a row stand before Undo/Redo moves it?
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, row, G, brief, setView, dayAt } = L
console.log('rr-a-w11b v1')
const DAY = '2026-02-09'
const { s, ids } = await L.world(L.DESK, 'w11b')
const pid = ids[20]
await L.placeLL(s, pid, DAY, 'w11b-01')
let doUndo = true
const out = []
async function trial(kind, off) {
  await setView(s, { y: 400 })
  let g = await G(s, pid, DAY)
  const rh = g.rowBottom - g.rowTop
  if (kind === 'top') await setView(s, { y: g.pageTop - (g.bandTop + off) })
  else await setView(s, { y: g.pageTop - (g.bandBottom - off - rh) })
  await dayAt(s, pid, DAY, 'mid')
  const b = await G(s, pid, DAY)
  const name = `w11b-${kind}${off}`
  await (doUndo ? L.undo : L.redo)(s, name, 1500)
  const a = await G(s, pid, DAY)
  doUndo = !doUndo
  const moved = Math.abs(a.rowTop - b.rowTop) >= 2 || Math.abs(a.x - b.x) >= 2
  const gap = kind === 'top' ? b.rowTop - b.bandTop : b.bandBottom - b.rowBottom
  out.push([kind, 'gap before', gap, 'rowTop', b.rowTop, '->', a.rowTop, moved ? 'MOVED ' + (a.rowTop - b.rowTop) : 'still', 'dx', a.x - b.x])
  row(`W11b ${kind} gap ${gap}px (${doUndo ? 'Redo' : 'Undo'} was pressed): ${moved ? 'moved ' + (a.rowTop - b.rowTop) + 'px' : 'did not move'}`, 'RECORD', { before: brief(b), after: brief(a) })
}
for (const off of [0, 4, 7, 8, 9, 12]) await trial('top', off)
for (const off of [0, 8, 12, 15, 16, 17, 24]) await trial('foot', off)
say(out.map(x => x.join(' ')).join('\n'))
await L.finish()
