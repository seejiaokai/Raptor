import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
export default async k => {
  const nameBox = async v => { const m = (await see(k)).match(/\[box "[^"]*"\] Type a name…\s*@(\d+),(\d+)/); await k.raw(+m[1], +m[2]); await k.wait(250); await write(k, v) }
  await nameBox('Site visit'); await on(k, 'Save', 'renamed', 900); await on(k, '✕', 'list-shut'); k.out('up', await k.up())
  await tap(k, X(27), Y, 'tap-trip'); await on(k, 'Edit', null, 900); await on(k, 'Move…', 'trip-bar'); k.out(await k.text('event-move-banner')); await on(k, 'Cancel', 'trip-cancel'); k.out('after Cancel', await k.grid())
  await tap(k, X(27), Y, 'tap-trip2'); await on(k, 'Edit', null, 900); await on(k, 'Move…', null); await tap(k, X(18), Y, 'trip-on-18', 900); k.out('up', await k.up(), await k.grid())
  await tap(k, X(23), Y, 'tap-fair'); await on(k, 'Edit', null, 900); await nameBox('Fete'); await on(k, 'Work', null); await on(k, 'Move…', 'fair-card'); k.out(await k.card()); await on(k, 'Save and move', 'fair-saved-bar'); await tap(k, 732, Y, 'fair-4-aug', 900); k.out('up', await k.up(), await k.grid(), await k.grid('2026-08'))
  await tap(k, X(16), Y, 'tap-sv'); await on(k, 'Edit', null, 900); await nameBox('Nothing'); await on(k, 'Move…', 'sv-card'); k.out(await k.card()); await on(k, 'Discard and move', 'sv-bar'); await tap(k, X(24), Y, 'sv-on-24', 900); k.out('up', await k.up(), await k.grid())
}
