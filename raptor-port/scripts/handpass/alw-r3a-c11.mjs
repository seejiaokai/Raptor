/* [AL-LOOK] r3 walker A — C10 + C11: a shared titled Meeting (two people) filed on the Inputs page after publishing, its Personal
   Inputs name and its programme row (a typing box) read in four states with the mouse on and off; an ALL AVAIL request on the
   Common Programme; the Inputs page shows the same words. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c11 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY = '#eWeek section.day[data-day="0"] '
const piIds = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] .pl-row.accd button.inpedit')].map(e => e.getAttribute('data-inpedit')))
await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600)
const idsBefore = await piIds()
async function fileShared(title, picks) {
  return A.fileOn(p, '2026-07-13', 'Meeting', -1, async () => {
    await p.locator('#inpEditOwnTitle').fill(title)
    await p.locator('[data-testid="pp-several"]').first().click(); await L.wait(p, 400)
    for (const pk of picks) await p.locator(pk).first().click().then(() => L.wait(p, 250))
    await p.locator('#inpEditRmk').fill('shared remark')
  })
}
L.log('file shared Meeting', await fileShared('SYNC TEST', ['[data-pp="shaft"]', '[data-pp="slash"]']))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
if (!(await p.locator(DAY + '.pl-row.accd').count()) || !(await p.locator(DAY + '.pl-row.accd button.inpedit').filter({ visible: true }).count())) { await p.locator(DAY + '.pl-fold').first().click(); await L.wait(p, 600) }
const idsAfter = await piIds()
const SH = idsAfter.find(x => !idsBefore.includes(x))
L.log('shared id', SH, 'PI ids', JSON.stringify(idsAfter))
const pin = `${DAY}.pl-row.accd button[data-inpedit="${SH}"]`
const progKey = () => p.evaluate(() => { const e = [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-txt^="gr:0."][data-txt$=".prog"]')].find(x => /^SYNC TEST/i.test(x.textContent.trim())); return e && e.getAttribute('data-txt') })
const trow = sel => p.locator(sel).filter({ visible: true }).first().evaluate(e => { const s = getComputedStyle(e); return { t: e.textContent.trim().slice(0, 18), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, decoColor: s.textDecorationColor, color: s.color, bg: s.backgroundColor, shadow: s.boxShadow.slice(0, 70), bBottom: s.borderBottomStyle + ' ' + s.borderBottomWidth + ' ' + s.borderBottomColor, outline: s.outlineStyle + ' ' + s.outlineWidth } })
async function state(tag) {
  L.log('--- ' + tag)
  const k = await progKey(); const sel = `${DAY}[data-txt="${k}"]`
  L.log('programme row box key', k, 'PI name before hover', JSON.stringify(await A.decoOf(p, pin).catch(() => null)))
  await A.hoverRound(p, pin, tag + '-PI-name', true)
  /* the programme row's typing box: away / on, computed + picture */
  await p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) }); await L.wait(p, 250)
  const bb = await p.locator(sel).first().boundingBox()
  await p.mouse.move(2, 400); await L.wait(p, 300)
  const a = await trow(sel); const xa = await A.px(p, sel, A.rgbOf(a.decoColor), { pad: 6, tol: 90, noscroll: true, name: tag + '-prog-away' })
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 350)
  const o = await trow(sel); const xo = await A.px(p, sel, A.rgbOf(o.decoColor), { pad: 6, tol: 90, noscroll: true, name: tag + '-prog-on' })
  await p.mouse.move(2, 400); await L.wait(p, 300)
  L.log('  prog row typing box away', JSON.stringify(a), 'rows', A.trim(xa), xa.file)
  L.log('  prog row typing box ON   ', JSON.stringify(o), 'rows', A.trim(xo), xo.file)
}
await state('t1-waiting')
/* open from the Personal Inputs name: the right request */
await p.locator(pin).first().click(); await L.wait(p, 800)
L.log('PI name opens', JSON.stringify(await p.evaluate(() => ({ title: (document.querySelector('#inpEditOwnTitle') || {}).value, rmk: (document.querySelector('#inpEditRmk') || {}).value, type: (document.querySelector('#inpEditType') || {}).value }))))
await p.locator('#inpEditClose').click(); await L.wait(p, 500)
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await state('t2-newest-AL1')
/* change through the programme row */
{ const k = await progKey(); await L.typeKey(p, k, 'SYNC TEST B') }
await A.away(p)
await state('t3-waiting-AL2-via-programme-row')
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await state('t4-newest-AL2')
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL3', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await state('t5-older')
/* an emptied typing box under the mouse (D3016 beside D3069): erase the remark of the programme row */
{
  const k = await progKey(); const rk = k.replace('.prog', '.rmks'); const sel = `${DAY}[data-txt="${rk}"]`
  await A.erase(p, sel, 'Backspace'); await A.away(p)
  await p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) }); await L.wait(p, 250)
  const bb = await p.locator(sel).first().boundingBox()
  await p.mouse.move(2, 400); await L.wait(p, 300)
  const a = await trow(sel); const xa = await A.px(p, sel, A.rgbOf(a.decoColor), { pad: 6, tol: 90, noscroll: true, name: 'c10-emptied-away' })
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 350)
  const o = await trow(sel); const xo = await A.px(p, sel, A.rgbOf(o.decoColor), { pad: 6, tol: 90, noscroll: true, name: 'c10-emptied-on' })
  const pal = await A.palette(p, sel, { pad: 4, n: 6 })
  L.log('emptied remark (waiting AL4) away', JSON.stringify(a), 'rows', A.trim(xa), xa.file)
  L.log('emptied remark ON', JSON.stringify(o), 'rows', A.trim(xo), xo.file, 'palette', JSON.stringify(pal.rows))
  await p.mouse.move(2, 400)
}
/* Inputs page shows the same words */
await L.go(p, 'inputs')
const dc = p.locator('[data-icday="2026-07-13"]').first(); await dc.scrollIntoViewIfNeeded(); await dc.focus(); await p.keyboard.press('Enter'); await L.wait(p, 800)
L.log('Inputs day pop mentions', JSON.stringify(await p.evaluate(() => { const t = document.body.innerText; return { syncB: /SYNC TEST B/i.test(t), sync: /SYNC TEST/i.test(t) } })))
await L.pic(p, 'c11-inputs-daypop')
await p.keyboard.press('Escape'); await L.wait(p, 400)
/* ALL AVAIL on the Common Programme */
L.log('file ALL AVAIL request', await A.fileOn(p, '2026-07-13', 'Meeting', -1, async () => {
  await p.locator('#inpEditOwnTitle').fill('ALLAV TEST')
  const aa = p.getByRole('button', { name: /^ALL AVAIL$/ }).filter({ visible: true }).first(); await aa.click(); await L.wait(p, 400)
}))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
const where = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [data-txt$=".prog"]')].filter(e => /ALLAV TEST/i.test(e.textContent)).map(e => [e.getAttribute('data-txt'), e.getAttribute('data-aln'), e.className]))
L.log('ALL AVAIL request drawn at', JSON.stringify(where))
if (where.length) {
  const sel = `${DAY}[data-txt="${where[0][0]}"]`
  await p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.y - 300) }); await L.wait(p, 250)
  const bb = await p.locator(sel).first().boundingBox()
  await p.mouse.move(2, 400); await L.wait(p, 300); const a = await trow(sel)
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 350); const o = await trow(sel)
  L.log('ALL AVAIL prog box away', JSON.stringify(a), 'ON', JSON.stringify(o)); await L.pic(p, 'c11-allavail-row', sel, 40)
  const pid = (await piIds()).find(x => !idsAfter.includes(x)); L.log('ALL AVAIL PI id', pid)
  if (pid) { await A.hoverRound(p, `${DAY}.pl-row.accd button[data-inpedit="${pid}"]`, 'c11-allavail-PI-name', true) }
}
L.log('errors', p.errs)
await b.close()
