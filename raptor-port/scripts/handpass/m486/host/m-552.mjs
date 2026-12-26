// m-552 v1 (chat 552, 23 Dec 26) - the host's look at the squadron list opened with the caret in a schedule box, after main's
// press rule (pull request 1031) came in: one press opens it, the typed time is saved, the arrows walk the list, a pick goes
// there and the time stands on coming back; the bell and Undo from a box too. Presses only. On a reserved port:
//   SIZES=d,p WALK_PORT=<port> WALK_BROWSERS=1 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-552.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, go } = L
let bad = 0
const is = (name, got, want) => { const ok = J(got) === J(want); if (!ok) bad++; say(ok ? 'PASS' : 'FAIL', name, '| got', J(got), ok ? '' : '| want ' + J(want)) }
const BOX = '#eWeek .day[data-day="0"] [data-txt="ff:0.0.0.to"]'
const focus = s => s.page.evaluate(() => { const a = document.activeElement; return a?.closest('#sqnMenu') ? 'row ' + a.dataset.unit : a?.id || a?.tagName })
const ring = s => s.page.evaluate(() => getComputedStyle(document.querySelector('#sqnMenuBtn .mark')).outlineStyle)
const open = s => s.page.locator('#sqnMenu').count()
for (const z of (process.env.SIZES || 'd,p').split(',')) {
  const phone = z === 'p'
  const s = await L.open({ phone, clock: L.WED }); s.phone = phone
  const press = q => phone ? s.page.locator(q).filter({ visible: true }).first().tap() : s.page.locator(q).filter({ visible: true }).first().click()
  try {
    await L.signIn(s, process.env.WHO || 'saber'); await go(s, 'editsched'); await sleep(700)
    const box = s.page.locator(BOX).first(); await box.scrollIntoViewIfNeeded(); await sleep(300)
    const was = (await box.textContent()).trim(); say('box was', was)
    const type = async v => { await press(BOX); await sleep(200); await s.page.keyboard.press('Control+a'); await s.page.keyboard.type(v); await sleep(150) }
    await type('1333'); is(z + ' the caret is in the box', await s.page.evaluate(q => document.activeElement === document.querySelector(q), BOX), true)
    if (await s.page.locator('#sqnMenuBtn').filter({ visible: true }).count()) {
      await press('#sqnMenuBtn'); await sleep(500)
      is(z + ' one press opens the list', await open(s), 1); is(z + ' the time is saved', (await box.textContent()).trim(), '13:33')
      say('focus', await focus(s)); is(z + ' no ring on the number', await ring(s), 'none'); await shot(s, z + '-1-list-open')
      if (!phone) {
        is(z + ' the number does not take the keys', await focus(s), 'BODY')
        await s.page.keyboard.press('ArrowDown'); await sleep(300); const f = await focus(s)
        is(z + ' the arrow goes into the list', /^row /.test(f), true); say('focus', f); await shot(s, z + '-2-arrow')
        await s.page.keyboard.press('Escape'); await sleep(300); is(z + ' Escape closes it, the keys back on the number', [await open(s), await focus(s)], [0, 'sqnMenuBtn'])
        await press('#sqnMenuBtn'); await sleep(300)
      }
      const other = await s.page.locator('#sqnMenu .sqm-row:not([aria-checked="true"])').first().getAttribute('data-unit')
      await press(`#sqnMenu .sqm-row[data-unit="${other}"]`); await sleep(900); say('picked', other, 'page', await s.page.evaluate(() => document.querySelector('#eWeek')?.dataset.unit)); await shot(s, z + '-3-other-squadron')
      await press('#sqnMenuBtn'); await sleep(400); await press('#sqnMenu .sqm-row[data-unit="u142"]'); await sleep(900); await go(s, 'editsched'); await sleep(600)
      is(z + ' back on 142 the time stands', (await s.page.locator(BOX).first().textContent()).trim(), '13:33')
    } else say('no squadron number in the bar at this size')
    await s.page.locator(BOX).first().scrollIntoViewIfNeeded(); await type('1344')
    await press('#notifyBell'); await sleep(500); is(z + ' the bell opens on one press', await s.page.locator('[data-testid="bell-list"], .belllist, #bellList').count() > 0, true); await shot(s, z + '-4-bell')
    await s.page.keyboard.press('Escape'); await sleep(300)
    const u = await s.page.locator('#undoBtn').filter({ visible: true }).count() ? '#undoBtn' : '#dkUndo'
    if (await s.page.locator(u).filter({ visible: true }).count()) { await press(u); await sleep(700); is(z + ' Undo takes back the last typing alone', (await s.page.locator(BOX).first().textContent()).trim(), '13:33'); await shot(s, z + '-5-undo') }
  } catch (e) { bad++; say('ERROR', z, e.message.split('\n')[0]); await shot(s, z + '-error').catch(() => {}) }
  say(z, 'errs', J(s.errs)); if (s.errs.length) bad++; await L.done(s)
}
say(bad ? 'LOOK: ' + bad + ' WRONG' : 'LOOK: ALL PASS')
await L.closeAll(); await finishWalk(bad ? 1 : 0)
