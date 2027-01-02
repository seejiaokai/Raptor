/* My own roads, 2: the waiting move and the card on other roads */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| page', await k.where(), '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note(), '| keys', await k.keys())
const go = async k => { await k.camp(); await k.open(14); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800) }
const jobs = []
/* while the move waits: the keys' own Undo; a tab; a person's day; the gear; the bell; another leave period */
for (const S of ['P', 'D']) jobs.push(['own2-waiting', S, async k => {
  await go(k); await k.press('lw-tab-balances', 800, 'balances'); await state(k, 'Balances pressed with the move waiting'); await k.press('lw-tab-grid', 800); await state(k, 'back on Grid')
  if (!(await k.has('event-move-banner'))) { await k.open(14); await k.type('event-text', 'Camp B'); await k.press('event-move', 600); await k.press('event-move-save', 800) }
  await k.press(k.p.locator('[data-testid="cell-ammo-2026-07-10"]'), 800, 'a-mans-day'); await state(k, 'a man’s day pressed with the move waiting')
  if (!(await k.has('event-move-banner'))) { await k.key('Escape'); await k.open(14); await k.type('event-text', 'Camp C'); await k.press('event-move', 600); await k.press('event-move-save', 800) }
  await k.key('Control+Z', 900); await k.pic('ctrl-z'); await state(k, 'Ctrl+Z with the move waiting')
}])
jobs.push(['own2-period', 'P', async k => { await go(k); await k.L('war-picker').selectOption({ label: 'JAN - DEC 27' }); await k.wait(1200); await k.pic('period'); await state(k, 'another period with the move waiting'); await k.L('war-picker').selectOption({ label: 'JAN - DEC 26' }); await k.wait(1200); await state(k, 'back') }])
/* one change of capitals, and letters alone */
jobs.push(['own2-capitals', 'P', async k => { await k.camp(); await k.open(14); await k.type('event-text', 'CAMP'); await k.press('event-move', 600, 'card'); k.say('CARD', await k.card()); await k.press('event-move-save', 800); await k.land(22); await k.reload(); await k.war(); await k.open(22); k.say('it reads', await k.p.evaluate(() => document.querySelector('[data-testid="event-text"]').value)) }])
/* a long name, on the smallest phone and sideways: is every button of the card in reach? */
for (const S of ['N', 'S']) jobs.push(['own2-long', S, async k => { await k.camp(); await k.open(14); await k.type('event-text', 'Annual squadron visit and open house for the families of the whole squadron'); await k.press('event-tag-work', 300); k.say('the box took', await k.p.evaluate(() => document.querySelector('[data-testid="event-text"]').value)); await k.press('event-move', 600); await k.press('event-move-save', 800); await k.land(13); await state(k, 'landed 13'); await k.open(13); await k.type('event-text', 'Short'); await k.press('event-move', 700, 'card'); k.say('CARD', await k.card()); k.say('in reach', await k.over(['event-move-save', 'event-move-discard', 'event-move-keep'])); await k.press('event-move-keep', 500); await state(k, 'kept') }])
/* the card up, the window made smaller and larger again */
jobs.push(['own2-resize', 'D', async k => { await k.camp(); await k.open(14); await k.type('event-text', 'Camp A'); await k.press('event-move', 600); await k.p.setViewportSize({ width: 1000, height: 560 }); await k.wait(600); await k.pic('smaller'); await state(k, 'smaller'); k.say('in reach', await k.over(['event-move-save', 'event-move-discard', 'event-move-keep'])); if (await k.has('event-move-keep')) await k.press('event-move-keep', 500); await state(k, 'kept') }])
/* Event 2's event, saved and moved, then tapped on Event 1's row */
jobs.push(['own2-row2', 'P', async k => { await k.war(); await k.make(14, 'Fair', 'work', 1); await k.open(14, 1); await k.type('event-text', 'Fest'); await k.press('event-move', 600); await k.press('event-move-save', 800); await k.press('event-0-2026-07-13', 700); await k.pic('row-1-tapped'); await state(k, 'tapped on the Event 1 row'); if (await k.has('event-move-confirm')) await k.press('event-move-confirm', 800); await k.pic('landed'); await state(k, 'landed') }])
await run(jobs, +(process.env.MOST || 2))
