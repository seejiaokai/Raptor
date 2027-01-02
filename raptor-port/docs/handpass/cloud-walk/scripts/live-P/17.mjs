import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  k.out('the note after a while', await k.has('events-undo'))
  if (!(await words(k)).includes('Undo')) { await k.pic('note-gone'); await tap(k, 365, 234, 'fete-x-once'); await k.wait(500); await tap(k, 365, 234, 'fete-x-twice', 400) }
  await on(k, 'Undo', 'delete-taken-back', 900); k.out((await words(k)).slice(0, 330))
  await on(k, 'Edit presets', 'presets'); k.out((await words(k)).slice(0, 900)); k.out((await see(k)).slice(0, 1800))
}
