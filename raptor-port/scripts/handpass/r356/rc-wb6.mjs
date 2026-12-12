// rc-wb6 v3 — WB6: Balances put down inside the visit (My leave line, person window's leave line), then away and back
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rc-wb6 v3')
const lineSel = '[data-testid^="pw-line-"]'
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb6-${d}`, 'rc-wb6 v3')
  for (const route of ['person', 'myleave']) {
    const s = await L.newRun(size)
    await A.signIn(s, route === 'person' ? 'ad' : 'us'); await L.toBal(s, `${d}-wb6-${route}-00`)
    await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(500)
    const pid = await L.pidOf(s, 'Ranger')
    const before = await L.snap(s)
    if (route === 'person') await press(s, TT(`bal-name-${pid}`), `${d}-wb6-${route}-01-pw`, 800)
    else await press(s, TT('my-leave'), `${d}-wb6-${route}-01-pw`, 800)
    const nLines = await s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 1).length, lineSel)
    const lineId = await s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 1 && !/gone/.test(e.className)); if (!e) return null; e.setAttribute('data-rcline', '1'); return e.dataset.testid }, lineSel)
    if (!lineId) { row(`${d}-WB6 ${route}`, 'NOT WALKED', { reason: 'no leave line in the window', nLines, before }); continue }
    await press(s, '[data-rcline="1"]', `${d}-wb6-${route}-02-line`, 1300)
    const a1 = await L.snap(s)
    await shot(s, `${d}-wb6-${route}-03-grid-landed`)
    await L.goTo(s, 'help'); await sleep(600); const leak = await L.leakOver(s)
    await L.goTo(s, 'leavewar'); await sleep(1500)
    const a2 = await L.snap(s); await shot(s, `${d}-wb6-${route}-04-back`)
    await s.page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('#page-leavewar')?.scrollTo?.(0, 0) }); await sleep(400)
    await press(s, TT('lw-tab-balances'), `${d}-wb6-${route}-05-balances-pressed`, 900); const a3 = await L.snap(s)
    row(`${d}-WB6 ${route} line ${lineId}`, 'RECORD', { before, afterLineTap: a1, helpLeak: leak, backAfterTrip: a2, balancesPressed: a3, expect: 'Grid after the tap and after the trip; Balances pressed: RECORD (question d)' })
    L.check(`${d}-WB6 ${route} tap lands on the Grid`, a1.tab === 'lw-tab-grid' && a1.gridShown && !a1.balOnTop, a1)
    L.check(`${d}-WB6 ${route} away-and-back returns the Grid`, a2.tab === 'lw-tab-grid' && a2.gridShown, a2)
  }
}
await A.finish()
