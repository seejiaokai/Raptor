// Finding 1: Tuesday, + Wave, SC, nothing typed: the crew list for the late shift's empty seats, then the men placed
// Usage: f1.mjs branch|main
import { open, board, BR, MAIN } from './lib.mjs'
import { log, pic, addWave, boxes, press, vis, place } from './kit.mjs'
const which = process.argv[2] || 'branch'
log(`# finding 1 (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p
await board(s, 1)
const why = () => p.evaluate(() => [...document.querySelectorAll('#sbRoster .rpuck[data-person]')].filter(e => /crew rest/i.test(e.dataset.why || '')).map(e => e.innerText.replace(/\s+/g, ' ')))
const warns = () => p.evaluate(() => [...document.querySelectorAll('#schedBoard .wln')].map(e => e.innerText.replace(/\s+/g, ' ')).filter(t => /rest/i.test(t)))
log('  crew-rest warnings before: ' + JSON.stringify(await warns()))
await addWave(s, 1, 'sc')
log('  ' + JSON.stringify((await boxes(p)).lines))
const seat = async k => { await press(s, `#sbBoard [data-slot="${k}"]`); const w = await why(); log(`  seat ${k} picked, struck for crew rest: ${JSON.stringify(w)}`); return w }
for (const k of ['1.2.0.0.p', '1.2.0.0.w', '1.2.1.0.p', '1.2.1.0.w']) { await seat(k); await pic(s, `f1-${which}-seat-${k}`, `#sbBoard [data-slot="${k}"]`); await press(s, `#sbBoard [data-slot="${k}"]`) }
// now drop each of them there: does the day's own list say anything of his rest?
await place(s, '1.2.1.0.p', 'Outlaw'); log('  Outlaw placed 13:00-19:00, crew-rest warnings: ' + JSON.stringify(await warns())); await pic(s, `f1-${which}-outlaw-placed`)
await place(s, '1.2.1.0.w', 'Echo'); log('  Echo placed too: ' + JSON.stringify(await warns()))
await press(s, '#sbBoard [data-slot="1.2.1.1.p"]'); log('  the next MAIN seat, with those two seated: ' + JSON.stringify(await why())); await pic(s, `f1-${which}-next-seat`)
await s.b.close()
