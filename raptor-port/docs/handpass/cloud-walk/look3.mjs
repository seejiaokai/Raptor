// How the pinned dates, month lines and open-dates outline are drawn; the bell's Leave War line. A look before step 3.
import { open, done, toGrid, place, pic, say, sleep, vis, nav, signIn, whole } from './lib.mjs'
const o = await open({ w: 1440, h: 900 }), { page } = o
await toGrid(o, 0)
await vis(page, '[data-testid="open-chip"]').click(); await sleep(500); await vis(page, '[data-testid="od-month-2026-12"]').click(); await sleep(400); await pic(o, 'L3-open-window')
await page.keyboard.press('Escape'); await sleep(600)
await place(o, 700, 'DEC'); await pic(o, 'L3-dec-open')
say(await page.evaluate(() => {
  const h = document.querySelector('[data-testid="sticky-head"]'), b = document.querySelector('.lw-bidbox'), m = document.querySelector('.lw-monthlines')
  return { head: h?.outerHTML.slice(0, 500), headDays: h?.querySelectorAll('.day').length, bid: b?.outerHTML.slice(0, 300), lines: m?.outerHTML.slice(0, 400), chip: document.querySelector('[data-testid="open-chip"]')?.textContent }
}))
await page.locator('#logout').click(); await signIn(page, 'us')
await vis(page, '#notifyBell').click(); await sleep(700); await pic(o, 'L3-member-bell')
say(await page.evaluate(() => document.querySelector('[data-testid="bell-list"]')?.outerHTML.replace(/<svg.*?<\/svg>/g, '').slice(0, 2500)))
await done()
