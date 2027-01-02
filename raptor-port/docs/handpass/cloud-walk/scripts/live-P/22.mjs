import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await tap(k, 201, 77, 'bell-line', 1000); k.out('up', await k.up(), 'where', await k.where()); k.out((await words(k)).slice(-420))
  await on(k, 'Yes · FO', 'answered'); await on(k, 'Save', 'answer-saved', 900); k.out('up', await k.up())
  await tap(k, 371, 24, 'bell-after'); k.out((await words(k)).slice(-260)); await k.raw(200, 600); await k.wait(500); await k.pic('bell-shut'); k.out('up', await k.up())
  await on(k, 'Menu', null); await on(k, 'Logout', 'signed-out', 1500)
}
