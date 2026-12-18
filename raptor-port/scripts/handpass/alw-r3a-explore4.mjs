/* [AL-LOOK] r3 walker A — explore: stores controls and Traffic. */
import * as A from './alw-r3a-lib.mjs'
console.log('alw-r3a-explore4 v1')
const { b, p } = await A.L.world('D')
await A.L.signIn(p, 'ad', 'a'); await A.L.go(p, 'editsched'); await A.L.weekDay(p, 0)
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-store],#eWeek section.day[data-day="0"] [data-bombs]')].slice(0, 8).map(e => e.outerHTML.slice(0, 260)))))
console.log(JSON.stringify(await p.evaluate(() => { const r = document.querySelector('#eWeek section.day[data-day="0"] .bombs'); return r ? r.parentElement.outerHTML.slice(0, 1500) : null })))
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-air]')].map(e => e.outerHTML.slice(0, 200)))))
await b.close()
