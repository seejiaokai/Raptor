// e-s9 v1 - walker E, his PC: J60 (a sign-in taken back, and Undo/Redo back to the opening values). Saber, world.
// (a) Ace (no sign-in) given a sign-in on 142 by his row's "Give sign-in"; pick 149, open Ace under "▸ 142", pick View;
// the top bar's Undo (takes the sign-in back) -> the row, the note; Redo -> whether the pick comes back.
// (b) Undo then Redo back to the opening values, then Save the pick -> RECORD (D3101's open reading).
import { open, signIn, users, adminCat, pick, shot, say, J, closeAll, done, toTop, settle, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, noteNow, row, dump, curPage } from './e-lib.mjs'
say('e-s9 v1')
const s = await open('world'); const P = s.page
await signIn(s, 'ad'); await users(s)
const foldOpen = async n => { const st = await P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewf', n); return b.getAttribute('aria-expanded') }, String(n)); if (st === 'false') await bringAndPress(s, `[data-ewf="${n}"]`, 500); return st }
const rowIn = (fold, cs) => P.evaluate(({ fold, cs }) => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + fold + '\\b').test(b.textContent.trim())); const u = b?.dataset.fold; const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); if (!r) return null; document.querySelectorAll('[data-ewr]').forEach(e => e.removeAttribute('data-ewr')); r.setAttribute('data-ewr', cs); return `.acc-row[data-ewr="${cs}"] .acc-tap` }, { fold, cs })
const btn = async (re, mark) => P.evaluate(({ re, mark }) => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re).test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ewb', mark); return true }, { re, mark })
const noteOf = async () => { for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n) return n; await sleep(150) } return '' }
const edText = () => P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? ed.innerText.replace(/\s+/g, ' ').trim().slice(0, 300) : null })
const out = {}
// give Ace a sign-in
await bringAndPress(s, await rowSel(s, 'Ace'), 700)
out.aceEditor = await edText()
const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (!i) return null; i.setAttribute('data-ewi', '1'); return i.placeholder })
if (inp != null) { await bringAndPress(s, '[data-ewi="1"]', 200); await P.keyboard.type('wkace@mail', { delay: 25 }) }
out.giveOffered = await btn('^Give sign-in$', 'give')
if (out.giveOffered) { await bringAndPress(s, '[data-ewb="give"]', 1000); out.giveNote = await noteOf() }
await shot(s, 'J60-1-ace-given-signin')
out.undoTitle = await P.evaluate(() => document.getElementById('undoBtn')?.title)
// pick 149, Ace under "▸ 142", pick View
await pick(s, 149); await adminCat(s, 'Users'); await toTop(s); await foldOpen(142)
let sel = await rowIn(142, 'Ace')
if (sel) {
  await bringAndPress(s, sel, 600); out.open149 = await edText()
  const v = await boxOf(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]')
  if (v) await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 300)
  out.picked = await openRowInfo(s); await shot(s, 'J60-2-ace-149-view-picked')
  out.undoTitle2 = await P.evaluate(() => document.getElementById('undoBtn')?.title)
  await pressAt(s, '#undoBtn', 1200)
  out.afterUndo = { row: await openRowInfo(s), note: await noteOf(), ed: await edText() }
  await shot(s, 'J60-3-after-undo')
  await pressAt(s, '#redoBtn', 1200)
  out.afterRedo = { row: await openRowInfo(s), note: await noteOf(), ed: await edText() }
  await shot(s, 'J60-4-after-redo')
  // (b) the row opened afresh, View picked, Undo then Redo (back to the opening values), Save
  if (!out.afterRedo.row) { sel = await rowIn(142, 'Ace'); if (sel) await bringAndPress(s, sel, 600) }
  if (await boxOf(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]')) {
    await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 300)
    await pressAt(s, '#undoBtn', 1000); const u = { row: await openRowInfo(s), note: await noteOf() }
    await pressAt(s, '#redoBtn', 1000); const r = { row: await openRowInfo(s), note: await noteOf() }
    let saved = null
    if (r.row && await btn('^Save$', 'save')) { await bringAndPress(s, '[data-ewb="save"]', 900); saved = { note: await noteOf(), row: await openRowInfo(s) } }
    out.b = { afterUndo: u, afterRedo: r, save: saved }; await shot(s, 'J60-5-undo-redo-save')
  } else out.b = { none: 'no View line offered after the redo' }
}
say('J60', J(out))
row('J60 a sign-in taken back; Undo/Redo to the opening values', sel ? 'RECORD' : 'NOT WALKED', out, ['J60-1-ace-given-signin.png', 'J60-2-ace-149-view-picked.png', 'J60-3-after-undo.png', 'J60-4-after-redo.png', 'J60-5-undo-redo-save.png'])
say('errs', s.errs)
dump('s9.json'); await done(s); await closeAll()
