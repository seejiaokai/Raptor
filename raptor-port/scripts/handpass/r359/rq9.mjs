// rq9 v1 (chat 359, 11 Dec 26) — his D3610, Q9 A: Balances' words and view kept across the war's own tabs, until another
// squadron is picked. Per device: Balances, Days taken, "Ranger" typed → Grid tab → Balances tab → Approvals tab → Balances
// tab → Help and back → pick 149 → Balances → pick 142 → Balances. Uses the r356 walker helpers (rc-lib), never edits them.
import * as L from '../r356/rc-lib.mjs'
const { A, TT, sleep, press, shot } = L
console.log('rq9 v1')
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`q9-${d}`, 'rq9 v1')
  const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-q9-00-balances`)
  await press(s, TT('bal-view-taken'), null, 500)
  await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(600)
  await shot(s, `${d}-q9-01-typed`)
  const b0 = await L.bal(s)
  const step = async (tab, n) => {
    await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(s, TT(tab), `${d}-q9-${n}-${tab}`, 900)
    await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(s, TT('lw-tab-balances'), `${d}-q9-${n}b-balances-again`, 900)
    return L.bal(s)
  }
  const afterGrid = await step('lw-tab-grid', '02')
  L.check(`${d} Grid tab then Balances: "Ranger" and Days taken kept`, afterGrid.box === 'Ranger' && afterGrid.viewTaken === 'true' && afterGrid.people >= 1 && afterGrid.people <= 2, afterGrid)
  const afterAppr = await step('lw-tab-approvals', '03')
  L.check(`${d} Approvals tab then Balances: kept`, afterAppr.box === 'Ranger' && afterAppr.viewTaken === 'true', afterAppr)
  await L.goTo(s, 'help'); await sleep(700); await L.goTo(s, 'leavewar'); await sleep(1500)
  await shot(s, `${d}-q9-04-help-and-back`)
  const afterHelp = await L.bal(s)
  L.check(`${d} Help and back: on Balances, kept`, afterHelp.box === 'Ranger' && afterHelp.viewTaken === 'true', afterHelp)
  await press(s, TT('lw-tab-grid'), `${d}-q9-05-grid`, 900)
  await L.pickVia(s, 149, `${d}-q9-06-picked-149`); await sleep(900)
  if (s.phone) await L.goTo(s, 'leavewar')
  await press(s, TT('lw-tab-balances'), `${d}-q9-07-149-balances`, 900)
  const on149 = await L.bal(s)
  L.check(`${d} 149 picked on the Grid: the box empty, Days taken kept`, (on149.box ?? '') === '' && on149.viewTaken === 'true', on149)
  await press(s, TT('lw-tab-grid'), null, 700)
  await L.pickVia(s, 142, `${d}-q9-08-picked-142`); await sleep(900)
  if (s.phone) await L.goTo(s, 'leavewar')
  await press(s, TT('lw-tab-balances'), `${d}-q9-09-142-balances`, 900)
  const back142 = await L.bal(s)
  L.check(`${d} back on 142: the box still empty (never kept per squadron)`, (back142.box ?? '') === '', back142)
  L.row(`${d}-Q9`, 'RECORD', { b0, afterGrid, afterAppr, afterHelp, on149, back142 })
}
await A.finish()
