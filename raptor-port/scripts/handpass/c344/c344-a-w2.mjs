// c344-a-w2 v1 (walker A, chat 344) — W2 the view switch (D3363): slide 149, to the member view and back.
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w2', 'c344-a-w2 v1')

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'P' : 'D'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  await A.onDisplay(s)
  const before = await A.read149(s)
  await A.dspOpen(s, 149, `${tag}-open`); await A.dspSet(s, 'hue', 200, `${tag}-slid`)
  const slid = await A.read149(s)
  check(`${tag} premise — 149 open, Save lit`, slid.open && slid.saveLit && slid.sw !== before.sw, { before, slid })
  const m = await A.notesMark(s)
  const how = await A.switchView(s, `${tag}-to-member`)
  await sleep(500)
  const w1 = await A.where(s)
  row(`${tag} member view reached (${how})`, how ? 'RECORD' : 'FAIL', { how, where: w1, card: await A.discardCard(s), notes: await A.notesSince(s, m) })
  await A.shot(s, `${tag}-member-view`)
  /* the bell in the member view: 149's Show button / lines in the saved colour, never the slid one */
  await A.bellOpen(s, `${tag}-member-bell`)
  await A.showPress(s, 149, `${tag}-member-bell-149on`)
  const bb = await A.bellRead(s)
  await A.shot(s, `${tag}-member-bell-list`, '[data-testid="bell-list"]')
  const b149 = bb && bb.show.find(x => x.t === '149')
  row(`${tag} member view's bell, 149 switched on under Show`, 'RECORD', { show: bb && bb.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color} / ${x.bg} / ${x.border}`), lines: bb && bb.lines.slice(0, 4).map(l => l.words + ' | ' + (l.num && l.num.color)) })
  check(`${tag} member view: 149's Show button on, and never in the slid colour`, !!b149 && b149.on && !JSON.stringify(bb).includes('62, 163'), { b149 })
  await A.bellClose(s)
  const how2 = await A.switchView(s, `${tag}-back-admin`)
  await sleep(500)
  const w2 = await A.where(s)
  row(`${tag} back to the admin view (${how2})`, how2 ? 'RECORD' : 'FAIL', { how2, where: w2 })
  await A.onDisplay(s)
  await A.shot(s, `${tag}-display-after`)
  const after = await A.read149(s); const notes = await A.notesSince(s, m); const card = await A.discardCard(s)
  check(`${tag} Display after the view switch: 149 closed, as saved, Save not lit, no note, no question`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !card && notes.length === 0, { before, after, notes, card })
}
await A.finish()
