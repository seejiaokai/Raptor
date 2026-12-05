// f-slide v2 (v2: the band foot read as the pad; three frames recorded before the press) - walker F's shared steps for D3222's slide: put a man's row half under the pinned rows by the wheel (the
// browser's own input, nothing scripted into the page's scroll), press the part of it that shows at that part's middle,
// and read where his name ends against the band's foot, with every frame's scroll position recorded.
import * as L from './f-lib.mjs'
const { say, J } = L
export const band = s => s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) })
/* the band's real foot: the pinned top row's bottom, read from the page (compared with the root's pad) */
// v2: the band's foot is the pinned band's own foot - the root's scroll-padding-top + --pin-band (118.2 on his PC), the
// line under which the list shows; v1 read the search row's bottom (105.2), which is 13px inside the band.
export const bandFoot = s => s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return Math.round(((parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0)) * 10) / 10 })
export const rowBox = (s, cs, scope = '#page-admin') => s.page.evaluate(({ cs, scope }) => {
  const rows = [...document.querySelectorAll(scope + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
  const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
  if (!r) return null
  const b = r.getBoundingClientRect(), n = r.querySelector('.acc-name')?.getBoundingClientRect(), t = r.querySelector('.acc-tap')?.getBoundingClientRect()
  return { top: Math.round(b.top * 10) / 10, bottom: Math.round(b.bottom * 10) / 10, x: b.left, w: b.width, nameTop: n && Math.round(n.top * 10) / 10, nameBottom: n && Math.round(n.bottom * 10) / 10, tap: t && { x: t.left, y: t.top, w: t.width, h: t.height }, open: !!r.querySelector('.acc-edit'), short: r.querySelector('.acc-edit')?.dataset.short === '1' }
}, { cs, scope })
/* wheel until the row's top stands `cut` px above the band's foot (name half hidden); reports the reached place */
export async function cutRow(s, cs, cut = 14, scope) {
  for (let i = 0; i < 40; i++) {
    const foot = await bandFoot(s), b = await rowBox(s, cs, scope)
    if (!b) return null
    const want = foot - cut, d = b.top - want
    if (Math.abs(d) <= 3) return { foot, row: b }
    await L.wheel(s, Math.max(-700, Math.min(700, Math.round(d))), 1100, 450)
    await L.settle(s)
  }
  const foot = await bandFoot(s), b = await rowBox(s, cs, scope)
  return { foot, row: b, approx: true }
}
/* press the part of the row that shows below the band, at its middle (on the row's tap area where it shows) */
export async function pressCut(s, cs, scope, { dy = null, dbl = false } = {}) {
  const foot = await bandFoot(s), b = await rowBox(s, cs, scope)
  const tap = b.tap || { x: b.x, y: b.top, w: b.w, h: b.bottom - b.top }
  const vis0 = Math.max(foot, tap.y), vis1 = Math.min(tap.y + tap.h, b.bottom)
  const y = dy != null ? foot + dy : (vis0 + vis1) / 2
  const x = tap.x + Math.min(tap.w / 2, 160)
  await L.recStart(s); await L.frames(s, 3)
  const y0 = await s.page.evaluate(() => scrollY)
  if (dbl) await s.page.mouse.dblclick(x, y); else await s.page.mouse.click(x, y)
  await L.frames(s, 2)
  await L.settle(s); await L.sleep(500)
  const rec = await L.recStop(s)
  const ys = rec.frames.map(f => f[1]).filter((v, j, a) => j === 0 || v !== a[j - 1])
  const lits = rec.frames.map(f => f[2]).filter((v, j, a) => j === 0 || v !== a[j - 1])
  const whites = rec.frames.map(f => f[3]).filter((v, j, a) => j === 0 || v !== a[j - 1])
  const a = await rowBox(s, cs, scope), foot1 = await bandFoot(s)
  return { pressed: { x: Math.round(x), y: Math.round(y) }, before: { top: b.top, nameTop: b.nameTop, foot }, y0, ySeq: ys.length > 10 ? [...ys.slice(0, 5), '…', ...ys.slice(-3)] : ys, nY: ys.length, after: a && { top: a.top, nameTop: a.nameTop, nameBottom: a.nameBottom, open: a.open, short: a.short }, foot: foot1, nameClear: a ? a.nameTop >= foot1 - 0.5 : null, gap: a ? Math.round((a.nameTop - foot1) * 10) / 10 : null, lits, whites, y1: await s.page.evaluate(() => scrollY) }
}
export async function closeOpen(s) {
  const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'cancel'); return true })
  if (cb) await L.bringAndPress(s, '[data-fw="cancel"]', 500)
  return cb
}
