// L1.4 again, by the real mouse: the tab's place is measured AFTER the notch (near the top of the page the zoom moves the tabs).
import { open, done, toGrid, grid, sameGrid, notch, record, pic, say, sleep, whole, check, tally, place, TAG } from './lib.mjs'
for (const [w, h, mon, y] of [[1536, 864, null, 0], [1536, 864, 'NOV', 25], [1440, 900, 'NOV', 0], [1100, 800, 'NOV', 10], [2560, 1300, 'NOV', 20]]) {
  const o = await open({ w, h }); await toGrid(o, y, mon); const was = await grid(o.page); await pic(o, `S4r-${w}-${mon}-a-grid`)
  for (const [tab, shown] of [['approvals', '[data-testid="approvals-page"]'], ['balances', '[data-testid="balances-page"]']]) for (const dy of [120, -40]) {
    await record(o.page); await notch(o.page, w / 2 + 60, h * 0.75, dy)
    const at = await o.page.evaluate(t => { const r = document.querySelector(`[data-testid="lw-tab-${t}"]`).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, free: !!document.elementFromPoint(x, y)?.closest(`[data-testid="lw-tab-${t}"]`) } }, tab)
    if (!at.free) { say(`S4r-${w} ${dy} ${tab}: NOT WALKED by mouse, the tab went under the bar with the zoom (walked by its own click in s2)`); await sleep(600); await o.page.reload(); break }
    await o.page.mouse.click(at.x, at.y); const p = (await o.page.evaluate(() => window.__press))[0]
    await sleep(900)
    const s = await o.page.evaluate(s => { const e = document.querySelector(s); const r = e?.getBoundingClientRect(); return { y: Math.round(scrollY), shown: !!e && r.height > 0, top: r && Math.round(r.top), pinching: !!document.querySelector('.lw-pinching') } }, shown)
    check(`S4r-${w}-${mon} ${dy > 0 ? 'out' : 'in'} then ${tab}: in its proper place`, p?.pending && s.shown && s.y === 0 && !s.pinching, { p, ...s }); if (dy > 0) await pic(o, `S4r-${w}-${mon}-b-${tab}`)
    await o.page.locator('[data-testid="lw-tab-grid"]').click(); await whole(o.page)
    const now = await grid(o.page), ok = sameGrid(now, was); check(`S4r-${w}-${mon} back on the grid from ${tab}`, ok, { now, was }); if (dy > 0) await pic(o, `S4r-${w}-${mon}-c-back-from-${tab}`)
    if (!ok) { await place(o, y, mon) }
  }
  check(`S4r-${w} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
