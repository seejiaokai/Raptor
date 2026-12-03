import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f9b v1')
L.SIZES.D.opts.deviceScaleFactor = 1
const { b, p } = await L.world('D')
await A.stage(p, 0)
// a cancelled request (through its ground row), a late request, then every request box on ES and board
await p.locator(R.DAY + '.pl-fold').first().click(); await L.wait(p, 700)
R.out('file', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0); await A.away(p)
if (await p.locator(R.DAY + 'button.inpedit').filter({ visible: true }).count() < 3) { await p.locator(R.DAY + '.pl-fold').first().click(); await L.wait(p, 600) }
const winVals = () => p.evaluate(() => ({ open: !!(document.querySelector('#inpEditPop') && document.querySelector('#inpEditPop').getBoundingClientRect().width > 0), type: (document.querySelector('#inpEditType') || {}).value, person: (document.querySelector('#inpEditPerson') || {}).value, rmk: (document.querySelector('#inpEditRmk') || {}).value, title: (document.querySelector('#inpEditTitle') || {}).value }))
async function every(root, label, pagePicName) {
  const ids = await p.evaluate(root => [...document.querySelectorAll(root + ' button.inpedit')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ id: e.getAttribute('data-inpedit'), t: e.textContent.trim(), cls: String(e.className).slice(0, 30) })), root)
  R.out(label + ' request boxes', ids)
  for (const r of ids) {
    const sel = `${root} button.inpedit[data-inpedit="${r.id}"]`
    const el = p.locator(sel).filter({ visible: true }).first()
    await el.scrollIntoViewIfNeeded(); await L.wait(p, 250)
    const bb = await el.boundingBox()
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 300)
    const hv = await R.readDeco(p, sel)
    await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 800)
    const w = await winVals()
    R.out(`${label} ${r.t}`, { hover: { line: hv.line, style: hv.style, filter: hv.filter, bg: hv.bg }, window: w })
    R.out('pic', await L.pic(p, `f9b-${label}-${r.t.replace(/\W/g, '_')}-open`))
    await p.locator('#inpEditClose').click().catch(() => {}); await L.wait(p, 500)
    R.out('closed', (await winVals()).open === false)
  }
}
await every('#eWeek section.day[data-day="0"]', 'ES')
await L.openBoard(p, 0); await L.wait(p, 600)
await every('#schedBoard', 'BOARD')
R.out('errors', p.errs)
await b.close()
