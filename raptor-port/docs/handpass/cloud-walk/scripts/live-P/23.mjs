import { see, words, on, tap, write } from '../plain.mjs?3'
const slide = async (k, by) => { await k.p.evaluate(by => { const t = document.querySelector('.mx-wrap'); t.scrollLeft += by }, by); await k.wait(600) }
const look = async (k, who) => {
  await on(k, 'Menu', null); await on(k, 'Leave War', null, 1500); await on(k, 'JUL', `${who}-july-start`, 1200); await slide(k, 290); await k.pic(`${who}-july`); k.out(who, await k.grid()); await on(k, 'AUG', `${who}-august`, 1200); k.out(who, 'August', await k.grid('2026-08'))
}
export default async k => {
  await on(k, 'Menu', null); await on(k, 'Logout', 'signed-out', 1500); k.out((await words(k)).slice(0, 200))
  await k.p.reload(); await k.wait(1200); await k.pic('reloaded-sign-in'); await k.login('ad'); await look(k, 'saber')
  await on(k, 'Settings', null); await on(k, 'Events…', 'saber-events'); k.out((await words(k)).slice(0, 420)); await on(k, '✕', null)
  await on(k, 'Menu', null); await on(k, 'Logout', null, 1500); await k.login('us'); await look(k, 'ranger')
  await on(k, 'JUL', null, 1200); await slide(k, 290); await on(k, 'PH', 'ranger-taps-ph'); k.out('up', await k.up(), (await words(k)).slice(-200)); await k.key('Escape'); await tap(k, 130, 300, 'ranger-taps-empty'); k.out('up', await k.up()); k.out('ranger sees', (await see(k)).slice(0, 700))
}
