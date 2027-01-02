import { run } from './ev-lib.mjs'
// the plain round, going on: an Off day made, renamed and moved; a holiday added; found by what the screen says
const t = (k, s) => k.p.getByText(s, { exact: true }).filter({ visible: true }).last()
const btn = (k, s) => k.p.getByRole('button', { name: s }).filter({ visible: true }).last()
const body = async k => {
  if (k.phone) { await k.press('#burger', 700) }
  await k.press(k.p.getByText('Leave War', { exact: true }).filter({ visible: true }).first(), 1500)
  await k.press(k.p.getByText('JUL', { exact: true }).filter({ visible: true }).first(), 1200)
  const at = k.phone ? [384, 281] : [555, 505]
  await k.raw(...at); await k.wait(900); await k.pic('event-window')
  await k.press(t(k, 'Other…'), 400, 'other'); 
  k.say('keys after Other', await k.keys())
  await k.p.keyboard.type('Camp'); await k.press(t(k, 'Off day'), 400, 'typed')
}
await run([['plain2', 'P', body], ['plain2', 'D', body]])
