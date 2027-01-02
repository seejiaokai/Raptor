import { see, words, on, tap, write } from '../plain.mjs'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await on(k, 'Type a name…', null, 200); await write(k, 'Visit')
  await on(k, 'Work', 'visit-work'); await on(k, 'Save', 'visit-saved', 900)
  await tap(k, X(20), 283, 'mon20'); await on(k, 'Off day', 'offday-preset'); await on(k, 'Save', 'offday-saved', 900)
  await tap(k, X(22), 283, 'wed22'); await on(k, 'Type a name…', null, 200); await write(k, 'Fair'); await on(k, 'A range', 'fair-range')
  k.out((await words(k)).slice(-600)); k.out(await see(k))
}
