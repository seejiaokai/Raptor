import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await tap(k, 172, 283, 'sv-18-staged'); k.out('bar', await k.text('event-move-banner')); await on(k, 'Confirm', 'sv-landed', 900)
  await on(k, 'Settings', null); await on(k, 'Events…', 'list-again'); k.out((await words(k)).slice(0, 330)); k.out((await see(k)).slice(0, 700))
  const row = (await see(k)).match(/Edit Trip[^@]*@(\d+),(\d+)/); k.out('Trip row', row?.slice(1))
  await tap(k, 365, +row[2], 'trip-x-once'); k.out((await words(k)).slice(0, 400)); await k.wait(600); await tap(k, 365, +row[2], 'trip-x-twice', 400); k.out((await words(k)).slice(0, 400)); k.out((await see(k)).slice(0, 900))
}
