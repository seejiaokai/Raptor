// wc-wc2 v1 (walker C, chat 357, 11 Dec 26) — WC2: an Undo / Redo pressed on another page, of a change on the grid (F2, D672)
//   node scripts/handpass/r356/wc-wc2.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc2 v1')
const DAY = '2026-09-15'
const st = async (s, cell) => ({ ...(await L.snap(s)), undo: await A.undoTitle(s), redo: await A.redoTitle(s),
  cell: await s.page.evaluate(cell => { const e = document.querySelector(cell); if (!e) return null; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(2, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2))); return { text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), inView: r.width > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, onTop: !!h && (h === e || e.contains(h) || h.closest('#page-leavewar') !== null), ring: getComputedStyle(e).boxShadow + '|' + getComputedStyle(e).outline + '|' + e.className.toString().slice(0, 80) } }, cell) })
async function toGrid(s) { await L.goTo(s, 'leavewar'); await sleep(1300); if (await shown(s, TT('bal-view-bal')) || await shown(s, TT('bal-view-taken'))) await press(s, TT('lw-tab-grid'), null, 900) }
async function place(s, cell, tag) {
  await toGrid(s)
  await press(s, TT('month-SEP'), null, 1200)
  if (!(await shown(s, cell))) { say('  cell not drawn'); return false }
  await press(s, cell, `${tag}-bid-open`, 900)
  await press(s, TT('bid-LL'), `${tag}-bid-LL`, 900)
  if (await shown(s, TT('bid-cancel'))) { say('  bid window still open: Escape'); await s.page.keyboard.press('Escape'); await sleep(500) }
  return true
}
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wc2-${d}`, 'wc-wc2 v1')
  const s = await L.newRun(size); await A.signIn(s, 'ad')
  await L.goTo(s, 'leavewar'); await sleep(1300)
  const pid = await L.gridPid(s, 'Saber'); const cell = TT(`cell-${pid}-${DAY}`)
  const ok = await place(s, cell, `${d}-wc2-a`)
  if (!ok) { row(`${d}-WC2`, 'NOT WALKED', { reason: 'cell not drawn' }); continue }
  const placed = await st(s, cell); await shot(s, `${d}-wc2-a-placed`)
  L.check(`${d}-WC2 set-up: the bid landed (cell shows a leave, Undo lit)`, !!placed.cell && /LL/.test(placed.cell.text) && placed.undo?.disabled === false, placed)
  // Balances (words typed), then Inputs
  if (process.env.WC2_TOP) { await s.page.evaluate(() => scrollTo(0, 0)); await sleep(500); say('  scrolled the window to the top before the Balances press (premise fix)') }
  const tabBox = await A.boxOf(s, TT('lw-tab-balances')); say('  scrollY before Balances press', await s.page.evaluate(() => scrollY), 'tab box', JSON.stringify(tabBox))
  await press(s, TT('lw-tab-balances'), `${d}-wc2-b-balances`, 900); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const b0 = await st(s, cell)
  await L.goTo(s, 'inputs'); await sleep(900)
  // Undo from Inputs
  await A.undo(s, `${d}-wc2-c-undo-from-inputs`); await sleep(1200)
  const u1 = await st(s, cell); await shot(s, `${d}-wc2-c-after-undo`)
  L.check(`${d}-WC2 Undo from Inputs: Leave War forward on the Grid, Balances not lit, the day undone in view`, u1.page === 'leavewar' && u1.tab === 'lw-tab-grid' && u1.gridShown === true && u1.balOnTop === false && u1.cell && u1.cell.inView && !/LL/.test(u1.cell.text), { balBefore: b0, afterUndo: u1 })
  L.row(`${d}-WC2 the ring on the undone day (RECORD, look at the picture)`, 'RECORD', { cell: u1.cell }, [`${d}-wc2-c-after-undo`])
  // Redo the same: Balances -> Inputs -> Redo
  await press(s, TT('lw-tab-balances'), null, 900); await L.goTo(s, 'inputs'); await sleep(900)
  await A.redo(s, `${d}-wc2-d-redo-from-inputs`); await sleep(1200)
  const r1 = await st(s, cell); await shot(s, `${d}-wc2-d-after-redo`)
  L.check(`${d}-WC2 Redo from Inputs: Leave War on the Grid, Balances not lit, the leave back in view`, r1.page === 'leavewar' && r1.tab === 'lw-tab-grid' && r1.gridShown === true && r1.balOnTop === false && r1.cell && r1.cell.inView && /LL/.test(r1.cell.text), r1)
  // Undo pressed ON the Leave War while Balances shows
  await press(s, TT('lw-tab-balances'), null, 900); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const e0 = await st(s, cell); await shot(s, `${d}-wc2-e-bal-before-undo`)
  await A.undo(s, `${d}-wc2-e-undo-on-lw`); await sleep(1000)
  const e1 = await st(s, cell); await shot(s, `${d}-wc2-e-bal-after-undo`)
  L.check(`${d}-WC2 Undo ON the Leave War with Balances showing: Balances stays, words stay, nothing moves (and the undo happened)`, e1.tab === 'lw-tab-balances' && e1.balOnTop === true && e1.box === 'Reaper' && e0.undo?.disabled === false && (e1.redo?.disabled === false), { before: e0, after: e1 })
  await A.redo(s, `${d}-wc2-f-redo-on-lw`); await sleep(1000)
  const f1 = await st(s, cell); await shot(s, `${d}-wc2-f-bal-after-redo`)
  L.check(`${d}-WC2 Redo ON the Leave War with Balances showing: Balances stays`, f1.tab === 'lw-tab-balances' && f1.balOnTop === true && f1.box === 'Reaper', f1)
}
await A.finish()
