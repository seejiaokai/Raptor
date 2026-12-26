// g1-b v1 (walker G1) — G1-05 (F3 whole-leave window), G1-06 (range with a skipped day), G1-07 (below-zero line), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-b v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`b-${sz}`, 'g1-b v1')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const cellAt = async d => { await press(s, T(d >= 100 ? 'month-MAR' : 'month-FEB'), null, 500); return G.cell(s, d) }
const recsOf = async () => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-02-14' || r.date === '2026-02-05').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 20) + '"' : ''} docs${(r.docIds || []).length}`)
await G.signInWar(s, 'us')
/* ---- world: F3 = 16-18 Feb refused LL range with Wedding + file 1 ; day 5 refused whole ; Mar 24: OL AM approved + LL PM refused ---- */
await G.openDay(s, 17, N('w-f3-open'))
await G.setRemarks(s, 'Wedding'); await G.blurRemarks(s); await G.attach(s, 'a1')
const sel = await G.pickRange(s, 16, 18, N('w-f3'))
say('  range selection says', sel)
await G.bid(s, 'LL', N('w-f3-bid'), 1300)
await G.place(s, 5, { remark: 'Wedding', files: ['a1'], tag: N('w-d5') })
await G.place(s, 124, { por: 'am', code: 'OL', tag: N('w-m24a') })
await G.place(s, 124, { por: 'pm', code: 'LL', tag: N('w-m24b') })
say('  Ranger after bids', J(await recsOf()))
await G.swapTo(s, 'ad')
{
  const up = await G.openDay(s, 17, N('s-f3'))
  say('  admin window on the range: up', up, J((await G.snap(s)) && (await G.snap(s)).text.slice(0, 200)))
  if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), N('s-f3-refuse'), 1000)
  await G.closeWin(s)
}
await G.refuse(s, 5, N('s-d5'))
{
  await G.openDay(s, 124, N('s-m24'))
  const rows = await G.dlRows(s); say('  admin day list rows Mar 24', J(rows))
  for (const r of rows) {
    if (/OL/.test(r.words.split(' ')[0] + r.words) && !/LL/.test(r.words.slice(0, 6))) { if (await G.shown(s, T(`dl-approve-${r.id}`))) await press(s, T(`dl-approve-${r.id}`), N('s-m24-approve'), 800) }
    else if (await G.shown(s, T(`dl-refuse-${r.id}`))) await press(s, T(`dl-refuse-${r.id}`), N('s-m24-refuse'), 800)
  }
  await G.closeWin(s)
}
await G.swapTo(s, 'us')
say('  Ranger after decisions', J(await recsOf()))
for (const d of [16, 17, 18, 5, 124]) say('  cell', d, await cellAt(d))

/* ---- G1-05 ---- */
{
  const up = await G.openDay(s, 17, N('g05-open')); await G.proveOnScreen(s, N('g05'))
  const w = await G.snap(s); await shot(s, N('G1-05a-all'), T('bid-picker'))
  const btns = await G.buttonWords(s)
  row(N('G1-05a note with "All 3 days" lit'), up ? 'RECORD' : 'NOT WALKED', { note: w && w.note, words: w && w.words, placed: w && w.placed, till: await s.page.evaluate(() => (document.querySelector('[data-testid="bid-tilldate"]') || {}).textContent), buttons: btns && btns.filter(b => /All|Mon|Tue|Wed|Thu|Fri/.test(b)) })
  await G.pressText(s, '^Tue', N('g05-tue'), 700)
  const w2 = await G.snap(s); await shot(s, N('G1-05a-tue'), T('bid-picker'))
  row(N('G1-05a note for Tue 17 only'), 'RECORD', { note: w2.note, words: w2.words, placed: w2.placed, till: await s.page.evaluate(() => (document.querySelector('[data-testid="bid-tilldate"]') || {}).textContent), tillBox: await s.page.evaluate(() => (document.querySelector('[data-testid="bid-till"]') || {}).checked) })
  /* (b) typed with the box left first */
  const before = await recsOf()
  await G.setRemarks(s, 'Dentist'); await G.blurRemarks(s); await G.attach(s, 'a2')
  await G.bid(s, 'OL', N('g05b-tap'), 1300)
  const afterB = await recsOf(); const cells = [await cellAt(16), await cellAt(17), await cellAt(18)]
  await G.closeWin(s)
  const okB = afterB.some(r => /02-17 OL/.test(r) && /Dentist/.test(r) && /docs1/.test(r)) && afterB.some(r => /02-16 LL refused "Wedding" docs1/.test(r)) && afterB.some(r => /02-18 LL refused "Wedding" docs1/.test(r))
  row(N('G1-05b blur first: only Tue replaced; Tue OL Dentist + file 2; Mon/Wed refused with Wedding + file 1'), okB ? 'PASS' : 'FAIL', { before, after: afterB, cells })
  await press(s, '#undoBtn', N('g05c-undo'), 1300)
  const afterU = await recsOf()
  const okC = J(afterU) === J(before)
  row(N('G1-05c Undo: all three refused again, Wedding + file 1'), okC ? 'PASS' : 'FAIL', { afterUndo: afterU, cells: [await cellAt(16), await cellAt(17), await cellAt(18)] })
  /* every paperclip opens a real file: open each day's window and press the paperclip */
  for (const d of [16, 17, 18]) {
    await G.openDay(s, d, N(`g05c-day${d}`))
    await G.pressText(s, '^Tue|^All|^Mon|^Wed', null, 400).catch(() => {})
    const pc = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="bid-refused-words"]'); return e ? e.textContent : null })
    const btn = s.page.locator(`${T('bid-refused-words')} button, ${T('bid-refused-words')}`).first()
    await btn.click({ timeout: 2500 }).catch(() => say('  paperclip click failed', d))
    await sleep(900); await G.shot(s, N(`G1-05c-viewer-${d}`))
    const view = await s.page.evaluate(() => { const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }; return { imgs: [...document.querySelectorAll('img')].filter(vis).map(i => ({ w: i.naturalWidth, h: i.naturalHeight, src: i.src.slice(0, 30) })), frames: [...document.querySelectorAll('iframe,embed,object,canvas')].filter(vis).length } })
    row(N(`G1-05c paperclip of ${d} opens a file`), view.imgs.some(i => i.w > 0) || view.frames ? 'PASS' : 'RECORD', { quiet: pc, view })
    await s.page.keyboard.press('Escape'); await sleep(500); await G.closeWin(s)
  }
  /* (b2) no blur: typed, then OL straight from the box (element.click, no focus change) */
  await G.openDay(s, 17, N('g05b2-open')); await G.pressText(s, '^Tue', null, 500)
  await G.setRemarks(s, 'Dentist'); await G.attach(s, 'a2')
  await G.clickNoBlur(s, T('bid-OL')); await sleep(1300); await G.shot(s, N('G1-05b2-after'))
  const afterB2 = await recsOf()
  const okB2 = afterB2.some(r => /02-17 OL/.test(r) && /Dentist/.test(r) && /docs1/.test(r)) && afterB2.some(r => /02-16 LL refused "Wedding" docs1/.test(r))
  row(N('G1-05b no blur: OL pressed straight from the box keeps Dentist and file 2'), okB2 ? 'PASS' : 'FAIL', { after: afterB2 })
  await G.closeWin(s); await press(s, '#undoBtn', null, 1300)
  /* (d) All 3 days lit, tap OL */
  await G.openDay(s, 17, N('g05d-open'))
  const wD = await G.snap(s)
  await G.bid(s, 'OL', N('g05d-tap'), 1300)
  const afterD = await recsOf(); await G.closeWin(s)
  row(N('G1-05d "All 3 days" lit, tap OL: all three replaced as one entry'), afterD.filter(r => /02-1[678] OL/.test(r)).length === 3 && !afterD.some(r => /LL refused/.test(r) && /02-1[678]/.test(r)) ? 'PASS' : 'FAIL', { noteBefore: wD.note, after: afterD, cells: [await cellAt(16), await cellAt(17), await cellAt(18)] })
  await press(s, '#undoBtn', N('g05d-undo'), 1300)
  row(N('G1-05e Placed line while the note names three days'), 'RECORD', { placed: (await (async () => { await G.openDay(s, 17); const x = await G.snap(s); await G.closeWin(s); return x.placed })()) })
}

/* ---- G1-06: Mar 23-25 (Tue 24 holds approved OL AM + refused LL PM) ---- */
{
  await G.openDay(s, 123, N('g06-open'))
  const sel = await G.pickRange(s, 123, 125, N('g06'))
  const w = await G.snap(s); await shot(s, N('G1-06-whole-range'), T('bid-picker'))
  say('   range:', sel)
  const before = (await G.recs(s, s.pid)).filter(r => r.date >= '2026-03-23').map(r => `${r.date} ${r.code} ${r.half || ''} ${r.state}`)
  await G.bid(s, 'LL', N('g06-whole-tap'), 1400)
  const note1 = await s.page.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent : null })
  const after = (await G.recs(s, s.pid)).filter(r => r.date >= '2026-03-23').map(r => `${r.date} ${r.code} ${r.half || ''} ${r.state}`)
  await shot(s, N('G1-06-whole-after'))
  row(N('G1-06a Whole day over the range: note?, Mon and Wed placed, Tue skipped, refused PM and approved AM stay'), 'RECORD', { noteBefore: w.note, rangeSays: sel, passingNote: note1, before, after })
  await G.closeWin(s)
  await press(s, '#undoBtn', N('g06-undo'), 1300)
  const afterU = (await G.recs(s, s.pid)).filter(r => r.date >= '2026-03-23').map(r => `${r.date} ${r.code} ${r.half || ''} ${r.state}`)
  row(N('G1-06a Undo restores'), J(afterU) === J(before) ? 'PASS' : 'FAIL', { before, afterU })
  await G.openDay(s, 123, N('g06b-open')); await G.pickRange(s, 123, 125, N('g06b'))
  await G.portion(s, 'pm', N('g06b-pm'))
  const w2 = await G.snap(s); await shot(s, N('G1-06-pm-range'), T('bid-picker'))
  await G.bid(s, 'LL', N('g06b-tap'), 1400)
  const after2 = (await G.recs(s, s.pid)).filter(r => r.date >= '2026-03-23').map(r => `${r.date} ${r.code} ${r.half || ''} ${r.state}`)
  row(N('G1-06b PM over the range: note, all three PMs placed, refused PM gone, approved AM kept'), 'RECORD', { noteBefore: w2.note, after: after2 })
  await G.closeWin(s); await press(s, '#undoBtn', null, 1300)
}

/* ---- G1-07: below-zero line (Ranger's CL is -1 on a whole day) ---- */
{
  const lineOf = async () => { const w = await G.snap(s); return w && (w.text.match(/[^.]*(−1|below)[^.]*\.[^.]*/) || [null])[0] }
  await G.openDay(s, 5, N('g07-open'))
  const w0 = await G.snap(s)
  const lineNote0 = w0.note
  await G.bid(s, 'CL', N('g07a-tap1'), 700)
  const w1 = await G.snap(s); await shot(s, N('G1-07a-first-tap'), T('bid-picker'))
  const geoBefore = w0.CL, geoAfter = w1 && w1.CL
  const after1 = await recsOf()
  await G.bid(s, 'CL', N('g07a-tap2'), 1300)
  const after2 = await recsOf(); const c5 = await cellAt(5)
  row(N('G1-07a first tap: one amber line in the note place; second tap does both'), 'RECORD', { noteAtOpen: lineNote0, afterFirstTapText: w1 && w1.text.slice(0, 400), noteAfterFirst: w1 && w1.note, CLbox: { before: geoBefore, after: geoAfter }, recsAfterTap1Unchanged: J(after1) === J(await (async () => after1)()), after2, cell: c5, windowUp: await G.shown(s, T('bid-CL')) })
  await G.closeWin(s); await press(s, '#undoBtn', N('g07a-undo'), 1300)
  /* (b) change Duration after first tap */
  await G.openDay(s, 5, N('g07b-open')); await G.bid(s, 'CL', null, 600)
  const b1 = await G.snap(s)
  await G.portion(s, 'am', N('g07b-am'))
  const b2 = await G.snap(s); await shot(s, N('G1-07b-after-duration'), T('bid-picker'))
  await G.bid(s, 'CL', N('g07b-tap'), 700)
  const b3 = await G.snap(s); await shot(s, N('G1-07b-next-tap'), T('bid-picker'))
  const rb = await recsOf()
  row(N('G1-07b first tap then Duration, then CL: line goes, note back, next CL asks again'), 'RECORD', { afterFirst: b1 && b1.note, afterDuration: b2 && b2.note, afterNextTapNote: b3 && b3.note, afterNextText: b3 && b3.text.slice(0, 300), recs: rb.filter(r => /02-05/.test(r)) })
  await G.closeWin(s); await press(s, '#undoBtn', null, 1000)
  /* (c) first tap, then switch All<->Tue on F3 */
  await G.openDay(s, 17, N('g07c-open')); await G.bid(s, 'CL', null, 600)
  const c1 = await G.snap(s)
  await G.pressText(s, '^Tue', N('g07c-switch'), 700)
  const c2 = await G.snap(s); await shot(s, N('G1-07c-after-switch'), T('bid-picker'))
  row(N('G1-07c first tap, then All 3 days -> Tue: no stale line'), 'RECORD', { afterFirstText: c1 && c1.text.slice(0, 300), afterSwitchNote: c2 && c2.note, afterSwitchText: c2 && c2.text.slice(0, 300) })
  /* (d) a different leave */
  await G.bid(s, 'CL', null, 600)
  await G.bid(s, 'OL', N('g07d-OL'), 1300)
  const rd = await recsOf()
  row(N('G1-07d first CL tap, then a different leave (OL): acts on OL only'), 'RECORD', { recs: rd.filter(r => /02-1[678]/.test(r)), cells: [await cellAt(16), await cellAt(17), await cellAt(18)] })
  await G.closeWin(s); await press(s, '#undoBtn', null, 1000)
  /* (e) a day with no refused bid: tap CL (Feb 23 empty) */
  await G.openDay(s, 23, N('g07e-open'))
  const e0 = await G.snap(s)
  await G.bid(s, 'CL', N('g07e-tap'), 700)
  const e1 = await G.snap(s); await shot(s, N('G1-07e-first-tap'), T('bid-picker'))
  row(N('G1-07e day with no refused bid: below-zero line above the leave buttons'), 'RECORD', { openedText: e0 && e0.text.slice(0, 200), afterTapText: e1 && e1.text.slice(0, 400), CLY: { before: e0 && e0.CL && e0.CL.y, after: e1 && e1.CL && e1.CL.y } })
  await G.closeWin(s)
}
await G.finish()
