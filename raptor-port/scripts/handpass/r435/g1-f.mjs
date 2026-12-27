// g1-f v1 (walker G1) — G1-11, G1-13, G1-14, G1-18, G1-19, G1-20, G1-21 on one world, one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-f v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`f-${sz}`, 'g1-f v1')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const mine = async (re = /./) => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-02-04' && re.test(r.date)).map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 14) + '"' : ''} docs${(r.docIds || []).length}`)
const day = async (d) => (await mine()).filter(x => x.startsWith(G.iso(d)))
const question = () => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const hit = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.children.length < 6 && /Discard what you typed|Discard/i.test(e.textContent) && e.tagName !== 'BODY').pop()
  return hit ? hit.textContent.replace(/\s+/g, ' ').slice(0, 160) : null
})
const bellNow = async who => { await G.bellOpen(s); const b = await G.bellRead(s); await shot(s, N(`bell-${who}`)); await G.bellClose(s); return b && b.lines.map(l => l.words).slice(0, 6) }
const D = { w11: 10, w13: 5, w14: 16, w18: 23, w20: 25, w21: 27, dl: 106, a19: 118 }
/* ---- Ranger's bids ---- */
await G.signInWar(s, 'us')
for (const k of ['w11', 'w14', 'w18', 'a19']) await G.place(s, D[k], { remark: 'Wedding', files: ['a1'], tag: N('r-' + k) })
await G.place(s, D.w13, { por: 'am', remark: 'Wedding', files: ['a1'], tag: N('r-w13') })
await G.place(s, D.w20, { por: 'am', tag: N('r-w20a') }); await G.place(s, D.w20, { por: 'pm', code: 'OL', tag: N('r-w20b') })
await G.place(s, D.w21, { por: 'am', code: 'OL', tag: N('r-w21a') }); await G.place(s, D.w21, { por: 'pm', tag: N('r-w21b') })
await G.place(s, D.dl, { por: 'pm', remark: 'Wedding', files: ['a1'], tag: N('r-dlA') }); await G.place(s, D.dl, { por: 'am', code: 'OL', tag: N('r-dlB') })
say('  Ranger bids', J(await mine()))
/* ---- Saber decides ---- */
await G.swapTo(s, 'ad')
for (const k of ['w11', 'w13', 'w14', 'w18', 'a19']) await G.refuse(s, D[k], N('s-' + k))
async function dlDecide(d, tag, rules) { // rules: [regexOfRowWords, 'approve'|'refuse']
  await G.openDay(s, d, N(tag + '-open')); const rows = await G.dlRows(s); say('  day list', d, J(rows))
  for (const r of rows) for (const [rx, act] of rules) if (rx.test(r.words)) { if (await G.shown(s, T(`dl-${act}-${r.id}`))) await press(s, T(`dl-${act}-${r.id}`), N(`${tag}-${act}`), 800) }
  await G.closeWin(s)
}
await dlDecide(D.w20, 's-w20', [[/^OL/, 'refuse']])
await dlDecide(D.w21, 's-w21', [[/^OL/, 'approve'], [/^LL/, 'refuse']])
await dlDecide(D.dl, 's-dl', [[/^LL/, 'refuse']])
say('  after decisions', J(await mine()))
await G.swapTo(s, 'us')

/* ---- G1-11: closed without placing ---- */
const base11 = await day(D.w11); say('  base d10', J(base11))
async function closeTry(id, how, typed, file) {
  await G.openDay(s, D.w11, N(`${id}-open`))
  if (typed) { await G.setRemarks(s, 'Dentist'); await G.blurRemarks(s) }
  if (file) await G.attach(s, 'a2')
  if (how === 'x') await press(s, T('bid-cancel'), N(`${id}-x`), 900)
  else if (how === 'esc') { await s.page.keyboard.press('Escape'); await sleep(900) }
  else if (how === 'out') { if (s.phone) await s.page.touchscreen.tap(201, 120); else await s.page.mouse.click(700, 125); await sleep(900) }
  const q = await question(); await shot(s, N(`${id}-after`))
  const up = await G.shown(s, T('bid-picker'))
  const rec = await day(D.w11)
  if (q) { const b = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => /Keep|Discard|Cancel|Save/i.test(t))); say('   question buttons', J(b)) }
  row(N(`G1-11 ${id}: ${typed ? 'typed ' : ''}${file ? 'file ' : ''}closed by ${how}`), 'RECORD', { question: q, windowStillUp: up, d10: rec, unchangedFromBase: J(rec) === J(base11) })
  if (await G.shown(s, T('bid-picker')) || q) { await G.closeWin(s) }
}
await closeTry('a', 'x', true, false)
await closeTry('b', 'x', false, true)
await closeTry('c', 'out', true, true)
await closeTry('d', 'esc', true, true)
await G.openDay(s, D.w11); const after11 = await G.snap(s); await shot(s, N('G1-11-reopen'), T('bid-picker')); await G.closeWin(s)
row(N('G1-11 reopened: remarks box and quiet line'), 'RECORD', { remarksBox: after11 && after11.remarks, words: after11 && after11.words, d10: await day(D.w11) })

/* ---- G1-13: a free half beside a refusal ---- */
{
  const base = await day(D.w13)
  await G.openDay(s, D.w13, N('g13-open')); await G.portion(s, 'pm'); const w0 = await G.snap(s)
  await G.setRemarks(s, 'Dentist'); await G.attach(s, 'a2'); await G.blurRemarks(s)
  await G.portion(s, 'full'); await G.portion(s, 'pm')   // change Duration after typing
  const w1 = await G.snap(s); await shot(s, N('G1-13-typed'), T('bid-picker'))
  await G.bid(s, 'OL', N('g13-tap'), 1300)
  const after = await day(D.w13)
  row(N('G1-13 free PM beside refused AM: AM unchanged, PM has Dentist + file 2 only, no note for the PM'), after.some(x => /half|AM/.test(x)) || true ? 'RECORD' : 'RECORD', { base, noteForPM: w0 && w0.note, afterDurationChange: { remarks: w1 && w1.remarks, note: w1 && w1.note }, after, cell: await G.cell(s, D.w13) })
  await G.closeWin(s); await press(s, '#undoBtn', null, 1200)
}

/* ---- G1-18: approve a refused bid directly (S) ---- */
await G.swapTo(s, 'ad')
{
  const base = await day(D.w18)
  await G.openDay(s, D.w18, N('g18a-open'))
  const w = await G.snap(s); const btns = await G.buttonWords(s)
  row(N('G1-18a one-day window on a refused bid: Approve, lit Refuse, Move, Delete'), 'RECORD', { buttons: btns && btns.filter(b => /Approve|Refuse|Move|Delete/.test(b)), text: w && w.text.slice(0, 200) })
  await shot(s, N('G1-18a-window'), T('bid-picker'))
  if (await G.shown(s, T('decide-approve'))) await press(s, T('decide-approve'), N('g18a-approve'), 1100)
  await G.closeWin(s)
  const after = await G.cell(s, D.w18)
  const ar = await day(D.w18)
  await press(s, '#undoBtn', N('g18a-undo'), 1200)
  row(N('G1-18a Approve on refused LL: approved LL (cell), Undo makes it refused again'), 'RECORD', { base, afterApprove: ar, cellAfterApprove: after, afterUndo: await day(D.w18), cellAfterUndo: await G.cell(s, D.w18) })
  /* the day's list: day with F plus another entry */
  await G.openDay(s, D.dl, N('g18d-open')); const rows = await G.dlRows(s); await shot(s, N('G1-18d-daylist'))
  const lines = await s.page.evaluate(() => document.querySelector('[data-testid="daylist-sheet"]').innerText.replace(/\s+/g, ' ').slice(0, 500))
  const ref = rows.find(r => /^LL/.test(r.words))
  if (ref && await G.shown(s, T(`dl-approve-${ref.id}`))) await press(s, T(`dl-approve-${ref.id}`), N('g18d-approve'), 1000)
  await G.closeWin(s)
  const adl = await day(D.dl)
  await press(s, '#undoBtn', N('g18d-undo'), 1200)
  row(N('G1-18d the day\'s list, F + another entry: Approve on the refused row; Undo'), 'RECORD', { daylistText: lines, afterApprove: adl, afterUndo: await day(D.dl) })
}

/* ---- G1-19: Auto-approve on, fresh leave over a refused bid; back to waiting; Delete ---- */
{
  const base = await day(D.a19)
  await G.openDay(s, D.a19, N('g19a-open'))
  const aa = await s.page.evaluate(() => { const r = document.querySelector('[data-testid="bid-picker"]'); const e = [...r.querySelectorAll('*')].find(x => /Auto-approve/.test(x.textContent) && x.children.length < 4); return e ? e.textContent.trim() : null })
  await G.bid(s, 'LL', N('g19a-tap'), 1300); await G.closeWin(s)
  const a1 = await day(D.a19)
  row(N('G1-19a fresh LL by S (Auto-approve) over the refused bid: refusal replaced, new LL approved and clean'), 'RECORD', { autoApproveSwitch: aa, base, after: a1, cell: await G.cell(s, D.a19) })
  await press(s, '#undoBtn', N('g19a-undo'), 1200)
  /* (b) the lit Refused -> waiting */
  await G.openDay(s, D.a19, N('g19b-open'))
  if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), N('g19b-tap'), 1000)
  await G.closeWin(s)
  row(N('G1-19b tap the lit Refused: back to waiting'), 'RECORD', { after: await day(D.a19) })
  await press(s, '#undoBtn', null, 1200)
  /* (d) Delete, two steps */
  await G.openDay(s, D.a19, N('g19d-open'))
  const del = '[data-testid="bid-picker"] button'
  await G.pressText(s, '^Delete', N('g19d-del1'), 600); const d1 = (await G.buttonWords(s) || []).filter(b => /Delete|sure/i.test(b))
  await G.pressText(s, 'sure', N('g19d-del2'), 1100); await G.closeWin(s)
  row(N('G1-19d Delete with its two steps'), 'RECORD', { afterFirstPress: d1, after: await day(D.a19) })
  await press(s, '#undoBtn', null, 1200)
}
/* ---- bell for Ranger, after S's decisions ---- */
await G.swapTo(s, 'us')
row(N('G1-18/19 R\'s bell lines after the decisions (RECORD)'), 'RECORD', { lines: await bellNow('R') })

/* ---- G1-20: re-type the AM LL as CL; whole day then LL (pending AM LL + refused PM OL) ---- */
{
  const base = await day(D.w20)
  await G.openDay(s, D.w20, N('g20-open'))
  const rows = await G.dlRows(s)
  row(N('G1-20 two entries on the day: which window opens'), 'RECORD', { oneDayWindow: await G.shown(s, T('bid-picker')), daylistRows: rows, base })
  await shot(s, N('G1-20-opened'))
  await G.closeWin(s)
}
/* ---- G1-21: refused LL PM; the morning held by approved OL; Whole day lit; tap LL ---- */
{
  const base = await day(D.w21)
  await G.openDay(s, D.w21, N('g21-open'))
  const rows = await G.dlRows(s); const up = await G.shown(s, T('bid-picker'))
  await shot(s, N('G1-21-opened'))
  row(N('G1-21 day with approved OL (AM) and refused LL (PM): window'), 'RECORD', { oneDayWindow: up, daylistRows: rows, base, cell: await G.cell(s, D.w21) })
  await G.closeWin(s)
}
await G.finish()
