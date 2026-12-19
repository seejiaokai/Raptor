// g3-explore11 v1 - Saber's bid sheet on Ranger's cell: where is Grant OIL
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit } from './g3-lib.mjs'
say('g3-explore11 v1')
const s = await mk({})
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1500)
const c = s.page.locator('[data-testid="cell-bane-2026-12-19"]'); await c.scrollIntoViewIfNeeded(); await sleep(400)
await c.click(); await sleep(1000)
await shot(s, 'x11-sheet')
say(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bid-"]')].map(e => e.dataset.testid + ':' + e.textContent.trim().slice(0, 20)).join(' | ')))
await s.page.click('[data-testid="bid-oil"]'); await sleep(800); await shot(s, 'x11-grant'); say('GRANT', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /oil|grant|fo|ho|reason|save|ok/i.test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.textContent.trim().slice(0, 25)).join(' | ')))
await done(s); await closeAll()
