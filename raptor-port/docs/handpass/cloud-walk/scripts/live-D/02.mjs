import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
export default async k => {
  const m = k.p.mouse
  await m.move(X(22), Y); await m.down(); for (let d = 22; d <= 24; d += .25) { await m.move(X(d), Y); await k.wait(25) } await k.pic('drag-held'); await m.up(); await k.wait(900); await k.pic('drag-let-go'); k.out('up', await k.up()); k.out((await words(k)).slice(-420))
  if ((await k.up()).includes('event-sheet')) { k.out('keys', await k.keys()); await write(k, 'Fair'); await k.pic('fair-typed'); await on(k, 'Save', 'fair-saved', 900) }
  await tap(k, X(16), Y, 'thu16'); k.out('keys', await k.keys()); await write(k, 'Visit'); await on(k, 'Work', 'visit-work'); await k.key('Enter', 900); await k.pic('enter'); k.out('after Enter: up', await k.up()); if ((await k.up()).length) await on(k, 'Save', 'visit-saved', 900)
  await tap(k, X(20), Y, 'mon20'); await on(k, 'Off day', null); await on(k, 'Save', 'off-saved', 900); k.out(await k.grid())
}
