/* [AL-LOOK] r3 walker A — explore: Monday's typing boxes after publishing. */
import * as A from './alw-r3a-lib.mjs'
console.log('alw-r3a-explore1 v1')
const { b, p } = await A.L.world('D')
await A.stage(p, 0)
const bx = await A.boxes(p, 0)
const by = {}
for (const x of bx) { const f = x.k.replace(/[0-9.]+/g, '#').slice(0, 14) + '|' + x.cls; (by[f] ||= []).push(x) }
for (const [f, a] of Object.entries(by)) console.log(f, a.length, JSON.stringify(a.slice(0, 3).map(x => [x.k, x.t, x.w, x.h])))
// other things
console.log('request names', await p.evaluate(() => [...document.querySelectorAll('#eWeek [data-inpedit]')].slice(0, 6).map(e => e.outerHTML.slice(0, 160))))
await b.close()
