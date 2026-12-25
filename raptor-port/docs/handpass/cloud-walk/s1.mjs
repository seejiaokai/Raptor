// steps 1, 2 and 3: one swipe back; held and nothing typed; the long way forward
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth, undoState } from './known.mjs'
const RU = M20[1]
await Promise.all([
L.run('s1', async () => {
  const w = await L.start(), p = w.page
  await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.pic(w, 'hold')
  L.check(await L.held(p) === 'it:0|0|0', 'caret in the line before the swipe', await L.held(p))
  await L.back(w); L.check(await L.shownDay(p) === '13/07/2026 day 6' && await L.held(p) === '', 'landed on Sun 19 Jul, the box left', await L.shownDay(p) + ' held:' + await L.held(p)); await L.pic(w, 'landed')
  await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', RU])
  L.check(JSON.stringify(await L.bolds(p, L.itl(0, 0, 0))) === '["VL","05:30"]', 'VL and 05:30 bold (D4460)', await L.bolds(p, L.itl(0, 0, 0)))
  await rows(w); await histBoth(w, 1, 0); L.say('errors ' + JSON.stringify(w.errs)); await w.b.close()
}),
L.run('s2', async () => {
  const w = await L.start(), p = w.page
  await L.toDate(w, '2026-07-20')
  await L.put(w, L.itl(0, 0, 1), 'RU IN TIME 0500'); await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] .sect-t, #eWeek .day[data-day="0"] .day-head')); await p.waitForTimeout(500)
  L.say('changed RU: ' + JSON.stringify(await L.lines(p)))
  await L.press(w, L.vis(p, '#undoBtn')); await p.waitForTimeout(500)
  L.check(JSON.stringify(await L.lines(p)) === JSON.stringify(M20), 'Undo put RU back', await L.lines(p))
  L.say('before: ' + await undoState(p))
  await L.press(w, L.vis(p, L.itl(0, 0, 0))); await p.waitForTimeout(200); L.check(await L.held(p) === 'it:0|0|0', 'held, nothing typed', await L.held(p)); await L.pic(w, 'held')
  await L.back(w); await L.pic(w, 'landed')
  const u = await undoState(p); L.check(/redo on/.test(u) && /undo off/.test(u), 'Redo still lit, no new Undo step', u)
  await L.bothNow(w, 'r', M13, M20)
  await histBoth(w, null, 0)
  await L.press(w, L.vis(p, '#redoBtn')); await p.waitForTimeout(700); await L.pic(w, 'redone')
  L.check(JSON.stringify(await L.lines(p)) === JSON.stringify([M20[0], 'RU IN TIME 05:00']), 'Redo works', await L.lines(p))
  await L.press(w, L.vis(p, '#undoBtn')); await p.waitForTimeout(500)
  await L.bothReload(w, 'end', M13, M20); await rows(w); L.say('errors ' + JSON.stringify(w.errs)); await w.b.close()
}),
L.run('s3', async () => {
  const w = await L.start(), p = w.page
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0900')
  for (let d = 1; d <= 6; d++) { await L.fwd(w); L.check(await L.shownDay(p) === '13/07/2026 day ' + d && await L.held(p) === 'it:0|0|0', 'day ' + d + ' reached, caret kept', await L.shownDay(p) + ' held:' + await L.held(p)) }
  const u = await undoState(p); L.check(/undo off/.test(u), 'nothing saved on the way (no Undo step)', u)
  const s = await rows(w, true); L.check(!/0900|09:00/.test(s), 'no saved row holds it yet', s || 'no saved week'); await L.pic(w, 'sunday')
  await L.fwd(w); L.check(await L.shownDay(p) === '20/07/2026 day 0' && await L.held(p) === '', 'crossed to Mon 20', await L.shownDay(p) + ' held:' + await L.held(p)); await L.pic(w, 'crossed')
  await L.bothReload(w, 'r', ['VL IN TIME 09:00', M13[1]], M20); await rows(w); await histBoth(w, 0, 1); L.say('errors ' + JSON.stringify(w.errs)); await w.b.close()
}),
])
