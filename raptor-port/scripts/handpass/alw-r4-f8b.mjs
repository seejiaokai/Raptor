import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f8b v1')
const { b, p } = await L.world('P')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.publishDay(p, 0)
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
await L.publishAL(p, 0); await A.away(p)
R.out('file', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
await L.openBoard(p, 0); await L.wait(p, 700)
const pills = await p.evaluate(() => [...document.querySelectorAll('#schedBoard button.inpedit')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ id: e.getAttribute('data-inpedit'), t: e.textContent.trim(), aln: e.getAttribute('data-aln'), box: [e.getBoundingClientRect().x, e.getBoundingClientRect().y, e.getBoundingClientRect().width, e.getBoundingClientRect().height].map(Math.round) })))
R.out('pills', pills)
const target = pills.find(x => x.aln) || pills[0]
const sel = `#schedBoard button.inpedit[data-inpedit="${target.id}"]`
const winOpen = () => p.locator('#inpEditPop').filter({ visible: true }).count()
const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await L.wait(p, 400)
let bb = await el.boundingBox()
R.out('target', target, bb)
// try 1: touch tap at the box middle
await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 80)
R.out('pic ~80ms', await L.pic(p, 'f8b-try1-100ms')); await L.wait(p, 700)
R.out('try1 window', await winOpen()); R.out('pic settled', await L.pic(p, 'f8b-try1-settled'))
if (!(await winOpen())) {
  bb = await el.boundingBox()
  await el.tap(); await L.wait(p, 80); R.out('pic', await L.pic(p, 'f8b-try2-100ms')); await L.wait(p, 700)
  R.out('try2 window', await winOpen()); R.out('pic', await L.pic(p, 'f8b-try2-settled'))
}
if (!(await winOpen())) {
  await el.click(); await L.wait(p, 800)
  R.out('try3 window', await winOpen()); R.out('pic', await L.pic(p, 'f8b-try3-settled'))
}
if (await winOpen()) R.out('window values', await p.evaluate(() => ({ rmk: (document.querySelector('#inpEditRmk') || {}).value, type: (document.querySelector('#inpEditType') || {}).value, person: (document.querySelector('#inpEditPerson') || {}).value })))
R.out('errors', p.errs)
await b.close()
