// g3-explore10 v1 - Saber opens DEC for bidding; Ranger tries a bid
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit } from './g3-lib.mjs'
import { ctl } from './g3-h.mjs'
say('g3-explore10 v1')
const s = await mk({})
await signIn(s, 'ad')
await go(s, 'leavewar'); await sleep(1200)
await hit(s, vis(s, '#page-leavewar button').filter({ hasText: /Bidding closed/ }).first(), 700)
const dec = vis(s, 'button:not(.mjump)').filter({ hasText: /^DEC$/ })
say('DEC chips', await dec.count())
await dec.last().click(); await sleep(900)
await shot(s, 'x10-dec-open')
say('popup text', await s.page.evaluate(() => document.body.innerText.includes('Open for bidding') ? 'open' : 'no'), await vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open/ }).allTextContents())
await s.page.keyboard.press('Escape'); await sleep(600); if (await vis(s, '[data-testid="sheet-scrim"]').count()) await s.page.click('[data-testid="sheet-scrim"]', { position: { x: 5, y: 5 } }); await sleep(500)
await signOut(s)
await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1500)
say('bidding chip', await vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open/ }).allTextContents())
const info = await s.page.evaluate(() => {
  const nm = [...document.querySelectorAll('#page-leavewar *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Ranger')
  const r = nm.map(e => { const row = e.closest('[data-person],[data-pid],tr,.lw-row,[class*=row]'); return { tag: e.tagName, cls: e.className, rowTag: row?.tagName, rowCls: row?.className, rowAttrs: row ? [...row.attributes].map(a => a.name + '=' + a.value).join(' ').slice(0, 200) : null } })
  return r
})
say(J(info))
const cells = await s.page.evaluate(() => { const c = [...document.querySelectorAll('#page-leavewar [data-cell],#page-leavewar [data-day],#page-leavewar td')].slice(0, 5).map(e => e.outerHTML.slice(0, 250)); return c })
say(J(cells))
await done(s); await closeAll()
