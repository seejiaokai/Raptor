// rr-lib v1 (chat 375, 12 Dec 26) — the walk library for the D672 row fix ([LW-RETURN-KEEPS-SEARCH]'s D672 note: an Undo
// or Redo of a Leave War change brings the man's ROW into view, up or down, only when it is out of view). Helpers over the
// c299 library, never edited (settings from its first line: --out REQUIRED, --dist the frozen build, --only a step filter).
// The host's route probe (rr-host.mjs) proved goTo, tapCell, placeLL, rowPlace and the Undo / Redo buttons on the frozen
// build of 5edc2a912 before any walker started (walk-scripts.md §1, §2).
export * from '../c299/c299-a-lib.mjs'
import * as A from '../c299/c299-a-lib.mjs'
const { press, sleep, say } = A

export const TT = id => `[data-testid="${id}"]`
export const dev = s => s.phone ? 'p' : 'd'
/* desktop: the top bar's link; phone: the ☰ menu's link (as a person does) */
export async function goTo(s, name, tag = null) {
  if (!s.phone) return A.go(s, name)
  await press(s, '#burger', null, 700)
  await press(s, `#drawerNav a[data-page="${name}"]`, tag, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  goTo: CURPAGE never', name))
}
/* a new profile: desktop Chromium started at 125% (his PC), phone WebKit 402 by touch */
export async function newRun(size) { const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); return A.win(p) }
/* the person ids of the grid's rows, in the order drawn */
export const rowIds = s => s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid^="row-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.getAttribute('data-testid').slice(4)))
/* a man's grid id from his callsign, as the name column shows it */
export const gridPid = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* WHERE HIS ROW STANDS — the build's own measure of "in view" (cellring.ts rowBand), read independently: below the grid's
   date row (or, scrolled past it, its pinned copy under the top bar) and above the window's foot. A RECORD reads the
   numbers; a PASS needs inView true. Also the day's column: wholly right of the frozen names and left of the grid's edge. */
export const rowPlace = (s, pid, iso = null) => s.page.evaluate(([id, iso]) => {
  const row = document.querySelector(`#page-leavewar [data-testid="row-${id}"]`)
  const r = row ? row.getBoundingClientRect() : null
  const head = [...document.querySelectorAll('#page-leavewar tbody.mxhead')].find(el => !el.closest('.mxfixed'))
  const h = head ? head.getBoundingClientRect() : null
  const barEl = document.querySelector('.topbar'); const bar = barEl ? barEl.getBoundingClientRect().bottom : 0
  const top = Math.max(bar, h ? Math.max(h.bottom, bar + h.height) : bar)
  let col = null
  if (iso) {
    const c = document.querySelector(`[data-testid="cell-${id}-${iso}"]`)
    const wrap = document.querySelector('#page-leavewar .mxwrap, #page-leavewar [data-testid="matrix-wrap"]')
    if (c) { const b = c.getBoundingClientRect(); col = { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), text: c.textContent.replace(/\s+/g, ' ').trim() } }
    if (wrap && col) { const w = wrap.getBoundingClientRect(); col.wrapLeft = Math.round(w.left); col.wrapRight = Math.round(w.right) }
  }
  return { drawn: !!r && r.height > 0, rowTop: r ? Math.round(r.top) : null, rowBottom: r ? Math.round(r.bottom) : null, bandTop: Math.round(top), bandBottom: innerHeight, inView: !!r && r.height > 0 && r.top >= top - 1 && r.bottom <= innerHeight + 1, scrollY: Math.round(scrollY), scrollX: Math.round(scrollX), col }
}, [pid, iso])
/* tap a man's cell on a day (the month brought up by its month button first), then the code in the picker */
export async function tapCell(s, pid, iso, tag = null) {
  const sel = `[data-testid="cell-${pid}-${iso}"]`
  await s.page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {})
  await sleep(300)
  return press(s, sel, tag, 900)
}
export async function placeLL(s, pid, iso, tag = null, code = 'LL') {
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(iso.slice(5, 7)) - 1]
  await press(s, TT(`month-${MON}`), null, 900)
  await tapCell(s, pid, iso, tag ? tag + '-cell' : null)
  const ok = await press(s, TT(`bid-${code}`), tag ? tag + '-placed' : null, 1100)
  /* a confirmation the real control can raise (below zero: tap the same leave again) is answered as a person would */
  if (await A.shown(s, TT(`bid-${code}`))) { say('  placeLL: picker still up, pressing again'); await press(s, TT(`bid-${code}`), null, 1100) }
  return ok
}
export const undo = (s, tag = null, settle = 1200) => press(s, '#undoBtn', tag, settle)
export const redo = (s, tag = null, settle = 1200) => press(s, '#redoBtn', tag, settle)
export const cellText = (s, pid, iso) => s.page.evaluate(sel => { const c = document.querySelector(sel); return c ? c.textContent.replace(/\s+/g, ' ').trim() : null }, `[data-testid="cell-${pid}-${iso}"]`)
export const toTop = async s => { await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(500) }
