/* b5 (e) again: 16 to 18 Jul truly picked (16, 16 again so that it stands alone, then 18), one bar; and what an OIL answer given for the old day leaves behind once the holiday is moved */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note())
await run([
  ['b5e2', 'D', async k => { await k.camp(); await k.open(14); await k.press('event-scope-range', 400); for (const d of [16, 16, 18]) { await k.date('2026-07-' + d); k.say('pressed', d, '→', await k.text('event-selection')) } await k.pic('picked'); await k.press('event-move', 600, 'card'); k.say('CARD', await k.card()); await k.press('event-move-save', 800, 'saved'); await state(k, 'saved'); await k.land(21); await k.pic('landed'); await state(k, 'landed 21'); await k.reload(); await k.war(); await state(k, 'RELOADED'); await k.list(); k.say('the Events list', await k.lines()); await k.pic('list') }],
  ['own1-trace', 'D', async k => {
    await k.camp(); await k.open(14); await k.press('event-tag-off', 300); await k.press('event-move', 600); await k.press('event-move-save', 1000)
    await k.press(k.p.locator('[data-testid="win-oilday"] button', { hasText: 'Yes' }).filter({ hasText: 'HO' }).first(), 400); await k.press(k.p.locator('[data-testid="win-oilday"] button', { hasText: 'Save' }).first(), 800); await k.pic('answered'); await state(k, 'answered for 14 Jul')
    await k.land(22); await state(k, 'landed'); await k.press(k.p.locator('[data-testid="win-oilday"] button', { hasText: 'Later' }).first(), 700)
    await k.press('lw-tab-oil', 1000).catch(() => 0); await k.pic('the-oil-tab'); k.say('OIL tab', (await k.p.evaluate(() => document.querySelector('.page.on')?.innerText.replace(/\s+/g, ' ')))?.match(/.{0,200}Saint.{0,160}/)?.[0]); await k.press('lw-tab-grid', 800)
    for (let i = 0; i < 4; i++) { await k.undo(); await state(k, 'Undo ' + (i + 1)); await k.pic('undo-' + (i + 1)) }
  }],
], +(process.env.MOST || 2))
