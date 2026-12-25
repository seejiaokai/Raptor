// step 16: the mended buttons, pressed once with the words held on Mon 20 Jul; and pressed then slid off
import * as L from './lib.mjs'
import { M13, M20, undoState } from './known.mjs'
const J = JSON.stringify
const mid = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const B = '#sbBoard [data-itline="0|0|0"]'
const DATE = async (w, iso) => { const d = L.vis(w.page, `[data-testid="wcal-day-${iso}"]`); await d.waitFor({ timeout: 4000 }); await w.page.waitForTimeout(300); await L.press(w, d) }
async function hold(size, engine, board) {
  const w = await L.start({ size, engine }), p = w.page; await L.toDate(w, '2026-07-20'); if (board) { await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(700) }
  await L.put(w, board ? B : L.itl(0, 0, 0), 'VL IN TIME 0530'); L.check(await L.held(p) === 'it:0|0|0', 'held', await L.held(p)); return w
}
const now = p => p.evaluate(() => (document.querySelector('#schedBoard')?.getBoundingClientRect().width ? 'board ' + (document.querySelector('#schedBoard .sbday.on')?.innerText || '') : 'week') + ' ' + window.CURWEEK + ' title ' + (document.querySelector('#schedBoard')?.innerText.replace(/\n/g, ' ').match(/(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day \w+ \d+/) || [''])[0])
const go = (name, size, engine, board, btn, act, want) => L.run('s16-' + name, async () => {
  const w = await hold(size, engine, board), p = w.page; if (act.before) await act.before(w)
  const l = L.vis(p, btn); await L.pic(w, 'before')
  if (size === 'desktop') { // pressed, slid off, lifted elsewhere
    const [x, y] = await mid(l), n0 = await now(p); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 5, y + 60, { steps: 4 }); await p.mouse.move(x + 5, y + 130, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(400)
    const t = await p.evaluate(s => document.querySelector(s)?.innerText, board ? B : L.itl(0, 0, 0)); L.check(await L.held(p) === 'it:0|0|0' && t === 'VL IN TIME 0530' && await now(p) === n0, 'press and slide off: caret stays, nothing saved (D4408)', [await L.held(p), t, await now(p), await undoState(p)])
  }
  await L.press(w, l); await p.waitForTimeout(600); if (act.then) await act.then(w); await p.waitForTimeout(500); await L.settled(w); const n = await now(p); L.check(want.test(n), 'one press works', n); await L.pic(w, 'after')
  if (await p.evaluate(() => !!document.querySelector('#schedBoard')?.getBoundingClientRect().width)) { await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(500) }
  await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); L.check(!w.errs.length, 'no console error', w.errs)
})
const cal = iso => ({ then: w => DATE(w, iso) })
const sets = {
  a: () => [
    go('webkit-phone-calendar', 'phone', 'webkit', false, '#page-editsched .filt-cal', cal('2026-07-14'), /^week 13\/07/),
    go('webkit-board-arrow-back', 'phone', 'webkit', true, '#sbPrevDay', {}, /13\/07\/2026 title Sunday Jul 19/),
    go('webkit-board-calendar', 'phone', 'webkit', true, '#schedBoard [aria-label="Jump to a date"]', cal('2026-07-15'), /13\/07\/2026 title Wednesday/),
    go('webkit-desktop-week-button', 'desktop', 'webkit', false, '#page-editsched [data-wk="13/07/2026"]', {}, /^week 13\/07/)],
  b: () => [
    go('webkit-desktop-board-week-arrow', 'desktop', 'webkit', true, '#sbDays [data-sbweek="-1"]', {}, /board Mon 13 13\/07/),
    go('chrome-phone-calendar', 'phone', 'chrome', false, '#page-editsched .filt-cal', cal('2026-07-14'), /^week 13\/07/),
    go('chrome-phone-board-arrow-back', 'phone', 'chrome', true, '#sbPrevDay', {}, /13\/07\/2026 title Sunday Jul 19/),
    go('desktop-week-button', 'desktop', 'chrome', false, '#page-editsched [data-wk="13/07/2026"]', {}, /^week 13\/07/)],
  c: () => [
    go('desktop-calendar', 'desktop', 'chrome', false, '#page-editsched .wk-cal', cal('2026-07-14'), /^week 13\/07/),
    go('desktop-board-week-arrow', 'desktop', 'chrome', true, '#sbDays [data-sbweek="-1"]', {}, /board Mon 13 13\/07/),
    ...['chrome', 'webkit'].map(e => go(e + '-desktop-next-week-day', 'desktop', e, false, '#eWeek .day.peek[data-peek-day="0"]', { before: async w => { await w.page.mouse.move(700, 600); for (let i = 0; i < 8; i++) { await w.page.mouse.wheel(700, 0); await w.page.waitForTimeout(250) } await w.page.waitForTimeout(500); L.say('scrolled to ' + await w.page.evaluate(() => document.getElementById('eWeek').scrollLeft) + ' caret ' + await L.held(w.page)) } }, /^week 27\/07/))],
}
await Promise.all(sets[process.env.SET || 'a']())
