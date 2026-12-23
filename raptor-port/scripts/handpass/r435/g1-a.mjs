// g1-a v3 (walker G1) — G1-01 (the nine cells), G1-02 (note look), G1-03 (Placed line), G1-04 (quiet line), one size per run
// v2: bids kept apart (next-door bids of one leave join — v1 joined 12 and 13), the war's real storage keys
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-a v3'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`a-${sz}`, 'g1-a v3')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const D = { whole: 10, am: 5, pm: 16, halves: 19, rem: 104, file: 106, two: 120, long: 124, none: 130, pend: 23, appr: 25, mix: 27 }
await G.signInWar(s, 'us')
say('Ranger grid id', s.pid)
const cellAt = async d => { await press(s, T(d >= 100 ? 'month-MAR' : 'month-FEB'), null, 600); return G.cell(s, d) }
/* ---- the world: Ranger's bids ---- */
await G.place(s, D.whole, { remark: 'Wedding', files: ['a1'], tag: N('w-whole') })
await G.place(s, D.am, { por: 'am', tag: N('w-am') })
await G.place(s, D.pm, { por: 'pm', tag: N('w-pm') })
await G.place(s, D.halves, { por: 'am', tag: N('w-halvesA') })
await G.place(s, D.halves, { por: 'pm', tag: N('w-halvesB') })
await G.place(s, D.rem, { remark: 'Remark only here', tag: N('w-rem') })
await G.place(s, D.file, { files: ['a1'], tag: N('w-file') })
await G.place(s, D.two, { files: ['a1', 'a2'], tag: N('w-two') })
await G.place(s, D.long, { remark: ('Wedding party far away relatives coming from overseas '.repeat(4)).slice(0, 200), tag: N('w-long') })
await G.place(s, D.none, { tag: N('w-none') })
await G.place(s, D.pend, { tag: N('w-pend') })
await G.place(s, D.appr, { por: 'pm', tag: N('w-appr') })
await G.place(s, D.mix, { por: 'am', tag: N('w-mixA') })
await G.place(s, D.mix, { por: 'pm', code: 'OL', tag: N('w-mixB') })
for (const k of Object.keys(D)) say('  cell', k, D[k], await cellAt(D[k]))
const st0 = await G.recs(s, s.pid); say('  saved records of Ranger', st0.length, J(st0[0]))
row(N('W0 saved records readable under raptor:leavewar/u142@rec:…'), st0.length >= 13 ? 'PASS' : 'FAIL', { count: st0.length, sample: st0.slice(0, 3) })
/* ---- Saber refuses / approves ---- */
await G.swapTo(s, 'ad')
for (const k of ['whole', 'am', 'pm', 'rem', 'file', 'two', 'long', 'none']) await G.refuse(s, D[k], N('s-' + k))
await G.refuse(s, D.halves, N('s-halves'))
{ await G.openDay(s, D.appr, N('s-appr-open')); if (await G.shown(s, T('decide-approve'))) await press(s, T('decide-approve'), N('s-appr'), 900); await G.closeWin(s) }
await G.swapTo(s, 'us')
for (const k of Object.keys(D)) say('  R cell', k, D[k], await cellAt(D[k]))
const st1 = await G.recs(s, s.pid)
say('  Ranger records now', J(st1.map(r => ({ d: r.date, c: r.code, st: r.state, h: r.half, rm: r.remarks, docs: r.docs && r.docs.length }))))

/* ---- G1-01: refused X new Y ---- */
async function cycle(id, d, por, code = 'OL') {
  const before = await cellAt(d)
  const up = await G.openDay(s, d, N(`${id}-open`))
  if (!up) {
    const dl = await G.dayListUp(s); if (dl) await shot(s, N(id + '-daylist'))
    const txt = dl ? await s.page.evaluate(() => document.querySelector('[data-testid="daylist-sheet"]').innerText.replace(/\s+/g, ' ').slice(0, 500)) : null
    row(N(id), 'RECORD', { why: 'the one-day bid window did not open', dayListUp: dl, before, daylistText: txt }); await G.closeWin(s); return
  }
  await G.proveOnScreen(s, N(id))
  if (por !== 'full') await G.portion(s, por)
  const w = await G.snap(s)
  await shot(s, N(`${id}-note`), T('bid-picker'))
  const rB = await G.recs(s, s.pid)
  await G.bid(s, code, N(`${id}-tap`), 1300)
  const stillUp = await G.shown(s, T(`bid-${code}`))
  const after = await G.cell(s, d)
  const rA = await G.recs(s, s.pid)
  await G.closeWin(s)
  await press(s, '#undoBtn', N(`${id}-undo`), 1200); const afterU = await G.cell(s, d)
  const rU = await G.recs(s, s.pid)
  await press(s, '#redoBtn', N(`${id}-redo`), 1200); const afterR = await G.cell(s, d)
  await press(s, '#undoBtn', null, 1200); const back = await G.cell(s, d)
  const rBack = await G.recs(s, s.pid)
  const sum = a => J(a)
  const same = sum(rU) === sum(rB)
  row(N(id), 'RECORD', { day: d, por, before, note: w && w.note, words: w && w.words, afterTap: after, windowStillUpAfterOneTap: stillUp, afterUndo: afterU, afterRedo: afterR, afterUndoAgain: back, undoRestoredStoredRecordsExactly: same, undoAgainSame: sum(rBack) === sum(rB), recsBefore: rB.length, recsAfterTap: rA.map(r => `${r.date} ${r.code} ${r.state}${r.half ? ' ' + r.half : ''}${r.remarks ? ' "' + r.remarks + '"' : ''}`) })
}
await cycle('G1-01-wholeXwhole', D.whole, 'full')
await cycle('G1-01-wholeXam', D.whole, 'am')
await cycle('G1-01-wholeXpm', D.whole, 'pm')
await cycle('G1-01-amXwhole', D.am, 'full')
await cycle('G1-01-amXam', D.am, 'am')
await cycle('G1-01-amXpm', D.am, 'pm')
await cycle('G1-01-pmXwhole', D.pm, 'full')
await cycle('G1-01-pmXam', D.pm, 'am')
await cycle('G1-01-pmXpm', D.pm, 'pm')
await cycle('G1-01-twohalvesXwhole', D.halves, 'full')

/* ---- G1-02: the note's look, and the rows below do not move ---- */
{
  await G.openDay(s, D.whole, N('g02-open'))
  const a = await G.snap(s); await shot(s, N('G1-02-whole'), T('bid-picker'))
  await G.portion(s, 'am', N('g02-am')); const b = await G.snap(s); await shot(s, N('G1-02-am'), T('bid-picker'))
  await G.portion(s, 'pm', N('g02-pm')); const c = await G.snap(s)
  await G.portion(s, 'full', N('g02-full')); const d2 = await G.snap(s)
  const all = [a, b, c, d2]
  const mv = k => all.map(x => x && x[k] ? `${x[k].y}` : null)
  const same = k => new Set(mv(k)).size === 1
  row(N('G1-02a note words by portion (day with remark and file)'), 'RECORD', { whole: a.note, am: b.note, pm: c.note, whole2: d2.note, quiet: a.words })
  row(N('G1-02b Whole day / LL / CSE rows 0 px as the note changes (absolute y)'), same('full') && same('LL') && same('CSE') ? 'PASS' : 'FAIL', { fullY: mv('full'), LLY: mv('LL'), CSEY: mv('CSE'), winTop: all.map(x => x.win.y), noteBox: all.map(x => x.noteBox) })
  await G.closeWin(s)
  await G.openDay(s, D.pend, N('g02-pending')); const e = await G.snap(s); await shot(s, N('G1-02-nonote'), T('bid-picker')); await G.closeWin(s)
  row(N('G1-02c a day with no note: window as opened'), !e.note ? 'RECORD' : 'FAIL', { note: e.note, win: e.win, fullY: e.full && e.full.y, LLY: e.LL && e.LL.y, CSEY: e.CSE && e.CSE.y })
  await G.openDay(s, D.pm, N('g02-pm-open')); const f = await G.snap(s); await shot(s, N('G1-02-pm-only'), T('bid-picker'))
  await G.portion(s, 'full'); const f2 = await G.snap(s); await shot(s, N('G1-02-pm-then-whole'), T('bid-picker')); await G.closeWin(s)
  row(N('G1-02d refused PM alone (example 3a/3b)'), 'RECORD', { asOpened: { note: f.note, words: f.words }, afterWhole: { note: f2.note }, rowsY: { openedFull: f.full && f.full.y, wholeFull: f2.full && f2.full.y } })
}
/* ---- G1-03: the Placed / Decided line ---- */
for (const [lab, d] of [['pending LL whole', D.pend], ['approved LL PM alone', D.appr], ['refused LL PM alone', D.pm], ['AM LL beside PM OL', D.mix], ['refused LL whole', D.whole]]) {
  const up = await G.openDay(s, d, N(`g03-${d}`)); const w = await G.snap(s); await shot(s, N(`G1-03-${d}`), T('bid-picker'))
  row(N(`G1-03 ${lab}`), up && w ? 'RECORD' : 'NOT WALKED', { placed: w && w.placed, text: w && w.text.slice(0, 260) })
  await G.closeWin(s)
}
/* ---- G1-04: the quiet line ---- */
for (const [lab, d] of [['remark only', D.rem], ['one file only', D.file], ['two files', D.two], ['200-char remark', D.long], ['neither', D.none]]) {
  const up = await G.openDay(s, d, N(`g04-${d}`)); const w = up ? await G.snap(s) : null; await shot(s, N(`G1-04-${d}`), T('bid-picker'))
  if (up) await G.proveOnScreen(s, N(`g04-${d}`))
  row(N(`G1-04 quiet line: ${lab}`), w ? 'RECORD' : 'NOT WALKED', w && { words: w.words, note: w.note, remarksBox: w.remarks, doc: w.doc, sideScroll: w.sideScroll })
  await G.closeWin(s)
}
await G.finish()
