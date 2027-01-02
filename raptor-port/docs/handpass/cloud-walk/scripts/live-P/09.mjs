import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await on(k, '＋ Event', 'list-plus'); k.out((await words(k)).slice(-700)); k.out((await see(k)).slice(-1100))
}
