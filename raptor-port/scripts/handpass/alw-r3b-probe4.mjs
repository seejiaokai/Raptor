/* r3b probe 4: filed on the phone-size Chromium, then widen the viewport: does the mark appear (data) or not */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe4 v1')
const { b, p } = await L.world('PC')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 1); await L.go(p, 'editsched'); await L.weekDay(p, 1)
L.log('state after publish', await L.dayState(p, 1), 'orig keys', await p.evaluate(() => Object.keys(window.SCHED.orig || {})))
const before = (await B.inpButtons(p)).map(x => x.id)
L.log('file', await A.fileRequest(p, '2026-07-14', 'OL'))
await L.go(p, 'editsched'); await L.weekDay(p, 1)
const id = (await B.inpButtons(p)).filter(x => !before.includes(x.id))[0].id
const st = async (t) => L.log(t, 'alpub', await p.locator('#eWeek [data-alpub]').count(), 'marked', await p.locator('#eWeek [data-aln],#eWeek [data-alc]').count(), JSON.stringify((await B.copies(p, id)).map(c => [c.aln, c.alc, c.line, c.style])))
await st('phone width')
await p.setViewportSize({ width: 1536, height: 864 }); await L.wait(p, 1200)
await L.go(p, 'inputs'); await L.go(p, 'editsched'); await L.weekDay(p, 1)
await st('widened')
await p.setViewportSize({ width: 402, height: 874 }); await L.wait(p, 1200)
await L.go(p, 'inputs'); await L.go(p, 'editsched'); await L.weekDay(p, 1)
await st('narrowed again')
await b.close()
