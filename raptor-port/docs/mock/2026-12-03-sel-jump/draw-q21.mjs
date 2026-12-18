/* [SEL-JUMP] questions 21 and 22's drawing (his D3077, 3 Dec 26, chat 233): View-only Sched's Monday, published to AL2
   with a change waiting, its day head with "AL2 — as issued" and with "Working draft — not issued" picked — today, and as
   proposed: the working draft's "Not yet signed" and "1 pending" on a row of their own under the head, so the selector and
   the ⓘ never move (21), and without the "Working draft" chip, which repeats the selector and the band under it (22). The
   proposal is drawn on the real app by moving its own parts in the page (nothing saved). The selector wears a dashed pink
   marker; picture 5 marks the three places that say "Working draft". Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/img')
const DI = 0
console.log('draw-q21 v2')
L.SIZES.D.opts.deviceScaleFactor = 2
const MARK = 'outline:2px dashed #ff4fd8;outline-offset:3px;border-radius:8px'
const mark = (p, sels) => p.evaluate(([di, sels, m]) => {
  const sec = document.querySelector(`#vWeek section.day[data-day="${di}"]`)
  for (const s of sels) { const e = sec.querySelector(s); if (e) e.style.cssText += ';' + m }
}, [DI, sels, MARK])
async function shot(p, name, withBand) {
  const box = await p.evaluate(([di, withBand]) => {
    const sec = document.querySelector(`#vWeek section.day[data-day="${di}"]`), h = sec.querySelector('.day-head'), bar = sec.querySelector('.dprev-bar')
    const a = h.getBoundingClientRect(), z = (withBand && bar ? bar : h).getBoundingClientRect()
    return { x: a.x, y: a.y, width: a.width, height: z.bottom - a.y + (withBand && bar ? 10 : 1) }
  }, [DI, withBand])
  await p.screenshot({ path: `${OUT}/${name}.png`, clip: box })
  L.log(name, JSON.stringify(box))
}
/* the proposal: the two marks on a row of their own under the head, the chip gone */
const proposed = p => p.evaluate(di => {
  const h = document.querySelector(`#vWeek section.day[data-day="${di}"] .day-head`)
  h.querySelector('.dbeak.work')?.remove()
  const row = document.createElement('div'); row.style.cssText = 'flex-basis:100%;order:99;display:flex;gap:6px;align-items:center'
  for (const sel of ['.nysmark', '.dpend']) { const e = h.querySelector(sel); if (e) row.appendChild(e) }
  if (row.children.length) h.appendChild(row)
}, DI)
for (const size of ['D', 'P']) {
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING')
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = () => p.locator(`#vWeek section.day[data-day="${DI}"] select.dver`).first()
  await sel().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -60)); await L.wait(p, 300)
  const tag = size === 'D' ? 'desk' : 'phone'
  await mark(p, ['select.dver']); await shot(p, `${tag}-1-issued`, false)
  await sel().selectOption('working'); await L.wait(p, 700)
  await mark(p, ['select.dver']); await shot(p, `${tag}-2-working-now`, true)
  /* 22: the three places that say "Working draft", today */
  await sel().selectOption('issued'); await L.wait(p, 500); await sel().selectOption('working'); await L.wait(p, 700)
  await mark(p, ['select.dver', '.day-head .dbeak.work', '.dprev-bar.work b']); await shot(p, `${tag}-5-three-say-it`, true)
  /* 21: the proposal */
  await sel().selectOption('issued'); await L.wait(p, 500); await sel().selectOption('working'); await L.wait(p, 700)
  await proposed(p); await L.wait(p, 200); await mark(p, ['select.dver']); await shot(p, `${tag}-3-working-new`, true)
  /* his idea (3 Dec 26): on the phone the selector at the right of its line, under a right thumb, the ⓘ after it as on
     the desktop — both views */
  if (size === 'P') {
    const right = () => p.evaluate(di => { const s = document.querySelector(`#vWeek section.day[data-day="${di}"] select.dver`); s.style.marginLeft = 'auto' }, DI)
    await sel().selectOption('issued'); await L.wait(p, 600); await right(); await mark(p, ['select.dver']); await shot(p, `${tag}-6-issued-right`, false)
    await sel().selectOption('working'); await L.wait(p, 700); await proposed(p); await right(); await L.wait(p, 200); await mark(p, ['select.dver']); await shot(p, `${tag}-7-working-right`, true)
  }
  L.log('errors', p.errs)
  await b.close()
}
