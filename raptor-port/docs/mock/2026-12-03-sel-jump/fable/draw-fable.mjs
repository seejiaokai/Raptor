/* [SEL-JUMP] the fresh Fable's designs (his D3077, D3078, 3 Dec 26): View-only Sched's Monday, published to AL2 with a
   change waiting, drawn in both views ("AL2 — as issued" and "Working draft — not issued") at a desktop's size, his
   iPhone's (402) and the narrowest phone (375). Drawn on the real app by moving its own parts in the page (nothing saved).
   A — the head is the same in both views: the working draft's "Not yet signed" and "1 pending" stand on the "Changed in"
       line, right after "AL3 waiting"; the "Working draft" chip and the dashed band are gone; on a phone the selector
       sits at the right of its line, the ⓘ after it.
   B — as A, but on a phone the selector takes the whole line (the ⓘ at its end).
   C — as A, without the day head's AL2 tag (his question "do we need 2 AL 2 chips?").
   Copied from ../draw-q21.mjs; only the redrawing differs. Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
const DI = 0
console.log('draw-fable v1')
L.SIZES.D.opts.deviceScaleFactor = 2
L.SIZES.N = { eng: L.SIZES.P.eng, opts: { ...L.SIZES.P.opts, viewport: { width: 375, height: 812 } } }

/* the redrawing — run after every switch of the selector, since the app draws the head afresh */
const redraw = (p, design, opt = {}) => p.evaluate(([di, design, phone, opt]) => {
  const sec = document.querySelector(`#vWeek section.day[data-day="${di}"]`), h = sec.querySelector('.day-head')
  const key = sec.querySelector('.alkey'), sel = h.querySelector('select.dver')
  /* a part moved out of the head keeps the look the head gave it */
  const keep = e => { const c = getComputedStyle(e); for (const k of ['font', 'letterSpacing', 'color', 'background', 'border', 'borderRadius', 'padding', 'lineHeight', 'display', 'alignItems', 'gap', 'whiteSpace', 'textTransform']) e.style[k] = c[k] }
  h.querySelector('.dbeak.work')?.remove()            // the "Working draft" chip: the selector says it
  sec.querySelector('.dprev-bar.work')?.remove()      // the dashed band: every fact in it is said above it
  const marks = ['.nysmark', '.dpend'].map(s => h.querySelector(s)).filter(Boolean)
  if (key && marks.length) {
    const grp = document.createElement('span'); grp.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:-3px 0 -3px ' + (phone && design !== 'B' ? 'auto' : '-4px')
    for (const e of marks) { keep(e); e.style.margin = '0'; e.style.textTransform = 'none'; grp.appendChild(e) }
    key.appendChild(grp)
  }
  if (opt.long) for (const c of sec.querySelectorAll('.day-head .verchip, .signedln .verchip')) { c.dataset.alc = '6'; c.textContent = 'AL6' }
  if (opt.long && sel) { sel.options[0].textContent = 'AL6 — as issued' }
  if (opt.long && key) {   /* the worst case: six amendments out, the seventh waiting, all four signed */
    const w = key.querySelector('.alk.w'), nw = key.querySelector('.alk.nw'), end = w || key.querySelector('span[style]') || null
    if (nw) nw.classList.remove('nw')
    for (let n = 3; n <= 6; n++) { const s = document.createElement('span'); s.className = 'alk' + (n === 6 ? ' nw' : ''); s.dataset.alc = String(n); s.textContent = 'AL' + n; key.insertBefore(s, end) }
    if (w) { w.dataset.aln = '7'; w.textContent = 'AL7 waiting' }
    const nys = key.querySelector('.nysmark'); if (nys) nys.textContent = 'Not yet published'
    const pd = key.querySelector('.dpend'); if (pd) pd.firstChild.textContent = '12 pending'
  }
  if (phone && sel) {
    if (design === 'B') { sel.style.flex = '1 1 auto'; sel.style.minWidth = '0' } else sel.style.marginLeft = 'auto'
  }
  if (design === 'C') h.querySelector('.dhver .verchip')?.remove()
}, [DI, design, p.size !== 'D', opt])

const place = p => p.evaluate(di => {
  const sec = document.querySelector(`#vWeek section.day[data-day="${di}"]`), h = sec.querySelector('.day-head')
  const r = s => { const e = sec.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(), a = h.getBoundingClientRect(); return [q.x - a.x, q.y - a.y, q.width, q.height].map(Math.round).join(',') }
  const body = sec.querySelector('.day-body').getBoundingClientRect().y - h.getBoundingClientRect().y
  return { sel: r('select.dver'), tag: r('.day-head .verchip'), info: r('.dinfobtn'), badge: r('.day-head .badge'), head: r('.day-head'), key: r('.alkey'), body: Math.round(body), pend: r('.dpend'), nys: r('.nysmark') }
}, DI)

async function shot(p, name) {
  const box = await p.evaluate(di => {
    const sec = document.querySelector(`#vWeek section.day[data-day="${di}"]`), h = sec.querySelector('.day-head')
    const a = h.getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: z.y - a.y + 6 }
  }, DI)
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
}

const PLAN = { D: [['A'], ['C']], P: [['A'], ['A', { long: 1 }], ['B'], ['C']], N: [['A'], ['A', { long: 1 }], ['B']] }
for (const size of ['D', 'P', 'N']) {
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING')
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = () => p.locator(`#vWeek section.day[data-day="${DI}"] select.dver`).first()
  await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  const tag = size === 'D' ? 'desk' : size === 'P' ? 'phone' : 'phone375'
  for (const [design, opt] of PLAN[size]) {
    const nm = design + (opt?.long ? '-long' : '')
    /* a clean head each time: switch away and back so the app draws it afresh */
    await sel().selectOption('working'); await L.wait(p, 500); await sel().selectOption('issued'); await L.wait(p, 600)
    await redraw(p, design, opt); await L.wait(p, 200)
    const a = await place(p); await shot(p, `${nm}-${tag}-issued`)
    await sel().selectOption('working'); await L.wait(p, 700)
    await redraw(p, design, opt); await L.wait(p, 200)
    const w = await place(p); await shot(p, `${nm}-${tag}-working`)
    const same = ['sel', 'tag', 'info', 'badge', 'head', 'key', 'body'].filter(k => a[k] !== w[k])
    L.log(`${nm}-${tag}`, same.length ? 'MOVED: ' + same.join(' ') : 'nothing moves', JSON.stringify({ issued: a, working: w }))
  }
  L.log('errors', p.errs)
  await b.close()
}
