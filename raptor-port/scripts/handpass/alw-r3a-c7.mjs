/* [AL-LOOK] r3 walker A — C7: a request's name on Edit Schedule, its whole life (filed late; changed through its window),
   mouse in six places, keyboard reach, Enter, close by the x and by Escape. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c7 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
const DAY0 = '#eWeek section.day[data-day="0"]'
const idsNow = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] button.ntx.inpedit')].map(e => [e.getAttribute('data-inpedit'), e.textContent.trim()]))
const OML = (await idsNow()).find(x => x[1] === 'OML')[0]
const before = (await idsNow()).map(x => x[0])
L.log('OML', OML, 'ids before', JSON.stringify(await idsNow()))
async function keys(sel, tag) {
  const el = p.locator(sel).filter({ visible: true }).first()
  await el.focus(); await L.wait(p, 150)
  await p.keyboard.press('Shift+Tab'); await L.wait(p, 150)
  const prev = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 20) + ' ' + (a.textContent || '').trim().slice(0, 12) : null })
  await p.keyboard.press('Tab'); await L.wait(p, 200)
  let onTarget = await el.evaluate(e => e === document.activeElement)
  if (!onTarget) { L.log('  (Tab from the previous stop did not land on the name; active now:', await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 24) : null }), '- focusing the name directly)'); await el.focus(); await L.wait(p, 150) }
  const ring = await el.evaluate(e => { const s = getComputedStyle(e); return { outline: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor, shadow: s.boxShadow.slice(0, 70), deco: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc') } })
  const b = await el.boundingBox()
  const pg = await A.px(p, sel, [0, 200, 230], { pad: 8, tol: 140, noscroll: true, name: tag + '-focus' })
  L.log('  focus', tag, JSON.stringify({ shiftTabFrom: prev, tabBackOnTarget: onTarget, ring }), pg.file)
  /* Enter opens the window */
  await p.keyboard.press('Enter'); await L.wait(p, 800)
  let open = await p.locator('#inpEditPop').filter({ visible: true }).count()
  const winPic = await L.pic(p, tag + '-window-open')
  L.log('  Enter -> window open:', open, winPic)
  await p.locator('#inpEditClose').click(); await L.wait(p, 600)
  const afterX = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 24) + ' ' + (a.textContent || '').trim().slice(0, 14) : null })
  L.log('  closed by x: window open', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'focus on', afterX)
  await el.focus(); await p.keyboard.press('Enter'); await L.wait(p, 800)
  await p.keyboard.press('Escape'); await L.wait(p, 600)
  const afterEsc = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 24) + ' ' + (a.textContent || '').trim().slice(0, 14) : null })
  L.log('  closed by Escape: window open', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'focus on', afterEsc)
  await p.evaluate(() => document.activeElement && document.activeElement.blur()); await A.away(p)
}
async function read(tag, id, full = true) {
  L.log(`--- ${tag}`)
  const sel = A.nameSel(id)
  const r = await A.hoverRound(p, sel, tag, true)
  if (full) await keys(sel, tag)
  return r
}
/* t0: OML (a seed request) unmarked */
await read('t0-OML-unmarked', OML)
/* t1: a late request filed after publishing -> waiting */
L.log('file R1', await A.fileOn(p, '2026-07-13', 'OL', 1))
await L.go(p, 'editsched'); await L.weekDay(p, 0)
const R1 = (await idsNow()).map(x => x[0]).find(x => !before.includes(x))
L.log('R1', R1)
await read('t1-R1-waiting', R1)
L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await read('t2-R1-newest', R1)
/* t3: OML changed through its window */
await p.locator(A.nameSel(OML)).first().click(); await L.wait(p, 800)
await p.locator('#inpEditRmk').fill('Medical leave 13 Jul - changed'); await p.locator('#inpEditSave').click(); await L.wait(p, 1000)
for (const nm of [/^No document$/, /^No$/]) { const nd = p.getByRole('button', { name: nm }).filter({ visible: true }).first(); if (await nd.count()) { await nd.click(); await L.wait(p, 800) } }
L.log('window still open after Save', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'toast', await L.note(p)); await A.away(p)
await read('t3-OML-waiting', OML)
await read('t3-R1-newest-while-AL2-waits', R1, false)
L.log('publish AL2', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await read('t4-OML-newest', OML)
await read('t4-R1-older', R1)
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('publish AL3', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
await read('t5-OML-older', OML)
await read('t5-R1-older', R1, false)
L.log('errors', p.errs)
await b.close()
