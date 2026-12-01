/* r3b C14 part f: board OIL Earn view on a published Saturday (day 5) with an AL1 and a request change. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14f v1')
const DAY = 5
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
L.log('publish sat', await L.publishDay(p, DAY))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const rk = p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first()
L.log('remark boxes on Saturday', await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).count(), 'cs', await p.locator(`#eWeek section.day[data-day="${DAY}"]`).first().evaluate(e => e.textContent.slice(0, 200)))
L.log('inputs on sat', (await B.inpButtons(p)).length)
await L.openBoard(p, DAY); await L.wait(p, 600)
L.log('board buttons', await p.evaluate(() => [...document.querySelectorAll('#schedBoard button')].filter(e => e.getBoundingClientRect().width > 0).slice(0, 24).map(e => (e.id || '') + '|' + e.textContent.trim().slice(0, 14) + '|' + (e.getAttribute('title') || '').slice(0, 40))))
await L.pic(p, 'c14f-board-sat')
await b.close()
