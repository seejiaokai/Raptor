/* r3b C14 part g: Saturday (day 5) published; a request filed and changed, one emptying if a box exists; AL1; board OIL Earn read. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14g v1')
const DAY = 5
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
L.log('publish sat', await L.publishDay(p, DAY))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
L.log('typing boxes on Saturday', await p.evaluate(d => [...document.querySelectorAll(`#eWeek section.day[data-day="${d}"] [data-txt]`)].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-txt') + '|' + e.textContent.trim().slice(0, 14)), DAY))
const before = (await B.inpButtons(p)).map(x => x.id)
L.log('file', await A.fileRequest(p, '2026-07-18', 'OL'))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const fresh = (await B.inpButtons(p)).filter(x => !before.includes(x.id))
L.log('fresh', fresh.map(f => [f.text, f.aln, f.alc]))
const id = fresh[0].id
await p.locator(`#eWeek [data-inpedit="${id}"]`).first().click(); await L.wait(p, 600)
L.log('window title', await p.locator('#inpEditPop .airpop-head b, #inpEditPop h3, #inpEditPop b').first().textContent())
await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 1000)
L.log('oil question window?', await p.locator('[role=dialog], .airpop').filter({ visible: true }).count(), await L.note(p))
await p.mouse.click(700, 5); await L.wait(p, 700)
L.log('copies', await B.copies(p, id))
L.log('state', await L.dayState(p, DAY), 'alpub', await p.locator(`#eWeek [data-alpub="${DAY}"]`).count())
await b.close()
