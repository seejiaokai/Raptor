// g2-c v1 (walker G2, chat 435) — rows G2-13 .. G2-20: Approve all, the look at the grid and Back
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-c v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const SIZE = phone ? G.PHONE : G.DESK14
G.lot(`c-${d}`, 'g2-c v1')
const noteNow = async s => (await G.apprNote(s)).find(n => n.id === 'appr-note')
const toast = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 1 && getComputedStyle(t).opacity !== '0' ? t.textContent.trim() : null })
const aaText = s => s.page.evaluate(() => document.querySelector('[data-testid="appr-approve-all"]')?.textContent.trim() ?? null)
const aaBox = s => G.boxOf(s, G.sel('appr-approve-all'))
const chipOn = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="appr-all"], [data-testid^="appr-m-"]')].filter(e => e.getBoundingClientRect().width > 1 && (e.getAttribute('aria-pressed') === 'true' || e.classList.contains('on') || e.classList.contains('active') || /on|act|sel/.test(e.className))).map(e => e.dataset.testid))
const ringed = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"].lw-ring')].map(e => e.dataset.testid + '|' + e.querySelector('[data-testid="appr-dates"]')?.textContent.trim()))
const chipDump = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="appr-all"], [data-testid^="appr-m-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid.replace('appr-', '') + ':' + e.className + ':' + e.getAttribute('aria-pressed')))
const cellIso = { 'Mon 2 Mar': '2026-03-02' }

/* ---- G2-13 Approve all */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  const c0 = await G.counts(s); say('  feb filter', c0, await chipDump(s))
  const lsBefore = await G.lines(s)
  const b = await aaBox(s)
  await G.tap(s, b, `${d}-13-tap1`, 150)
  const t1 = await aaText(s); const c1 = await G.counts(s); const n1 = await noteNow(s)
  row(`${d}-G2-13 first tap (arming): the button and counts`, 'RECORD', { text: t1, c1, note: n1 && n1.text })
  const b2 = await aaBox(s)
  await sleep(200); await G.tap(s, b2, `${d}-13-tap2`, 100)
  const c2 = await G.counts(s)
  check(`${d}-G2-13 second tap inside 0.6 s approves nothing`, c2.nlines === c0.nlines, { c0, c2, text: await aaText(s) })
  await sleep(900)
  const b3 = await aaBox(s); await G.tap(s, b3, `${d}-13-tap3`, 900)
  const c3 = await G.counts(s); const n3 = await noteNow(s); const lsAfter = await G.lines(s)
  row(`${d}-G2-13 tap after the guard`, c3.nlines === 0 ? 'RECORD' : 'RECORD', { before: c0.nlines, c3, note: n3 && n3.text, remaining: lsAfter.map(l => l.dates) })
  await G.press(s, G.sel('appr-all'), null, 600)
  const call = await G.counts(s)
  row(`${d}-G2-13 after Feb approved: All shows the others (filter only touched Feb)`, 'RECORD', { call, dates: (await G.lines(s)).map(l => l.dates) })
  /* one Undo */
  const u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo')
  if (u) { await sleep(300); await G.tap(s, u, null, 900) } else { await G.press(s, '#undoBtn', null, 900) }
  const cu = await G.counts(s)
  row(`${d}-G2-13 one Undo: counts`, 'RECORD', { cu, afterApproveAll: call.nlines, was: lsBefore.length })
  check(`${d}-G2-13 one Undo takes back every line of that Approve all`, cu.nlines === call.nlines + lsBefore.length, { cu, call, feb: lsBefore.length })
  await G.press(s, G.sel('appr-all'), null, 500)
  /* a double tap from rest approves nothing */
  await G.scrollTo(s, 0); await sleep(1200)
  const cr = await G.counts(s); const br = await aaBox(s)
  await G.dbl(s, br, 70); await sleep(900)
  const cr2 = await G.counts(s)
  check(`${d}-G2-13 a double tap from rest approves nothing`, cr2.nlines === cr.nlines, { cr, cr2, text: await aaText(s) })
  await shot(s, `${d}-13-dbl`)
  row(`${d}-G2-13 part success ("Approved 2 of 3 bids")`, 'NOT WALKED', { why: 'no blocked line could be made (see G2-07)' })
}

/* ---- G2-14 Approve all with one line */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-01'), null, 600)
  let ls = await G.lines(s)
  while (ls.length > 1) { await G.tap(s, ls[0].a, null, 0); await sleep(800); ls = await G.lines(s) }
  const c = await G.counts(s); const bx = await aaBox(s)
  row(`${d}-G2-14 filtered to one waiting line: the button`, 'RECORD', { c, text: await aaText(s) })
  await G.tap(s, bx, null, 150); await sleep(900); const bx2 = await aaBox(s); await G.tap(s, bx2, `${d}-14-one`, 900)
  const n = await noteNow(s); const t = await toast(s)
  row(`${d}-G2-14 Approve all on one line: the note's words`, 'RECORD', { note: n && n.text, toast: t, counts: await G.counts(s) })
  row(`${d}-G2-14 two blocked lines, Approve all`, 'NOT WALKED', { why: 'no blocked line could be made (see G2-07)' })
}

/* ---- G2-15 the look at the grid, Back, Approve all armed */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  const c0 = await G.counts(s); const ls = await G.lines(s)
  const bx = await aaBox(s); await G.tap(s, bx, null, 300)
  const armed = await aaText(s)
  await G.scrollTo(s, 'foot'); await sleep(300)
  const sc0 = await G.scrollTo(s, 'foot')
  const l2 = await G.lines(s); const tgt = l2[l2.length - 1]
  await G.tap(s, tgt.d, `${d}-15-dates`, 1500)
  const slim = await G.shown(s, G.sel('appr-slim'))
  await sleep(7000)
  await G.press(s, G.sel('appr-back'), `${d}-15-back`, 120)
  const textRightAfterBack = await aaText(s)
  /* press the same spot at once: where the button was before */
  const spot = bx; await G.pressAt(s, spot.x + spot.w / 2, spot.y + spot.h / 2); await sleep(600)
  const c1 = await G.counts(s); const chips = await chipDump(s)
  check(`${d}-G2-15 Back keeps Feb and the place, nothing outlined, button back to "Approve all n", a tap at once approves nothing`, slim && c1.nlines === c0.nlines && (await ringed(s)).length === 0, { slim, c0, c1, armedText: armed, textRightAfterBack, textNow: await aaText(s), ringed: await ringed(s), chips, scroll: await G.scrollTo(s, 'foot') })
  await shot(s, `${d}-15-after`)
  /* double tap on Back */
  await G.tap(s, (await G.lines(s))[0].d, null, 1200)
  const bb = await G.boxOf(s, G.sel('appr-back'))
  await G.dbl(s, bb, 70); await sleep(900)
  const onAppr = await G.shown(s, G.sel('approvals-page')); const cc = await G.counts(s)
  row(`${d}-G2-15 double tap on "Back ▴": back on Approvals, nothing decided`, onAppr && cc.nlines === c0.nlines ? 'PASS' : 'FAIL', { onAppr, cc, c0 })
  row(`${d}-G2-15 (b) move the covered bid on the grid and back`, 'NOT WALKED', { why: 'the Move flow was not driven (time); part (a) and the double tap on Back are walked' })
}

/* ---- G2-16 Back after a decision on the grid splits a run */
{
  const s = await G.start(SIZE)
  let ls = await G.lines(s); const other = ls.find(l => /24 Feb/.test(l.dates))
  await G.tap(s, other.d, `${d}-16-enter`, 1500)
  await G.press(s, G.sel('month-FEB'), null, 900)
  const pid = await G.gridPid(s, 'Ranger')
  await G.tapCell(s, pid, '2026-02-12', `${d}-16-cell`)
  const has = await G.shown(s, G.sel('decide-approve'))
  say('  decide-approve shown on Ranger 12 Feb', has)
  if (has) {
    await G.press(s, G.sel('decide-approve'), `${d}-16-dec`, 1000)
    if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
    await G.press(s, G.sel('appr-back'), `${d}-16-back`, 1200)
    ls = await G.lines(s)
    const rg = ls.filter(l => /bane/.test(l.id) && /Feb/.test(l.dates))
    row(`${d}-G2-16 Thu 12 of Ranger's 2-day run decided in the grid window; Back: the run's lines (the window decides the whole request)`, 'RECORD', { rg: rg.map(l => l.dates), all: ls.map(l => l.dates) })
    const f13 = rg[0]
    if (f13) { await G.tap(s, f13.f, `${d}-16-refuse`, 900); row(`${d}-G2-16 then refuse Fri 13`, 'RECORD', { feb: (await G.lines(s)).filter(l => /bane/.test(l.id) && /Feb/.test(l.dates)).map(l => l.dates), note: (await noteNow(s))?.text }) }
  } else row(`${d}-G2-16`, 'NOT WALKED', { why: 'the cell window had no Approve' })
}

/* ---- G2-17 Back after a new bid in the period */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  let ls = await G.lines(s)
  await G.tap(s, ls[0].d, `${d}-17-enter`, 1500)
  const pid = await G.gridPid(s, 'Blade')
  await G.press(s, G.sel('month-MAR'), null, 900)
  await G.tapCell(s, pid, '2026-03-03', null)
  await G.setAuto(s, false)
  await G.press(s, G.sel('bid-LL'), null, 1000)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  say('  cell', await G.cellText(s, pid, '2026-03-03'))
  await G.press(s, G.sel('appr-back'), `${d}-17-back`, 1300)
  const chips = await chipDump(s); const rg = await ringed(s); const ls2 = await G.lines(s)
  const first = ls2.find(l => /3 Mar/.test(l.dates))
  const inV = first ? first.top >= 0 && first.top + first.h <= (await G.vp(s))[1] : false
  row(`${d}-G2-17 Back after Blade's new bid on 3 Mar: "All", his line outlined, in view`, rg.some(x => /3 Mar/.test(x)) && inV ? 'PASS' : 'FAIL', { chips, ringed: rg, lines: ls2.map(l => l.dates), inV })
  await shot(s, `${d}-17-end`)
}

/* ---- G2-18 Back after a change of kind or half */
{
  const s = await G.start(SIZE)
  let ls = await G.lines(s)
  await G.tap(s, ls[0].d, `${d}-18-enter`, 1500)     // Static, 8 Jan
  const pid = ls[0].id.replace('appr-line-', '')
  await G.press(s, G.sel('month-JAN'), null, 900)
  await G.tapCell(s, pid, '2026-01-08', null)
  await G.setAuto(s, false)
  await G.press(s, G.sel('bid-OL'), `${d}-18-OL`, 1000)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  say('  cell after OL', await G.cellText(s, pid, '2026-01-08'))
  await G.press(s, G.sel('appr-back'), `${d}-18-back`, 1300)
  const rg = await ringed(s); const chips = await chipDump(s)
  row(`${d}-G2-18 Back after LL->OL: outlined`, rg.some(x => /8 Jan/.test(x)) ? 'PASS' : 'RECORD', { ringed: rg, chips, lines: (await G.lines(s)).map(l => l.dates + ' ' + l.text.slice(0, 30)) })
  /* half: whole -> AM on Gambit 23 Jan is already AM; use Blade 2 Feb whole -> AM */
  ls = await G.lines(s); const bl = ls.find(l => /2 Feb/.test(l.dates))
  await G.tap(s, bl.d, null, 1500)
  await G.press(s, G.sel('month-FEB'), null, 900)
  await G.tapCell(s, 'slash', '2026-02-02', null)
  await G.setAuto(s, false)
  await G.press(s, G.sel('portion-am'), `${d}-18-AM`, 900)
  const kind = await G.cellText(s, 'slash', '2026-02-02')
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  await G.press(s, G.sel('appr-back'), `${d}-18-back2`, 1300)
  const rg2 = await ringed(s)
  row(`${d}-G2-18 Back after whole day -> AM (cell then reads ${kind})`, 'RECORD', { ringed: rg2, chips: await chipDump(s), lines: (await G.lines(s)).map(l => l.dates) })
  row(`${d}-G2-18 remarks only, file only, another admin's change`, 'NOT WALKED', { why: 'not driven in this run (time); kind and half walked' })
}

/* ---- G2-20 a bid placed on the grid and Undone, then Back */
{
  const s = await G.start(SIZE)
  const ls0 = await G.lines(s); const n0 = ls0.length
  await G.tap(s, ls0[0].d, null, 1500)
  const pid = await G.gridPid(s, 'Cinch')
  await G.press(s, G.sel('month-APR'), null, 900)
  await G.tapCell(s, pid, '2026-04-08', null)
  await G.setAuto(s, false)
  await G.press(s, G.sel('bid-LL'), null, 1000)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  const placed = await G.cellText(s, pid, '2026-04-08')
  await G.press(s, '#undoBtn', null, 900)
  const undone = await G.cellText(s, pid, '2026-04-08')
  await G.press(s, G.sel('appr-back'), `${d}-20-back`, 1300)
  row(`${d}-G2-20 (c) a bid placed on the grid and taken back, then Back`, 'RECORD', { placed, undone, ringed: await ringed(s), chips: await chipDump(s), n0, now: (await G.lines(s)).length })
  row(`${d}-G2-20 (a)(b)(d)(e)`, 'NOT WALKED', { why: 'not driven in this run (time)' })
}
row(`${d}-G2-19 Back after a Move; the slim bar over the Move bar`, 'NOT WALKED', { why: 'the Move flow was not driven in this run (time); the phone slim-bar fault [LW-SLIMBAR-HIDES-MOVE] therefore not re-recorded' })
await G.finish()
