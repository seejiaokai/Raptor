// c344-a-w6 v1 (walker A, chat 344) — W6 (Undo/Redo of "+ New squadron" with 149 slid) and W8 (Undo takes away the open, slid squadron 151).
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w6', 'c344-a-w6 v1')

async function make151(s, tag) {
  await A.adminCat(s, 'Squadrons'); await A.press(s, '#sqNew', null, 400); await A.typeIn(s, '#sqNewNum', '151')
  const first = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].find(o => o.value)?.value || null)
  if (first) await s.page.locator('#sqNewAdmin').filter({ visible: true }).first().selectOption(first)
  const m = await A.notesMark(s)
  await A.press(s, '#sqNewSave', `${tag}-151-made`, 900)
  const said = await A.notesSince(s, m)
  const menu = await A.menuOrder ? null : null
  return { said, undo: await A.undoTitle(s), redo: await A.redoTitle(s) }
}
const rowsOf = async s => (await A.dspRows(s)).map(r => `${r.num}${r.open ? '*' : ''}`)

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'P' : 'D'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  const mk = await make151(s, tag)
  row(`${tag} setup — "+ New squadron" 151 with its first admin, Save`, 'RECORD', mk)
  /* ---- W6: Undo */
  await A.onDisplay(s)
  const before = await A.read149(s)
  row(`${tag} Display rows`, 'RECORD', await rowsOf(s))
  await A.dspOpen(s, 149, `${tag}-W6-open`); await A.dspSet(s, 'hue', 200, `${tag}-W6-slid`)
  const slid = await A.read149(s)
  check(`${tag} W6 premise — 149 open and slid, Save lit`, slid.open && slid.saveLit && slid.sw !== before.sw, { before: before.sw, slid: slid.sw })
  const ut = await A.undoTitle(s)
  const m = await A.notesMark(s)
  await A.undo(s, `${tag}-W6-undo`)
  await sleep(300)
  const notes = await A.notesSince(s, m); const w = await A.where(s); const card = await A.discardCard(s)
  await A.shot(s, `${tag}-W6-after-undo`)
  row(`${tag} W6 the Undo: undo title was, said, where it lands`, 'RECORD', { undoTitleBefore: ut, notes, where: w, card })
  check(`${tag} W6 "Undid: …" said`, notes.some(x => /^Undid/.test(x)), { notes })
  await A.onDisplay(s); await A.shot(s, `${tag}-W6-display-after-undo`)
  const rowsAfter = await rowsOf(s)
  const after = await A.read149(s); const c2 = await A.discardCard(s)
  check(`${tag} W6 back on Display: 149 closed, as saved, Save not lit, no card (151 gone: ${rowsAfter.join(',')})`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !c2, { before: before.sw, after, rowsAfter, c2 })
  /* ---- W6: Redo (slide again) */
  await A.dspOpen(s, 149, `${tag}-W6r-open`); await A.dspSet(s, 'hue', 200, `${tag}-W6r-slid`)
  const slid2 = await A.read149(s)
  const rt = await A.redoTitle(s)
  const m2 = await A.notesMark(s)
  await A.redo(s, `${tag}-W6r-redo`)
  await sleep(300)
  const notes2 = await A.notesSince(s, m2); const w2 = await A.where(s)
  await A.shot(s, `${tag}-W6r-after-redo`)
  row(`${tag} W6 the Redo: title was, said, where it lands`, 'RECORD', { slid: slid2.sw, redoTitleBefore: rt, notes: notes2, where: w2 })
  await A.onDisplay(s); await A.shot(s, `${tag}-W6r-display-after-redo`)
  const rows2 = await rowsOf(s)
  const after2 = await A.read149(s)
  check(`${tag} W6 Redo, back on Display: 149 closed, as saved, Save not lit (rows ${rows2.join(',')})`, !after2.open && !after2.openNum && !after2.saveLit && A.same(after2, before) && !(await A.discardCard(s)), { after2, rows2 })
  /* ---- W8: 151 is back after the Redo; open it, slide, Undo takes away the very squadron that is open */
  const has151 = (await A.dspRows(s)).find(r => r.num === '151')
  if (!has151) { row(`${tag} W8`, 'NOT WALKED', { reason: '151 not on Display after the Redo', rows: rows2 }); continue }
  const b151 = await A.read149(s, '151')
  await A.dspOpen(s, 151, `${tag}-W8-open`); await A.dspSet(s, 'hue', 300, `${tag}-W8-slid`)
  const s151 = await A.read149(s, '151')
  check(`${tag} W8 premise — 151 open and slid, Save lit`, s151.open && s151.saveLit && s151.sw !== b151.sw, { start: b151.sw, slid: s151.sw })
  const m3 = await A.notesMark(s)
  await A.undo(s, `${tag}-W8-undo`); await sleep(400)
  const n3 = await A.notesSince(s, m3); const w3 = await A.where(s)
  const blank = await s.page.evaluate(() => ({ bodyText: document.body.innerText.replace(/\s+/g, ' ').trim().length, root: !!document.querySelector('#page-admin, #vWeek, #luser') }))
  await A.shot(s, `${tag}-W8-after-undo`)
  row(`${tag} W8 the Undo that takes 151 away`, 'RECORD', { notes: n3, where: w3, blank })
  await A.onDisplay(s); await A.shot(s, `${tag}-W8-display-after-undo`)
  const rows3 = await rowsOf(s); const pv3 = (await A.snap(s)).pv
  check(`${tag} W8 no blank page; 151 gone from Display's list and the preview's Show (rows ${rows3.join(',')})`, blank.bodyText > 50 && blank.root && !rows3.some(r => r.startsWith('151')) && !(pv3 && pv3.show.some(b => b.t === '151')), { rows3, show: pv3 && pv3.show.map(b => b.t), blank })
  /* Redo: 151 back, closed, on its starting colour */
  const m4 = await A.notesMark(s)
  await A.redo(s, `${tag}-W8-redo`); await sleep(400)
  const n4 = await A.notesSince(s, m4); const w4 = await A.where(s)
  await A.onDisplay(s); await A.shot(s, `${tag}-W8-display-after-redo`)
  const r151 = await A.read149(s, '151'); const rows4 = await rowsOf(s)
  check(`${tag} W8 Redo: 151 back, closed, on its starting colour (rows ${rows4.join(',')})`, r151.hasRow && !r151.open && r151.sw === b151.sw, { start: b151.sw, now: r151, notes: n4, where: w4 })
}
await A.finish()
