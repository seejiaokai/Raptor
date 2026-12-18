/* [AL-LOOK] r3 walker A — explore: a request's window controls. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore7 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const id = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] button.ntx.inpedit')].find(e => e.textContent.trim() === 'OML').getAttribute('data-inpedit'))
console.log('OML id', id)
await p.locator(A.nameSel(id)).first().click(); await L.wait(p, 800)
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#inpEditPop button, #inpEditPop input, #inpEditPop select, #inpEditPop textarea')].filter(e => e.getBoundingClientRect().width > 0).map(e => [e.tagName, e.id, e.type || '', (e.value || e.textContent || '').trim().slice(0, 24), e.getAttribute('aria-label') || ''])))
)
await L.pic(p, 'x7-window')
await b.close()
