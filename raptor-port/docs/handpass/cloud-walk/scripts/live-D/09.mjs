import { see, words, on, tap, write } from '../plain.mjs?3'
const look = async (k, who) => { await on(k, 'Leave War', null, 1500); await k.pic(`${who}-july`); k.out(who, await k.grid(), await k.grid('2026-08')) }
export default async k => {
  await k.press(k.p.locator('[data-testid="bell-list"]').getByText('Public holiday').first(), 900); k.out(await k.text('win-oilday'))
  await on(k, 'No', null); await on(k, 'Save', 'one-saved', 900); k.out('up', await k.up(), 'note', await k.note(), await k.text('win-oilday'))
  await k.press('#notifyBell', 800); await k.pic('bell2'); k.out('BELL', await k.text('bell-list'))
  await k.press(k.p.locator('[data-testid="bell-list"]').getByText('Public holiday').first(), 900); k.out(await k.text('win-oilday')); await on(k, 'Yes · FO', null); await on(k, 'Save', 'rest-saved', 900); k.out('up', await k.up(), 'note', await k.note()); await k.press('#notifyBell', 800); k.out('BELL', await k.text('bell-list')); await k.key('Escape'); k.out('up', await k.has('bell-list'))
  await on(k, 'Logout', 'signed-out', 1500); await k.p.reload(); await k.wait(1000); await k.login('ad'); await look(k, 'saber')
  await on(k, 'Settings', null); await on(k, 'Events…', 'saber-events', 900); k.out((await k.text('events-sheet'))); await on(k, '✕', null)
  await on(k, 'Logout', null, 1500); await k.login('us'); await look(k, 'ranger'); await tap(k, 302, 505, 'ranger-taps-trip'); k.out('up', await k.up(), await k.text('event-peek')); await k.key('Escape'); await tap(k, 403, 505, 'ranger-taps-empty'); k.out('up', await k.up())
  k.out('ranger', (await see(k)).slice(0, 700))
}
