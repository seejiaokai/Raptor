/* r3b probe 5: what record does filing make, phone-size vs desktop */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe5 v1', process.env.SIZE)
const { b, p } = await L.world(process.env.SIZE || 'D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 1); await L.go(p, 'editsched'); await L.weekDay(p, 1)
const snap = () => p.evaluate(() => (window.INPUTS || []).map(i => JSON.stringify(i).slice(0, 260)))
const b0 = await snap()
L.log('file', await A.fileRequest(p, '2026-07-14', 'OL'))
const a0 = await snap()
L.log('new inputs', a0.filter(x => !b0.includes(x)))
L.log('toast/note', await L.note(p), 'count', b0.length, a0.length)
await L.go(p, 'editsched'); await L.weekDay(p, 1)
L.log('pend', await p.evaluate(() => window.pendCount && window.pendCount()), 'pending list', await p.evaluate(() => { try { return JSON.stringify(window.pendList ? window.pendList(1) : Object.keys(window.SCHED).slice(0, 30)) } catch (e) { return 'err ' + e.message } }))
await b.close()
