// w4-f6 v1 - F6 / A27 on the PHONE: Ranger (member) with Saber's FO of 19 Dec laid from the desktop set-up world.
import { readFileSync } from 'node:fs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow, openBurger, closeBurger } from './w4-lib.mjs'
say('w4-f6 v1')
const world = JSON.parse(readFileSync('D:/raptor-work/457/walks/w4/world.json', 'utf8'))
const s = await mk({ phone: true, state: world })
const txt = () => s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500))
const cellId = (p, d) => `[data-testid="cell-${p}-${d}"]`
const state = (p, d) => s.page.evaluate(({ p, d }) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); return c ? { cls: c.className, txt: c.textContent.trim().slice(0, 30) } : null }, { p, d })
async function scrollTo(p, d) { const c = s.page.locator(cellId(p, d)); await c.scrollIntoViewIfNeeded().catch(() => {}); await sleep(400) }
const sheetInfo = () => s.page.evaluate(() => ({
  testids: [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && /^(bid|oil|award|sheet|window)/.test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)),
  buttons: [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || b.id || '') + '|' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)).filter(x => !/^\|$/.test(x)).slice(0, 60),
  words: document.body.innerText.match(/Grant OIL|Delete|Move|Undo|Auto-approve/g),
}))
await signIn(s, 'us'); await go(s, 'leavewar'); await sleep(1500)
await shot(s, 'f6-1-ranger-leavewar')
say('PAGE TEXT', await txt())
await scrollTo('bane', '2026-12-19')
say('award cell', J(await state('bane', '2026-12-19')))
await shot(s, 'f6-2-award-cell')
// prove what the press opens: tap, picture at ~100ms, settled
await press(s, cellId('bane', '2026-12-19'), 'f6-3-award-tap', 900)
const info = await sheetInfo(); say('AFTER TAP', J(info))
say('SHEET TEXT', await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],[data-testid*=sheet],[data-testid*=window]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400)).join(' || ')))
// try tapping in the sheet: the reason text, then the "who gave it" text - nothing should open an editor
const sheetEl = s.page.locator('[role=dialog]:visible, [data-testid*="sheet"]:visible').first()
if (await sheetEl.count()) {
  const b = await sheetEl.boundingBox(); say('sheet box', J(b))
  await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await sleep(500)
  await shot(s, 'f6-4-tap-inside-sheet'); say('after tap inside', J(await sheetInfo()))
}
// close by Escape
await s.page.keyboard.press('Escape'); await sleep(600); await shot(s, 'f6-5-after-escape')
say('after escape sheet', J((await sheetInfo()).testids))
// reopen and close by the scrim, then by a Close button if any
await press(s, cellId('bane', '2026-12-19'), 'f6-6-reopen', 900)
const closeBtn = vis(s, 'button').filter({ hasText: /^(Close|Done|✕|×)$/ }).first()
say('close button count', await closeBtn.count())
if (await vis(s, '[data-testid="sheet-scrim"]').count()) { await s.page.touchscreen.tap(8, 8); await sleep(700); await shot(s, 'f6-7-after-scrim'); say('after scrim', J((await sheetInfo()).testids)) }
if ((await sheetInfo()).testids.length) { if (await closeBtn.count()) { await press(s, closeBtn, 'f6-8-close-btn', 700) } else { await s.page.keyboard.press('Escape'); await sleep(500) } }
// the other member's cell and a plain cell of his own
await scrollTo('bane', '2026-12-20'); await press(s, cellId('bane', '2026-12-20'), 'f6-9-plain-cell-tap', 900); say('plain cell 20 Dec', J(await sheetInfo()))
await s.page.keyboard.press('Escape'); await sleep(500)
// OIL / Balances tabs
const tab = n => vis(s, '#page-leavewar button').filter({ hasText: new RegExp('^' + n + '$') }).first()
say('top buttons', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top < 200).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)))))
if (await tab('OIL').count()) { await press(s, tab('OIL'), 'f6-10-oil-tab', 1100); say('OIL TAB', await s.page.evaluate(() => (document.querySelector('[data-testid="oil-sheet"]')?.innerText || '(no sheet)').replace(/\s+/g, ' ').slice(0, 900))); say('OIL tab buttons', J((await sheetInfo()).buttons)) }
// tap Ranger's own entry inside the OIL tracker
const ent = vis(s, '[data-testid="oil-sheet"] [data-testid]').filter({ hasText: /Ranger|FO|Weekend|awarded/i }).first()
say('oil entries found', await ent.count())
if (await ent.count()) { await press(s, ent, 'f6-11-oil-entry-tap', 900); say('after entry tap', J(await sheetInfo())) }
await s.page.keyboard.press('Escape'); await sleep(500); await shot(s, 'f6-12-after-oil-esc')
if (await tab('Balances').count()) { await press(s, tab('Balances'), 'f6-13-balances', 1000); say('BALANCES', await txt()); const oilcell = s.page.locator('[data-testid="bal-oil-bane"]'); say('oil cell', await oilcell.count(), await oilcell.evaluate(e => e.tagName).catch(() => '')); if (await oilcell.count()) { await press(s, oilcell, 'f6-14-oil-figure-tap', 1000); say('after oil figure tap', await s.page.evaluate(() => (document.querySelector('[data-testid="oil-sheet"]')?.innerText || '(none)').replace(/\s+/g, ' ').slice(0, 500))); say('buttons', J((await sheetInfo()).buttons)) } }
await s.page.keyboard.press('Escape'); await sleep(500)
// top bar Undo / Redo offered?
say('undo/redo', J(await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => /undo|redo/i.test((b.id + b.title + b.textContent + (b.getAttribute('aria-label') || '')))).map(b => ({ id: b.id, w: b.getBoundingClientRect().width, dis: b.disabled, t: b.title || b.textContent.trim() })))))
// reload: award still there, nothing changed
await s.page.reload(); await sleep(1500); await signIn(s, 'us').catch(() => {}); await go(s, 'leavewar'); await sleep(1500)
await scrollTo('bane', '2026-12-19'); say('after reload cell', J(await state('bane', '2026-12-19'))); await shot(s, 'f6-15-after-reload')
say('errs', J(s.errs))
await signOut(s); await done(s); await closeAll()
