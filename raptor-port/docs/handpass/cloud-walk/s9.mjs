// steps 9, 10, 12, 14 and the extra 7c (signed, not yet published), 8f (a worked-out area time only held)
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth, undoState } from './known.mjs'
const J = JSON.stringify
const undo = async (w, id = '#undoBtn') => { await L.press(w, L.vis(w.page, id)); await w.page.waitForTimeout(700); await L.settled(w) }
await Promise.all([
L.run('s9', async () => {
  const w = await L.start(), p = w.page
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0900'); await L.pic(w, 'typed'); await L.back(w); await L.pic(w, 'landed')
  L.check(await L.shownDay(p) === '06/07/2026 day 6' && await L.held(p) === '', 'landed on Sun 12 Jul', await L.shownDay(p) + ' ' + await L.held(p))
  const blank = await p.evaluate(() => ({ waves: document.querySelectorAll('#eWeek .day:not(.peek) .go').length, it: document.querySelectorAll('#eWeek .day:not(.peek) [data-itline]').length })); L.check(blank.waves === 0 && blank.it === 0, 'week of 6 Jul blank', blank)
  const s = await rows(w); L.check(!/06-07-2026/.test(s) && /VL IN TIME 09:00/.test(s), 'saved on 13 Jul only, no row for 6 Jul', s.slice(0, 200)); L.check(!w.errs.length, 'no console error', w.errs)
  await L.fwd(w); L.check(await L.shownDay(p) === '13/07/2026 day 0' && (await L.lines(p))[0] === 'VL IN TIME 09:00', 'swiped forward again: Mon 13 with 09:00', await L.shownDay(p) + J(await L.lines(p))); await L.pic(w, 'returned')
  await L.bothReload(w, 'r', ['VL IN TIME 09:00', M13[1]], M20); await L.toDate(w, '2026-07-06'); await L.pic(w, 'week-of-6'); L.say('changes there: ' + (await L.history(w, 'hist-06')).match(/All changes \d+/)); L.say('errors ' + J(w.errs))
}),
L.run('s10', async () => {
  const w = await L.start(), p = w.page
  const see = async (what, day, m13, m20) => { const at = await L.shownDay(p), l = await L.lines(p); L.check(at === day && J(l) === J(at.startsWith('13') ? m13 : m20), what, at + ' ' + J(l) + ' ' + await undoState(p)); await L.pic(w, what.replace(/\W+/g, '-').slice(0, 30)) }
  const a13 = [M13[0], 'RU IN TIME 10:00'], a20 = ['VL IN TIME 05:30', M20[1]]
  await L.put(w, L.itl(0, 0, 1), 'RU IN TIME 1000'); await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] .day-head')); await p.waitForTimeout(500)
  await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.back(w); await L.bothNow(w, 'made', a13, a20); await L.toDate(w, '2026-07-13')
  await undo(w); await see('Undo 1 to Mon 20', '20/07/2026 day 0', a13, M20)
  await undo(w); await see('Undo 2 to Mon 13', '13/07/2026 day 0', M13, M20)
  await undo(w, '#redoBtn'); await see('Redo 1 on Mon 13', '13/07/2026 day 0', a13, M20)
  await undo(w, '#redoBtn'); await see('Redo 2 on Mon 20', '20/07/2026 day 0', a13, a20)
  await L.bothReload(w, 'after redo', a13, a20); await histBoth(w, null, null)
}),
L.run('s10b', async () => {   // typed, then Undo pressed with the caret in
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20')
  await L.put(w, L.itl(0, 0, 1), 'RU IN TIME 0500'); await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] .day-head')); await p.waitForTimeout(500)
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.pic(w, 'held'); await undo(w); await L.pic(w, 'undone')
  L.check(J(await L.lines(p)) === J([M20[0], 'RU IN TIME 05:00']), 'Undo with the caret in: only the held words go', J(await L.lines(p)) + ' ' + await undoState(p) + ' held ' + await L.held(p))
  await L.back(w); await L.bothReload(w, 'r', M13, [M20[0], 'RU IN TIME 05:00'])
}),
L.run('s12', async () => {
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530')
  const still = async what => { const h = await L.held(p), t = (await L.lines(p))[0], u = await undoState(p); L.check(h === 'it:0|0|0' && t === 'VL IN TIME 0530' && u === 'undo off, redo off', what + ': caret, words stay, nothing saved', [await L.shownDay(p), h, t, u, 'y' + await p.evaluate(() => Math.round(scrollY))]) }
  await L.back(w, { dx: 15 }); await still('15px nudge'); await L.pic(w, 'nudge')
  await L.finger(w, [[200, 620], [200, 600], [200, 560], [200, 520], [200, 480]]); await p.waitForTimeout(500); await still('scroll down'); await L.pic(w, 'scrolled')
  const go = await p.evaluate(() => { const g = document.querySelector('#eWeek .day[data-day="0"] .go'), all = [g, ...g.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)); const e = all[0] || g.querySelector('.form'); const r = e.getBoundingClientRect(); window.__s = e; return { cls: e.className, over: e.scrollWidth - e.clientWidth, y: Math.round(r.top + r.height / 2), l: e.scrollLeft } })
  await L.finger(w, L.ln(300, -120, go.y)); await p.waitForTimeout(500); L.say('sideways in the wave: ' + J(go) + ' moved to ' + await p.evaluate(() => window.__s.scrollLeft)); await still('sideways inside the wave'); await L.pic(w, 'in-wave')
  await L.finger(w, L.ln(100, 120, go.y)); await p.waitForTimeout(500); await still('and back inside the wave')
  await L.fwd(w); L.check(await L.shownDay(p) === '20/07/2026 day 1', 'on Tuesday', await L.shownDay(p)); await still('Mon to Tue'); await L.pic(w, 'tuesday'); await L.back(w); await still('and back to Mon')
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); L.check((await L.lines(p))[0] === M20[0], 'Escape restores 05:40H', [(await L.lines(p))[0], await undoState(p), await L.held(p)]); await L.pic(w, 'escape')
  await L.put(w, L.itl(0, 0, 0), 'RU IN TIME 10:0'); await L.back(w); await L.bothReload(w, 'half', M13, ['RU IN TIME 10:0', M20[1]])
  await p.locator(L.itl(0, 0, 0)).scrollIntoViewIfNeeded(); const note = async () => p.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .go .intimes').parentElement.innerText.split('\n').slice(0, 9)); L.say('Mon 20 under the lines: ' + J(await note())); await L.pic(w, 'red-note'); await L.toDate(w, '2026-07-13'); L.say('Mon 13 under the lines: ' + J(await note())); await p.locator(L.itl(0, 0, 0)).scrollIntoViewIfNeeded(); await L.pic(w, 'mon13-no-note')
}),
L.run('s14', async () => {
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(700)
  await L.press(w, L.vis(p, '#schedBoard [data-planmenu="0"]')); await p.waitForTimeout(400); await L.pic(w, 'plan-menu'); await L.press(w, L.vis(p, '[data-plandup]')); await p.waitForTimeout(600); await L.pic(w, 'alt-plan'); await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(700)
  const plan = () => p.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] [data-planmenu]')?.innerText); L.say('plan in use: ' + await plan())
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.pic(w, 'held'); await L.back(w); await L.bothReload(w, 'in use', M13, ['VL IN TIME 05:30', M20[1]])
  await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] [data-planmenu]')); await p.waitForTimeout(400); await L.pic(w, 'menu')
  L.say('menu: ' + J(await p.evaluate(() => [...document.querySelectorAll('[data-plansel],[data-plansw],[data-planpick],[data-planlook],[data-planview],[class*=plan] button')].filter(e => e.getBoundingClientRect().width).map(e => e.outerHTML.slice(0, 160)))))
}),
L.run('s7c', async () => {
  const w = await L.start(), p = w.page
  for (const iso of ['2026-07-13', '2026-07-20']) { await L.toDate(w, iso); await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(600); for (const s of ['cur', 'sked', 'plan', 'appr']) { await L.vis(p, `#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await p.waitForTimeout(350) } await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(600) }
  const names = () => p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] [data-sign]')].map(s => s.selectedOptions[0].text))
  L.say('Mon 20 names ' + J(await names())); await L.pic(w, 'signed')
  await L.press(w, L.vis(p, L.itl(0, 0, 0))); await L.back(w); await L.toDate(w, '2026-07-20'); L.check(!/—/.test(J(await names())), 'held, nothing typed: Mon 20 names stay', await names())
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.back(w); await L.bothNow(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); L.check((J(await names()).match(/— name —/g) || []).length === 4, 'typed: Mon 20 four names cleared', await names()); await L.pic(w, 'mon20-cleared')
  await L.toDate(w, '2026-07-13'); L.check(!/—/.test(J(await names())), 'Mon 13 names kept', await names()); await L.pic(w, 'mon13-kept')
}),
L.run('s8f', async () => {
  const w = await L.start(), p = w.page, at = '#eWeek [data-atime="0.0.0"]', rd = () => p.locator(at).innerText()
  await L.toDate(w, '2026-07-20'); await L.press(w, L.vis(p, at)); await L.back(w); await L.toDate(w, '2026-07-20'); L.say('held only: ' + await rd() + ' ' + await undoState(p))
  await L.put(w, '#eWeek [data-txt="ff:0.0.0.to"]', '0900'); await L.back(w); await L.toDate(w, '2026-07-13'); const b = await rd(); await L.toDate(w, '2026-07-20'); L.check(await rd() === '0900-1005' && b === '1240-1405', 'the untouched area time follows the new take-off', [await rd(), 'Mon 13 ' + b]); await p.locator(at).scrollIntoViewIfNeeded(); await L.pic(w, 'area-follows')
})])
