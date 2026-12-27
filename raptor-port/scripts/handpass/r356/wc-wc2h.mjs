// wc-wc2h v1 (walker C, chat 357, 11 Dec 26) — WC2's holiday variant: a holiday added from the gear's Calendar… (September), then Undo / Redo pressed on another page (F2, D672)
//   node scripts/handpass/r356/wc-wc2h.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c/wc2h
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc2h v1')
const DAY = '2026-09-15'
const st = async (s, cell) => ({ ...(await L.snap(s)), undo: await A.undoTitle(s), redo: await A.redoTitle(s),
  cell: await s.page.evaluate(cell => { const e = document.querySelector(cell); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), cls: e.className.toString().slice(0, 80), inView: r.width > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth } }, cell) })
async function toGrid(s) { await L.goTo(s, 'leavewar'); await sleep(1300); if (await shown(s, TT('bal-view-bal')) || await shown(s, TT('bal-view-taken'))) await press(s, TT('lw-tab-grid'), null, 900) }
async function place(s, cell, tag) {
  await toGrid(s)
  await press(s, TT('month-SEP'), null, 1200)
  await press(s, TT('settings-open'), null, 800)
  await press(s, TT('settings-days'), null, 900)
  await press(s, TT('days-tab-holidays'), null, 700)
  await press(s, TT('hol-add'), tag + '-hol-add', 700)
  await A.typeIn(s, TT('hol-name'), 'Walk day')
  for (let i = 0; i < 3; i++) await press(s, TT('holcal-prev'), null, 350)
  await press(s, TT('holcal-day-2026-09-15'), tag + '-hol-day', 600)
  await press(s, TT('hol-save'), tag + '-hol-saved', 900)
  await s.page.keyboard.press('Escape'); await sleep(600)
  if (await shown(s, TT('days-tabs'))) { await s.page.keyboard.press('Escape'); await sleep(600) }
  if (await shown(s, TT('days-tabs'))) say('  Calendar window still open')
  return await shown(s, cell)
}
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wc2h-${d}`, 'wc-wc2h v1')
  const s = await L.newRun(size); await A.signIn(s, 'ad')
  await L.goTo(s, 'leavewar'); await sleep(1300)
  const cell = TT('head-' + DAY)
  const ok = await place(s, cell, `${d}-wc2h-a`)
  const placed = await st(s, cell); await shot(s, `${d}-wc2h-a-placed`)
  L.check(`${d}-WC2h set-up: the holiday was added (Undo lit, the 15 Sep heading drawn)`, ok && placed.undo?.disabled === false, placed)
  if (!(ok && placed.undo?.disabled === false)) continue
  await s.page.evaluate(() => scrollTo(0, 0)); await sleep(500)
  await press(s, TT('lw-tab-balances'), `${d}-wc2h-b-balances`, 900); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const b0 = await st(s, cell)
  await L.goTo(s, 'inputs'); await sleep(900)
  await A.undo(s, `${d}-wc2h-c-undo-from-inputs`); await sleep(1200)
  const u1 = await st(s, cell); await shot(s, `${d}-wc2h-c-after-undo`)
  L.check(`${d}-WC2h Undo from Inputs: Leave War forward on the Grid, Balances not lit, the day in view`, u1.page === 'leavewar' && u1.tab === 'lw-tab-grid' && u1.gridShown === true && u1.balOnTop === false && u1.cell && u1.cell.inView, { balBefore: b0, afterUndo: u1 })
  await press(s, TT('lw-tab-balances'), null, 900); await L.goTo(s, 'inputs'); await sleep(900)
  await A.redo(s, `${d}-wc2h-d-redo-from-inputs`); await sleep(1200)
  const r1 = await st(s, cell); await shot(s, `${d}-wc2h-d-after-redo`)
  L.check(`${d}-WC2h Redo from Inputs: Leave War on the Grid, Balances not lit, the day in view`, r1.page === 'leavewar' && r1.tab === 'lw-tab-grid' && r1.gridShown === true && r1.balOnTop === false && r1.cell && r1.cell.inView, r1)
  await press(s, TT('lw-tab-balances'), null, 900); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const e0 = await st(s, cell)
  await A.undo(s, `${d}-wc2h-e-undo-on-lw`); await sleep(1000)
  const e1 = await st(s, cell); await shot(s, `${d}-wc2h-e-bal-after-undo`)
  L.check(`${d}-WC2h Undo ON the Leave War with Balances showing: Balances stays, words stay`, e1.tab === 'lw-tab-balances' && e1.balOnTop === true && e1.box === 'Reaper' && e1.redo?.disabled === false, { before: e0, after: e1 })
}
await A.finish()
