/* [MSQ-S2-FILTER-CLIPPED]'s LOOK (chat 230, 1 Dec 26): Admin → Users with "Nobody matches." alone and the Filter open —
   the after pictures, at his PC's desktop (1536 at 125%) and his iPhone's width (402 at 3x); plus the long page
   (no search) with the Filter open, and the card closed again, to show nothing else moved. Serve dist on the port given. */
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const PORT = process.argv[2] || '4791'
const OUT = 'docs/img/handpass/2026-12-01-msq-s2-filter-clipped'
const CHROMIUM = process.env.CHROMIUM_PATH || ''
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
for (const [tag, w, h, dsf] of [['desktop', 1536, 864, 1.25], ['phone', 402, 874, 3]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await page.goto(`http://localhost:${PORT}/?fresh=1`)
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day')
  await page.evaluate(() => window.go('admin'))
  const cat = page.locator('#page-admin .adm-cat', { hasText: 'Users' }).first()
  if (await cat.isVisible()) await cat.click()
  await page.waitForSelector('#accList')
  await page.locator('#accFilter').click(); await page.waitForSelector('#accFilterPanel')
  await page.screenshot({ path: `${OUT}/${tag}-1-long-page-filter-open.png` })
  await page.keyboard.press('Escape')
  await page.fill('#accFind', 'zzqq'); await page.waitForSelector('#admUsers > #accNoMatch')
  await page.screenshot({ path: `${OUT}/${tag}-2-short-page-closed.png` })
  await page.locator('#accFilter').click(); await page.waitForSelector('#accFilterPanel')
  await page.screenshot({ path: `${OUT}/${tag}-3-short-page-filter-open.png` })
  const last = page.locator('#accFilterPanel [data-ftick]').last(); const r = await last.boundingBox()
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
  await page.screenshot({ path: `${OUT}/${tag}-4-last-tick-pressed.png` })
  const pressed = await last.getAttribute('aria-pressed')
  await page.keyboard.press('Escape')
  const ov = await page.evaluate(() => getComputedStyle(document.querySelector('#page-admin .adm-pane')).overflow)
  console.log(tag, 'last tick pressed:', pressed, '| card frame after closing:', ov, '| errors:', errs.length ? errs : 'none')
  await page.close()
}
await browser.close()
