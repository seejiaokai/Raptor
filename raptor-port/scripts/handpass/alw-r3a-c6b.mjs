/* [AL-LOOK] r3 walker A — C6b: Traffic input emptied by TYPING (select all, delete) then Done: what stays? */
import * as A from './alw-r3a-lib.mjs'
import * as X from './alw-a-lib.mjs'
const L = A.L
console.log('alw-r3a-c6b v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
await X.traffic(p, 0, 1, 'VL 5 NM'); await A.away(p)
L.log('publish', JSON.stringify(await L.publishDay(p, 0))); await A.away(p)
const air = () => p.locator(`${DAY}[data-air="0|1"]`).first().evaluate(e => { const s = getComputedStyle(e); return { aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationStyle } })
L.log('airbtn at publish', JSON.stringify(await air()), JSON.stringify(await L.dayState(p, 0)))
await p.locator(`${DAY}[data-air="0|1"]`).first().click(); await L.wait(p, 600)
const inp = p.locator('#airpop input').first(); await inp.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await L.wait(p, 300)
L.log('input value now', JSON.stringify(await inp.inputValue()))
await p.locator('#airDone').click(); await L.wait(p, 800); await A.away(p)
L.log('after Done: airbtn', JSON.stringify(await air()), 'state', JSON.stringify(await L.dayState(p, 0)))
await p.locator(`${DAY}[data-air="0|1"]`).first().click(); await L.wait(p, 600)
L.log('reopened: rows', await p.locator('#airpop input').count(), JSON.stringify(await p.locator('#airpop input').evaluateAll(a => a.map(x => x.value))))
await L.pic(p, 'c6b-reopened', '#airpop', 30)
await p.locator('#airDone').click(); await L.wait(p, 600)
L.log('pending count', await p.evaluate(() => window.pendCount()))
L.log('errors', p.errs)
await b.close()
