/* round 2c probe 2: the board's Common Programme "+ Item" on Saturday — what the new row offers (reads after one press) */
import * as L from './alw-lib.mjs'
const { b, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, 5)
L.log('board up', await L.openBoard(p, 5))
await p.locator('#schedBoard [data-padd="5"]').filter({ visible: true }).first().click(); await L.wait(p, 700)
const html = await p.evaluate(() => { const pr = document.querySelector('#schedBoard .sb-panel.prog'); return pr ? pr.outerHTML.slice(0, 4000) : 'none' })
L.log(html)
L.log('active', await p.evaluate(() => { const e = document.activeElement; return e && (e.tagName + ' ' + [...e.attributes].map(a => a.name + '=' + a.value).join(' ')) }))
await L.pic(p, 'probe-item', '#schedBoard .sb-panel.prog', 20)
await b.close()
