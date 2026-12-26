// p-s5 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). P7 again (A39 phone, the Leave War doors), each case
// from a fresh sheet so one case's state cannot run into the next (p-s4's layers part ran its cases on into each other):
// (a) one-day sheet, the date calendar open (it floats over the sheet's head, the sheet dimmed): a finger on the dimmed
//     Delete chip -> the calendar alone closes, Delete NOT picked, nobody posted;
// (b) one-day sheet, the Delete card up: a finger on the grid behind the sheet -> which layer closes; nobody posted;
// (c) existing sheet (Forge, Overseas 20 Dec), the calendar open: a finger on the dimmed SANS chip -> the calendar alone
//     closes, SANS NOT saved; reopened Overseas;
// (d) L4: Cobra's one-day Post out up with SANS picked, Vandal's day tapped behind -> never Cobra's SANS on Vandal.
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, sheetNow } from './p-lib.mjs'
say('p-s5 v1')
const s = await open('cards'); const P = s.page
const st = async stem => { const n = await sheetNow(s); const c = stem ? await chips(s, stem) : []; return { sheet: n.sheet, who: n.who, card: !!n.ask, cal: n.cal, date: n.date, lit: litChips(c) } }
const under = (x, y) => P.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return (h?.closest('[data-testid]')?.getAttribute('data-testid') || '') + ' / ' + String(h?.className || h?.tagName).slice(0, 40) }, [x, y])
const mid = b => [b.x + b.w / 2, b.y + b.h / 2]
await signIn(s, 'ad2'); await lwOpen(s)
const comet = await pidOf(s, 'Comet'), forge = await pidOf(s, 'Forge'), cobra = await pidOf(s, 'Cobra'), vandal = await pidOf(s, 'Vandal')
const oneDay = async (pid, iso = '2026-12-10') => { await cellTap(s, pid, iso); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800) }
const closeAny = async () => { for (let i = 0; i < 3; i++) { const n = await sheetNow(s); if (!n.sheet) return; const x = { 'bid-picker': 'bid-cancel', 'postout-sheet': 'postout-cancel', 'select-sheet': 'sel-cancel' }[n.sheet]; if (n.cal) await P.keyboard.press('Escape'); else if (n.ask) await tapAt(s, TT(n.sheet === 'postout-sheet' ? 'postout-delete-cancel' : 'po-delete-cancel'), null, 400); else await tapAt(s, TT(x), null, 600); await sleep(300) } }
// (a)
await oneDay(comet)
await tapAt(s, TT('po-date'), 'P7-11-oneday-cal-open', 700)
const db = await boxOf(s, TT('po-delete')); const ua = await under(...mid(db)); const a0 = await st('po')
await tapAt(s, db, 'P7-12-oneday-cal-finger-on-dim-delete', 800); const a1 = await st('po')
row('A39 phone one-day: the calendar open over the sheet; a finger on the dimmed Delete chip -> the calendar alone closes, Delete not picked, nothing posted', a0.cal && !a1.cal && a1.sheet === 'bid-picker' && a1.lit === 'overseas' ? 'chk-PASS' : 'chk-FAIL', { underFinger: ua, before: a0, after: a1 }, ['P7-11-oneday-cal-open.png', 'P7-12-oneday-cal-finger-on-dim-delete-tap.png', 'P7-12-oneday-cal-finger-on-dim-delete.png'])
await closeAny()
// (b)
await oneDay(comet)
await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-confirm'), null, 700); const b0 = await st('po')
const ub = await under(180, 150)
await tapAt(s, { x: 179, y: 149, w: 2, h: 2 }, 'P7-13-oneday-card-finger-behind', 800); const b1 = await st('po')
await closeAny()
await cellTap(s, comet, '2026-12-24'); const b2 = await st('postout')
row('A39 phone one-day: the Delete card up, a finger on the grid behind the sheet -> one layer closes (RECORD which), nobody posted', b0.card && !b1.card && b2.sheet !== 'postout-sheet' ? 'chk-RECORD' : 'chk-FAIL', { underFinger: ub, before: b0, after: b1, cometLaterDayOpens: b2.sheet }, ['P7-13-oneday-card-finger-behind-tap.png', 'P7-13-oneday-card-finger-behind.png'])
await closeAny()
// (c) Forge posted Overseas 20 Dec first
await oneDay(forge, '2026-12-09'); await tapAt(s, TT('po-date'), null, 700); await tapAt(s, await boxOf(s, '.dcal-card [data-iso="2026-12-20"]'), null, 700); await tapAt(s, TT('po-confirm'), null, 900)
await cellTap(s, forge, '2026-12-28'); await tapAt(s, TT('postout-date'), 'P7-14-existing-cal-open', 700)
const sb = await boxOf(s, TT('postout-sans')); const uc = await under(...mid(sb)); const c0 = await st('postout')
await tapAt(s, sb, 'P7-15-existing-cal-finger-on-dim-sans', 800); const c1 = await st('postout')
await closeAny(); await cellTap(s, forge, '2026-12-28', 'P7-16-existing-reopened'); const c2 = await st('postout')
row('A39 phone existing: the calendar open; a finger on the dimmed SANS chip -> the calendar alone closes, SANS not saved; reopened Overseas 20 Dec', c0.cal && !c1.cal && c1.lit === 'overseas' && c2.lit === 'overseas' && c2.date === '2026-12-20' ? 'chk-PASS' : 'chk-FAIL', { underFinger: uc, before: c0, after: c1, reopened: c2 }, ['P7-14-existing-cal-open.png', 'P7-15-existing-cal-finger-on-dim-sans-tap.png', 'P7-15-existing-cal-finger-on-dim-sans.png', 'P7-16-existing-reopened.png'])
await closeAny()
// (d) L4
await oneDay(cobra); await tapAt(s, TT('po-sans'), null, 500); const d0 = await st('po')
const vb = await boxOf(s, TT(`cell-${vandal}-2026-12-08`)); const ud = vb ? await under(...mid(vb)) : null
if (vb && String(ud).includes(vandal)) await tapAt(s, vb, 'P7-17-oneday-sans-then-vandal-behind', 800)
const d1 = await st('po')
let d2 = null
if (d1.sheet === 'bid-picker' && d1.who === 'Vandal') { await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), 'P7-18-vandal-postout', 800); d2 = await st('po') }
row('A39/L4 phone one-day: Cobra\'s Post out (SANS picked) up, Vandal\'s day tapped behind -> never Cobra\'s SANS on Vandal; Vandal\'s own Post out opens on Overseas', vb && String(ud).includes(vandal) ? (!(d1.who === 'Vandal' && d1.lit === 'sans') && (!d2 || d2.lit === 'overseas') ? 'chk-PASS' : 'chk-FAIL') : 'NOT WALKED', { before: d0, underFinger: ud, after: d1, vandalPostOut: d2 }, ['P7-17-oneday-sans-then-vandal-behind-tap.png', 'P7-17-oneday-sans-then-vandal-behind.png', 'P7-18-vandal-postout.png'])
await closeAny()
say('errs', J(s.errs)); row('P7 (p-s5) errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
await done(s); dump('p-s5.json'); await closeAll()
