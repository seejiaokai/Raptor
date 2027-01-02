import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await tap(k, 180, 283, 'tap-aug-day'); k.out('bar', await k.text('event-move-banner')); k.out((await see(k)).slice(-200))
  await on(k, 'Confirm', 'landed-aug', 900); k.out('up', await k.up())
  await on(k, 'JUL', 'july', 1200); k.out((await words(k)).match(/Event ¦ 1.{0,220}/)?.[0])
  await tap(k, X(16), 283, 'tap-sitevisit'); await on(k, 'Edit', null); await k.raw(154, 627); await k.wait(300); await write(k, 'Nothing'); await on(k, 'Move…', 'sv-card'); await on(k, 'Discard and move', 'sv-discard-and-move')
  await tap(k, X(18), 283, 'sv-18-staged'); k.out('bar', await k.text('event-move-banner')); await on(k, 'Confirm', 'sv-landed', 900); k.out((await words(k)).match(/Event ¦ 1.{0,220}/)?.[0])
}
