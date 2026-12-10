// c344-b-w9 v1 (walker B, 11 Dec 26) — W9: "Not saved" (desktop). World made in an ordinary tab, then a second tab of the same profile with ?savefail (c310-rewalk v47's recipe).
// Part 1 Kestrel (149's admin, given Plan of 142): (i) the pick, (ii) a 149 line, (iii) his own account's line. Part 2 Saber: (iv) the top bar's Undo.
//   node scripts/handpass/c344/c344-b-w9.mjs --dist <build> --out <folder>
const { A, make151, gifts, look, base, quiet, slide, judgeStays, judgeDropped, doorPick, doorLine, doorUndo, sleep, say, shot, press } = await import('./c344-b-lib.mjs')
const { row, check } = A
A.lot('w9', 'c344-b-w9 v1')
const t = 'D'
const p = await A.profile(); const s = await A.win(p)
await A.signIn(s, 'ad')
row('setup — Saber gives Hunter Plan of 149 and Kestrel Plan of 142', 'RECORD', await gifts(s))
await A.signIn(s, 'ad9')
await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true }); const b0 = await A.bellRead(s)
row('setup — Kestrel\'s bell (ordinary tab)', 'RECORD', { lines: b0 && b0.lines.map(l => l.id + ' :: ' + l.words) })
await A.bellClose(s); await A.signOut(s)

const f = await A.win(p, '?savefail')
await A.signIn(f, 'ad9')
await A.pick(f, 142)
await A.display(f)
const saved = await base(f)
await A.dspOpen(f, 149, 'w9-open'); await A.dspSet(f, 'hue', 200); await A.dspSave(f, 'w9-save-refused')
const band = await A.band(f)
check('W9 setup — the failed Save raises "Not saved"', !!band && /Not saved/.test(band), { band, saved })
await shot(f, 'w9-band')
const goldBefore = { ...saved }
Object.assign(saved, await base(f)) // the colour the refused Save left standing (read once; the first read, gold, is kept as goldBefore)
row('W9 setup — what 149 wears after the refused Save', 'RECORD', { goldBefore, afterRefusedSave: saved })
const reslide = async (tag, hue = 220) => { await A.dspSet(f, 'hue', hue); const l = await look(f); await shot(f, `w9-${tag}-slid`); return l }
/* (i) the pick */
{
  const l = await reslide('i'); await quiet(f); const m = await A.notesMark(f)
  await doorPick(f, 149, 'w9-i-pick-press')
  await sleep(600)
  const st = await judgeStays(f, 220, m); const w = await A.where(f); const bd = await A.band(f)
  await shot(f, 'w9-i-after')
  check('W9 (i) under "Not saved" the pick of 149 is refused: slide stays, picked still 142, a note said', st.ok && st.l.picked === '142' && st.notes.length > 0, { picked: st.l.picked, open: st.l.open, hue: st.l.hue, saveLit: st.l.saveLit, notes: st.notes, band: bd, where: w })
}
/* (ii) a 149 line, 142 in view */
await A.bellOpen(f); await A.showSet(f, { '142': true, '149': true }); const bl = await A.bellRead(f); await A.bellClose(f)
row('W9 the bell under "Not saved"', 'RECORD', { lines: bl && bl.lines.map(l => l.id + ' :: ' + l.words + ' :: unread ' + l.unread) })
{
  await reslide('ii', 240); await quiet(f); const m = await A.notesMark(f)
  await doorLine(f, /Hunter/, 'w9-ii-line-press')
  await sleep(600)
  const st = await judgeStays(f, 240, m); const w = await A.where(f)
  const bb = await A.bellRead(f); const hl = bb && bb.lines.find(l => /Hunter/.test(l.words))
  await shot(f, 'w9-ii-after')
  check('W9 (ii) a 149 line under "Not saved": refused, the line unread, the list open, the slide stays', st.ok && w.bellOpen && !!hl && hl.unread && st.l.picked === '142', { picked: st.l.picked, open: st.l.open, hue: st.l.hue, notes: st.notes, bellOpen: w.bellOpen, lineUnread: hl && hl.unread, where: w })
  await A.bellClose(f)
}
/* (iii) his own account's line */
{
  await reslide('iii', 260); await quiet(f); const m = await A.notesMark(f)
  await doorLine(f, /Kestrel/, 'w9-iii-line-press')
  await sleep(600)
  const j = await judgeDropped(f, saved, m); const w = await A.where(f)
  const bb = await A.bellRead(f); const hl = bb && bb.lines.find(l => /Kestrel/.test(l.words))
  await shot(f, 'w9-iii-after')
  check('W9 (iii) his own account\'s line under "Not saved": read, no note, the slide dropped (not refused)', j.ok && (!hl || !hl.unread), { why: j.why, open: j.l.open, notes: j.notes, lineUnread: hl ? hl.unread : 'no line drawn', where: w })
  await A.bellClose(f)
}
/* (iv) Saber, the top bar's Undo */
const p2 = await A.profile(); const f2 = await A.win(p2, '?savefail')
await A.signIn(f2, 'ad')
const u = await make151(f2, 'w9-iv'); const bd2 = await A.band(f2)
row('W9 (iv) setup — Saber in a fresh ?savefail tab makes 151', 'RECORD', { undo: u, band: bd2 })
await A.display(f2)
const sv = await base(f2)
await A.dspOpen(f2, 149); await A.dspSet(f2, 'hue', 200); await shot(f2, 'w9-iv-slid')
await quiet(f2); const m4 = await A.notesMark(f2)
const ut = await A.undoTitle(f2)
await doorUndo(f2, 'w9-iv-undo-press')
await sleep(700)
const w4 = await A.where(f2); const n4 = await A.notesSince(f2, m4); const bd3 = await A.band(f2)
await shot(f2, 'w9-iv-after')
const l4 = await look(f2)
row('W9 (iv) the top bar\'s Undo under "Not saved" — taken? does the slide go? (RECORD)', 'RECORD', { undoBefore: ut, where: w4, notes: n4, band: bd3, onDisplay: l4.onDisplay, rowOpen: l4.open, hue: l4.hue, saveLit: l4.saveLit })
await A.finish()
