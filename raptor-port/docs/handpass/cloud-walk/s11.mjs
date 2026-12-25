// step 11 (the board's chips slid) and 13 (the calendar by the keys), desktop
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth } from './known.mjs'
const J = JSON.stringify
const B = i => `#sbBoard [data-itline$="|0|${i}"]`
const bl = p => p.evaluate(() => ({ day: document.querySelector('#schedBoard .sbday.on')?.innerText, title: (document.querySelector('#schedBoard')?.innerText.match(/\w+day[^\n]*\n?[^\n]*/) || [''])[0].replace(/\n/g, ' ').slice(0, 40), lines: [...document.querySelectorAll('#sbBoard [data-itline]')].filter(e => /\|0\|/.test(e.dataset.itline)).map(e => e.dataset.itline + ' ' + e.innerText.trim()) }))
const openBoard = async (w, d = 0) => { await L.press(w, L.vis(w.page, `#eWeek [data-sbday="${d}"]`)); await w.page.waitForTimeout(800) }
const mid = async (p, sel) => { const b = await p.locator(sel).filter({ visible: true }).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
/* the mouse pressed on one chip, slid over the others, lifted on the last */
async function slide(w, days, stepMs) {
  const p = w.page; let [x, y] = await mid(p, `#sbDays [data-sbtab="${days[0]}"]`); await p.mouse.move(x, y); await p.mouse.down()
  for (const d of days.slice(1)) { const [x2, y2] = await mid(p, `#sbDays [data-sbtab="${d}"]`); for (let i = 1; i <= 6; i++) { await p.mouse.move(x + (x2 - x) * i / 6, y); if (stepMs) await p.waitForTimeout(stepMs) } x = x2 }
  await p.mouse.up(); await p.waitForTimeout(500)
}
await Promise.all([
L.run('s11a', async () => {
  const w = await L.start({ size: 'desktop' }), p = w.page
  await openBoard(w, 3); const thu = (await bl(p)).lines; L.say('Thu 16 as it was: ' + J(await bl(p))); await L.press(w, L.vis(p, '#sbDays [data-sbtab="0"]')); await p.waitForTimeout(500)
  await L.put(w, B(0), 'VL IN TIME 0900'); await L.pic(w, 'typed'); await slide(w, [0, 1, 2, 3], 25); const t = await bl(p)
  L.check(t.day === 'Thu 16' && J(t.lines) === J(thu), 'slid to Thu 16: its own lines, nothing of Monday\'s', t); await p.locator(B(0)).scrollIntoViewIfNeeded(); await L.pic(w, 'thu16')
  await L.press(w, L.vis(p, '#sbDays [data-sbweek="1"]')); await p.waitForTimeout(700); L.say('next week: ' + J(await bl(p))); await p.locator(B(0)).scrollIntoViewIfNeeded(); await L.pic(w, 'next-week'); L.check(/04:30H/.test(J((await bl(p)).lines)), 'Thu 23 keeps 04:30H', (await bl(p)).lines)
  await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(600); await L.bothReload(w, 'r', ['VL IN TIME 09:00', M13[1]], M20); await rows(w); await histBoth(w, 0, 1); L.say('errors ' + J(w.errs))
}),
L.run('s11b', async () => {
  for (const [tag, days, ms, sel, words] of [['mon-tue-mon-slow', [0, 1, 0], 40, B(0), 'VL IN TIME 0900'], ['mon-tue-mon-quick', [0, 1, 0], 0, B(0), 'VL IN TIME 0900'], ['to-sat-quick', [0, 5], 0, B(0), 'VL IN TIME 0900'], ['to-sat-slow', [0, 5], 30, B(0), 'VL IN TIME 0900'], ['take-off-to-thu', [0, 3], 25, '#sbBoard [data-bfld="ff:0.0.0.to"]', '1230']]) {
    const w = await L.start({ size: 'desktop' }), p = w.page; const w0 = await p.evaluate(() => JSON.stringify([1, 2, 3, 4, 5, 6].map(d => window.DAYS[d])))
    await openBoard(w); await L.put(w, sel, words); await slide(w, days, ms); const t = await bl(p); await L.pic(w, tag); L.say(tag + ' landed: ' + J(t)); L.check(t.day === ['Mon 13', '', '', 'Thu 16', '', 'Sat 18'][days.at(-1)] && !(days.at(-1) && /0900|09:00/.test(J(t.lines))), tag + ': the day under the chip is drawn', t.day)
    await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(500); L.check(await p.evaluate(() => JSON.stringify([1, 2, 3, 4, 5, 6].map(d => window.DAYS[d]))) === w0, tag + ': Tue to Sun unchanged', 'compared whole')
    const to = await p.evaluate(() => document.querySelector('#eWeek [data-txt="ff:0.0.0.to"]').innerText), l = await L.lines(p); L.check(/take/.test(tag) ? to === '12:30' && J(l) === J(M13) : J(l) === J(['VL IN TIME 09:00', M13[1]]), tag + ': Monday saved', [to, ...l]); await L.reload(w); L.check(/take/.test(tag) ? await p.evaluate(() => document.querySelector('#eWeek [data-txt="ff:0.0.0.to"]').innerText) === '12:30' : (await L.lines(p))[0] === 'VL IN TIME 09:00', tag + ': after a reload', await L.lines(p)); await w.b.close()
  }
}),
...['week', 'board'].flatMap(where => [['2026-07-14', 'back a week'], ['2026-07-23', 'the same week'], ['today', 'Today'], ['2026-07-08', 'a week never opened']].map(([to, what]) => L.run('s13-' + where + '-' + to.slice(-5), async () => {
  const w = await L.start({ size: 'desktop' }), p = w.page
  if (to === 'today') await p.evaluate(() => 0)
  await L.toDate(w, '2026-07-20'); if (where === 'board') await openBoard(w)
  await L.put(w, where === 'board' ? B(0) : L.itl(0, 0, 0), 'VL IN TIME 0530'); L.say('held ' + await L.held(p)); await L.pic(w, 'held')
  await L.press(w, L.vis(p, where === 'board' ? '#schedBoard .wk-cal, #schedBoard [aria-label="Jump to a date"]' : '#page-editsched .wk-cal')); await p.waitForTimeout(400); L.say('with the calendar open: caret in ' + await p.evaluate(() => document.activeElement.dataset.testid || document.activeElement.tagName) + '; line reads ' + await p.evaluate(s => document.querySelector(s).innerText, where === 'board' ? B(0) : L.itl(0, 0, 0)))
  const at = () => p.evaluate(() => document.activeElement.dataset.testid || document.activeElement.className)
  let keys = [], t = to === 'today' ? 'wcal-today' : 'wcal-day-' + to
  for (let i = 0; i < 8 && !(to === 'today' ? await at() === t : /wcal-day/.test(await at())); i++) { const k = to === 'today' ? 'Shift+Tab' : 'Tab'; await p.keyboard.press(k); keys.push(k) }
  if (to !== 'today') for (let i = 0; i < 12 && await at() !== t; i++) { const now = Number((await at()).slice(-2)), want = Number(to.slice(-2)), k = want - now >= 7 ? 'ArrowDown' : want - now <= -4 ? 'ArrowUp' : want > now ? 'ArrowRight' : 'ArrowLeft'; await p.keyboard.press(k); keys.push(k); await p.waitForTimeout(60) }
  L.say('keys ' + keys.join(' ') + ' -> ' + await at()); await L.pic(w, 'on-the-date'); await p.keyboard.press('Enter'); await p.waitForTimeout(700); await L.settled(w)
  const now = where === 'board' ? J(await bl(p)) : await p.evaluate(() => { const l = document.getElementById('eWeek').getBoundingClientRect().left; const d = [...document.querySelectorAll('#eWeek .day:not(.peek)')].find(d => d.getBoundingClientRect().right > l + 60); return window.CURWEEK + ' day ' + d.dataset.day }); await L.pic(w, 'landed'); L.check((to === '2026-07-14' ? /13\/07\/2026 day 1|Tue 14/ : to === '2026-07-08' ? /06.07.2026 day 2|Wed 8|Wed 08/ : to === '2026-07-23' ? /20\/07\/2026 day|Thu 23/ : /13\/07\/2026 day 0|Mon 13/).test(now), what + ': the right day opens', now + ' scrolled to ' + await p.evaluate(() => document.querySelector('#eWeek').scrollLeft))
  if (where === 'board') { await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(500) }
  await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); L.check(!w.errs.length, 'no console error', w.errs); await w.b.close()
})))])
