// fb-pages v1 (walker B): set / read one page's filter on either device — shared by the steps. Over fb-lib.
import * as L from './fb-lib.mjs'
const { A, sleep, shown, press, TT } = L
export const PAGES = ['inputs', 'logic', 'balances', 'editsched']
/* inputs on the phone keeps its boxes inside the Filters panel: open it, do the thing, shut it as a person would */
async function inPanel(s, fn) {
  let opened = false
  if (s.phone && !(await shown(s, '#inFSearch')) && await shown(s, '#inFiltersBtn')) { await press(s, '#inFiltersBtn', null, 500); opened = true }
  const r = await fn()
  if (opened && await shown(s, '#inFiltersBtn') && await shown(s, '#inFSearch')) await press(s, '#inFiltersBtn', null, 400)
  return r
}
export async function setFilter(s, pg, word = 'Reaper') {
  if (pg === 'inputs') { await A.go(s, 'inputs'); await sleep(700); await inPanel(s, async () => { await A.typeIn(s, '#inFSearch', word) }); await sleep(400) }
  else if (pg === 'logic') { await A.go(s, 'logic'); await sleep(700); await A.typeIn(s, '#lgSearch', word); await sleep(400) }
  else if (pg === 'balances') { await L.toBal(s); await L.balType(s, word) }
  else if (pg === 'editsched') { await A.go(s, 'editsched'); await sleep(1000); await A.typeIn(s, '#searchE', word); await sleep(500) }
  else if (pg === 'viewsched') { await A.go(s, 'viewsched'); await sleep(1000); await A.typeIn(s, '#searchV', word); await sleep(500) }
}
export async function readFilter(s, pg) {
  if (pg === 'inputs') { await A.go(s, 'inputs'); await sleep(700); return inPanel(s, async () => ({ search: await L.val(s, '#inFSearch'), filtersBtn: await L.txt(s, '#inFiltersBtn') })) }
  if (pg === 'logic') { await A.go(s, 'logic'); await sleep(700); return { search: await L.val(s, '#lgSearch'), btn: await L.txt(s, '#lgFilterBtn') } }
  if (pg === 'balances') { const b = await L.toBal(s); return { box: b.box, boxDrawn: b.boxDrawn, taken: b.viewTaken, people: b.people } }
  if (pg === 'editsched') { await A.go(s, 'editsched'); await sleep(1000); return { search: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) } }
  if (pg === 'viewsched') { await A.go(s, 'viewsched'); await sleep(1000); return { search: await L.val(s, '#searchV'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) } }
}
/* whole = no words, no lit pucks, Filters button without a count */
export const isWhole = r => r && (r.search ?? r.box ?? '') === '' && !r.hl && !(r.filtersBtn && /\d/.test(r.filtersBtn)) && !(r.btn && r.btn !== 'Filter')
export const readAll = async (s, pgs = PAGES) => { const o = {}; for (const p of pgs) o[p] = await readFilter(s, p); return o }
