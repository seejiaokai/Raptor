// g3-explore7 v1 - Ranger's pages: what each draws
import { mk, done, closeAll, say, shot, signIn, go, sleep, curPage, J, vis, hit } from './g3-lib.mjs'
import { ctl, bodyText } from './g3-h.mjs'
say('g3-explore7 v1')
const s = await mk({})
await signIn(s, 'us')
for (const pg of ['inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help']) {
  await go(s, pg); await sleep(1200)
  say('=== PAGE', pg, await curPage(s))
  await shot(s, 'x7-' + pg)
  say((await bodyText(s)).slice(0, 700))
  say('CTL', (await ctl(s, '#page-' + pg)).slice(0, 1500))
}
await done(s); await closeAll()
