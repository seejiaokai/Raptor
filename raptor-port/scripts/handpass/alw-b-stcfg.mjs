/* walker B — the stores' "C" button and chips on Wednesday's three jets whose stores changed, read in one saved state
   (Edit Schedule, View-only issued, the board), with a picture of each remark cell. ALW_STATE ALW_NAME as alw-b-look.mjs */
import * as L from './alw-lib.mjs'
import path from 'node:path'
const STATE = process.env.ALW_STATE, NAME = process.env.ALW_NAME || 'x'
const DI = 2
const { b, p } = await L.world('D', STATE)
await L.signIn(p)
const rd = root => p.evaluate(root => [...document.querySelectorAll(`${root} .stcfg, ${root} .stchip.on`)].filter(e => e.getBoundingClientRect().width > 0 && /^2\.0\.[01]\.[01]/.test(e.getAttribute('data-stcfg') || e.getAttribute('data-store') || '')).map(e => { const c = getComputedStyle(e); const cell = e.closest('[data-alc],[data-aln]'); return (e.getAttribute('data-stcfg') ? 'C ' + e.getAttribute('data-stcfg') : e.getAttribute('data-store')) + ' cell=' + (cell ? (cell.hasAttribute('data-aln') ? 'wait' : cell.hasAttribute('data-alo') ? 'old' : 'new') : '-') + ' col ' + c.color + ' edge ' + c.borderTopStyle + ' ' + c.borderTopColor }), root)
await L.weekDay(p, DI)
L.log(NAME, 'EDIT', JSON.stringify(await rd(L.daySel(DI)), null, 1))
for (const k of ['2.0.0.1', '2.0.1.1']) await L.pic(p, `${NAME}-D-edit-stores-${k}`, `${L.daySel(DI)} [data-stcfg="${k}"]`, 60)
await L.openBoard(p, DI)
L.log(NAME, 'BOARD', JSON.stringify(await rd('#schedBoard'), null, 1))
await L.closeBoard(p)
L.log('errors', JSON.stringify(p.errs))
await b.close()
