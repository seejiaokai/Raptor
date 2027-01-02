/* b3. "Save and move" refused. Saber, P and D */
import { run } from './ev-lib.mjs'
const place = k => k.p.evaluate(() => Object.fromEntries(['event-move', 'event-apply', 'event-delete', 'event-problem', 'event-otherrow', 'event-sheet'].map(i => { const r = document.querySelector(`[data-testid="${i}"]`)?.getBoundingClientRect(); return [i.replace('event-', ''), r && r.width ? [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10) : null] })))
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| red', await k.text('event-problem'), '| amber', await k.text('event-otherrow'), '| keys', await k.keys(), '| grid', await k.grid(), '| undo', await k.arrow())
/* each refusal: break it, press, read; put it right, press, land; then the reload */
const cases = {
  a: { before: async k => { await k.make(15, 'Rest', 'free', 0); await k.make(15, 'Visit', 'free', 1) }, bad: async k => { await k.press('event-scope-range', 400); await k.date('2026-07-16') }, again: async k => { await k.date('2026-07-14'); await k.date('2026-07-16') }, right: async k => { await k.press('event-scope-day', 400); await k.type('event-text', 'Camp A') } },
  b: { bad: async k => k.type('event-short', '#'), again: async k => k.type('event-short', '#'), right: async k => k.type('event-short', 'CP') },
  c: { bad: async k => { await k.type('event-text', '!!!'); await k.type('event-short', '') }, again: async k => k.type('event-text', '!!!'), right: async k => k.type('event-text', 'Camp A') },
  d: { bad: async k => k.type('event-text', ''), again: async k => { await k.type('event-text', 'x'); await k.type('event-text', '') }, right: async k => k.type('event-text', 'Camp A') },
  e: { bad: async k => { await k.press('event-tag-note', 300); await k.type('event-text', 'PH') }, again: async k => k.type('event-text', 'PH'), right: async k => k.type('event-text', 'Camp A') },
}
const jobs = []
for (const S of ['P', 'D']) for (const [n, c] of Object.entries(cases)) jobs.push(['b3' + n, S, async k => {
  await k.camp(); if (c.before) await c.before(k)
  const g0 = await k.grid(); await k.open(14); await c.bad(k); await state(k, 'made wrong'); const p0 = await place(k)
  await k.press('event-move', 600, 'card'); k.say('CARD', await k.card())
  if (!await k.has('event-move-save')) { k.say('no "Save and move" here'); return }
  await k.press('event-move-save', 800, 'refused'); await state(k, 'AFTER Save and move'); const p1 = await place(k)
  k.say('places before', p0); k.say('places after ', p1); k.say('in sight', await k.over(['event-problem', 'event-apply', 'event-move', 'event-delete'])); k.say('grid as it was:', JSON.stringify(g0) === JSON.stringify(await k.grid()))
  if ((await k.up()).includes('event-move-banner')) { k.say('NOT REFUSED'); await k.pic('not-refused'); await k.press('event-move-cancel', 500); await k.reload(); await k.war(); k.say('reloaded', await k.grid()); await k.open(14); k.say('what it holds', await k.p.evaluate(() => [document.querySelector('[data-testid="event-text"]')?.value, document.querySelector('[data-testid="event-short"]')?.value, document.querySelector('[data-testid="event-sheet"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300)])); await k.pic('what-it-holds'); return }
  await c.again(k); await k.pic('typed-afresh'); await state(k, 'the same made afresh')
  await k.press('event-move', 600); if (await k.has('event-move-ask')) { await k.press('event-move-save', 800, 'refused-again'); await state(k, 'refused a second time') } else await state(k, 'no card the second time')
  await c.right(k); await state(k, 'PUT RIGHT'); await k.pic('put-right'); k.say('places', await place(k))
  await k.press('event-move', 600, 'card-again'); k.say('CARD', await k.card())
  if (await k.has('event-move-save')) await k.press('event-move-save', 800, 'save-and-move'); await state(k, 'saved, the bar'); await k.land(22); await k.pic('landed'); await state(k, 'landed')
  await k.reload(); await k.war(); k.say('RELOADED', await k.grid()); await k.pic('reloaded')
}])
/* refused, then left: a reload shows nothing of it saved */
jobs.push(['b3z', 'P', async k => {
  await k.camp(); await cases.a.before(k); await k.open(14); await k.type('event-text', 'Camp Z'); await cases.a.bad(k); await k.press('event-move', 600); await k.press('event-move-save', 800); await state(k, 'refused'); await k.press('event-cancel', 600); k.say('card', await k.card()); await k.press('discard-go', 700); await k.reload(); await k.war(); k.say('RELOADED after a refusal', await k.grid()); await k.pic('reloaded')
}])
await run(jobs, +(process.env.MOST || 2))
