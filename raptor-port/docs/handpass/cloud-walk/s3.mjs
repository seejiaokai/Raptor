// Step 3: R and B in either order, cleared; Undo and Redo to the ends; FLIES alone; CX on his row, the line, the wave
import { open, board, type, BR, MAIN } from './lib.mjs'
import { log, pic, read, where, place, addWave, check, done, cx, press, vis } from './kit.mjs'
const which = process.argv[2] || 'branch'
log(`# step 3 (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
const box = k => `#sbBoard [data-bfld="ff:3.2.0.${k}"]`, G = '#schedBoard .availpuck .ap-grp >> nth=1'
let st; const seen = []
const exp = async (want, what, name) => { st = await read(p); check(where(st, 'Vandal') === want && !st.bad.length, `${what}: Vandal in ${want}`, where(st, 'Vandal') + (st.bad.length ? ' COUNTS ' + st.bad.join() : ', counts agree')); if (name) await pic(s, `3-${which}-${name}`, G) }
await board(s, 3)
const base = JSON.stringify(await read(p))
await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', 'Vandal'); await exp('1,2,3', 'nothing typed')
const placed = JSON.stringify(st)
const step = async (f, want, what, name) => { await f(); await exp(want, what, name); seen.push(JSON.stringify(st)) }
await step(() => type(s, box('br'), '18:45'), '1,2', 'B 18:45')
await step(() => type(s, box('rl'), '17:00'), '1', 'R 17:00 earlier than B 18:45', 'r-before-b')
await step(() => type(s, box('br'), '14:00'), 'none', 'B 14:00 earlier than R 17:00 (the 1st kits off 14:40)', 'b-before-r')
await step(() => type(s, box('br'), ''), '1', 'B cleared: R 17:00 alone', 'b-cleared')
await step(() => type(s, box('rl'), ''), '1,2,3', 'R cleared too: only standing by', 'both-cleared')
check(JSON.stringify(st) === placed, 'the strip reads as before anything was typed', 'compared')
await step(() => type(s, box('rl'), '14:50'), '1', 'R 14:50 alone')
// Undo to the start, Redo to the end, each stop compared with what stood there
const last = JSON.stringify(st), dis = id => p.evaluate(i => { const b = document.querySelector(i); return b.disabled || b.classList.contains('off') || b.getAttribute('aria-disabled') === 'true' }, id)
let bad = 0, u = 0
for (let i = seen.length - 2; i >= 0; i--) { await press(s, '#sbUndo'); u++; if (JSON.stringify(await read(p)) !== seen[i]) { bad++; log(`   undo ${u} differs`) } }
check(bad === 0, `Undo ${u} times, each strip as it stood`, bad + ' differ')
while (!(await dis('#sbUndo')) && u < 30) { await press(s, '#sbUndo'); u++ }
check(JSON.stringify(await read(p)) === base, 'Undo to the very start: the day as it opened', u + ' undos'); await pic(s, `3-${which}-undo-end`, '#schedBoard .availpuck .ap-grp')
let r = 0; while (!(await dis('#sbRedo')) && r < 30) { await press(s, '#sbRedo'); r++ }
check(r === u && JSON.stringify(await read(p)) === last, 'Redo to the end: the last strip again', `${r} redos, ${u} undos`); await pic(s, `3-${which}-redo-end`, G)
await type(s, box('rl'), ''); await exp('1,2,3', 'R cleared')
// FLIES with nothing typed: held from START 19:00
await press(s, '#sbBoard [data-safly="3.2.0.0"]'); await exp('1,2', 'FLIES ticked, nothing typed: held 19:00 to 07:00', 'flies')
await type(s, box('to'), '18:30'); await exp('1', 'ticked, START moved to 18:30, before the 2nd kits off 18:40', 'flies-start1830')
await type(s, box('to'), '19:00')
await press(s, '#sbBoard [data-safly="3.2.0.0"]'); await exp('1,2,3', 'the tick taken off')
// CX
await type(s, box('br'), '16:00'); await exp('1', 'B 16:00')
await cx(s, '3.2.0.0', true); await exp('1,2,3', 'CX on his row: held by nothing', 'cx-row')
await cx(s, '3.2.0.0', false); await exp('1', 'his row restored')
await cx(s, '3.2.0.1', true); await exp('1', 'CX on the other MAIN row: his own still flies')
for (const a of [0, 2, 3]) await cx(s, `3.2.0.${a}`, true)
await exp('1,2,3', 'every row of the wave cancelled: he is held by nothing (the cancelled wave keeps its line, as on main)', 'cx-wave')
log('  waves now: ' + st.waves.map(w => w.h).join(' | ') + ' all day ' + st.all.includes('Vandal'))
for (const a of [0, 1, 2, 3]) await cx(s, `3.2.0.${a}`, false)
await exp('1', 'the whole wave restored', 'cx-wave-restored')
await press(s, '#sbBoard [data-gdel="3.2"]'); await p.waitForTimeout(300); await pic(s, `3-${which}-wave-removed`, '#schedBoard .availpuck .ap-grp')
st = await read(p); check(JSON.stringify(st) === base, '✕ Wave: the day as it opened', st.waves.map(w => w.h).join(' | '))
done('step 3 ' + which)
await s.b.close()
