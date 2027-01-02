import { see, words, on, tap, write } from '../plain.mjs'
export default async k => {
  await tap(k, 191, 284, 'tap-event1-thu16')
  k.out(await words(k)); k.out(await see(k))
}
