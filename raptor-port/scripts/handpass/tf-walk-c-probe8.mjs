/* walker C: the board's bar and day controls as drawn, and whether the page scrolls under an open Traffic window */
import { openWorld, go, press, readAir } from './tf-walk-c-lib.mjs'
const size = process.argv[2] || 'D'
const w = await openWorld(size, 'a'); const { page } = w
await go(page, 'editsched')
await press(page, page.locator('#eWeek [data-sbday="0"]:visible').first(), size)
await page.waitForSelector('#schedBoard'); await page.waitForTimeout(600)
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#schedBoard button, #schedBoard [role=button]')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.top < 170 }).map(b => (b.id || '') + '«' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 18) + '»' + Object.keys(b.dataset).join(',') + '@' + Math.round(b.getBoundingClientRect().left) + ',' + Math.round(b.getBoundingClientRect().top)))))
await press(page, page.locator('#sbDone'), size)
await go(page, 'viewsched')
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
const y0 = await page.evaluate(() => scrollY)
await page.mouse.move(20, 600); await page.mouse.wheel(0, -4000); await page.waitForTimeout(600)
console.log('window open; wheel up over the grey: scrollY', y0, '→', await page.evaluate(() => scrollY), 'window', (await readAir(page)).open)
await w.browser.close()
