import { see, words, on, tap, write } from '../plain.mjs?3'
const X = d => Math.round(225 + 25.35 * (d - 15)), Y = 505
const rows = k => k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-types-sheet"] input')].map(e => e.value).join(' | '))
export default async k => {
  await tap(k, 1018, 730, 'sortie-x'); k.out(await rows(k)); await on(k, 'Reset to standard', 'reset'); k.out(await rows(k)); await on(k, '‹', 'back', 800); k.out('up', await k.up()); if ((await k.up()).length) await on(k, '✕', 'shut'); k.out('up', await k.up())
  /* a second piece of work on Fri 17 Jul, so that the list holds two lines */
  await k.input('Blade', 'Meeting', 17, 'Brief'); await on(k, 'Leave War', 'war-again', 1500)
  const h = await k.p.evaluate(() => { const r = document.querySelector('[data-testid="event-0-2026-07-17"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
  await tap(k, h[0], h[1], 'fri17'); await on(k, 'PH', null); await on(k, 'Save', 'ph-saved', 1200); k.out(await k.text('win-oilday'))
  await on(k, 'No', 'one-answered'); k.out(await k.text('win-oilday')); await on(k, 'Later', 'later-pressed', 600); k.out('up', await k.up(), await k.card(), 'note', await k.note())
  await k.pic('after-later'); await k.press('#notifyBell', 800); await k.pic('bell'); k.out('BELL', await k.text('bell-list'))
}
