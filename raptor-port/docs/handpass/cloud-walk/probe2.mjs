// which input rows can be typed in on each Monday; the board's day buttons; the calendar's look
import * as L from './lib.mjs'
await Promise.all([
L.run('probe2', async () => {
  const w = await L.start(), p = w.page
  for (const iso of ['2026-07-13', '2026-07-20', '2026-07-06']) { await L.toDate(w, iso); L.say(iso + ' ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek .inpt')].map(e => e.closest('.day').dataset.day + ' ' + JSON.stringify({ ...e.dataset }) + e.innerText.slice(0, 20))))) }
  await L.pic(w, 'blank-week')
  await L.press(w, L.vis(p, '#notifyBell')); await p.waitForTimeout(600); await L.pic(w, 'bell')
}),
L.run('probe3', async () => {
  const w = await L.start({ size: 'desktop' }), p = w.page
  await L.pic(w, 'week'); await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(800); await L.pic(w, 'board')
  L.say(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#sbDays *')].filter(e => e.dataset.sbtab != null || e.dataset.sbweek != null).map(e => { const r = e.getBoundingClientRect(); return [e.outerHTML.slice(0, 120), r.x | 0, r.y | 0, r.width | 0] }))))
  L.say(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#sbBoard input,#sbBoard textarea,#sbBoard [contenteditable]')].slice(0, 200).map(e => JSON.stringify({ ...e.dataset }) + (e.value ?? e.innerText).slice(0, 20)).filter(t => /it|to|rmk|fr/.test(t)).slice(0, 40))))
  await L.press(w, L.vis(p, '#schedBoard .wk-cal, #schedBoard [aria-label="Jump to a date"]')); await p.waitForTimeout(500); await L.pic(w, 'board-cal')
  L.say(JSON.stringify(await p.evaluate(() => document.activeElement.outerHTML.slice(0, 200))))
}),
])
