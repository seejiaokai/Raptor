import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await on(k, 'Visit', null, 200).catch(() => k.raw(154, 627)); await k.raw(154, 627); await k.wait(200); await write(k, 'Site visit'); await on(k, 'Save', 'renamed', 900); k.out('list', (await words(k)).slice(0, 160))
  await on(k, '✕', 'list-closed'); k.out('where', await k.up())
  /* move one not touched: Trip, tapped on the grid */
  await tap(k, X(27), 283, 'tap-trip'); k.out((await words(k)).slice(-120))
  await on(k, 'Edit', 'trip-open'); await on(k, 'Move…', 'trip-move'); k.out((await words(k)).slice(-200)); k.out('bar', await k.text('event-move-banner'))
  await on(k, 'Cancel', 'trip-cancelled')
}
