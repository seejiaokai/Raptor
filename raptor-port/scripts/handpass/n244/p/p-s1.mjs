// p-s1 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). P1 the three posting doors by touch: A2-A5, F1-F6
// phone parts, F6 (each sheet's chips measured), F26 (the armed Delete's Cancel reachable), S6 n/a (no keys on a phone),
// S7 (the armed Delete tapped again). World `cards`, Hunter (142's admin). Every chip / card / button pressed by a finger
// at its own measured middle (tapAt: no scroll first); the grid cell a door starts from is brought into sight by the
// browser's scrollIntoView (named: a set-up scroll of a part that is not pinned). ONLY=one,exist,drag picks parts.
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, vis, TT, lwOpen, pidOf, cellTap, chips, litChips, chipStr, sheetNow, settle } from './p-lib.mjs'
say('p-s1 v2 (v2: each existing sheet closed before the next man is opened)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P
const SH = (stem) => async (tag) => { const c = await chips(s, stem); const n = await sheetNow(s); say(`  [${tag}] chips ${chipStr(c)} | lit=${litChips(c)} | sheet=${n.sheet} ask=${n.ask ? n.ask.text : '-'} words=${J(n.words)} date=${n.date}`); return { c, n, lit: litChips(c) } }
async function fastTaps(sel, n = 5, gap = 110) { const b = await boxOf(s, sel); if (!b) { say('  fastTaps: not drawn', sel); return } for (let i = 0; i < n; i++) { await P.touchscreen.tap(b.x + b.w / 2, b.y + b.h / 2); await sleep(gap) } await sleep(500) }
async function pickDate(boxTestid, iso, tag) {
  const t = await tapAt(s, TT(boxTestid), tag ? tag + '-cal' : null, 700)
  for (let i = 0; i < 30; i++) {
    const d = await boxOf(s, `.dcal-card [data-iso="${iso}"]`)
    if (d) { await tapAt(s, d, null, 700); return true }
    const nx = await boxOf(s, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!nx) { say('  pickDate: no next'); break }
    await tapAt(s, nx, null, 300)
  }
  say('  pickDate: no day', iso); return false
}
async function fresh() { s = await open('cards'); P = s.page; await signIn(s, 'ad2'); await lwOpen(s) }

/* ---- the one-day sheet (a day -> ... -> Post out): A2, F1, F2, F6, F26, S7 ---- */
if (want('one')) {
  await fresh()
  const R = SH('po')
  const pid = await pidOf(s, 'Comet'); say('Comet =', pid)
  const t0 = await cellTap(s, pid, '2026-12-10', 'P1-01-day-tap')
  let n = await sheetNow(s); say('  day opens', J(n))
  const m = await tapAt(s, TT('bid-more'), 'P1-02-more', 600)
  const mi = await P.evaluate(() => [...document.querySelectorAll('[role="menu"] [role="menuitem"], .more-menu button, [data-testid^="bid-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.closest('[role="menu"], .more-menu, .mb-menu')).map(e => e.textContent.trim()))
  say('  more menu', J(mi))
  await tapAt(s, TT('bid-postout'), 'P1-03-postout-opens', 800)
  let r = await R('opened'); n = r.n
  const chipsAll = r.c
  row('A2/F1 one-day: opens on Overseas Sqn', r.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { lit: r.lit, chips: chipStr(r.c), line: n.words['po-line'], date: n.date, sheetBox: n.sheetBox, vh: n.vh }, ['P1-03-postout-opens.png'])
  row('F6 one-day chips measured (402)', 'RECORD', { chips: chipsAll.map(c => ({ k: c.k, x: c.x, y: c.y, w: c.w, h: c.h, cut: c.sw > c.cw })) })
  // the lit chip: once (picture after the lift), then five fast
  await tapAt(s, TT('po-overseas'), 'P1-04-lit-overseas-once', 600)
  const r1 = await R('lit once')
  await fastTaps(TT('po-overseas')); const r5 = await R('lit x5')
  await shot(s, 'P1-05-lit-overseas-x5')
  row('F1 lit Overseas tapped once and x5', r1.lit === 'overseas' && r5.lit === 'overseas' && r1.n.words['po-line'] === n.words['po-line'] && !r5.n.words['post-err'] ? 'chk-PASS' : 'chk-FAIL', { once: r1.lit, x5: r5.lit, line: r5.n.words['po-line'], err: r5.n.words['post-err'] || null, sheet: r5.n.sheet }, ['P1-04-lit-overseas-once-tap.png', 'P1-04-lit-overseas-once.png', 'P1-05-lit-overseas-x5.png'])
  // SANS, SANS again, x5, Delete, Delete again
  await tapAt(s, TT('po-sans'), 'P1-06-sans', 600); const rs = await R('sans')
  await tapAt(s, TT('po-sans'), null, 600); await fastTaps(TT('po-sans')); const rs2 = await R('sans again x6')
  await tapAt(s, TT('po-delete'), 'P1-07-delete', 600); const rd = await R('delete')
  await tapAt(s, TT('po-delete'), 'P1-08-delete-again', 600); const rd2 = await R('delete again')
  row('A2/F2 SANS then again; Delete then again (no card yet)', rs.lit === 'sans' && rs2.lit === 'sans' && rd.lit === 'delete' && rd2.lit === 'delete' && !rd2.n.ask ? 'chk-PASS' : 'chk-FAIL', { sans: rs.lit, sansAgain: rs2.lit, sansLine: rs.n.words['po-line'], del: rd.lit, delAgain: rd2.lit, delLine: rd2.n.words['po-line'], card: rd2.n.ask }, ['P1-06-sans.png', 'P1-07-delete.png', 'P1-08-delete-again.png'])
  // Post out -> the card; Cancel reachable (F26)
  await tapAt(s, TT('po-confirm'), 'P1-09-card', 700); const rc = await R('card up')
  const cv = rc.n.cancel, inView = cv && cv.y >= 0 && cv.b <= rc.n.vh && cv.x >= 0 && cv.r <= rc.n.vw
  const coverC = cv ? await P.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h?.getAttribute('data-testid') || h?.className || h?.tagName }, [(cv.x + cv.r) / 2, (cv.y + cv.b) / 2]) : null
  row('F26/S7 one-day: the card up, Cancel on screen', rc.n.ask && inView && /delete-cancel/.test(coverC || '') ? 'chk-PASS' : 'chk-FAIL', { card: rc.n.ask, cancel: cv, underFinger: coverC, vh: rc.n.vh }, ['P1-09-card-tap.png', 'P1-09-card.png'])
  // with the card up: the lit Delete chip once, then x5
  const delBox = await boxOf(s, TT('po-delete'))
  const delHit = delBox ? await P.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h?.getAttribute('data-testid') || h?.className || h?.tagName }, [delBox.x + delBox.w / 2, delBox.y + delBox.h / 2]) : null
  await tapAt(s, TT('po-delete'), 'P1-10-card-lit-delete', 600); const rcd = await R('card + lit delete')
  await fastTaps(TT('po-delete')); const rcd5 = await R('card + lit delete x5')
  await shot(s, 'P1-11-card-lit-delete-x5')
  row('S7/F2 one-day: card up, the lit Delete tapped once and x5', rcd.lit === 'delete' && rcd5.lit === 'delete' && rcd.n.sheet && !rcd5.n.words['post-err'] ? 'chk-RECORD-card' : 'chk-FAIL', { underFingerAtDelete: delHit, once: { lit: rcd.lit, card: !!rcd.n.ask }, x5: { lit: rcd5.lit, card: !!rcd5.n.ask, sheet: rcd5.n.sheet } }, ['P1-10-card-lit-delete-tap.png', 'P1-10-card-lit-delete.png', 'P1-11-card-lit-delete-x5.png'])
  // card up (re-arm if it went), tap Overseas: card goes, Overseas lit, nothing posted
  if (!(await sheetNow(s)).ask) { await tapAt(s, TT('po-confirm'), null, 700) }
  await tapAt(s, TT('po-overseas'), 'P1-12-card-then-overseas', 700); const ro = await R('card then overseas')
  const stillDay = await P.evaluate(pid => !!document.querySelector(`[data-testid="cell-${pid}-2026-12-20"]`), pid)
  row('A2/F2 card up then Overseas: card gone, Overseas lit, nothing posted', !ro.n.ask && ro.lit === 'overseas' && ro.n.sheet === 'bid-picker' ? 'chk-PASS' : 'chk-FAIL', { lit: ro.lit, card: ro.n.ask, sheet: ro.n.sheet, laterDayDrawn: stillDay }, ['P1-12-card-then-overseas-tap.png', 'P1-12-card-then-overseas.png'])
  // Cancel route: Delete -> Post out -> card -> Cancel
  await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-confirm'), null, 700)
  await tapAt(s, TT('po-delete-cancel'), 'P1-13-card-cancel', 700); const rcc = await R('cancel')
  row('S7 one-day: Cancel leaves the card, Delete still lit, sheet up', !rcc.n.ask && rcc.lit === 'delete' && rcc.n.sheet === 'bid-picker' ? 'chk-PASS' : 'chk-FAIL', { lit: rcc.lit, card: rcc.n.ask, sheet: rcc.n.sheet }, ['P1-13-card-cancel-tap.png', 'P1-13-card-cancel.png'])
  // back to Overseas, a date ahead (20 Jan 27), Post out
  await tapAt(s, TT('po-overseas'), null, 500)
  await pickDate('po-date', '2026-12-20', 'P1-14')
  const rp = await R('before post'); await shot(s, 'P1-14-before-post')
  await tapAt(s, TT('po-confirm'), 'P1-15-posted', 1000); const after = await sheetNow(s)
  say('  after post', J(after))
  // reopen: a day after the posting date -> the existing sheet
  await cellTap(s, pid, '2026-12-24', 'P1-16-reopen')
  const re = await SH('postout')('reopened')
  row('A2 one-day: Overseas, 20 Dec 26, Post out -> the posting stands; reopened Overseas lit', re.lit === 'overseas' && re.n.date === '2026-12-20' ? 'chk-PASS' : 'chk-FAIL', { beforePost: { lit: rp.lit, date: rp.n.date, line: rp.n.words['po-line'] }, afterPost: { sheet: after.sheet, words: after.words }, reopened: { sheet: re.n.sheet, lit: re.lit, date: re.n.date, line: re.n.words['postout-line'] } }, ['P1-14-before-post.png', 'P1-15-posted.png', 'P1-16-reopen.png'])
  say('errs', J(s.errs)); row('P1-one errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s)
}
/* a posting made through the one-day sheet by a finger (the set-up road; each step asserted) */
async function postVia1(cs, outcome, iso, from = '2026-12-09') {
  const pid = await pidOf(s, cs)
  await cellTap(s, pid, from); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  if (outcome !== 'overseas') await tapAt(s, TT('po-' + outcome), null, 500)
  await pickDate('po-date', iso)
  const c = await chips(s, 'po'), n = await sheetNow(s)
  await tapAt(s, TT('po-confirm'), null, 800)
  if (outcome === 'delete') await tapAt(s, TT('po-delete-go'), null, 900)
  const a = await sheetNow(s)
  say(`  set-up post ${cs} ${outcome} ${iso}: lit=${litChips(c)} date=${n.date} after sheet=${a.sheet} words=${J(a.words)}`)
  if (a.sheet) { await tapAt(s, TT('bid-cancel'), null, 500) }
  return { pid, ok: litChips(c) === outcome && n.date === iso && !a.sheet }
}
const outside = async (name) => { const r = await tapAt(s, { x: 30, y: 150, w: 40, h: 20 }, name, 700); return r }
async function reopen(pid, iso, name) { await cellTap(s, pid, iso, name); return SH('postout')(name) }
async function closeX(stem) { await tapAt(s, TT(stem), null, 600) }

/* ---- the existing posting's sheet: A4, A5 (existing), F4, F5, F25, F26, S7 ---- */
if (want('exist')) {
  await fresh()
  const R = SH('postout')
  const F = await postVia1('Forge', 'overseas', '2026-12-20')
  const H = await postVia1('Havoc', 'sans', '2026-12-21')
  const T = await postVia1('Trident', 'delete', '2026-12-22')
  row('set-up: Forge Overseas 20 Dec, Havoc SANS 21 Dec, Trident Delete 22 Dec by the one-day sheet', F.ok && H.ok && T.ok ? 'chk-PASS' : 'chk-FAIL', { F, H, T })
  for (const [who, M, k, iso] of [['Forge', F, 'overseas', '2026-12-28'], ['Havoc', H, 'sans', '2026-12-28'], ['Trident', T, 'delete', '2026-12-28']]) {
    const r0 = await reopen(M.pid, iso, `P1-20-${who}-existing`)
    await tapAt(s, TT('postout-' + k), `P1-21-${who}-lit-once`, 600); const r1 = await R('lit once')
    await fastTaps(TT('postout-' + k)); const r5 = await R('lit x5'); await shot(s, `P1-22-${who}-lit-x5`)
    await closeX('postout-cancel'); const r6 = await reopen(M.pid, iso, `P1-23-${who}-reopened`)
    row(`A4/F4 existing ${who} (${k}): lit = saved; lit chip once and x5 changes nothing; reopened the same`, r0.lit === k && r1.lit === k && r5.lit === k && !r5.n.ask && r6.lit === k && r6.n.date === r0.n.date ? 'chk-PASS' : 'chk-FAIL',
      { opened: { lit: r0.lit, date: r0.n.date, line: r0.n.words['postout-line'], chips: chipStr(r0.c) }, once: { lit: r1.lit, card: r1.n.ask, err: r1.n.words['postout-err'] || null }, x5: { lit: r5.lit, card: r5.n.ask }, reopened: { lit: r6.lit, date: r6.n.date } },
      [`P1-20-${who}-existing.png`, `P1-21-${who}-lit-once-tap.png`, `P1-21-${who}-lit-once.png`, `P1-22-${who}-lit-x5.png`, `P1-23-${who}-reopened.png`])
    await closeX('postout-cancel')
  }
  // Forge: SANS -> saved; Overseas back
  await reopen(F.pid, '2026-12-28', 'P1-23b-Forge-open-again')
  await tapAt(s, TT('postout-sans'), 'P1-24-Forge-to-sans', 700); await closeX('postout-cancel'); const rs = await reopen(F.pid, '2026-12-28', 'P1-25-Forge-sans-reopened')
  await tapAt(s, TT('postout-overseas'), null, 700); await closeX('postout-cancel'); const ro = await reopen(F.pid, '2026-12-28', 'P1-26-Forge-overseas-reopened')
  row('A4 existing: a deliberate change saves (Overseas -> SANS -> Overseas), reopened each time', rs.lit === 'sans' && ro.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { sans: { lit: rs.lit, line: rs.n.words['postout-line'] }, back: { lit: ro.lit, line: ro.n.words['postout-line'] } }, ['P1-24-Forge-to-sans-tap.png', 'P1-25-Forge-sans-reopened.png', 'P1-26-Forge-overseas-reopened.png'])
  // Delete -> card; Cancel reachable; lit Delete once, x5; Cancel -> Overseas
  await tapAt(s, TT('postout-delete'), 'P1-27-Forge-delete-card', 700); const rc = await R('card')
  const cv = rc.n.cancel, inView = cv && cv.y >= 0 && cv.b <= rc.n.vh
  const under = cv ? await P.evaluate(([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-testid'), [(cv.x + cv.r) / 2, (cv.y + cv.b) / 2]) : null
  await tapAt(s, TT('postout-delete'), 'P1-28-Forge-card-lit-delete', 600); const rc1 = await R('card+lit once')
  await fastTaps(TT('postout-delete')); const rc5 = await R('card+lit x5'); await shot(s, 'P1-29-Forge-card-lit-delete-x5')
  await tapAt(s, TT('postout-delete-cancel'), 'P1-30-Forge-card-cancel', 700); const rcc = await R('cancel')
  row('F26/S7/A5 existing: Delete arms the card (Cancel on screen); the lit Delete once and x5 keeps it; Cancel -> the saved Overseas', rc.n.ask && inView && under === 'postout-delete-cancel' && rc1.n.ask && rc5.n.ask && rc5.lit === 'delete' && !rcc.n.ask && rcc.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL',
    { card: rc.n.ask, cancel: cv, underFinger: under, once: { lit: rc1.lit, card: !!rc1.n.ask }, x5: { lit: rc5.lit, card: !!rc5.n.ask, sheet: rc5.n.sheet }, afterCancel: { lit: rcc.lit, card: rcc.n.ask } },
    ['P1-27-Forge-delete-card-tap.png', 'P1-27-Forge-delete-card.png', 'P1-28-Forge-card-lit-delete-tap.png', 'P1-29-Forge-card-lit-delete-x5.png', 'P1-30-Forge-card-cancel.png'])
  // F25: Delete armed -> SANS (card goes, SANS saved); Delete armed -> Overseas (card goes, Overseas saved)
  await tapAt(s, TT('postout-delete'), null, 600); await tapAt(s, TT('postout-sans'), 'P1-31-Forge-armed-then-sans', 700); const r25a = await R('armed->sans')
  await closeX('postout-cancel'); const r25b = await reopen(F.pid, '2026-12-28', 'P1-32-Forge-armed-sans-reopened')
  await tapAt(s, TT('postout-delete'), null, 600); await tapAt(s, TT('postout-overseas'), 'P1-33-Forge-armed-then-overseas', 700); const r25c = await R('armed->overseas')
  await closeX('postout-cancel'); const r25d = await reopen(F.pid, '2026-12-28', 'P1-34-Forge-armed-overseas-reopened')
  row('F25/A5 existing: Delete armed then SANS -> card gone, SANS saved; armed then Overseas -> card gone, Overseas saved', !r25a.n.ask && r25a.lit === 'sans' && r25b.lit === 'sans' && !r25c.n.ask && r25c.lit === 'overseas' && r25d.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL',
    { armedSans: { lit: r25a.lit, card: !!r25a.n.ask }, reopened1: r25b.lit, armedOverseas: { lit: r25c.lit, card: !!r25c.n.ask }, reopened2: r25d.lit }, ['P1-31-Forge-armed-then-sans.png', 'P1-32-Forge-armed-sans-reopened.png', 'P1-33-Forge-armed-then-overseas.png', 'P1-34-Forge-armed-overseas-reopened.png'])
  // F5 / A39: armed Delete left by an outside tap; by the sheet's X; each reopened: one chip lit, the saved one
  await tapAt(s, TT('postout-delete'), null, 600); await outside('P1-35-Forge-armed-outside'); const ro1 = await sheetNow(s)
  if (ro1.sheet) await closeX('postout-cancel')
  const ro2 = await reopen(F.pid, '2026-12-28', 'P1-36-Forge-after-outside-reopened')
  await tapAt(s, TT('postout-delete'), null, 600); await closeX('postout-cancel'); const ro3s = await sheetNow(s)
  const ro3 = await reopen(F.pid, '2026-12-28', 'P1-37-Forge-after-x-reopened')
  row('F5/A39 existing: armed Delete then an outside tap / the X -> reopened one chip lit, the saved Overseas, nobody deleted', ro2.lit === 'overseas' && ro3.lit === 'overseas' && !ro2.n.ask && !ro3.n.ask ? 'chk-PASS' : 'chk-FAIL',
    { outside: { sheetAfter: ro1.sheet, card: !!ro1.ask }, reopenedAfterOutside: ro2.lit, xClosed: { sheet: ro3s.sheet, card: !!ro3s.ask }, reopenedAfterX: ro3.lit }, ['P1-35-Forge-armed-outside-tap.png', 'P1-35-Forge-armed-outside.png', 'P1-36-Forge-after-outside-reopened.png', 'P1-37-Forge-after-x-reopened.png'])
  await closeX('postout-cancel')
  say('errs', J(s.errs)); row('P1-exist errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s)
}

/* ---- the drag window: A3, F3 (phone part) - the drag a MOUSE stand-in (WebKit takes no outside finger drag) ---- */
async function dragRect(pidA, isoA, pidB, isoB) {
  const a = TT(`cell-${pidA}-${isoA}`), b = TT(`cell-${pidB}-${isoB}`)
  await P.locator(a).first().evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(400)
  const A = await boxOf(s, a), B = await boxOf(s, b)
  await P.mouse.move(A.x + A.w / 2, A.y + A.h / 2); await P.mouse.down(); await P.mouse.move(A.x + A.w / 2 + 6, A.y + A.h / 2 + 1, { steps: 3 })
  await P.mouse.move(B.x + B.w / 2, B.y + B.h / 2, { steps: 12 }); await P.mouse.up(); await sleep(900)
  return sheetNow(s)
}
if (want('drag')) {
  await fresh()
  const R = SH('sel-po')
  const pid = await pidOf(s, 'Blade'), pid2 = await pidOf(s, 'Cobra')
  // several people: no Post out
  let n = await dragRect(pid, '2026-12-15', pid2, '2026-12-17'); await shot(s, 'P1-40-drag-two-men')
  await tapAt(s, TT('sel-more'), 'P1-41-drag-two-more', 600)
  const two = await P.evaluate(() => !!document.querySelector('[data-testid="sel-postout"]') && document.querySelector('[data-testid="sel-postout"]').getBoundingClientRect().width > 1)
  const items2 = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="sel-file-"], [data-testid="sel-postout"], [data-testid="sel-postin"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  row('A3 drag over two men: the menu offers no Post out', n.sheet === 'select-sheet' && !two ? 'chk-PASS' : 'chk-FAIL', { sheet: n.sheet, who: n.who, menu: items2 }, ['P1-40-drag-two-men.png', 'P1-41-drag-two-more.png'])
  await tapAt(s, TT('sel-cancel'), null, 600); if ((await sheetNow(s)).sheet) await tapAt(s, TT('sel-cancel'), null, 600)
  // one man, slow drag
  n = await dragRect(pid, '2026-12-15', pid, '2026-12-17'); await shot(s, 'P1-42-drag-one-man')
  await tapAt(s, TT('sel-more'), 'P1-43-drag-more', 600)
  await tapAt(s, TT('sel-postout'), 'P1-44-drag-postout-opens', 800)
  let r = await R('opened')
  row('A3/F3 drag window (one man): opens on Overseas Sqn; chips measured (F6)', r.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { sheet: r.n.sheet, who: r.n.who, lit: r.lit, chips: r.c.map(c => ({ k: c.k, x: c.x, y: c.y, w: c.w, h: c.h, cut: c.sw > c.cw })), date: r.n.date, line: r.n.words['sel-po-line'], sheetBox: r.n.sheetBox }, ['P1-42-drag-one-man.png', 'P1-43-drag-more-tap.png', 'P1-44-drag-postout-opens.png'])
  await tapAt(s, TT('sel-po-overseas'), 'P1-45-drag-lit-once', 600); const r1 = await R('lit once')
  await fastTaps(TT('sel-po-overseas')); const r5 = await R('lit x5'); await shot(s, 'P1-46-drag-lit-x5')
  await tapAt(s, TT('sel-po-sans'), null, 500); await tapAt(s, TT('sel-po-sans'), 'P1-47-drag-sans-again', 600); const rs = await R('sans again')
  await tapAt(s, TT('sel-po-delete'), null, 500); await tapAt(s, TT('sel-po-delete'), 'P1-48-drag-delete-again', 600); const rd = await R('delete again')
  row('A3/F3 drag window: the lit chip once/x5, SANS again, Delete again - one chip lit throughout, no card before Post out', r1.lit === 'overseas' && r5.lit === 'overseas' && rs.lit === 'sans' && rd.lit === 'delete' && !rd.n.ask ? 'chk-PASS' : 'chk-FAIL', { once: r1.lit, x5: r5.lit, sansAgain: rs.lit, sansLine: rs.n.words['sel-po-line'], deleteAgain: rd.lit, card: rd.n.ask }, ['P1-45-drag-lit-once-tap.png', 'P1-46-drag-lit-x5.png', 'P1-47-drag-sans-again.png', 'P1-48-drag-delete-again.png'])
  await tapAt(s, TT('sel-po-confirm'), 'P1-49-drag-card', 700); const rc = await R('card')
  const cv = rc.n.cancel
  const under = cv ? await P.evaluate(([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-testid'), [(cv.x + cv.r) / 2, (cv.y + cv.b) / 2]) : null
  await tapAt(s, TT('sel-po-delete'), 'P1-50-drag-card-lit-delete', 600); const rc1 = await R('card+lit'); await fastTaps(TT('sel-po-delete')); const rc5 = await R('card+lit x5')
  await tapAt(s, TT('sel-po-delete-cancel'), 'P1-51-drag-card-cancel', 600); const rcc = await R('cancel')
  row('F26/S7 drag window: card up, Cancel on screen; lit Delete once/x5 keeps it; Cancel leaves Delete lit', rc.n.ask && cv && cv.b <= rc.n.vh && under === 'sel-po-delete-cancel' && rc1.n.ask && rc5.n.ask && !rcc.n.ask && rcc.lit === 'delete' ? 'chk-PASS' : 'chk-FAIL',
    { card: rc.n.ask, cancel: cv, underFinger: under, once: { lit: rc1.lit, card: !!rc1.n.ask }, x5: { lit: rc5.lit, card: !!rc5.n.ask }, afterCancel: { lit: rcc.lit, card: !!rcc.n.ask, sheet: rcc.n.sheet } }, ['P1-49-drag-card-tap.png', 'P1-49-drag-card.png', 'P1-50-drag-card-lit-delete-tap.png', 'P1-51-drag-card-cancel.png'])
  await tapAt(s, TT('sel-po-delete'), null, 400); await tapAt(s, TT('sel-po-confirm'), null, 600); await tapAt(s, TT('sel-po-overseas'), 'P1-52-drag-card-then-overseas', 600); const rco = await R('card->overseas')
  await pickDate('sel-po-date', '2026-12-21'); const rpp = await R('before post'); await shot(s, 'P1-53-drag-before-post')
  await tapAt(s, TT('sel-po-confirm'), 'P1-54-drag-posted', 1000); const aft = await sheetNow(s)
  if (aft.sheet) await tapAt(s, TT('sel-cancel'), null, 500)
  const re = await reopen(pid, '2026-12-28', 'P1-55-drag-reopened')
  row('A3 drag window: card then Overseas (card gone), date 21 Dec, Post out -> one posting, reopened Overseas 21 Dec', !rco.n.ask && rco.lit === 'overseas' && re.lit === 'overseas' && re.n.date === '2026-12-21' ? 'chk-PASS' : 'chk-FAIL',
    { cardThenOverseas: { lit: rco.lit, card: !!rco.n.ask }, beforePost: { lit: rpp.lit, date: rpp.n.date, line: rpp.n.words['sel-po-line'] }, after: { sheet: aft.sheet, words: aft.words }, reopened: { lit: re.lit, date: re.n.date } }, ['P1-52-drag-card-then-overseas.png', 'P1-53-drag-before-post.png', 'P1-54-drag-posted.png', 'P1-55-drag-reopened.png'])
  await closeX('postout-cancel')
  say('errs', J(s.errs)); row('P1-drag errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s)
}

/* ---- P6: ground crew by touch, fresh sheets (A8), and the existing sheet; Widget, Ratchet, Cotter (142's Personnel,
   none with a sign-in in this world) ---- */
if (want('gnd')) {
  await fresh()
  const W = await pidOf(s, 'Widget'), Rt = await pidOf(s, 'Ratchet')
  await cellTap(s, W, '2026-12-10', 'P6-01-widget-day'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), 'P6-02-widget-postout', 800)
  const R1 = SH('po'); const a = await R1('widget opened')
  await tapAt(s, TT('po-overseas'), 'P6-03-widget-lit-once', 600); await fastTaps(TT('po-overseas')); const a5 = await R1('lit x6')
  await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-delete'), 'P6-04-widget-delete-again', 600); const ad = await R1('delete again')
  await tapAt(s, TT('po-confirm'), 'P6-05-widget-card', 700); const ac = await R1('card')
  await tapAt(s, TT('po-delete-cancel'), null, 600); await tapAt(s, TT('po-overseas'), 'P6-06-widget-back-overseas', 600); const ab = await R1('back')
  row('A8/P6 ground crew one-day (Widget, no sign-in): two chips, no SANS, Overseas lit; lit taps; Delete card; Cancel; back to Overseas', a.c.length === 2 && !a.c.find(c => c.k === 'sans') && a.lit === 'overseas' && a5.lit === 'overseas' && ad.lit === 'delete' && ac.n.ask && ab.lit === 'overseas' && !ab.n.ask ? 'chk-PASS' : 'chk-FAIL',
    { opened: { chips: chipStr(a.c), lit: a.lit, line: a.n.words['po-line'], boxes: a.c.map(c => ({ k: c.k, x: c.x, y: c.y, w: c.w, h: c.h })) }, x6: a5.lit, delAgain: ad.lit, card: ac.n.ask, back: { lit: ab.lit, line: ab.n.words['po-line'] } },
    ['P6-02-widget-postout-tap.png', 'P6-02-widget-postout.png', 'P6-03-widget-lit-once-tap.png', 'P6-04-widget-delete-again.png', 'P6-05-widget-card.png', 'P6-06-widget-back-overseas.png'])
  await tapAt(s, TT('bid-cancel'), null, 600)
  // drag window on Ratchet
  await dragRect(Rt, '2026-12-15', Rt, '2026-12-16'); await tapAt(s, TT('sel-more'), null, 600); await tapAt(s, TT('sel-postout'), 'P6-07-ratchet-drag-postout', 800)
  const R2 = SH('sel-po'); const b = await R2('ratchet drag')
  row('A8/P6 ground crew drag window (Ratchet): two chips, no SANS, Overseas lit', b.c.length === 2 && !b.c.find(c => c.k === 'sans') && b.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { chips: chipStr(b.c), lit: b.lit, line: b.n.words['sel-po-line'] }, ['P6-07-ratchet-drag-postout-tap.png', 'P6-07-ratchet-drag-postout.png'])
  await tapAt(s, TT('sel-cancel'), null, 600); if ((await sheetNow(s)).sheet) await tapAt(s, TT('sel-cancel'), null, 600)
  // existing: Cotter Overseas 20 Dec, reopened
  const C = await postVia1('Cotter', 'overseas', '2026-12-20')
  const c0 = await reopen(C.pid, '2026-12-28', 'P6-08-cotter-existing')
  await tapAt(s, TT('postout-overseas'), null, 600); await fastTaps(TT('postout-overseas')); const c5 = await SH('postout')('lit x6')
  await tapAt(s, TT('postout-delete'), 'P6-09-cotter-delete-card', 700); const cc = await SH('postout')('card')
  await tapAt(s, TT('postout-delete-cancel'), 'P6-10-cotter-cancel', 600); const cx = await SH('postout')('cancel')
  row('A8/P6 ground crew existing sheet (Cotter, Overseas 20 Dec): two chips, Overseas lit; lit x6 nothing; Delete card; Cancel -> Overseas', C.ok && c0.c.length === 2 && c0.lit === 'overseas' && c5.lit === 'overseas' && cc.n.ask && cx.lit === 'overseas' && !cx.n.ask ? 'chk-PASS' : 'chk-FAIL',
    { setup: C.ok, opened: { chips: chipStr(c0.c), lit: c0.lit, line: c0.n.words['postout-line'] }, x6: c5.lit, card: cc.n.ask, afterCancel: cx.lit }, ['P6-08-cotter-existing.png', 'P6-09-cotter-delete-card.png', 'P6-10-cotter-cancel.png'])
  await closeX('postout-cancel')
  say('errs', J(s.errs)); row('P6 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s)
}
dump('p-s1-' + (ONLY || 'all') + '.json')
await closeAll()
