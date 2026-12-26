// Step 8: eight orders of my own. Usage: s8.mjs branch|main a|b|c|d|e|f|g|h
import { open, board, type, editsched, BR, MAIN } from './lib.mjs'
import { log, pic, read, place, addWave, boxes, press, vis, check, done, cx, B, W3 } from './kit.mjs'
const [, , which = 'branch', part = 'a'] = process.argv
log(`# step 8${part} (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
const box = (f, k, d = 3) => `#sbBoard [data-bfld="ff:${d}.${f}.${k}"]`
const heads = st => st.waves.map(w => w.h).join(' | ')
const at = (st, cs) => st.waves.map((w, i) => w.names.includes(cs) ? i + 1 : 0).filter(Boolean).join(',') || 'none'
// want null: only written down, for a comparison with the other build
const exp = async (what, wants, name, root = B) => {
  const st = await read(p, root), saw = Object.entries(wants).map(([c]) => `${c} ${at(st, c)}`).join('; ')
  const judged = Object.values(wants).every(w => w != null)
  if (judged) check(Object.entries(wants).every(([c, w]) => at(st, c) === w) && !st.bad.length, `${what}: ${Object.entries(wants).map(([c, w]) => c + ' in ' + w).join('; ')}`, saw + (st.bad.length ? ' COUNTS ' + st.bad : ', counts agree'))
  else log(`  SEEN ${what}: ${saw} | ${heads(st)}${st.bad.length ? ' COUNTS ' + st.bad : ''}`)
  if (name) await pic(s, `8${part}-${which}-${name}`, `${root} .availpuck .ap-grp`)
  return st
}
const warns = async re => p.evaluate(r => [...document.querySelectorAll('#schedBoard .wln')].map(e => e.innerText.replace(/\s+/g, ' ')).filter(t => new RegExp(r).test(t)), re)
const V = 'Vandal'
if (part !== 'g') { await board(s, 3); await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', V) }

if (part === 'a') {   // half-typed lines, and a B past its START
  await type(s, box('2.0', 'br'), '18:45'); await exp('B 18:45', { [V]: '1,2' })
  await type(s, box('2.0', 'ld'), ''); await exp('its END cleared', { [V]: null }, 'end-blank')
  await type(s, box('2.0', 'ld'), '07:00'); await type(s, box('2.0', 'to'), ''); await exp('its START cleared', { [V]: null }, 'start-blank')
  await type(s, box('2.0', 'to'), '19:00'); await exp('START typed again', { [V]: '1,2' })
  await type(s, box('2.0', 'br'), '20:00'); await exp('B 20:00, past the START of 19:00', { [V]: null }, 'b-past-start'); log('  warnings: ' + JSON.stringify(await warns('AV|AVALON')))
  await type(s, box('2.0', 'br'), '25:00'); await exp('B 25:00, no time', { [V]: null }, 'b-nonsense'); log('  the box reads ' + await vis(p, box('2.0', 'br')).inputValue())
  await type(s, box('2.0', 'br'), '1845'); await exp('B 1845', { [V]: '1,2' })
  await type(s, box('2.0', 'br'), '19:00'); await exp('B = START', { [V]: '1,2' })
} else if (part === 'b') {   // two waves in at the same minute; the waves dragged; Sort all
  await type(s, box('2.0', 'to'), '13:45'); await type(s, box('2.0', 'br'), '13:40')
  // groups in time order: 1st, then the 2nd and the AVALON both in at 13:45, in the day's own order
  await exp('AVALON 13:45 (B 13:40) beside the 2nd wave, in at 13:45', { [V]: null, Warden: null, Drifter: null }, 'same-minute')
  await type(s, box('2.0', 'ld'), '15:30'); await type(s, box('1.0', 'to'), '18:45'); await type(s, box('1.0', 'ld'), '19:30'); await type(s, box('1.1', 'to'), '18:45'); await type(s, box('1.1', 'ld'), '19:30')
  await exp('his line ends 15:30; the 2nd is in 13:45 still', { [V]: 'none' })
  await type(s, box('2.0', 'to'), '14:45'); await type(s, box('2.0', 'br'), '14:40'); await exp('AV B 14:40, clear of the 1st', { [V]: '1' })
  const before = JSON.stringify(await read(p))
  await p.setViewportSize({ width: 1536, height: 2600 }); await p.waitForTimeout(400)   // the whole day in view, so the drag needs no scrolling
  const h = vis(p, '#sbBoard [data-move="mv:w.3.2"] .wvgrip'), t = vis(p, '#sbBoard [data-move="mv:w.3.0"] .wvgrip'); await t.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.mouse.move(700, 300)
  const a = await h.boundingBox(), b = await t.boundingBox(); log(`  grips at ${Math.round(a.y)} and ${Math.round(b.y)}`)
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2, a.y - 30, { steps: 5 })
  for (let i = 0; i < 3; i++) { const n = await t.boundingBox(); await p.mouse.move(n.x + n.width / 2, n.y + 2, { steps: 12 }); await p.waitForTimeout(300) } await pic(s, `8b-${which}-mid-drag`); await p.mouse.up(); await p.waitForTimeout(500)
  const order = (await boxes(p)).lines.map(l => l.split(' ').slice(0, 2).join(' ')); log('  waves after the drag: ' + order.join(' | '))
  check(order[0].endsWith('AV'), 'the AVALON dragged to the top of the day', order[0]); check(JSON.stringify(await read(p)) === before, 'the strip is the same, name for name', 'compared'); await pic(s, `8b-${which}-dragged`, `${B} .availpuck .ap-grp`)
  await press(s, '#sbUndo'); check(JSON.stringify(await read(p)) === before, 'Undo: the same', 'compared')
} else if (part === 'c') {   // one man on two things
  await addWave(s, 3, 'sc'); await type(s, box('2.0', 'br'), '19:00')
  await place(s, '3.3.1.0.p', V); await exp('Vandal on a flying AVALON (B 19:00) and an SC MAIN shift 13:00-19:00 that only stands by', { [V]: 'none' }, 'av-and-sc')
  await type(s, box('3.1', 'to'), '14:40'); await exp('that SC shift starts 14:40: the 1st wave is clear', { [V]: '2' }, 'sc-1440')
  await cx(s, '3.3.1.0', true); await exp('his SC row cancelled', { [V]: '1,2,3' }, 'sc-row-cx')
  // and a desk: Vandal takes the 14:00-19:00 SDO
  await cx(s, '3.3.0.0', true)
  await press(s, '#sbBoard [data-dradd]').catch(() => 0)
  await exp('after "+" on a duty block, nobody on it', { [V]: '1,2,3' })
} else if (part === 'd') {   // a SPARE row's back seat, an added jet, rows deleted
  await place(s, '3.2.0.2.w', 'Cutter'); await type(s, box('2.0', 'br'), '16:00')
  await exp('a SPARE row\'s back seat flies too', { [V]: '1', Cutter: '1' }, 'spare-back-seat')
  await press(s, '#sbBoard [data-lac="3.2.0"]'); await place(s, '3.2.0.4.p', 'Cobra'); await exp('a fifth jet added, Cobra in it', { [V]: '1', Cutter: '1', Cobra: '1' }, 'fifth-jet')
  await press(s, '#sbBoard [data-ldel="3.2.0.0"]'); await exp('Vandal\'s row deleted: he is free', { [V]: '1,2,3', Cutter: '1', Cobra: '1' }, 'row-deleted')
  await press(s, '#sbUndo'); await exp('Undo', { [V]: '1', Cutter: '1', Cobra: '1' })
  await press(s, '#sbBoard [data-gdel="3.0"]'); await exp('the 1st wave removed: 2nd, AV left', { [V]: 'none', Cutter: 'none', Drifter: '1,2', Blade: '1,2' }, 'first-wave-removed')
  await type(s, box('1.0', 'br'), '18:40'); await exp('the AVALON, now second, B 18:40', { [V]: '1', Cutter: '1', Cobra: '1' })
  await press(s, '#sbUndo'); await press(s, '#sbUndo'); await exp('two Undos: the 1st wave back', { [V]: '1', Cutter: '1', Cobra: '1' }, 'undone')
} else if (part === 'e') {   // a flying wave turned into an AVALON by its title, and back
  await press(s, '#sbBoard [data-gdel="3.2"]')
  const start = JSON.stringify(await read(p)); await type(s, box('1.0', 'br'), '15:00'); await press(s, '#sbDone')
  const st0 = await exp('the 2nd wave as a flying wave, VL with B 15:00', { Warden: '1', Hex: '1' }, 'flying', W3)
  const title = async v => { const e = vis(p, `${W3} [data-txt="wl:3.1"]`); await e.scrollIntoViewIfNeeded(); await e.click(); await e.fill(v); await e.evaluate(x => x.blur()); await p.waitForTimeout(500) }
  await title('AVALON'); await exp('its title typed AVALON: VL (B 15:00-18:10) flies, RU (16:45-18:10) only stands by', { Warden: '1', Hex: '1,2' }, 'turned', W3)
  await title('NIGHT WAVE'); const st1 = await exp('turned back', { Warden: '1', Hex: '1' }, 'turned-back', W3)
  check(JSON.stringify(st0.waves.map(w => w.names)) === JSON.stringify(st1.waves.map(w => w.names)), 'every name as before the turn', 'compared')
} else if (part === 'f') {   // the kit-off and the step changed on Logic
  await type(s, box('2.0', 'br'), '18:45'); await exp('B 18:45, kit off 30 minutes after landing', { [V]: '1,2' })
  await press(s, '#sbDone'); await press(s, '#topnav [data-page="logic"]'); await press(s, '#lgEdit')
  const l = vis(p, '#lgBody input[data-lgset="dekit"]'); await l.scrollIntoViewIfNeeded(); await l.click(); await p.keyboard.press('Control+A'); await p.keyboard.type('45'); await p.keyboard.press('Tab'); await p.waitForTimeout(300); log('  dekit box reads ' + await l.inputValue()); await press(s, '#lgDone'); await pic(s, `8f-${which}-logic`)
  await editsched(s); await exp('kit off 45 minutes: the 2nd is down 18:55', { [V]: '1' }, 'dekit-45', W3)
} else if (part === 'g') {   // days with an AVALON and little or nothing else
  await board(s, 4); await addWave(s, 4, 'avalon'); await place(s, '4.0.0.0.p', V)
  await type(s, box('0.0', 'br', 4), '18:00'); await exp('Friday, an AVALON alone, B 18:00', { [V]: 'none', Drifter: '1' }, 'friday')
  await addWave(s, 4, ''); await type(s, box('1.0', 'to', 4), '12:00'); await type(s, box('1.0', 'ld', 4), '17:30'); await exp('a flying wave 12:00-17:30 added', { [V]: '1', Drifter: '1,2' }, 'friday-wave')
  await type(s, box('1.0', 'ld', 4), '17:31'); await exp('landing 17:31', { [V]: 'none', Drifter: '1,2' })
  await press(s, '#sbBoard [data-gdel="4.1"]'); await exp('it is removed again', { [V]: 'none', Drifter: '1' })
  await press(s, '#schedBoard [data-sbtab="5"]'); await addWave(s, 5, 'bb'); await place(s, '5.0.0.0.p', V); await type(s, box('0.0', 'br', 5), '08:00')
  await exp('Saturday, a BB with a B and no START or END', { [V]: null }, 'saturday-bb')
  await type(s, box('0.0', 'to', 5), '09:00'); await type(s, box('0.0', 'ld', 5), '17:00'); await exp('its hours typed', { [V]: 'none', Drifter: '1' }, 'saturday-bb-hours')
} else {   // the 2nd wave's in-time: taken away, typed late, typed for one line only, and a rally before it
  await type(s, box('0.0', 'ld'), '13:05'); await type(s, box('0.1', 'ld'), '13:05')   // the 1st is down 13:35
  // his AV ends 15:30, B 13:35: the 2nd wave is clear of him only if it is in at 15:30 or later
  await type(s, box('2.0', 'to'), '14:00'); await type(s, box('2.0', 'ld'), '15:30'); await type(s, box('2.0', 'br'), '13:35')
  await exp('AV 14:00-15:30 B 13:35; the 2nd in 13:45', { [V]: '1' }, 'in-1345')
  for (const n of [1, 0]) await press(s, `#sbBoard [data-itdel="3|1|${n}"]`)
  log('  groups: ' + heads(await read(p)))
  await exp('its in-time lines taken away: it starts at its first step, 15:45', { [V]: '1,3' }, 'in-none')
  await type(s, box('1.0', 'rl'), '15:00'); await exp('a rally 15:00 on VL', { [V]: '1' }, 'rally-1500')
  await type(s, box('1.0', 'rl'), '15:30'); await exp('that rally 15:30', { [V]: '1,3' }, 'rally-1530')
}
done(`step 8${part} ${which}`)
await s.b.close()
