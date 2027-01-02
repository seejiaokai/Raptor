import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
const rows = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-types-sheet"] input')].map(e => e.value).join(' | '))
export default async k => {
  /* deleted in the event window itself, then taken back by the note */
  await tap(k, X(18), Y, 'tap-trip3'); await on(k, 'Edit', null, 900); await on(k, 'Delete', 'delete-pressed', 900); k.out('up', await k.up(), await k.card(), (await words(k)).slice(-120));
  if ((await k.up()).includes('event-sheet')) { k.out('the foot', (await see(k)).slice(-250)); await on(k, 'Delete', 'delete-again', 700).catch(e => k.out(String(e))) }
  k.out('up', await k.up(), await k.grid()); await k.pic('after-delete'); k.out('note', await k.note(), (await words(k)).slice(-80))
  if ((await words(k)).slice(-80).includes('Undo')) await on(k, 'Undo', 'delete-undone', 900); k.out(await k.grid(), 'note', await k.note())
}
