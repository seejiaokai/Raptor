// rr-c-w13 v1 (walker C) — W13: steps that name no man (a holiday, a Required figure, an Event row entry): Undo moves nothing up or down
// node scripts/handpass/r375/rr-c-w13.mjs --out <folder> --dist <build> [--phone]
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shown, TT, shot } = C
console.log('rr-c-w13 v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`w13-${d}`, 'rr-c-w13 v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
const { pid } = await C.openWar(s)
const HOL = '2026-12-17'
const evText = iso => s.page.evaluate(iso => [...document.querySelectorAll(`[data-testid^="event-"][data-testid$="-${iso}"]`)].map(e => e.textContent.trim()).filter(Boolean).join('|'), iso)
const midScroll = async () => { await s.page.evaluate(() => scrollTo(0, Math.min(700, document.documentElement.scrollHeight))); await sleep(600) }
const sc = async () => (await C.scrollNow(s))

await C.runIt('W13-hol', async () => {
  await press(s, TT('settings-open'), `${d}-H1-set`, 800)
  await C.pressText(s, /^Calendar/, `${d}-H2-cal`, 900)
  await press(s, TT('days-tab-holidays'), null, 700)
  await press(s, TT('hol-add'), `${d}-H3-add`, 900)
  const ok = await s.page.evaluate(() => { document.querySelectorAll('[data-rrc]').forEach(e => e.removeAttribute('data-rrc')); const h = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /Add a holiday/.test(e.textContent) && e.getBoundingClientRect().width > 1); if (!h) return 'no title'; let root = h; for (let i = 0; i < 8 && root.parentElement; i++) { root = root.parentElement; if ([...root.querySelectorAll('button')].some(b => b.textContent.trim() === 'Save')) break } const b = [...root.querySelectorAll('button')].find(b => b.textContent.trim() === '17' && b.getBoundingClientRect().width > 1); if (!b) return 'no 17'; b.setAttribute('data-rrc', '1'); return 'ok' })
  say('  day 17 button', ok)
  if (ok !== 'ok') { C.row(`${d}-W13a a holiday added`, 'NOT WALKED', 'the 17 button of the add-a-holiday calendar was not found: ' + ok); return }
  await press(s, '[data-rrc="1"]', `${d}-H4-pick17`, 600)
  await C.pressText(s, /^Save$/, `${d}-H5-save`, 1200)
  // any question the save raises (OIL list "Later") is answered as a person would: look
  await shot(s, `${d}-H6-after-save`)
  say('  holiday text on 17 Dec:', await evText(HOL))
  if (await shown(s, TT('win-days-x'))) await press(s, TT('win-days-x'), `${d}-H7-close`, 600)
  say('  holiday text after close:', await evText(HOL))
  await midScroll()
  const y0 = await sc(); await shot(s, `${d}-H8-mid`)
  say('  holiday scroll before', y0)
  await C.undo(s, `${d}-H9-undo-onwar`, 1400)
  const y1 = await sc(); const t1 = await evText(HOL)
  C.row(`${d}-W13a W13 holiday added, scrolled down mid-page, Undo on the war: nothing moves up or down`, Math.abs(y1.y - y0.y) < 2 && !/PH/.test(t1) ? 'PASS' : 'FAIL', { scrollBefore: y0, scrollAfter: y1, day17After: t1, day17Before: 'see H6' }, [`${d}-H9-undo-onwar.png`])
  await C.redo(s, `${d}-H10-redo`, 1400)
  const y2 = await sc(); const t2 = await evText(HOL)
  C.row(`${d}-W13a W13 holiday: Redo on the war: nothing moves up or down, the holiday back`, Math.abs(y2.y - y1.y) < 2 && /PH/.test(t2) ? 'PASS' : 'FAIL', { scrollBefore: y1, scrollAfter: y2, day17: t2 }, [`${d}-H10-redo.png`])
  await midScroll(); const y3 = await sc()
  await C.goTo(s, 'inputs'); await sleep(800)
  await C.undo(s, `${d}-H11-undo-inputs`, 1600)
  const y4 = await sc(); const pg = await C.curPage(s); const t4 = await evText(HOL)
  C.row(`${d}-W13a W13 holiday: Undo pressed on Inputs (war was mid-page before): where the war stands`, 'RECORD', { page: pg, scrollWarBefore: y3, scrollAfter: y4, day17: t4 }, [`${d}-H11-undo-inputs.png`])
  await C.redo(s, null, 900)
})

await C.runIt('W13-req', async () => {
  if ((await C.curPage(s)) !== 'leavewar') await C.goTo(s, 'leavewar')
  await C.toTop(s)
  const iso = '2026-12-09'
  const sel = TT(`req-p-${iso}`)
  await C.month(s, iso); await C.toTop(s)
  if (phone && !(await shown(s, sel))) { await press(s, TT('counts-toggle'), `${d}-R0-manning`, 800); await C.toTop(s) }
  say('  req cell drawn', await shown(s, sel))
  const before = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.trim(), sel)
  await press(s, sel, `${d}-R1-tap`, 700)
  if (phone) {
    say('  pad buttons', await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top > innerHeight * 0.5 }).map(b => (b.dataset.testid || b.id || '') + '|' + b.textContent.trim()).slice(0, 30).join(' ; ')))
    await C.pressText(s, /^4$/, `${d}-R2-typed`, 400)
    await C.pressText(s, /^(OK|Done|Enter|↵|✓|Set)$/, `${d}-R2b-ok`, 900)
  } else {
    await s.page.keyboard.type('4'); await sleep(300)
    await shot(s, `${d}-R2-typed`)
    await s.page.keyboard.press('Enter'); await sleep(900)
  }
  await shot(s, `${d}-R3-entered`)
  const after = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.trim(), sel)
  say('  req cell before/after', before, after)
  if (after === before) { C.row(`${d}-W13b Required figure typed`, 'NOT WALKED', { before, after, why: 'the typed figure did not show in the cell by keyboard' }, [`${d}-R3-entered.png`]); return }
  await midScroll(); const y0 = await sc()
  await C.undo(s, `${d}-R4-undo-onwar`, 1400)
  const y1 = await sc(); const a1 = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.trim(), sel)
  C.row(`${d}-W13b W13 a Required figure typed, scrolled mid-page, Undo on the war: nothing moves up or down`, Math.abs(y1.y - y0.y) < 2 && a1 === before ? 'PASS' : 'FAIL', { scrollBefore: y0, scrollAfter: y1, cell: [before, after, a1] }, [`${d}-R4-undo-onwar.png`])
  await C.redo(s, `${d}-R5-redo`, 1200)
  const y2 = await sc(); const a2 = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.trim(), sel)
  C.row(`${d}-W13b W13 Required figure: Redo on the war: nothing moves, the figure back`, Math.abs(y2.y - y1.y) < 2 && a2 === after ? 'PASS' : 'FAIL', { scrollBefore: y1, scrollAfter: y2, cell: a2 }, [`${d}-R5-redo.png`])
  await midScroll(); const y3 = await sc()
  await C.goTo(s, 'inputs'); await sleep(800)
  await C.undo(s, `${d}-R6-undo-inputs`, 1600)
  const y4 = await sc(); const pg = await C.curPage(s)
  C.row(`${d}-W13b W13 Required figure: Undo pressed on Inputs: where the war stands`, 'RECORD', { page: pg, scrollWarBefore: y3, scrollAfter: y4 }, [`${d}-R6-undo-inputs.png`])
  await C.redo(s, null, 900)
})
await C.finish()
