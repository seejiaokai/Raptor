import { run } from './ev-lib.mjs'
// the plain round: found by the words on screen, not by test ids
const t = (k, s) => k.p.getByText(s, { exact: true }).filter({ visible: true }).first()
const b = (k, s) => k.p.getByRole('button', { name: s }).filter({ visible: true }).first()
await run([['plain1', 'P', async k => {
  await k.press('#burger', 700); await k.press(t(k, 'Leave War'), 1500, 'lw')
  k.say('date on page', (await k.p.locator('body').innerText()).match(/.{0,40}2026.{0,40}/g)?.slice(0, 4))
  await k.press(t(k, 'JUL'), 1200, 'jul')
  k.say('grid', await k.grid())
}], ['plain1', 'D', async k => {
  await k.press(t(k, 'Leave War'), 1500, 'lw')
  await k.press(t(k, 'JUL'), 1200, 'jul')
}]])
