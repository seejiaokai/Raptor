/* r3b probe 6: how does an admin look back at AL1 (day info window, version chip) */
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe6 v2')
const DAY = 1
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, DAY)
const k1 = await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k1}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
await L.publishAL(p, DAY)
const k2 = await p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k2}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
await L.publishAL(p, DAY)
await L.weekDay(p, DAY)
await p.locator(`#eWeek button[data-dayinfo="${DAY}"]`).first().click(); await L.wait(p, 800)
L.log('dayinfo popup', await p.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog], .airpop, .dinfo')].filter(e => e.getBoundingClientRect().width > 0)[0]; return w ? { id: w.id, cls: w.className, text: w.innerText.slice(0, 600), btns: [...w.querySelectorAll('button')].map(x => x.id + '|' + x.textContent.trim().slice(0, 20) + '|' + [...x.attributes].map(a => a.name + '=' + a.value).join(',').slice(0, 60)) } : null }))
await L.pic(p, 'probe-dinfo')
L.log('popup html', await p.evaluate(() => { const h = document.getElementById('dayPop').innerHTML; const i = h.indexOf('VERSIONS'); return h.slice(Math.max(0, i - 200), i + 900) }))
await b.close()
