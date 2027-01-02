import { see, words, on, tap, write } from '../plain.mjs?3'
const rows = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-types-sheet"] input')].map(e => e.value).join(' | '))
export default async k => {
  k.out('how "Reset to standard" is drawn', await k.p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.innerText.trim() === 'Reset to standard'), c = getComputedStyle(b); return [b.className, c.backgroundColor, c.color, c.border, c.appearance] }))
  await tap(k, 290, 767, 'sortie-x-once'); k.out('boxes', await rows(k)); k.out((await words(k)).slice(-200))
  if ((await rows(k)).includes('Sortie')) { await k.wait(500); await tap(k, 290, 767, 'sortie-x-twice'); k.out('boxes', await rows(k)) }
  await on(k, 'Reset to standard', 'reset-once'); k.out('boxes', await rows(k)); k.out((await words(k)).slice(-200)); k.out('note', await k.note(), await k.card())
}
