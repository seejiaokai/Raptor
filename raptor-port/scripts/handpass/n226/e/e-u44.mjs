// e-u44 v1 (walker E, chat 226, 1 Dec 26) - U44: Undo and the search (desktop 125%), base world, Kestrel on 149.
// node scripts/handpass/n226/e/e-u44.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, openRow, rowSel, foldUnit, lineBtn, noteNow, close, closeAll, TMP, PID, row, dump, order, pic, shot, retype } from './e-lib.mjs'
say('e-u44 v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const undo = () => p.locator('#undoBtn').evaluate(b => ({ disabled: b.disabled, title: b.title, cls: b.className }))
const undoPic = async name => { const b = await p.locator('#undoBtn').boundingBox(); return shot(w, name, { x: b.x - 140, y: 0, w: 420, h: 80 }) }
try {
  await signIn(w, 'ad9'); await users(w)
  const u0 = await undo()
  // 1. "Merlin"; archive him
  await retype(w, 'Merlin')
  await tap(w, rowSel('mer9'), 700); await tap(w, '#accEdArchive', 600); const n1 = await noteNow(w); await sleep(300)
  const o1 = await order(w); const u1 = await undo(); const f1 = await p.inputValue('#accFind')
  await p.locator('#undoBtn').hover(); await sleep(900)
  const s1a = await undoPic('U44-1-undo-after-archive'); const s1b = await pic(w, 'U44-1-page-after-archive', { maxH: 500 })
  const before1 = J(o1)
  await p.locator('#undoBtn').click({ force: true }).catch(() => {}); await sleep(500)
  const o1b = await order(w)
  row('U44-1 after an archive with "Merlin" typed: Undo greyed, saying why; page and search unchanged', u1.disabled && u1.title && f1 === 'Merlin' && J(o1b) === before1 && o1.includes('ARCH[▾ Archived · 1 rows=1]') ? 'PASS' : 'FAIL', { undoBefore: u0, note: n1, undo: u1, find: f1, order: o1, afterPressingGreyedUndo: o1b }, [s1a, s1b])
  // 2. "zzqq" -> Undo the same; restore him from Archived
  await retype(w, 'zzqq'); const u2 = await undo()
  const s2a = await undoPic('U44-2-undo-with-zzqq')
  await retype(w, '')
  if ((await p.locator('#accArchToggle').getAttribute('aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 400)
  await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700); await tap(w, '#accArRestore', 600); const n2 = await noteNow(w); await sleep(300)
  const o2 = await order(w)
  const s2b = await pic(w, 'U44-2-restored', { maxH: 1100 })
  row('U44-2 "zzqq": Undo the same; Restore -> "People · 10" with Merlin', J(u2) === J(u1) && o2.includes('H:People · 10') && !o2.some(x => x.startsWith('ARCH')) ? 'PASS' : 'FAIL', { undo: u2, note: n2, order: o2 }, [s2a, s2b])
  // 3. an undoable change made with a search typed: Ranger's short row View -> None, saved; Undo takes it back
  await retype(w, 'Ranger')
  const u142 = await foldUnit(w, 142)
  await tap(w, rowSel(PID.us, u142), 700); await tap(w, lineBtn(149, 'none'), 300); await tap(w, '#accEdSave', 600); const n3 = await noteNow(w); await sleep(300)
  const sub3 = await p.evaluate(u => document.querySelector(`#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person="bane"] .acc-sub`)?.textContent.trim(), u142)
  const u3 = await undo()
  await p.locator('#undoBtn').click(); await sleep(700); const n3b = await noteNow(w)
  const o3 = await order(w); const f3 = await p.inputValue('#accFind')
  const sub3b = await p.evaluate(u => document.querySelector(`#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person="bane"] .acc-sub`)?.textContent.trim(), u142)
  const s3 = await pic(w, 'U44-3-undone-search-kept', { maxH: 500 })
  await tap(w, rowSel(PID.us, u142), 700); const l3 = (await openRow(w))?.lines; await tap(w, '#accEdCancel', 300)
  row('U44-3 a saved change with "Ranger" typed; Undo takes it back; the search and the page agree', n3 === 'Saved' && !u3.disabled && /Undid/.test(n3b) && f3 === 'Ranger' && J(o3) === J(['TOP[Find,Filter,AddOpen]', 'FOLD[▾ 142 · 61 people rows=1]']) && /views 149/.test(sub3b || '') && !/views 149/.test(sub3 || '') ? 'PASS' : 'FAIL', { saved: n3, rangerAfterSave: sub3, undo: u3, undoNote: n3b, find: f3, order: o3, rangerAfterUndo: sub3b, line: l3 }, s3)
  FACT('errs', w.errs)
  dump('u44.json')
} finally { await close(w); await closeAll() }
