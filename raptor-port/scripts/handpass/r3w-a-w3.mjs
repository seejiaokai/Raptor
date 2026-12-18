/* Walker A — W3 (F12, F13, A9, A10): the reading of "on 2 items", a case on each side, on Edit Schedule (desktop), each
   picture named "readings-case" — shown to him. Ranger (bane) has a Conflict on day 0: VL BFM (wave 1, seat 0.0.0.1.p) &
   Sim EP-4 12:00–13:30. Case A, the same two items: hide it; drag him onto the other front seat of the same VL BFM (a seat
   swap within the line); move the VL BFM's times (still overlapping). Case B, a different item: drag him onto RU BFM
   (wave 1, 0.0.1.0.p — step 12:40, also over the sim): a new Conflict, unhidden. Then W5 (F17, A11) in its own world: a man
   in two seats of one line. Then W6 (F14, F15, A10) in its own world: a ground row retyped; a line removed and made again. */
import { open, go, pic, freshOut, check, record, summary, DESK } from './r3w-a-lib.mjs'
import { openList, readList, hoverBtn, pressBtn, noteGone, typeBox, dragSeat, rightOff, handPut, holds, seatsOf, boardOn, boardOff, readBoardList, toastNow, sleep } from './r3w-a-lib.mjs'
const ONLY = process.env.ONLY || ''
console.log('r3w-a-w3 v1', ONLY)
freshOut()
const W = '#eWeek .day[data-day="0"]'
const rangerC = l => /Ranger/.test(l.text) && l.code === 'Conflict'
const sayC = L => JSON.stringify(L.lines.filter(rangerC).map(l => [l.text.replace(/^Conflict /, '').slice(0, 110), l.hid ? 'HIDDEN' : 'shown']))
const listPic = (page, name) => pic(page, name, page.locator(`${W} [data-dwbox="0"]`).first())

if (!ONLY || ONLY === 'w3') {
  const { browser, page, errors } = await open({ vp: DESK })
  await go(page, 'editsched'); await openList(page, 0)
  let L = await readList(page, 0)
  const c = L.lines.find(rangerC)
  await noteGone(page)
  const r = await pressBtn(page, `${W} [data-woff="0.${c.ix}"]`, 'w3-hide-ranger')
  record('W3-0', `Ranger's Conflict hidden: "${c.text.slice(0, 100)}" · note "${r.note}" · seats ${JSON.stringify(await seatsOf(page, 0, 'bane'))}`)
  /* A1: a seat swap within the same line */
  await noteGone(page)
  const d1 = await dragSeat(page, '0.0.0.1.p', '0.0.0.0.p', W)
  await openList(page, 0); L = await readList(page, 0)
  record('W3-A1 swap', `dragged Ranger 0.0.0.1.p → 0.0.0.0.p: ${JSON.stringify(d1)} · Ranger now on ${JSON.stringify(await seatsOf(page, 0, 'bane'))}`)
  const a1 = L.lines.filter(rangerC)
  check('W3-A1 same line, other seat: stays hidden', a1.length === 1 && a1[0].hid, `Ranger's Conflict lines ${sayC(L)} · bar "${L.bar}"`)
  await listPic(page, 'w3-readings-case-A1-seat-swap-same-line')
  /* A2: the line's times moved, still over the sim */
  const t1 = await typeBox(page, W, 'ff:0.0.0.to', '1300'), t2 = await typeBox(page, W, 'ff:0.0.0.ld', '1425')
  await openList(page, 0); L = await readList(page, 0)
  const a2 = L.lines.filter(rangerC)
  check('W3-A2 same two items, times moved: stays hidden', a2.length === 1 && a2[0].hid, `typed ${t1}/${t2} · ${sayC(L)}`)
  await listPic(page, 'w3-readings-case-A2-time-moved')
  /* B: a different item — he goes to RU BFM, which also overlaps the sim */
  await noteGone(page)
  const d2 = await dragSeat(page, '0.0.0.0.p', '0.0.1.0.p', W)
  await openList(page, 0); L = await readList(page, 0)
  record('W3-B move', `dragged Ranger 0.0.0.0.p → 0.0.1.0.p (RU BFM): ${JSON.stringify(d2)} · Ranger now on ${JSON.stringify(await seatsOf(page, 0, 'bane'))}`)
  const b = L.lines.filter(rangerC)
  check('W3-B a third line: a new Conflict, unhidden', b.some(l => /RU BFM/.test(l.text) && !l.hid), `${sayC(L)} · bar "${L.bar}"`)
  await listPic(page, 'w3-readings-case-B-third-line-new-conflict')
  const nb = b.find(l => /RU BFM/.test(l.text) && !l.hid)
  if (nb) { const h = await hoverBtn(page, `${W} [data-woff="0.${nb.ix}"]`, 'w3-readings-case-B-hover'); record('W3-B hover', `its ✕ hover "${h.title}"`) }
  console.log('errors', JSON.stringify(errors))
  await browser.close()
}

if (!ONLY || ONLY === 'w5') {
  const { browser, page, errors } = await open({ vp: DESK })
  await go(page, 'editsched'); await openList(page, 0)
  /* Ranger already sits 0.0.0.1.p on VL BFM (wave 1); Stiff sits 0.0.0.0.p. Stiff right-clicked off, then that empty seat
     armed and Ranger tapped in the crew list */
  const ro = await rightOff(page, '0.0.0.0.p', W)
  record('W5-0 seat emptied', `right-click on the puck at 0.0.0.0.p: ${JSON.stringify(ro)}`)
  const hp = await handPut(page, '0.0.0.0.p', 'bane', W)
  record('W5-1 second seat', `seat armed and Ranger tapped: ${JSON.stringify(hp)} · Ranger now on ${JSON.stringify(await seatsOf(page, 0, 'bane'))}`)
  await page.keyboard.press('Escape'); await sleep(200)
  await openList(page, 0)
  let L = await readList(page, 0)
  const two = L.lines.filter(l => /Ranger/.test(l.text) && /two seats|2 seats|seats/i.test(l.text))
  record('W5-2 lines', `Ranger's lines: ${JSON.stringify(L.lines.filter(l => /Ranger/.test(l.text)).map(l => l.text.slice(0, 130)))}`)
  await listPic(page, 'w5-two-seats-list')
  if (two.length) {
    const l = two[0]
    const h = await hoverBtn(page, `${W} [data-woff="0.${l.ix}"]`, 'w5-two-seats-hover')
    record('W5-3 hover', `on "${l.text.slice(0, 120)}": hover "${h.title}"`)
    await noteGone(page)
    const r = await pressBtn(page, `${W} [data-woff="0.${l.ix}"]`, 'w5-two-seats-press')
    record('W5-4 note', `note "${r.note}"`)
    const t1 = await typeBox(page, W, 'ff:0.0.0.to', '1300'), t2 = await typeBox(page, W, 'ff:0.0.0.ld', '1425')
    await openList(page, 0); L = await readList(page, 0)
    record('W5-5 time moved', `typed ${t1}/${t2}; Ranger's two-seat line(s) now ${JSON.stringify(L.lines.filter(l => /Ranger/.test(l.text) && /seats/i.test(l.text)).map(l => [l.text.slice(0, 120), l.hid ? 'HIDDEN' : 'shown']))}`)
    await listPic(page, 'w5-two-seats-after-time')
  } else record('W5-3', 'no "two seats" line appeared')
  console.log('errors', JSON.stringify(errors))
  await browser.close()
}

if (!ONLY || ONLY === 'w6') {
  const { browser, page, errors } = await open({ vp: DESK })
  await go(page, 'editsched'); await openList(page, 0)
  const pC = l => /Piston/.test(l.text) && l.code === 'Conflict'
  const sayP = L => JSON.stringify(L.lines.filter(pC).map(l => [l.text.replace(/^Conflict /, '').slice(0, 110), l.hid ? 'HIDDEN' : 'shown']))
  let L = await readList(page, 0)
  const c = L.lines.find(pC)
  await noteGone(page)
  const r = await pressBtn(page, `${W} [data-woff="0.${c.ix}"]`, 'w6-hide-piston')
  record('W6-0', `Piston's Conflict hidden: "${c.text.slice(0, 110)}" · note "${r.note}"`)
  /* (b) the ground row retyped: STANDARDISATION MEETING → STANDARDISATION BRIEF */
  const t = await typeBox(page, W, 'ap:0.4.prog', 'STANDARDISATION BRIEF')
  await openList(page, 0); L = await readList(page, 0)
  record('W6-b retyped', `typed ${t}; the row reads "${await page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] [data-txt="ap:0.4.prog"]')?.textContent.trim())}" · Piston's Conflict: ${sayP(L)}`)
  await listPic(page, 'w6-row-retyped')
  /* (a) the RU BFM line (wave 1, line 1 — Piston's) removed on the board and made again, same name and times, Piston on it */
  const ob = await boardOn(page, 0)
  const before = await page.evaluate(() => window.DAYS[0].waves[0].formations.map(f => `${f.cs} ${f.msn} ${f.to}-${f.ld} rid ${f.rid}`))
  /* "Remove this line" (data-ldel) removes one aircraft row; the line goes with its last row — so row 1, then row 0 */
  let hasDel = 0, said = []
  for (const k of ['0.0.1.1', '0.0.1.0']) {
    const del = page.locator(`#schedBoard [data-ldel="${k}"]`).first()
    const n = await del.count(); hasDel += n
    if (n) { await del.evaluate(e => e.scrollIntoView({ block: 'center' })); await del.click(); await sleep(700); said.push(await toastNow(page)) }
  }
  const mid = await page.evaluate(() => window.DAYS[0].waves[0].formations.map(f => `${f.cs} ${f.msn} ${f.to}-${f.ld} rid ${f.rid}`))
  record('W6-a removed', `board open ${JSON.stringify(ob)}; "Remove this line" present ${hasDel}; note "${said}"; wave 1 before ${JSON.stringify(before)} after ${JSON.stringify(mid)}`)
  await pic(page, 'w6-line-removed')
  const gl = page.locator('#schedBoard [data-gline="0.0"]').first()
  if (await gl.count()) { await gl.evaluate(e => e.scrollIntoView({ block: 'center' })); await gl.click(); await sleep(600) }
  const after = await page.evaluate(() => window.DAYS[0].waves[0].formations.map(f => `${f.cs} ${f.msn} ${f.to}-${f.ld} rid ${f.rid}`))
  const fi = after.length - 1
  record('W6-a + Line', `+ Line on wave 1: ${JSON.stringify(after)}`)
  for (const [f, v] of [['cs', 'RU'], ['msn', 'BFM'], ['to', '1340'], ['ld', '1505']]) await typeBox(page, '#schedBoard', `ff:0.0.${fi}.${f}`, v)
  const sp = await handPut(page, `0.0.${fi}.0.p`, 'pump', '#schedBoard')
  const remade = await page.evaluate(i => { const f = window.DAYS[0].waves[0].formations[i]; return `${f.cs} ${f.msn} ${f.to}-${f.ld} rid ${f.rid} crew ${JSON.stringify(f.aircraft)}` }, fi)
  record('W6-a remade', `seat 0.0.${fi}.0.p armed, Piston tapped: ${JSON.stringify(sp)} · line ${remade}`)
  const BL = await readBoardList(page)
  record('W6-a board list', `Piston lines on the board: ${JSON.stringify(BL.lines.filter(l => /Piston/.test(l.text)).map(l => [l.text.slice(0, 110), l.hid ? 'HIDDEN' : 'shown']))}`)
  await pic(page, 'w6-line-remade-board')
  await boardOff(page)
  await openList(page, 0); L = await readList(page, 0)
  record('W6-a week', `Piston's Conflict on the week after the line was made again: ${sayP(L)} · bar "${L.bar}"`)
  await listPic(page, 'w6-line-remade-week')
  console.log('errors', JSON.stringify(errors))
  await browser.close()
}
summary()
