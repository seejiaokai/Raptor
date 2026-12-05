/* r3b probe 2: does filing / changing a request on a published day mark its name? */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-probe2 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 1); await L.go(p, 'editsched'); await L.weekDay(p, 1)
const before = (await B.inpButtons(p)).map(x => x.id)
await A.fileRequest(p, '2026-07-14', 'OL')
await L.go(p, 'editsched'); await L.weekDay(p, 1)
const fresh = (await B.inpButtons(p)).filter(x => !before.includes(x.id))
const sel = `#eWeek [data-inpedit="${fresh[0].id}"]`
const st = async (t) => L.log(t, JSON.stringify(await L.dayState(p, 1)), 'alpub', await p.locator('#eWeek [data-alpub]').count(), 'marked', await p.locator('#eWeek [data-aln],#eWeek [data-alc]').count(), await B.read(p, sel))
await st('after filing')
await p.locator(sel).first().click(); await L.wait(p, 600)
await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 900)
await p.mouse.click(700, 5); await L.wait(p, 900)
await st('after remark change')
await p.locator(sel).first().click(); await L.wait(p, 600)
await p.locator('#inpEditType').selectOption('LL'); await L.wait(p, 200)
await p.locator('#inpEditSave').click(); await L.wait(p, 1200)
await p.locator('#inpEditSave').filter({ visible: true }).click().catch(() => {}); await L.wait(p, 600)
L.log('toast', await L.note(p))
await p.mouse.click(700, 5); await L.wait(p, 900)
await st('after type change')
L.log('buttons day1', (await B.inpButtons(p)).filter(x => x.aln || x.alc || x.alo))
await b.close()
