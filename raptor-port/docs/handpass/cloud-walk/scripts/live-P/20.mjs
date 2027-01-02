import { see, words, on, tap, write } from '../plain.mjs?3'
export default async k => {
  await on(k, 'Done', 'presets-done'); k.out('up', await k.up())
  await on(k, '✕', 'list-closed3'); k.out('up', await k.up())
  await tap(k, 151, 283, 'fri17'); await on(k, 'PH', 'ph'); await on(k, 'Save', 'ph-saved', 1200); k.out('up', await k.up()); k.out((await words(k)).slice(-1500)); k.out((await see(k)).slice(-1200))
}
