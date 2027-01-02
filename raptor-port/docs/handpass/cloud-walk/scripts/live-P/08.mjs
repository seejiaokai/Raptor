import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await on(k, '24', 'fair-to24'); k.out((await words(k)).slice(-60)); await on(k, 'Save', 'fair-saved', 900)
  await on(k, 'Settings', 'gear'); k.out((await words(k)).slice(-900))
  await on(k, 'Events…', 'events-list'); k.out((await words(k)).slice(-900)); k.out((await see(k)).slice(-900))
}
