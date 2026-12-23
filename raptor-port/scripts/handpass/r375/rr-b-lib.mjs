// rr-b-lib v1 (walker B, 12 Dec 26) - helpers over rr-lib for the D672 row walk. Never edits rr-lib.
export * from './rr-lib.mjs'
import * as L from './rr-lib.mjs'
const { sleep, say, shot, boxOf } = L

/* everything that can stand over his row, as boxes (null when not drawn / not shown) */
export const covers = s => s.page.evaluate(() => {
  const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') return null; return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } }
  const q = sel => vis([...document.querySelectorAll(sel)].find(e => vis(e)))
  const txt = id => { const t = document.getElementById(id); return t && vis(t) ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : null }
  return {
    topbar: q('.topbar'), note: q('#toastEl'), noteText: txt('toastEl'),
    bubble: q('[data-testid="manning-bubble"], .mbubble, .lw-bubble, [class*="bubble"]'),
    approvalsBar: q('[data-testid="approvals-bar"], .apbar, [class*="apbar"]'),
    months: q('[data-testid^="month-"]'), vh: innerHeight, vw: innerWidth, sy: Math.round(scrollY), sx: Math.round(scrollX),
  }
})
/* a tap on Undo / Redo with a picture at once (within ~100ms) and the covers read straight after, then settled */
export async function tapMeasure(s, sel, tag, pid, iso, settle = 1300) {
  const b = await boxOf(s, sel); if (!b) { say('  tapMeasure: not drawn', sel); return null }
  const x = b.x + b.w / 2, y = b.y + b.h / 2
  const t0 = Date.now()
  if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y)
  const p0 = await shot(s, tag + '-0'); const t1 = Date.now() - t0
  const c0 = await covers(s); const r0 = pid ? await L.rowPlace(s, pid, iso) : null
  await sleep(settle)
  const p1 = await shot(s, tag)
  const c1 = await covers(s); const r1 = pid ? await L.rowPlace(s, pid, iso) : null
  return { ms: t1, c0, r0, c1, r1, pics: [p0, p1] }
}
/* put an LL on a man's cell on a day (real taps), returns after the placed cell reads LL */
export async function setup(s, who = 'ad') {
  await L.signIn(s, who)
  await L.goTo(s, 'leavewar'); await sleep(1500)
  const ids = await L.rowIds(s)
  return ids
}
