// rb-wb5 v1 — WB5: Settings, Rearrange, Calendar over Balances (Saber)
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rb-wb5 v1')
const st = async s => ({ tab: await L.tabSel(s), page: await s.page.evaluate(() => window.CURPAGE), balOnTop: await L.onTop(s, TT('balances-page')), gridShown: await L.gridShown(s), settings: await shown(s, TT('settings-rearrange')), box: (await L.bal(s)).box, viewTaken: (await L.bal(s)).viewTaken, rearrange: await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Done/.test(e.textContent) && e.getBoundingClientRect().width > 1); return !!b }) })
const settingsOpen = (s, n) => press(s, TT('settings-open'), n, 700)
const settingsShut = async (s, n) => { await s.page.keyboard.press('Escape'); await sleep(500); if (await shown(s, TT('settings-rearrange'))) await press(s, TT('settings-open'), n, 600) }
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb5-${d}`, 'rb-wb5 v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-wb5-00`)
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500)
  await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  // a: gear open and shut
  await settingsOpen(s, `${d}-wb5-01-gear`); const a0 = await st(s)
  await settingsShut(s, null); const a1 = await st(s); await shot(s, `${d}-wb5-02-gear-shut`)
  row(`${d}-WB5a gear open and shut`, 'RECORD', { open: a0, shut: a1 })
  // b: gear left open, leave
  await settingsOpen(s, null)
  await L.goTo(s, 'help'); await sleep(600)
  const b0 = await st(s); await shot(s, `${d}-wb5-03-gear-open-try-leave`)
  if (b0.page !== 'help') { say('  could not leave with the gear open'); await settingsShut(s, null); await L.goTo(s, 'help'); await sleep(500) }
  await L.goTo(s, 'leavewar'); await sleep(1400)
  const b1 = await st(s); await shot(s, `${d}-wb5-04-gear-back`)
  if (b1.settings) await settingsShut(s, null)
  row(`${d}-WB5b gear left open while leaving`, 'RECORD', { afterLeaveAttempt: b0, onReturn: b1 })
  // c: Rearrange the grid
  await settingsOpen(s, null); await press(s, TT('settings-rearrange'), `${d}-wb5-05-rearrange`, 1200)
  const c0 = await st(s)
  const done = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Done/.test(e.textContent) && e.getBoundingClientRect().width > 1); if (b) { b.setAttribute('data-rbdone', '1'); return b.textContent.trim() } return null })
  if (done) await press(s, '[data-rbdone="1"]', `${d}-wb5-06-done`, 900)
  const c1 = await st(s)
  await press(s, TT('lw-tab-balances'), `${d}-wb5-07-balances-after`, 900); const c2 = await st(s)
  await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1300); const c3 = await st(s)
  row(`${d}-WB5c Rearrange`, 'RECORD', { afterRearrange: c0, doneLabel: done, afterDone: c1, balancesPressed: c2, awayAndBack: c3 })
  // d: Calendar…
  await settingsOpen(s, null); await press(s, TT('settings-days'), `${d}-wb5-08-calendar`, 900)
  const e0 = await st(s)
  await s.page.keyboard.press('Escape'); await sleep(500); const e1 = await st(s)
  await shot(s, `${d}-wb5-09-calendar-shut`)
  if (e1.settings) await settingsShut(s, null)
  const e2 = await st(s)
  row(`${d}-WB5d Calendar… open and shut`, 'RECORD', { open: e0, afterEscape: e1, finally: e2 })
  // e: from Grid and Approvals, Settings open and shut
  for (const tab of ['lw-tab-grid', 'lw-tab-approvals']) {
    await press(s, TT(tab), null, 900); await settingsOpen(s, `${d}-wb5-10-${tab}-gear`); const g0 = await shown(s, TT('settings-rearrange')); await settingsShut(s, null)
    row(`${d}-WB5e ${tab} gear`, 'RECORD', { opened: g0, shut: !(await shown(s, TT('settings-rearrange'))), tab: await L.tabSel(s) })
  }
  await press(s, TT('lw-tab-balances'), null, 900)
  say('  FULL', JSON.stringify({ a0, a1, b0, b1, c0, c1, c2, c3, e0, e1, e2 }))
}
await A.finish()
