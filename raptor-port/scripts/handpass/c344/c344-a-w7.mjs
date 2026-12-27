// c344-a-w7 v1 (walker A, chat 344) — W6 second half (Astra's A-S1: one Section order arrow on Admin -> Squadron config, Undo/Redo with 149 slid)
// and W7 (an Undo of a change on another page — an input filed on Inputs — with 149 slid).
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w7', 'c344-a-w7 v1')

async function slideThen(s, tag, doorName, doorFn, wantWord) {
  await A.onDisplay(s)
  const rows0 = await A.dspRows(s); if (rows0.find(r => r.open)) await A.dspOpen(s, rows0.find(r => r.open).num)
  const before = await A.read149(s)
  await A.dspOpen(s, 149, `${tag}-open`); await A.dspSet(s, 'hue', 200, `${tag}-slid`)
  const slid = await A.read149(s)
  check(`${tag} premise — 149 open and slid, Save lit`, slid.open && slid.saveLit && slid.sw !== before.sw, { before: before.sw, slid: slid.sw })
  const t = doorName === 'Undo' ? await A.undoTitle(s) : await A.redoTitle(s)
  const m = await A.notesMark(s)
  await doorFn(s, `${tag}-${doorName.toLowerCase()}`); await sleep(300)
  const notes = await A.notesSince(s, m); const w = await A.where(s); const card = await A.discardCard(s)
  await A.shot(s, `${tag}-after-${doorName.toLowerCase()}`)
  row(`${tag} ${doorName}: title was, said, where it lands`, 'RECORD', { title: t, notes, where: w, card })
  check(`${tag} "${wantWord}…" said`, notes.some(x => new RegExp('^' + wantWord).test(x)), { notes })
  const keptDisplay = !!(await A.dspRows(s)).length
  row(`${tag} ${doorName} kept Display on screen?`, 'RECORD', { keptDisplay, slideStill: keptDisplay ? await A.read149(s) : null })
  await A.onDisplay(s); await A.shot(s, `${tag}-display-after-${doorName.toLowerCase()}`)
  const after = await A.read149(s); const c2 = await A.discardCard(s)
  check(`${tag} back on Display: 149 closed, as saved, Save not lit, no note beyond "${wantWord}", no card`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !c2 && notes.every(x => new RegExp('^' + wantWord).test(x)), { before: before.sw, after, notes, c2 })
  return keptDisplay
}

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'P' : 'D'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  /* ---- A-S1: a Section order arrow */
  await A.adminCat(s, 'Squadron config')
  const arrowSel = '[aria-label="Move Duties down"]'
  const before = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [aria-label^="Move "][aria-label$=" up"]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.getAttribute('aria-label').replace(/^Move | up$/g, '')))
  const m0 = await A.notesMark(s)
  await A.press(s, arrowSel, `${tag}-arrow`, 700)
  const after = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [aria-label^="Move "][aria-label$=" up"]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.getAttribute('aria-label').replace(/^Move | up$/g, '')))
  row(`${tag} setup — Squadron config, "Move Duties down"`, before.join() !== after.join() ? 'RECORD' : 'FAIL', { before, after, notes: await A.notesSince(s, m0), undo: await A.undoTitle(s) })
  const k1 = await slideThen(s, `${tag}-A-S1-undo`, 'Undo', A.undo, 'Undid')
  row(`${tag} A-S1 RECORD: an Undo that keeps Display on screen? (config arrow)`, 'RECORD', { kept: k1 })
  const k2 = await slideThen(s, `${tag}-A-S1-redo`, 'Redo', A.redo, 'Redid')
  row(`${tag} A-S1 RECORD: a Redo that keeps Display on screen? (config arrow)`, 'RECORD', { kept: k2 })
  /* ---- W7: an input filed on Inputs, then the Undo */
  const f = await A.fileInput(s, '2026-12-16', 'dj', 'Training', `${tag}-W7-filed`)
  row(`${tag} W7 setup — an input filed on Inputs`, f ? 'RECORD' : 'NOT WALKED', { said: f, undo: await A.undoTitle(s) })
  const k3 = await slideThen(s, `${tag}-W7-undo`, 'Undo', A.undo, 'Undid')
  row(`${tag} W7 RECORD: an Undo that keeps Display on screen? (input filed)`, 'RECORD', { kept: k3 })
}
await A.finish()
