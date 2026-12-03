/* [AL-LOOK] r3 walker B, C13 part 2 (phone), v2: tap a marked request name and an unmarked one; the window is closed by its own Close button. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-c13c v4')
const DAY = Number(process.env.DAY || 2)
const { b, p } = await L.world(process.env.SIZE || 'P')
await L.signIn(p, 'ad', 'a')
await L.go(p, 'editsched')
L.log('publish', await L.publishDay(p, DAY))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
const before = (await B.inpButtons(p)).map(x => x.id)
L.log('fileRequest', await A.fileRequest(p, '2026-07-14', 'OL'))
await L.go(p, 'editsched'); await L.weekDay(p, DAY); await L.wait(p, 600)
const after = await B.inpButtons(p)
const fresh = after.filter(x => !before.includes(x.id))
L.log('new buttons', fresh, 'input date', await p.evaluate(() => (window.INPUTS||[]).slice().sort((a,b)=>b.at-a.at)[0].date))
const id = fresh[0] && fresh[0].id
if (!id) { L.log('NO NEW BUTTON'); await b.close(); process.exit(0) }
const sel = `#eWeek [data-inpedit="${id}"]`
L.check('C13e', null, 'new request after filing on a published day (before any tap)', await B.copies(p, id))
const tapClose = async () => { const c = p.locator('#inpEditClose').filter({ visible: true }).first(); const bb = await c.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 700) }
const mkTap = async (selector, name) => {
  const loc = p.locator(selector).filter({ visible: true }).first(); await loc.scrollIntoViewIfNeeded()
  const bb = await loc.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2
  await p.touchscreen.tap(x, y); await L.wait(p, 80)
  const a = await L.pic(p, name + '-100ms'); await L.wait(p, 800); const s = await L.pic(p, name + '-settled')
  L.log('tapped', name, 'at', Math.round(x), Math.round(y), 'window open:', await p.locator('#inpEditPop').filter({ visible: true }).count(), a, s)
}
/* an unmarked name first */
const un = after.filter(x => x.id !== id && x.tag === 'BUTTON' && x.cls.includes('inpedit'))[0]
const usel = `#eWeek [data-inpedit="${un.id}"]`
L.check('C13g', null, 'unmarked before tap', await B.copies(p, un.id))
await mkTap(usel, 'c13-unmarked'); await tapClose()
L.check('C13h', null, 'unmarked after close (pointer left at the tap point)', await B.copies(p, un.id))
await L.pic(p, 'c13-unmarked-after-close', usel, 60)
/* make the request marked: change its remark through its window, Save */
await mkTap(sel, 'c13-new-open')
const rem = p.locator('#inpEditRmk').filter({ visible: true }).first()
L.log('remark box count', await rem.count())
if (await rem.count()) { const bb = await rem.boundingBox(); await p.touchscreen.tap(bb.x + 40, bb.y + bb.height / 2); await L.wait(p, 300); await p.keyboard.type('chg', { delay: 20 }) }
const sv = p.locator('#inpEditSave').filter({ visible: true }).first(); const sb = await sv.boundingBox(); await p.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2); await L.wait(p, 900)
L.log('after save: window open', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'note', await L.note(p))
await L.weekDay(p, DAY)
L.check('C13i', null, 'request after its remark was changed (waiting?)', await B.copies(p, id))
await L.pic(p, 'c13-new-after-save', sel, 60)
await mkTap(sel, 'c13-marked-waiting'); await tapClose()
L.check('C13j', null, 'marked waiting after window closed', await B.copies(p, id))
await L.pic(p, 'c13-marked-waiting-after-close', sel, 60)
L.log('AL', await L.publishAL(p, DAY).catch(e => 'FAILED ' + e.message.split('\n')[0]))
L.check('C13k', null, 'request newest', await B.copies(p, id))
await mkTap(sel, 'c13-marked-newest'); await tapClose()
L.check('C13l', null, 'newest after close', await B.copies(p, id))
await L.pic(p, 'c13-marked-newest-after-close', sel, 60)
L.log('errors', p.errs)
await b.close()
