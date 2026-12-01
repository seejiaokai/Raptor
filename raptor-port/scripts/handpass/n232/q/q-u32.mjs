// q-u32 - U32 on the phone: Kestrel posts himself out. Set-up: the base world (a fresh copy; last in its world).
// Signed in: Kestrel, then Hunter, then Saber. A posting is taken back by the posting sheet's own "Undo post out" on his
// greyed day (the top bar's Undo refuses a posting, its greyed title says so). node scripts/handpass/n232/q/q-u32.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, pick, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, postOut, rowIn, pressAt, noteNow, vis, TT, nrm } from './q-lib.mjs'
say('q-u32 v1')
folder('U32')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
import { undoPostOut } from './q-undo.mjs'
const undoPost = (cs) => undoPostOut(w, cs, 'U32-undo-' + Date.now())
async function undoPostOld(cs, iso) {
  await go(w, 'leavewar'); await sleep(1200)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await p.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  const cell = TT(`cell-${pid}-${iso}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) { if (await vis(w, TT('month-JAN')).count()) await tap(w, TT('month-JAN'), 1200); else break }
  if (!(await vis(w, cell).count())) return 'no cell ' + iso
  await tap(w, cell, 800)
  const sheet = nrm(await p.locator('[role="dialog"]').filter({ visible: true }).last().innerText().catch(() => '')).slice(0, 200)
  if (!(await vis(w, TT('postout-undo')).count())) return 'no undo: ' + sheet
  await tap(w, TT('postout-undo'), 1000)
  return 'undone: ' + sheet
}
try {
  await signIn(w, 'ad9')
  // 1 no outcome, 18 Jan 27
  const r1 = await postOut(w, 'Kestrel', null, '2027-01-18', { confirm: false, picPre: 'U32-1-sheet-none' })
  const warn1 = await p.evaluate(() => [...document.querySelectorAll('[data-testid="po-blocked"], [data-testid="post-err"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  await tap(w, TT('po-confirm'), 1000)
  const n1 = await noteNow(w)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  row('U32 step 1 the sheet before "Post out" (no outcome)', 'RECORD', { line: r1.line, warnings: warn1, note: n1 }, [r1.pre])
  // 2 Users
  await users(w)
  let L = await lay(w); laySay('U32-2', L)
  const k = L.items.find(i => i.pid === 'kes9')
  if (k) await p.locator(rowIn('kes9', k.g)).scrollIntoViewIfNeeded()
  const t2 = k ? await pressAt(w, rowIn('kes9', k.g), 'U32-2-own-row-press', 800) : []
  const o2 = await openRow(w)
  row('U32 step 2 Users: Kestrel under Outgoing, his own row', (k?.g === 'OUT' && /People · 9/.test(short(L)) && /ad9/.test(k?.sub || '') && /you/.test(k?.txt || '') && !o2) ? 'PASS' : 'CHECK', { page: short(L), row: k && { g: k.g, sub: k.sub, tag: k.tag }, openedByPress: !!o2 }, t2)
  // 3 Undo; again with Overseas Sqn
  const u3 = await undoPost('Kestrel', '2027-01-18')
  const r3 = await postOut(w, 'Kestrel', 'overseas', '2027-01-18', { confirm: false, picPre: 'U32-3-sheet-overseas' })
  const warn3 = await p.evaluate(() => [...document.querySelectorAll('[data-testid="po-blocked"], [data-testid="post-err"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  const conf3 = await p.evaluate(() => { const b = document.querySelector('[data-testid="po-confirm"]'); return b ? { dis: b.disabled, t: b.textContent.trim() } : null })
  await tap(w, TT('po-confirm'), 1000); const n3 = await noteNow(w)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  await users(w); L = await lay(w)
  const k3 = L.items.find(i => i.pid === 'kes9')
  if (k3) await p.locator(`#page-admin .acc-row[data-person="kes9"]`).scrollIntoViewIfNeeded()
  const s3 = await shot(w, 'U32-3-users-overseas')
  row('U32 step 3 again with Overseas Sqn: the sheet\'s words; his Outgoing row', (warn3.some(x => /last admin/.test(x)) && !conf3?.dis) ? 'PASS' : 'CHECK', { undo: u3, line: r3.line, warnings: warn3, confirm: conf3, note: n3, row: k3 && { g: k3.g, sub: k3.sub, tag: k3.tag, txt: k3.txt } }, [r3.pre, s3])
  // 4 Undo; again with Delete: the sheet's warning and the "Delete Kestrel?" card (Cancelled)
  const u4 = await undoPost('Kestrel', '2027-01-18')
  const r4 = await postOut(w, 'Kestrel', 'delete', '2027-01-18', { confirm: false, picPre: 'U32-4-sheet-delete' })
  const warn4 = await p.evaluate(() => [...document.querySelectorAll('[data-testid="po-blocked"], [data-testid="post-err"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  await tap(w, TT('po-confirm'), 900)
  const card = nrm(await p.locator('[data-testid="po-delete-ask"]').innerText().catch(() => '')) || null
  const s4 = await shot(w, 'U32-4-delete-card')
  if (await vis(w, TT('po-delete-cancel')).count()) await tap(w, TT('po-delete-cancel'), 600)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  row('U32 step 4 again with Delete: the sheet\'s warning and the card (cancelled)', 'RECORD', { undo: u4, line: r4.line, warnings: warn4, card }, [r4.pre, s4])
  // back to a posting with no outcome for steps 5 and 6
  const r4b = await postOut(w, 'Kestrel', null, '2027-01-18')
  await signOut(w)
  // 5 Hunter on 149
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowIn('kes9', 'OUT'), 800)
  const o5 = await openRow(w)
  await p.selectOption('#accEdRole', { label: 'Member' }).catch(e => say('  role', String(e).slice(0, 80))); await sleep(300)
  const w5 = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .od-err, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  await p.locator('#page-admin .acc-edit').scrollIntoViewIfNeeded()
  const s5a = await shot(w, 'U32-5-hunter-opens-kestrel')
  await tap(w, '#accEdSave', 900).catch(() => {}); const n5 = await noteNow(w)
  const w5b = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .od-err, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  const s5b = await shot(w, 'U32-5-hunter-member-save')
  const role5 = (await lay(w)).items.find(i => i.pid === 'kes9')?.sub
  if (await openRow(w)) await tap(w, '#accEdCancel', 500)
  row('U32 step 5 Hunter opens Kestrel under Outgoing: controls and the last-admin words', (w5.concat(w5b, [n5]).some(x => /Kestrel is 149's last admin. Only 149's own admins or a master admin can make another/.test(x))) ? 'PASS' : 'CHECK', { g: o5?.g, btns: o5?.btns, inputs: o5?.inputs, notesOnOpen: o5?.notes, afterMember: w5, saveNote: n5, afterSave: w5b, kestrelRowAfter: role5 }, [s5a, s5b])
  await signOut(w)
  // 6 Saber on 149
  await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await tap(w, rowIn('kes9', 'OUT'), 800)
  const o6 = await openRow(w)
  await p.selectOption('#accEdRole', { label: 'Member' }).catch(() => {}); await sleep(300)
  const w6 = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .od-err, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  await tap(w, '#accEdSave', 900).catch(() => {}); const n6 = await noteNow(w)
  const w6b = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .od-err, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  if (await openRow(w)) await p.locator('#page-admin .acc-edit').scrollIntoViewIfNeeded()
  const s6 = await shot(w, 'U32-6-saber-member-save')
  const role6 = (await lay(w)).items.find(i => i.pid === 'kes9')?.sub
  row('U32 step 6 Saber opens it: the last-admin words', (w6.concat(w6b, [n6]).some(x => /Kestrel is 149's last admin. Make another admin of 149 first/.test(x))) ? 'PASS' : 'CHECK', { g: o6?.g, notesOnOpen: o6?.notes, afterMember: w6, saveNote: n6, afterSave: w6b, kestrelRowAfter: role6 }, [s6])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u32.json')
} finally { await close(w); await closeAll() }
