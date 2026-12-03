/* r3b probe 8: the Inputs page: open the day popup and find the request to edit */
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
console.log('alw-r3b-probe8 v1')
const { b, p } = await L.world('D')
const st = await S.build(p, { noAL: true })
await L.go(p, 'inputs'); await L.wait(p, 800)
const cell = await p.evaluate(n => { const all = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === n && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y > 150); const r = all[0] && all[0].getBoundingClientRect(); return r ? { x: r.x, y: r.y } : null }, '14')
await p.mouse.click(cell.x + 100, cell.y + 115); await L.wait(p, 900)
await L.pic(p, 'probe-inputs-day')
L.log('popup buttons', await p.evaluate(() => [...document.querySelectorAll('button, [data-inpedit], [data-iid]')].filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y > 100).map(e => e.tagName + '|' + (e.id || '') + '|' + e.textContent.trim().slice(0, 16) + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(',')).slice(0, 40)))
await b.close()
