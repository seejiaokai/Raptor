// e-06 v1 - walker E, E7 (F49, A19, A22, F93, F94, A34, A35), E6 (F48) and H2's unsaved pick, on `mix`.
// Set-up (Kestrel): Osprey (149's member, a sign-in) posted out on 15 Feb 27 by the one-day sheet, as it opens.
// A (Hunter, 142's page, "▸ 149" open): Osprey's short row under Outgoing; View of 142 saved - where he stands after;
//   Heron's (no sign-in); Kestrel's (also views 142) with "Edit on"; A22: Kestrel's unsaved Plan through searches,
//   Cancel then Save; H2: an unsaved pick then the part folded; his own row pressed.
// B (Saber): his own posting change last (Osprey's date to 20 Feb on the existing sheet); Osprey's row open, a pick,
//   top-bar Undo (takes the date back - a posting change alone, D3168) then Save; then D3167: an access save, reopened,
//   a different pick, Undo of that save, Save → refused?; again with Undo then Redo.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, sleep, say, shot, openFold, foldRead, heads, pick, rest, TMP, vis, press, pressHere, postOut, sgToday, typeSearch, clearSearch, noteNow, pidOf, lwGrid, pickDate, boxOf, foldUnit } from './e-lib.mjs'
say('e-06 v1')
const TODAY = sgToday()
const facts = {}
const P = fr => fr ? (fr.flat ? ['FLAT:' + fr.flat.map(r => r.cs).join(',')] : fr.parts.map(p => p.head + '{' + p.rows.map(r => r.cs + (r.open ? '*OPEN' : '') + (/also|plans|views/.test(r.sub) ? '(' + r.sub + ')' : '')).join(',') + '}')) : null
const where = (s, cs) => s.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === cs).map(r => { const g = r.closest('.od-grp, .od-arch, [data-testid]'); return (g?.id || g?.dataset.testid || g?.className) + (r.classList.contains('od-row-on') ? ':OPEN' : '') + ':' + (r.querySelector('.acc-sub')?.textContent || '').replace(/\s+/g, ' ').trim() }), cs)
const rowOf = (s, scope, cs) => s.page.locator(`${scope} .acc-row[data-person]`).filter({ visible: true }).filter({ has: s.page.locator('.acc-name', { hasText: new RegExp('^' + cs) }) }).first()
const openRow = async (s, scope, cs) => { const r = rowOf(s, scope, cs); if (!(await r.count())) return false; await press(s, r.locator('.acc-tap').first(), 900); return true }
const edit = s => s.page.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); if (!e) return null; return { short: e.dataset.short, lines: [...e.querySelectorAll('[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') ? '*' : '') + (b.disabled ? '(off)' : '')), buttons: [...e.querySelectorAll('button')].filter(b => !b.dataset.line).map(b => b.id + '|' + b.textContent.trim()), note: (e.querySelector('.acc-note')?.textContent || '').trim(), text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300) } })
const editPic = async (s, name) => { const b = await s.page.evaluate(() => { const r = document.querySelector('#page-admin .acc-row.od-row-on') || document.querySelector('#page-admin .acc-edit'); if (!r) return null; const q = r.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height } }); if (b) { await s.page.evaluate(y => window.scrollBy(0, y), Math.round(b.y - 260)); await rest(s) } return shot(s, name) }
const lineOf = async (s, cs) => (await where(s, cs)).join(' / ')

const s = await open('mix')
try {
  await signIn(s, 'ad9')
  facts.setup = await postOut(s, 'Osprey', null, '2027-02-15', TODAY, 'E7-0-osprey-sheet')
  await signOut(s)
  /* A — Hunter */
  await signIn(s, 'ad2'); await users(s); await sleep(700)
  let u = await openFold(s, 149)
  const A = {}
  A.fold0 = P(await foldRead(s, u)); A.osprey0 = await where(s, 'Osprey')
  if (await openRow(s, `#accFOut-${u}`, 'Osprey')) {
    A.ospreyRow = await edit(s); await editPic(s, 'E7-1-hunter-osprey-short-row-outgoing')
    const v = s.page.locator('#page-admin .acc-edit [data-line="view"]').first()
    if (await v.count()) { await press(s, v, 500); await press(s, '#accEdSave', 1200); A.saveNote = await noteNow(s) }
    A.ospreyAfter = await where(s, 'Osprey'); A.foldAfter = P(await foldRead(s, u)); A.headsAfter = await heads(s)
    await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Osprey'); r?.scrollIntoView({ block: 'center' }) }); await rest(s)
    await shot(s, 'E7-2-osprey-after-view-saved')
  } else A.ospreyRow = 'no Osprey row under the fold Outgoing'
  if (await openRow(s, `#accFIn-${u}`, 'Heron')) { A.heronRow = await edit(s); await editPic(s, 'E7-3-heron-row-incoming'); if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600) }
  if (await openRow(s, `[data-testid="acc-fold-people"]`, 'Kestrel')) {
    A.kestrelRow = await edit(s); await editPic(s, 'E7-4-kestrel-row-people')
    /* A22: an unsaved Plan of 142, then searches */
    const pl = s.page.locator('#page-admin .acc-edit [data-line="plan"]').first()
    if (await pl.count() && !(await pl.isDisabled())) await press(s, pl, 500)
    A.a22 = { picked: await edit(s), where0: await where(s, 'Kestrel') }
    await typeSearch(s, 'kes'); A.a22.kes = { where: await where(s, 'Kestrel'), edit: await edit(s) }; await shot(s, 'E7-5-a22-search-kes')
    await clearSearch(s); A.a22.clear1 = { where: await where(s, 'Kestrel'), edit: await edit(s) }
    await typeSearch(s, 'heron'); A.a22.heron = { where: await where(s, 'Kestrel'), edit: await edit(s), heads: await heads(s) }
    await clearSearch(s); A.a22.clear2 = { where: await where(s, 'Kestrel'), edit: await edit(s) }
    await editPic(s, 'E7-6-a22-after-clears')
    if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 700)
    A.a22.afterCancel = await where(s, 'Kestrel')
  } else A.kestrelRow = 'no Kestrel row under the fold People'
  /* H2: an unsaved pick on a row inside a part, then the part folded (Osprey, wherever he stands now) */
  u = await foldUnit(s, 149)
  const ospScope = (await where(s, 'Osprey')).some(w => /accFOut/.test(w)) ? `#accFOut-${u}` : `[data-testid="acc-fold-people"]`
  if (await openRow(s, ospScope, 'Osprey')) {
    const nn = s.page.locator('#page-admin .acc-edit [data-line="none"]').first(); if (await nn.count()) await press(s, nn, 500)
    A.h2 = { scope: ospScope, picked: await edit(s) }
    if (ospScope.startsWith('#accFOut')) { await pressHere(s, `#accFOut-${u} h4 button`, 900); A.h2.after = { note: await noteNow(s), open: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person)), fold: P(await foldRead(s, u)) }; await shot(s, 'E7-7-h2-folded-with-unsaved-pick'); await pressHere(s, `#accFOut-${u} h4 button`, 700); A.h2.reopened = { osprey: await where(s, 'Osprey'), edit: await edit(s) } }
    else { await pressHere(s, `#page-admin [data-fold="${u}"]`, 900); A.h2.after = { note: await noteNow(s), open: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person)) }; await shot(s, 'E7-7-h2-fold-shut-with-unsaved-pick'); await openFold(s, 149); A.h2.reopened = { osprey: await where(s, 'Osprey'), edit: await edit(s) } }
    if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600)
  }
  /* his own row */
  await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s)
  const own = rowOf(s, '[data-testid="acc-groups"]', 'Hunter')
  if (await own.count()) { await press(s, own.locator('.acc-tap, .acc-main').first(), 800); A.ownRow = { edit: await edit(s), open: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person)), note: await noteNow(s) }; await editPic(s, 'E7-8-own-row-pressed') }
  facts.A = A
  await signOut(s)
  /* B — Saber */
  const B = {}
  await signIn(s, 'ad'); await pick(s, 149); await lwGrid(s)
  const opid = await pidOf(s, 'Osprey'); const cell = `[data-testid="cell-${opid}-2027-02-15"]`
  B.cellFound = !!(await vis(s, cell).count())
  if (!B.cellFound) { for (const m of ['FEB']) if (await vis(s, `[data-testid="month-${m}"]`).count()) { await press(s, `[data-testid="month-${m}"]`, 1200) } B.cellFound = !!(await vis(s, cell).count()) }
  if (B.cellFound) { await press(s, cell, 900); await pickDate(s, '[data-testid="postout-date"]', '2027-02-20'); B.sheetDate = await s.page.evaluate(() => document.querySelector('[data-testid="postout-date"]')?.textContent.trim()); await s.page.keyboard.press('Escape'); await sleep(500) }
  await pick(s, 142); await users(s); await sleep(700); u = await openFold(s, 149)
  B.osprey0 = await where(s, 'Osprey')
  const sc = B.osprey0.some(w => /accFOut/.test(w)) ? `#accFOut-${u}` : `[data-testid="acc-fold-people"]`
  if (await openRow(s, sc, 'Osprey')) {
    const pl = s.page.locator('#page-admin .acc-edit [data-line="plan"]').first(); if (await pl.count()) await press(s, pl, 500)
    B.d3168 = { picked: await edit(s) }
    await pressHere(s, '#undoBtn', 1200); B.d3168.undoNote = await noteNow(s); B.d3168.after = { where: await where(s, 'Osprey'), edit: await edit(s) }
    await editPic(s, 'E7-9-d3168-after-undo-row-open')
    if (await vis(s, '#accEdSave').count()) { await press(s, '#accEdSave', 1200); B.d3168.saveNote = await noteNow(s) }
    B.d3168.final = await where(s, 'Osprey'); await editPic(s, 'E7-10-d3168-after-save')
  }
  /* D3167: an access save, reopened with another pick, Undo of the save, Save */
  const reopen = async () => { const w = await where(s, 'Osprey'); const scope = w.some(x => /accFOut/.test(x)) ? `#accFOut-${u}` : `[data-testid="acc-fold-people"]`; return openRow(s, scope, 'Osprey') }
  if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600)
  if (await reopen()) {
    const vw = s.page.locator('#page-admin .acc-edit [data-line="view"]').first(); await press(s, vw, 500); await press(s, '#accEdSave', 1200)
    B.d3167 = { firstSave: { note: await noteNow(s), where: await where(s, 'Osprey') } }
    await reopen(); const nn = s.page.locator('#page-admin .acc-edit [data-line="none"]').first(); await press(s, nn, 500)
    B.d3167.picked = await edit(s)
    await pressHere(s, '#undoBtn', 1200); B.d3167.undoNote = await noteNow(s); B.d3167.afterUndo = await edit(s)
    await editPic(s, 'E7-11-d3167-undo-row-open')
    if (await vis(s, '#accEdSave').count()) { await press(s, '#accEdSave', 1000); B.d3167.saveNote = await noteNow(s); await editPic(s, 'E7-12-d3167-save-refused') } else B.d3167.saveNote = '(no Save on screen after the Undo)'
    B.d3167.final = await where(s, 'Osprey')
    /* Undo then Redo */
    if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 600)
    await reopen(); const pl2 = s.page.locator('#page-admin .acc-edit [data-line="plan"]').first(); await press(s, pl2, 500)
    B.d3167.rr = { picked: await edit(s), before: await where(s, 'Osprey') }
    await pressHere(s, '#undoBtn', 1000); await pressHere(s, '#redoBtn', 1000)
    B.d3167.rr.afterUR = { edit: await edit(s), where: await where(s, 'Osprey') }
    if (await vis(s, '#accEdSave').count()) { await press(s, '#accEdSave', 1000); B.d3167.rr.saveNote = await noteNow(s); await editPic(s, 'E7-13-d3167-undo-redo-save') } else B.d3167.rr.saveNote = '(no Save on screen)'
    B.d3167.rr.final = await where(s, 'Osprey')
  }
  facts.B = B
  facts.errs = s.errs
} catch (e) { say('  STOPPED', String(e).slice(0, 400)); facts.stopped = String(e).slice(0, 400) } finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, 'e-06.json'), JSON.stringify(facts, null, 1))
say(JSON.stringify(facts, null, 1))
