import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f6 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
const ids = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] button.ntx.inpedit')].map(e => ({ id: e.getAttribute('data-inpedit'), t: e.textContent.trim(), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc') })))
const before = await ids(); R.out('seed requests', before)
const UNMARKED = before[0].id
// AL1 first
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
R.out('file', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0); await A.away(p)
const after = await ids(); R.out('after filing', after)
const REQ = after.find(x => !before.some(y => y.id === x.id)).id
R.out('REQ', REQ)
async function boardRound(tag, id, expectColor) {
  await L.openBoard(p, 0); await L.wait(p, 500)
  const sel = `#schedBoard button[data-inpedit="${id}"]`
  const el = p.locator(sel).filter({ visible: true }).first()
  await el.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300)
  const bb = await el.boundingBox()
  const rowSel = `#schedBoard .sb-arow:has(button[data-inpedit="${id}"])`
  for (const [nm, x, y] of [['away', 2, 400], ['on', bb.x + bb.width / 2, bb.y + bb.height / 2], ['away2', 2, 400]]) {
    await p.mouse.move(x, y); await L.wait(p, 450)
    const d = await R.readDeco(p, sel)
    const pal = await A.palette(p, sel, { pad: 2, n: 6 })
    const px = await A.px(p, sel, A.rgbOf(d.dcol || d.color), { pad: 4, tol: 60, noscroll: true })
    R.out(`${tag} ${nm}`, { aln: d.aln, alc: d.alc, alo: d.alo, line: d.line, style: d.style, thick: d.thick, dcol: d.dcol, color: d.color, bg: d.bg, filter: d.filter, rows: A.trim(px), pal: pal.rows })
    R.out('pic', await R.zoom(p, `f6-${tag}-${nm}`, sel, 10, 120))
  }
  await L.closeBoard(p); await A.away(p)
}
await boardRound('unmarked', UNMARKED)
await boardRound('waitingAL2', REQ)
R.out('AL2', await L.publishAL(p, 0)); await A.away(p)
await boardRound('newestAL2', REQ)
await L.typeKey(p, 'ff:0.1.0.msn', 'YY'); await A.away(p)
R.out('AL3', await L.publishAL(p, 0)); await A.away(p)
await boardRound('olderAL2', REQ)
R.out('errors', p.errs)
await b.close()
