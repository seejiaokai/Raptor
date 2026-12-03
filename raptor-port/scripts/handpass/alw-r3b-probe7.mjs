/* r3b probe 7: the eye (look back) control on Edit Schedule's day head */
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe7 v1')
const DAY = 1
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, DAY)
const k1 = await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k1}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
await L.publishAL(p, DAY)
await L.weekDay(p, DAY)
L.log('day head buttons', await p.evaluate(d => [...document.querySelectorAll(`#eWeek section.day[data-day="${d}"] button`)].slice(0, 30).filter(e => e.getBoundingClientRect().width > 0).map(e => (e.id || '') + '|' + e.className + '|' + e.textContent.trim().slice(0, 12) + '|' + e.getAttribute('title') + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(',')), DAY))
await b.close()
