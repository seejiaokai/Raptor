// steps 4, 5, 6: a line the other week lacks; two in one box; an emptied box
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth, undoState } from './known.mjs'
const VL = M20[0], RU = M20[1], N13 = ['16:45H: NIGHT WAVE VL IN TIME + WX/NOTAMS', '16:20H: NIGHT WAVE RU IN TIME + WX/NOTAMS'], N20 = ['07:30H: SECOND WAVE VL IN TIME + WX/NOTAMS']
const wave2 = async (w, n13, n20, tag) => {
  const p = w.page, r = {}
  await L.toDate(w, '2026-07-13'); r.m13 = await L.lines(p, 0, 1); await L.toDate(w, '2026-07-20'); r.m20 = await L.lines(p, 0, 1)
  L.check(JSON.stringify(r) === JSON.stringify({ m13: n13, m20: n20 }), tag + ' both Mondays\' WAVE 2', r)
}
await Promise.all([
L.run('s4a', async () => {
  const w = await L.start(), p = w.page
  await L.toDate(w, '2026-07-20'); await L.press(w, L.vis(p, '#eWeek [data-itadd="0|0"]')); await p.waitForTimeout(300)
  L.say('caret after + In-time: ' + await L.held(p) + ' ' + JSON.stringify(await L.lines(p)))
  await L.put(w, L.itl(0, 0, 2), 'RU IN TIME 0545'); await L.pic(w, 'typed'); await L.back(w); await L.pic(w, 'landed')
  L.check(await L.shownDay(p) === '13/07/2026 day 6', 'landed on Sun 19', await L.shownDay(p))
  await L.bothReload(w, 'r', M13, [VL, RU, 'RU IN TIME 05:45']); await wave2(w, N13, N20, 'r'); await rows(w); await histBoth(w, null, 0); L.say('errors ' + JSON.stringify(w.errs))
}),
L.run('s4b', async () => {
  const w = await L.start(), p = w.page
  await L.put(w, L.itl(0, 1, 1), 'RU IN TIME 1600'); await L.pic(w, 'typed')
  for (let i = 0; i < 7; i++) await L.fwd(w)
  L.check(await L.shownDay(p) === '20/07/2026 day 0' && await L.held(p) === '', 'crossed to Mon 20', await L.shownDay(p) + ' ' + await L.held(p)); await L.pic(w, 'crossed')
  await L.bothReload(w, 'r', M13, M20); await wave2(w, [N13[0], 'RU IN TIME 16:00'], N20, 'after reload')
  await L.toDate(w, '2026-07-13'); await p.locator(L.itl(0, 1, 1)).scrollIntoViewIfNeeded(); await L.pic(w, 'wave2-mon13'); await rows(w); await histBoth(w, 0, 1); L.say('errors ' + JSON.stringify(w.errs))
}),
L.run('s5', async () => {
  for (const two of [false, true]) {
    const w = await L.start(), p = w.page
    await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530' + (two ? '' : ' RU IN TIME 0545'))
    if (two) { await p.keyboard.press('Shift+Enter'); await p.keyboard.type('RU IN TIME 0545') }
    const tag = two ? 'two-rows' : 'one-row'; await L.pic(w, tag); await L.back(w); await L.pic(w, tag + '-landed')
    await L.bothReload(w, tag, M13, ['VL IN TIME 05:30', 'RU IN TIME 05:45', RU]); await rows(w)
    await histBoth(w, 1, 0); L.say('errors ' + JSON.stringify(w.errs)); await w.b.close()
  }
}),
L.run('s6', async () => {
  const w = await L.start(), p = w.page
  await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), ''); await L.pic(w, 'emptied'); await L.back(w); await L.pic(w, 'landed')
  await L.bothNow(w, 'gone', M13, [RU]); await L.toDate(w, '2026-07-13'); L.say(await undoState(p))
  await L.press(w, L.vis(p, '#undoBtn')); await p.waitForTimeout(700); await L.settled(w)
  L.check(await L.shownDay(p) === '20/07/2026 day 0' && JSON.stringify(await L.lines(p)) === JSON.stringify(M20), 'Undo goes to Mon 20 with the line back', await L.shownDay(p) + ' ' + JSON.stringify(await L.lines(p))); await L.pic(w, 'undone')
  await L.bothReload(w, 'end', M13, M20); await rows(w); L.say('errors ' + JSON.stringify(w.errs))
}),
L.run('probe', async () => {
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20')
  L.say(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] [contenteditable="true"],#eWeek .day[data-day="0"] input,#eWeek .day[data-day="0"] textarea')].map(e => JSON.stringify({ ...e.dataset }) + e.innerText.slice(0, 24)))))
}),
])
