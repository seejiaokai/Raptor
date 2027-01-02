import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
export default async k => {
  k.out('up', await k.up()); const m = k.p.mouse
  await m.move(X(22), Y); await m.down(); for (let d = 22; d <= 24; d += .25) { await m.move(X(d), Y); await k.wait(25) } await m.up(); await k.wait(900)
  await on(k, 'Type a name…', null, 200); await write(k, 'Fair'); await on(k, 'Save', 'fair-saved2', 900)
  await tap(k, X(16), Y, 'thu16-again'); k.out('keys after a plain press on an empty day', await k.keys()); if (await k.keys() === 'on nothing') await on(k, 'Type a name…', null, 200); await write(k, 'Visit'); await on(k, 'Work', 'visit-work'); await k.key('Enter', 900); k.out('after Enter with the keys on Work: up', await k.up()); if ((await k.up()).length) await on(k, 'Save', 'visit-saved', 900)
  await tap(k, X(20), Y, 'mon20'); await on(k, 'Off day', null); await on(k, 'Save', 'off-saved', 900); k.out(await k.grid())
  await on(k, 'Settings', 'gear'); await on(k, 'Events…', 'events'); await on(k, '＋ Event', 'plus'); k.out((await see(k)).slice(-900))
}
