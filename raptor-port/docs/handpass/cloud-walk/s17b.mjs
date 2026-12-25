// step 17 looked into: does the bell's press leave the typing alone, by engine and size; and the swipe with the caret kept as an iPhone keeps it
import * as L from './lib.mjs'
import { M13, M20, histBoth, undoState } from './known.mjs'
const J = JSON.stringify
const hold = async (size, engine) => { const w = await L.start({ size, engine }); await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); return w }
await Promise.all([
  ...[['phone', 'chrome'], ['phone', 'webkit'], ['desktop', 'chrome'], ['desktop', 'webkit']].map(([s, e]) => L.run(`s17-bell-${s}-${e}`, async () => {
    const w = await hold(s, e), p = w.page; await L.press(w, L.vis(p, '#notifyBell')); await p.waitForTimeout(500); L.check(await L.held(p) === 'it:0|0|0' && (await L.lines(p))[0] === 'VL IN TIME 0530', 'the bell pressed: caret and words left alone', [await L.held(p), (await L.lines(p))[0], await undoState(p), 'list ' + await p.locator('.bell-list').count()]); await L.pic(w, 'bell')
  })),
  L.run('s17-swipe-kept', async () => {   // an iPhone gives a tapped button no focus: played here by refusing the bell the focus only
    const w = await hold('phone', 'chrome'), p = w.page; await p.evaluate(() => document.querySelectorAll('#notifyBell').forEach(b => b.addEventListener('mousedown', e => e.preventDefault(), true)))
    await L.press(w, L.vis(p, '#notifyBell')); await p.waitForTimeout(500); L.check(await L.held(p) === 'it:0|0|0' && await p.locator('.bell-list').count() === 1, 'list open, caret in the line', await L.held(p)); await L.pic(w, 'list-open')
    await L.finger(w, L.ln(80, 220, 420)); await L.settled(w); L.check(await L.shownDay(p) === '13/07/2026 day 6' && await L.held(p) === '', 'swiped beside the list to Sun 19, the box left', await L.shownDay(p) + ' ' + await L.held(p)); await L.pic(w, 'landed')
    await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await histBoth(w, 1, 0)
  }),
])
