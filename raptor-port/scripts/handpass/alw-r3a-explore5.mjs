/* [AL-LOOK] r3 walker A — explore: Traffic window. */
import * as A from './alw-r3a-lib.mjs'
import * as X from './alw-a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore5 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
await X.traffic(p, 0, 1, 'VL 5 NM'); await A.away(p)
await p.locator('#eWeek [data-air="0|1"]').first().click(); await L.wait(p, 700)
console.log(await p.evaluate(() => document.querySelector('#airpop').outerHTML.slice(0, 3000)))
await L.pic(p, 'x5-airpop', '#airpop', 30)
await b.close()
