// c344-a-w3a v1 (walker A, chat 344) — W3 first half: Saber's bell, 149 on under Show; a 149 line (Kestrel gave Hunter Plan of 149) pressed with 149 slid.
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w3a', 'c344-a-w3a v1')
const re = /Hunter.*Given Plan of 149 . Kestrel/

const p = await A.profile(); const s = await A.win(p)
await A.signIn(s, 'ad9')
row('world — Kestrel (149 in view) gives Hunter Plan of 149', 'RECORD', { inView: await A.inView(s), said: await A.setAccess(s, 'Hunter', 149, 'plan') })
await A.signOut(s); await A.signIn(s, 'ad')
await A.bellOpen(s, 'saber-bell'); await A.showSet(s, { '142': true, '149': true })
const b0 = await A.bellRead(s)
row("Saber's bell, 142 and 149 on under Show (D2198)", 'RECORD', { show: b0.show.map(x => x.t + (x.on ? '+' : '-')), lines: b0.lines.map(l => `${l.words} :: ${l.num && l.num.t}/${l.after && l.after.t} unread ${l.unread}`), inView: await A.inView(s) })
await A.shot(s, 'saber-bell-list', '[data-testid="bell-list"]'); await A.bellClose(s)

for (const [id, startPick] of [['W3a-1', '142'], ['W3a-2', '142']]) {
  if (id === 'W3a-2') { /* second try: 149 saved green first, then slid, then the line — dropped to green; the line is read already, so a second line is needed */ break }
  if ((await A.inView(s)) !== startPick) await A.pickAny(s, startPick)
  await A.onDisplay(s)
  const before = await A.read149(s)
  await A.dspOpen(s, 149, `${id}-open`); await A.dspSet(s, 'hue', 200, `${id}-slid`)
  const slid = await A.read149(s)
  check(`${id} premise — 149 open and slid, Save lit, 142 in view`, slid.open && slid.saveLit && slid.sw !== before.sw && (await A.inView(s)) === '142', { before: before.sw, slid: slid.sw })
  await A.bellOpen(s, `${id}-bell`)
  const b1 = await A.bellRead(s); const l0 = b1.lines.find(x => re.test(x.words))
  if (!l0) { row(`${id} the 149 line`, 'NOT WALKED', { lines: b1.lines.map(x => x.words) }); break }
  const m = await A.notesMark(s)
  await A.lineTap(s, re, `${id}-line-pressed`)
  await sleep(700)
  const w = await A.where(s); const notes = await A.notesSince(s, m); const card = await A.discardCard(s)
  await A.shot(s, `${id}-after-line`)
  const pg = await s.page.evaluate(() => ({ page: window.CURPAGE, heads: [...document.querySelectorAll('#page-admin .adm-cat.on, #page-admin h1, #page-admin h2')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)) }))
  row(`${id} where the line took him`, 'RECORD', { where: w, pg, notes, card, inView: await A.inView(s), lineBefore: { words: l0.words, unread: l0.unread } })
  check(`${id} the press went through to 149 (149 in the button)`, w.picked === '149', { where: w })
  if (!(await A.bellOpenNow(s))) await A.bellOpen(s)
  const b2 = await A.bellRead(s); const l1 = b2 && b2.lines.find(x => re.test(x.words))
  await A.shot(s, `${id}-bell-after`, '[data-testid="bell-list"]'); await A.bellClose(s)
  check(`${id} line read (unread ${l0.unread} -> ${l1 ? l1.unread : 'gone'})`, !!l0.unread && (!l1 || !l1.unread), { l0: l0.unread, l1: l1 && l1.unread })
  await A.onDisplay(s); await A.shot(s, `${id}-display-after`)
  const after = await A.read149(s); const card2 = await A.discardCard(s)
  check(`${id} back on Display: 149 closed, as saved (gold), Save not lit, no note, no card`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !card2 && notes.length === 0, { before: before.sw, after, notes, card2 })
}
await A.finish()
