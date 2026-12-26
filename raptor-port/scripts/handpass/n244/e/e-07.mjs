// e-07 v1 - walker E, the second road of E7 (D3168, D3167 plain Undo, A35's first save) and H2's baseline, on `mix`.
// Set-up (Kestrel): Osprey posted out on 28 Dec 26 (a December day, so its sheet is on this year's grid).
//  1 (Saber) D3168 one-tab road: Osprey's existing sheet, date to 29 Dec (his own last change); Users 142, "▸ 149",
//    Osprey's row (Outgoing), View picked; top-bar Undo (the date back - a posting change alone); Save.
//  2 (Saber) D3167 / A35: Kestrel's row, Plan picked, Save (the store's first access save); reopened, None picked;
//    top-bar Undo of that save; Save → the note?
//  3 (Saber) H2 baseline: Kestrel's row open with an unsaved pick, then the whole "▾ 149" fold pressed shut.
//  4 (Saber) F48: Osprey with View of 142 - "From other squadrons" opened (its "▸ View only") beside the fold.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, sleep, say, shot, openFold, foldRead, heads, pick, rest, TMP, vis, press, pressHere, postOut, sgToday, noteNow, pidOf, lwGrid, pickDate, foldUnit } from './e-lib.mjs'
say('e-07 v1')
const TODAY = sgToday()
const facts = {}
const where = (s, cs) => s.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === cs).map(r => { const g = r.closest('.od-grp, .od-arch, [data-testid]'); return (g?.id || g?.dataset.testid || g?.className) + (r.classList.contains('od-row-on') ? ':OPEN' : '') + ':' + (r.querySelector('.acc-sub')?.textContent || '').replace(/\s+/g, ' ').trim() }), cs)
const rowOf = (s, scope, cs) => s.page.locator(`${scope} .acc-row[data-person]`).filter({ visible: true }).filter({ has: s.page.locator('.acc-name', { hasText: new RegExp('^' + cs) }) }).first()
const openRow = async (s, scope, cs) => { const r = rowOf(s, scope, cs); if (!(await r.count())) return false; await press(s, r.locator('.acc-tap').first(), 900); return true }
const edit = s => s.page.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); if (!e) return null; return { lines: [...e.querySelectorAll('[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') ? '*' : '') + (b.disabled ? '(off)' : '')) } })
const editPic = async (s, name) => { const b = await s.page.evaluate(() => { const r = document.querySelector('#page-admin .acc-row.od-row-on'); if (!r) return null; const q = r.getBoundingClientRect(); return { y: q.top } }); if (b) { await s.page.evaluate(y => window.scrollBy(0, y), Math.round(b.y - 300)); await rest(s) } return shot(s, name) }
const line = async (s, v) => { const b = s.page.locator(`#page-admin .acc-edit [data-line="${v}"]`).first(); if (!(await b.count()) || await b.isDisabled()) return false; await press(s, b, 500); return true }
const undoInfo = s => s.page.evaluate(() => ({ undo: document.getElementById('undoBtn')?.getAttribute('title') || document.getElementById('undoBtn')?.getAttribute('aria-label'), disabled: document.getElementById('undoBtn')?.disabled }))

const s = await open('mix')
try {
  await signIn(s, 'ad9'); facts.setup = await postOut(s, 'Osprey', null, '2026-12-28', TODAY); await signOut(s)
  await signIn(s, 'ad')
  /* 1 */
  const one = {}
  await pick(s, 149); await lwGrid(s)
  const cell = `[data-testid="cell-${await pidOf(s, 'Osprey')}-2026-12-28"]`
  one.cell = !!(await vis(s, cell).count())
  if (one.cell) { await press(s, cell, 900); await pickDate(s, '[data-testid="postout-date"]', '2026-12-29'); one.sheetDate = await s.page.evaluate(() => document.querySelector('[data-testid="postout-date"]')?.textContent.trim()); await s.page.keyboard.press('Escape'); await sleep(500) }
  await pick(s, 142); await users(s); await sleep(700); let u = await openFold(s, 149)
  one.undoBefore = await undoInfo(s)
  one.osprey0 = await where(s, 'Osprey')
  if (await openRow(s, `#accFOut-${u}`, 'Osprey')) {
    one.picked = await line(s, 'view'); one.edit = await edit(s)
    await pressHere(s, '#undoBtn', 1200); one.undoNote = await noteNow(s)
    one.afterUndo = { where: await where(s, 'Osprey'), edit: await edit(s) }
    await editPic(s, 'E7-14-d3168-date-undone-row-open')
    if (await vis(s, '#accEdSave').count()) { await press(s, '#accEdSave', 1000); one.saveNote = await noteNow(s) }
    one.final = await where(s, 'Osprey'); await editPic(s, 'E7-15-d3168-after-save')
  } else one.row = 'no Osprey row in Outgoing'
  facts.one = one
  if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600)
  /* 2 */
  const two = {}
  u = await foldUnit(s, 149)
  if (await openRow(s, '[data-testid="acc-fold-people"]', 'Kestrel')) {
    two.start = await edit(s); two.pickPlan = await line(s, 'plan'); await press(s, '#accEdSave', 1100); two.firstSave = { note: await noteNow(s), where: await where(s, 'Kestrel') }
    await openRow(s, '[data-testid="acc-fold-people"]', 'Kestrel'); two.reopened = await edit(s); two.pickNone = await line(s, 'none')
    await pressHere(s, '#undoBtn', 1200); two.undoNote = await noteNow(s); two.afterUndo = { where: await where(s, 'Kestrel'), edit: await edit(s) }
    await editPic(s, 'E7-16-d3167-undo-under-open-row')
    if (await vis(s, '#accEdSave').count()) { await press(s, '#accEdSave', 1000); two.saveNote = await noteNow(s); await shot(s, 'E7-17-d3167-save-refused-note') } else two.saveNote = '(no Save)'
    two.final = await where(s, 'Kestrel')
  }
  facts.two = two
  if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600)
  /* 3 */
  const three = {}
  if (await openRow(s, '[data-testid="acc-fold-people"]', 'Kestrel')) {
    three.start = await edit(s); three.pick = await line(s, 'none') || await line(s, 'view')
    three.picked = await edit(s)
    await pressHere(s, `#page-admin [data-fold="${u}"]`, 900); three.note = await noteNow(s)
    three.open = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person))
    await shot(s, 'E7-18-h2-baseline-whole-fold-shut-unsaved')
    await openFold(s, 149); three.reopened = { where: await where(s, 'Kestrel'), edit: await edit(s) }
  }
  facts.three = three
  /* 4 */
  const four = {}
  u = await foldUnit(s, 149)
  if (await openRow(s, `#accFOut-${u}`, 'Osprey')) { await line(s, 'view'); await press(s, '#accEdSave', 1100); four.save = await noteNow(s) }
  const vo = s.page.locator('#accViewToggle').first()
  if (await vo.count() && (await vo.getAttribute('aria-expanded')) !== 'true') await press(s, vo, 700)
  four.where = await where(s, 'Osprey'); four.heads = await heads(s); four.fold = (await foldRead(s, u)).parts.map(p => p.head + ':' + p.rows.length)
  await s.page.evaluate(() => document.getElementById('accOthers')?.scrollIntoView({ block: 'start' })); await s.page.evaluate(() => window.scrollBy(0, -150)); await rest(s)
  await shot(s, 'E6-1-osprey-in-others-and-fold')
  facts.four = four
  facts.errs = s.errs
} catch (e) { say('  STOPPED', String(e).slice(0, 400)); facts.stopped = String(e).slice(0, 400) } finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, 'e-07.json'), JSON.stringify(facts, null, 1))
for (const k of Object.keys(facts)) say(k, JSON.stringify(facts[k]))
