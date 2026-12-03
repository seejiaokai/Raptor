/* [SEL-JUMP] his idea of 3 Dec 26, drawn as an option: press an AL on the "Changed in" line to open that version.
   View-only Sched on his iPhone (402, WebKit, 2x), the worst case: six amendments out, AL7 waiting, AL3 on screen.
   tags-plain   — the line as it is today, each AL pressable as it stands, the one on screen boxed
   tags-buttons — what it takes for a finger: each AL a button of the app's small-button size
   The head is design A's; the extra ALs, the Original's entry, the box and the mark are drawn in (nothing saved).
   Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/fable/img')
const DI = 0, S = `#vWeek section.day[data-day="${DI}"]`
const { b, p } = await L.world('P')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING')
await L.go(p, 'viewsched'); await L.wait(p, 600)
const sel = () => p.locator(`${S} select.dver`).first()
await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
const KS = ['font', 'letterSpacing', 'color', 'background', 'borderWidth', 'borderStyle', 'borderColor', 'borderRadius', 'padding', 'lineHeight', 'whiteSpace']
for (const look of ['plain', 'buttons']) {
  await sel().selectOption('issued'); await L.wait(p, 500); await sel().selectOption('working'); await L.wait(p, 700)
  const sizes = await p.evaluate(([s, look, KS]) => {
    const sec = document.querySelector(s), h = sec.querySelector('.day-head'), key = sec.querySelector('.alkey'), sl = h.querySelector('select.dver')
    const nysS = {}; { const c = getComputedStyle(h.querySelector('.nysmark')); for (const k of KS) nysS[k] = c[k] }
    for (const q of ['.dbeak.work', '.nysmark', '.dpend']) h.querySelector(q)?.remove(); sec.querySelector('.dprev-bar.work')?.remove()
    sl.style.marginLeft = 'auto'
    const o = document.createElement('option'); o.value = 'old'; o.textContent = 'AL3 — replaced'; sl.appendChild(o); sl.value = 'old'
    for (const c of sec.querySelectorAll('.day-head .verchip')) { c.dataset.alc = '6'; c.textContent = 'AL6' }
    for (const c of sec.querySelectorAll('.signedln .verchip')) { c.dataset.alc = '3'; c.textContent = 'AL3' }
    /* the line: the Original, AL1 … AL6, AL7 waiting; AL3 on screen */
    for (const k of [...key.querySelectorAll('.alk')]) k.remove()
    const mk = (cls, txt, n, wait) => { const e = document.createElement('span'); e.className = cls; if (wait) e.dataset.aln = n; else if (n) e.dataset.alc = n; e.textContent = txt; key.appendChild(e); return e }
    const og = mk('alk', 'ORIG', 0); og.style.color = 'var(--ink-2,#aeb7c4)'
    const tags = [og]; for (let n = 1; n <= 6; n++) tags.push(mk('alk' + (n === 3 ? ' nw' : ''), 'AL' + n, String(n)))
    tags.push(mk('alk w', 'AL7 waiting', '7', true))
    if (look === 'buttons') {
      key.style.gap = '6px'; key.style.paddingTop = '7px'; key.style.paddingBottom = '7px'
      for (const t of tags) t.style.cssText += ';display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:28px;padding:0 7px;border:1px solid var(--edge,#333c4c);border-radius:7px;background:rgba(255,255,255,.03);box-sizing:border-box'
      tags[3].style.borderColor = 'currentColor'; tags[3].style.background = 'rgba(255,255,255,.10)'
    } else {
      tags[3].style.cssText += ';outline:1px solid currentColor;outline-offset:3px;border-radius:3px'
    }
    for (let n = 4; n <= 7; n++) tags[n].style.opacity = '.55'   /* later than the one on screen: nothing on screen wears their colour */
    const m = document.createElement('span'); m.textContent = 'Replaced by AL6'; Object.assign(m.style, nysS, { margin: (look === 'buttons' ? '0' : '-3px') + ' 0 ' + (look === 'buttons' ? '0' : '-3px') + ' auto', textTransform: 'none' }); key.appendChild(m)
    return tags.map(t => { const r = t.getBoundingClientRect(); return t.textContent + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) }).join(' | ') + ' | line ' + Math.round(key.getBoundingClientRect().height)
  }, [S, look, KS])
  L.log(look, sizes)
  const box = await p.evaluate(s => { const sec = document.querySelector(s), a = sec.querySelector('.day-head').getBoundingClientRect(), z = sec.querySelector('.day-body').getBoundingClientRect(); return { x: a.x, y: a.y, width: a.width, height: z.y - a.y + 6 } }, S)
  await p.screenshot({ path: `${OUT}/tags-${look}-phone.png`, clip: box })
}
L.log('errors', p.errs)
await b.close()
