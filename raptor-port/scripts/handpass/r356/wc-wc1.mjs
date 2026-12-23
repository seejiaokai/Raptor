// wc-wc1 v1 (walker C, chat 357, 11 Dec 26) — WC1: the empty space under other pages after leaving the Leave War (F1)
//   node scripts/handpass/r356/wc-wc1.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc1 v1')
const PAGES = ['editsched', 'viewsched', 'inputs', 'quals', 'help', 'admin', 'tracker']
const read = s => s.page.evaluate(() => ({ page: window.CURPAGE, cls: document.body.classList.contains('lw-bal-on'), pad: getComputedStyle(document.body).paddingBottom, extra: document.documentElement.scrollHeight - innerHeight, sy: Math.round(scrollY), sh: document.documentElement.scrollHeight }))
const bottom = async s => { await s.page.evaluate(() => scrollTo(0, 1e7)); await sleep(700) }
const toGrid = async s => { await L.goTo(s, 'leavewar'); await sleep(1300); if (await shown(s, TT('bal-view-bal')) || await shown(s, TT('bal-view-taken'))) { await press(s, TT('lw-tab-grid'), null, 900) } }
const toBalSearch = async s => { await L.goTo(s, 'leavewar'); await sleep(1300); if (!(await shown(s, TT('bal-view-bal')))) await press(s, TT('lw-tab-balances'), null, 900); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500) }
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wc1-${d}`, 'wc-wc1 v1')
  const s = await L.newRun(size); await A.signIn(s, 'ad')
  for (const pg of PAGES) {
    // from the Grid
    await toGrid(s); const g0 = await read(s)
    await L.goTo(s, pg); await sleep(1100); await bottom(s); const fg = await read(s); await shot(s, `${d}-wc1-${pg}-from-grid-foot`)
    // from Balances searched
    await toBalSearch(s); const b0 = await read(s)
    await L.goTo(s, pg); await sleep(1100); await bottom(s); const fb = await read(s); await shot(s, `${d}-wc1-${pg}-from-bal-foot`)
    L.check(`${d}-WC1 ${pg}: no lw-bal-on; same bottom pad and scrollable extent as from the Grid`, !fb.cls && !fg.cls && fb.pad === fg.pad && fb.extra === fg.extra && fb.sh === fg.sh, { lwGrid: g0, balBefore: b0, fromGrid: fg, fromBal: fb })
    // back to the Leave War
    await L.goTo(s, 'leavewar'); await sleep(1400); const r = await read(s); const bb = await L.bal(s); await shot(s, `${d}-wc1-${pg}-back-on-bal`)
    L.check(`${d}-WC1 ${pg}: back on Balances, words kept, lw-bal-on ON, extra scroll same as before trip`, r.cls && bb.box === 'Reaper' && r.extra === b0.extra, { before: b0, after: r, box: bb.box })
  }
  // once more: Balances -> Grid tab -> another page
  await toBalSearch(s); await press(s, TT('lw-tab-grid'), null, 900); await L.goTo(s, 'help'); await sleep(900); await bottom(s); const z = await read(s); await shot(s, `${d}-wc1-bal-then-grid-then-help`)
  L.check(`${d}-WC1 Balances -> Grid tab -> help: no lw-bal-on`, !z.cls, z)
}
await A.finish()
