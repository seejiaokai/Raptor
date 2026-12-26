// Step 1: Thursday, desktop 1536, an AVALON 19:00 to 07:00 made by hand, Vandal in a MAIN front seat; B moved about
import { open, board, type, BR, MAIN } from './lib.mjs'
import { log, pic, read, where, place, addWave, boxes, check, done, reload } from './kit.mjs'
const which = process.argv[2] || 'branch'
log(`# step 1 (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p, T = which
await board(s, 3)
log('  ' + JSON.stringify(await boxes(p)))
await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', 'Vandal')
let st = await read(p)
log('  waves: ' + st.waves.map(w => w.h).join(' | '))
check(where(st, 'Vandal') === '1,2,3', 'nothing typed: only stands by, in every wave', where(st, 'Vandal'))
// waves (from the boxes above): 1st in 09:45, last landing 14:10, kit off 14:40; 2nd in 13:45, last landing 18:10, kit off 18:40
const go = async (b, want, name) => {
  await type(s, '#sbBoard [data-bfld="ff:3.2.0.br"]', b)
  st = await read(p); check(where(st, 'Vandal') === want && !st.bad.length, `B ${b}: Vandal in ${want}`, where(st, 'Vandal') + ' counts ' + (st.bad.join() || 'agree'))
  await pic(s, `1-${T}-${name}`, '#schedBoard .availpuck .ap-grp >> nth=1')
  await reload(s); const r = await read(p)
  check(JSON.stringify(r) === JSON.stringify(st), `B ${b}: the same after a reload`, where(r, 'Vandal'))
}
await go('18:45', '1,2', 'b1845-after-2nd')
await go('18:40', '1,2', 'b1840-at-kit-off')
await go('18:39', '1', 'b1839-a-minute-inside')
await go('16:00', '1', 'b1600-inside-2nd')
await go('14:40', '1', 'b1440-at-1st-kit-off')
await go('14:39', 'none', 'b1439-both-out')
await go('13:30', 'none', 'b1330-before-2nd-in')
// the 1st wave brought down early, so a B can stand before the 2nd wave's in-time and after the 1st is down
for (const f of ['3.0.0', '3.0.1']) await type(s, `#sbBoard [data-bfld="ff:${f}.ld"]`, '13:05')
log('  ' + JSON.stringify((await boxes(p)).lines))
await go('13:40', '1', 'b1340-1st-down-2nd-not-in')
await go('08:00', 'none', 'b0800-before-all')
done('step 1 ' + which)
await s.b.close()
