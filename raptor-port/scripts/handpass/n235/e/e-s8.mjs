// e-s8 v1 - walker E, his PC: J59 (an Undo changing a line the short row does not show - D3101 reading 2). Saber, world.
// Pick 150, give Osprey View of 150 (his row under "▸ 149" on 150's page), Save; pick 142; open Osprey under "▸ 149",
// pick View; press the top bar's Undo (it takes his View of 150 back) -> RECORD where the page goes and whether the row
// stays open; if open, Save -> RECORD the note and what was saved. Every press at the part's own middle.
import { open, signIn, users, adminCat, pick, jumps, jstr, shot, say, J, closeAll, done, toTop, settle, sleep, pressAt, boxOf, bringAndPress, openRowInfo, noteNow, row, dump, curPage } from './e-lib.mjs'
say('e-s8 v1')
const s = await open('world'); const P = s.page
await signIn(s, 'ad'); await users(s)
const foldOpen = async n => { const st = await P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewf', n); return b.getAttribute('aria-expanded') }, String(n)); if (st === 'false') await bringAndPress(s, `[data-ewf="${n}"]`, 500); return st }
const rowIn = (fold, cs) => P.evaluate(({ fold, cs }) => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + fold + '\\b').test(b.textContent.trim())); const u = b?.dataset.fold; const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); if (!r) return null; document.querySelectorAll('[data-ewr]').forEach(e => e.removeAttribute('data-ewr')); r.setAttribute('data-ewr', cs); return `.acc-row[data-ewr="${cs}"] .acc-tap` }, { fold, cs })
const saveBtn = async () => { const ok = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ews', '1'); return true }); if (ok) await bringAndPress(s, '[data-ews="1"]', 900); return ok }
const noteOf = async () => { for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n) return n; await sleep(150) } return '' }
const out = {}
// 1. on 150: Osprey View of 150, Save
await pick(s, 150); await adminCat(s, 'Users'); await toTop(s); await foldOpen(149)
let sel = await rowIn(149, 'Osprey'); out.found150 = !!sel
if (sel) {
  await bringAndPress(s, sel, 600)
  await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 150"] button[data-line="view"]', 300)
  out.saved150 = await saveBtn(); out.note150 = await noteOf()
  await shot(s, 'J59-1-osprey-view-150-saved')
}
// 2. on 142: Osprey under 149, pick View of 142
await pick(s, 142); await adminCat(s, 'Users'); await toTop(s); await foldOpen(149)
sel = await rowIn(149, 'Osprey')
if (sel) {
  await bringAndPress(s, sel, 600)
  await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', 300)
  out.before = await openRowInfo(s); await shot(s, 'J59-2-osprey-view-142-picked')
  const ub = await P.evaluate(() => { const b = document.getElementById('undoBtn'); return { disabled: b.disabled, title: b.title } })
  out.undoBtn = ub
  await pressAt(s, '#undoBtn', 1200)
  out.afterUndo = { page: await curPage(s), bar: await P.evaluate(() => (document.querySelector('#sqnMenuBtn')?.textContent || '').replace(/\s+/g, ' ').trim()), row: await openRowInfo(s), note: await noteOf(), jumps: jstr(await jumps(s)) }
  await shot(s, 'J59-3-after-undo')
  if (out.afterUndo.row) { out.savedAfterUndo = await saveBtn(); out.noteAfterSave = await noteOf(); out.rowAfterSave = await openRowInfo(s); await shot(s, 'J59-4-save-after-undo') }
  // what Osprey holds now: his row on 150's page, and on 142's
  await pick(s, 150); await adminCat(s, 'Users'); await toTop(s); await foldOpen(149); sel = await rowIn(149, 'Osprey'); if (sel) { await bringAndPress(s, sel, 600); out.on150 = await openRowInfo(s); await shot(s, 'J59-5-osprey-on-150'); await P.keyboard.press('Escape') }
  await pick(s, 142); await adminCat(s, 'Users'); await toTop(s); await foldOpen(149); sel = await rowIn(149, 'Osprey'); if (sel) { await bringAndPress(s, sel, 600); out.on142 = await openRowInfo(s); await shot(s, 'J59-6-osprey-on-142'); await P.keyboard.press('Escape') }
}
say('J59', J(out))
row('J59 Undo of a line the short row does not show (D3101 reading 2)', out.before ? 'RECORD' : 'NOT WALKED', out, ['J59-1-osprey-view-150-saved.png', 'J59-2-osprey-view-142-picked.png', 'J59-3-after-undo.png', 'J59-4-save-after-undo.png', 'J59-5-osprey-on-150.png', 'J59-6-osprey-on-142.png'])
say('errs', s.errs)
dump('s8.json'); await done(s); await closeAll()
