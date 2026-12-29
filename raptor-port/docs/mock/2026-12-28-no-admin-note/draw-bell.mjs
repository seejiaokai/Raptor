/* The bell's pictures, second round (6a, 6c, 6d). From raptor-port, the build served:
   WALK_PORT=<p> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-no-admin-note/draw-bell.mjs
   Kestrel (149's admin) is given Plan of 150 first, so that Hunter's save really goes through (draw.mjs says why). */
import * as L from './lib.mjs'
import { WORDS, bellLine, mark } from './words.mjs'
const { browser, page } = await L.open('phone')
const users = async num => {
  await page.click('#sqnMenuBtn'); await L.wait(page, 400)
  await page.locator('#sqnMenu .sqm-row').filter({ hasText: num }).first().click(); await L.wait(page, 1200)
  await L.admin(page, 'Users')
}
const bellAsSaber = async () => { await L.login(page, 'saber'); await L.go(page, 'edit'); await L.wait(page, 600); return L.bell(page) }
const show = async num => { await page.locator('[data-testid="bell-show"] button', { hasText: num }).click(); await L.wait(page, 500); console.log('SHOW', num, JSON.stringify(await L.bellText(page))) }
async function shot(name) {
  await page.evaluate(() => document.activeElement?.blur()); await L.wait(page, 250)
  const b = await page.evaluate(() => document.querySelector('[data-testid="bell-list"]').getBoundingClientRect().bottom)
  await page.screenshot({ path: `${L.PICS}${name}-phone.png`, clip: { x: 0, y: 0, width: 402, height: b + 14 } })
  console.log('PIC', name, JSON.stringify(await L.bellText(page)))
}
const day0 = await page.evaluate(() => new Date().toLocaleDateString('en-CA'))
const d = new Date(day0 + 'T00:00:00Z')
const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]
const drop = () => page.evaluate(() => document.querySelectorAll('[data-drawn]').forEach(e => e.remove()))
try {
  await L.setup(page)
  await users('149'); await L.openRow(page, 'Kestrel'); await L.plan(page, '150', 'plan'); await L.save(page, 'Kestrel, Plan of 150'); await users('142')
  await L.signout(page); await L.login(page, 'hunter'); await L.admin(page, 'Users')
  await L.openRow(page, 'Ranger'); await page.selectOption('#accEdRole', { label: 'Member' }); await L.save(page, 'Hunter: Ranger made a member')
  await L.signout(page)
  /* 6c · 142 and 150 both on: the app's own line about Ranger, and the new one */
  console.log('BELL', JSON.stringify(await bellAsSaber())); await show('150')
  await bellLine(page, { from: 'Ranger', num: '150', day, what: WORDS.bellWhat }); await mark(page, '[data-drawn]', -2); await shot('6c-bell-150-on')
  await mark(page, null); await drop(); await show('150')
  await L.signout(page)
  /* a line of 142's own: Hunter posts Vapor out today */
  await L.login(page, 'hunter'); await L.warDay(page, day0, 'vegas'); await page.click('[data-testid="bid-more"]'); await L.wait(page, 500)
  await page.locator('[data-testid="bid-postout"]:visible').click(); await L.wait(page, 700)
  await page.locator('[data-testid="po-overseas"]:visible').click(); await L.wait(page, 400)
  await page.locator('[data-testid="po-confirm"]:visible').click(); await L.wait(page, 1500)
  await L.signout(page)
  /* 6a · only 142 on */
  console.log('BELL', JSON.stringify(await bellAsSaber()))
  await bellLine(page, { from: 'Vapor', num: '150', day, what: WORDS.bellWhat }); await mark(page, '[data-drawn]', -2); await shot('6a-bell-with')
  await mark(page, null); await drop()
  /* 6d · put right: the first line read (as after a tap on it), the new one not yet; Vapor's still unread, so the bell stays lit */
  await bellLine(page, { from: 'Vapor', num: '150', day, what: WORDS.bellWhat, read: true })
  await bellLine(page, { from: 'Vapor', num: '150', day, what: WORDS.bellAgain })
  await mark(page, '[data-drawn="again"]', -2); await shot('6d-bell-again')
} catch (e) { console.log('ERR', e.message.slice(0, 900)); await page.screenshot({ path: `${L.PICS}err.png` }) }
await browser.close()
