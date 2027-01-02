/* b7. Quick second presses, the keys up, a button held. Saber; F, P, D */
import { run } from './ev-lib.mjs'
const val = (k, i) => k.p.evaluate(i => document.querySelector(`[data-testid="${i}"]`)?.value, i)
const state = async (k, lab) => k.say(lab, '| page', await k.where(), '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| name', await val(k, 'event-text'), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note(), '| keys', await k.keys())
const setup = async k => { await k.camp(); await k.open(14); await k.type('event-text', 'Camp A') }
const jobs = []
/* (a) each answer pressed twice, 0.12 s and 0.25 s apart */
const A = {
  move: [async () => {}, 'event-move'],
  save: [async k => k.press('event-move', 600), 'event-move-save'],
  discard: [async k => k.press('event-move', 600), 'event-move-discard'],
  keep: [async k => k.press('event-move', 600), 'event-move-keep'],
  qdisc: [async k => k.press('event-cancel', 600), 'discard-go'],
  qkeep: [async k => k.press('event-cancel', 600), 'discard-stay'],
}
for (const S of ['F', 'D']) for (const [n, [before, sel]] of Object.entries(A)) for (const gap of S === 'F' ? [120, 250] : [120]) jobs.push([`b7a-${n}-${gap}`, S, async k => { await setup(k); await before(k); const g0 = JSON.stringify(await k.grid()); await state(k, 'before'); k.say('at', await k.at(sel)); await k.twice(sel, gap); await k.pic('after-twice'); await state(k, 'after two presses'); k.say('the grid as it was:', g0 === JSON.stringify(await k.grid())); await k.wait(900); await state(k, 'a second later'); await k.reload(); await k.war(); k.say('RELOADED', await k.grid()) }])
/* the grid slid first, so that a free day lies under the finger; the move bar's Cancel under it */
for (const n of ['save', 'discard']) for (const aim of ['day', 'cancel']) jobs.push([`b7s-${n}-${aim}`, 'F', async k => {
  await setup(k); await k.press('event-move', 600); const f = await k.at(A[n][1]); k.say('the button at', f)
  /* the page slid so that the Event row lies under the button; the box moved by its title so that the button lies over the bar's Cancel */
  if (aim === 'day') { await k.press('event-move-keep', 400); k.say('slid', await k.p.evaluate(y => { const e = document.querySelector('[data-testid="event-1-2026-07-14"]'), b = scrollY, r = e.getBoundingClientRect(); scrollBy(0, r.top + r.height / 2 - y); return [b, scrollY, Math.round(e.getBoundingClientRect().top), 'wanted', Math.round(y)] }, f.y)); await k.wait(400); await k.press('event-move', 600) }
  else { await k.press('event-move-keep', 400); await k.p.evaluate(() => 0) ; await k.press('event-move', 600) }
  await k.pic('before'); const g = await k.at(A[n][1]); await k.raw(g.x, g.y); await k.wait(120); k.say('what comes up under', await k.p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('[data-testid]')?.dataset.testid || e?.className }, [g.x, g.y]))
  const bar = await k.has('event-move-cancel') ? await k.L('event-move-cancel').boundingBox() : null; k.say('the bar\'s Cancel stands at', bar)
  if (aim === 'cancel' && bar) { await k.raw(bar.x + bar.width / 2, bar.y + bar.height / 2); k.say('(the second press moved onto Cancel, 0.12 s after)') } else await k.raw(g.x, g.y)
  await k.wait(800); await k.pic('after'); await state(k, 'after') }])
/* (b) the Holidays form, from AWAY with "camp" */
const B = {
  save: async k => { await k.hol('2026-07-14'); await k.type('hol-name', 'Camp H'); return 'hol-save' },
  qdisc: async k => { await k.hol('2026-07-14'); await k.type('hol-name', 'Camp H'); await k.press('hol-save', 700); k.say('the question', await k.card()); return 'discard-go' },
  del: async k => { await k.hol('2026-07-14'); return 'hol-delete' },
}
for (const [n, f] of Object.entries(B)) for (const gap of [120, 250]) jobs.push([`b7b-${n}-${gap}`, 'F', async k => { await k.camp(); await k.away(); await k.holidays(); const sel = await f(k); await k.pic('before'); await state(k, 'before'); await k.twice(sel, gap); await k.pic('after-twice'); await state(k, 'after two presses'); k.say('card', await k.card(), 'the lines', await k.lines()) }])
/* (c) P, the keys up */
const keysWorld = { keys: true }
const C = { x: ['event-cancel', ['discard-stay', 'discard-go']], undo: ['#undoBtn', ['discard-stay', 'discard-go']], move: ['event-move', ['event-move-keep', 'event-move-save', 'event-move-discard']] }
for (const [n, [sel, answers]] of Object.entries(C)) for (const a of answers) jobs.push([`b7c-${n}-${a}`, 'P', async k => {
  await k.camp(); await k.open(14); await k.press('event-text', 200); await k.p.keyboard.type('s'); await k.keysUp(440); await k.pic('keys-up'); k.say('reach with the keys up', await k.over([sel, 'event-text', 'event-apply'])); await k.press(sel, 700, 'card')
  const r = await k.p.evaluate(ids => ids.map(i => { const e = document.querySelector(`[data-testid="${i}"]`), b = e?.getBoundingClientRect(); return b && b.width ? `${i}: ${Math.round(b.top)}-${Math.round(b.bottom)}${b.bottom <= 440 && b.top >= 0 ? ' above the keys' : ' UNDER THE KEYS'}` : i + ': none' }), ['discard-card', 'event-move-ask', ...answers]); k.say('where the card stands (keys at 440)', r)
  await k.press(a, 800, 'answered'); await state(k, 'answered ' + a); const b = await k.has('event-text') ? await k.L('event-text').boundingBox() : null; k.say('his box', b && [Math.round(b.y), Math.round(b.y + b.height)], b && b.y >= 0 && b.y + b.height <= 440 ? 'in sight' : '', await k.over(['event-text'])) }, keysWorld])
jobs.push(['b7c-hol', 'P', async k => { await k.camp(); await k.away(); await k.holidays(); await k.hol('2026-07-14'); await k.press('hol-name', 200); await k.p.keyboard.type('s'); await k.keysUp(440); await k.pic('keys-up'); await k.press('hol-save', 700, 'card'); k.say('CARD', await k.card(), await k.p.evaluate(() => { const b = document.querySelector('[data-testid="discard-card"]')?.getBoundingClientRect(); return b && [Math.round(b.top), Math.round(b.bottom), b.top >= 0 && b.bottom <= 440 ? 'above the keys' : 'UNDER THE KEYS'] })); await k.press('discard-stay', 700, 'keep'); await state(k, 'Keep editing'); k.say('the form', await val(k, 'hol-name'), await k.over(['hol-name', 'hol-save', 'event-text'])); await k.press('hol-save', 700); await k.press('discard-go', 900, 'discarded'); await state(k, 'Discard'); k.say('lines', await k.lines()) }, keysWorld])
/* (d) D, a button held */
for (const where of ['title', 'box', 'day', 'enter']) jobs.push([`b7d-${where}`, 'D', async k => {
  await setup(k); await state(k, 'set up'); const m = k.p.mouse
  const spot = where === 'day' ? (() => k.p.evaluate(() => { for (const e of document.querySelectorAll('[data-testid^="event-1-2026-07"]')) { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && !t.closest('[data-testid="event-sheet"]') && r.left > 250 && r.left < innerWidth - 50) return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: t.className + ' over ' + e.dataset.testid } } }))() : k.p.evaluate(w => { const s = document.querySelector('[data-testid="event-sheet"]'), b = document.querySelector('[data-testid="event-text"]').getBoundingClientRect(), r = s.getBoundingClientRect(); return w === 'box' ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : { x: r.left + 60, y: r.top + 28 } }, where === 'box' ? 'box' : 'title')
  const s = await spot; k.say('held on', where, s)
  if (where === 'enter') await k.L('event-move').focus()
  await m.move(s.x, s.y); await m.down(); await k.wait(200)
  if (where === 'enter') { await k.L('event-move').focus(); await k.key('Enter', 600); await k.pic('held-enter'); await state(k, 'held, Enter on Move…'); k.say('card', await k.card()); await m.up(); await k.wait(500); await state(k, 'let go'); await k.pic('let-go'); return }
  await k.key('Escape', 500); await k.pic('held-escape'); await state(k, 'held, Escape'); await m.up(); await k.wait(500); await k.pic('let-go'); await state(k, 'let go'); await k.key('Escape', 500); await k.pic('escape-again'); await state(k, 'Escape again'); k.say('card', await k.card()) }])
await run(jobs, +(process.env.MOST || 2))
