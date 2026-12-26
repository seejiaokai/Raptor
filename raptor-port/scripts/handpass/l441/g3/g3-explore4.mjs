// g3-explore4 v1 - ids inside an open row; Ace's row (no sign-in)
import { mk, done, closeAll, say, shot, signIn, users, rowTap, J } from './g3-lib.mjs'
say('g3-explore4 v1')
const s = await mk({})
await signIn(s, 'ad'); await users(s)
for (const cs of ['Ace', 'Ranger']) {
  await rowTap(s, cs, 'p')
  say(cs, await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit input,#page-admin .acc-edit select,#page-admin .acc-edit button')].map(e => e.tagName + '#' + e.id + '|' + (e.textContent || e.value || e.placeholder || '').trim().slice(0, 30) + (e.disabled ? '|OFF' : '')).join(' ; ')))
  await shot(s, 'x4-' + cs)
  await s.page.click('#accEdCancel').catch(() => {})
  await s.page.waitForTimeout(500)
}
await done(s); await closeAll()
