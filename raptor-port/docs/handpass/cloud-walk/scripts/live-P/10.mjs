import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  /* two from the list: a new one over 27-28 July, and a No Leave on 30 July; one change of mind half way */
  await on(k, 'Type a name…', null, 200); await write(k, 'Trip'); await on(k, '27', null); await on(k, '28', 'trip-27-28'); await on(k, 'Save', 'trip-saved', 900); k.out('list after', (await words(k)).slice(0, 500))
  await on(k, '＋ Event', 'plus2'); await on(k, 'No Leave', null); await on(k, '30', 'noleave-30'); await on(k, '✕', 'changed-my-mind'); k.out('after ✕', (await words(k)).slice(-120))
  await on(k, 'Keep editing', 'kept'); await on(k, 'Save', 'noleave-saved', 900); k.out('list after', (await words(k)).slice(0, 500))
  /* rename Visit */
  await on(k, 'Edit Visit, Thu 16 Jul', 'pencil-visit'); k.out((await see(k)).slice(-500))
}
