/* THE DAY'S "N NEW" — WHAT YOU LAST KNEW AGAINST WHAT STANDS NOW, PER PLACE ([DRAFT-COUNT-HANDOVER] step (2), "the count";
   the design docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md §3, every row of its §4 that needs no
   running app — the rest, through the app's own doors, are in draft-count-fresh.test.tsx).
   His rulings: D3466 (a change you had seen, put back by someone else: "1 new"; never seen in between: nothing; put back
   by yourself: nothing), D3462, D3461, D170, D118 (a move one, put back nothing), D113 (a replacement in one seat is
   one), D109 (a move is one, a swap two), D3954 (your own change put back by someone else: "1 new"), D4569 (a place
   someone changed that you then set yourself is not new; the place their change left still counts), D3956 (one changed
   input counts once, as "N pending" does), D4192 (no sign-off counts), D4296 (publishing adds nothing), D4292 and D4202
   (someone else taking back the issue you last marked seen or issued yourself is "1 new" while it stands), D4296 again
   (a calendar note, an input's documents, its LATE mark and old notes and day titles cleared add nothing). The window
   still lists every line (D3501, D3958); a line of these kinds, a withdrawal that stands aside, is never NEW there.
   The reader is Saber (`stiff`); Hex (`rocky`) is the other scheduler. "Seen" is each test's own set, the shape
   state/changes.ts isNewToMe answers from the saved record. */
import { beforeEach, describe, expect, it } from 'vitest'
import { ELOG, elogClear, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { setCurWeek, CURWEEK } from '../engine/waves'
import { dayCounts, weekNew, linesFor } from './changesmodel'
import { histKind } from '../engine/histclass'

const ME = 'stiff', HEX = 'rocky'
const TUE = '2026-07-14', WED = '2026-07-15'
let n = 0
const row = (x: Partial<ELogRow>): ELogRow => ({
  seq: ++n, lineId: 'p.' + String(n).padStart(6, '0'), t: 1_000_000 + n * 1000, who: 'Hex', pid: HEX, di: 1, date: TUE, key: '', lbl: '', from: '', to: '', ...x,
} as ELogRow)
const put = (...rows: ELogRow[]) => { rows.forEach(r => ELOG.rows.push(r)); ELOG.next = n + 1 }
const mine = (x: Partial<ELogRow>) => row({ who: 'Saber', pid: ME, ...x })
let seen = new Set<number>()
const isNew = (r: ELogRow) => !!r.pid && r.pid !== ME && !seen.has(r.seq)
/* "Mark all as seen": every line kept so far */
const markAll = () => { for (const r of ELOG.rows) seen.add(r.seq) }
/* what the window would mark NEW on a day */
const news = (d = TUE) => linesFor([d], isNew).filter(l => l.fresh)
/* the count on a day — and, every time it is read, the invariant: a day reads new only where a line on it is new to you
   and the window's "New to you" lists one; a day that reads nothing lists nothing there (D4296, his answer 4 of 25 Dec 26);
   and no day, whatever it reads, lists a calendar note, a document, a LATE mark or old clutter cleared there (D4296) */
const NEVER = ['calendarNote', 'clearedClutter', 'inputDocuments', 'lateMark']
const fresh = (d = TUE): number => {
  const c = dayCounts(isNew)
  for (const day of weekDates(CURWEEK)) {
    expect(news(day).filter(l => !l.rows[0]!.rv && NEVER.includes(histKind(l.rows[0]!))).map(l => l.title), `${day}: never NEW`).toEqual([])
    if ((c[day]?.fresh || 0) > 0) {
      expect(ELOG.rows.some(r => rowTouches(r, day) && isNew(r)), `${day} reads new, so a line on it is new to you`).toBe(true)
      expect(news(day).length, `${day} reads new, so its "New to you" is not empty`).toBeGreaterThan(0)
    } else expect(news(day).map(l => l.title), `${day} reads nothing new`).toEqual([])
  }
  return c[d]?.fresh || 0
}

beforeEach(() => { elogClear(); n = 0; seen = new Set(); setCurWeek('13/07/2026') })

const MET = { key: 'a:1.3.0', lbl: 'Programme · MET' }
const SODB = { key: 'a:1.5.0', lbl: 'Programme · SODB' }
const BRIEF = { key: 'a:1.7.0', lbl: 'Programme · MASS BRIEF' }
/* A programme row is a crowd: each man taken off or added there is one (D113, as "N pending" counts it — D3956). A
   replacement that counts ONE needs one seat: VIPER 1's front seat (Tuesday, wave 1, line 1, jet 1), stored by position,
   so the count reads it as its lines left it. */
const SEAT = { key: '1.0.0.0.p', lbl: 'VIPER 1 · FCP' }
const undo = (steps: string[], x: Partial<ELogRow> = {}) => row({ lbl: 'Undo — x', sect: 'day', rv: 'undo', steps, ...x })
const redo = (steps: string[], x: Partial<ELogRow> = {}) => row({ lbl: 'Redo — x', sect: 'day', rv: 'redo', steps, ...x })
/* Hex moves Bane from MET to SODB — one step, two lines */
const move = (step: string) => [row({ ...MET, from: 'bane', to: '—', step }), row({ ...SODB, from: '—', to: 'bane', step })]

describe('the design\'s cases — a move, its put-back, Undo and Redo (D3466, D3462, D3461, D118)', () => {
  it('Hex moves Bane MET → SODB, never seen: 1 new', () => {
    put(...move('p.s1'))
    expect(fresh()).toBe(1)
    expect(weekNew(isNew)).toBe(1)
  })
  it('Saber marked it seen; Hex Undoes: 1 new (D3466)', () => {
    put(...move('p.s1')); markAll()
    expect(fresh(), 'seen: nothing new').toBe(0)
    put(undo(['p.s1']))
    expect(fresh()).toBe(1)
  })
  it('Saber marked it seen; Hex drags back by hand: 1 new — the same as Undo (D3466)', () => {
    put(...move('p.s1')); markAll()
    put(row({ ...SODB, from: 'bane', to: '—', step: 'p.s2' }), row({ ...MET, from: '—', to: 'bane', step: 'p.s2' }))
    expect(fresh()).toBe(1)
  })
  it('Hex moves and Undoes, or drags back, never seen: nothing (D3462) — the window still lists the lines', () => {
    put(...move('p.s1'), undo(['p.s1']))
    expect(fresh()).toBe(0)
    put(...move('p.s3'), row({ ...SODB, from: 'bane', to: '—', step: 'p.s4' }), row({ ...MET, from: '—', to: 'bane', step: 'p.s4' }))
    expect(fresh()).toBe(0)
    expect(weekNew(isNew)).toBe(0)
    expect(linesFor([TUE], isNew).length, 'every line stays (D3501): the move, its Undo, the move, its put-back').toBe(4)
  })
  it('Hex moves; Saber drags back himself, seen or not: nothing (D3466)', () => {
    put(...move('p.s1'))
    put(mine({ ...SODB, from: 'bane', to: '—', step: 'p.s2' }), mine({ ...MET, from: '—', to: 'bane', step: 'p.s2' }))
    expect(fresh(), 'not seen in between').toBe(0)
    elogClear(); n = 0
    put(...move('p.s1')); markAll()
    put(mine({ ...SODB, from: 'bane', to: '—', step: 'p.s2' }), mine({ ...MET, from: '—', to: 'bane', step: 'p.s2' }))
    expect(fresh(), 'seen in between').toBe(0)
  })
  it('the change seen, its Undo seen, then Hex Redoes: 1 new', () => {
    put(...move('p.s1'), undo(['p.s1'])); markAll()
    expect(fresh()).toBe(0)
    put(redo(['p.s1']))
    expect(fresh()).toBe(1)
  })
  it('the change seen; its Undo and Redo both unseen: nothing', () => {
    put(...move('p.s1')); markAll()
    put(undo(['p.s1']), redo(['p.s1']))
    expect(fresh()).toBe(0)
  })
  it('three changes by Hex, one undone, unseen: 2 new', () => {
    put(row({ ...MET, from: '—', to: 'bane', step: 'p.s1' }), row({ ...SODB, from: '—', to: 'hex', step: 'p.s2' }), row({ ...BRIEF, from: '—', to: 'pike', step: 'p.s3' }), undo(['p.s3']))
    expect(fresh()).toBe(2)
  })
  it('Hex moves a man A → B → C, unseen: 1 new (a move is one, D109)', () => {
    put(row({ ...MET, from: 'bane', to: '—' }), row({ ...SODB, from: '—', to: 'bane' }), row({ ...SODB, from: 'bane', to: '—' }), row({ ...BRIEF, from: '—', to: 'bane' }))
    expect(fresh()).toBe(1)
  })
  it('a swap of two men stays 2 (D109); a replacement in one seat is 1 (D113)', () => {
    put(row({ ...MET, from: 'bane', to: 'hex' }), row({ ...SODB, from: 'hex', to: 'bane' }))
    expect(fresh(), 'a swap').toBe(2)
    elogClear(); n = 0
    put(row({ ...SEAT, from: 'bane', to: 'hex' }))
    expect(fresh(), 'a replacement in one seat').toBe(1)
    elogClear(); n = 0
    put(row({ ...MET, from: 'bane', to: 'hex' }))
    expect(fresh(), 'the same on a programme row, a crowd: one off and one on (D113)').toBe(2)
  })
  it('a seeded account that never marked: the net of what others changed and still stands, not a count of lines', () => {
    put(...move('p.s1'), row({ ...BRIEF, from: '—', to: 'pike' }), row({ ...BRIEF, from: 'pike', to: '—' }), row({ key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start', from: '06:00', to: '06:15' }))
    expect(fresh(), 'the move and the time — the man put on and taken off again is nothing').toBe(2)
  })
})

describe('your own changes (D3954, D4569 — the design\'s Q1, Q2, the walk\'s F17)', () => {
  it('D3954: Saber puts Blade on MASS BRIEF; Hex takes him off again: 1 new — the day is not as Saber left it', () => {
    put(mine({ ...BRIEF, from: '—', to: 'blade' }))
    expect(fresh(), 'his own change is never new to him').toBe(0)
    put(row({ ...BRIEF, from: 'blade', to: '—' }))
    expect(fresh()).toBe(1)
  })
  it('D3954 (the reading filed with it): his own change that someone else changes further, not back: 1 new', () => {
    put(mine({ key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start', from: '06:00', to: '06:15' }), row({ key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start', from: '06:15', to: '06:30' }))
    expect(fresh()).toBe(1)
  })
  it('D4569: Hex moves Tally SODB → MASS BRIEF (unseen); Saber puts Viper there: MASS BRIEF is not new, SODB still counts 1', () => {
    put(row({ ...SODB, from: 'tally', to: '—', step: 'p.s1' }), row({ ...BRIEF, from: '—', to: 'tally', step: 'p.s1' }))
    expect(fresh(), 'the move, unseen').toBe(1)
    put(mine({ ...BRIEF, from: 'tally', to: 'viper', step: 'p.s2' }))
    expect(fresh(), 'only the place Tally left').toBe(1)
    seen.add(1)                                         // …and with the take-off seen, nothing is left
    expect(fresh(), 'MASS BRIEF itself counts nothing: he set it himself').toBe(0)
  })
  it('Saber puts Viper on a seat; Hex replaces him with Tally: 1 new', () => {
    put(mine({ ...SEAT, from: '—', to: 'viper' }), row({ ...SEAT, from: 'viper', to: 'tally' }))
    expect(fresh()).toBe(1)
  })
  it('alternating: Saber P1, Hex P2, Saber P3, Hex changes P1 → Saber 2 new, Hex 1; Saber marks → 0; Hex Undoes his P1 change → Saber 1', () => {
    put(mine({ ...SEAT, from: '—', to: 'bane', step: 'p.s1' }), row({ ...SODB, from: '—', to: 'hex', step: 'p.s2' }), mine({ ...BRIEF, from: '—', to: 'pike', step: 'p.s3' }), row({ ...SEAT, from: 'bane', to: 'tally', step: 'p.s4' }))
    expect(fresh(), 'Saber: P2 and P1').toBe(2)
    const forHex = (r: ELogRow) => !!r.pid && r.pid !== HEX
    expect(dayCounts(forHex)[TUE]!.fresh, 'Hex: P3 — Saber\'s P1 he has since set himself').toBe(1)
    markAll()
    expect(fresh()).toBe(0)
    put(undo(['p.s4']))
    expect(fresh(), 'P1 is not as Saber last saw it').toBe(1)
  })
})

describe('lines that name no cell get a place of their own (the walk\'s R7): `pl`, and `pv` where the words are not the value', () => {
  const CX = { pl: 'cx:gr:1.rAAA.prog' }
  it('Hex cancels and un-cancels, unseen: nothing; the cancel seen, then un-cancelled: 1 new', () => {
    put(row({ lbl: 'CX DUE WX — this item', ...CX, pv: ['', 'cx'] }), row({ lbl: 'Restored this item', ...CX, pv: ['cx', ''] }))
    expect(fresh()).toBe(0)
    elogClear(); n = 0
    put(row({ lbl: 'CX DUE WX — this item', ...CX, pv: ['', 'cx'] })); markAll()
    put(row({ lbl: 'Restored this item', ...CX, pv: ['cx', ''] }))
    expect(fresh()).toBe(1)
  })
  it('a row added then deleted, unseen: nothing — whatever was typed on it in between', () => {
    put(row({ lbl: 'Ground item added', pl: 'row:rAAA', pv: ['', '1'] }),
      row({ key: 'gr:1.rAAA.prog', lbl: 'Ground · row · item', from: '—', to: 'RANGE BRIEF' }),
      row({ key: 'g:1.rAAA', lbl: 'Ground · RANGE BRIEF', from: '—', to: 'bane' }),
      row({ lbl: 'Ground item removed — RANGE BRIEF', pl: 'row:rAAA', pv: ['1', ''] }))
    expect(fresh()).toBe(0)
  })
  it('a row that stood, deleted by Hex: 1 new — the row, not each box once typed on it', () => {
    put(row({ key: 'gr:1.rAAA.prog', lbl: 'Ground · row · item', from: 'OLD', to: 'RANGE BRIEF' }),
      row({ lbl: 'Ground item removed — RANGE BRIEF', pl: 'row:rAAA', pv: ['1', ''] }))
    expect(fresh()).toBe(1)
  })
  it('a wave deleted takes its lines with it: a line added in it, then the wave removed, unseen → nothing', () => {
    put(row({ lbl: 'Wave added', pl: 'row:rW1', pv: ['', '1'] }),
      row({ lbl: 'Line added', pl: 'row:rW1.rF1|row:rW1.rF1.rA1', pv: ['', '1'] }),
      row({ key: 'ff:1.rW1.rF1.cs', lbl: 'Line · callsign', from: '—', to: 'RU' }),
      row({ lbl: 'Wave removed', pl: 'row:rW1', pv: ['1', ''] }))
    expect(fresh()).toBe(0)
  })
  it('a line added (its formation and its jet, one line): 1 new; then removed: nothing', () => {
    put(row({ lbl: 'Line added', pl: 'row:rW1.rF1|row:rW1.rF1.rA1', pv: ['', '1'] }))
    expect(fresh(), 'one line added is one').toBe(1)
    put(row({ lbl: 'Line removed', pl: 'row:rW1.rF1.rA1|row:rW1.rF1', pv: ['1', ''] }))
    expect(fresh()).toBe(0)
  })
  it('times typed 08:00 → 09:00 → 08:00, unseen: nothing', () => {
    const STR = { key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start' }
    put(row({ ...STR, from: '08:00', to: '09:00' }), row({ ...STR, from: '09:00', to: '08:00' }))
    expect(fresh()).toBe(0)
  })
  it('a warning hidden and flagged again, unseen: nothing; hidden, seen, flagged again: 1 new', () => {
    const H = { lbl: 'Warning · Bane: conflict', sect: 'day', pl: 'hide:Bane: conflict' }
    put(row({ ...H, from: 'flagged', to: 'hidden', pv: ['', 'h'] }), row({ ...H, from: 'hidden', to: 'flagged again', pv: ['h', ''] }))
    expect(fresh()).toBe(0)
    elogClear(); n = 0
    put(row({ ...H, from: 'flagged', to: 'hidden', pv: ['', 'h'] })); markAll()
    put(row({ ...H, from: 'hidden', to: 'flagged again', pv: ['h', ''] }))
    expect(fresh()).toBe(1)
  })
  it('a Blue/Red answer given and changed back, unseen: nothing', () => {
    const R = { lbl: 'RU · mission role · Working copy', sect: 'day', sub: 'rF1', fld: 'mission-role' }
    put(row({ ...R, from: 'Unresolved', to: 'Red' }), row({ ...R, from: 'Red', to: 'Unresolved' }))
    expect(fresh()).toBe(0)
  })
  it('a line kept before these places existed still counts while unseen, as it always did (D56: old data fails safe)', () => {
    put(row({ lbl: 'Ground item added' }), row({ lbl: 'Ground item removed' }))
    expect(fresh(), 'no place on either: each its own').toBe(2)
    markAll()
    expect(fresh()).toBe(0)
  })
  it('a line with no place (a day sorted, a template applied) is its own place: new until seen, nothing once its step is undone', () => {
    put(row({ lbl: 'Every section on Tue sorted', step: 'p.s1' }))
    expect(fresh()).toBe(1)
    put(undo(['p.s1']))
    expect(fresh()).toBe(0)
  })
})

describe('D3956 — one changed input counts once, as "N pending" does', () => {
  const I = { iid: 'i1', sect: 'abs', sub: 'bane', date: TUE }
  it('Ranger moves his dentist appointment and rewrites its remark in one save (two lines): 1 new, not 2', () => {
    put(row({ ...I, pid: 'bane', lbl: 'Ranger · Dentist 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times' }),
      row({ ...I, pid: 'bane', lbl: 'Ranger · Dentist 14 Jul · remarks', from: '—', to: 'back by noon', pl: 'inp:i1:remarks' }))
    expect(fresh()).toBe(1)
    expect(weekNew(isNew)).toBe(1)
  })
  it('a request taken off the programme and re-timed by Hex — its filing and its times: 1 new (D114)', () => {
    put(row({ ...I, lbl: 'Ranger · Dentist 14 Jul · filed', from: 'on the programme', to: 'taken off the programme', pl: 'inp:i1:filed' }),
      row({ ...I, lbl: 'Ranger · Dentist 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times' }))
    expect(fresh()).toBe(1)
  })
  it('an input filed for four, then one person taken out before you looked: still 1 — the one filing (D736)', () => {
    put(row({ ...I, lbl: 'Ace, Ranger, Saber, Tally · Meeting added · 14 Jul', pl: 'inp:i1', pv: ['', '1'] }),
      row({ ...I, sub: 'tally', lbl: 'Tally · Meeting 14 Jul · taken out', pl: 'inp:i1:p:tally', pv: ['1', ''] }))
    expect(fresh()).toBe(1)
  })
  it('an input you knew: one person taken out is 1, two are 2; and its times changed beside them is one more (D736)', () => {
    put(row({ ...I, sub: 'tally', lbl: 'Tally · Meeting 14 Jul · taken out', pl: 'inp:i1:p:tally', pv: ['1', ''] }))
    expect(fresh()).toBe(1)
    put(row({ ...I, sub: 'ace', lbl: 'Ace · Meeting 14 Jul · taken out', pl: 'inp:i1:p:ace', pv: ['1', ''] }))
    expect(fresh()).toBe(2)
    put(row({ ...I, lbl: 'Ranger · Meeting 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times' }))
    expect(fresh()).toBe(3)
  })
  it('a person put in and taken out again, unseen: nothing', () => {
    put(row({ ...I, sub: 'tally', lbl: 'Tally · Meeting 14 Jul · added', pl: 'inp:i1:p:tally', pv: ['', '1'] }),
      row({ ...I, sub: 'tally', lbl: 'Tally · Meeting 14 Jul · taken out', pl: 'inp:i1:p:tally', pv: ['1', ''] }))
    expect(fresh()).toBe(0)
  })
  it('an input added then deleted, unseen: nothing — whatever was changed on it in between', () => {
    put(row({ ...I, lbl: 'Ranger · Dentist added · 14 Jul', pl: 'inp:i1', pv: ['', '1'] }),
      row({ ...I, lbl: 'Ranger · Dentist 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times' }),
      row({ ...I, lbl: 'Ranger · Dentist deleted · 14 Jul', pl: 'inp:i1', pv: ['1', ''] }))
    expect(fresh()).toBe(0)
  })
  it('an input you knew, changed and then deleted: 1 new — the delete', () => {
    put(row({ ...I, lbl: 'Ranger · Dentist 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times' }),
      row({ ...I, lbl: 'Ranger · Dentist deleted · 14 Jul', pl: 'inp:i1', pv: ['1', ''] }))
    expect(fresh()).toBe(1)
  })
  it('two inputs changed are two; a man out of one input and into another the same day is one move (D109)', () => {
    put(row({ ...I, lbl: 'Ranger · Dentist 14 Jul · times', from: 'a', to: 'b', pl: 'inp:i1:times' }),
      row({ ...I, iid: 'i2', lbl: 'Hex · Course 14 Jul · times', from: 'a', to: 'b', pl: 'inp:i2:times' }))
    expect(fresh()).toBe(2)
    elogClear(); n = 0
    put(row({ ...I, sub: 'tally', lbl: 'Tally · Training 14 Jul · taken out', pl: 'inp:i1:p:tally', pv: ['1', ''] }),
      row({ ...I, iid: 'i2', sub: 'tally', lbl: 'Tally · Meeting 14 Jul · added', pl: 'inp:i2:p:tally', pv: ['', '1'] }))
    expect(fresh()).toBe(1)
  })
  it('an input across two days counts once on each day it covers, and once for the week (D338 (5))', () => {
    put(row({ ...I, end: WED, lbl: 'Ranger · LL 14 Jul–15 Jul · remarks', from: '—', to: 'x', pl: 'inp:i1:remarks' }))
    expect(fresh(TUE)).toBe(1)
    expect(fresh(WED)).toBe(1)
    expect(weekNew(isNew)).toBe(1)
  })
})

const PUB = { lbl: 'Published — the Original', sect: 'day' }, AL1 = { lbl: 'Published — AL1', sect: 'day' }, AL2 = { lbl: 'Published — AL2', sect: 'day' }
const TAKEN = { lbl: 'The Original withdrawn', sect: 'day' }, TAKEN1 = { lbl: 'AL1 withdrawn', sect: 'day' }, TAKEN2 = { lbl: 'AL2 withdrawn', sect: 'day' }
const BOXES = [['cur', 'CUR CK'], ['sked', 'SKED CK'], ['plan', 'PLANNED BY'], ['appr', 'APPROVED BY']] as const
const sign = ([role, words]: readonly [string, string], was = '', to = 'stiff') => row({ lbl: to ? `Signed · ${words} · Saber` : `Sign-off cleared · ${words}`, sect: 'day', pl: 'sign:' + role, pv: [was, to] })
const START = { key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start' }

describe('D4192 — no sign-off counts', () => {
  it('signed, cleared by hand, signed again by another, "Sign-offs cleared": nothing, and none is NEW — every line stays', () => {
    put(...BOXES.map(b => sign(b)), sign(BOXES[0], 'stiff', ''), sign(BOXES[0], '', 'rocky'), row({ lbl: 'Sign-offs cleared', sect: 'day' }))
    expect(fresh()).toBe(0)
    expect(weekNew(isNew)).toBe(0)
    expect([linesFor([TUE], isNew).length, news().length]).toEqual([7, 0])
  })
  it('a signature she had marked seen, then cleared: nothing', () => {
    put(sign(BOXES[0])); markAll()
    put(sign(BOXES[0], 'stiff', ''))
    expect(fresh()).toBe(0)
  })
  it('a signing taken back by Undo and brought back by Redo: neither line is NEW', () => {
    put({ ...sign(BOXES[0]), step: 'p.s1' }, undo(['p.s1']), redo(['p.s1']))
    expect(fresh()).toBe(0)
    expect(news()).toEqual([])
  })
  it('a change to the schedule beside them counts for itself; undone unseen, neither it nor its Undo is NEW, and both stay listed (D4296, answer 4)', () => {
    put(...BOXES.map(b => sign(b)), row({ ...START, from: '07:45', to: '07:40', step: 'p.s1' }), row({ lbl: 'Sign-offs cleared', sect: 'day' }))
    expect(fresh()).toBe(1)
    expect(news().map(l => l.title)).toEqual([START.lbl])
    put(undo(['p.s1']))
    expect(fresh()).toBe(0)
    expect([news().length, linesFor([TUE], isNew).length], 'the four signings, the change, the clearing, its Undo (D3501)').toEqual([0, 7])
  })
})

describe('D4296 — publishing adds nothing', () => {
  it('Hex signs and publishes, nothing else changed: nothing new', () => {
    put(...BOXES.map(b => sign(b)), row({ ...PUB, step: 'p.s1' }))
    expect(fresh()).toBe(0)
    expect(weekNew(isNew)).toBe(0)
    expect([linesFor([TUE], isNew).length, news().length]).toEqual([5, 0])
  })
  it('your own publish is not new to you', () => {
    put(mine({ ...PUB }))
    expect(fresh()).toBe(0)
  })
  it('Hex publishes and withdraws it, or Undoes it, or Undoes and Redoes it, never seen: nothing', () => {
    put(row({ ...PUB, step: 'p.s1' }), row({ ...TAKEN, step: 'p.s2' }))
    expect(fresh(), 'published and unpublished').toBe(0)
    elogClear(); n = 0
    put(row({ ...PUB, step: 'p.s1' }), undo(['p.s1']))
    expect(fresh(), 'published and undone').toBe(0)
    put(redo(['p.s1', 'p.s2']))   // a weekend's publish carries the OIL it earns, a second step that wrote no line
    expect(fresh(), 'and done again').toBe(0)
    expect(news(), 'none of the three is NEW').toEqual([])
  })
  it('the Original seen, then Hex publishes AL1: nothing — and withdrawing AL1, which you never saw: nothing', () => {
    put(row({ ...PUB })); markAll()
    put(row({ ...AL1 }))
    expect(fresh()).toBe(0)
    put(row({ ...TAKEN1 }))
    expect(fresh()).toBe(0)
  })
  it('Hex publishes after two other changes: 2 — your known state runs straight across a publish', () => {
    put(row({ ...SODB, from: '—', to: 'bane' }), row({ ...START, from: '07:45', to: '07:40' }), ...BOXES.map(b => sign(b)), row({ ...PUB }))
    expect(fresh()).toBe(2)
    expect(news().length).toBe(2)
  })
  it('a man put on by Saber, published by Saber, then taken off by Hex: 1 new (as before)', () => {
    put(mine({ ...SODB, from: '—', to: 'bane' }), mine({ ...PUB }), row({ ...SODB, from: 'bane', to: '—' }))
    expect(fresh()).toBe(1)
  })
})

describe('D4296 — a calendar note, an input\'s documents, its LATE mark and old day titles cleared add nothing', () => {
  const I = { iid: 'i1', sect: 'abs', sub: 'bane', date: TUE }
  const say = (lbl: string, x: Partial<ELogRow> = {}) => row({ lbl, sect: 'day', page: 'inputs', affects: false, ...x })
  const docs = (x: Partial<ELogRow> = {}) => row({ ...I, lbl: 'Ranger · ATT C 14 Jul · documents', from: 'none', to: '1 document', pl: 'inp:i1:docs', pv: ['', 'd1'], page: 'inputs', affects: false, ...x })
  const late = (x: Partial<ELogRow> = {}) => row({ ...I, lbl: 'Ranger · ATT C 14 Jul · LATE mark', from: 'shown', to: 'hidden', pl: 'inp:i1:late', page: 'inputs', affects: false, ...x })
  const times = (x: Partial<ELogRow> = {}) => row({ ...I, lbl: 'Ranger · Dentist 14 Jul · times', from: '09:00–10:00', to: '10:00–11:00', pl: 'inp:i1:times', page: 'inputs', affects: true, ...x })
  const filed = (x: Partial<ELogRow> = {}) => row({ ...I, lbl: 'Ranger · Dentist added · 14 Jul', pl: 'inp:i1', pv: ['', '1'], page: 'inputs', affects: true, ...x })
  const gone = (x: Partial<ELogRow> = {}) => filed({ lbl: 'Ranger · Dentist deleted · 14 Jul', pv: ['1', ''], ...x })
  const KINDS: [string, () => ELogRow][] = [
    ['a note added', () => say('Note “Room 2” · added')],
    ['its words', () => say('Note “Room 2” · words', { from: 'Room 2', to: 'Room 3' })],
    ['a note moved', () => say('Note “Room 2” · moved', { from: WED, to: TUE })],
    ['a note taken away', () => say('Note “Room 2” · taken away')],
    ['a person added to a note', () => say('Note “Room 2” · Ranger added')],
    ['a person taken off a note of people', () => say('Note of people · Ranger taken off')],
    ['old notes and day titles cleared', () => say('Cleared 2 items of old clutter from before 2026-07-01', { page: 'admin' })],
    ['documents added', () => docs()],
    ['documents replaced', () => docs({ from: '1 document', to: '1 document', pv: ['d1', 'd2'] })],
    ['documents removed', () => docs({ from: '1 document', to: 'none', pv: ['d1', ''] })],
    ['the LATE mark hidden', () => late()],
    ['the LATE mark shown again', () => late({ from: 'hidden', to: 'shown' })],
  ]
  const nothing = (lines: number) => {
    expect([fresh(TUE), fresh(WED), weekNew(isNew)]).toEqual([0, 0, 0])
    expect([linesFor([TUE], isNew).length, news(), news(WED)], 'every line listed, none NEW').toEqual([lines, [], []])
  }
  it.each(KINDS)('%s: nothing; nor its Undo or Redo, the change unseen or seen', (_n, make) => {
    const step = 'p.s1'
    put({ ...make(), step }); nothing(1)
    put(undo([step])); nothing(2)
    put(redo([step])); nothing(3)
    markAll(); put(undo([step])); nothing(4)
    markAll(); put(redo([step])); nothing(5)
  })
  it('all of them together: nothing', () => { put(...KINDS.map(([, make]) => make())); nothing(KINDS.length) })
  it('on an input over two days: nothing on either, nor for the week', () => {
    put(docs({ end: WED }), late({ end: WED })); nothing(2)
    expect(linesFor([WED], isNew)).toHaveLength(2)
  })
  it('the Undo and Redo of a note put above another, which wrote no line: neither is NEW; nor is a bid\'s (answer 4)', () => {
    put(undo(['p.s1'], { page: 'inputs', affects: false }), redo(['p.s1'], { page: 'inputs', affects: false })); nothing(2)
    elogClear(); n = 0
    put(undo(['p.s1'], { page: 'leavewar', affects: false }))
    expect([fresh(), news().length, linesFor([TUE], isNew).length]).toEqual([0, 0, 1])
  })
  it('times and a document in one save: 1, the times line NEW and the document line not; their one Undo counts for the time', () => {
    const step = 'p.s1'
    put(times({ step }), docs({ step }))
    expect([fresh(), weekNew(isNew), news().map(l => l.title)]).toEqual([1, 1, ['Ranger · Dentist 14 Jul · times']])
    markAll(); put(undo([step]))
    expect([fresh(), news().map(l => l.title)]).toEqual([1, ['Undo — x']])
  })
  it('an input newly filed, then given a document and its LATE mark taken off: 1, the filing alone NEW', () => {
    put(filed(), docs(), late())
    expect([fresh(), news().map(l => l.title)]).toEqual([1, ['Ranger · Dentist added · 14 Jul']])
  })
  it('a grade and OIL given by hand beside a calendar note add nothing either (D4195, his answer 5 of 25 Dec 26)', () => {
    put(say('Note “Room 2” · added'),
      row({ sect: 'abs', sub: 'bane', fld: 'grade', lbl: 'Leave War · Ranger · Grade', from: '—', to: 'Senior pilot' }),
      row({ sect: 'abs', sub: 'bane', lbl: 'Leave War · Ranger · FO 14 Jul: OIL award given · 1 day' }))
    expect([fresh(), weekNew(isNew), news().length, linesFor([TUE], isNew).length]).toEqual([0, 0, 0, 3])
  })
  /* THE TRAP: leaving these lines out of the answer must not lose what they prove, once the input has gone */
  describe.each([['document', docs], ['LATE mark', late]] as const)('your own %s shows you knew the input was there (D3954)', (_n, own) => {
    const his = { who: 'Saber', pid: ME }
    it('…yet its filing stays "1 new" until you mark it seen (D4571)', () => {
      put(filed()); expect(fresh()).toBe(1)
      put(own(his)); expect([fresh(), news().map(l => l.title)]).toEqual([1, ['Ranger · Dentist added · 14 Jul']])
      markAll(); expect(fresh()).toBe(0)
    })
    it('…and someone else deleting it later is "1 new", the deletion NEW', () => {
      put(filed(), own(his), gone())
      expect(fresh()).toBe(1)
      expect(news().map(l => l.title)).toContain('Ranger · Dentist deleted · 14 Jul')
    })
  })
  it('…but your calendar note proves nothing about an input: the filing still counts, and filed and deleted is nothing', () => {
    put(filed(), mine({ lbl: 'Note “Room 2” · added', sect: 'day' }))
    expect(fresh()).toBe(1)
    put(gone()); expect(fresh()).toBe(0)
  })
})

describe('D4292, D4202 — a withdrawal that stands counts 1', () => {
  const said = () => news().map(l => l.title)
  it('the issue you marked seen, taken back by Withdraw or by Undo: "1 new", its line NEW; marked: nothing', () => {
    put(row({ ...PUB }), row({ ...AL1 })); markAll()
    put(row({ ...TAKEN1 }))
    expect(fresh()).toBe(1); expect(weekNew(isNew)).toBe(1); expect(said()).toEqual(['AL1 withdrawn'])
    markAll(); expect(fresh()).toBe(0)
    elogClear(); n = 0; seen = new Set()
    put(row({ ...PUB, step: 'p.s1' })); markAll()
    put(undo(['p.s1']))
    expect(fresh()).toBe(1); expect(said()).toEqual(['Undo — x'])
    markAll(); expect(fresh()).toBe(0)
    put(redo(['p.s1'])); expect(fresh(), 'out again after you marked the withdrawal: nothing').toBe(0)
  })
  it('out again before you look — Redo, the Withdraw undone, or published again: only what changed', () => {
    put(row({ ...PUB, step: 'p.s1' })); markAll()
    put(undo(['p.s1']), redo(['p.s1']))
    expect(fresh()).toBe(0); expect(news()).toEqual([])
    put(row({ ...TAKEN, step: 'p.s2' }), undo(['p.s2']))
    expect(fresh()).toBe(0); expect(news()).toEqual([])
    put(redo(['p.s2'])); expect(fresh(), 'withdrawn after all, by Redo').toBe(1); expect(said()).toEqual(['Redo — x'])
    put(row({ ...START, from: '07:45', to: '07:40' }), row({ ...PUB }))
    expect(fresh(), 'the time alone').toBe(1); expect(said()).toEqual([START.lbl])
    put(row({ ...TAKEN })); expect(fresh(), 'taken back once more: the time and the withdrawal').toBe(2)
  })
  it('AL2 seen, then AL2 and AL1 withdrawn: 1, on the line of AL2', () => {
    put(row({ ...PUB }), row({ ...AL1 }), row({ ...AL2 })); markAll()
    put(row({ ...TAKEN2 }), row({ ...TAKEN1 }))
    expect(fresh()).toBe(1); expect(said()).toEqual(['AL2 withdrawn'])
    put(row({ ...AL1 })); expect(fresh(), 'AL2 is still not out').toBe(1)
  })
  it('an issue you put out yourself counts as seen; your own withdrawal adds nothing', () => {
    put(row({ ...PUB }), mine({ ...AL1 }), row({ ...TAKEN1 }))
    expect(fresh()).toBe(1)
    elogClear(); n = 0
    put(row({ ...PUB })); markAll()
    put(mine({ ...TAKEN }))
    expect(fresh()).toBe(0)
  })
  it('you marked the Original; AL1 with a new start came and went: the start alone', () => {
    put(row({ ...PUB })); markAll()
    put(row({ ...START, from: '07:45', to: '07:40' }), row({ ...AL1 }), row({ ...TAKEN1 }))
    expect(fresh()).toBe(1); expect(said()).toEqual([START.lbl])
  })
  it('marked only once it was already taken back is not an issue you saw: put out and taken back again, nothing', () => {
    put(row({ ...PUB }), row({ ...TAKEN })); markAll()
    put(row({ ...PUB }), row({ ...TAKEN }))
    expect(fresh()).toBe(0)
  })
  it('you withdrew AL1 yourself, over an Original you never marked seen: Hex takes that back, nothing', () => {
    put(row({ ...PUB }), row({ ...AL1 }), mine({ ...TAKEN1 }), row({ ...TAKEN }))
    expect(fresh()).toBe(0)
  })
  it('"Mark" on Tuesday does not mark the issue of Wednesday', () => {
    put(row({ ...PUB }), row({ ...PUB, date: WED, di: 2 }))
    ELOG.rows.filter(r => r.date === TUE).forEach(r => seen.add(r.seq))
    put(row({ ...TAKEN }), row({ ...TAKEN, date: WED, di: 2 }))
    expect([fresh(TUE), fresh(WED), weekNew(isNew)]).toEqual([1, 0, 1])
  })
})

describe('after "Mark all as seen" every day reads nothing', () => {
  it('a week of every kind of line, all marked: 0 on every day and for the week', () => {
    put(...move('p.s1'), undo(['p.s1']), row({ lbl: 'Published — the Original', sect: 'day' }), row({ lbl: 'Ground item added', pl: 'row:rAAA', pv: ['', '1'] }),
      row({ iid: 'i1', sect: 'abs', sub: 'bane', end: WED, lbl: 'Ranger · LL · remarks', from: '—', to: 'x', pl: 'inp:i1:remarks' }),
      row({ lbl: 'Every section on Tue sorted' }), row({ date: WED, di: 2, key: 'a:2.5.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }))
    expect(weekNew(isNew)).toBeGreaterThan(0)
    markAll()
    for (const d of weekDates(CURWEEK)) expect(fresh(d), d).toBe(0)
    expect(weekNew(isNew)).toBe(0)
  })
})

/* C01 of the FULL check's combined scenarios (chat 379 — Fable S01 / its suspect A, Astra 03): ONE step that changed two
   days that are not neighbours. Its Undo writes one line per run of neighbouring days (state/changelines.ts
   logReversed), each carrying the same steps — so each day's part of the Undo must be known or new by ITS OWN day's
   line: "Mark all as seen" on a day marks the lines that day's window lists (D170), and a day with a count must have
   something there to mark. D3466: a change you had seen, put back by someone else, is "1 new" — on each day it touched. */
describe('C01 — an Undo whose one step touched two days that are not neighbours (D3466, D170)', () => {
  const THU = '2026-07-16'
  const THU_MET = { key: 'a:3.3.0', lbl: 'Programme · MET', di: 3, date: THU }
  /* Hex drags Bane from Tue's MET to Thu's MET — one step, a line on each day */
  const across = (step: string) => [row({ ...MET, from: 'bane', to: '—', step }), row({ ...THU_MET, from: '—', to: 'bane', step })]
  const undoOn = (date: string, di: number) => undo(['p.s1'], { date, di })
  it('both days "1 new" after the Undo of a seen change', () => {
    put(...across('p.s1')); markAll()
    put(undoOn(TUE, 1), undoOn(THU, 3))
    expect(fresh(TUE), 'Tue').toBe(1)
    expect(fresh(THU), 'Thu').toBe(1)
  })
  it('marked from Thursday\'s window (its own Undo line): Thursday clears, Tuesday keeps its "1 new"', () => {
    put(...across('p.s1')); markAll()
    const u1 = undoOn(TUE, 1), u2 = undoOn(THU, 3)
    put(u1, u2)
    seen.add(u2.seq)                                           // Thu's window lists the lines that touch Thu
    expect(fresh(THU), 'Thu: nothing left there to mark').toBe(0)
    expect(fresh(TUE), 'Tue: its own Undo line still unseen').toBe(1)
  })
  it('marked from Tuesday\'s window: Tuesday clears, Thursday keeps its "1 new"', () => {
    put(...across('p.s1')); markAll()
    const u1 = undoOn(TUE, 1), u2 = undoOn(THU, 3)
    put(u1, u2)
    seen.add(u1.seq)
    expect(fresh(TUE), 'Tue').toBe(0)
    expect(fresh(THU), 'Thu: its own Undo line still unseen').toBe(1)
  })
})
