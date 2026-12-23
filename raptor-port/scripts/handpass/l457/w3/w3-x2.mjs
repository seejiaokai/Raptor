// w3-x2 v1: Saber picks 149, Leave War, find Kestrel's row
import { mk, done, closeAll, signIn, go, pick, vis, sleep, say, J, shot, curPage, barSq } from './w3-lib.mjs'
say('w3-x2 v1')
const s = await mk({})
await signIn(s, 'ad')
await pick(s, '149')
await go(s, 'leavewar'); await sleep(1500)
say('page', await curPage(s), 'bar', await barSq(s))
await shot(s, 'x2-lw149')
const ids = await s.page.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('[data-testid]')) { const k = e.dataset.testid.replace(/\d{4}-\d\d-\d\d/, 'DATE').replace(/[0-9a-f]{6,}/, 'ID'); o[k] = (o[k] || 0) + 1 } return o })
say(J(ids))
const names = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid^="row"], #page-leavewar [data-testid^="name"], #page-leavewar [data-person]')].slice(0, 40).map(e => (e.dataset.testid || '') + '|' + e.textContent.trim().slice(0, 20)))
say(J(names))
await done(s); await closeAll()
