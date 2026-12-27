// e-05 v3 (v3: Condor's 20 Dec for the outcome and Undo; the add finished. v2: the existing posting's sheet is postout-*, not po-*) - walker E, E5 (F46, A18) and E2's A16 on `mix`. Saber:
//  1. 142's Users, "▸ 149" opened and left open; pick 149 → Leave War → Falcon's posted-out day (20 Dec) → the existing
//     sheet: date to 10 Jan 27, then Save/Post out; pick 142 → Admin tab → Users: the fold right at once (order, tag).
//  2. Falcon's sheet again: outcome SANS → back by a jump from Admin → Squadrons: tag "· SANS".
//  3. Falcon's sheet: "Undo post out" → back: Falcon under People, Outgoing · 6, People · 3, heading 9.
//  4. pick 150 → Users → "+ Add a person" with a post-in date 20 Jan 27 → 142's "▸ 150": Incoming (A18, F42).
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, users, adminCat, sleep, say, shot, openFold, foldRead, heads, lit, pick, rest, TMP, vis, press, pressHere, pidOf, lwGrid, pickDate, noteNow, go, foldUnit } from './e-lib.mjs'
say('e-05 v3')
const facts = {}
const P = fr => fr ? (fr.flat ? ['FLAT:' + fr.flat.map(r => r.cs).join(',')] : fr.parts.map(p => p.head + '{' + p.rows.map(r => r.cs + (r.tag ? '(' + r.tag + ')' : '')).join(',') + '}')) : null
const btns = s => s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && b.closest('[role="dialog"], .bid-card, .lw-sheet, .po-sheet, .sheet, .modal, [data-testid*="bid"], [data-testid*="po-"]')).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 30)))
async function openPosted(s, cs, iso) {
  await lwGrid(s)
  const pid = await pidOf(s, cs)
  const mon = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+iso.slice(5, 7) - 1]
  const cell = `[data-testid="cell-${pid}-${iso}"]`
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await press(s, `[data-testid="month-${mon}"]`, 1200)
  if (!(await vis(s, cell).count())) return { ok: false, why: 'no cell ' + cell }
  await press(s, cell, 900)
  return { ok: true, pid, buttons: await btns(s), chips: await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="po-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + (e.getAttribute('aria-pressed') ?? '') + ':' + e.textContent.trim().slice(0, 50))) }
}
async function backToFold(s, how) {
  await pick(s, 142)
  if (how === 'tab') await users(s)
  else { await adminCat(s, 'Squadrons'); await pressHere(s, '#page-admin .adm-jumps button.adm-jump[data-jump="people"]', 1500) }
  await rest(s); await sleep(400)
  const u = await foldUnit(s, 149)
  const r = { how, open: await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`)?.getAttribute('aria-expanded'), u) }
  const uu = await openFold(s, 149); r.fold = P(await foldRead(s, uu))
  return r
}
const s = await open('mix')
try {
  await signIn(s, 'ad'); await users(s); await sleep(800)
  await openFold(s, 149); facts.start = P(await foldRead(s, await foldUnit(s, 149)))
  /* 1 — the date */
  await pick(s, 149)
  const o1 = await openPosted(s, 'Falcon', '2026-12-20'); facts.sheet1 = o1; say('  sheet', JSON.stringify(o1))
  await shot(s, 'E5-1-falcon-existing-sheet')
  if (o1.ok) {
    await pickDate(s, '[data-testid="postout-date"]', '2027-01-10')
    facts.sheet1.line = await s.page.locator('[data-testid^="postout-line"], [data-testid="po-line"]').first().innerText().catch(() => '')
    facts.sheet1.after = await btns(s)
    await shot(s, 'E5-2-falcon-date-picked')
    if (await vis(s, '[data-testid="po-confirm"]').count()) await press(s, '[data-testid="po-confirm"]', 900)
    facts.sheet1.note = await noteNow(s)
    if (await vis(s, '[data-testid="bid-cancel"], [data-testid="postout-cancel"]').count()) { await s.page.keyboard.press('Escape'); await sleep(400) }
  }
  facts.back1 = await backToFold(s, 'tab'); say('  back1', JSON.stringify(facts.back1))
  await shot(s, 'E5-3-back-by-tab-fold')
  /* 2 — the outcome */
  await pick(s, 149)
  /* (v3: January's cells are in the next year's grid - the outcome and Undo steps use Condor's 20 Dec) */
  const o2 = await openPosted(s, 'Condor', '2026-12-20'); facts.sheet2 = o2
  if (o2.ok) { await press(s, '[data-testid="postout-sans"]', 600); facts.sheet2.line = await s.page.locator('[data-testid^="postout-line"], [data-testid="po-line"]').first().innerText().catch(() => ''); facts.sheet2.chips = await btns(s); await shot(s, 'E5-4-condor-sans-picked'); if (await vis(s, '[data-testid="po-confirm"]').count()) await press(s, '[data-testid="po-confirm"]', 900); facts.sheet2.note = await noteNow(s); if (await vis(s, '[data-testid="bid-cancel"], [data-testid="postout-cancel"]').count()) { await s.page.keyboard.press('Escape'); await sleep(400) } }
  facts.back2 = await backToFold(s, 'jump'); say('  back2', JSON.stringify(facts.back2))
  await shot(s, 'E5-5-back-by-jump')
  /* 3 — Undo post out */
  await pick(s, 149)
  const o3 = await openPosted(s, 'Condor', '2026-12-20'); facts.sheet3 = o3
  if (o3.ok) {
    const undo = s.page.locator('button').filter({ visible: true }).filter({ hasText: /Undo post out/ }).first()
    if (await undo.count()) { await press(s, undo, 900); facts.sheet3.undone = true; facts.sheet3.after = await btns(s); await shot(s, 'E5-6-after-undo-post-out'); const yes = s.page.locator('button').filter({ visible: true }).filter({ hasText: /^(Undo post out|Yes|Confirm)$/ }); if (await yes.count()) { await press(s, yes.first(), 900); facts.sheet3.confirmed = true } }
    else facts.sheet3.undone = 'no Undo post out button'
    facts.sheet3.note = await noteNow(s)
    if (await vis(s, '[data-testid="bid-cancel"], [data-testid="postout-cancel"]').count()) { await s.page.keyboard.press('Escape'); await sleep(400) }
  }
  facts.back3 = await backToFold(s, 'tab'); say('  back3', JSON.stringify(facts.back3))
  await shot(s, 'E5-7-back-after-undo')
  facts.heads3 = await heads(s)
  /* 4 — a man added to 150 with a post-in date ahead */
  await pick(s, 150); await users(s); await sleep(700)
  await press(s, s.page.locator('#page-admin button').filter({ visible: true }).filter({ hasText: /Add a person/ }).first(), 900)
  facts.add = { form: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select, #page-admin button, #page-admin [data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && e.closest('.od-add, [data-testid*="add"], #accAdd, .acc-add')).map(e => e.tagName + '|' + (e.id || '') + '|' + (e.dataset.testid || '') + '|' + (e.getAttribute('placeholder') || '') + '|' + e.textContent.trim().slice(0, 30)).slice(0, 40)) }
  await s.page.fill('#accAddCs', 'Walkin'); await s.page.fill('#accAddIni', 'WI')
  await s.page.selectOption('#accAddSeat', { label: 'WSO' }); await sleep(300)
  const cats = await s.page.evaluate(() => [...document.querySelectorAll('#accAddCat option')].map(o => o.textContent)); facts.add.cats = cats
  if (cats.length > 1) await s.page.selectOption('#accAddCat', { index: 1 })
  await pickDate(s, '#accAddPostIn', '2027-01-20')
  facts.add.postIn = await s.page.evaluate(() => document.getElementById('accAddPostIn')?.textContent.trim())
  await shot(s, 'E5-8-add-form')
  await press(s, '#accAdd', 1200); facts.add.note = await noteNow(s)
  facts.add.own150 = await heads(s)
  await pick(s, 142); await users(s); await sleep(700)
  const u150 = await openFold(s, 150); facts.add.fold150 = P(await foldRead(s, u150)); facts.add.heads142 = await heads(s)
  await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`).scrollIntoView({ block: 'center' }), u150); await rest(s)
  await shot(s, 'E5-9-fold150-incoming-walkin')
  await adminCat(s, 'Squadrons'); await sleep(500)
  facts.add.squadrons = (await s.page.locator('#page-admin').innerText()).split('\n').filter(x => /people|person/.test(x))
  writeFileSync(resolve(TMP, 'worlds/mix2.json'), JSON.stringify(await s.ctx.storageState())); say('  world saved: mix2.json')
  facts.errs = s.errs
} catch (e) { say('  STOPPED', String(e).slice(0, 400)); facts.stopped = String(e).slice(0, 400) } finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, 'e-05.json'), JSON.stringify(facts, null, 1))
say(JSON.stringify(facts, null, 1))
