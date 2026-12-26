// d360-worst v1 — the phone's top row at its tightest: Wednesday (the longest name) with "12 new" and the clock, and
// Monday ("· Today", the ORIG tag) with "12 new" and the clock. Drawn on a fresh world: one change is made on each day
// so the app draws a real chip, whose number is then changed to 12 (named on the page as drawn in).
import { chromium, newWorld, ORIGIN, asAd, asHex, logout, goPage, put, mk } from './d360-lib.mjs'
const OUT = mk('D:/raptor-work/360/draw/pics/')
const browser = await chromium.launch()
for (const engine of ['chromium', 'webkit']) {
  const b = engine === 'webkit' ? await (await import('./d360-lib.mjs')).webkit.launch() : browser
  const { page, errors } = await newWorld(b, { phone: true })
  await page.goto(ORIGIN + '/')
  await asHex(page); await goPage(page, 'editsched')
  await put(page, null, 2, 'a:2.0.+'); await put(page, null, 0, 'a:0.0.+')
  await logout(page); await asAd(page); await goPage(page, 'editsched')
  for (const di of [2, 0]) {
    await page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), di)
    await page.waitForTimeout(500); await page.evaluate(() => window.scrollBy(0, -150)); await page.waitForTimeout(300)
    const geo = await page.evaluate(di => {
      const h = document.querySelector(`#eWeek .day[data-day="${di}"] .day-head`), st = h.querySelector('.dstat'), ver = h.querySelector('.dhver')
      const chip = st.querySelector('.dpend'); chip.firstChild.textContent = '12\u00a0new'
      const glyph = '<svg class="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l3.5 2"></path></svg>'
      const c = document.createElement('button'); c.className = 'dpend dpendbtn dchg'; c.innerHTML = glyph
      c.style.cssText = 'display:inline-flex;align-items:center'; c.querySelector('svg').style.cssText = 'width:1.15em;height:1.15em'
      ver.style.cssText = 'display:inline-flex;align-items:center;gap:6px'; ver.prepend(chip, c)
      const r = e => e.getBoundingClientRect(), dow = h.querySelector('.dow')
      const mid = e => (r(e).top + r(e).bottom) / 2
      return { day: di, chip: chip.textContent.trim(), headH: Math.round(r(h).height), oneLine: [...ver.children, h.querySelector('.badge')].every(e => Math.abs(mid(e) - mid(dow)) < 8),
        gapAfterName: Math.round(r(chip).left - Math.max(r(dow).right, r(h.querySelector('.dt')).right)) }
    }, di)
    console.log(engine, JSON.stringify(geo))
    const hb = await page.locator(`#eWeek .day[data-day="${di}"] .day-head`).boundingBox()
    await page.screenshot({ path: OUT + `P-worst-${engine}-day${di}.png`, clip: { x: 0, y: hb.y - 10, width: 402, height: hb.height + 20 } })
  }
  console.log(engine, 'errors', JSON.stringify(errors))
  if (engine === 'webkit') await b.close()
}
await browser.close()
