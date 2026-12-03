import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f8 v1')
const { b, p } = await L.world('P')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
R.out('publish', await L.publishDay(p, 0))
const clickAt = async sel => { const el = p.locator(sel).filter({ visible: true }).first(); await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 700) }
await L.openBoard(p, 0); await L.wait(p, 600)
R.out('board up', await L.boardUp(p))
R.out('layout', await p.evaluate(() => ({ w: innerWidth, bw: document.querySelector('#schedBoard').getBoundingClientRect().width })))
let ok = true
try { await clickAt('#schedBoard [data-pcx="0.0"]'); await p.keyboard.type('WRONG DAY'); await L.wait(p, 200); await p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first().click(); await L.wait(p, 900); R.out('toast', await L.note(p)) } catch (e) { ok = false; R.out('CANCEL FAILED', String(e.message).split('\n')[0]); await L.pic(p, 'f8-cancel-failed') }
const brow = '#schedBoard .sb-arow.cx'
R.out('board row present', await p.locator(brow).filter({ visible: true }).count())
if (ok) {
  R.out('BOARD word waiting', await R.readDeco(p, brow + ' textarea.ain'))
  R.out('pic', await R.zoom(p, 'f8-board-waiting', brow, 8))
  await L.pic(p, 'f8-board-waiting-whole')
}
await L.closeBoard(p); await A.away(p)
R.out('ES word waiting', await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]'))
R.out('pic', await R.zoom(p, 'f8-es-waiting', R.DAY + '.ah-row.cx', 6))
const vcx = '#vWeek .day[data-day="0"] .cx'
await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
R.out('VIEW waiting cx shown', await p.locator(vcx).filter({ visible: true }).count())
await L.go(p, 'editsched'); await L.weekDay(p, 0)
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
await L.openBoard(p, 0); await L.wait(p, 600)
R.out('BOARD word newest', await R.readDeco(p, brow + ' textarea.ain'))
R.out('pic', await R.zoom(p, 'f8-board-newest', brow, 8))
await L.closeBoard(p); await A.away(p)
await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
R.out('VIEW newest cx shown', await p.locator(vcx).filter({ visible: true }).count())
R.out('VIEW word', await p.evaluate(() => { const e = document.querySelector('#vWeek .day[data-day="0"] .cx .ntx'); const s = getComputedStyle(e); return { line: s.textDecorationLine, st: s.textDecorationStyle, dcol: s.textDecorationColor, color: s.color } }))
R.out('pic', await R.zoom(p, 'f8-view-newest', vcx, 8))
await L.pic(p, 'f8-view-newest-whole')
// F6 on the phone: tap a request box on the board (seed unmarked request), picture ~100ms and settled
await L.go(p, 'editsched'); await L.weekDay(p, 0)
await L.openBoard(p, 0); await L.wait(p, 600)
const pill = '#schedBoard button.inpedit'
R.out('pills on board', await p.locator(pill).filter({ visible: true }).count())
const [a1, s1] = await L.tapPic(p, pill, 'f8-tap-request')
R.out('tap pics', a1, s1)
R.out('request window open after tap', await p.locator('#inpEditPop').filter({ visible: true }).count())
R.out('errors', p.errs)
await b.close()
