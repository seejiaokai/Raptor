/* The bold time (D4400, D4421) drawn on the real app: chat 538, 23 Dec 26. The world, the ONE transform, the crop. */
import { chromium, webkit } from '@playwright/test'
import * as I from '../../../scripts/handpass/ith-lib.mjs'
import { launchWalk, walkPreview, walkAddress } from '../../../scripts/handpass/walk-late.mjs'
export { I }
export const U = '10:40H: FIRST WAVE RU IN TIME + WX/NOTAMS'
export const A = ['VL IN TIME 09:00', 'RU IN TIME 10:00', U], B = ['VL IN TIME 09:00 BRIEF 10:20', 'RU IN TIME 25:90', '2590 VL']
export async function world(phone = false) {
  const browser = await launchWalk(walkPreview('auto'), phone ? webkit : chromium, { headless: true })
  const ctx = await browser.newContext(phone ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage(), errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => { errors.push('PAGEERROR ' + e.message); console.log('PAGEERROR', e.message) })
  const base = walkAddress(browser)
  await page.goto(base + '/'); await I.calm(page); await I.LIB.login(page, 'a')
  return { browser, ctx, page, errors, base, phone }
}
export async function setLines(w, surf, di, gi, want) {
  await I.show(w, surf, di)
  const st = async () => (await I.state(w, surf, di, gi)).stored
  while ((await st()).length > Math.max(1, want.length)) await I.dropLine(w, surf, di, gi, (await st()).length - 1)
  for (let i = 0; i < want.length; i++) {
    if (i >= (await st()).length) await I.addLine(w, surf, di, gi)
    if ((await st())[i] !== want[i]) await I.typeLine(w, surf, di, gi, i, want[i], 'Enter')
  }
  I.check('stored as asked', await st(), want)
}
export async function publish(w) { await I.show(w, 'board', 0); const r = await I.LIB.publish(w.page, 0); I.record('publish', r); return r }
/* THE ONE TRANSFORM: the first real clock of each In-time line in <b>; no real clock, no bold. sel: which lines. */
export const bold = (page, sel) => page.evaluate(s => {
  const LEAD = '(^|[^A-Za-z0-9]|(?:^|[^A-Za-z0-9])IN[\\s-]*TIME)', TAIL = '(?=$|[^A-Za-z0-9]|IN[\\s-]*TIME(?![A-Za-z]))'
  const CLOCK = new RegExp(LEAD + '(?:(\\d{1,2}):(\\d{2})|(\\d{3,4}))((?:\\s*[HL])?)' + TAIL, 'gi')
  const out = []
  for (const el of document.querySelectorAll(s)) {
    if (!el.getClientRects().length) continue
    if (el.__was == null) el.__was = el.innerHTML
    const t = el.textContent; let at = -1, end = -1
    for (const m of t.matchAll(CLOCK)) {
      const h = m[2] != null ? +m[2] : +m[4].slice(0, -2), mi = m[2] != null ? +m[3] : +m[4].slice(-2)
      if (h < 24 && mi < 60) { at = m.index + m[1].length; end = m.index + m[0].length; break }
    }
    const before = el.innerHTML, w0 = el.getBoundingClientRect()
    if (at < 0) el.replaceChildren(t)
    else { const b = document.createElement('b'); b.textContent = t.slice(at, end); el.replaceChildren(...[t.slice(0, at), b, t.slice(end)].filter(x => x !== '')) }
    const w1 = el.getBoundingClientRect()
    out.push({ before, after: el.innerHTML, sameWords: el.textContent === t, boxSame: w0.height === w1.height && w0.width === w1.width })
  }
  return out
}, sel)
export const unbold = (page, sel) => page.evaluate(s => { for (const el of document.querySelectorAll(s)) if (el.__was != null) { el.innerHTML = el.__was; delete el.__was } }, sel)
const root = s => s === 'board' ? '#schedBoard' : '#eWeek'
export const lines = (s, di, gi) => `${root(s)} .intimes[data-intimes="${di}|${gi}"] .itline`
/* the lines in the middle of the screen, nothing held, the just-added ring and any note gone */
export async function place(w, surf, di, gi) {
  const p = w.page, blk = p.locator(`${root(surf)} .intimes[data-intimes="${di}|${gi}"]:visible`).first()
  if (!w.phone) await p.mouse.move(2, 2)
  await p.evaluate(() => document.activeElement?.blur())
  await blk.evaluate(e => e.scrollIntoView({ block: 'center' })); await I.sleep(7000)
  return blk
}
/* today, then proposed: the same crop, from the wave's heading to the foot of its In-time lines */
export async function pair(w, surf, di, gi, n, size) {
  const p = w.page, blk = await place(w, surf, di, gi)
  const clip = await blk.evaluate(e => {
    const go = e.closest('.go, .sb-go'), h = go.querySelector('.go-tab, .sb-go-h'), a = h.getBoundingClientRect(), b = e.getBoundingClientRect()
    const x = Math.max(0, Math.min(a.left, b.left) - 6), y = Math.max(0, Math.min(a.top, b.top) - 6)
    return { x, y, width: Math.min(innerWidth, Math.max(a.right, b.right) + 6) - x, height: Math.max(a.bottom, b.bottom) + 6 - y }
  })
  console.log('clip', JSON.stringify(clip))
  await p.screenshot({ path: `${I.SHOTS}/${n}-today-${size}.png`, clip })
  const styles = () => p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).map(e => { const b = e.querySelector('b'), c = getComputedStyle(b || e), l = getComputedStyle(e); return [b?.textContent || '(none)', c.fontWeight, c.color, 'line:', l.color, l.textDecorationLine, l.textDecorationStyle, e.getAttribute('data-alc'), e.getAttribute('data-aln')].join(' ') }), lines(surf, di, gi))
  I.record('today', await styles())
  const did = await bold(p, lines(surf, di, gi)); did.forEach(d => console.log('  ', JSON.stringify(d)))
  I.record('proposed', await styles())
  await p.screenshot({ path: `${I.SHOTS}/${n}-proposed-${size}.png`, clip })
  await unbold(p, lines(surf, di, gi))
}
