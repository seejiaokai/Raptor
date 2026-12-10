// c344-a-w3 v1 (walker A, chat 344) — W3 (a 149 line; a 142 posting line) and W4 (his own account's line): Hunter's bell.
// World through Saber's own controls: Hunter Plan of 149, Kestrel Plan of 142, Ranger View of 149 (lines for 142's and 149's admins).
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w3', 'c344-a-w3 v1')

async function world(s) {
  await A.signIn(s, 'ad')
  const a = await A.setAccess(s, 'Hunter', 149, 'plan')
  const b = await A.setAccess(s, 'Kestrel', 142, 'plan')
  const c = await A.setAccess(s, 'Ranger', 149, 'view')
  await A.pickAny(s, '149'); const d = await A.addPerson(s, { cs: 'Newt', ini: 'NW', seat: 'FCP' }, 'world-add-newt'); await A.pickAny(s, '142')
  row('world - Hunter Plan 149, Kestrel Plan 142, Ranger View 149, Newt added in 149', 'RECORD', { a, b, c, d })
  await A.signOut(s); await A.signIn(s, 'ad2')
}
const lineRead = async (s, re) => { const b = await A.bellRead(s); const l = b && b.lines.find(x => re.test(x.words)); return l ? { words: l.words, unread: l.unread, num: l.num && l.num.t, after: l.after && l.after.t } : null }

async function door(s, tag, id, re, expectPicked) {
  /* back to a clean start: 142 picked, bell closed, Display shown */
  await A.bellClose(s)
  if ((await A.inView(s)) !== '142') await A.pickAny(s, '142')
  await A.onDisplay(s)
  const rows0 = await A.dspRows(s); if (rows0.find(r => r.open)) await A.dspOpen(s, rows0.find(r => r.open).num)
  const before = await A.read149(s)
  await A.dspOpen(s, 149, `${id}-open`); await A.dspSet(s, 'hue', 200, `${id}-slid`)
  const slid = await A.read149(s)
  check(`${id} premise — 149 open and slid, Save lit`, slid.open && slid.saveLit && slid.sw !== before.sw, { before: before.sw, slid: slid.sw })
  await A.bellOpen(s, `${id}-bell`)
  const l0 = await lineRead(s, re)
  if (!l0) { row(`${id} the line`, 'NOT WALKED', { reason: 'no line matching', lines: (await A.bellRead(s)).lines.map(x => x.words) }); return }
  const m = await A.notesMark(s)
  await A.lineTap(s, re, `${id}-line-pressed`)
  await sleep(600)
  const w = await A.where(s); const notes = await A.notesSince(s, m); const card = await A.discardCard(s)
  await A.shot(s, `${id}-after-line`)
  const pg = await s.page.evaluate(() => ({ page: window.CURPAGE, heads: [...document.querySelectorAll('h1,h2,.page-title,#page-admin .adm-cat.on')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)).slice(0, 4), row: [...document.querySelectorAll('.acc-row.open, [data-testid="acc-sq"]')].length }))
  row(`${id} where the line took him`, 'RECORD', { where: w, pg, notes, card, lineBefore: l0 })
  /* the line read */
  if (!(await A.bellOpenNow(s))) await A.bellOpen(s)
  const l1 = await lineRead(s, re)
  await A.shot(s, `${id}-bell-after`, '[data-testid="bell-list"]')
  await A.bellClose(s)
  /* back on Display */
  if (expectPicked && (await A.inView(s)) !== '142') { /* stay on the picked squadron: Display of it */ }
  await A.onDisplay(s)
  await A.shot(s, `${id}-display-after`)
  const after = await A.read149(s); const card2 = await A.discardCard(s)
  check(`${id} line read (unread ${l0.unread} -> ${l1 ? l1.unread : 'gone'})`, !!l0.unread && (!l1 || !l1.unread), { l0, l1 })
  check(`${id} Display after: 149 closed, as saved, Save not lit, no note, no card`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !card2 && notes.length === 0, { before: before.sw, after, notes, card2 })
  return { w, pg }
}

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'P' : 'D'
  const p = await A.profile({ size }); const s = await A.win(p)
  await world(s)
  await A.bellOpen(s, `${tag}-hunter-bell`); await A.showSet(s, { '142': true, '149': true })
  const b = await A.bellRead(s)
  row(`${tag} Hunter's bell`, 'RECORD', { show: b.show.map(x => x.t + (x.on ? '+' : '-')), lines: b.lines.map(l => l.words + ' :: ' + (l.num && l.num.t) + '/' + (l.after && l.after.t)) })
  await A.shot(s, `${tag}-hunter-bell-list`, '[data-testid="bell-list"]'); await A.bellClose(s)
  if (!size.touch) await door(s, tag, `${tag}-W3a-149line`, /Newt/, true)
  await door(s, tag, `${tag}-W3b-142line`, /Kestrel.*Plan of 142/, false)
  await door(s, tag, `${tag}-W4-own`, /Hunter.*Plan of 149/, false)
}
await A.finish()
