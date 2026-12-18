/* [AL-LOOK] round 3, walker B — small helpers over alw-lib.mjs (every write through the app's controls). */
import * as L from './alw-lib.mjs'
console.log('alw-r3b-lib v1')
export const read = (p, sel) => p.locator(sel).first().evaluate(e => {
  const s = getComputedStyle(e); const r = e.getBoundingClientRect()
  return { text: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 30), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, color: s.color, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
})
/* every drawn copy of a request name (Unavailable and Personal Inputs both draw it): index, parent label, mark, line */
export const copies = (p, id) => p.evaluate(id => [...document.querySelectorAll(`#eWeek [data-inpedit="${id}"]`)].map((e, i) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { i, text: e.textContent.trim().slice(0, 14), parent: ((e.closest('.inpsec,.unav,.pinp,[class*=input],[class*=unav]') || {}).className || '').toString().slice(0, 30), shown: r.width > 0, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, style: s.textDecorationStyle, thick: s.textDecorationThickness, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] } }), id)
/* click a plain part of the page (not a box): the day's own heading text area */
export async function away(p) {
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
  await L.wait(p, 900)
}
/* first Monday flight remark with words / first area with words */
export async function firstRemark(p, di = 0) {
  const rk = p.locator(`#eWeek .txed[data-txt^="fr:${di}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first()
  return { rk, key: await rk.getAttribute('data-txt') }
}
export async function firstArea(p, di = 0) {
  const ar = p.locator(`#eWeek .areacell[data-area^="${di}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first()
  return { ar, key: await ar.getAttribute('data-area') }
}
/* erase with tap (phone) or click (desktop) then Ctrl+A + Backspace/Delete */
export async function tapBox(p, loc) {
  await loc.scrollIntoViewIfNeeded()
  const b = await loc.boundingBox()
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  if (p.size === 'D') await p.mouse.click(x, y); else await p.touchscreen.tap(x, y)
  await L.wait(p, 400)
}
export async function erase(p, loc, key = 'Backspace') {
  await tapBox(p, loc)
  await p.keyboard.press('Control+A'); await p.keyboard.press(key); await L.wait(p, 300)
}
/* the request names: the Unavailable / Personal Inputs buttons on Edit Schedule */
export const inpButtons = p => p.evaluate(() => [...document.querySelectorAll('#eWeek [data-inpedit]')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const s = getComputedStyle(e); return { text: e.textContent.trim().slice(0, 30), id: e.getAttribute('data-inpedit'), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, style: s.textDecorationStyle, tag: e.tagName, cls: String(e.className).slice(0, 30) } }))
