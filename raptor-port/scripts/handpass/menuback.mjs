/* A computer window too narrow for the page names, so ☰ holds them (D1641): his row changed, a search that hides it, ☰, a page, "Keep editing": is his row in sight once the menu has closed? (the scenario design of
   31 Dec 26, [FIRST-ADMIN-WALK-LEADS] (45), lead b). Beside it the same with no search, which holds. Chromium at 830 by 700, where the names no longer fit, with a mouse: GitHub's machines
   refuse a phone, whose turn is the cloud walk's.
   node scripts/handpass/menuback.mjs D    HP_URL the served build, HP_SHOTS the pictures' folder. Exit 0 when every try could be made, whatever it found. */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
if ((process.argv[2] ?? 'D') !== 'D') { console.log('one size of its own: D'); process.exit(2) }
const PICS = process.env.HP_SHOTS, URL = process.env.HP_URL
mkdirSync(PICS, { recursive: true })
const CHROMIUM = '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
let failed = 0
/* where his row and the box with the keys stand, and what is on top at the box's middle */
const state = page => page.evaluate(() => {
  const row = document.querySelector('#page-admin .acc-row.od-row-on'), on = document.activeElement, r = row?.getBoundingClientRect(), b = on?.getBoundingClientRect()
  const top = b && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
  return { y: Math.round(scrollY), menu: !!document.querySelector('#drawer.open'), card: !!document.querySelector('[data-testid="discard-card"]'), search: document.querySelector('#accFind')?.value,
    row: r && [Math.round(r.top), Math.round(r.bottom)], keysInRow: !!row?.contains(on), keys: b && [Math.round(b.top), Math.round(b.bottom)], boxInSight: !!row?.contains(on) && !!top && (on === top || on.contains(top)) }
})
async function world(name, find) {
  const ctx = await browser.newContext({ viewport: { width: 830, height: 700 }, baseURL: URL }), page = await ctx.newPage(), wait = ms => page.waitForTimeout(ms)
  page.setDefaultTimeout(15000)
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  try {
    await page.goto('/')
    await page.waitForSelector('#luser'); await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
    await page.waitForSelector('#vWeek .day', { state: 'attached' }); await wait(800)
    const menu = async p => { await page.click('#burger'); await wait(400); await page.click(`#drawerNav a[data-page="${p}"]`); await wait(500) }
    await menu('admin')
    const cat = page.locator('#page-admin .adm-cat:has-text("Users")').first(); if (await cat.isVisible()) await cat.click()
    await wait(500)
    await page.locator('#page-admin .acc-row[data-person="bane"] .acc-tap').first().click(); await page.waitForSelector('#accEdSave'); await wait(400)
    await page.selectOption('#accEdRole', 'admin'); await page.locator('[aria-label="Access to 149"] [data-line="view"]').click(); await wait(200)
    if (find) { await page.fill('#accFind', 'outl'); await wait(500) }
    else { await page.evaluate(() => scrollTo(0, 0)); await wait(300) }
    console.log(`${name}: before the menu ${JSON.stringify(await state(page))}`)
    await menu('quals'); await page.waitForSelector('[data-testid="discard-card"]')
    await page.screenshot({ path: `${PICS}/${name}-1-card.png` })
    await page.locator('[data-testid="discard-stay"]').click(); await wait(100)
    await page.screenshot({ path: `${PICS}/${name}-2-at-once.png` }); await wait(700)
    const s = await state(page)
    await page.screenshot({ path: `${PICS}/${name}-3-after.png` })
    console.log(`${name}: after Keep editing ${JSON.stringify(s)}`)
    console.log(`${s.boxInSight && !s.menu ? 'IN SIGHT' : 'OUT OF SIGHT'} ${name}`)
  } catch (e) { failed++; console.log('ERR', name, e.message.slice(0, 300)) } finally { await ctx.close() }
}
await Promise.all([world('menu-search', true), world('menu-plain', false)])
await browser.close()
process.exit(failed ? 1 : 0)
