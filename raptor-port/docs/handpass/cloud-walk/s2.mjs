// Step 2: the 2nd wave's landing across his B, its take-off cleared, its lines cancelled and restored
import { open, board, type, BR, MAIN } from './lib.mjs'
import { log, pic, read, where, place, addWave, boxes, check, done, cx } from './kit.mjs'
const which = process.argv[2] || 'branch'
log(`# step 2 (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
const box = (f, k) => `#sbBoard [data-bfld="ff:${f}.${k}"]`
const G = '#schedBoard .availpuck .ap-grp >> nth=1'
let st
const exp = async (want, what, name) => { st = await read(p); check(where(st, 'Vandal') === want && !st.bad.length, `${what}: Vandal in ${want}`, where(st, 'Vandal') + (st.bad.length ? ' COUNTS ' + st.bad.join() : ', counts agree')); if (name) await pic(s, `2-${which}-${name}`, G) }
await board(s, 3)
await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', 'Vandal')
await type(s, box('3.2.0', 'br'), '18:45'); await exp('1,2', 'B 18:45, 2nd down 18:10', 'start')
const first = JSON.stringify(st)
await type(s, box('3.1.1', 'ld'), '18:30'); await exp('1', 'one line of the 2nd lands 18:30 (kit off 19:00)', 'landing-later')
await type(s, box('3.1.1', 'ld'), '18:10'); await exp('1,2', 'typed back to 18:10', 'landing-back')
check(JSON.stringify(st) === first, 'the whole strip is back as it was', 'compared')
await type(s, box('3.1.1', 'ld'), '1830'); await exp('1', 'landing typed without its colon, 1830')
await type(s, box('3.1.1', 'ld'), ''); await exp('1,2', 'its landing cleared: assumed 17:45, the other line lands 18:10', 'landing-cleared')
await type(s, box('3.1.1', 'ld'), '18:10')
await type(s, box('3.1.1', 'to'), ''); await exp('1,2', 'one line\'s take-off cleared, the other still down 18:10', 'to-one-cleared')
await type(s, box('3.1.1', 'ld'), '18:30'); await exp('1,2', 'that line with no take-off lands 18:30 (it does not fly yet)')
await type(s, box('3.1.1', 'to'), '16:45'); await exp('1', 'its take-off typed again, landing 18:30', 'to-again')
await type(s, box('3.1.0', 'to'), ''); await type(s, box('3.1.1', 'to'), '')
st = await read(p); log('  note: both take-offs cleared (known, not judged): ' + st.waves.map(w => w.h).join(' | ') + ' Vandal in ' + where(st, 'Vandal')); await pic(s, `2-${which}-to-both-cleared`, G)
await type(s, box('3.1.0', 'to'), '16:45'); await type(s, box('3.1.1', 'to'), '16:45'); await exp('1', 'both typed again, one lands 18:30')
// the later line cancelled aircraft by aircraft, down to one line left
await cx(s, '3.1.1.0', true); await exp('1', 'one jet of the later line cancelled, its other still flies', 'cx-one')
await cx(s, '3.1.1.1', true); await exp('1,2', 'both jets of the later line cancelled, the 1st line lands 18:10', 'cx-line')
await cx(s, '3.1.0.0', true); await exp('1,2', 'all but one cancelled', 'cx-all-but-one')
await cx(s, '3.1.0.0', false); await cx(s, '3.1.1.0', false); await exp('1', 'restored: the later line lands 18:30 again', 'cx-restored')
await cx(s, '3.1.1.1', false); await exp('1', 'all restored')
await type(s, box('3.1.1', 'ld'), '18:10'); await exp('1,2', 'landing back to 18:10')
check(JSON.stringify(st) === first, 'the whole strip is back as it was', 'compared')
log('  ' + JSON.stringify((await boxes(p)).lines))
done('step 2 ' + which)
await s.b.close()
