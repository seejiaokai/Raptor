/* b7 (a), the last line: two quick presses at ONE place, with the move bar's Cancel, or a free day, brought under the finger beforehand. The event window is dragged by its title, as a finger drags it. */
import { run } from './ev-lib.mjs'
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note())
const centre = (k, s) => k.p.evaluate(s => { const r = document.querySelector(`[data-testid="${s}"]`)?.getBoundingClientRect(); return r && { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }, s)
/* a finger's drag, by Chrome's own touch */
const drag = async (k, from, to) => { const c = await k.p.context().newCDPSession(k.p), t = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] }); await t('touchStart', from); for (let i = 1; i <= 12; i++) { await t('touchMove', { x: from.x + (to.x - from.x) * i / 12, y: from.y + (to.y - from.y) * i / 12 }); await k.wait(20) } await t('touchEnd'); await k.wait(500) }
const jobs = []
for (const [n, sel] of [['save', 'event-move-save'], ['discard', 'event-move-discard']]) for (const gap of [120, 250]) {
  jobs.push([`b7s2-${n}-cancel-${gap}`, 'F', async k => {
    await k.camp(); await k.open(14); await k.type('event-text', 'Camp A'); await k.press('event-move', 600); const b = await centre(k, sel); await k.press('event-move-keep', 500)
    /* the bar's Cancel stands at 335, 831 on this size */
    const s = await k.L('event-sheet').boundingBox(), from = { x: s.x + 90, y: s.y + 32 }; await drag(k, from, { x: from.x + 335 - b.x, y: from.y + 831 - b.y }); await k.pic('dragged'); await k.press('event-move', 600).catch(e => k.say('Move… out of reach:', String(e).slice(0, 90)))
    k.say('the button now at', await centre(k, sel)); await k.pic('card'); if (!await k.has('event-move-ask')) return
    k.say('under the second press', await k.twice(sel, gap)); await k.pic('after-twice'); k.say('the Cancel at', await centre(k, 'event-move-cancel')); await state(k, 'after two presses') }])
  jobs.push([`b7s2-${n}-day-${gap}`, 'F', async k => {
    await k.camp(); await k.open(14); await k.type('event-text', 'Camp A'); await k.press('event-move', 600); const b = await centre(k, sel); await k.press('event-move-keep', 500); const d = await centre(k, 'event-0-2026-07-08')
    const s = await k.L('event-sheet').boundingBox(), from = { x: s.x + 90, y: s.y + 32 }; await drag(k, from, { x: from.x, y: from.y + d.y - b.y }); await k.pic('dragged'); await k.press('event-move', 600).catch(e => k.say('Move… out of reach:', String(e).slice(0, 90)))
    k.say('the button now at', await centre(k, sel), 'the free day at', d); await k.pic('card'); if (!await k.has('event-move-ask')) return
    k.say('under the second press', await k.twice(sel, gap)); await k.pic('after-twice'); await state(k, 'after two presses') }])
}
await run(jobs, +(process.env.MOST || 2))
