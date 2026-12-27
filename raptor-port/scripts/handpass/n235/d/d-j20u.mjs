// d-j20u v1 - walker D: does each key typed into the stuck search move the page again? Three spaces, then a word that
// keeps a long list ("a" matches most of 142), each key's scrollY read after it. Hunter, jump142, his PC. Reads only.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep, pressAt } from './d-lib.mjs'
say('d-j20u v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => [Math.round(scrollY), document.scrollingElement.scrollHeight])
for (const keys of ['   ', 'an']) {
  await toTop(s); await toY(s, 1500); await pressAt(s, '#accFind', 200)
  const ys = [await Y()]
  for (const k of keys) { await P.keyboard.type(k); await sleep(500); await settle(s); ys.push(await Y()) }
  say('KEYS', JSON.stringify(keys), J(ys))
  await shot(s, `J20-6u-${keys.trim() || 'spaces'}`)
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(500)
}
say('errs', s.errs)
await done(s); await closeAll()
