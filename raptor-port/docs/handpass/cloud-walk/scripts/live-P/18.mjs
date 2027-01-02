import { see, words, on, tap, write } from '../plain.mjs?3'
const rows = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-types-sheet"] input')].map(e => e.value).join(' | '))
const foot = async k => (await words(k)).slice(-260)
export default async k => {
  await k.wait(2500)
  await k.raw(171, 664); await k.wait(300); await write(k, 'Duty'); await k.p.keyboard.press('Enter'); await k.wait(700); await k.pic('preset-renamed'); k.out('boxes', await rows(k)); k.out(await foot(k), '| note', await k.note())
  const at = async t => { const m = (await see(k)).match(new RegExp(t + '[^@|]*@(\\d+),(\\d+)')); return [+m[1], +m[2]] }
  const [x, y] = await at('New preset'); await k.raw(x, y); await k.wait(300); await write(k, 'Sortie'); await k.raw(241, y + 38); await k.wait(300); await k.pic('new-preset-typed')
  await on(k, '＋', 'preset-added'); k.out('boxes', await rows(k)); k.out(await foot(k), '| note', await k.note()); k.out((await see(k)).slice(-900))
}
