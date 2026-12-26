// w4-setup v1 - desktop set-up for F6/A27 on the phone: Saber opens December for bidding and gives Ranger (bane) an FO on 19 Dec with a reason,
// through the app's own controls (copied from l441 g3-C). Saves the world to D:/raptor-work/457/walks/w4/world.json for the phone runs.
import { writeFileSync } from 'node:fs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow } from './w4-lib.mjs'
say('w4-setup v1')
const s = await mk({ phone: false })
const cellId = (p, d) => `[data-testid="cell-${p}-${d}"]`
async function scrollTo(p, d) { const c = s.page.locator(cellId(p, d)); await c.scrollIntoViewIfNeeded().catch(() => {}); await sleep(300); return c }
const state = async (p, d) => s.page.evaluate(({ p, d }) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); return c ? { cls: c.className, txt: c.textContent.trim().slice(0, 30) } : null }, { p, d })
async function closeSheets() { await s.page.keyboard.press('Escape'); await sleep(500); if (await vis(s, '[data-testid="sheet-scrim"]').count()) { await s.page.click('[data-testid="sheet-scrim"]', { position: { x: 5, y: 5 } }).catch(() => {}); await sleep(400) } }
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1200)
await shot(s, 'setup-1-saber-leavewar')
const chipBefore = await vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open/ }).allTextContents()
say('chip before', J(chipBefore))
if (await vis(s, '#page-leavewar button').filter({ hasText: /Bidding closed/ }).count()) {
  await hit(s, vis(s, '#page-leavewar button').filter({ hasText: /Bidding closed/ }).first(), 700)
  await vis(s, 'button:not(.mjump)').filter({ hasText: /^DEC$/ }).last().click(); await sleep(800)
  say('chip after', J(await vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open/ }).allTextContents()))
  await shot(s, 'setup-2-dec-open')
  await closeSheets()
}
await scrollTo('bane', '2026-12-19'); say('cell 19 Dec before', J(await state('bane', '2026-12-19')))
await press(s, cellId('bane', '2026-12-19'), 'setup-3-saber-sheet', 900)
await hit(s, '[data-testid="bid-oil"]', 800)
await s.page.fill('[data-testid="oil-why"]', 'Worked the weekend duty').catch(e => say('oil-why', e.message.split('\n')[0]))
await hit(s, '[data-testid="oil-pick-fo"]', 400); await shot(s, 'setup-4-grant-form')
await hit(s, '[data-testid="oil-give"]', 1000); say('grant note', await noteNow(s))
await closeSheets(); await shot(s, 'setup-5-after-grant')
const after = await state('bane', '2026-12-19'); say('cell 19 Dec after grant', J(after))
// reload and check it landed
await s.page.reload(); await sleep(1500); await signIn(s, 'ad').catch(() => {}); await go(s, 'leavewar'); await sleep(1500)
await scrollTo('bane', '2026-12-19'); const rl = await state('bane', '2026-12-19'); say('cell 19 Dec after reload', J(rl))
await shot(s, 'setup-6-after-reload')
await signOut(s)
const st = await s.ctx.storageState()
writeFileSync('D:/raptor-work/457/walks/w4/world.json', JSON.stringify(st))
say('world saved; origins', st.origins.map(o => o.origin + ':' + o.localStorage.length).join(','))
await done(s); await closeAll()
