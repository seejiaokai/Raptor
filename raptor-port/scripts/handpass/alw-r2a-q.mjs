/* walker A — a read-only look at the emptied places' markup (to pick selectors only). */
import * as L from './alw-lib.mjs'
const { b, p } = await L.world('D', process.env.ALW_SCR + '/r2a-busy.json')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, 2)
console.log(await p.evaluate(() => { const r = document.querySelector('#eWeek section.day[data-day="2"]'); return [...r.querySelectorAll('.algone')].map(e => e.outerHTML.slice(0, 300) + ' || parent: ' + e.parentElement.outerHTML.slice(0, 260)).join('\n\n') }))
await b.close()
