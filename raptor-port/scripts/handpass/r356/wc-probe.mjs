// wc-probe v1 (walker C, chat 357) — proves the controls WC2/WC3 need: a bid on an empty far day, Undo/Redo buttons, the gear's Calendar…
//   node scripts/handpass/r356/wc-probe.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c/probe
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown } = L
console.log('wc-probe v1')
const tids = (s, root) => s.page.evaluate(root => [...document.querySelectorAll(root + ' [data-testid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).slice(0, 80), root)
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`probe-${d}`, 'wc-probe v1')
  const s = await L.newRun(size); await A.signIn(s, 'ad')
  await L.goTo(s, 'leavewar'); await sleep(1400)
  if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
  const pid = await L.gridPid(s, 'Saber'); say('  Saber pid', pid)
  const bt = await tids(s, '[data-testid="lw-tabs"], #page-leavewar').catch(() => [])
  say('  page testids', JSON.stringify(bt.slice(0, 60)))
  await press(s, TT('month-SEP'), `${d}-probe-01-sep`, 1200)
  const cell = TT(`cell-${pid}-2026-09-15`)
  say('  cell shown', await shown(s, cell))
  await press(s, cell, `${d}-probe-02-cell`, 900)
  say('  bid picker testids', JSON.stringify(await tids(s, '[data-testid="bid-picker"]')))
  say('  undo', JSON.stringify(await A.undoTitle(s)))
}
await A.finish()
