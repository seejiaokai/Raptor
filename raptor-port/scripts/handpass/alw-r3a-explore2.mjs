/* [AL-LOOK] r3 walker A — explore: the notes boxes and their public toggle. */
import * as A from './alw-r3a-lib.mjs'
console.log('alw-r3a-explore2 v1')
const { b, p } = await A.L.world('D')
await A.L.signIn(p, 'ad', 'a'); await A.L.go(p, 'editsched')
await A.L.weekDay(p, 0)
const h = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .blknote')].map(e => e.parentElement.outerHTML.slice(0, 700)))
console.log(h.length); h.forEach(x => console.log(x, '\n---'))
console.log(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-txt^="pn:"]')].map(e => e.outerHTML.slice(0, 300))))
await b.close()
