// The phone, the last gaps: OIL pinched and left while holding, from the grid and from a zoomed Balances (L2.5, L2.8); a month and a period pressed mid-pinch (L2.9).
import { open, done, toGrid, place, grid, sameGrid, touch, pinchHold, lift, pic, say, sleep, vis, check, tally, TAG } from './lib.mjs'
const held = async (o, sel) => { const b = await vis(o.page, sel).boundingBox(); await o.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(80) }
const oil = page => page.evaluate(() => { const t = document.querySelector('[data-testid="oil-sheet"] table.oil-grid'); if (!t) return null; const w = t.parentElement; return { z: +(+getComputedStyle(t).zoom).toFixed(3), k: t.style.transform, st: Math.round(w.scrollTop), sl: Math.round(w.scrollLeft) } })
const who = (page, x, y) => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('tr')?.innerText.trim().split(/\s+/)[0], [x, y])
for (const [w, h] of [[402, 874], [375, 667]]) {
  const id = `P6-${w}`, o = await open({ w, h, phone: true }), { page, cdp } = o; await toGrid(o, 0, 'NOV'); const g0 = await grid(page)
  await vis(page, '[data-testid="oil-tracker"]').tap(); await sleep(1000); const a0 = await oil(page), n0 = await who(page, w / 2, h * 0.6)
  await pinchHold(cdp, w / 2, h * 0.6, 130, 190); await lift(cdp); await sleep(900); const a1 = await oil(page), n1 = await who(page, w / 2, h * 0.6); await pic(o, `${id}-a-oil-pinched`)
  check(`${id} OIL: an ordinary pinch stays, the same person under the fingers`, a1.z > a0.z && !a1.k && n0 === n1 && (await page.evaluate(() => visualViewport.scale)) === 1, { a0, a1, n0, n1 })
  let pts = await pinchHold(cdp, w / 2, h * 0.6, 190, 130); await held(o, '[data-testid="oil-close"]'); await sleep(200); await touch(cdp, 'touchMove', pts.map(([x, y]) => [x, y - 50])); await sleep(60); await lift(cdp); await sleep(1000); const g1 = await grid(page); await pic(o, `${id}-b-closed-while-holding`)
  check(`${id} OIL: ✕ while holding, lift: closed, the grid unmoved`, !(await oil(page)) && sameGrid(g1, g0), { g1, g0 })
  /* a zoomed Balances, OIL from it, a pinch, ✕ while holding */
  await vis(page, '[data-testid="lw-tab-balances"]').tap(); await sleep(900); await pinchHold(cdp, w / 2, h * 0.65, 200, 140); await lift(cdp); await sleep(800)
  const bal = () => page.evaluate(() => { const z = document.querySelector('.bp-zoom'), r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(e => e.getBoundingClientRect().top > innerHeight / 2); return { z: +(+getComputedStyle(z).zoom).toFixed(3), k: z.style.transform, who: r?.dataset.testid, at: r && Math.round(r.getBoundingClientRect().top), sl: Math.round(document.querySelector('[data-testid="bal-scroll"]').scrollLeft) } }); const b0 = await bal()
  const fig = page.locator('[data-testid^="bal-oil-"]'); let i = 0; const n = await fig.count(); for (; i < n; i++) if (await fig.nth(i).evaluate(e => { const r = e.getBoundingClientRect(); return r.top > innerHeight * 0.45 && r.right < innerWidth })) break
  await fig.nth(i).tap(); await sleep(1100); pts = await pinchHold(cdp, w / 2, h * 0.6, 130, 190); await held(o, '[data-testid="oil-close"]'); await sleep(150); await lift(cdp); await sleep(1000); const b1 = await bal().catch(() => null); await pic(o, `${id}-c-balances-again`); check(`${id} OIL from a zoomed Balances, pinch, ✕ while holding: the same place and zoom`, JSON.stringify(b0) === JSON.stringify(b1), { b0, b1 })
  /* a month pressed mid-pinch: the older month-button fault is about Ctrl+scroll; what does a held pinch do? */
  await vis(page, '[data-testid="lw-tab-grid"]').tap(); await sleep(1500); await place(o, 0, 'MAR'); const m0 = await grid(page)
  pts = await pinchHold(cdp, w / 2, h * 0.65, 160, 140); await held(o, '[data-testid="month-AUG"]'); await sleep(300); await lift(cdp); await sleep(2500); const m1 = await grid(page); await pic(o, `${id}-d-month-while-holding`); say(`${id} pinch, AUG pressed while holding, lift: ${m0.day} -> ${m1.day}, lit ${m1.lit}`, m1); check(`${id} that grid is whole`, !m1.stretched && !!m1.day, m1)
  await vis(page, '[data-testid="month-SEP"]').tap(); await sleep(1800); const m2 = await grid(page); check(`${id} the next month press works`, m2.lit === 'SEP', m2); check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
