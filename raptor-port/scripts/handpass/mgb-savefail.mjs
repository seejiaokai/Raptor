// D1666 (5 Nov 26): the ?savefail test switch on the real build — the app opens as usual on what is saved, signing in works,
// the first save is refused so the "Not saved" band comes up (and the pass reads "Not sent yet"); without the switch, nothing.
// Usage (from raptor-port/): WALK_DIR=<frozen dist> node scripts/handpass/mgb-savefail.mjs
// v2 (5 Dec 26, [SAVEFAIL-SWITCH-SIGNIN] — corrected, NOT RUN since): the switch now lets the boot's own first write land
// (storage/boot.ts armSaveFail), so the first sign-in on a browser that never opened the app is no longer held. And since
// his D2205 M2 a sign-in waits while the last person's change on the page has not saved — with the switch on it never
// saves — so the admin's part no longer follows the stranger's on the SAME page (v1 did, written before D2205 was built):
// it opens the link afresh in its own tab; the held sign-in on the first page is checked as it stands.
import { chromium, webkit } from '@playwright/test'
import { serveFrozen } from './isr-serve.mjs'
console.log('[mgb-savefail v2]')
const URL = 'http://localhost:4251/'
const OUT = 'docs/img/handpass/2026-11-05-member-guest-build/savefail'
let bad = 0
const say = (ok, what, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${what} — ${JSON.stringify(got)}`) }
for (const [name, engine, opts] of [['phone', webkit, { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true }], ['desk', chromium, { viewport: { width: 1536, height: 864 } }]]) {
  const b = await engine.launch()
  const ctx = await b.newContext({ ...opts, deviceScaleFactor: 2 })
  await serveFrozen(ctx, URL)
  const page = await ctx.newPage()
  const errs = []; page.on('pageerror', e => errs.push(e.message))
  /* a stranger asks for access with the switch on */
  await page.goto(URL + '?savefail'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'kite'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#accessRequest')
  await page.fill('#accCs', 'Kite'); await page.selectOption('#accSeat', 'FCP'); await page.selectOption('#accCat', 'C')
  await page.click('#accSend'); await page.waitForSelector('#accessWaiting')
  const band = await page.waitForSelector('.saveband.is-screen', { timeout: 8000 }).then(() => true, () => false)
  const mark = await page.locator('.pass-state').textContent()
  say(band && mark === 'Not sent yet', `${name}: ?savefail — the band and "Not sent yet"`, { band, mark })
  await page.screenshot({ path: `${OUT}/kite-${name}.png` })
  /* Retry is refused again while the switch is on */
  await page.locator('.saveband.is-screen button').click(); await page.waitForTimeout(1500)
  say(await page.locator('.saveband.is-screen').count() === 1, `${name}: Retry refused again, the band stays`, {})
  /* as it stands (D2205 M2): he signs out with that request still not saved, and the next sign-in on this page is held,
     saying why — under the switch it never saves, so this page stays there; the link opened again starts clean */
  await page.locator('#accOut').click(); await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
  const heldLine = await page.waitForSelector('#lheld', { timeout: 4000 }).then(el => el.textContent(), () => null)
  say(!!heldLine && /has not saved yet/.test(heldLine), `${name}: after a refused save, the next sign-in on the same page is held (as it stands)`, { heldLine })
  await page.screenshot({ path: `${OUT}/held-${name}.png` })
  /* an admin with the switch on, the link opened afresh in its own tab: the app opens as usual on what is saved; a change
     brings the band */
  const pa = await ctx.newPage(); pa.on('pageerror', e => errs.push(e.message))
  await pa.goto(URL + '?savefail'); await pa.waitForSelector('#luser')
  await pa.fill('#luser', 'ad'); await pa.fill('#lpass', 'a'); await pa.click('#loginForm button[type=submit]')
  const up = await pa.waitForSelector('#vWeek .day, #eWeek .day', { timeout: 10000 }).then(() => true, () => false)
  say(up, `${name}: the app opens with the switch on`, { up })
  await pa.evaluate(() => window.go('editsched')); await pa.waitForTimeout(800)
  const top = await pa.waitForSelector('.topbar > .savestat.failed', { timeout: 8000 }).then(() => true, () => false)
  say(top, `${name}: the band in the top bar`, { top })
  await pa.screenshot({ path: `${OUT}/admin-${name}.png` })
  /* without the switch, a fresh tab saves as always */
  const p2 = await ctx.newPage(); await p2.goto(URL); await p2.waitForSelector('#luser')
  await p2.fill('#luser', 'ad'); await p2.fill('#lpass', 'a'); await p2.click('#loginForm button[type=submit]')
  await p2.waitForSelector('#vWeek .day, #eWeek .day', { timeout: 10000 }); await p2.waitForTimeout(1500)
  say(await p2.locator('.savestat.failed, .saveband').count() === 0, `${name}: without the switch, no band`, {})
  say(errs.length === 0, `${name}: no page error`, errs)
  await b.close()
}
console.log(bad ? `${bad} FAIL` : 'all PASS')
process.exit(0)
