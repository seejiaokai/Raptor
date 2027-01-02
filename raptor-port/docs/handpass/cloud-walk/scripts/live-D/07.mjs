import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
const rows = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-types-sheet"] input')].map(e => e.value).join(' | '))
export default async k => {
  await on(k, '↶', 'undo-arrow', 500).catch(async () => tap(k, 1088, 28, 'undo-arrow', 500)); k.out(await k.grid(), 'note', await k.note())
  /* the list's own delete, and its note */
  await on(k, 'Settings', null); await on(k, 'Events…', null, 900); const r = (await see(k)).match(/Edit Site visit[^@]*@(\d+),(\d+) \| ✕ @(\d+),(\d+)/); await tap(k, +r[3], +r[4], 'x-once', 700); await tap(k, +r[3], +r[4], 'x-twice', 500); await on(k, 'Undo', 'note-undo', 800); k.out('note', await k.note(), await k.grid())
  await on(k, 'Edit presets', 'presets'); k.out('how "Reset to standard" is drawn', await k.p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.innerText.trim() === 'Reset to standard'), c = getComputedStyle(b); return [c.backgroundColor, c.color, c.border, c.appearance] }))
  const box = async (n) => { const m = [...(await see(k)).matchAll(/\[box "[^"]*"\][^@|]*@(\d+),(\d+)/g)].map(v => [+v[1], +v[2]]); return m }
  const names = (await see(k)).match(/Name of event type 4 @(\d+),(\d+)/); await k.raw(+names[1], +names[2]); await k.wait(200); await write(k, 'Duty'); await k.key('Enter', 600); k.out(await rows(k))
  const nn = (await see(k)).match(/New preset name @(\d+),(\d+)/); await k.raw(+nn[1], +nn[2]); await k.wait(200); await write(k, 'Sortie'); await k.key('Enter', 700); await k.pic('added'); k.out(await rows(k)); k.out((await see(k)).slice(-1400))
}
