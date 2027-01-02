import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await on(k, 'Keep editing', 'kept2'); await k.raw(154, 627); await k.wait(400); await write(k, 'Site visit'); await k.pic('typed-site-visit'); await on(k, 'Save', 'renamed2', 900); k.out('list', (await words(k)).slice(0, 160))
  await on(k, '✕', 'list-closed2'); k.out('up', await k.up())
  await tap(k, X(27), 283, 'tap-trip'); k.out((await words(k)).slice(-120))
  await on(k, 'Edit', 'trip-open'); await on(k, 'Move…', 'trip-move'); k.out('bar', await k.text('event-move-banner'))
  await on(k, 'Cancel', 'trip-cancelled')
}
