// g3-explore14 v1 - Approvals as a 142 admin; a member's bid decided
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, noteNow } from './g3-lib.mjs'
import { bell } from './g3-h.mjs'
say('g3-explore14 v1')
const s = await mk({})
const dump = re => s.page.evaluate(re => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && new RegExp(re, 'i').test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)).slice(0, 40).join(' | '), re)
// Saber opens DEC; Ranger bids LL on 22 Dec
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1200)
await hit(s, vis(s, '#page-leavewar button').filter({ hasText: /Bidding closed/ }).first(), 700)
await vis(s, 'button:not(.mjump)').filter({ hasText: /^DEC$/ }).last().click(); await sleep(800)
await s.page.keyboard.press('Escape'); await sleep(500); if (await vis(s, '[data-testid="sheet-scrim"]').count()) await s.page.click('[data-testid="sheet-scrim"]', { position: { x: 5, y: 5 } }); await sleep(400)
await signOut(s)
await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1200)
const c = s.page.locator('[data-testid="cell-bane-2026-12-23"]'); await c.scrollIntoViewIfNeeded(); await c.click(); await sleep(800)
await hit(s, '[data-testid="bid-LL"]', 900)
await s.page.keyboard.press('Escape'); await sleep(500)
await signOut(s)
await signIn(s, 'ad2'); await go(s, 'leavewar'); await sleep(1200)
await hit(s, vis(s, '#page-leavewar button').filter({ hasText: /^Approvals/ }).first(), 1200)
await shot(s, 'x14-approvals')
say('APPROVALS', await dump('appr|decide|approve|refuse'))
say('TEXT', (await s.page.evaluate(() => document.querySelector('#page-leavewar')?.innerText.replace(/\s+/g, ' ').slice(0, 900))))
await done(s); await closeAll()
