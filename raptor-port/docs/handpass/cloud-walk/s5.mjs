// L1.5 / L2.8 the OIL tab; on a desktop.
import { open, done, toGrid, place, grid, sameGrid, notchThen, notch, record, pic, say, sleep, vis, nav, whole, check, tally, TAG } from './lib.mjs'
const OIL = '[data-testid="oil-tracker"]', X = '[data-testid="oil-close"]'
const oil = page => page.evaluate(() => { const t = document.querySelector('[data-testid="oil-sheet"] table.oil-grid'); if (!t) return null; const w = t.parentElement, r = w.getBoundingClientRect(); const rows = [...t.querySelectorAll('tbody tr')].filter(e => e.getBoundingClientRect().top > r.top + 150), c = rows[2]; return { z: +(+getComputedStyle(t).zoom).toFixed(3), st: Math.round(w.scrollTop), sl: Math.round(w.scrollLeft), row: c?.innerText.trim().split(/\s+/)[0], at: c && Math.round(c.getBoundingClientRect().top), stretched: !!t.style.transform } })
const sameOil = (a, b) => a && b && Math.abs(a.z - b.z) < 0.002 && Math.abs(a.st - b.st) <= 2 && Math.abs(a.sl - b.sl) <= 2 && a.row === b.row && !a.stretched
const tab = page => page.evaluate(() => document.querySelector('[data-testid="oil-tracker"]').click())   // (part-way down the page the tab is out of sight: its own click)
for (const [w, h, mon] of [[1536, 864, null], [1440, 900, 'NOV'], [1100, 800, 'NOV']]) {
  const id = `S5-${w}`, o = await open({ w, h }), { page } = o
  await toGrid(o, 420, mon); const g0 = await grid(page)
  await tab(page); await sleep(900); await page.mouse.move(w / 2, h * 0.6); await page.mouse.wheel(0, 250); await sleep(400); await page.mouse.wheel(120, 0); await sleep(700)
  const o0 = await oil(page); await pic(o, `${id}-a-oil`); say(id, 'OIL scrolled', o0)
  for (const how of ['x', 'Escape']) for (const dy of [120, -120]) {
    /* (a) the zoom, then ✕ (or Escape) at once: the grid is unmoved */
    await page.evaluate(() => { window.__press = [] })
    const b = await vis(page, X).boundingBox(); await notch(page, w / 2, h * 0.6, dy)
    const pend = await page.evaluate(() => !!document.querySelector('[data-testid="oil-sheet"] table.oil-grid')?.style.transform)
    if (how === 'x') await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); else await page.keyboard.press('Escape')
    await sleep(900); const g = await grid(page), up = await page.locator('[data-testid="oil-sheet"]').count()
    check(`${id} (a) OIL ${dy > 0 ? 'out' : 'in'}, ${how} at once: closed, the grid unmoved`, pend && !up && sameGrid(g, g0), { pend, up, g }); if (dy > 0) await pic(o, `${id}-b-closed-${how}`)
    await tab(page); await sleep(900)
  }
  /* an ordinary zoom on OIL stays, and its spot under the pointer */
  await page.mouse.move(w / 2, h * 0.6)
  const spot = () => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y)?.closest('tr'); return e?.innerText.trim().split(/\s+/)[0] }, [w / 2, h * 0.6])
  await page.mouse.wheel(0, 250); await sleep(600); const s0 = await spot(), z0 = await oil(page); await notch(page, w / 2, h * 0.6, 60); await sleep(1000); const s1 = await spot(), z1 = await oil(page)
  check(`${id} an ordinary zoom on OIL finishes, the same person under the pointer`, z1.z < z0.z && s0 === s1 && !z1.stretched, { s0, s1, z0, z1 })
  /* (b) from OIL to another page: is the page name in reach with OIL up? */
  const reach = await page.evaluate(() => { const r = document.querySelector('#topnav [data-page="inputs"]').getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-page="inputs"]') })
  const pre = await oil(page); await record(page); await notch(page, w / 2, h * 0.6, 120)
  const pend = await page.evaluate(() => { const z = !!document.querySelector('[data-testid="oil-sheet"] table.oil-grid')?.style.transform; document.querySelector('#topnav [data-page="inputs"]').click(); return z })
  await sleep(1300); const iy = await page.evaluate(() => [window.CURPAGE, scrollY]); await pic(o, `${id}-c-inputs`)
  await page.evaluate(() => document.querySelector('#topnav [data-page="leavewar"]').click()); await whole(page); const back = await oil(page), gb = await grid(page); await pic(o, `${id}-d-back`)
  check(`${id} (b) OIL, zoom, Inputs, return (page name in a person's reach over OIL: ${reach})`, pend && iy[1] === 0 && (back ? sameOil(back, pre) : sameGrid(gb, g0)), { pend, iy, pre, back, gb })
  if (back) { await vis(page, X).click(); await sleep(600) }
  /* (c) the grid's zoom, then OIL at once */
  await place(o, 0, mon)
  for (const dy of [120, -40]) {
    const c0 = await grid(page); await record(page); await notch(page, w / 2 + 60, h * 0.7, dy)
    const at = await page.evaluate(() => { const r = document.querySelector('[data-testid="oil-tracker"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
    await page.mouse.click(...at); const p = (await page.evaluate(() => window.__press))[0]; await sleep(200); const a = await oil(page); await sleep(1000); const b = await oil(page); if (dy > 0) await pic(o, `${id}-e-oil-over-zoomed-grid`)
    check(`${id} (c) grid ${dy > 0 ? 'out' : 'in'}, OIL at once: OIL still`, p?.pending && a && sameOil(b, a), { p, a, b })
    await vis(page, X).click(); await sleep(900); const g = await grid(page)
    check(`${id} (c) OIL closed: the grid whole`, !g.stretched && (sameGrid(g, c0) || Math.abs(g.zoom - c0.zoom) > 0.03), { g, c0 }); if (dy > 0) await pic(o, `${id}-f-grid-after`)
  }
  /* (d) OIL from Balances, a zoom, ✕ at once */
  await page.evaluate(() => scrollTo(0, 0)); await vis(page, '[data-testid="lw-tab-balances"]').click(); await sleep(800); await page.mouse.move(w / 2, h * 0.7); await page.mouse.wheel(0, 300); await sleep(600)
  const bal = () => page.evaluate(() => { const s = document.querySelector('[data-testid="bal-scroll"]'); const r = [...document.querySelectorAll('[data-testid^="bal-oil-"]')].find(e => e.getBoundingClientRect().top > innerHeight / 2); return { st: Math.round(s.scrollTop), y: Math.round(scrollY), who: r?.dataset.testid, at: r && Math.round(r.getBoundingClientRect().top) } })
  const b0 = await bal(); await vis(page, `[data-testid="${b0.who}"]`).click(); await sleep(900); const bx = await vis(page, X).boundingBox(); await pic(o, `${id}-g-oil-from-balances`)
  await notch(page, w / 2, h * 0.6, 120); const pd = await page.evaluate(() => !!document.querySelector('[data-testid="oil-sheet"] table.oil-grid')?.style.transform); await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await sleep(900); const b1 = await bal().catch(() => null)
  check(`${id} (d) OIL from Balances, zoom, ✕ at once: Balances as left`, pd && JSON.stringify(b0) === JSON.stringify(b1), { pd, b0, b1 }); await pic(o, `${id}-h-balances-again`)
  check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
