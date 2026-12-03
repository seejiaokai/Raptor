/* r3b C14 part h: Saturday AL1 (request change + emptied day note) -> board normal vs OIL Earn: names, badges, the "Changed in" line. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c14h v1')
const DAY = 5
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, DAY); await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const before = (await B.inpButtons(p)).map(x => x.id)
await A.fileRequest(p, '2026-07-18', 'OL')
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const id = (await B.inpButtons(p)).filter(x => !before.includes(x.id))[0].id
await p.locator(`#eWeek [data-inpedit="${id}"]`).first().click(); await L.wait(p, 600)
await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 1000)
await B.erase(p, p.locator('#eWeek .txed[data-txt="dn:5.0"]').first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('AL1', await L.publishAL(p, DAY))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
L.check('C14e', null, 'Edit Schedule Saturday: request + emptied day note after AL1', { req: (await B.copies(p, id)).map(c => [c.aln, c.alc, c.alo, c.line, c.style]), dn: await B.read(p, '#eWeek .txed[data-txt="dn:5.0"]') })
await L.openBoard(p, DAY); await L.wait(p, 700)
const boardRead = async (t) => {
  L.log(t, JSON.stringify(await p.evaluate(id => ({
    pill: [...document.querySelectorAll(`#schedBoard [data-inpedit="${id}"]`)].map(e => { const s = getComputedStyle(e); return [e.tagName, e.className.toString().slice(0, 20), e.getAttribute('data-aln'), e.getAttribute('data-alc'), e.getAttribute('data-alo'), s.textDecorationLine, s.textDecorationStyle, e.getBoundingClientRect().width > 0] }),
    marksInBoard: [...document.querySelectorAll('#schedBoard [data-aln], #schedBoard [data-alc]')].filter(e => e.getBoundingClientRect().width > 0 && !e.closest('.alkey')).length,
    changedIn: [...document.querySelectorAll('#schedBoard .alkey')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()),
    oilOn: !!document.querySelector('#schedBoard.oilmode, #schedBoard [data-oilmode], #schedBoard .oilearn')
  }), id)))
}
await boardRead('board normal')
await L.pic(p, 'c14h-board-normal')
await p.locator('#sbOil').click(); await L.wait(p, 1200)
await boardRead('board OIL Earn')
await L.pic(p, 'c14h-board-oilearn')
await p.locator('#sbOil').click(); await L.wait(p, 800)
await boardRead('board after OIL Earn off')
L.log('errors', p.errs)
await b.close()
