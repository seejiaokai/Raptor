import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f5 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
R.out('cancel', await R.cancelPcx(p)); await L.closeBoard(p); await A.away(p)
// a request filed late, left waiting
R.out('file', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0); await A.away(p)
const reqs = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] button.ntx.inpedit')].map(e => ({ id: e.getAttribute('data-inpedit'), t: e.textContent.trim(), aln: e.getAttribute('data-aln') })))
R.out('requests', reqs)
const REQ = (reqs.find(r => r.aln) || {}).id
R.out('waiting request id', REQ)
const dots = sel => p.locator(sel).filter({ visible: true }).first().evaluate(e => { const out = {}; for (const ps of ['::before', '::after']) { const a = getComputedStyle(e, ps); out[ps] = a.content === 'none' ? '' : { c: a.content, w: a.width, h: a.height, bg: a.backgroundColor, br: a.borderRadius, disp: a.display } } const par = e.parentElement; for (const ps of ['::before', '::after']) { const a = getComputedStyle(par, ps); out['parent' + ps] = a.content === 'none' ? '' : { c: a.content, w: a.width, h: a.height, bg: a.backgroundColor } } out.cls = String(e.className); out.parentcls = String(par.className); return out })
const CX = R.DAY + '[data-txt="ap:0.0.prog"]'
const RQ = R.DAY + `button[data-inpedit="${REQ}"].ntx`
R.out('CX item, History off', await dots(CX)); R.out('REQ, History off', await dots(RQ))
R.out('pic', await R.zoom(p, 'f5-es-off-cx', CX, 12, 330))
await p.locator('#histBtn').click(); await L.wait(p, 1000)
await p.evaluate(() => window.scrollTo(0, 0)); await L.weekDay(p, 0)
R.out('CX item, History ON', await dots(CX)); R.out('REQ, History ON', await dots(RQ))
R.out('pic', await R.zoom(p, 'f5-es-on-cx', CX, 12, 330)); R.out('pic', await R.zoom(p, 'f5-es-on-req', RQ, 14, 120))
R.out('pic', await R.zoom(p, 'f5-es-on-cx-row', R.DAY + '.ah-row.cx', 6))
R.out('pic', await R.zoom(p, 'f5-es-on-req-row', R.DAY + `.pl-row:has(button[data-inpedit="${REQ}"].ntx)`, 6))
R.out('pic', await R.zoom(p, 'f5-es-on-req-row-ul', R.DAY + `.pl-row:has(button[data-inpedit="${REQ}"].ntx)`, 6))
R.out('gold-ish dots on ES day', await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] *')].filter(e => { if (e.getBoundingClientRect().width <= 0) return false; for (const ps of [null, '::before', '::after']) { const s = getComputedStyle(e, ps); if ((ps && s.content !== 'none') && /255, 2[01]\d, ?\d{1,2}|2[34]\d, 1[6-9]\d, ?\d{1,2}\b/.test(s.backgroundColor)) return true } return false }).slice(0, 8).map(e => String(e.className).slice(0, 30))))
R.out('CX item word ON', await R.readDeco(p, CX))
await p.locator('#histBtn').click(); await L.wait(p, 800)
// the board
await L.openBoard(p, 0); await L.wait(p, 600)
const hb = await p.evaluate(() => [...document.querySelectorAll('#schedBoard button')].filter(e => e.getBoundingClientRect().width > 0 && /hist|chang/i.test((e.title || '') + (e.id || '') + (e.getAttribute('aria-label') || '') + e.textContent)).map(e => ({ id: e.id, t: e.title, aria: e.getAttribute('aria-label'), txt: e.textContent.trim().slice(0, 20), cls: String(e.className).slice(0, 30) })))
R.out('board history buttons', hb)
const BPIN = `#schedBoard [data-inpedit="${REQ}"]`
R.out('board REQ box present', await p.locator(BPIN).filter({ visible: true }).count())
const bdots = () => p.evaluate(sel => { const out = []; for (const e of document.querySelectorAll(sel)) { if (e.getBoundingClientRect().width <= 0) continue; const r = [e, e.parentElement, e.closest('.inprow, .sb-arow')].filter(Boolean); out.push(r.map(x => { const o = {}; for (const ps of ['::before', '::after']) { const a = getComputedStyle(x, ps); if (a.content !== 'none') o[ps] = { c: a.content, w: a.width, h: a.height, bg: a.backgroundColor } } return { cls: String(x.className).slice(0, 40), ...o } })) } return out }, BPIN)
R.out('board REQ before History', await bdots())
R.out('pic', await R.zoom(p, 'f5-board-off-req-box', `#schedBoard .sb-arow.inprow:has([data-inpedit="${REQ}"])`, 6))
const histSel = hb.length && hb[0].id ? '#' + hb[0].id : '#schedBoard #sbHist'
await p.locator(histSel).first().click(); await L.wait(p, 900)
R.out('board REQ History ON', await bdots())
const BROW = `#schedBoard .sb-arow.inprow:has([data-inpedit="${REQ}"])`
R.out('pic', await R.zoom(p, 'f5-board-on-req-box', BROW, 6))
const bb = await p.locator(BPIN).filter({ visible: true }).first().boundingBox()
await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 400)
R.out('board REQ History ON + mouse', await bdots())
R.out('pic', await R.zoom(p, 'f5-board-on-req-box-mouse', BROW, 6))
R.out('errors', p.errs)
await b.close()
