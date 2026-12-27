// g3-explore6 v2 - what the bell draws when a request is waiting
import { mk, done, closeAll, say, shot, signIn, signOut, hit, sleep, J, vis } from './g3-lib.mjs'
import { requestAccess } from './g3-h.mjs'
say('g3-explore6 v2')
const s = await mk({})
await requestAccess(s, 'swift', '149', 'Swiftx', 'SW', 'WSO'); await signOut(s)
await signIn(s, 'ad9'); await sleep(800)
const rd = () => s.page.evaluate(() => { const e = document.querySelector('[data-testid="bell-list"]'); const b = document.querySelector('#notifyBell'); return b.getAttribute('aria-expanded') + ' cls=' + b.className + ' | ' + (e ? JSON.stringify(e.getBoundingClientRect()) + e.innerText : 'none') })
say('before', await rd())
await s.page.click('#notifyBell'); await sleep(300); say('after 1 click 300ms', await rd()); await shot(s, 'x6-bell-a')
await sleep(1500); say('later', await rd())
await s.page.click('#notifyBell'); await sleep(600); say('after 2nd click', await rd()); await shot(s, 'x6-bell-b')
await done(s); await closeAll()
