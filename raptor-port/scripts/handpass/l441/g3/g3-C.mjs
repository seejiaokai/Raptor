// g3-C v1 - F15 / A37 (member on the Leave War), part of A39 and F6's member side (PHONE=1 for the phone)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit, row, pf, press, noteNow, waitNote } from './g3-lib.mjs'
import { P, PHONE, ctl } from './g3-h.mjs'
say('g3-C v1 ' + P)
const s = await mk({ phone: PHONE })
const chip = () => vis(s, '#page-leavewar button').filter({ hasText: /Bidding|Open/ }).allTextContents()
async function closeSheets() { await s.page.keyboard.press('Escape'); await sleep(500); if (await vis(s, '[data-testid="sheet-scrim"]').count()) { await s.page.click('[data-testid="sheet-scrim"]', { position: { x: 5, y: 5 } }).catch(() => {}); await sleep(400) } }
// --- Saber opens the rest of December for bidding
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1200)
await hit(s, vis(s, '#page-leavewar button').filter({ hasText: /Bidding closed/ }).first(), 700)
await vis(s, 'button:not(.mjump)').filter({ hasText: /^DEC$/ }).last().click(); await sleep(800)
say('Saber chip', J(await chip()))
await closeSheets(); await signOut(s)
// --- Ranger
await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1500)
const tabs = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top < 160).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)))
say('TOP BUTTONS', J(tabs)); const pTabs = await shot(s, `${P}-F15-tabs`)
const hasAppr = tabs.some(t => /Approvals/i.test(t)), hasAuto = /Auto-approve/i.test(await s.page.evaluate(() => document.body.innerText))
say('chip', J(await chip()), 'approvals tab', hasAppr, 'auto-approve text', hasAuto)
const mine0 = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].find(b => /My leave/.test(b.textContent))?.textContent.replace(/\s+/g, ' '))
say('MY LEAVE before', mine0)
const cellId = (p, d) => `[data-testid="cell-${p}-${d}"]`
async function scrollTo(p, d) { const c = s.page.locator(cellId(p, d)); await c.scrollIntoViewIfNeeded().catch(() => {}); await sleep(300); return c }
const state = async (p, d) => s.page.evaluate(({ p, d }) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); return c ? { cls: c.className, txt: c.textContent.trim().slice(0, 30) } : null }, { p, d })
// 1 open-day bid
const D1 = '2026-12-21'
await scrollTo('bane', D1); const c0 = await state('bane', D1); say('cell before', J(c0))
await press(s, cellId('bane', D1), `${P}-F15-opencell`, 900)
const picker = await s.page.evaluate(() => ({ picker: !!document.querySelector('[data-testid="bid-picker"]'), btns: [...document.querySelectorAll('[data-testid^="bid-"]')].map(e => e.dataset.testid + ':' + e.textContent.trim().slice(0, 14)) }))
say('PICKER', J(picker))
if (picker.picker) { await hit(s, '[data-testid="bid-LL"]', 900); await shot(s, `${P}-F15-afterLL`); say('note after LL', await noteNow(s)) }
await closeSheets()
const c1 = await state('bane', D1); say('cell after', J(c1))
const mine1 = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].find(b => /My leave/.test(b.textContent))?.textContent.replace(/\s+/g, ' '))
say('MY LEAVE after', mine1)
// 2 a past day (yesterday) and a closed past day, another man's row
for (const [lab, p, d] of [['yesterday', 'bane', '2026-12-15'], ['closed-past', 'bane', '2026-12-10'], ['ace-open', 'dj', D1]]) {
  await scrollTo(p, d); const b = await state(p, d)
  await press(s, cellId(p, d), `${P}-F15-${lab}`, 900)
  const pk = await s.page.evaluate(() => ({ picker: !!document.querySelector('[data-testid="bid-picker"]'), sheets: [...document.querySelectorAll('[data-testid="bid-window"],[data-testid="window-sheet"],.bidsheet')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 160)) }))
  say(lab, 'before', J(b), 'picker/sheet', J(pk), 'note', await noteNow(s))
  await closeSheets(); say(lab, 'after', J(await state(p, d)))
}
// reload / sign in again: is the bid still there and nothing else?
await s.page.reload(); await sleep(1200); await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1500)
await scrollTo('bane', D1); say('after reload cell', J(await state('bane', D1)), 'MY LEAVE', await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].find(b => /My leave/.test(b.textContent))?.textContent.replace(/\s+/g, ' ')))
for (const d of ['2026-12-15', '2026-12-10']) say('after reload', d, J(await state('bane', d)))
say('after reload Ace', J(await state('dj', D1)))
await shot(s, `${P}-F15-after-reload`)
// ---- the member's person-sheet "⋯" menu and a second look at the picker on his own open cell
await scrollTo('bane', '2026-12-22'); await press(s, cellId('bane', '2026-12-22'), `${P}-F15-picker2`, 900)
await vis(s, '[data-testid="bid-more"]').count() && await hit(s, '[data-testid="bid-more"]', 600)
say('MEMBER ⋯ MENU', await s.page.evaluate(() => (document.querySelector('[data-testid="bid-more-menu"]')?.innerText || '(none)').replace(/\s+/g, ' ')), 'has bid-oil', await s.page.evaluate(() => !!document.querySelector('[data-testid="bid-oil"]')), 'has approve tick', await s.page.evaluate(() => !!document.querySelector('[data-testid="bid-approve-tick"]')))
await shot(s, `${P}-F15-member-more`)
await closeSheets()
// ---- Balances as the member: which boxes are boxes
const tab = (n) => vis(s, '#page-leavewar button').filter({ hasText: new RegExp('^' + n + '$') }).first()
await hit(s, tab('Balances'), 1100)
const boxes = await s.page.evaluate(() => { const o = {}; for (const i of document.querySelectorAll('#page-leavewar input[data-testid^="bal-"]')) { const m = i.dataset.testid.match(/^bal-(.+)-([a-z0-9]+)$/); if (!m) continue; (o[m[2]] ||= []).push(m[1] + (i.disabled || i.readOnly ? '(ro)' : '')) } return o })
say('BALANCE BOXES by person', J(boxes))
const own = boxes['bane'] || []
const ccl = s.page.locator('input[data-testid="bal-CCL-bane"]')
say('CCL box count', await ccl.count(), 'value', await ccl.inputValue().catch(() => '?'))
await shot(s, `${P}-A39-balances-unlocked`)
let cclBefore = null, cclAfter = null
if (await ccl.count()) { cclBefore = await ccl.inputValue(); await ccl.click(); await s.page.keyboard.press('Control+A'); await s.page.keyboard.type('7'); await s.page.keyboard.press('Enter'); await sleep(700); cclAfter = await ccl.inputValue(); say('CCL typed 7: value now', cclAfter, 'note', await noteNow(s)) }
// another man's box does not exist as a box; the OIL figure opens the tracker, not a box
say('OIL cell of Ranger is a', await s.page.evaluate(() => document.querySelector('[data-testid="bal-oil-bane"]')?.tagName), 'inputs in other rows', await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar input[data-testid^="bal-"]')].filter(i => !/-bane$/.test(i.dataset.testid)).length))
await hit(s, tab('OIL'), 1000); say('OIL TAB', await s.page.evaluate(() => (document.querySelector('[data-testid="oil-sheet"]')?.innerText || '(no sheet)').replace(/\s+/g, ' ').slice(0, 700))); await shot(s, `${P}-F6-oil-tab`); await closeSheets()
await hit(s, tab('Grid'), 800)
await signOut(s)
// ---- Saber: lock Balances for members, give Ranger an FO on 19 Dec with a reason
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1200)
await hit(s, tab('Balances'), 1000)
const lockBtn = s.page.locator('[data-testid="bal-lock"]'); say('lock switch', await lockBtn.count(), await lockBtn.getAttribute('aria-checked'))
await hit(s, '[data-testid="bal-lock"]', 700); say('lock now', await lockBtn.getAttribute('aria-checked')); await shot(s, `${P}-A39-saber-locks`)
await hit(s, tab('Grid'), 800)
await scrollTo('bane', '2026-12-19'); await press(s, cellId('bane', '2026-12-19'), `${P}-F6-saber-sheet`, 900)
await hit(s, '[data-testid="bid-oil"]', 800)
await s.page.fill('[data-testid="oil-why"]', 'Worked the weekend duty').catch(e => say('oil-why', e.message.split('\n')[0]))
await hit(s, '[data-testid="oil-pick-fo"]', 400); await shot(s, `${P}-F6-saber-grant-form`)
await hit(s, '[data-testid="oil-give"]', 1000); say('grant note', await noteNow(s))
await closeSheets(); await shot(s, `${P}-F6-saber-after-grant`)
say('cell 19 Dec after grant', J(await state('bane', '2026-12-19')))
await signOut(s)
// ---- Ranger again: locked balances, the award
await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1500)
say('MY LEAVE now', await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].find(b => /My leave/.test(b.textContent))?.textContent.replace(/\s+/g, ' ')))
await scrollTo('bane', '2026-12-19'); const awc = await state('bane', '2026-12-19'); say('award cell', J(awc)); await shot(s, `${P}-F6-member-award-cell`)
await press(s, cellId('bane', '2026-12-19'), `${P}-F6-member-award-tap`, 900)
say('AWARD SHEET', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /^(bid|oil|award)/.test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)).join(' | ')))
say('has Grant OIL/Move/Delete controls', await s.page.evaluate(() => ({ oil: !!document.querySelector('[data-testid="bid-oil"]'), give: !!document.querySelector('[data-testid="oil-give"]'), words: document.body.innerText.match(/Delete|Move|Grant OIL/g) })))
await closeSheets()
await hit(s, tab('Balances'), 1100)
say('LOCKED: locked words', await s.page.evaluate(() => document.querySelector('[data-testid="bal-locked"]')?.innerText), 'own boxes', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar input[data-testid^="bal-"]')].map(i => i.dataset.testid + (i.disabled || i.readOnly ? '(ro)' : '')))))
await shot(s, `${P}-A39-balances-locked`)
await hit(s, tab('OIL'), 1000); say('OIL TAB after award', await s.page.evaluate(() => (document.querySelector('[data-testid="oil-sheet"]')?.innerText || '(no sheet)').replace(/\s+/g, ' ').slice(0, 900))); await shot(s, `${P}-F6-oil-tab-after`); await closeSheets()
await signOut(s)
// reset: Saber unlocks
await signIn(s, 'ad'); await go(s, 'leavewar'); await sleep(1000); await hit(s, tab('Balances'), 900); await hit(s, '[data-testid="bal-lock"]', 600); say('unlocked', await s.page.locator('[data-testid="bal-lock"]').getAttribute('aria-checked')); await signOut(s)
await done(s); await closeAll()
