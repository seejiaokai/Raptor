import { see, words, on, tap, write } from '../plain.mjs'
const X = d => Math.round(118 + 20.8 * (d - 15))
export default async k => {
  await on(k, '✕', 'close-wrong-day')
  await tap(k, X(16), 283, 'thu16')
  await on(k, 'Other…', 'other')
  await k.raw(154, 742); await k.wait(200); k.out('keys', await k.keys())
  k.out((await words(k)).slice(-400))
}
