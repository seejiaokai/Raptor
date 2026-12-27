// g3-explore5 v1 - a request for 149 and what each admin sees
import { mk, done, closeAll, say, shot, signIn, signOut, users, map, compact, bellLines, vis, hit, sleep, J } from './g3-lib.mjs'
say('g3-explore5 v1')
const s = await mk({})
await signIn(s, 'heron', 'pw')
await s.page.selectOption('#accSqn', '149')
await s.page.fill('#accCs', 'Heronx'); await s.page.fill('#accIni', 'HX')
await s.page.selectOption('#accSeat', { label: 'Pilot' })
say('cat opts', await s.page.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.textContent).join(',')))
await s.page.selectOption('#accCat', { index: 1 })
await shot(s, 'x5-form')
await hit(s, '#accSend', 1200)
await shot(s, 'x5-waiting')
say('WAITING SCREEN:', await s.page.evaluate(() => document.body.innerText))
await signOut(s)
for (const u of ['ad2', 'ad9', 'ad']) {
  await signIn(s, u); say('=== ', u, 'bell', J(await bellLines(s)))
  await users(s); await sleep(500); say(compact(await map(s)))
  say('req rows', await s.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ')).join(' || ')))
  await shot(s, 'x5-users-' + u)
  await signOut(s)
}
await done(s); await closeAll()
