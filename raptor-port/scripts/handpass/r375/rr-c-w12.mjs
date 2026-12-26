// rr-c-w12 v1 (walker C) — W12: each kind of war step on the grid's last man, undone on Inputs, redone on the war
// node scripts/handpass/r375/rr-c-w12.mjs --out <folder> --dist <build> [--phone]
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shown, TT } = C
console.log('rr-c-w12 v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`w12-${d}`, 'rr-c-w12 v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
const { pid, ids } = await C.openWar(s)
say('  rows', ids.length, 'last', pid)
const undone = (S0, S1, S2) => C.same(S2, S0) && !C.same(S1, S0)
const redone = (S0, S1, S3) => C.same(S3, S1)
const place = async (iso, code = 'LL') => { await C.openCell(s, pid, iso); await press(s, TT('bid-' + code), null, 1000); await C.closeWin(s) }

await C.runIt('K1', async () => {
  const iso = '2026-02-09'
  await C.kindRun(s, d, `${d}-K1`, 'W12 placing a bid (Auto-approve off → pending)', { pid, isoCell: iso, expectUndo: undone, expectRedo: redone,
    step: async () => { await C.openCell(s, pid, iso); await C.setAuto(s, false); await press(s, TT('bid-LL'), `${d}-K1-s`, 1000) } })
})
await C.runIt('K2', async () => {
  const iso = '2026-02-16'
  await C.openCell(s, pid, iso); await C.setAuto(s, false); await press(s, TT('bid-LL'), null, 1000); await C.closeWin(s)
  await C.kindRun(s, d, `${d}-K2`, 'W12 approving a pending bid', { pid, isoCell: iso, expectUndo: undone, expectRedo: redone,
    step: async () => { await C.openCell(s, pid, iso); await press(s, TT('decide-approve'), `${d}-K2-s`, 900) } })
})
await C.runIt('K3', async () => {
  const iso = '2026-02-23'
  await C.openCell(s, pid, iso); await C.setAuto(s, false); await press(s, TT('bid-LL'), null, 1000); await C.closeWin(s)
  await C.kindRun(s, d, `${d}-K3`, 'W12 refusing a pending bid', { pid, isoCell: iso, expectUndo: undone, expectRedo: redone,
    step: async () => { await C.openCell(s, pid, iso); await press(s, TT('decide-refuse'), `${d}-K3-s`, 900) } })
})
await C.runIt('K4', async () => {
  const iso = '2026-03-02', iso2 = '2026-03-16'
  await C.openCell(s, pid, iso); await C.setAuto(s, true); await press(s, TT('bid-LL'), null, 1000); await C.closeWin(s)
  await C.kindRun(s, d, `${d}-K4`, 'W12 moving a leave two weeks on (⇄ Move, then a tap on the new day)', { pid, isoCell: iso, isoCell2: iso2,
    expectUndo: undone, expectRedo: redone,
    step: async () => { await C.openCell(s, pid, iso); await press(s, TT('decide-shift'), `${d}-K4-m`, 900); await C.month(s, iso2); await press(s, TT(`cell-${pid}-${iso2}`), `${d}-K4-land`, 1500) } })
})
await C.runIt('K5', async () => {
  const iso = '2026-03-23'
  await C.openCell(s, pid, iso); await C.setAuto(s, true); await press(s, TT('bid-LL'), null, 1000); await C.closeWin(s)
  await C.kindRun(s, d, `${d}-K5`, 'W12 deleting a leave (Delete, then the sure press)', { pid, isoCell: iso, expectUndo: undone, expectRedo: (S0, S1, S3) => C.same(S3, S1),
    step: async () => { await C.openCell(s, pid, iso); await press(s, TT('bid-clear'), `${d}-K5-d1`, 600); await press(s, TT('bid-clear'), `${d}-K5-d2`, 1000) } })
})
await C.runIt('K6', async () => {
  const iso = '2026-04-06'
  await C.kindRun(s, d, `${d}-K6`, 'W12 an OIL award given by Grant OIL (FO)', { pid, isoCell: iso, expectUndo: undone, expectRedo: redone,
    step: async () => {
      await C.openCell(s, pid, iso); await press(s, TT('bid-oil'), `${d}-K6-g`, 900)
      await s.page.locator('input[placeholder^="why"]').filter({ visible: true }).first().fill('walk reason').catch(e => say('  reason box', String(e).slice(0, 80)))
      await C.pressText(s, /^Give FO$/, `${d}-K6-give`, 1200)
    } })
})
await C.finish()
