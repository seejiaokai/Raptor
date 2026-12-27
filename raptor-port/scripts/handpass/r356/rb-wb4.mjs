// rb-wb4 v1 — WB4: the OIL tracker over Balances (D1503) and across a trip away
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rb-wb4 v1')
const st = async s => ({
  tab: await L.tabSel(s), page: await s.page.evaluate(() => window.CURPAGE),
  balOnTop: await L.onTop(s, TT('balances-page')), oilSheet: await s.page.evaluate(() => { const e = document.querySelector('[data-testid="oil-sheet"]'); return !!e && e.getBoundingClientRect().width > 1 }),
  oilSheetOnTop: await L.onTop(s, TT('oil-sheet')), gridShown: await L.gridShown(s), pw: await shown(s, TT('person-window')), ...(await L.bal(s)).box !== undefined ? (({ box, viewTaken, viewBal, listTop }) => ({ box, viewTaken, viewBal, listTop }))(await L.bal(s)) : {}
})
const closeOil = async (s, name) => { if (await shown(s, TT('oil-close'))) { await press(s, TT('oil-close'), name, 800); return true } return false }
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb4-${d}`, 'rb-wb4 v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-wb4-00`)
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500)
  await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const pid = await L.pidOf(s, 'Reaper')
  // (a) OIL figure -> tracker -> close
  await press(s, TT(`bal-oil-${pid}`), `${d}-wb4-01-oil-up`, 900)
  const a1 = await st(s)
  const closed = await closeOil(s, `${d}-wb4-02-closed`)
  const a2 = await st(s)
  row(`${d}-WB4a OIL figure then close`, 'RECORD', { tracker: a1, closedByX: closed, afterClose: a2, expect: 'Balances, Days taken, Reaper' })
  // (b) leave with the tracker up
  await press(s, TT(`bal-oil-${pid}`), null, 900)
  await L.goTo(s, 'help'); await sleep(600)
  const b0 = await st(s); const leak = await L.leakOver(s); await shot(s, `${d}-wb4-03-help-with-tracker-up`)
  await L.goTo(s, 'leavewar'); await sleep(1500)
  const b1 = await st(s); await shot(s, `${d}-wb4-04-back-tracker`)
  const x = await closeOil(s, `${d}-wb4-05-x-after-return`); await sleep(300)
  const b2 = await st(s); await shot(s, `${d}-wb4-06-after-x`)
  row(`${d}-WB4b tracker left up`, 'RECORD', { whileAway: b0, leakOverHelp: leak, onReturn: b1, pressedX: x, afterX: b2 })
  // (c) the OIL tab while Balances is up, other page, back, Grid tab
  await press(s, TT('oil-tracker'), `${d}-wb4-07-oiltab`, 900)
  const c0 = await st(s)
  await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1500)
  const c1 = await st(s); await shot(s, `${d}-wb4-08-oiltab-back`)
  await closeOil(s, `${d}-wb4-09-oiltab-x`); await sleep(400); const c1x = await st(s); say('  c1x', JSON.stringify(c1x)); await press(s, TT('lw-tab-grid'), `${d}-wb4-09-gridtab`, 1000)
  const c2 = await st(s)
  row(`${d}-WB4c OIL tab, away, back, Grid tab`, 'RECORD', { afterOilTab: c0, backAfterTrip: c1, afterGridTab: c2 })
  // (d) a person window from Balances: its OIL line -> tracker -> close; and leaving with the window open
  await press(s, TT('lw-tab-balances'), null, 800); if (s.phone) await press(s, TT('bal-search-open'), null, 400)
  const dBal = await st(s)
  if (!(await shown(s, TT(`bal-name-${pid}`)))) { if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 400) }
  await press(s, TT(`bal-name-${pid}`), `${d}-wb4-10-pw`, 800)
  const d0 = await st(s)
  await press(s, TT('pw-oil'), `${d}-wb4-11-pw-oil`, 900)
  const d1 = await st(s)
  await closeOil(s, `${d}-wb4-12-pw-oil-closed`); await sleep(300)
  const d2 = await st(s)
  await shot(s, `${d}-wb4-13-after-pw-oil`)
  // leave with the window open
  if (!(await shown(s, TT('person-window')))) await press(s, TT(`bal-name-${pid}`), null, 800)
  await L.goTo(s, 'help'); await sleep(500)
  const d3 = await st(s); await L.goTo(s, 'leavewar'); await sleep(1500)
  const d4 = await st(s); await shot(s, `${d}-wb4-14-pw-left-open-back`)
  row(`${d}-WB4d person window OIL line`, 'RECORD', { balances: dBal, pwOpen: d0, trackerFromPw: d1, afterX: d2, windowOpenWhileAway: d3, windowOnReturn: d4 })
  say('  FULL', JSON.stringify({ a1, a2, b0, b1, b2, c0, c1, c2, dBal, d0, d1, d2, d3, d4, leak }))
}
await A.finish()
