/* b6 (c) a second time, and the roads beside it: does "Save and move" take along a bar nobody opened? */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| red', await k.text('event-problem'), '| amber', await k.text('event-otherrow'), '| green', await k.text('event-outofdate'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note())
const setup = async (k, other = 'Camp') => { await k.war(); await k.make(14, 'Camp', 'free'); await k.press('event-0-2026-07-15', 900); await k.press('event-other', 200); await k.type('event-text', other); await k.press('event-tag-free', 200); await k.press('event-scope-range', 400); await k.date('2026-07-17'); await k.press('event-apply', 900); await state(k, 'before'); await k.pic('before'); await k.open(14) }
const to15 = async k => { await k.press('event-scope-range', 400); await k.date('2026-07-15'); await k.date('2026-07-15'); k.say('picked', await k.text('event-selection')) }
const rest = async (k, d = 21) => {
  await k.pic('ready'); await state(k, 'ready'); await k.press('event-move', 600, 'card'); k.say('CARD', await k.card()); if (!await k.has('event-move-save')) return
  await k.press('event-move-save', 800, 'saved'); await state(k, 'after Save and move'); if (!await k.has('event-move-banner')) return
  await k.land(d); await k.pic('landed'); await state(k, 'landed'); await k.undo(); await state(k, 'one Undo'); await k.pic('undo-1'); await k.undo(); await state(k, 'two Undos'); await k.pic('undo-2'); await k.redo(); await k.redo(); await k.reload(); await k.war(); await state(k, 'RELOADED'); await k.list(); k.say('the list', await k.lines()); await k.pic('list')
}
const jobs = [
  ['own3-again', 'D', async k => { await setup(k); await to15(k); await k.press('event-mode-repeat', 400); await rest(k) }],
  ['own3-phone', 'P', async k => { await setup(k); await to15(k); await k.press('event-mode-repeat', 400); await rest(k) }],
  ['own3-merged', 'D', async k => { await setup(k); await to15(k); await rest(k) }],
  ['own3-kind', 'D', async k => { await setup(k); await k.press('event-tag-work', 300); await to15(k); await k.press('event-mode-repeat', 400); await rest(k) }],
  ['own3-other', 'D', async k => { await setup(k, 'Visit'); await to15(k); await k.press('event-mode-repeat', 400); await rest(k) }],
  ['own3-plainsave', 'D', async k => { await setup(k); await to15(k); await k.press('event-mode-repeat', 400); await k.press('event-apply', 900, 'plain-save'); await state(k, 'plain Save') }],
]
await run(jobs, +(process.env.MOST || 2))
