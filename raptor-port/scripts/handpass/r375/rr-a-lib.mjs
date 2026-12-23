// rr-a-lib v1 (walker A, 12 Dec 26) — helpers over rr-lib for the D672 row walk (desktop). Never edits rr-lib.
export * from './rr-lib.mjs'
import * as L from './rr-lib.mjs'
const { sleep, say, press, shot } = L

/* one read of where a man's row and day stand: the row against the band between the pinned date row (or the top bar) and the
   window's foot, the day's column against the frozen names and the grid's right edge, both scrolls, and the passing note's box */
export const G = (s, pid, iso = null) => s.page.evaluate(([id, iso]) => {
  const row = document.querySelector(`#page-leavewar [data-testid="row-${id}"]`)
  const r = row ? row.getBoundingClientRect() : null
  const head = [...document.querySelectorAll('#page-leavewar tbody.mxhead')].find(el => !el.closest('.mxfixed'))
  const h = head ? head.getBoundingClientRect() : null
  const bar = (document.querySelector('.topbar') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom
  const top = Math.max(bar, h ? Math.max(h.bottom, bar + h.height) : bar)
  const wrap = document.querySelector('#page-leavewar .mx-wrap'); const w = wrap ? wrap.getBoundingClientRect() : null
  /* the frozen columns' right edge: the widest right edge among the row's sticky parts (names AND the LVE figure) */
  let nameRight = w ? w.left : 0
  if (row) row.querySelectorAll('*').forEach(e => { if (getComputedStyle(e).position === 'sticky') { const b = e.getBoundingClientRect(); if (b.width > 1 && b.right > nameRight && b.right < (w ? w.left + 400 : 400)) nameRight = b.right } })
  let col = null
  if (iso) {
    const c = document.querySelector(`[data-testid="cell-${id}-${iso}"]`)
    if (c) { const b = c.getBoundingClientRect(); col = { left: Math.round(b.left), right: Math.round(b.right), text: c.textContent.replace(/\s+/g, ' ').trim(), cx: Math.round(b.left - w.left + wrap.scrollLeft), inView: b.left >= nameRight - 1 && b.right <= w.right + 1 } }
  }
  const t = document.getElementById('toastEl'); let toast = null
  if (t) { const b = t.getBoundingClientRect(); if (b.width > 1 && getComputedStyle(t).opacity !== '0') toast = { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), text: t.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) } }
  const rowOverToast = !!(toast && r && !(r.bottom <= toast.top || r.top >= toast.bottom))
  const cellCovered = !!(toast && col && rowOverToast && !(col.right <= toast.left || col.left >= toast.right))
  return { page: window.CURPAGE, drawn: !!r && r.height > 0, rowTop: r ? Math.round(r.top) : null, rowBottom: r ? Math.round(r.bottom) : null, pageTop: r ? Math.round(r.top + scrollY) : null,
    bandTop: Math.round(top), bandBottom: innerHeight, inView: !!r && r.height > 0 && r.top >= top - 1 && r.bottom <= innerHeight + 1,
    y: Math.round(scrollY), x: wrap ? Math.round(wrap.scrollLeft) : null, nameRight: Math.round(nameRight), wrapRight: w ? Math.round(w.right) : null, col, toast, rowOverToast, cellCovered, bar: Math.round(bar), dh: document.documentElement.scrollHeight }
}, [pid, iso])

/* set the view (page scroll up/down, grid scroll sideways) — a LOOK change only, never data */
export async function setView(s, { y = null, x = null } = {}) {
  await s.page.evaluate(([y, x]) => { if (y != null) window.scrollTo(0, y); if (x != null) { const w = document.querySelector('#page-leavewar .mx-wrap'); if (w) w.scrollLeft = x } }, [y, x])
  await sleep(700)
}
/* row's page-y -> scroll so its top sits at `top` px from the window's top */
export async function rowAt(s, pid, top) { const g = await G(s, pid); await setView(s, { y: g.pageTop - top }); return G(s, pid) }
/* the day's column: put it fully in view / out to the left behind the names / out to the right */
export async function dayAt(s, pid, iso, mode) {
  const g = await G(s, pid, iso); if (!g.col) return g
  const vis = g.wrapRight - g.nameRight, cw = g.col.right - g.col.left
  const cx = g.col.cx // content x of the cell's left
  const names = g.nameRight - (g.wrapRight - (g.wrapRight - g.nameRight)) // unused
  let x
  if (mode === 'mid') x = cx - (g.nameRight - (g.wrapRight - 0) * 0) - vis / 2 + 0 // refined below
  const wrapLeft = g.wrapRight - (await s.page.evaluate(() => document.querySelector('#page-leavewar .mx-wrap').clientWidth))
  const namesW = g.nameRight - wrapLeft
  if (mode === 'mid') x = cx - namesW - vis / 2
  else if (mode === 'left') x = cx - namesW + cw / 2 // half of it hidden behind the names
  else if (mode === 'leftfar') x = cx + 200 // wholly behind the names / left of them
  else if (mode === 'right') x = cx - namesW - vis + cw / 2 // half off the right edge
  else if (mode === 'rightfar') x = cx - namesW - vis - 300
  else if (mode === 'nearleft') x = cx - namesW - 10
  await setView(s, { x: Math.max(0, Math.round(x)) })
  return G(s, pid, iso)
}
export const ver = (a, b, tol = 2) => Math.abs((a ?? 0) - (b ?? 0)) < tol
export const brief = g => g && ({ page: g.page, row: [g.rowTop, g.rowBottom], band: [g.bandTop, g.bandBottom], rowIn: g.inView, y: g.y, x: g.x, dayIn: g.col && g.col.inView, day: g.col && g.col.text, toast: g.toast && g.toast.text, noteOverRow: g.rowOverToast, noteOverCell: g.cellCovered, dh: g.dh, nameRight: g.nameRight })

/* a new world: Saber on the Leave War, rows read */
export async function world(size, tag) {
  L.lot(tag, 'rr-a ' + tag)
  const s = await L.newRun(size)
  await L.signIn(s, 'ad')
  await L.goTo(s, 'leavewar'); await sleep(1800)
  const ids = await L.rowIds(s)
  return { s, ids }
}
export async function keyPress(s, k, name = null, settle = 1500) {
  await s.page.keyboard.press(k)
  if (name) await shot(s, name + '-0')
  await sleep(settle)
  if (name) await shot(s, name)
}
export const scrollY = s => s.page.evaluate(() => Math.round(scrollY))
