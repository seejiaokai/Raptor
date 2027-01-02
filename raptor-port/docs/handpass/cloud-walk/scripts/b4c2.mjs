/* b4 (c) again: the move waiting, then a press on parts of the page that hold nothing; each spot in a fresh world. And "Delete" with something not saved (the owner's second thing). */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note())
const kind = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid^="event-tag-"]')].filter(e => /true/.test(e.getAttribute('aria-pressed') || '') || /\bon\b/.test(e.className)).map(e => e.textContent))
const spots = { P: { toolbar: [255, 172], gutter: [3, 600], names: [43, 300] }, D: { toolbar: [800, 162], gutter: [6, 600], names: [85, 528] } }
const jobs = []
for (const S of ['P', 'D']) {
  for (const [n, [x, y]] of Object.entries(spots[S])) jobs.push([`b4c2-${n}`, S, async k => {
    await k.camp(); await k.open(14); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800)
    k.say('what lies at the spot', await k.p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && [e.tagName, String(e.className).slice(0, 60), e.dataset.testid, (e.innerText || '').slice(0, 40)] }, [x, y]))
    await k.raw(x, y); await k.wait(80); await k.pic('pressed-at-once'); await k.wait(700); await k.pic('pressed'); await state(k, `pressed at ${n}`)
    if (await k.has('event-move-banner') && S === 'D') { await k.p.mouse.click(x, y, { button: 'right' }); await k.wait(600); await k.pic('right-click'); await state(k, 'a right click there') }
    k.say(await k.has('event-move-banner') ? 'THE MOVE STILL WAITS' : 'the move is over'); if (await k.has('event-move-banner')) await k.press('event-move-cancel', 600)
    await k.open(14); k.say('Camp is', await kind(k)); await k.press('event-cancel', 500); await k.undo(); await k.open(14); k.say('after one Undo', await kind(k)) }])
  jobs.push([`del-unsaved`, S, async k => {
    await k.camp(); await k.open(14); await k.type('event-text', 'Camp A'); await k.press('event-tag-work', 300); await k.press('event-delete', 800, 'delete-unsaved'); await state(k, 'Delete with two things not saved'); k.say('CARD', await k.card())
    if (await k.has('discard-stay')) { await k.press('discard-stay', 600); await state(k, 'kept') } await k.undo(); await state(k, 'Undo'); await k.pic('undone'); if (await k.has('event-0-2026-07-14') && !(await k.up()).length) { await k.open(14); k.say('it comes back as', await k.p.evaluate(() => document.querySelector('[data-testid="event-text"]').value), await kind(k)) } }])
}
await run(jobs, +(process.env.MOST || 2))
