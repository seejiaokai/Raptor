/* [AL-LOOK] r3 walker A — explore: rows with nobody on them. */
import * as A from './alw-r3a-lib.mjs'
console.log('alw-r3a-explore3 v1')
const { b, p } = await A.L.world('D')
await A.L.signIn(p, 'ad', 'a'); await A.L.go(p, 'editsched'); await A.L.weekDay(p, 0)
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .pl-row')].map(r => [(r.querySelector('[data-txt]') || {getAttribute: () => ''}).getAttribute('data-txt'), r.querySelectorAll('[data-person]').length, [...r.querySelectorAll('.t')].map(x => x.textContent.trim()).join('/'), (r.querySelector('.pp') || r).className.slice(0, 20)]))))
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .ah-row')].map(r => [(r.querySelector('[data-txt]') || {getAttribute: () => ''}).getAttribute('data-txt'), r.querySelectorAll('[data-person]').length, [...r.querySelectorAll('.t')].map(x => x.textContent.trim()).join('/')]))))
await b.close()
