/* X2 (F-D2 = A-D2): a removed line put back between the two lines it stood between — by retyping, by "Load onto working
   copy" of the Original — beside Add row at the foot: does the dot stay? RECORD both sides (the host's reading).
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x2.mjs */
import { L, fresh, make, pubAL, COMMON, L1, L2, L3, L4, dotsTxt, dots, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X2-${SZ}`
const { b, p } = await fresh(SZ)
const show = async (di, gi, tag, root = '#eWeek') => {
  const o = await L.openAir(p, root, di, gi); const k = await seqKey(p); const ds = await dots(p)
  L.log(`${N} ${tag} [${o}] ${k}\n${await dotsTxt(p)}`); await L.airPic(p, `${N}-${tag}`); await L.closeAir(p); return { k, n: ds ? ds.length : -1 }
}
/* A — Fable's retype: Monday WAVE 2 */
{
  const di = 0, gi = 1
  await make(p, di, gi, COMMON)
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  const s0 = await show(di, gi, 'A0-AL1-out')
  await L.openAir(p, '#eWeek', di, gi)
  await L.typeLine(p, 1, L2); L.log(`${N} A1 after L3 box→L2: ${await seqKey(p)}`); await L.airPic(p, `${N}-A1-tanker-box-to-helo`)
  await L.typeLine(p, 2, L3); L.log(`${N} A2 after L4 box→L3: ${await seqKey(p)}`); await L.airPic(p, `${N}-A2-trainer-box-to-tanker`)
  await L.addRow(p); await L.typeLine(p, 3, L4); L.log(`${N} A3 Add row + L4: ${await seqKey(p)}`); await L.airPic(p, `${N}-A3-addrow-trainer`)
  await L.closeAir(p)
  const s1 = await show(di, gi, 'A4-retyped-waiting')
  L.log('AL2', JSON.stringify(await pubAL(p, di)))
  const s2 = await show(di, gi, 'A5-AL2-out-edit')
  L.log('look back AL1', await L.lookBack(p, di, 1))
  const s3 = await show(di, gi, 'A6-lookback-AL1'); await L.goLive(p, di)
  L.check(`X2 ${SZ} A retype`, 'RECORD', 'the reading\'s case: AL1\'s dot after the helo was typed back between L1 and L3',
    `AL1 out: ${s0.k} | retyped, waiting: ${s1.k} | AL2 out: ${s2.k} | look back AL1: ${s3.k}`)
}
/* A' — Fable's shortest: Original [L1, L2, L3]; AL1 ✕ L2; retype L3 → N, Add row → L3 (Tuesday WAVE 2) */
{
  const di = 1, gi = 1
  await make(p, di, gi, [L1, L2, L3])
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  const s0 = await show(di, gi, 'B0-AL1-out')
  await L.openAir(p, '#eWeek', di, gi); await L.typeLine(p, 1, 'N'); await L.addRow(p); await L.typeLine(p, 2, L3); await L.closeAir(p)
  const s1 = await show(di, gi, 'B1-N-then-L3-at-foot')
  L.check(`X2 ${SZ} B short`, 'RECORD', 'the reading\'s case: L3 retyped to N, L3 added at the foot', `AL1 out: ${s0.k} | after: ${s1.k}`)
}
/* C — Astra's: "Load onto working copy" of the Original after AL1 removed BRAVO (Wednesday WAVE 2) */
{
  const di = 2, gi = 1
  await make(p, di, gi, ['ALPHA', 'BRAVO', 'CHARLIE'])
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  const s0 = await show(di, gi, 'C0-AL1-out')
  L.log('look back Original', await L.lookBack(p, di, 0))
  const s1 = await show(di, gi, 'C1-lookback-original')
  let r = await L.press(p, `[data-restore="${di}"]`); L.log('Load onto working copy:', r)
  if (await p.locator(`[data-restore="${di}"].warn`).filter({ visible: true }).count()) { r = await L.press(p, `[data-restore="${di}"].warn`); L.log('confirm:', r) }
  await L.wait(p, 600); L.log('note after load:', await L.note(p)); await L.pic(p, `${N}-C2-after-load`)
  await L.weekDay(p, di)
  const s2 = await show(di, gi, 'C3-loaded-working')
  const tr = await L.traffic(p, di, gi)
  L.check(`X2 ${SZ} C load`, 'RECORD', 'the reading\'s case: Original loaded back — does AL1\'s dot stay?', `AL1 out: ${s0.k} | Original look: ${s1.k} | loaded: ${s2.k} | traffic ${JSON.stringify(tr)}`)
}
/* D — Astra's other side: BRAVO put back with Add row after AL1 (Thursday WAVE 2) */
{
  const di = 3, gi = 1
  await make(p, di, gi, ['ALPHA', 'BRAVO', 'CHARLIE'])
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  await L.openAir(p, '#eWeek', di, gi); await L.addRow(p); await L.typeLine(p, 2, 'BRAVO'); await L.closeAir(p)
  const s1 = await show(di, gi, 'D1-bravo-added-at-foot')
  L.check(`X2 ${SZ} D addrow`, /^ALPHA · ●1 · CHARLIE · BRAVO\[w2\]$/.test(s1.k), 'Add row adds at the foot; AL1\'s dot stays between ALPHA and CHARLIE (D3279 pt 2)', s1.k)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
