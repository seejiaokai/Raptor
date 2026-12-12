// rr-host-note v1 (chat 375, 12 Dec 26) — the host's reproduction of the code read's F1: after an Undo brings the last
// man's row up from below, where does the "Undid: …" note stand against his row? Read within 150 ms of the press and
// again at 1 s. Run from raptor-port/: node scripts/handpass/r375/rr-host-note.mjs --out <folder> --dist <build> [--phone]
import * as L from './rr-lib.mjs'
const { sleep, say, shot, row } = L
console.log('rr-host-note v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const DAY = '2026-02-09'
L.lot(`note-${d}`, 'rr-host-note v1')
const s = await L.newRun(phone ? L.PHONE : L.DESK)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await L.rowIds(s)
const pid = ids[ids.length - 1]
await L.placeLL(s, pid, DAY)
await L.toTop(s)
const note = () => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 1 && getComputedStyle(t).opacity !== '0' ? { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), text: t.textContent.trim() } : null })
const cover = async () => {
  const rp = await L.rowPlace(s, pid, DAY), n = await note()
  const over = n && rp.rowTop != null ? Math.max(0, Math.min(rp.rowBottom, n.bottom) - Math.max(rp.rowTop, n.top)) : 0
  return { row: [rp.rowTop, rp.rowBottom], note: n, coveredPx: over, rowH: rp.rowBottom - rp.rowTop }
}
await L.press(s, '#undoBtn', `${d}-01-undo`, 0)
await sleep(150); const a = await cover(); await shot(s, `${d}-02-150ms`)
await sleep(850); const b = await cover(); await shot(s, `${d}-03-1s`)
row(`${d}-F1 the note against his row, 150 ms after Undo (on the war)`, a.coveredPx > 0 ? 'FAIL' : 'PASS', a)
row(`${d}-F1 the note against his row, 1 s after Undo`, b.coveredPx > 0 ? 'FAIL' : 'PASS', b)
await L.finish()
