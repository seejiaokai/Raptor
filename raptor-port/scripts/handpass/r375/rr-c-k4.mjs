// rr-c-k4 v1 (walker C) — W12 move, re-run on its own (the phone's first run found its setup leave missing)
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, TT } = C
console.log('rr-c-k4 v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`k4-${d}`, 'rr-c-k4 v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
const { pid } = await C.openWar(s)
const iso = '2026-03-02', iso2 = '2026-03-16'
const opened = await C.openCell(s, pid, iso, `${d}-K4-open`)
say('  window opened', opened)
say('  auto', await C.setAuto(s, true))
await press(s, TT('bid-LL'), `${d}-K4-ll`, 1000)
say('  cell after LL', await C.cellState(s, pid, iso))
await C.closeWin(s, `${d}-K4-close`)
say('  cell after close', await C.cellState(s, pid, iso))
const undone = (S0, S1, S2) => C.same(S2, S0) && !C.same(S1, S0)
const redone = (S0, S1, S3) => C.same(S3, S1)
await C.kindRun(s, d, `${d}-K4`, 'W12 moving a leave two weeks on (⇄ Move, then a tap on the new day)', { pid, isoCell: iso, isoCell2: iso2, expectUndo: undone, expectRedo: redone,
  step: async () => { await C.openCell(s, pid, iso, `${d}-K4-reopen`); await press(s, TT('decide-shift'), `${d}-K4-m`, 900); await C.month(s, iso2); await press(s, TT(`cell-${pid}-${iso2}`), `${d}-K4-land`, 1000); await C.pressText(s, /^Confirm$/, `${d}-K4-confirm`, 1200) } })
await C.finish()
