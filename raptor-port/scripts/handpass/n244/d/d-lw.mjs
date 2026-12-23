// n244 d-lw v1 - walker D's Leave War helpers (4 Dec 26): a day's cell pressed at its own middle, the three posting
// doors opened by presses, each sheet's state read from what is drawn. Selectors copied from the markup that draws them
// (BidPicker.tsx one-day sheet `po-*`, SelectSheet.tsx drag window `sel-po-*`, the existing posting's sheet `postout-*`).
import * as L from './d-lib.mjs'
const { say, sleep, TT } = L
export const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
export async function toLW(s) {
  if (await L.curPage(s) !== 'leavewar') { await L.go(s, 'leavewar'); await sleep(1500) }
  if (!(await L.shown(s, 'lw-tab-grid'))) return
  const on = await s.page.evaluate(() => document.querySelector('[data-testid="lw-tab-grid"]')?.getAttribute('aria-selected') === 'true' || document.querySelector('[data-testid="lw-tab-grid"]')?.classList.contains('on'))
  if (!on) await L.pressAt(s, TT('lw-tab-grid'), 900)
}
/* the cell of a man's day: the month strip's button pressed if the cell is not drawn, the cell brought to the middle
   of the grid (a grid cell is not pinned), then checked that nothing stands over its middle, then pressed there */
export async function cellBox(s, pid, iso) {
  const sel = TT(`cell-${pid}-${iso}`)
  if (!(await s.page.locator(sel).count())) {
    const m = MON[+iso.slice(5, 7) - 1]
    if (await s.page.locator(TT('month-' + m)).count()) await L.pressAt(s, TT('month-' + m), 1000)
  }
  if (!(await s.page.locator(sel).count())) return null
  await s.page.locator(sel).first().evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await L.settle(s); await sleep(250)
  return s.page.evaluate(sel => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: r.left, y: r.top, w: r.width, h: r.height, clear: !!top && (top === e || e.contains(top)), over: top ? (top.dataset?.testid || top.className || top.tagName) : null } }, sel)
}
export async function cellPress(s, pid, iso, ms = 800) {
  const b = await cellBox(s, pid, iso)
  if (!b) { say('  cellPress: no cell', pid, iso); return null }
  if (!b.clear) say('  cellPress: something over the cell', pid, iso, b.over)
  await s.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); await sleep(ms)
  return b
}
/* the one-day door: the day, ⋯, Post out */
export async function oneDay(s, pid, iso) {
  await toLW(s)
  if (!(await cellPress(s, pid, iso))) return false
  if (!(await L.shown(s, 'bid-more'))) { say('  oneDay: no ⋯ on the sheet'); return false }
  await L.pressAt(s, TT('bid-more'), 500)
  const items = await menuItems(s)
  if (!(await L.shown(s, 'bid-postout'))) { say('  oneDay: no Post out in ⋯', items); return false }
  await L.pressAt(s, TT('bid-postout'), 700)
  return items
}
export const menuItems = s => s.page.evaluate(() => [...document.querySelectorAll('[role="menu"] [role="menuitem"], [role="menu"] button, .more-menu button, [data-testid$="-more-menu"] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || '') + ':' + e.textContent.replace(/\s+/g, ' ').trim()))
/* a drag across one man's days (mouse down on the first day, moved through, let go on the last) */
export async function dragDays(s, pid, isoA, isoB, steps = 12, holdMs = 0) {
  await toLW(s)
  const a = await cellBox(s, pid, isoA)
  const bsel = TT(`cell-${pid}-${isoB}`)
  const b = await s.page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, bsel)
  if (!a || !b) { say('  dragDays: no cells'); return false }
  await s.page.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await s.page.mouse.down(); if (holdMs) await sleep(holdMs)
  await s.page.mouse.move(b.x + b.w / 2, b.y + b.h / 2, { steps }); await sleep(60); await s.page.mouse.up(); await sleep(800)
  return true
}
export async function dragPostOut(s) {
  if (!(await L.shown(s, 'sel-more'))) { say('  dragPostOut: no ⋯ on the drag window'); return null }
  await L.pressAt(s, TT('sel-more'), 500)
  const items = await menuItems(s)
  if (!(await L.shown(s, 'sel-postout'))) { say('  dragPostOut: no Post out', items); return { items, ok: false } }
  await L.pressAt(s, TT('sel-postout'), 700)
  return { items, ok: true }
}
/* a sheet's state, drawn: pre = 'po' (one-day) | 'sel-po' (drag) | 'postout' (existing) */
export async function sheet(s, pre) {
  const cs = await L.chips(s, pre)
  const g = id => L.textOf(s, id)
  const date = pre === 'postout' ? 'postout-date' : pre + '-date'
  return {
    chips: L.litStr(cs), nLit: cs.filter(c => c.on).length, words: cs.map(c => c.t).join('|'),
    date: await L.attrOf(s, date, 'data-value'), dateText: await g(date), line: await g(pre + '-line'),
    blocked: await g(pre + '-blocked'), ask: await g(pre + '-delete-ask'), err: await g(pre === 'po' ? 'post-err' : pre === 'sel-po' ? 'sel-note' : 'postout-err'),
    transfer: await s.page.evaluate(() => /transfer/i.test([...document.querySelectorAll('[role="dialog"], .bidsheet, [data-testid$="-sheet"], [data-testid="bid-picker"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent).join(' '))),
    note: await L.noteNow(s)
  }
}
export const sstr = st => `chips[${st.chips}] lit=${st.nLit} date=${st.date} line="${st.line}"${st.blocked ? ' BLOCKED="' + st.blocked + '"' : ''}${st.ask ? ' ASK="' + st.ask + '"' : ''}${st.err ? ' ERR="' + st.err + '"' : ''}${st.note ? ' NOTE="' + st.note + '"' : ''}${st.transfer ? ' TRANSFER!' : ''}`
/* tap a chip at its middle (n times, gap ms between) */
export async function chip(s, pre, o, n = 1, gap = 600) { for (let i = 0; i < n; i++) { const b = await L.boxOf(s, TT(`${pre}-${o}`)); if (!b) { say('  chip: none', pre, o); return false } await s.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2); await sleep(gap) } return true }
/* the open sheet's own box (to crop the picture to) */
export const sheetBox = (s, id) => L.boxOf(s, TT(id))
export async function pickDate(s, boxId, iso) {
  await L.pressAt(s, TT(boxId), 600)
  for (let i = 0; i < 24; i++) {
    const d = await L.boxOf(s, `.dcal-card [data-iso="${iso}"]`)
    if (d) { await L.pressAt(s, d, 600); return true }
    const dir = await s.page.evaluate(iso => { const c = document.querySelector('.dcal-card [data-iso]'); return c && c.dataset.iso > iso ? 'Previous month' : 'Next month' }, iso)
    if (!(await L.boxOf(s, `.dcal-card .dcal-nav[aria-label="${dir}"]`))) break
    await L.pressAt(s, `.dcal-card .dcal-nav[aria-label="${dir}"]`, 350)
  }
  say('  pickDate: no day', iso); return false
}
