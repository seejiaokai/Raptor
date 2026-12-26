// r3-stage v1 — round 3's world: round 2's world (D:/raptor-work/360/fable/world.json) plus a BUSY Wednesday:
// published, then amended six times through the app's own controls (AL1..AL6), then one more change left waiting (AL7).
// run from raptor-port:  node D:/raptor-work/361/r3-stage.mjs
import { chromium, newWorld, ORIGIN, asAd, logout, goPage, put, takeOff, signOff, heads } from './r3-lib.mjs'
const browser = await chromium.launch()
const { page, context, errors } = await newWorld(browser, { storageState: 'D:/raptor-work/361/world-r2-on-4361.json' })   // round 2's world, its origin re-keyed to this port (a saved world belongs to its port)
await page.goto(ORIGIN + '/')
await asAd(page); await goPage(page, 'editsched')
const DI = 2
console.log('start heads', JSON.stringify(await heads(page)), 'approved', JSON.stringify(await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map(d => window.dayApproved(d)))))
const pub = async () => { await signOff(page, DI); const b = page.locator(`#eWeek .day[data-day="${DI}"] .dbeak:not(.dunpub):not(.ro)`).first(); await b.scrollIntoViewIfNeeded(); console.log('press', (await b.textContent()).trim()); await b.click(); await page.waitForTimeout(1500)
  console.log('  ->', await page.evaluate(di => [window.dayApproved(di), document.querySelector(`#eWeek .day[data-day="${di}"] .alkey`)?.textContent, document.querySelector(`#eWeek .day[data-day="${di}"] .dhver`)?.textContent].join(' | '), DI)) }
await pub()                                   // the Original
let man = null
for (let n = 1; n <= 7; n++) {
  if (man) { await takeOff(page, man, DI); man = null } else man = await put(page, null, DI, `a:${DI}.0.+`)
  if (n < 7) await pub()                      // AL1..AL6 go out; the 7th change waits
}
console.log('Wed head', JSON.stringify((await heads(page))[DI]), '|', await page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"] .alkey`)?.textContent, DI))
await page.waitForTimeout(2500)
await logout(page); await page.waitForTimeout(1500)
await context.storageState({ path: 'D:/raptor-work/361/world.json' })
console.log('errors', JSON.stringify(errors))
await browser.close()
