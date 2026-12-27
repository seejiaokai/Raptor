// c299-a-lib v1 (walker A, 6 Dec 26) — helpers over c299-lib for Admin -> Display (C1-C18). Never edits c299-lib.
import * as L from './c299-lib.mjs'
export * from './c299-lib.mjs'
const { sleep, say, press, shot, boxOf, shown } = L

/* everything about Display now: state, rows, preview boxes + show buttons, the open row's handle colours */
export const snap = async s => {
  const st = await L.dspState(s), rows = await L.dspRows(s)
  const pv = await s.page.evaluate(() => {
    const p = document.querySelector('.dsp-preview'); if (!p) return null
    return { boxes: [...p.querySelectorAll('.bl-sqn')].map(e => ({ t: e.textContent.trim(), bg: getComputedStyle(e).backgroundColor, c: getComputedStyle(e).color })),
      show: [...p.querySelectorAll('button')].map(b => ({ t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', color: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor })),
      words: p.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) }
  })
  const th = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="display-hue"]'), f = document.querySelector('[data-testid="display-light"]'); return e ? { hueThumb: e.style.getPropertyValue('--thumb'), lightThumb: f.style.getPropertyValue('--thumb'), lightTrack: f.style.getPropertyValue('--track') } : null })
  return { st, rows, pv, th }
}
/* a compact string of what the colours are */
export const brief = a => ({ st: a.st, rows: a.rows.map(r => `${r.num}${r.open ? '*' : ''} box ${r.box} text ${r.boxText} sw ${r.swatch}`), pvShow: a.pv && a.pv.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color}`), pvBoxes: a.pv && a.pv.boxes.map(x => `${x.t}:${x.c}`), th: a.th })

/* the real bell's colours, measured then closed: the Show buttons and every line's number, home-number */
export async function realBell(s, name = null) {
  const was = await L.bellOpenNow(s)
  if (!was) await L.bellOpen(s, name)
  const b = await L.bellRead(s)
  if (name) await shot(s, name + '-list', '[data-testid="bell-list"]')
  if (!was) await L.bellClose(s)
  return b && { show: b.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color}`), lines: b.lines.map(l => `${l.words.slice(0, 40)} | num ${l.num && l.num.t} ${l.num && l.num.color} | after ${l.after && l.after.t} ${l.after && l.after.color} | dot ${l.dot && l.dot.bg}`), empty: b.empty }
}

/* keys on a slider: focused (a Tab's landing), then pressed */
export async function keys(s, which, k, n = 1, name = null) {
  const loc = s.page.locator(`[data-testid="display-${which}"]`)
  if ((await s.page.evaluate(() => (document.activeElement && document.activeElement.getAttribute('data-testid')) || '')) !== `display-${which}`) await loc.focus()
  for (let i = 0; i < n; i++) await s.page.keyboard.press(k)
  await sleep(200)
  if (name) await shot(s, name)
}
/* a drag with the mouse on a slider's track: from the handle's place to a fraction of the track, in steps */
export async function dragMouse(s, which, frac, name = null, { slow = true } = {}) {
  const b = await boxOf(s, `[data-testid="display-${which}"]`); if (!b) return null
  const st = await L.dspState(s); const r = st[which === 'hue' ? 'hue' : 'light']
  const pad = 8, tw = b.w - 2 * pad
  const x0 = b.x + pad + ((r.v - r.min) / (r.max - r.min)) * tw, y = b.y + b.h / 2
  const x1 = b.x + pad + frac * tw
  await s.page.mouse.move(x0, y); await s.page.mouse.down()
  const n = slow ? 12 : 2
  for (let i = 1; i <= n; i++) { await s.page.mouse.move(x0 + (x1 - x0) * i / n, y); if (slow) await sleep(30) }
  if (name) await shot(s, name + '-mid')
  await s.page.mouse.up(); await sleep(250)
  if (name) await shot(s, name)
  return { x0: Math.round(x0), x1: Math.round(x1) }
}
/* a finger over CDP (Chromium touch): rests before it lifts (walk-scripts.md §4) */
export async function cdp(s) { if (!s.cdp) s.cdp = await s.p.ctx.newCDPSession(s.page); return s.cdp }
export async function finger(s, pts, { rest = 120, hold = 0 } = {}) {
  const c = await cdp(s)
  const t = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] })
  await t('touchStart', pts[0])
  for (const p of pts.slice(1)) { await t('touchMove', p); if (hold) await sleep(hold) }
  await sleep(rest); await t('touchEnd', null); await sleep(80)
}
export const lerp = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])
/* contrast of a number's letters against the row's own background (composited), WCAG */
export const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const rgbOf = str => (str.match(/[\d.]+/g) || []).slice(0, 3).map(Number)
export const contrast = (a, b) => { const la = lum(rgbOf(a)), lb = lum(rgbOf(b)); const [h, l] = la > lb ? [la, lb] : [lb, la]; return Math.round((h + 0.05) / (l + 0.05) * 100) / 100 }
/* the colour of the first opaque background up the open row's tree */
export const rowBg = (s, num) => s.page.evaluate(n => { let e = document.querySelector(`[data-testid="display-row-${n}"]`); while (e) { const b = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement } return 'rgb(15, 19, 25)' }, num)
/* the sized and placed controls */
export const boxes = s => s.page.evaluate(() => {
  const q = (sel, f = e => e) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } }
  return { save: q('[data-testid="display-save"]'), reset: q('[data-testid="display-reset"]'), hue: q('[data-testid="display-hue"]'), light: q('[data-testid="display-light"]'), row: q('.dsp-row.open'), scrollY: Math.round(scrollY), pageScroller: (() => { const a = document.querySelector('#page-admin'); return a ? Math.round(a.scrollTop) : null })() }
})
/* the band under the top bar for a failed save */
export const saveBand = L.band
export const wait = sleep
/* hold the lock */
export { say, shown }
