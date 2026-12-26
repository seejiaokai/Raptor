// @vitest-environment jsdom
/* A MAN'S BELL, ON A MORNING THAT HOLDS TWO LEAVES (the walk's find of 25 Dec 26; D1142, D1216). Ranger holds "Dentist", 08:00 to
   09:00, and "Bank", 10:00 to 11:00, both approved, both "LL (AM)" to the bell. Saber refused Dentist and Ranger was told
   nothing: the day before the command and the day after it were compared by that short name, and Bank still had it. Each leave
   is now followed by its own Input (store.ts decisionTells). Asked here of every act that tells him, each beside the other
   leave; and the opposite, that nothing is told of the one that did not change. */
import { beforeEach, describe, expect, it } from 'vitest'
import { mem, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { NOTICES, noticesFor, noticeWords } from '../state/notices'
import { noticeSeenLoad } from '../state/noticeseen'
import { writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import type { RequestRec } from './engine'
import {
  changeAbsenceById, clearCells, clearRecordById, clearRecords, decideRequests, decisionTells, grantOilDays, moveRecords, openDates, placeApproved,
  recordsAt, setBidStates, setCell, type DecideTo, type MoveRec,
} from './state/store'
import { leaveInputsAt } from './sync'

/* (before the world is made: the lines of the test before are nobody's here) */
beforeEach(() => { NOTICES.length = 0 })
useMsqWorld()

const R = 'bane', V = 'stiff', FRI = '2026-07-17', MON = '2026-07-20', TUE = '2026-07-21', WED = '2026-07-22'
type Leave = { remark: string; s: number; e: number; days?: string[]; kind?: string }
const DENTIST: Leave = { remark: 'Dentist', s: 480, e: 540 }, BANK: Leave = { remark: 'Bank', s: 600, e: 660 }
const cells = (days: string[], p = R) => days.map(date => ({ personId: p, date }))
const leaves = (d = FRI, p = R) => leaveInputsAt(p, d).map(r => String(r.remarks)).sort()
const idOf = (remark: string, d = FRI, p = R) => String(leaveInputsAt(p, d).find(r => r.remarks === remark)!.iid)
const bidsOn = (d = FRI, p = R) => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const rec = (remark: string, d = FRI, p = R): MoveRec => ({ kind: 'absence', personId: p, date: d, id: idOf(remark, d, p) })

/** Saber signed in, and one man's leaves approved, each with its own remark and hours, in the order given */
function world(...list: Leave[]) { signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set'); give(R, ...list) }
function give(p: string, ...list: Leave[]) {
  /* (placed a half each, so neither bars the other, then their hours typed as on the Inputs page) */
  list.forEach((l, i) => expect(placeApproved(cells(l.days ?? [FRI], p), i % 2 ? `${l.kind ?? 'LL'}*` : `*${l.kind ?? 'LL'}`, { remarks: l.remark, docIds: [l.remark] }).approved, l.remark).toBe((l.days ?? [FRI]).length))
  const type = (l: Leave) => writeInputs(() => { const r = leaveInputsAt(p, (l.days ?? [FRI])[0]!).find(x => x.remarks === l.remark) as any; delete r.half; r.s = l.s; r.e = l.e })
  const left = list.filter(l => !type(l))
  for (const l of left) expect(type(l), l.remark).toBe(true)
}
/* what his bell says, newest first; a taken-back line's struck words in ~~ ~~ */
const bell = (p = R) => noticesFor(p).map(n => { const w = noticeWords(n); return [w.day, w.struck ? `~~${w.struck}~~ · ${w.what}` : w.what, w.who].filter(Boolean).join(' · ') })
/** the lines an act adds to his bell */
function told(act: () => void, p = R): string[] {
  const had = new Set(noticesFor(p).map(n => n.id))
  const words = bell(p).length
  act()
  const now = noticesFor(p), all = bell(p)
  expect(all.length - words, 'nothing he had been told is gone').toBe(now.filter(n => !had.has(n.id)).length)
  return all.filter((_, i) => !had.has(now[i]!.id)).sort()
}
const decide = (to: DecideTo, ...parts: Array<[string, string]>) =>
  expect(decideRequests([{ personId: R, to, parts: parts.map(([remark, date]) => ({ date, iid: idOf(remark, date), code: '*LL', state: 'approved' as const })) }])[0]!.kind).toBe('done')

describe.each([['Dentist entered first', [DENTIST, BANK]], ['Bank entered first', [BANK, DENTIST]]] as const)('two leaves of one morning, %s: he is told of the one an admin changes', (_what, list) => {
  const start = () => world(...(list as unknown as Leave[]))
  const REFUSED = ['Fri 17 Jul · LL (AM) refused · Saber'], BACK = ['Fri 17 Jul · LL (AM) put back to a bid · Saber'], GONE = ['Fri 17 Jul · LL (AM) deleted · Saber']
  it.each([
    ['refused from the day’s list', REFUSED, () => expect(changeAbsenceById(R, FRI, idOf('Dentist'), 'refused')).toBeNull()],
    ['refused in Approvals or its own window', REFUSED, () => decide('refused', ['Dentist', FRI])],
    ['refused by the one-day or the drag window, which keeps Bank (D4510)', REFUSED, () => expect(setBidStates(cells([FRI]), 'refused').decided).toBe(1)],
    ['sent back to pending from the day’s list', BACK, () => expect(changeAbsenceById(R, FRI, idOf('Dentist'), 'pending')).toBeNull()],
    ['sent back to pending in Approvals or its own window', BACK, () => decide('pending', ['Dentist', FRI])],
    ['sent back to pending by the drag window', BACK, () => expect(setBidStates(cells([FRI]), 'pending').decided).toBe(1)],
    ['deleted from the day’s list', GONE, () => expect(changeAbsenceById(R, FRI, idOf('Dentist'), 'removed')).toBeNull()],
    ['deleted in its own window', GONE, () => expect(clearRecords([rec('Dentist')]).written).toBe(1)],
  ] as Array<[string, string[], () => void]>)('Dentist %s', (_door, line, act) => {
    start()
    expect(told(act)).toEqual(line)
    expect(leaves()).toEqual(['Bank'])
  })
  it('Bank, the later one, refused', () => {
    start()
    expect(told(() => expect(changeAbsenceById(R, FRI, idOf('Bank'), 'refused')).toBeNull())).toEqual(REFUSED)
    expect(leaves()).toEqual(['Dentist'])
  })
  it('Dentist moved to an empty day', () => {
    start()
    expect(told(() => expect(moveRecords([rec('Dentist')], 3)).toBe('moved'))).toEqual(['Fri 17 Jul · LL (AM) moved to Mon 20 Jul · Saber'])
    expect([leaves(), leaves(MON)]).toEqual([['Bank'], ['Dentist']])
  })
  it('both deleted in one press, by the drag window: one line, as days decided together are one', () => {
    start()
    expect(told(() => { clearCells(cells([FRI])) })).toEqual(GONE)
    expect(leaves()).toEqual([])
  })
  it('both moved in one press: one line', () => {
    start()
    expect(told(() => expect(moveRecords([rec('Dentist'), rec('Bank')], 3)).toBe('moved'))).toEqual(['Fri 17 Jul · LL (AM) moved to Mon 20 Jul · Saber'])
    expect([leaves(), leaves(MON)]).toEqual([[], ['Bank', 'Dentist']])
  })
})

describe('the other kinds, and a day the leave lands on', () => {
  it('leave paid by OIL, beside other leave paid by OIL: refused', () => {
    world({ ...DENTIST, kind: 'OIL' }, { ...BANK, kind: 'OIL' })
    expect(told(() => expect(changeAbsenceById(R, FRI, idOf('Dentist'), 'refused')).toBeNull())).toEqual(['Fri 17 Jul · OIL (AM) refused · Saber'])
  })
  it('a leave past noon that counts as the morning, 10:00 to 14:00, beside Dentist: refused', () => {
    world(DENTIST, { remark: 'Trip', s: 600, e: 840 })
    expect(told(() => expect(changeAbsenceById(R, FRI, idOf('Trip'), 'refused')).toBeNull())).toEqual(['Fri 17 Jul · LL (AM) refused · Saber'])
  })
  it('moved in beside another of that morning: "moved", never "deleted"', () => {
    world(DENTIST, { ...BANK, days: [MON] })
    expect(told(() => expect(moveRecords([rec('Dentist')], 3)).toBe('moved'))).toEqual(['Fri 17 Jul · LL (AM) moved to Mon 20 Jul · Saber'])
    expect(leaves(MON)).toEqual(['Bank', 'Dentist'])
  })
  it('moved in beside another, over a refused bid it replaces: the move alone, the old refusal no news (D4098)', () => {
    world({ remark: 'School', s: 480, e: 540, days: [MON] }, { ...BANK, days: [MON] })
    expect(changeAbsenceById(R, MON, idOf('School', MON), 'refused')).toBeNull()
    give(R, DENTIST)
    expect(told(() => expect(moveRecords([rec('Dentist')], 3)).toBe('moved'))).toEqual(['Fri 17 Jul · LL (AM) moved to Mon 20 Jul · Saber'])
    expect([leaves(MON), bidsOn(MON)]).toEqual([['Bank', 'Dentist'], []])
  })
})

describe('Dentist from Monday to Wednesday, Bank on the Tuesday', () => {
  const start = () => world({ ...DENTIST, days: [MON, TUE, WED] }, { ...BANK, days: [TUE] })
  it('its Tuesday refused: that day alone, though the Wednesday goes on as a leave of its own', () => {
    start()
    const was = idOf('Dentist', WED)
    expect(told(() => decide('refused', ['Dentist', TUE]))).toEqual(['Tue 21 Jul · LL (AM) refused · Saber'])
    expect([leaves(MON), leaves(TUE), leaves(WED), idOf('Dentist', WED) === was]).toEqual([['Dentist'], ['Bank'], ['Dentist'], false])
  })
  it('its Tuesday deleted', () => {
    start()
    expect(told(() => expect(clearRecords([rec('Dentist', TUE)]).written).toBe(1))).toEqual(['Tue 21 Jul · LL (AM) deleted · Saber'])
  })
  it('its Tuesday moved to the Friday', () => {
    start()
    expect(told(() => expect(moveRecords([rec('Dentist', TUE)], 3)).toBe('moved'))).toEqual(['Tue 21 Jul · LL (AM) moved to Fri 24 Jul · Saber'])
  })
  it('all three days refused in one press, Bank kept: one line, the whole run', () => {
    start()
    expect(told(() => expect(setBidStates(cells([MON, TUE, WED]), 'refused')).toMatchObject({ decided: 3, skipped: 1 }))).toEqual(['Mon 20 – Wed 22 Jul · LL (AM) refused · Saber'])
    expect(leaves(TUE)).toEqual(['Bank'])
  })
  it('all three moved one day later, over its own days: one line, the whole run', () => {
    start()
    expect(told(() => expect(moveRecords([MON, TUE, WED].map(d => rec('Dentist', d)), 1)).toBe('moved'))).toEqual(['Mon 20 – Wed 22 Jul · LL (AM) moved to Tue 21 – Thu 23 Jul · Saber'])
    expect([leaves(MON), leaves(TUE)]).toEqual([[], ['Bank', 'Dentist']])
  })
})

describe('nothing told of a leave that did not change, and nothing told twice', () => {
  const PM = 'LL*'
  it('an afternoon bid approved, refused and deleted beside the two mornings: a line each, of the afternoon alone', () => {
    world(DENTIST, BANK)
    const press = (state: 'approved' | 'refused') => decideRequests([{ personId: R, to: state, parts: bidsOn().map(r => ({ date: FRI, recId: r.id, state: r.state as 'pending' })) }])
    expect(setCell(R, FRI, PM)).toBe(true)
    expect(told(() => { press('refused') })).toEqual(['Fri 17 Jul · LL (PM) refused · Saber'])
    expect(told(() => { press('approved') })).toEqual(['Fri 17 Jul · LL (PM) approved · Saber'])
    expect(leaves()).toHaveLength(3)
    expect(told(() => expect(changeAbsenceById(R, FRI, String(leaveInputsAt(R, FRI).find(r => r.half === 'pm')!.iid), 'removed')).toBeNull())).toEqual(['Fri 17 Jul · LL (PM) deleted · Saber'])
  })
  it('"Approve all": the bids it approves, nothing of the leaves beside them', () => {
    world(DENTIST, BANK)
    for (const d of [FRI, MON]) expect(setCell(R, d, PM)).toBe(true)
    const line = (d: string) => ({ personId: R, to: 'approved' as const, parts: bidsOn(d).map(r => ({ date: d, recId: r.id, state: 'pending' as const })) })
    expect(told(() => { decideRequests([line(FRI), line(MON)]) })).toEqual(['Fri 17 Jul · LL (PM) approved · Saber', 'Mon 20 Jul · LL (PM) approved · Saber'])
  })
  it('"Approve what I enter" on the afternoon beside them', () => {
    world(DENTIST, BANK)
    expect(told(() => expect(placeApproved(cells([FRI]), PM, { remarks: 'School' }).approved).toBe(1))).toEqual(['Fri 17 Jul · LL (PM) added and approved · Saber'])
  })
  it('an approval that joins the leaves on either side of it: its own day alone', () => {
    world()
    for (const d of [MON, WED]) expect(placeApproved(cells([d]), 'LL').approved).toBe(1)
    const wed = String(leaveInputsAt(R, WED)[0]!.iid)
    expect(setCell(R, TUE, 'LL')).toBe(true)
    expect(told(() => expect(setBidStates(cells([TUE]), 'approved').decided).toBe(1))).toEqual(['Tue 21 Jul · LL approved · Saber'])
    expect([leaveInputsAt(R, WED)[0]!.iid === wed, leaveInputsAt(R, WED)[0]!.iid === leaveInputsAt(R, MON)[0]!.iid]).toEqual([false, true])
  })
  it('OIL given on that day tells nothing, as today; the day cleared with it: one line, the leave', () => {
    world(DENTIST, BANK)
    expect(told(() => expect(grantOilDays(cells([FRI]), 1, { note: 'Duty' })).toBeNull())).toEqual([])
    expect(told(() => { clearCells(cells([FRI])) })).toEqual(['Fri 17 Jul · LL (AM) deleted · Saber'])
  })
  it('Saber refuses one of his own two: he is told nothing, nor is Ranger', () => {
    world(DENTIST, BANK); give(V, DENTIST, BANK)
    let mine: string[] = []
    expect(told(() => { mine = told(() => expect(changeAbsenceById(V, FRI, idOf('Dentist', FRI, V), 'refused')).toBeNull(), V) })).toEqual([])
    expect([mine, leaves(FRI, V)]).toEqual([[], ['Bank']])
  })
  it('one press over two men, both with the pair: each told of his own, Saber who pressed told nothing', () => {
    world(DENTIST, BANK); give('prowler', DENTIST, BANK)
    let hunter: string[] = []
    const REFUSED = ['Fri 17 Jul · LL (AM) refused · Saber']
    expect(told(() => { hunter = told(() => expect(setBidStates([...cells([FRI]), ...cells([FRI], 'prowler')], 'refused').decided).toBe(2), 'prowler') })).toEqual(REFUSED)
    expect(hunter).toEqual(REFUSED)
  })
})

/* asked of the one body itself, with what no door makes today: a record of the same half that is NOT the leave's own */
describe('a leave is known by what the doors said it became, never by its half (decisionTells)', () => {
  const war = (...recs: unknown[]): any => ({ wars: [{ period: { id: 'w1' }, recs: { [R]: { [FRI]: recs } } }] })
  const bid = { id: 'b1', kind: 'request', code: '*LL', state: 'pending' }
  const held = (...on: Array<[string, string]>) => new Map([[R, new Map(on.map(([d, iid]) => [`${d}|*LL|${iid}`, '*LL'] as const))]])
  const says = (type: string, before: any, after: any, lb: any, la: any, became: Record<string, string> = {}, moved: any[] = []) =>
    decisionTells(type, before, after, lb, la, V, moved, (ref, stands) => [became[ref]].filter((r): r is string => !!r && stands(r))).map(t => [t.d, t.from])
  it('a bid that became the leave is approved; one beside another’s new leave is deleted', () => {
    expect(says('lw.decide', war(bid), war(), held(), held([FRI, 'i1']), { 'b:b1': 'i:i1' })).toEqual([['approved', FRI]])
    expect(says('lw.decide', war(bid), war(), held(), held([FRI, 'i1']))).toEqual([['biddel', FRI]])
  })
  it('a leave that became the bid is put back; one beside another’s new bid is deleted', () => {
    expect(says('lw.decide', war(), war(bid), held([FRI, 'i1']), held(), { 'i:i1': 'b:b1' })).toEqual([['putback', FRI]])
    expect(says('lw.decide', war(), war(bid), held([FRI, 'i1']), held())).toEqual([['deleted', FRI]])
  })
  it('a move is told where the leave itself stands on its new day, never where another does', () => {
    const go = [{ personId: R, code: '*LL', iid: 'i1', from: FRI, to: MON }]
    expect(says('lw.move', war(), war(), held([FRI, 'i1'], [MON, 'i2']), held([MON, 'i2'], [MON, 'i3']), { 'i:i1': 'i:i3' }, go)).toEqual([['moved', FRI]])
    expect(says('lw.move', war(), war(), held([FRI, 'i1'], [MON, 'i2']), held([MON, 'i2']), {}, go)).toEqual([['deleted', FRI]])
  })
})

describe('what comes after the refusal', () => {
  const LINE = 'Fri 17 Jul · LL (AM) refused · Saber'
  const refuse = (remark: string) => expect(changeAbsenceById(R, FRI, idOf(remark), 'refused')).toBeNull()
  it('the refused bid deleted, then Bank refused: a line each; the two refusals read alike', () => {
    world(DENTIST, BANK)
    expect(told(() => refuse('Dentist'))).toEqual([LINE])
    expect(told(() => expect(clearRecordById(R, FRI, bidsOn()[0]!.id)).toBe(true))).toEqual(['Fri 17 Jul · LL (AM) bid deleted · Saber'])
    expect(told(() => refuse('Bank'))).toEqual([LINE])
    expect(bell().filter(l => l === LINE)).toHaveLength(2)
  })
  it('Undo takes the line he has not read, and Redo brings it (D1216)', () => {
    world(DENTIST, BANK); on(15, 10)
    const before = bell()
    refuse('Dentist')
    expect(bell()).toEqual([LINE, ...before])
    on(15, 11); expect(globalUndo().ok).toBe(true)
    expect([bell(), leaves()]).toEqual([before, ['Bank', 'Dentist']])
    on(15, 12); expect(globalRedo().ok).toBe(true)
    expect([bell(), leaves()]).toEqual([[LINE, ...before], ['Bank']])
  })
  it('one he has read: "taken back" on the Undo, "refused again" on the Redo (D1216)', () => {
    world(DENTIST, BANK); on(15, 10)
    refuse('Dentist')
    const before = bell().slice(1)
    mem['sqn142_noticeseen:bane'] = JSON.stringify({ upto: 0, ids: noticesFor(R).map(n => n.id) }); noticeSeenLoad()
    on(15, 11); expect(globalUndo().ok).toBe(true)
    expect(bell()).toEqual(['Fri 17 Jul · ~~LL (AM) refused~~ · taken back · Saber', ...before])
    on(15, 12); expect(globalRedo().ok).toBe(true)
    expect(bell()).toContain('Fri 17 Jul · LL (AM) refused again · Saber')
  })
  it('the move of one of the two, undone and redone', () => {
    world(DENTIST, BANK); on(15, 10)
    const before = bell(), LINE2 = 'Fri 17 Jul · LL (AM) moved to Mon 20 Jul · Saber'
    expect(moveRecords([rec('Dentist')], 3)).toBe('moved')
    on(15, 11); expect(globalUndo().ok).toBe(true)
    expect(bell()).toEqual(before)
    on(15, 12); expect(globalRedo().ok).toBe(true)
    expect(bell()).toEqual([LINE2, ...before])
  })
})
