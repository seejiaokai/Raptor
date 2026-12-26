// Step 4: who is named under the AVALON's own group, by when each man is clear, and the count beside it
import { open, board, type, BR, MAIN } from './lib.mjs'
import { log, pic, read, place, addWave, crew, check, done, cx } from './kit.mjs'
const which = process.argv[2] || 'branch'
log(`# step 4 (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
const box = (f, k) => `#sbBoard [data-bfld="ff:${f}.${k}"]`, G = '#schedBoard .availpuck .ap-grp >> nth=2'
await board(s, 3)
const VL = await crew(p, '3.1.0.'), RU = (await crew(p, '3.1.1.')).filter(x => !['Ranger', 'Zenith'].includes(x))   // Ranger: an appointment to 18:30; Zenith: SANS, never in this panel
const DESK = await crew(p, 'd:3.1')   // a desk 14:00 to 19:00
log(`  VL ${VL} (lands 18:10) | RU ${RU} (17:20) | Ranger (appointment to 18:30) | desk to 19:00 ${DESK}`)
await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', 'Vandal'); await place(s, '3.2.0.1.p', 'Cobra')
await type(s, box('3.1.1', 'ld'), '17:20')
const go = async (b, inn, out, name) => {
  await type(s, box('3.2.0', 'br'), b)
  const st = await read(p), w = st.waves[2], miss = inn.filter(x => !w.names.includes(x)), extra = out.filter(x => w.names.includes(x))
  check(!miss.length && !extra.length && !st.bad.length, `B ${b || 'cleared'}: ${inn.join(' ')} named, ${out.join(' ') || 'nobody'} not; count = names`, `missing [${miss}] extra [${extra}] ${w.h} = ${w.names.length} names`)
  await pic(s, `4-${which}-${name}`, G)
}
const MEN = ['Vandal', 'Cobra']
await go('17:49', [], [...VL, ...RU, 'Ranger', ...DESK, ...MEN], 'b1749')
await go('17:50', RU, [...VL, 'Ranger', ...DESK, ...MEN], 'b1750')
await go('18:30', [...RU, 'Ranger'], [...VL, ...DESK, ...MEN], 'b1830')
await go('18:40', [...RU, 'Ranger', ...VL], [...DESK, ...MEN], 'b1840')
await go('19:00', [...RU, 'Ranger', ...VL, ...DESK], MEN, 'b1900')
await go('18:00', RU, [...VL, 'Ranger', ...DESK, ...MEN], 'b1800')
// a landing moved across the B, and a line cancelled: both men and the count follow
await type(s, box('3.1.0', 'ld'), '17:20'); await go('18:00', [...RU, ...VL], ['Ranger', ...DESK, ...MEN], 'vl-lands-earlier')
await type(s, box('3.1.1', 'ld'), '18:10'); await go('18:00', VL, [...RU, 'Ranger', ...DESK, ...MEN], 'ru-lands-later')
for (const a of [0, 1]) await cx(s, `3.1.1.${a}`, true)
await go('18:00', [...VL, ...RU], ['Ranger', ...DESK, ...MEN], 'ru-cancelled')
// the other MAIN man's row cancelled: he is held by nothing, so he may be named
await cx(s, '3.2.0.1', true); await go('18:00', [...VL, 'Cobra'], ['Vandal'], 'cobra-row-cx')
await go('', [...VL, ...RU, ...DESK, 'Ranger', 'Vandal', 'Cobra'], [], 'cleared')
done('step 4 ' + which)
await s.b.close()
