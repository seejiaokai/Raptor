// q-u24 - U24 on the phone: acts that move a man out of Outgoing or Incoming. Set-up: the u24 copy (Raven out SANS
// 4 Jan 27; Heron arriving 14 Dec 26). Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u24.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, go, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, rowIn, noteNow, pickDate, postOut, vis, TODAY, GH } from './q-lib.mjs'
say('q-u24 v1')
folder('U24')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'u24.json'), 'utf8')) })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
const ppl = L => L.items.filter(i => i.k === 'ROW' && i.g === 'PEO').map(i => i.name + (i.open ? '*' : '') + (i.tag ? '{' + i.tag + '}' : ''))
try {
  await signIn(w, 'ad9'); await users(w)
  let L = await lay(w)
  const pid = cs => L.items.find(i => i.k === 'ROW' && i.name === cs)?.pid
  const raven = pid('Raven'), heron = pid('Heron'), gannet = pid('Gannet')
  const s0 = short(L)
  // 1 Archive Raven
  await tap(w, rowIn(raven, 'OUT'), 800)
  const a1 = await press(w, '#accEdArchive', 'U24-1-archive-press', 900)
  let dlg = null
  if (await vis(w, '#dlgOk').count()) { dlg = (await p.locator('#dlgOk').locator('xpath=ancestor::*[@role="dialog" or @role="alertdialog"][1]').innerText().catch(() => '')).replace(/\s+/g, ' '); await tap(w, '#dlgOk', 900) }
  const n1 = await noteNow(w)
  const a1b = await shot(w, 'U24-1-after-archive')
  L = await lay(w)
  row('U24 step 1 Raven archived from Outgoing', (!/Outgoing/.test(short(L)) && /Archived · 1/.test(short(L)) && /People · 8/.test(short(L))) ? 'PASS' : 'CHECK', { before: s0, after: short(L), confirm: dlg, note: n1, whatTells: 'note: ' + n1 }, [a1[0], a1[1], a1b])
  await sleep(2500)
  // 2 restore with post in today
  if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${raven}"] .acc-tap`, 800)
  const box0 = await p.locator('#accArPostIn').first().getAttribute('data-value').catch(() => null)
  const pk = await pickDate(w, '#accArPostIn', TODAY)
  const box1 = await p.locator('#accArPostIn').first().getAttribute('data-value').catch(() => null)
  const a2 = await press(w, '#accArRestore', 'U24-2-restore-today', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  const n2 = await noteNow(w)
  L = await lay(w); laySay('U24-2', L)
  const rv = L.items.find(i => i.k === 'ROW' && i.pid === raven)
  const a2b = await shot(w, 'U24-2-after-restore')
  row('U24 step 2 restored with post in today: where his posting went', 'SHOW HIM', { boxDefault: box0, picked: pk, box: box1, note: n2, ravenGroup: rv?.g, ravenTag: rv?.tag ?? null, ravenSub: rv?.sub, page: short(L) }, [a2[0], a2[1], a2b])
  // 3 archive again; restore with post in 13 Dec 26
  await sleep(2500)
  await tap(w, `#page-admin .acc-row[data-person="${raven}"] .acc-tap`, 800)
  await tap(w, '#accEdArchive', 900); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  await sleep(2500)
  if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${raven}"] .acc-tap`, 800)
  await pickDate(w, '#accArPostIn', '2026-12-13')
  await tap(w, '#accArRestore', 1200); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  const n3 = await noteNow(w)
  L = await lay(w)
  const inRows = L.items.filter(i => i.g === 'IN').map(i => i.name + '{' + i.tag + '}')
  const a3 = await shot(w, 'U24-3-incoming')
  row('U24 step 3 re-archived, restored post-in 13 Dec: Incoming above Heron', inRows.join() === 'Raven{posting in 13 Dec},Heron{posting in 14 Dec}' ? 'PASS' : 'CHECK', { note: n3, incoming: inRows, page: short(L) }, [a3])
  // 4 Heron delete: arm, cancel, re-open not armed, then two presses
  await tap(w, rowIn(heron, 'IN'), 800)
  const d1 = await press(w, '#accEdDel', 'U24-4-delete-armed', 700)
  const armed = await p.evaluate(() => ({ cls: document.querySelector('#accEdDel')?.className, words: document.querySelector('#accEdDel')?.textContent.trim(), note: document.querySelector('#accEdDelNote')?.textContent.trim() }))
  await tap(w, '#accEdCancel', 600)
  await tap(w, rowIn(heron, 'IN'), 800)
  const re = await p.evaluate(() => ({ cls: document.querySelector('#accEdDel')?.className, words: document.querySelector('#accEdDel')?.textContent.trim(), note: !!document.querySelector('#accEdDelNote') }))
  const d2 = await shot(w, 'U24-4-reopened-not-armed')
  await tap(w, '#accEdDel', 600)
  const d3 = await press(w, '#accEdDel', 'U24-4-deleted', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  const n4 = await noteNow(w)
  L = await lay(w)
  row('U24 step 4 Heron deleted from Incoming', (!/del-armed/.test(re.cls || '') && !L.items.some(i => i.pid === heron) && /Incoming · 1/.test(short(L))) ? 'PASS' : 'CHECK', { armed, reopened: re, note: n4, page: short(L) }, [d1[0], d1[1], d2, d3[1]])
  // 5 Gannet open on People; Leave War post out none 20 Dec 26; back
  await tap(w, rowIn(gannet, 'PEO'), 800)
  const g0 = await openRow(w)
  const po = await postOut(w, 'Gannet', null, '2026-12-20')
  await users(w)
  L = await lay(w)
  const gn = L.items.find(i => i.k === 'ROW' && i.pid === gannet)
  const g5 = await shot(w, 'U24-5-back-from-leavewar')
  let gRow = null
  const gOpenSel = `#page-admin .acc-row[data-person="${gannet}"] .acc-edit`
  if (await p.locator(gOpenSel).count()) { await p.locator(gOpenSel).scrollIntoViewIfNeeded(); gRow = await shot(w, 'U24-5-gannet-row-in-view') }
  row('U24 step 5 Gannet posted while his row was open; back on Users', 'RECORD', { openBefore: g0?.g, sheetLine: po.line, posted: po.ok, gannetGroup: gn?.g, stillOpen: gn?.open, tag: gn?.tag, page: short(L) }, [g5, gRow].filter(Boolean))
  // 6 Undo with Gannet's row open under Outgoing
  if (!(await openRow(w))) await tap(w, rowIn(gannet, 'OUT'), 800)
  const o6 = await openRow(w)
  const und = await p.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { title: b.title || b.getAttribute('aria-label'), dis: b.disabled } : null })
  FACT('undoBtn', und)
  if (!und || und.dis) {
    const s = await shot(w, 'U24-6-undo-disabled', { x: 0, y: 0, w: 402, h: 60 })
    const tip = await p.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? [b.title, b.getAttribute('aria-label'), b.getAttribute('data-tip')].join(' | ') : null })
    row('U24 step 6 Undo / Redo of the posting with his row open', 'RECORD', { openWas: o6?.g, undoBtn: und, tip, why: 'the top bar Undo is greyed after the Leave War posting' }, [s])
    say('ERRS', JSON.stringify(w.errs)); dump('q-u24.json'); await close(w); await closeAll(); process.exit(0)
  }
  const u6 = await press(w, '#undoBtn', 'U24-6-undo', 1200)
  const n6 = await noteNow(w)
  L = await lay(w)
  const gu = L.items.find(i => i.k === 'ROW' && i.pid === gannet)
  if (await p.locator(gOpenSel).count()) await p.locator(gOpenSel).scrollIntoViewIfNeeded()
  const u6b = await shot(w, 'U24-6-after-undo-row')
  const sU = short(L), pU = ppl(L).length
  const r6 = await press(w, '#redoBtn', 'U24-6-redo', 1200)
  L = await lay(w)
  const gr = L.items.find(i => i.k === 'ROW' && i.pid === gannet)
  const r6b = await shot(w, 'U24-6-after-redo')
  row('U24 step 6 Undo / Redo of the posting with his row open', (gu?.g === 'PEO' && gu?.open && gr?.g === 'OUT') ? 'PASS' : 'CHECK', { openWas: o6?.g, undoBtn: und, undoNote: n6, afterUndo: { g: gu?.g, open: gu?.open, page: sU, people: pU }, afterRedo: { g: gr?.g, open: gr?.open, page: short(L) } }, [u6[0], u6[1], u6b, r6[1], r6b])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u24.json')
} finally { await close(w); await closeAll() }
