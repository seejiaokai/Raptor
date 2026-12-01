/* r3b probe 3: phone: is a filed request on a published day marked? tries tapping away, scrolling, reload */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe3 v1')
const { b, p } = await L.world(process.env.SIZE || 'P')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 1); await L.go(p, 'editsched'); await L.weekDay(p, 1)
const before = (await B.inpButtons(p)).map(x => x.id)
await A.fileRequest(p, '2026-07-14', 'OL')
await L.go(p, 'editsched'); await L.weekDay(p, 1)
const fresh = (await B.inpButtons(p)).filter(x => !before.includes(x.id))
const id = fresh[0].id
const st = async (t) => L.log(t, 'alpub', await p.locator('#eWeek [data-alpub]').count(), 'marked', await p.locator('#eWeek [data-aln],#eWeek [data-alc]').count(), 'pend', await p.evaluate(() => typeof window.pendCount === 'function' ? window.pendCount() : null), JSON.stringify(await B.copies(p, id)))
await st('after filing')
await p.touchscreen.tap(8, 8); await L.wait(p, 1200); await st('after tap away')
await p.evaluate(() => window.scrollBy(0, 300)); await L.wait(p, 800); await st('after scroll')
await L.go(p, 'inputs'); await L.go(p, 'editsched'); await L.weekDay(p, 1); await st('after page round trip')
await p.reload(); await L.wait(p, 2500)
await p.waitForSelector('#eWeek .day, #vWeek .day', { state: 'attached' }).catch(() => {})
L.log('page after reload', await p.evaluate(() => window.CURPAGE))
await L.go(p, 'editsched'); await L.weekDay(p, 1); await st('after reload')
await b.close()
