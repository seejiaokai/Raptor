/* [AL-LOOK] r3 walker A — explore: the CX control on a ground row from a request. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore9 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
console.log('grcx buttons', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-grcx]')].map(e => [e.getAttribute('data-grcx'), e.tagName, e.className, e.textContent.trim(), Math.round(e.getBoundingClientRect().width), getComputedStyle(e).visibility, getComputedStyle(e).opacity]))))
const row = p.locator(DAY + '.gr-frominput').first()
await row.scrollIntoViewIfNeeded(); await row.hover(); await L.wait(p, 500)
console.log('grcx after hover', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-grcx]')].map(e => [e.getAttribute('data-grcx'), e.className, Math.round(e.getBoundingClientRect().width), getComputedStyle(e).opacity]))))
await L.pic(p, 'x9-row', DAY + '.gr-frominput', 60)
await L.go(p, 'editsched'); await L.weekDay(p, 0)
const pk = p.locator(DAY + '.gr-frominput .puck').first(); await pk.scrollIntoViewIfNeeded(); await pk.click(); await L.wait(p, 700)
console.log('after click on puck: open things', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && /cx|cancel/i.test(e.textContent + e.title + (e.getAttribute('data-cx') || ''))).map(e => [e.tagName, e.className, e.textContent.trim().slice(0, 30), e.title.slice(0, 60)]))))
await L.pic(p, 'x9-puck-click')
// right-click on the puck?
const seat = p.locator(DAY + '.gr-frominput .seat').first()
await seat.click({ button: 'right' }); await L.wait(p, 600)
console.log('after right click on seat: toast', await L.note(p), 'popup', await p.evaluate(() => [...document.querySelectorAll('[role=dialog],.pop,.menu,.ctx')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.outerHTML.slice(0, 400))))
await L.pic(p, 'x9-after-rc')
await b.close()
