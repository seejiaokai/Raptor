// Step 6, one ring that touched the foot bar: View-only Sched at 1229, the lines pressed in reverse as in the run; the exact edges, twice, each from a fresh browser.
// usage: s6c-foot <state>
import { start, show, hist, pic, sleep, lines } from './kit.mjs'
for (const n of [1, 2]) {
  const p = await start({ build: 'new', w: 1229, h: 800, state: process.argv[2] }); await show(p, 'view'); await hist(p, 'Week'); if (await p.locator('.chgwin .fchip', { hasText: 'Everything' }).count()) await p.locator('.chgwin .fchip', { hasText: 'Everything' }).click(); await sleep(200)
  const ls = await lines(p)
  for (const l of ls.slice(33, 37).reverse()) {
    await p.evaluate(() => window.__w.reset()); await p.locator('.chgwin button.cw-l').nth(l.i).click(); await sleep(1300)
    console.log(n, l.k, JSON.stringify(await p.evaluate(() => { const e = window.__w.el; if (!e) return 'not marked'; const b = e.getBoundingClientRect(), f = document.querySelector('#hscroll').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, ringFoot: b.bottom + 3, footBarTop: f.top, cutPx: Math.max(0, b.bottom + 3 - f.top), marks: window.__w.marks } })))
    if (/xo[.]rmks/.test(l.k)) await pic(p, `s6c-foot-${n}`)
  }
  await p.b.close()
}
