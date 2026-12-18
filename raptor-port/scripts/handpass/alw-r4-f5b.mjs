import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f5b v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
// a change that is NOT a cancel on a Common Programme row (mission) for comparison
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
R.out('cancel', await R.cancelPcx(p))
const row = '#schedBoard .sb-arow.cx'
R.out('pic', await R.zoom(p, 'f5b-board-off-cxrow', row, 6))
await p.locator('#sbHist').click(); await L.wait(p, 900)
R.out('pic', await R.zoom(p, 'f5b-board-on-cxrow', row, 6))
const bb = await p.locator(row).first().boundingBox()
await p.mouse.move(bb.x + 120, bb.y + bb.height / 2); await L.wait(p, 500)
R.out('pic', await R.zoom(p, 'f5b-board-on-cxrow-mouse', row, 6))
R.out('board dots on whole board (round things ~8px, yellow)', await p.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.width <= 12 && r.height <= 12 && s.borderRadius !== '0px' && /23\d, 1[89]\d|2[0-4]\d, 1[89]\d|2[0-4]\d, 2\d\d, 8\d/.test(s.backgroundColor) }).map(e => ({ cls: String(e.className).slice(0, 30), bg: getComputedStyle(e).backgroundColor, y: Math.round(e.getBoundingClientRect().y) }))))
await L.closeBoard(p); await A.away(p)
await p.locator('#histBtn').click(); await L.wait(p, 900)
await L.weekDay(p, 0)
R.out('pic', await R.zoom(p, 'f5b-es-on-cxrow', R.DAY + '.ah-row.cx', 6))
R.out('pic', await R.zoom(p, 'f5b-es-on-msnbox', R.DAY + '[data-txt="ff:0.1.0.msn"]', 20, 200))
R.out('errors', p.errs)
await b.close()
