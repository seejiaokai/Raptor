// g-probe3 v1 - walker G: reads only. Admin -> Squadrons' 142 count and Users 142's heads on three stores, NEW build:
// cards (as staged), oldnone (Outlaw, Widget, Falcon with no choice ahead), oldnone2 (+ Comet with no choice, 1 Dec passed).
import * as G from './g-lib.mjs'
const { say, sleep } = G
say('g-probe3 v1')
for (const w of ['cards', 'oldnone', 'oldnone2']) {
  const s = await G.open(w)
  await G.signIn(s, 'ad')
  await G.adminCat(s, 'Squadrons'); await sleep(600)
  const sq = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /\d+ (people|person)$/.test(e.textContent.trim())).map(e => e.parentElement.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  await G.users(s)
  say('STORE', w, '| squadrons', sq.join(' ; '), '| 142 users', G.compact(await G.map(s)).slice(0, 260))
  if (w === 'oldnone2') await G.shot(s, 'H1-0-oldstore-142-squadrons-vs-users')
  await G.done(s)
}
await G.closeAll()
