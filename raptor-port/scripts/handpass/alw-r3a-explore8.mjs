/* [AL-LOOK] r3 walker A — explore: Personal Inputs unfolded, request rows' controls (CX, Reject). */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore8 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 700)
console.log(JSON.stringify(await p.evaluate(() => { const f = document.querySelector('#eWeek section.day[data-day="0"] .pl-fold'); const sec = f.closest('.sub'); return sec ? sec.outerHTML.slice(0, 5000) : null })))
console.log('--- ground from-input rows')
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .gr-frominput')].map(r => r.outerHTML.slice(0, 1400)))))
await L.pic(p, 'x8-pinp', DAY + '.pl-fold', 200)
await b.close()
