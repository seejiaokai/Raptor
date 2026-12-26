// rb-wb11b v1 — WB11 re-check of the two FAILs of rb-wb11 (script's world: Tab loop too short; "tap outside" aimed at a page cell). Tap outside = the top bar's empty space; compared with the same window opened from the Grid.
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rb-wb11b v1')
const vis = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).length, sel)
const focusId = s => s.page.evaluate(() => document.activeElement ? (document.activeElement.getAttribute('data-testid') || document.activeElement.id || document.activeElement.tagName) : null)
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb11b-${d}`, 'rb-wb11b v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-00`)
  const tapOut = async () => { const pt = s.phone ? [200, 30] : [600, 30]; if (s.phone) await s.page.touchscreen.tap(...pt); else await s.page.mouse.click(...pt); await sleep(600) }
  // Tab reaches the box (desktop)
  if (!s.phone) {
    await s.page.evaluate(() => document.activeElement?.blur()); let hit = -1
    for (let i = 0; i < 120 && hit < 0; i++) { await s.page.keyboard.press('Tab'); if ((await focusId(s)) === 'bal-search') hit = i + 1 }
    row(`${d}-WB11b Tab reaches the search box`, hit > 0 ? 'PASS' : 'FAIL', { tabsNeeded: hit, focus: await focusId(s) })
  }
  // person window from Balances: tap outside
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 400)
  await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const pid = await L.pidOf(s, 'Reaper')
  await press(s, TT(`bal-name-${pid}`), `${d}-01-pw-balances`, 800); const o1 = await shown(s, TT('person-window'))
  await tapOut(); const c1 = !(await shown(s, TT('person-window'))); await shot(s, `${d}-02-pw-after-tap-outside`)
  if (!c1) { await s.page.keyboard.press('Escape'); await sleep(400) }
  // Grades window: tap outside
  await press(s, TT('bal-grades'), `${d}-03-grades`, 800); const g0 = (await vis(s, '[role="dialog"]')) > 0
  await tapOut(); const g1 = (await vis(s, '[role="dialog"]')) === 0; await shot(s, `${d}-04-grades-after-tap-outside`)
  if (!g1) { await s.page.keyboard.press('Escape'); await sleep(400) }
  // the same person window from the Grid
  await press(s, TT('lw-tab-grid'), null, 1000)
  const gp = await L.gridPid(s, 'Reaper')
  const pn = await shown(s, TT(`person-${gp}`))
  if (pn) { await press(s, TT(`person-${gp}`), `${d}-05-pw-grid`, 900) }
  const o2 = await shown(s, TT('person-window')); await tapOut(); const c2 = o2 ? !(await shown(s, TT('person-window'))) : null; await shot(s, `${d}-06-grid-pw-after-tap-outside`)
  row(`${d}-WB11b tap outside on the top bar`, 'RECORD', { balancesPersonWindow: { opened: o1, closedByTap: c1 }, balancesGradesWindow: { opened: g0, closedByTap: g1 }, gridPersonWindow: { nameDrawn: pn, opened: o2, closedByTap: c2 } })
}
await A.finish()
