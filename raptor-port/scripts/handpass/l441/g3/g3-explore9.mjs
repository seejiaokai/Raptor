// g3-explore9 v1 - Leave War as admin: how bidding is opened; the tabs
import { mk, done, closeAll, say, shot, signIn, go, sleep, curPage, J, vis, hit } from './g3-lib.mjs'
import { ctl } from './g3-h.mjs'
say('g3-explore9 v1')
const s = await mk({})
await signIn(s, 'ad')
await go(s, 'leavewar'); await sleep(1500)
await shot(s, 'x9-lw-admin')
const c = await ctl(s, '#page-leavewar'); say('CTL', c.slice(0, 1500))
const b = await vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open for bidding/ }).first()
say('bidding btn', await b.textContent())
await b.click(); await sleep(900)
await shot(s, 'x9-lw-bidding-open')
say('after click:', (await s.page.evaluate(() => document.body.innerText.replace(/\n+/g, ' | '))).slice(0, 1500))
say('CTL2', (await ctl(s, 'body')).slice(0, 2500))
await done(s); await closeAll()
