/* round 2c probe 3 (reads only): where OIL Earn sits on Saturday's board, and the Tab order through the Common Programme */
import * as L from './alw-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const { b, p } = await L.world(SIZE, `${SCR}/r2c-sat.json`)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, 5)
L.log('week oil buttons', await p.evaluate(() => [...document.querySelectorAll('[data-oilmode]')].map(e => e.outerHTML.slice(0, 120) + ' vis=' + (e.getBoundingClientRect().width > 0) + ' in=' + (e.closest('[id]') || {}).id)))
await L.openBoard(p, 5)
L.log('board oil buttons', await p.evaluate(() => [...document.querySelectorAll('[data-oilmode]')].map(e => e.outerHTML.slice(0, 120) + ' vis=' + (e.getBoundingClientRect().width > 0) + ' in=' + (e.closest('[id]') || {}).id)))
L.log('daybar', await p.evaluate(() => [...document.querySelectorAll('.daybar')].map(e => e.outerHTML.slice(0, 300))))
L.log('board buttons', await p.evaluate(() => [...document.querySelectorAll('#schedBoard button')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.innerText || '').trim().slice(0, 16) + '|' + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(','))))
L.log('pucks tabindex', await p.evaluate(() => [...document.querySelectorAll('#schedBoard .sb-arow[data-move="mv:p.5.0"] [data-person]')].map(e => e.dataset.person + ' ti=' + e.getAttribute('tabindex') + ' ' + e.outerHTML.slice(0, 200))))
/* Tab from the + Item button */
await p.locator('#schedBoard [data-padd="5"]').first().focus()
const stops = []
for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); await L.wait(p, 60); stops.push(await p.evaluate(() => { const e = document.activeElement; return e.getAttribute('data-person') || e.getAttribute('data-bfld') || e.tagName + '.' + (e.className + '').slice(0, 15) + (e.getAttribute('data-sortsec') || '') })) }
L.log('tab from +Item', stops.join(' > '))
await p.locator('#schedBoard .sb-arow[data-move="mv:p.5.0"] [data-person="spaceman"]').first().focus()
const s2 = []
for (let i = 0; i < 3; i++) { await p.keyboard.press('Tab'); await L.wait(p, 60); s2.push(await p.evaluate(() => { const e = document.activeElement; return e.getAttribute('data-person') || e.getAttribute('data-bfld') || e.tagName })) }
L.log('tab from spaceman', s2.join(' > '))
await L.pic(p, 'probe3-board', null)
await b.close()
