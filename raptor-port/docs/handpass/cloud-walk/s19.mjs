// the gaps left: step 14's other plan; the old fault shown on the build before; the slide from other boxes; the blank landing
import * as L from './lib.mjs'
import { M13, M20, rows, undoState } from './known.mjs'
const J = JSON.stringify
await Promise.all([
L.run('s14-other', async () => {
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] [data-planmenu]')); await p.waitForTimeout(400); await L.press(w, L.vis(p, '[data-plandup]')); await p.waitForTimeout(700)
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.back(w); await L.toDate(w, '2026-07-20'); await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] [data-planmenu]')); await p.waitForTimeout(400); await L.press(w, L.vis(p, '.wm:has-text("Manage plans"), button:has-text("Manage plans"), :text("Manage plans")')); await p.waitForTimeout(600); await L.pic(w, 'manage')
  L.say('manage: ' + J(await p.evaluate(() => [...document.querySelectorAll('.modal button, .floatwin button')].filter(e => e.getBoundingClientRect().width).map(e => (e.title || '') + '|' + e.innerText + '|' + J2(e.dataset)).slice(0, 30), 0).catch(() => p.evaluate(() => [...document.querySelectorAll('.modal button, .floatwin button')].filter(e => e.getBoundingClientRect().width).map(e => (e.title || '') + '|' + e.innerText + '|' + JSON.stringify(e.dataset))))))
  await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  if (await p.locator('.modal').filter({ visible: true }).count()) { await L.press(w, L.vis(p, '.modal button:has-text("✕"), .modal [aria-label="Close"], .modal button:has-text("Close")')).catch(() => {}); await p.waitForTimeout(300) }
  await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] [data-planmenu]')); await p.waitForTimeout(400); await L.press(w, L.vis(p, '[data-plansel]:has-text("Plan A")')); await p.waitForTimeout(800); await L.pic(w, 'plan-a')
  const l = await L.lines(p); L.check(J(l) === J(M20), 'the other plan (Plan A) still has 05:40H', l)
  await L.press(w, L.vis(p, L.itl(0, 0, 0))); await L.back(w); await L.toDate(w, '2026-07-13'); const a = await L.lines(p); await L.toDate(w, '2026-07-20'); L.check(J(a) === J(M13) && J(await L.lines(p)) === J(M20), 'Plan A held, nothing typed, BACK: nothing changes', [a, await L.lines(p)])
  await L.press(w, L.vis(p, '#eWeek .day[data-day="0"] [data-planmenu]')); await p.waitForTimeout(400); await L.press(w, L.vis(p, '[data-plansel]:has-text("Plan B")')); await p.waitForTimeout(800); L.check((await L.lines(p))[0] === 'VL IN TIME 05:30', 'Plan B has 05:30', await L.lines(p)); await L.pic(w, 'plan-b')
}),
L.run('s1-again', async () => {   // step 1 whole; on the build before the change this must FAIL
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.back(w); await L.press(w, L.vis(p, '#eWeek .day-head')); await p.waitForTimeout(400); await L.bothNow(w, 'r', M13, ['VL IN TIME 05:30', M20[1]])
}),
...[['area', '#sbBoard [data-area="0.0.0"]', 'EAST'], ['stores', '#sbBoard [data-bombs="0.0.0.0"]', '2 X GBU'], ['remark', '#sbBoard [data-bfld="fr:0.0.0.0"]', '1B: BFM-9']].map(([k, sel, words]) => L.run('s11-slide-' + k, async () => {
  const w = await L.start({ size: 'desktop' }), p = w.page; await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(700); await L.put(w, sel, words)
  const m = async s => { const b = await p.locator(s).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }, [x, y] = await m('#sbDays [data-sbtab="0"]'), [x2] = await m('#sbDays [data-sbtab="3"]'); await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x + (x2 - x) * i / 12, y); await p.waitForTimeout(20) } await p.mouse.up(); await p.waitForTimeout(600)
  const r = await p.evaluate(() => [document.querySelector('#schedBoard .sbday.on').innerText, document.querySelector('#sbBoard [data-itline]').dataset.itline[0], document.activeElement.tagName + JSON.stringify(document.activeElement.dataset)]); L.check(r[0] === 'Thu 16' && r[1] === '3', 'slid to Thu 16 from the ' + k + ' box: Thursday\'s body drawn', r); await L.pic(w, 'slid')
})),
L.run('blank-landing', async () => {   // no box held: scrolled down a tall Monday, then swiped to the short Sunday
  const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400); await L.pic(w, 'foot'); await L.back(w, { y: 300 }); L.say(await L.shownDay(p) + ' page scrolled to ' + await p.evaluate(() => [scrollY, Math.round([...document.querySelectorAll('#eWeek .day')][6].getBoundingClientRect().bottom)])); await L.pic(w, 'landed')
}),
])
