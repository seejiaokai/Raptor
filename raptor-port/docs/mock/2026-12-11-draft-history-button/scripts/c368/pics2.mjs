// chat 368 — pictures of the BUILT app for his questions round (round 4 on the History button's look page): the drawing's
// saved world, his PC (D) and his iPhone (P). The dashed cyan outline only marks what a question is about.
// usage (from raptor-port):  D360_BUILD=<dist> node D:/raptor-work/368/pics2.mjs D|P
import { chromium, newWorld, ORIGIN, asAd, goPage, mk } from 'file:///D:/raptor-work/361/r3-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const OUT = mk('D:/raptor-work/368/pics2/')
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json' })
await page.goto(ORIGIN + '/')
const mark = sel => page.evaluate(sel => {
  if (!document.getElementById('m368')) { const s = document.createElement('style'); s.id = 'm368'; s.textContent = '.m368{outline:2px dashed #22d3ee!important;outline-offset:2px!important}'; document.head.appendChild(s) }
  document.querySelectorAll('.m368').forEach(e => e.classList.remove('m368'))
  if (sel) document.querySelectorAll(sel).forEach(e => e.classList.add('m368'))
}, sel)
const showDay = async (root, di) => {
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
const shot = async (name, sel, pad = 10) => {
  await page.waitForTimeout(250)
  const b = await page.locator(sel).first().boundingBox(), vp = page.viewportSize()
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(b.width + 2 * pad, vp.width - x), height: Math.min(b.height + 2 * pad, vp.height - y) } })
  console.log('shot', name, Math.round(b.width), 'x', Math.round(b.height))
}
await asAd(page); await goPage(page, 'editsched')
const day = di => `#eWeek .day[data-day="${di}"]`
// 1. "2 new" on Tuesday's heading, and the History button on Monday's
await showDay('#eWeek', 1); await mark(`${day(1)} .day-head .dnew`); await shot('tue-2new', `${day(1)} .day-head`)
await showDay('#eWeek', 0); await mark(`${day(0)} .day-head .dhist`); await shot('mon-history', `${day(0)} .day-head`)
// 2. the window on Tuesday's "New to you"
await showDay('#eWeek', 1); await mark(null)
await page.locator(`${day(1)} .day-head .dnew`).first().click(); await page.waitForSelector('.chgwin:not([hidden])'); await page.waitForTimeout(600)
await mark('.chgwin .cw-tabs, .chgwin .cw-head .cw-sub, .chgwin [role=tablist]')
await shot('window-new', '.chgwin', 4)
if (phone) {   // the slim bar, the window hidden
  await mark(null); const hide = page.locator('.chgwin .win-hide'); if (await hide.count()) { await hide.click(); await page.waitForTimeout(500); await mark('.chgwin.bar .cw-barn'); await shot('window-bar', '.chgwin.bar', 4) }
}
await page.keyboard.press('Escape'); await page.waitForTimeout(300)
await page.locator('.chgwin .win-x').first().click().catch(() => {}); await page.waitForTimeout(300)
// 3. the Day details panel (the i button) on Tuesday
await showDay('#eWeek', 1); await mark(null)
await page.locator(`${day(1)} .day-head .dinfobtn`).first().click(); await page.waitForTimeout(600)
const panel = (await page.locator('.dinfo, .dip, [class*=dayinfo], .dip-stat').count()) ? null : 'none'
await mark('.dip-chg'); await shot('dayinfo', '.dip-stat', 40)
await page.keyboard.press('Escape'); await page.waitForTimeout(300)
// 4. View-only Sched, the issued face of a published day (Wednesday) — where the History button would go
await goPage(page, 'viewsched'); await showDay('#vWeek', 2)
await mark('#vWeek .day[data-day="2"] .day-head'); await shot('view-issued', '#vWeek .day[data-day="2"] .day-head', 8)
console.log('errors', JSON.stringify(errors), panel || '')
await browser.close()
