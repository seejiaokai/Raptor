// step 17: the bell's list open over a line half typed. Ranger files a meeting for Saber first, so the list has a line
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth } from './known.mjs'
const J = JSON.stringify
const go = (name, act) => L.run(name, async () => {
  const w = await L.start({ who: 'member', page: 'viewsched' }), p = w.page
  await L.nav(w, 'inputs'); await L.press(w, L.vis(p, '#inListBtn')); await p.waitForTimeout(300); await L.press(w, L.vis(p, '#inNew')); await p.waitForTimeout(400)
  await L.vis(p, '#inpEditType').selectOption({ label: 'Meeting' }); await p.waitForTimeout(300); await L.vis(p, '#inpEditPerson').selectOption({ label: await p.evaluate(() => [...document.querySelector('#inpEditPerson').options].find(o => /^Saber/.test(o.text)).text) }); await p.waitForTimeout(300)
  await L.press(w, p.locator('[data-testid="inpEdCal-day-2026-07-22"]')); await p.waitForTimeout(300); await L.press(w, L.vis(p, '#inpEditSave')); await p.waitForTimeout(700); L.say('form still open: ' + await p.locator('#inpEditSave').isVisible().catch(() => false)); await L.pic(w, 'filed')
  await L.vis(p, '#burger').tap(); await p.waitForTimeout(400); await L.press(w, L.vis(p, '#drawer :text("Logout"), #drawer :text("Log out"), #drawer :text("Sign out")')); await p.waitForTimeout(1200); await L.login(w); await L.nav(w, 'editsched')
  await L.toDate(w, '2026-07-20'); await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); await L.press(w, L.vis(p, '#notifyBell')); await p.waitForTimeout(500)
  L.say('list: ' + J(await p.evaluate(() => document.querySelector('.bell-list')?.innerText || 'no list'))); L.check(await L.held(p) === 'it:0|0|0', 'the bell pressed: list open, caret stays (D4258, D4408)', await L.held(p)); await L.pic(w, 'list-open')
  await act(w)
  await rows(w); await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await histBoth(w, 1, 0); L.say('errors ' + J(w.errs))
})
await Promise.all([
  go('s17-swipe', async w => { const p = w.page, b = await p.locator('.bell-list').boundingBox(); await L.finger(w, L.ln(80, 220, Math.max(Math.round(b.y + b.height + 40), 380))); await L.settled(w); L.check(await L.shownDay(p) === '13/07/2026 day 6' && await L.held(p) === '', 'swiped to Sun 19, the box left', await L.shownDay(p) + ' ' + await L.held(p) + '; list still open: ' + await p.locator('.bell-list').count()); await L.pic(w, 'landed') }),
  go('s17-line', async w => { const p = w.page; const l = p.locator('.bell-list button, .bell-list [role=button], .bell-list li').filter({ hasText: /added|Meeting/ }).first(); await l.tap(); await p.waitForTimeout(900); L.say('went to ' + await p.evaluate(() => window.CURPAGE + ' ' + window.CURWEEK)); await L.pic(w, 'line-pressed'); const s = await rows(w, true); L.check(/VL IN TIME 05:30/.test(s) && !/13-07-2026#0/.test(s), 'the line pressed: words saved on Mon 20', s); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const x = L.vis(p, '#inpEditCancel'); if (await x.isVisible().catch(() => false)) await x.tap(); await p.waitForTimeout(300); if (await p.evaluate(() => window.CURPAGE) !== 'editsched') await L.nav(w, 'editsched') }),
])
