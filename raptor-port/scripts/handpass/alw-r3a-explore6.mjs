/* [AL-LOOK] r3 walker A — explore: request names on Edit Schedule after publishing and filing a leave. */
import * as A from './alw-r3a-lib.mjs'
import * as X from './alw-a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore6 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const names = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-inpedit]')].filter(e => e.getBoundingClientRect().width > 0).map(e => [e.getAttribute('data-inpedit'), e.className.slice(0, 30), e.textContent.trim().slice(0, 30), e.parentElement.className.slice(0, 30), e.getAttribute('data-aln'), e.getAttribute('data-alc')]))
console.log('before', JSON.stringify(await names()))
console.log('file', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
console.log('after', JSON.stringify(await names()))
console.log('dayState', JSON.stringify(await L.dayState(p, 0)))
const heads = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .sub-h, #eWeek section.day[data-day="0"] .pinp-h, #eWeek section.day[data-day="0"] h4, #eWeek section.day[data-day="0"] .un-h')].map(e => e.className + ':' + e.textContent.trim().slice(0, 40)))
console.log('heads', JSON.stringify(heads))
await L.pic(p, 'x6-after', '#eWeek section.day[data-day="0"] [data-inpedit]', 150)
await b.close()
