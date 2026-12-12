// rr-c-w22 v1 (walker C) — W22: Ranger (a member) places a bid on his own row, scrolls away, goes to Inputs, presses Undo
// node scripts/handpass/r375/rr-c-w22.mjs --out <folder> --dist <build> [--phone]
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shown, TT, shot } = C
console.log('rr-c-w22 v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`w22-${d}`, 'rr-c-w22 v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
await C.openWar(s)
await C.runIt('W22', async () => {
  // the admin opens December for bidding (the real window), then Ranger signs in
  await press(s, TT('open-chip'), `${d}-W22-1-open`, 900)
  await press(s, TT('od-month-2026-12'), `${d}-W22-2-dec`, 900)
  await press(s, TT('open-dates-close'), null, 600)
  await C.as(s, 'us')
  await C.goTo(s, 'leavewar'); await sleep(1500)
  const pid = await C.gridPid(s, 'Ranger')
  say('  Ranger grid id', pid, 'chip', await s.page.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim()))
  const iso = '2026-12-15'
  const opened = await C.openCell(s, pid, iso, `${d}-W22-3-open`)
  say('  window opened', opened)
  await press(s, TT('bid-LL'), `${d}-W22-4-ll`, 1000)
  await C.closeWin(s)
  const S1 = await C.cellState(s, pid, iso); say('  cell', S1)
  if (!S1 || !/LL/.test(S1.t)) { C.row(`${d}-W22 Ranger's bid`, 'NOT WALKED', { cell: S1, why: 'the bid did not land' }, [`${d}-W22-4-ll.png`]); return }
  // away: to the foot of the page (his row is far above), then Inputs, Undo
  await s.page.evaluate(() => scrollTo(0, 1e6)); await sleep(700)
  const b = await C.rowPlace(s, pid, iso); await shot(s, `${d}-W22-5-foot`)
  C.row(`${d}-W22 precondition: his own row out of view (page at its foot)`, b.inView ? 'FAIL' : 'PASS', { rowTop: b.rowTop, rowBottom: b.rowBottom, band: [b.bandTop, b.bandBottom], scrollY: b.scrollY })
  await C.goTo(s, 'inputs'); await sleep(900)
  await C.undo(s, `${d}-W22-6-undo`, 250)
  const pl = await C.rowPlace(s, pid, iso); const ov = await C.overlays(s, pid); const pg = await C.curPage(s)
  const S2 = await C.cellState(s, pid, iso)
  const hits = ov.out.filter(o => o.overRow && o.n !== 'topbar' && pl.col && o.right > pl.col.left && o.left < pl.col.right && o.bottom > pl.col.top && o.top < pl.col.bottom)
  await sleep(1400); await shot(s, `${d}-W22-6-undo-late`)
  C.row(`${d}-W22 W22 Ranger's own bid, Undo on Inputs: the war forward, his own row in view, bid gone`, pg === 'leavewar' && pl.inView && !/LL/.test(S2?.t || '') ? 'PASS' : 'FAIL', { page: pg, rowTop: pl.rowTop, rowBottom: pl.rowBottom, band: [pl.bandTop, pl.bandBottom], scrollY: [b.scrollY, pl.scrollY], cell: S2 }, [`${d}-W22-6-undo.png`])
  C.row(`${d}-W22 W22 after that Undo nothing stands over his changed cell`, hits.length ? 'FAIL' : 'PASS', { rowBox: ov.row, covers: ov.out.filter(o => o.overRow).map(o => `${o.n} ${o.top}-${o.bottom} x ${o.left}-${o.right}`), cell: pl.col ? [pl.col.left, pl.col.right, pl.col.top, pl.col.bottom] : null }, [`${d}-W22-6-undo-0.png`])
  const mine = await s.page.evaluate(id => { const r = document.querySelector(`#page-leavewar [data-testid="row-${id}"]`); return r ? getComputedStyle(r).backgroundColor + ' | ' + (r.className || '') : null }, pid)
  C.row(`${d}-W22 W22 his row still wears its own-row mark (look at the picture)`, 'RECORD', { rowStyle: mine }, [`${d}-W22-6-undo-late.png`])
  const y0 = pl.scrollY
  await C.redo(s, `${d}-W22-7-redo`, 1400)
  const pr = await C.rowPlace(s, pid, iso); const S3 = await C.cellState(s, pid, iso)
  C.row(`${d}-W22 W22 Redo on the war: nothing moves, the bid back`, Math.abs(pr.scrollY - y0) < 2 && pr.inView && /LL/.test(S3?.t || '') ? 'PASS' : 'FAIL', { scrollY: [y0, pr.scrollY], inView: pr.inView, cell: S3 }, [`${d}-W22-7-redo.png`])
})
await C.finish()
