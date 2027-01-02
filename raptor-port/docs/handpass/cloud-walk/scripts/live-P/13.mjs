import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await on(k, 'Edit', null).catch(() => 0)
  await tap(k, X(23), 283, 'tap-fair'); await on(k, 'Edit', 'fair-open'); await k.raw(154, 244); await k.wait(300); await k.p.keyboard.press('Control+A'); k.out('keys', await k.keys())
  await write(k, 'Fete'); await on(k, 'Work', 'fair-changed-two'); await on(k, 'Move…', 'fair-card'); k.out('card', await k.card())
  await on(k, 'Save and move', 'fair-save-and-move'); k.out('bar', await k.text('event-move-banner'), 'note', await k.note())
  await on(k, 'AUG', 'august-with-bar', 1200); k.out('bar', await k.text('event-move-banner')); k.out((await words(k)).slice(0, 700))
}
