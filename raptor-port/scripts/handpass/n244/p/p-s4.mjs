// p-s4 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). P7 close every layer by touch (A39 phone, the Leave
// War doors: the date calendar, the armed Delete card, the page behind a sheet) and, if time, A29's stand-ins: iP150
// (268x583 x4.5) and iP200 (201x437 x6) - Safari's page zoom played by the window divided by the zoom, named so.
// World `cards`, Hunter. ONLY=layers,zoom.
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, chipStr, sheetNow, users, jumps, jstr, band, map, compact, scrollBy, toTop, typeFind, clearFind, rowSel, bringAndTap, openRowInfo, settle } from './p-lib.mjs'
say('p-s4 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P
const st = async stem => { const n = await sheetNow(s); const c = stem ? await chips(s, stem) : []; return { sheet: n.sheet, who: n.who, card: !!n.ask, cal: n.cal, date: n.date, lit: litChips(c) } }
const outsideSheetTop = async (name) => tapAt(s, { x: 180, y: 150, w: 4, h: 4 }, name, 700)   // the grid's head, behind the sheet
if (want('layers')) {
  s = await open('cards'); P = s.page
  await signIn(s, 'ad2'); await lwOpen(s)
  const comet = await pidOf(s, 'Comet'), forge = await pidOf(s, 'Forge'), trident = await pidOf(s, 'Trident')
  // one-day: the date calendar opened, then a tap on the sheet's own head (outside the calendar)
  await cellTap(s, comet, '2026-12-10'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  await tapAt(s, TT('po-date'), 'P7-01-oneday-cal-open', 700); const a0 = await st('po')
  const hd = await boxOf(s, '[data-testid="bid-picker"] .who')
  await tapAt(s, hd, 'P7-02-oneday-cal-tap-sheet-head', 700); const a1 = await st('po')
  row('A39 phone one-day: the date calendar open, a tap on the sheet\'s head closes the calendar only; the sheet and its lit chip stay', a0.cal && !a1.cal && a1.sheet === 'bid-picker' && a1.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { open: a0, after: a1 }, ['P7-01-oneday-cal-open-tap.png', 'P7-01-oneday-cal-open.png', 'P7-02-oneday-cal-tap-sheet-head-tap.png', 'P7-02-oneday-cal-tap-sheet-head.png'])
  // one-day: the card up, a tap on the page behind
  await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-confirm'), null, 700); const b0 = await st('po')
  await outsideSheetTop('P7-03-oneday-card-tap-behind'); const b1 = await st('po')
  row('A39 phone one-day: the Delete card up, a tap on the page behind -> one layer closes, nobody posted (RECORD which)', b0.card && !b1.card ? 'chk-RECORD' : 'chk-FAIL', { before: b0, after: b1 }, ['P7-03-oneday-card-tap-behind-tap.png', 'P7-03-oneday-card-tap-behind.png'])
  if (b1.sheet) await tapAt(s, TT('bid-cancel'), null, 600)
  // one-day: a sheet up on Comet with SANS picked, then another man's day tapped behind (L4)
  await cellTap(s, comet, '2026-12-10'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800); await tapAt(s, TT('po-sans'), null, 500)
  const c0 = await st('po')
  const fb = await boxOf(s, TT(`cell-${forge}-2026-12-08`))
  const hit = fb ? await P.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-testid^="cell-"]')?.getAttribute('data-testid') || document.elementFromPoint(x, y)?.className, [fb.x + fb.w / 2, fb.y + fb.h / 2]) : null
  if (fb && String(hit).includes(forge)) await tapAt(s, fb, 'P7-04-oneday-tap-forge-behind', 800)
  const c1 = await st('po')
  row('A39/L4 phone one-day: Comet\'s Post out up (SANS picked), Forge\'s day tapped behind -> the sheet is Forge\'s or gone; never Comet\'s SANS carried to Forge', fb && String(hit).includes(forge) ? ((c1.who !== 'Comet' || !c1.sheet) && !(c1.who === 'Forge' && c1.lit === 'sans') ? 'chk-PASS' : 'chk-FAIL') : 'NOT WALKED', { before: c0, forgeCellUnderFinger: hit, after: c1 }, ['P7-04-oneday-tap-forge-behind-tap.png', 'P7-04-oneday-tap-forge-behind.png'])
  if ((await sheetNow(s)).sheet) await tapAt(s, (await sheetNow(s)).sheet === 'bid-picker' ? TT('bid-cancel') : TT('postout-cancel'), null, 600)
  // existing: Forge and Trident posted (Overseas 20 Dec, Delete 22 Dec), Forge's Delete armed, Trident's day tapped behind
  for (const [pid, o, iso] of [[forge, 'overseas', '2026-12-20'], [trident, 'delete', '2026-12-22']]) {
    await cellTap(s, pid, '2026-12-09'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
    if (o !== 'overseas') await tapAt(s, TT('po-' + o), null, 500)
    await tapAt(s, TT('po-date'), null, 700); await tapAt(s, await boxOf(s, `.dcal-card [data-iso="${iso}"]`), null, 700)
    await tapAt(s, TT('po-confirm'), null, 800); if (o === 'delete') await tapAt(s, TT('po-delete-go'), null, 900)
  }
  await cellTap(s, forge, '2026-12-28'); await tapAt(s, TT('postout-delete'), null, 700); const d0 = await st('postout')
  const tb = await boxOf(s, TT(`cell-${trident}-2026-12-27`))
  const hit2 = tb ? await P.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-testid^="cell-"]')?.getAttribute('data-testid') || document.elementFromPoint(x, y)?.className, [tb.x + tb.w / 2, tb.y + tb.h / 2]) : null
  if (tb && String(hit2).includes(trident)) await tapAt(s, tb, 'P7-05-existing-armed-tap-trident-behind', 800)
  const d1 = await st('postout')
  row('A39/F32 phone existing: Forge\'s Delete armed, Trident\'s posted-out day tapped behind -> the sheet is Trident\'s (his own Delete lit), no card carried, or the sheet closed', tb && String(hit2).includes(trident) ? (!d1.card && (d1.who !== 'Forge' || !d1.sheet) ? 'chk-PASS' : 'chk-FAIL') : 'NOT WALKED', { before: d0, trident: hit2, after: d1 }, ['P7-05-existing-armed-tap-trident-behind-tap.png', 'P7-05-existing-armed-tap-trident-behind.png'])
  if ((await sheetNow(s)).sheet) await tapAt(s, TT('postout-cancel'), null, 600)
  // Forge reopened: still Overseas, still posted
  await cellTap(s, forge, '2026-12-28', 'P7-06-forge-reopened'); const d2 = await st('postout')
  row('A39 phone existing: Forge reopened after that -> Overseas lit, 20 Dec, nobody deleted', d2.lit === 'overseas' && d2.date === '2026-12-20' ? 'chk-PASS' : 'chk-FAIL', d2, ['P7-06-forge-reopened.png'])
  await tapAt(s, TT('postout-cancel'), null, 600)
  // the existing sheet's calendar open, then a tap on its head
  await cellTap(s, forge, '2026-12-28'); await tapAt(s, TT('postout-date'), 'P7-07-existing-cal-open', 700); const e0 = await st('postout')
  await tapAt(s, await boxOf(s, '[data-testid="postout-sheet"] .who'), 'P7-08-existing-cal-tap-head', 700); const e1 = await st('postout')
  row('A39 phone existing: the date calendar open, a tap on the sheet\'s head -> the calendar only closes, the date unchanged, Overseas lit', e0.cal && !e1.cal && e1.date === '2026-12-20' && e1.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { open: e0, after: e1 }, ['P7-07-existing-cal-open.png', 'P7-08-existing-cal-tap-head.png'])
  await tapAt(s, TT('postout-cancel'), null, 600)
  say('errs', J(s.errs)); row('P7 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s); s = null
}
if (want('zoom')) {
  for (const [name, w, h] of [['iP150', 268, 583], ['iP200', 201, 437]]) {
    s = await open('cards', { w, h }); P = s.page
    await signIn(s, 'ad2'); await users(s)
    await toTop(s); await scrollBy(s, 900)
    const j = await jumps(s); const rowsOf = [...new Set(j.map(x => x.y))].length
    await shot(s, `A29-${name}-01-midlist`)
    await typeFind(s, 'cinc'); const m1 = compact(await map(s)); await shot(s, `A29-${name}-02-search`)
    await clearFind(s)
    const tf = await tapAt(s, '#accFilter', `A29-${name}-03-filter`, 700); const fo = !!(await boxOf(s, '#accFilterPanel')); await tapAt(s, '#accFilter', null, 600)
    const sel = await rowSel(s, 'Outlaw', '#accList'); if (sel) await bringAndTap(s, sel, `A29-${name}-04-row`, 800)
    const o = await openRowInfo(s); const b = await band(s)
    const wide = await P.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0)
    row(`A29 ${name} stand-in (window ${w}x${h}, Safari's zoom played by the window): mid-list search, Filter, a row; the jumps' rows; nothing sideways`, 'RECORD', { jumps: jstr(j), jumpRows: rowsOf, jumpBoxes: j.map(x => ({ k: x.k, x: x.x, y: x.y, w: x.w })), search: m1, filterOpened: fo, row: o && { name: o.name, top: o.top }, bandFoot: b.top?.b, sideways: wide }, [`A29-${name}-01-midlist.png`, `A29-${name}-02-search.png`, `A29-${name}-03-filter.png`, `A29-${name}-04-row.png`])
    say('errs', J(s.errs)); row(`A29 ${name} errors`, s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
    await done(s); s = null
  }
}
dump('p-s4-' + (ONLY || 'all') + '.json')
await closeAll()
