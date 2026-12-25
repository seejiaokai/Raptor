// L2.5, the last gap: OIL opened while Approvals shows, an ordinary Ctrl+scroll to each limit; then a zoom unfinished and OIL's cross at once.
import { open, done, toGrid, notch, pic, sleep, vis, check, tally } from './lib.mjs'
const X = '[data-testid="oil-close"]'
const oil = page => page.evaluate(([x, y]) => { const t = document.querySelector('[data-testid="oil-sheet"] table.oil-grid'); if (!t) return null; const w = t.parentElement, c = document.elementFromPoint(x, y)?.closest('tr'); return { z: +(+getComputedStyle(t).zoom).toFixed(3), st: Math.round(w.scrollTop), row: c?.innerText.trim().split(/[^A-Za-z]+/)[0], k: t.style.transform } }, [768, 520])
const appr = page => page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="appr-line-"]')].find(e => e.getBoundingClientRect().top > 300); return r && [r.dataset.testid, Math.round(r.getBoundingClientRect().top), Math.round(scrollY)] })
const o = await open({ w: 1536, h: 864 }), { page } = o
await toGrid(o, 0); await vis(page, '[data-testid="lw-tab-approvals"]').click(); await sleep(900); const a0 = await appr(page)
await vis(page, '[data-testid="oil-tracker"]').click(); await sleep(900); await page.mouse.move(768, 520); await page.mouse.wheel(0, 300); await sleep(500)
const r0 = await oil(page)
for (const [n, dy] of [['in', -100], ['out', 100]]) {
  await notch(page, 768, 520, dy); await sleep(1100); const one = await oil(page)
  for (let i = 0; i < 14; i++) { await page.mouse.move(768 + (i % 2) * 6, 520); await notch(page, 768, 520, dy); await sleep(60) }
  await sleep(1100); const z1 = await oil(page); await pic(o, `S8-oil-from-approvals-${n}-limit`)
  check(`S8 OIL from Approvals, ${n}: one notch finishes and stays, then the limit`, one && !one.k && z1 && !z1.k && (n === 'in' ? z1.z >= one.z && one.z > r0.z : z1.z <= one.z), { r0, one, z1 })
}
await notch(page, 768, 520, -100); await sleep(900); await notch(page, 768, 520, 60); const k = (await oil(page)).k; await vis(page, X).click(); await sleep(900); const a1 = await appr(page); await pic(o, 'S8-approvals-after')
check('S8 OIL zoom unfinished, cross at once: Approvals as left', !!k && !!a0 && JSON.stringify(a0) === JSON.stringify(a1), { k, a0, a1 })
check('S8 no errors', !o.errs.length, o.errs); tally(); await done()
