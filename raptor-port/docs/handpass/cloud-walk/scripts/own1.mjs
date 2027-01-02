/* My own roads, 1: "Save and move" where the change makes the event a public holiday on a day with work filed: the OIL list and the waiting move at once */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| OIL list', await k.text('win-oilday'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note())
const go = async k => { await k.camp(); await k.open(14); await k.press('event-tag-off', 300); await k.press('event-move', 600); k.say('CARD', await k.card()); await k.press('event-move-save', 1000, 'both-up'); await state(k, 'after Save and move'); k.say('what can be reached', await k.over(['event-move-cancel', 'event-0-2026-07-22', 'event-0-2026-07-14'])) }
const byText = async (k, t, lab) => { await k.press(k.p.locator('[data-testid="win-oilday"] button', { hasText: t }).first(), 800, lab) }
const bell = async k => { await k.press('#notifyBell', 800); await k.pic('bell'); k.say('BELL', await k.text('bell-list')); await k.key('Escape', 400) }
const jobs = []
for (const S of ['P', 'D']) {
  jobs.push(['own1-later', S, async k => { await go(k); await byText(k, 'Later', 'later'); await state(k, 'Later pressed'); if (await k.has('event-move-banner')) { await k.land(22); await k.pic('landed'); await state(k, 'landed 22') } await bell(k) }])
  jobs.push(['own1-answer', S, async k => { await go(k); await byText(k, 'Yes', 'yes'); await byText(k, 'Save', 'answered'); await state(k, 'Yes, Save'); if (await k.has('event-move-banner')) { await k.land(22); await k.pic('landed'); await state(k, 'landed 22') } await bell(k); await k.reload(); await k.war(); await state(k, 'RELOADED') }])
  jobs.push(['own1-straight', S, async k => { await go(k); try { await k.press('event-0-2026-07-22', 900) } catch (e) { k.say('could not press 22:', String(e).slice(0, 120)) } if (await k.has('event-move-confirm')) await k.press('event-move-confirm', 1000); await k.pic('landed-with-the-list-up'); await state(k, '22 taken with the list still up'); await k.key('Escape', 600); await state(k, 'Escape'); await k.pic('escape') }])
  jobs.push(['own1-escape', S, async k => { await go(k); await k.key('Escape', 700); await k.pic('escape-1'); await state(k, 'Escape once'); await k.key('Escape', 700); await state(k, 'Escape twice'); await bell(k) }])
}
await run(jobs, +(process.env.MOST || 2))
