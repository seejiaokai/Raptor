import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
export default async k => {
  await on(k, 'Type a name…', null, 200); await write(k, 'Trip'); await on(k, '27', null); await on(k, '28', null); await on(k, 'Save', 'trip-saved', 900)
  await on(k, '＋ Event', null); await on(k, 'No Leave', null); await on(k, '30', null); await k.raw(1300, 700); await k.wait(600); await k.pic('pressed-outside'); k.out('a press outside with something not saved', await k.card()); await on(k, 'Keep editing', null); await on(k, 'Save', 'noleave-saved', 900); k.out((await words(k)).slice(-400))
  /* the rename, by the list's pencil */
  await on(k, 'Edit Visit, Thu 16 Jul', 'pencil'); k.out('keys', await k.keys()); await on(k, 'Visit', null, 200).catch(() => 0); await k.raw(720, 618); k.out((await see(k)).match(/\[box "Visit"[^|]*/)?.[0])
}
