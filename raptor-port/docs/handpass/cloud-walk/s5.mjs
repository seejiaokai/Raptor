// Step 5: two standby waves that both fly, then midnight. Usage: s5.mjs branch|main pair|night
import { open, board, type, BR, MAIN } from './lib.mjs'
import { log, pic, read, place, addWave, boxes, check, done } from './kit.mjs'
const which = process.argv[2] || 'branch', part = process.argv[3] || 'pair'
log(`# step 5 ${part} (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
const box = (f, k) => `#sbBoard [data-bfld="ff:${f}.${k}"]`
let N   // the strip's groups in order, given names here
const exp = async (what, wants, name) => {
  const st = await read(p); let ok = !st.bad.length; const saw = []
  if (st.waves.length !== N.length) { ok = false; saw.push('groups: ' + st.waves.map(w => w.h).join(' | ')) }
  for (const [cs, want] of Object.entries(wants)) { const g = st.waves.map((w, i) => w.names.includes(cs) ? N[i] : 0).filter(Boolean).join(' ') || 'none'; saw.push(`${cs}: ${g}`); if (g !== want) { ok = false; saw.push(`(wanted ${want})`) } }
  check(ok, what, saw.join(', ') + (st.bad.length ? ' COUNTS ' + st.bad : ', counts agree')); await pic(s, `5-${which}-${name}`, '#schedBoard .availpuck .ap-grp >> nth=2')
}
await board(s, 3)
if (part === 'pair') {
  // AVALON 19:00-07:00 (Vandal), SC 07:00-13:00 (Piston) and 13:00-19:00 (Cobra). Real hours: 1st 09:45-14:40, 2nd 13:45-18:40
  await addWave(s, 3, 'avalon'); await addWave(s, 3, 'sc'); N = ['SC', '1st', '2nd', 'AV']
  await place(s, '3.2.0.0.p', 'Vandal'); await place(s, '3.3.0.0.p', 'Piston'); await place(s, '3.3.1.0.p', 'Cobra')
  log('  ' + JSON.stringify((await boxes(p)).lines))
  const ALL = 'SC 1st 2nd AV'
  await exp('nothing typed: Vandal only stands by; an SC MAIN shift holds its man, as on main', { Vandal: ALL, Piston: '2nd AV', Cobra: 'SC AV' }, 'none')
  await type(s, box('3.2.0', 'br'), '19:00'); await exp('AV B 19:00 alone flies', { Vandal: 'SC 1st 2nd', Piston: '2nd AV', Cobra: 'SC AV' }, 'av-only')
  await type(s, box('3.3.1', 'br'), '12:00'); await exp('SC late shift B 12:00 too: Cobra held 12:00-19:00, AV from 19:00', { Vandal: 'SC 1st 2nd', Piston: '2nd AV', Cobra: 'AV' }, 'both')
  await type(s, box('3.2.0', 'br'), '18:45'); await exp('AV B 18:45: inside the SC\'s hours (07:00-19:00) and he inside AV\'s', { Vandal: '1st 2nd', Cobra: 'none' }, 'cross')
  await type(s, box('3.3.1', 'ld'), '18:45'); await exp('SC ends 18:45', { Vandal: 'SC 1st 2nd', Cobra: 'AV' }, 'sc-ends-1845')
  await type(s, box('3.3.1', 'ld'), '19:00'); await type(s, box('3.3.0', 'br'), '06:00')
  await exp('SC early shift B 06:00: Piston held 06:00-13:00', { Vandal: '1st 2nd', Piston: '2nd AV', Cobra: 'none' }, 'sc-early')
  await type(s, box('3.2.0', 'br'), '14:40'); await exp('AV B 14:40', { Vandal: '1st', Piston: '2nd AV', Cobra: 'none' }, 'av-1440')
  await type(s, box('3.2.0', 'br'), ''); await exp('AV cleared: only stands by; SC still flies', { Vandal: ALL, Piston: '2nd AV', Cobra: 'AV' }, 'av-cleared')
  // BB, its hours typed: 20:00-23:00, a man on it
  await addWave(s, 3, 'bb'); await place(s, '3.4.0.0.p', 'Trident')
  await type(s, box('3.4.0', 'to'), '20:00'); await type(s, box('3.4.0', 'ld'), '23:00'); await type(s, box('3.4.0', 'br'), '19:15'); N = ['SC', '1st', '2nd', 'AV', 'BB']
  await exp('BB 20:00-23:00 B 19:15; AV not flying', { Trident: 'SC 1st 2nd', Cobra: 'AV BB', Vandal: 'SC 1st 2nd AV BB' }, 'bb')
  await type(s, box('3.2.0', 'ld'), '19:10'); await type(s, box('3.2.0', 'br'), '18:45')
  await exp('AV 19:00-19:10 B 18:45, BB from 19:15: each clear of the other', { Trident: 'SC 1st 2nd AV', Vandal: '1st 2nd BB' }, 'bb-av-clear')
  await type(s, box('3.4.0', 'rl'), '19:05'); await exp('BB R 19:05: they now touch', { Trident: 'SC 1st 2nd', Vandal: '1st 2nd', Cobra: 'BB' }, 'bb-av-touch')
} else {
  await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', 'Vandal')
  await addWave(s, 3, ''); N = ['1st', '2nd', 'AV', 'LATE']
  await type(s, box('3.3.0', 'to'), '22:00'); await type(s, box('3.3.0', 'ld'), '01:00'); await type(s, box('3.2.0', 'ld'), '20:30'); await type(s, box('3.2.0', 'br'), '18:45')
  log('  ' + JSON.stringify((await boxes(p)).lines) + ' ' + (await read(p)).waves.map(w => w.h).join(' | '))
  await place(s, '3.3.0.0.p', 'Drifter')
  await exp('late wave 22:00-01:00; AV 19:00-20:30 B 18:45', { Vandal: '1st 2nd LATE', Drifter: '1st 2nd AV' }, 'late-clear')
  await type(s, box('3.2.0', 'ld'), '21:30'); await exp('AV ends 21:30, across the late wave\'s step', { Vandal: '1st 2nd', Drifter: '1st 2nd' }, 'late-touch')
  await type(s, box('3.2.0', 'ld'), '07:00'); await exp('AV to 07:00', { Vandal: '1st 2nd', Drifter: '1st 2nd' }, 'late-av0700')
  // from here the late wave's step (19:00) crosses the 2nd group's end (its in-time, 20:00), so its own jet crew are not named in the 2nd: the brief's known item, the same on main
  // the late wave before the AVALON: 20:00 to 00:30 (kit off 01:00), AV 23:30-05:00
  await type(s, box('3.2.0', 'to'), '23:30'); await type(s, box('3.2.0', 'ld'), '05:00'); await type(s, box('3.2.0', 'br'), '22:00'); await type(s, box('3.3.0', 'to'), '20:00'); await type(s, box('3.3.0', 'ld'), '00:30'); N = ['1st', '2nd', 'LATE', 'AV']
  await exp('late wave 20:00-00:30, AV 23:30-05:00 B 22:00', { Vandal: '1st 2nd', Drifter: '1st' }, 'over-midnight')
  await type(s, box('3.3.0', 'ld'), '21:30'); await exp('late wave down 21:30, kit off 22:00 = his B', { Vandal: '1st 2nd LATE', Drifter: '1st AV' }, 'down-by-b')
  await type(s, box('3.3.0', 'ld'), '21:31'); await exp('a minute later', { Vandal: '1st 2nd', Drifter: '1st' }, 'down-by-b-1')
  // an AVALON of the small hours, its B the evening before
  await type(s, box('3.3.0', 'ld'), '00:30'); await type(s, box('3.2.0', 'to'), '01:00'); await type(s, box('3.2.0', 'ld'), '07:00'); await type(s, box('3.2.0', 'br'), '23:00'); N = ['AV', '1st', '2nd', 'LATE']
  await exp('AV 01:00-07:00, B 23:00 the evening before', { Vandal: '1st 2nd LATE', Drifter: 'AV 1st' }, 'evening-before')
  await type(s, box('3.2.0', 'ld'), '10:00'); await exp('that AV ends 10:00, inside the 1st (in 09:45)', { Vandal: '2nd LATE', Drifter: 'AV 1st' }, 'evening-before-1000')
  log('  ' + (await read(p)).waves.map(w => w.h).join(' | '))
}
done(`step 5 ${part} ${which}`)
await s.b.close()
