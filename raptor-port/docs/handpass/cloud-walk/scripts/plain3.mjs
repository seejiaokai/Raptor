import { run } from './ev-lib.mjs'
// the plain round, going on: Camp saved, renamed, moved; a public holiday added; her days left looked for. Found by the words on screen.
const t = (k, s, w = 'last') => k.p.getByText(s, { exact: true }).filter({ visible: true })[w]()
const body = async k => {
  if (k.phone) await k.press('#burger', 700)
  await k.press(t(k, 'Leave War', 'first'), 1500)
  await k.press(t(k, 'JUL', 'first'), 1200)
  const at = k.phone ? [384, 281] : [555, 505]
  await k.raw(...at); await k.wait(900)
  await k.press(t(k, 'Other…'), 400)
  await k.press(k.p.getByPlaceholder('Type a name…').filter({ visible: true }).first(), 300)
  await k.p.keyboard.type('Camp'); await k.press(t(k, 'Off day'), 400, 'filled')
  await k.press(t(k, 'Save'), 900, 'saved'); k.say('note', await k.note())
  await k.raw(...at); await k.wait(900); await k.pic('tap-on-camp')
  await k.press(t(k, 'Edit'), 900, 'edit')
  await k.press(k.p.getByPlaceholder('Type a name…').filter({ visible: true }).first(), 300)
  await k.p.keyboard.press('End'); await k.p.keyboard.type(' A'); await k.wait(300)
  await k.press(t(k, 'Move…'), 600, 'move-asks'); k.say('card', await k.card())
  await k.press(t(k, 'Save and move'), 900, 'move-on')
}
await run([['plain3', 'P', body], ['plain3', 'D', body]])
