// v1 — a look at what a click on an empty seat does
import { open, saber, nav, say, SCR } from './lib.mjs'
const { browser, page } = await open({ state: SCR + '/state.json' }); page.setDefaultTimeout(5000)
try {
  await saber(page); await nav(page, 'editsched')
  const seat = page.locator('#eWeek [data-slot="4.0.0.0.p"]').first(); await seat.scrollIntoViewIfNeeded(); await seat.click(); await page.waitForTimeout(400)
  say(await page.evaluate(() => [document.querySelectorAll('[data-person]').length, [...document.querySelectorAll('.rpuck')].slice(0, 4).map(e => e.outerHTML.slice(0, 160) + ' ' + e.getBoundingClientRect().top)]))
  await page.screenshot({ path: SCR + '/look.png' })
} finally { await browser.close() }
