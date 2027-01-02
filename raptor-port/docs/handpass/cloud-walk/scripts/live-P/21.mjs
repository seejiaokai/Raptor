import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await on(k, 'No', 'oil-no-then-mind-changed'); await on(k, 'Later', 'oil-later'); k.out('up', await k.up(), await k.card())
  await k.pic('after-later'); k.out((await words(k)).slice(-500))
  if (!(await k.up()).length) { await on(k, 'Notifications', 'bell').catch(async () => tap(k, 371, 24, 'bell')); k.out((await words(k)).slice(-900)); k.out((await see(k)).slice(-900)) }
}
