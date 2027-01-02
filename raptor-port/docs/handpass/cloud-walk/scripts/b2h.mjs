/* b2 (a) again: the press beside the card on a day of the grid that is truly in sight (22 Jul lay off the phone's screen, and under the event window on the computer); b4 (c) on the phone in Chrome */
import { run } from './ev-lib.mjs'
const val = k => k.p.evaluate(() => document.querySelector('[data-testid="event-text"]')?.value)
const jobs = []
for (const [S, cell] of [['P', 'event-1-2026-07-05'], ['D', 'event-1-2026-07-30'], ['D', 'event-1-2026-07-03']]) jobs.push([`b2h-${cell.slice(-2)}`, S, async k => {
  await k.camp(); await k.open(14); await k.type('event-text', 'Camp A'); await k.press('event-move', 600); k.say('what lies over that day', await k.over([cell])); await k.poke(cell, 100); await k.pic('grid-at-once'); await k.wait(700); await k.pic('grid'); k.say('up', await k.up(), 'name', await val(k), 'keys', await k.keys(), 'grid', await k.grid())
}])
for (const [n, x, y] of [['toolbar', 255, 172], ['gutter', 3, 600], ['between', 200, 95]]) jobs.push([`b4c3-${n}`, 'F', async k => {
  await k.camp(); await k.open(14); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800); k.say('there lies', await k.p.evaluate(([x, y]) => String(document.elementFromPoint(x, y)?.className), [x, y])); await k.raw(x, y); await k.wait(800); await k.pic('pressed'); k.say('up', await k.up(), 'bar', await k.text('event-move-banner')); await k.raw(x, y); await k.wait(800); k.say('pressed again: up', await k.up())
}])
await run(jobs, +(process.env.MOST || 2))
