// Step 7: everything the strip's neighbours show, written to a file for each build, then compared by s7cmp.mjs
// Usage: s7.mjs branch|main plain|avalon|scbb <days, as 012>
import fs from 'node:fs'
import { open, board, BR, MAIN } from './lib.mjs'
import { log, pic, read, place, addWave, press, vis } from './kit.mjs'
const [, , which, mode, dd = '01234'] = process.argv, days = [...dd].map(Number)
log(`# step 7 ${mode} (${which}) days ${dd} v2`)
const s = await open(which === 'main' ? MAIN : BR); const p = s.p, out = {}
await board(s, 0)
// one line for each man in the crew list: his name, how he is drawn, the reason he shows
const roster = () => p.evaluate(() => [...document.querySelectorAll('#sbRoster [data-person]')].filter(e => e.getBoundingClientRect().width > 0)
  .map(e => `${e.dataset.person} [${e.className}] ${getComputedStyle(e).opacity} ${e.innerText.replace(/\s+/g, ' ')} ~ ${e.dataset.why || ''} ~ ${e.title}`))
const slots = d => p.evaluate(x => [...document.querySelectorAll('#sbBoard [data-slot]')].map(e => e.dataset.slot).filter(k => new RegExp('^' + x + '[.][0-9]').test(k)), d)
for (const d of days) {
  await press(s, `#schedBoard [data-sbtab="${d}"]`)
  const o = out[d] = {}
  if (mode === 'avalon') await addWave(s, d, 'avalon')
  if (mode === 'scbb') for (const k of ['sc', 'bb', 'avalon']) await addWave(s, d, k)
  const all = await slots(d), gi = Math.max(-1, ...all.map(k => +k.split('.')[1]))
  o.strip = await read(p); o.list = await roster()
  o.warn = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .wln')].map(e => e.innerText.replace(/\s+/g, ' ')))
  if (mode !== 'plain' && d === days.at(-1)) await pic(s, `7-${which}-${mode}-day${d}-strip`, '#schedBoard .availpuck .ap-grp')
  // the crew list with an empty seat picked: a new jet in the day's first line (taken back after), then the standby seats
  if (all.includes(`${d}.0.0.0.p`)) {
    await press(s, `#sbBoard [data-lac="${d}.0.0"]`)
    const nj = (await slots(d)).filter(k => k.startsWith(`${d}.0.0.`) && k.endsWith('.p')).at(-1)
    for (const k of [nj, nj.slice(0, -1) + 'w']) { await press(s, `#sbBoard [data-slot="${k}"]`); o['list for new jet ' + k] = await roster(); if (d === days.at(-1) && k === nj) await pic(s, `7-${which}-${mode}-day${d}-list-jet`); await press(s, `#sbBoard [data-slot="${k}"]`) }
    await press(s, '#sbUndo')
  }
  const sb = mode === 'avalon' ? [`${d}.${gi}.0.0.p`, `${d}.${gi}.0.0.w`, `${d}.${gi}.0.2.p`] : mode === 'scbb' ? [`${d}.${gi - 2}.0.0.p`, `${d}.${gi - 2}.1.0.w`, `${d}.${gi - 1}.0.0.p`] : []
  for (const k of sb) { await press(s, `#sbBoard [data-slot="${k}"]`); o['list for ' + k] = await roster(); if (d === days.at(-1)) await pic(s, `7-${which}-${mode}-day${d}-list-${k}`); await press(s, `#sbBoard [data-slot="${k}"]`) }
  if (mode === 'avalon') { await place(s, `${d}.${gi}.0.0.p`, 'Vandal'); o['strip, Vandal standing by'] = await read(p); o['list, Vandal standing by'] = await roster() }
  // the ALL AVAIL window, from the count on a programme line
  const plus = vis(p, `#sbBoard [data-fill^="a:${d}."]`)
  if (await plus.count()) {
    await plus.scrollIntoViewIfNeeded(); await plus.click(); await p.waitForTimeout(200)
    await vis(p, '#sbRoster [data-person="allavail"]').click(); await p.waitForTimeout(400)
    const chip = vis(p, '#schedBoard [data-oilsent]')
    if (await chip.count()) {
      o.allavailCount = await chip.innerText(); await chip.click(); await p.waitForSelector('.availwin:not([hidden])')
      o.allavail = await p.evaluate(() => document.querySelector('.availwin:not([hidden])').innerText)
      if (d === days.at(-1)) await pic(s, `7-${which}-${mode}-day${d}-allavail`)
      await vis(p, '.availwin .x, .availwin [aria-label="Close"]').click(); await p.waitForTimeout(150)
    }
    await press(s, '#sbUndo')
  }
}
// the day's own figures ("Aircrew tasked", "Free all day"), on the week
await press(s, '#sbDone')
for (const d of days) {
  await press(s, `#eWeek button[data-dayinfo="${d}"]`); await p.waitForSelector('#dayPop', { state: 'visible' })
  out[d].figures = await p.evaluate(() => document.querySelector('#dayPop').innerText)
  if (d === days.at(-1)) await pic(s, `7-${which}-${mode}-day${d}-figures`)
  await p.keyboard.press('Escape'); await p.waitForTimeout(200)
  out[d].weekStrip = await read(p, `#eWeek .day[data-day="${d}"]`)
}
fs.mkdirSync('docs/handpass/cloud-walk/data', { recursive: true })
fs.writeFileSync(`docs/handpass/cloud-walk/data/s7-${mode}-${which}-${dd}.json`, JSON.stringify(out, null, 1))
log(`  written: ${Object.values(out).map(o => Object.keys(o).length).join(' ')} readings a day`)
await s.b.close()
