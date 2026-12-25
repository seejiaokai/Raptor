// L1.5 (a) (b) (c) (d) again with OIL zoomed IN first: at normal size it is already as small as it goes, so s5's zooms out there moved nothing.
import { open, done, toGrid, place, grid, sameGrid, notch, record, pic, say, sleep, vis, whole, check, tally, NEW, OLD } from './lib.mjs'
const X = '[data-testid="oil-close"]'
const oil = page => page.evaluate(() => { const t = document.querySelector('[data-testid="oil-sheet"] table.oil-grid'); if (!t) return null; const w = t.parentElement, r = w.getBoundingClientRect(); const rows = [...t.querySelectorAll('tbody tr')].filter(e => e.getBoundingClientRect().top > r.top + 150), c = rows[2]; return { z: +(+getComputedStyle(t).zoom).toFixed(3), st: Math.round(w.scrollTop), sl: Math.round(w.scrollLeft), max: w.scrollWidth - w.clientWidth, row: c?.innerText.trim().split(/\s+/)[0], at: c && Math.round(c.getBoundingClientRect().top), k: t.style.transform } })
const same = (a, b) => a && b && Math.abs(a.z - b.z) < 0.002 && Math.abs(a.st - b.st) <= 2 && Math.abs(a.sl - b.sl) <= 2 && a.row === b.row && !a.k
const tab = page => page.evaluate(() => document.querySelector('[data-testid="oil-tracker"]').click())
const scaled = page => page.evaluate(() => document.querySelector('[data-testid="oil-sheet"] table.oil-grid')?.style.transform || '')
for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const [w, h] of [[1536, 864], [1100, 800]]) {
  const id = `S5b-${name}-${w}`, o = await open({ base, w, h }), { page } = o, sx = w / 2, sy = h * 0.6
  const settle = async () => { await page.mouse.move(sx, sy); await notch(page, sx, sy, -100); await sleep(900); await page.mouse.wheel(0, 300); await sleep(500); await page.mouse.wheel(90, 0); await sleep(700) }
  await toGrid(o, 420, 'NOV'); const g0 = await grid(page); await tab(page); await sleep(900); const n0 = await oil(page); await settle(); const o0 = await oil(page); await pic(o, `${id}-a-oil-zoomed-in`)
  check(`${id} an ordinary zoom in on OIL finishes; the list scrolls down and sideways`, o0.z > n0.z + 0.05 && o0.st > 0 && o0.sl > 0 && !o0.k, { n0, o0 })
  for (const dy of [60, -60]) {
    const b = await vis(page, X).boundingBox(); await notch(page, sx, sy, dy); const k = await scaled(page); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(900); const g = await grid(page)
    check(`${id} (a) OIL ${dy > 0 ? 'out' : 'in'}, ✕ at once: the grid unmoved`, /scale\((?!1\))/.test(k) && sameGrid(g, g0) && !(await scaled(page)), { k, g }); if (dy > 0) await pic(o, `${id}-b-closed`)
    await tab(page); await sleep(900); if ((await oil(page)).z < 1.05) await settle()
  }
  /* (b) the page names are covered while OIL is up, so its own click */
  const pre = await oil(page); await record(page); await notch(page, sx, sy, 60); const k = await scaled(page); await page.evaluate(() => document.querySelector('#topnav [data-page="inputs"]').click()); await sleep(1400); const iy = await page.evaluate(() => scrollY)
  await page.evaluate(() => document.querySelector('#topnav [data-page="leavewar"]').click()); await whole(page); const back = await oil(page); await pic(o, `${id}-c-back-on-oil`)
  check(`${id} (b) OIL, zoom, Inputs, return: same list place and size`, !!k && iy === 0 && same(back, pre), { k, iy, pre, back })
  if (back) await vis(page, X).click(); await sleep(700); const g1 = await grid(page); check(`${id} (b) and the grid under it`, sameGrid(g1, g0), g1)
  /* (c) the grid's zoom, then OIL at once, by the mouse */
  await place(o, 0, 'NOV'); for (let i = 0; i < 3; i++) {
    const c0 = await grid(page); await record(page); await notch(page, w / 2 + 60, h * 0.7, i % 2 ? -40 : 60); const at = await page.evaluate(() => { const r = document.querySelector('[data-testid="oil-tracker"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
    await page.mouse.click(...at); const p = (await page.evaluate(() => window.__press))[0]; await sleep(120); const a = await oil(page); await sleep(1100); const b = await oil(page); if (!i) await pic(o, `${id}-d-oil-over-grid`)
    if (!a || !p?.pending) say(`${id} (c) try ${i}: NOT WALKED, the press came after the zoom had finished or missed`, p); else check(`${id} (c) try ${i}: OIL still`, same(b, a), { p, a, b })
    if (b) await vis(page, X).click(); await sleep(900); const g = await grid(page); check(`${id} (c) try ${i}: the grid whole`, !g.stretched, { g, c0 }); if (!i) await pic(o, `${id}-e-grid-after`)
  }
  /* (d) from Balances */
  await page.evaluate(() => scrollTo(0, 0)); await vis(page, '[data-testid="lw-tab-balances"]').click(); await sleep(800); await page.mouse.move(sx, h * 0.7); await page.mouse.wheel(0, 300); await sleep(600)
  const bal = () => page.evaluate(() => { const s = document.querySelector('[data-testid="bal-scroll"]'); const r = [...document.querySelectorAll('[data-testid^="bal-oil-"]')].find(e => e.getBoundingClientRect().top > innerHeight / 2); return { st: Math.round(s.scrollTop), y: Math.round(scrollY), who: r?.dataset.testid, at: r && Math.round(r.getBoundingClientRect().top) } })
  for (const end of ['x', 'Escape']) {
    const b0 = await bal(); await vis(page, `[data-testid="${b0.who}"]`).click(); await sleep(900); const bx = await vis(page, X).boundingBox(); await notch(page, sx, sy, -60); const kk = await scaled(page); if (end === 'x') await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); else await page.keyboard.press('Escape'); await sleep(900); const b1 = await bal().catch(() => null)
    check(`${id} (d) OIL from Balances, zoom, ${end} at once: Balances as left`, !!kk && JSON.stringify(b0) === JSON.stringify(b1), { kk, b0, b1 })
  }
  await pic(o, `${id}-f-balances-again`); check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
