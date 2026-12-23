// g3-lib v1 (walker G3, chat 435, 16 Dec 26) — helpers over the host's recipe (r375/rr-lib.mjs). Never edits it.
import * as L from '../r375/rr-lib.mjs'
export * from '../r375/rr-lib.mjs'
const { sleep, say, shot, press } = L
export const T = id => `[data-testid="${id}"]`
export const D1440 = { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }
export const CLOCK = new Date('2026-01-05T09:00:00+08:00')
export const mkP = (phone, extra = {}) => L.profile({ size: phone ? L.PHONE : D1440, clock: CLOCK, ...extra })
export const tag = s => s.phone ? 'p' : 'd'
/* every visible data-testid + button words on the page, in a layer (the whole page) */
export const ids = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }).map(e => e.dataset.testid))
export const buttons = s => s.page.evaluate(() => [...document.querySelectorAll('button, [role=button], a, select, input, textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }).map(e => `${e.tagName.toLowerCase()}#${e.id || ''}[${e.dataset.testid || ''}] ${(e.value && e.tagName !== 'BUTTON' ? 'val=' + e.value : e.textContent).replace(/\s+/g, ' ').trim().slice(0, 40)}`))
/* a rect proof: the box is inside the screen and the element at its centre is it (lesson 28) */
export const onScreen = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (!e) return { drawn: false }
  const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2
  const h = document.elementFromPoint(cx, cy)
  return { drawn: true, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, hit: !!h && (h === e || e.contains(h)), box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], vp: [innerWidth, innerHeight] }
}, sel)
/* press a control on a phone only once proved on screen; record when not */
export async function pressSafe(s, sel, name, settle) {
  if (s.phone) {
    let o = await onScreen(s, sel)
    if (o.drawn && !(o.inside && o.hit)) { await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' }), sel); await sleep(300); const o2 = await onScreen(s, sel); say('  pressSafe: was off screen', sel, JSON.stringify(o), '->', JSON.stringify(o2)); if (!(o2.inside && o2.hit)) { say('  pressSafe: STILL not reachable', sel); s.unreach = (s.unreach || []).concat(sel) } }
  }
  return press(s, sel, name, settle)
}
/* saved record reads */
export const recs = s => s.page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/raptor:leavewar\/[^:]*@rec:/.test(k)) o[k] = localStorage.getItem(k) } return o })
export const lsKeys = s => s.page.evaluate(() => Object.keys(localStorage))
export async function toMonth(s, mon) { await press(s, T('month-' + mon), null, 900) }
/* bid text of a window */
export const windowText = s => s.page.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]') || document.querySelector('[role=dialog]'); return w ? w.textContent.replace(/\s+/g, ' ').trim().slice(0, 600) : null })
export const pageText = (s, sel) => s.page.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, sel)
