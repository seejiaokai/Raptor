/* [SEL-JUMP] his idea of 3 Dec 26 on design A's phone picture, drawn as option A2 (View-only Sched, phone):
   "Not yet signed" in the empty space of line 1, just left of the AL2 tag; "1 pending" in the empty space of line 2, left
   of the selector — no extra line. Where a mark does not fit its space it must not push anything, so it falls back to
   design A's place (the "Changed in" line). The script measures the room for every day name and draws the hard cases.
   his iPhone 402 and the narrowest phone 375 (WebKit, 2x). Nothing saved. Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
const DI = 0, S = `#vWeek section.day[data-day="${DI}"]`
L.SIZES.N = { eng: L.SIZES.P.eng, opts: { ...L.SIZES.P.opts, viewport: { width: 375, height: 812 } } }
const KS = ['font', 'letterSpacing', 'color', 'background', 'borderWidth', 'borderStyle', 'borderColor', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace']

const redraw = (p, opt = {}) => p.evaluate(([s, opt, KS]) => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  const keep = e => { const c = getComputedStyle(e); for (const k of KS) e.style[k] = c[k]; e.style.margin = '0'; e.style.textTransform = 'none'; return e }
  h.querySelector('.dbeak.work')?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
  sel.style.marginLeft = 'auto'
  const tag = h.querySelector('.dhver .verchip'), badge = h.querySelector('.badge'), dt = h.querySelector('.dt'), nys = h.querySelector('.nysmark'), pend = h.querySelector('.dpend')
  if (opt.badge) badge.textContent = opt.badge
  if (opt.nys && nys) nys.textContent = opt.nys
  if (opt.pend && pend) pend.firstChild.textContent = opt.pend
  const out = {}
  const fall = []
  if (nys) {   /* line 1: the room between the date and the tag, measured with the mark out of the way */
    const w = nys.getBoundingClientRect().width; nys.remove()
    const room = h.querySelector('.dhver').getBoundingClientRect().left - dt.getBoundingClientRect().right - 12   // a 6px gap each side
    out.nys = `${Math.round(w)} wide, room ${Math.round(room)}`
    if (w <= room) tag.before(nys); else { fall.push(nys); out.nys += ' — DOES NOT FIT, falls back' }
  }
  if (pend) {  /* line 2: the room left of the selector */
    const w = pend.getBoundingClientRect().width; pend.remove()
    const a = h.getBoundingClientRect(), pad = parseFloat(getComputedStyle(h).paddingLeft)
    const room = sel.getBoundingClientRect().left - (a.left + pad) - 6
    out.pend = `${Math.round(w)} wide, room ${Math.round(room)}`
    if (w <= room) sel.before(pend); else { fall.push(pend); out.pend += ' — DOES NOT FIT, falls back' }
  }
  if (fall.length && key) {
    const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px -4px'
    for (const e of fall) { grp.appendChild(e); keep(e) }
    key.appendChild(grp)
  }
  return out
}, [S, opt, KS])
const place = p => p.evaluate(s => {
  const sec = document.querySelector(s), h = sec.querySelector('.day-head'), a = h.getBoundingClientRect()
  const r = q => { const e = sec.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x - a.x, b.y - a.y, b.width, b.height].map(Math.round).join(',') }
  return { sel: r('select.dver'), tag: r('.day-head .verchip'), info: r('.dinfobtn'), badge: r('.day-head .badge'), head: r('.day-head'), body: Math.round(sec.querySelector('.day-body').getBoundingClientRect().y - a.y) }
}, S)
async function shot(p, name) {
  const box = await p.evaluate(s => { const sec = document.querySelector(s), a = sec.querySelector('.day-head').getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect(); return { x: a.x, y: a.y, width: a.width, height: z.y - a.y + 6 } }, S)
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}
/* the room on line 1 for every day name, with and without "· Today" (the issued view: no mark in the way) */
const rooms = p => p.evaluate(s => {
  const h = document.querySelector(s + ' .day-head'), dow = h.querySelector('.dow'), dt = h.querySelector('.dt'), keepD = dow.textContent, keepT = dt.textContent, out = []
  for (const n of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']) for (const t of ['Jul 13 · Today', 'Jul 13']) {
    dow.textContent = n; dt.textContent = t
    out.push(`${n}${t.includes('Today') ? ' (today)' : ''} ${Math.round(h.querySelector('.dhver').getBoundingClientRect().left - dt.getBoundingClientRect().right - 12)}`)
  }
  dow.textContent = keepD; dt.textContent = keepT
  return out.join(' | ')
}, S)

const CASES = { P: [['A2', {}], ['A2-hard', { nys: 'Not yet published', pend: '12 pending' }], ['A2-badge', { badge: '2 (142) 6 (149)' }]], N: [['A2', {}], ['A2-hard', { nys: 'Not yet published', pend: '12 pending' }]] }
for (const size of ['P', 'N']) {
  const tag = size === 'P' ? 'phone' : 'phone375'
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING')
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = () => p.locator(`${S} select.dver`).first()
  await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  L.log(`${tag} room on line 1 (AL2 tag, "4 X 4")`, await rooms(p))
  for (const [nm, opt] of CASES[size]) {
    await sel().selectOption('working'); await L.wait(p, 500); await sel().selectOption('issued'); await L.wait(p, 600)
    await redraw(p, opt); await L.wait(p, 200); const a = await place(p); await shot(p, `${nm}-${tag}-issued`)
    await sel().selectOption('working'); await L.wait(p, 700)
    const fit = await redraw(p, opt); await L.wait(p, 200); const w = await place(p); await shot(p, `${nm}-${tag}-working`)
    const m = Object.keys(a).filter(k => a[k] !== w[k])
    L.log(`${nm}-${tag}`, JSON.stringify(fit), m.length ? 'MOVED: ' + m.join(' ') + ' ' + JSON.stringify({ a, w }) : 'nothing moves')
  }
  L.log('errors', p.errs)
  await b.close()
}
