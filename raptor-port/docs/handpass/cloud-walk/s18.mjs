// step 18: who may not edit; the switch to the member view; the exact old line typed back
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth, undoState } from './known.mjs'
const J = JSON.stringify
const vl = p => p.evaluate(() => (document.querySelector('#vWeek .day[data-day="0"]').innerText.match(/[^\n]*IN TIME[^\n]*/g) || []).slice(0, 2))
await Promise.all([
L.run('s18-member', async () => {
  const w = await L.start({ who: 'member', page: 'viewsched' }), p = w.page; const all = async () => Object.entries(await L.store(p)).filter(([k]) => /weeks\//.test(k)).length
  await L.toDate(w, '2026-07-20'); L.check(J(await vl(p)) === J(M20), 'View-only Sched, Mon 20', await vl(p)); L.check(await p.locator('#topnav [data-page="editsched"], #drawer [data-page="editsched"]').count() === 0, 'no Edit Schedule in the menu', await p.evaluate(() => [...document.querySelectorAll('#drawer [data-page]')].map(e => e.innerText)))
  const line = p.locator('#vWeek .day[data-day="0"] :text("FIRST WAVE")').first(); await line.scrollIntoViewIfNeeded(); await line.tap(); await p.waitForTimeout(400); await p.keyboard.type('XX'); await L.pic(w, 'tapped')
  L.check(!(await L.held(p)) || !(await p.evaluate(() => document.activeElement.isContentEditable)), 'no caret in the line', await L.held(p) + ' ' + J(await vl(p)))
  await L.back(w); L.check(await L.shownDay(p) === '13/07/2026 day 6', 'swiped to Sun 19', await L.shownDay(p)); await L.toDate(w, '2026-07-13'); const a = await vl(p); await L.toDate(w, '2026-07-20'); L.check(J(a) === J(M13) && J(await vl(p)) === J(M20) && await all() === 0, 'nothing changed, no week saved', [a, await vl(p), await all()]); await L.pic(w, 'mon20')
}),
L.run('s18-switch', async () => {
  const w = await L.start({ size: 'desktop' }), p = w.page; await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.pic(w, 'held'); await L.press(w, L.vis(p, '#roleBadge')); await p.waitForTimeout(800); await L.pic(w, 'member-view')
  L.say('page ' + await p.evaluate(() => window.CURPAGE) + ', badge ' + await p.locator('#roleBadge').innerText() + ', Edit Schedule in the bar: ' + await p.locator('#topnav [data-page="editsched"]').count()); const r1 = await rows(w); L.check(/VL IN TIME 05:30/.test(r1) && !/13-07-2026#0/.test(r1), 'saved on Mon 20 as the badge is pressed', r1)
  await L.toDate(w, '2026-07-13'); L.check(J(await vl(p)) === J(M13), 'member view, Mon 13 as it was', await vl(p)); await L.toDate(w, '2026-07-20'); L.say('Mon 20 in the member view: ' + J(await vl(p))); await L.pic(w, 'member-mon20'); L.check(await rows(w, true) === r1, 'nothing more saved', 'same rows')
  await L.press(w, L.vis(p, '#roleBadge')); await p.waitForTimeout(500); await L.nav(w, 'editsched'); await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await histBoth(w, 1, 0)
}),
...[['0540H: FIRST WAVE VL IN TIME + WX/NOTAMS', 'as saved'], [M20[0], 'as shown']].map(([words, how], i) => L.run('s18-back-' + i, async () => {
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), words); await L.pic(w, 'typed'); await L.back(w); const u = await undoState(p); L.check(u === 'undo off, redo off', 'the exact old line typed back (' + how + '): no Undo step', u); await L.bothReload(w, 'r', M13, M20); L.check(!/#0/.test(await rows(w, true)), 'no saved row', await rows(w, true) || 'none'); await histBoth(w, 0, 0)
})),
L.run('s15-second-swipe', async () => {   // the second swipe, begun at different moments of the slide; the same with no box held
  for (const words of ['VL IN TIME 0530', null]) for (const gap of [0, 200, 400]) {
    const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); if (words) await L.put(w, L.itl(0, 0, 0), words)
    await L.finger(w, L.ln(80, 220, 520), 16, 60); if (gap) await p.waitForTimeout(gap); const up = await p.evaluate(() => [...document.body.children].some(c => c.style.position === 'fixed' && c.classList.contains('week'))); await L.finger(w, L.ln(320, -220, 420), 16, 60); await L.settled(w); await p.waitForTimeout(500)
    const one = await L.shownDay(p); if (one !== '20/07/2026 day 0') { await L.fwd(w) } const two = await L.shownDay(p), l = await L.lines(p)
    L.check(two === '20/07/2026 day 0' && l[0] === (words ? 'VL IN TIME 05:30' : M20[0]) && l[1] === M20[1], `${words ? 'held' : 'no box'}, second swipe ${gap} ms after the first (still sliding: ${up}): lands ${one}; on Mon 20 the right line`, [two, l]); if (words) await L.pic(w, 'gap' + gap); await w.b.close()
  }
}),
])
