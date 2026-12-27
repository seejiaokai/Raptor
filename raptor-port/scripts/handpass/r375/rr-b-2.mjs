// rr-b-2 v1 (walker B) - W2, W6, W7, W9, W10 on the phone. Run: --sc w2,w6,...
import * as L from './rr-b-lib.mjs'
const { sleep, say, shot, check, row } = L
console.log('rr-b-2 v1')
const SC = (process.argv[process.argv.indexOf('--sc') + 1] || 'w2,w6,w7,w9,w10').split(',')
const DAY = '2026-02-09'

const namesRight = s => s.page.evaluate(() => { const f = document.querySelector('[data-testid="frozen-cols"]'); const p = document.querySelector('[data-testid^="person-"]'); return { frozen: f ? Math.round(f.getBoundingClientRect().right) : null, person: p ? Math.round(p.closest('td,div')?.getBoundingClientRect().right ?? p.getBoundingClientRect().right) : null } })
const scrollTo = async (s, y) => { await s.page.evaluate(y => window.scrollTo(0, y), y); await sleep(500) }
/* scroll the page so his row's top stands at topY */
const putRow = async (s, pid, iso, topY) => { const r = await L.rowPlace(s, pid, iso); await scrollTo(s, r.scrollY + r.rowTop - topY); return L.rowPlace(s, pid, iso) }
const fresh = async (tag, pickRow) => {
  L.lot(tag, 'rr-b-2 v1')
  const s = await L.newRun(L.PHONE)
  await L.signIn(s, 'ad'); await L.goTo(s, 'leavewar'); await sleep(1500)
  const ids = await L.rowIds(s)
  return { s, ids, pid: pickRow(ids) }
}
const colIn = (r, nr) => r.col && r.col.left >= (nr.frozen ?? 0) - 1 && r.col.right <= r.col.wrapRight + 1
const short = r => ({ row: [r.rowTop, r.rowBottom], band: [r.bandTop, r.bandBottom], sy: r.scrollY, sx: r.scrollX, cell: r.col && [r.col.left, r.col.right, r.col.text] })

if (SC.includes('w2')) {
  const { s, pid } = await fresh('w2', ids => ids[ids.length - 1])
  const FAR = '2026-11-10'
  await L.placeLL(s, pid, FAR, 'w2-01')
  say('cell', await L.cellText(s, pid, FAR))
  await L.press(s, '[data-testid="month-FEB"]', 'w2-02-febfirst', 900)
  await L.toTop(s); await shot(s, 'w2-03-top-feb')
  const nr = await namesRight(s)
  const before = await L.rowPlace(s, pid, FAR)
  say('before', short(before), nr)
  await L.goTo(s, 'inputs'); await sleep(900)
  const m = await L.tapMeasure(s, '#undoBtn', 'w2-04-undo', pid, FAR, 1400)
  const r = m.r1; const page = await L.curPage(s)
  const colOk = r.col && r.col.left >= (nr.frozen ?? 0) - 1 && r.col.right <= (r.col.wrapRight || 402) + 1
  row('W2 / F2 phone: far month, column and row in one go', page === 'leavewar' && r.inView && colOk ? 'PASS' : 'FAIL', { page, namesRight: nr, ...short(r), colOk, noteBox: m.c1.note, topbar: m.c1.topbar, text: r.col && r.col.text, wrap: r.col && [r.col.wrapLeft, r.col.wrapRight] }, m.pics)
  await L.finish()
}

if (SC.includes('w6')) {
  const { s, pid } = await fresh('w6', ids => ids[ids.length - 1])
  await L.placeLL(s, pid, DAY, 'w6-01')
  await L.toTop(s); await shot(s, 'w6-02-top')
  const b = await L.rowPlace(s, pid, DAY)
  say('before', short(b))
  const m = await L.tapMeasure(s, '#undoBtn', 'w6-03-undo', pid, DAY, 1400)
  const r = m.r1
  const dx = Math.abs(r.col.left - b.col.left)
  row('W6 / A3, F6 phone: row below, day in view - down only', r.inView && r.scrollY > b.scrollY && Math.abs(r.scrollX - b.scrollX) < 2 && dx < 2 ? 'PASS' : 'FAIL', { before: short(b), after: short(r), dx, note: m.c1.note, noteText: m.c1.noteText }, m.pics)
  await L.finish()
}

if (SC.includes('w7')) {
  const { s, pid } = await fresh('w7', ids => ids[0])
  say('top man', pid)
  await L.placeLL(s, pid, DAY, 'w7-01')
  // scroll to the very foot
  await scrollTo(s, 99999); await shot(s, 'w7-02-foot')
  const b = await L.rowPlace(s, pid, DAY)
  say('before', short(b))
  const m = await L.tapMeasure(s, '#undoBtn', 'w7-03-undo', pid, DAY, 1400)
  const r = m.r1
  row('W7 / A4, F7 phone: row above - lands below pinned date row', r.inView && r.scrollY < b.scrollY && Math.abs(r.col.left - b.col.left) < 2 ? 'PASS' : 'FAIL', { before: short(b), after: short(r), topbar: m.c1.topbar, months: m.c1.months, note: m.c1.note }, m.pics)
  await L.finish()
}

if (SC.includes('w9')) {
  const { s, ids } = await fresh('w9', ids => ids[Math.floor(ids.length / 2)])
  const pid = ids[Math.floor(ids.length / 2)]
  await L.placeLL(s, pid, DAY, 'w9-01')
  let b = await L.rowPlace(s, pid, DAY)
  say('placed', short(b))
  // put the row comfortably mid-screen
  b = await putRow(s, pid, DAY, 450)
  await shot(s, 'w9-02-mid')
  say('before', short(b))
  const m1 = await L.tapMeasure(s, '#undoBtn', 'w9-03-undo', pid, DAY, 1400)
  const m2 = await L.tapMeasure(s, '#redoBtn', 'w9-04-redo', pid, DAY, 1400)
  const m3 = await L.tapMeasure(s, '#undoBtn', 'w9-05-undo2', pid, DAY, 1400)
  const still = (x, y) => Math.abs(x.scrollY - y.scrollY) < 2 && Math.abs(x.scrollX - y.scrollX) < 2 && Math.abs(x.col.left - y.col.left) < 2
  const okAll = still(m1.r1, b) && still(m2.r1, b) && still(m3.r1, b)
  row('W9 / A5, F9 phone: both in - undo, redo, undo: nothing moves', okAll && b.inView && /LL/.test(m2.r1.col.text) && !/LL/.test(m1.r1.col.text) ? 'PASS' : 'FAIL', { before: short(b), undo1: short(m1.r1), redo: short(m2.r1), undo2: short(m3.r1) }, [...m1.pics, ...m2.pics, ...m3.pics])
  await L.finish()
}

if (SC.includes('w10b')) {
  const { s, pid } = await fresh('w10b', ids => ids[12])
  await L.placeLL(s, pid, DAY, 'w10b-01')
  let b = await putRow(s, pid, DAY, 85)
  b = await putRow(s, pid, DAY, 85)
  await shot(s, 'w10b-02-topcut')
  say('top-cut before', short(b))
  const m = await L.tapMeasure(s, '#undoBtn', 'w10b-03-undo', pid, DAY, 1400)
  row('W10b / A8, F10 phone: row half under the pinned dates, Undo', b.rowTop < b.bandTop - 3 && m.r1.inView && Math.abs(m.r1.col.left - b.col.left) < 2 ? 'PASS' : 'FAIL', { before: short(b), after: short(m.r1), note: m.c1.note }, m.pics)
  await L.finish()
}

if (SC.includes('w10')) {
  const { s, pid } = await fresh('w10', ids => ids[Math.floor(ids.length * 0.6)])
  await L.placeLL(s, pid, DAY, 'w10-01')
  const VH = 874
  // foot half-cut: row top at VH - 8
  let b = await putRow(s, pid, DAY, VH - 8)
  await shot(s, 'w10-02-footcut')
  say('foot-cut before', short(b))
  const m1 = await L.tapMeasure(s, '#undoBtn', 'w10-03-undo', pid, DAY, 1400)
  row('W10a / A9, F10 phone: row half-cut at the foot, Undo', m1.r1.inView && Math.abs(m1.r1.col.left - b.col.left) < 2 ? 'PASS' : 'FAIL', { before: short(b), after: short(m1.r1), note: m1.c1.note }, m1.pics)
  // top half-cut under the pinned date row: bandTop is about 93
  b = await L.rowPlace(s, pid, DAY)
  b = await putRow(s, pid, DAY, b.bandTop - 8)
  await shot(s, 'w10-04-topcut')
  say('top-cut before', short(b))
  const m2 = await L.tapMeasure(s, '#redoBtn', 'w10-05-redo', pid, DAY, 1400)
  row('W10b / A8, F10 phone: row half under the pinned dates, Redo', m2.r1.inView && Math.abs(m2.r1.col.left - b.col.left) < 2 ? 'PASS' : 'FAIL', { before: short(b), after: short(m2.r1), note: m2.c1.note }, m2.pics)
  await L.finish()
}
