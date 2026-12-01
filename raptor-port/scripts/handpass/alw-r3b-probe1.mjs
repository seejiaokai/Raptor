/* r3b probe: the request window's fields (phone) */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe1 v1')
const { b, p } = await L.world(process.env.SIZE || 'D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 1); await L.go(p, 'editsched'); await L.weekDay(p, 1)
const before = (await B.inpButtons(p)).map(x => x.id)
await A.fileRequest(p, '2026-07-14', 'OL')
await L.go(p, 'editsched'); await L.weekDay(p, 1)
const fresh = (await B.inpButtons(p)).filter(x => !before.includes(x.id))
await p.locator(`#eWeek [data-inpedit="${fresh[0].id}"]`).first().click(); await L.wait(p, 700)
L.log('pop fields', await p.evaluate(() => [...document.querySelectorAll('#inpEditPop input, #inpEditPop textarea, #inpEditPop select, #inpEditPop button')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 20) + '|' + (e.type || '') + '|' + (e.getAttribute('placeholder') || '') + '|' + (e.textContent || '').trim().slice(0, 14))))
L.log('where is the request drawn', await p.evaluate(id => [...document.querySelectorAll('[data-inpedit="' + id + '"]')].map(e => e.tagName + '.' + e.className + ' in ' + (e.closest('section.day') || {}).id + ' vis ' + (e.getBoundingClientRect().width > 0)), fresh[0].id))
await b.close()
