// c344-b-w13 v1 (walker B, 11 Dec 26) — W13: 149 open but NOT slid; each door from a fresh open; RECORD whether the row closes.
const { A, make151, gifts, look, base, judgeDropped, doorPick, doorView, doorUndo, doorRedo, doorLine, quiet, sleep, say, shot } = await import('./c344-b-lib.mjs')
const { row } = A
A.lot('w13', 'c344-b-w13 v1')
for (const size of [A.DESK]) {
  const t = size.touch ? 'P' : 'D'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  const u = await make151(s, `${t}w13`); await A.setAccess(s, 'Hunter', 149, 'plan')
  await A.display(s)
  const b = await base(s)
  row(`${t} W13 setup — Saber, 151 made, Display shown; 149 saved colour`, 'RECORD', { b, undo: u })
  const openFresh = async tag => { const l0 = await look(s); if (!l0.onDisplay) await A.display(s); const l1 = await look(s); if (l1.open) await A.dspOpen(s, 149); await A.dspOpen(s, 149, `${t}w13-${tag}-open`); return look(s) }
  const record = async (tag, door) => {
    const l0 = await openFresh(tag)
    await quiet(s); const m = await A.notesMark(s)
    const w0 = await A.where(s)
    await door()
    await sleep(500)
    let w1 = await A.where(s)
    const onD = (await look(s)).onDisplay
    const l1 = await look(s)
    const notes = await A.notesSince(s, m)
    await shot(s, `${t}w13-${tag}-after`)
    row(`${t} W13 ${tag} — 149 open, nothing slid, then the door`, 'RECORD', { openBefore: l0.open, rowClosedAfter: onD ? l1.open !== '149' : 'page left Display', where: { before: w0, after: w1 }, onDisplay: onD, notes, card: l1.card, saveLit: l1.saveLit, picked: l1.picked })
    return { l1, onD }
  }
  await record('pick', () => doorPick(s, 149, `${t}w13-pick-press`))
  await doorPick(s, 142)           // back in view 142
  await record('view-switch', async () => { await doorView(s, `${t}w13-view-press`) })
  await doorView(s); await sleep(500); await A.display(s)
  await record('undo', () => doorUndo(s, `${t}w13-undo-press`))
  await A.display(s)
  await record('redo', () => doorRedo(s, `${t}w13-redo-press`))
  await A.display(s)
  await A.dspOpen(s, 149).catch(() => {})
  /* his own account's line: Hunter, given Plan of 149 by Saber (Saber made no line of his own) */
  await A.signOut(s)
  await A.signIn(s, 'ad2')
  await A.display(s)
  await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true }); await A.bellClose(s)
  const l0 = await openFresh('ownline'); await quiet(s); const m = await A.notesMark(s)
  await doorLine(s, /^Hunter/, `${t}w13-ownline-press`)
  await sleep(500)
  const l1 = await look(s); const notes = await A.notesSince(s, m); const w1 = await A.where(s)
  await shot(s, `${t}w13-ownline-after`)
  row(`${t} W13 own line (Hunter, his own account's line) — 149 open, nothing slid`, 'RECORD', { openBefore: l0.open, openAfter: l1.open, onDisplay: l1.onDisplay, where: w1, notes, card: l1.card })
}
await A.finish()
