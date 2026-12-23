// g2-lib v1 (walker G2, chat 435) — helpers over rr-lib for the Approvals walk. Never edits the shared libraries.
export * from '../r375/rr-c-lib.mjs'
import * as L from '../r375/rr-c-lib.mjs'
const { sleep, say, press, shot } = L
export const DESK14 = { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }
export const CLOCK = () => new Date('2026-01-05T09:00:00+08:00')
export const ph = s => s.phone
export const tag = s => (s.phone ? 'p' : 'd')
/* a fresh world signed in as admin at Approvals */
export async function start(size, { who = 'ad', dz = null, clock = CLOCK(), tabApprovals = true } = {}) {
  const p = await L.profile({ size, dz, clock })
  const s = await L.win(p)
  await L.signIn(s, who)
  await L.goTo(s, 'leavewar'); await sleep(1800)
  if (tabApprovals) await openAppr(s)
  return s
}
export async function openAppr(s, name = null) { await press(s, '[data-testid="lw-tab-approvals"]', name, 1000) }
export async function openGrid(s, name = null) { await press(s, '[data-testid="lw-tab-grid"]', name, 1000) }
/* the waiting lines drawn: testid, who, dates text, boxes */
export const lines = s => s.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  return [...document.querySelectorAll('[data-testid^="appr-line-"]')].filter(vis).map((e, i) => {
    const r = e.getBoundingClientRect(); const d = e.querySelector('[data-testid="appr-dates"]'); const a = e.querySelector('[data-testid="appr-approve"]'); const f = e.querySelector('[data-testid="appr-refuse"]')
    const bx = x => { if (!x) return null; const b = x.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) } }
    return { i, id: e.dataset.testid, text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 120), dates: d ? d.textContent.trim() : null, top: Math.round(r.top), h: Math.round(r.height), a: bx(a), f: bx(f), d: bx(d), outlined: e.classList.contains('lw-ring') }
  })
})
/* the n-th line's control box */
export const lineBox = async (s, n, which = 'approve') => { const l = (await lines(s))[n]; return l ? l[which === 'approve' ? 'a' : which === 'refuse' ? 'f' : 'd'] : null }
export const tap = async (s, b, name = null, settle = 0) => {
  if (!b) { say('  tap: no box'); return null }
  const x = b.x + b.w / 2, y = b.y + b.h / 2
  if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y)
  if (name) await shot(s, name + '-0')
  if (settle) await sleep(settle)
  if (name) await shot(s, name)
  return { x: Math.round(x), y: Math.round(y) }
}
/* the note: any visible element of the approvals page whose text starts with Approved/Refused/Undid and has an Undo button */
export const apprNote = s => s.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
  const root = document.querySelector('[data-testid="approvals-page"]') || document
  const cand = [...root.querySelectorAll('[data-testid]')].filter(vis).filter(e => /note|undo|toast/i.test(e.dataset.testid))
  return cand.map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.testid, text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 100), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } })
})
export const counts = s => s.page.evaluate(() => ({
  tab: document.querySelector('[data-testid="lw-approvals-count"]')?.textContent.trim() ?? null,
  sub: document.querySelector('[data-testid="appr-sub"]')?.textContent.trim() ?? null,
  all: document.querySelector('[data-testid="appr-approve-all"]')?.textContent.trim() ?? null,
  nlines: [...document.querySelectorAll('[data-testid^="appr-line-"]')].filter(e => e.getBoundingClientRect().height > 1).length,
}))
/* positions of fixed things, to prove nothing else moves */
export const anchors = s => s.page.evaluate(() => {
  const q = sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }
  return { sub: q('[data-testid="appr-sub"]'), all: q('[data-testid="appr-all"]'), pick: q('[data-testid="appr-pick"]'), aa: q('[data-testid="appr-approve-all"]'), scroll: q('[data-testid="appr-scroll"]'), jan: q('[data-testid="appr-m-2026-01"]'), feb: q('[data-testid="appr-m-2026-02"]') }
})
export const scrollState = s => s.page.evaluate(() => { const e = document.querySelector('[data-testid="appr-scroll"]'); return { sTop: e ? Math.round(e.scrollTop) : null, sH: e ? e.scrollHeight : null, cH: e ? e.clientHeight : null, winY: Math.round(scrollY) } })
export const atPoint = (s, x, y) => s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('[data-testid]')?.dataset.testid || e.tagName) + '|' + (e.textContent || '').trim().slice(0, 30) : null }, [x, y])
export const vp = s => s.page.evaluate(() => [innerWidth, innerHeight])
export const sel = id => `[data-testid="${id}"]`
/* an in-page frame recorder: every animation frame, the tops of the lines, the note's words and box, the page's counts */
export const recStart = s => s.page.evaluate(() => {
  window.__rec = []; window.__recOn = true; const t0 = performance.now(); window.__press = null; window.__t0 = t0
  if (!window.__pdOn) { window.__pdOn = true; addEventListener('pointerdown', () => { if (window.__press === null && window.__recOn) window.__press = Math.round(performance.now() - window.__t0) }, true) }
  const f = () => {
    if (!window.__recOn) return
    const lines = [...document.querySelectorAll('[data-testid^="appr-line-"]')].filter(e => e.getBoundingClientRect().height > 1)
    const n = document.querySelector('[data-testid="appr-note"]'); const nr = n ? n.getBoundingClientRect() : null
    window.__rec.push({ t: Math.round(performance.now() - t0), tops: lines.map(e => Math.round(e.getBoundingClientRect().top * 10) / 10), n: lines.length, note: n && nr.width > 1 ? n.innerText.replace(/\s+/g, ' ').trim() : null, ny: nr && nr.width > 1 ? Math.round(nr.top) : null, tab: document.querySelector('[data-testid="lw-approvals-count"]')?.textContent.trim() ?? null, sub: document.querySelector('[data-testid="appr-sub"]')?.textContent.trim() ?? null })
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
export const recStop = s => s.page.evaluate(() => { window.__recOn = false; const r = window.__rec; r.press = window.__press; return { press: window.__press, frames: r } }).then(o => { o.frames.press = o.press; return o.frames })
/* from frames: first frame the line count dropped, the first and last frame in which any surviving line moved, the note's first frame */
export function summarize(fr) {
  const n0 = fr[0]?.n; const out = { frames: fr.length, n0 }
  const drop = fr.find(f => f.n < n0); out.tDrop = drop ? drop.t : null; out.nAfter = fr[fr.length - 1]?.n
  let first = null, last = null
  for (let i = 1; i < fr.length; i++) { const a = fr[i - 1], b = fr[i]; if (a.n === b.n && a.tops.some((t, k) => Math.abs(t - b.tops[k]) > 0.4)) { first ??= b.t; last = b.t } }
  out.slideFrom = first; out.slideTo = last
  const P = fr.press ?? 0
  for (const k of ['tDrop', 'slideFrom', 'slideTo']) if (out[k] !== null) out[k] -= P
  out.press = P; out.maxDt = fr.reduce((m, f, i) => i ? Math.max(m, f.t - fr[i - 1].t) : m, 0); out.slideLen = out.slideFrom !== null ? out.slideTo - out.slideFrom : null
  const nf = fr.find(f => f.t >= P && f.note && f.note !== fr[0].note) || fr.find(f => f.t >= P && f.note); out.tNote = nf ? nf.t - P : null; out.note = fr[fr.length - 1].note
  out.tabEnd = fr[fr.length - 1]?.tab; out.subEnd = fr[fr.length - 1]?.sub
  return out
}
export const scrollTo = (s, y) => s.page.evaluate(y => {
  const e = document.querySelector('[data-testid="appr-scroll"]')
  const inner = e && e.scrollHeight > e.clientHeight + 1
  if (inner) { e.scrollTop = y === 'foot' ? e.scrollHeight : y; return { inner: true, v: Math.round(e.scrollTop) } }
  window.scrollTo(0, y === 'foot' ? 1e6 : y); return { inner: false, v: Math.round(scrollY) }
}, y)
/* a finger held for ms at a point (Chromium touch over CDP) or a held mouse button */
export async function hold(s, x, y, ms) {
  if (!s.phone) { await s.page.mouse.move(x, y); await s.page.mouse.down(); await sleep(ms); await s.page.mouse.up(); return }
  const c = await L.cdp(s)
  const t = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] })
  await t('touchStart', [x, y]); await sleep(ms); await t('touchEnd', null)
}
export const center = b => [b.x + b.w / 2, b.y + b.h / 2]
/* a double tap/click at a point, gap ms apart */
export async function dbl(s, b, gap = 70) { const [x, y] = center(b); if (s.phone) { await s.page.touchscreen.tap(x, y); await sleep(gap); await s.page.touchscreen.tap(x, y) } else { await s.page.mouse.click(x, y); await sleep(gap); await s.page.mouse.click(x, y) } }
export const pressAt = async (s, x, y) => { if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y) }
export const SIZES = process.argv.includes('--phone') ? ['p'] : process.argv.includes('--d125') ? ['d125'] : ['d']
export const mk = async (kind, opts = {}) => kind === 'p' ? start(PHONEW(), opts) : kind === 'd125' ? start(L.DESK, { dz: 1.25, ...opts }) : start(DESK14, opts)
export const PHONEW = () => L.PHONE
