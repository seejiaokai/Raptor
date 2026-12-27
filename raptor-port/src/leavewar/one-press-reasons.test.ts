// @vitest-environment jsdom
/* ONE REFUSE, OR ONE "BACK TO PENDING", OVER SEVERAL DAYS OR SEVERAL LEAVES OF A DAY (D4510, D4410): what "Changes" says on each day, what is
   counted, what stands after its Undo and its Redo, and the reason each leave that stays is given. A longer leave is cut into pieces that go
   on under new ids, and are the same leave to whoever reads. Ranger is 142's; Saber, the master admin, presses. Every press is one the app has. */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import type { RequestRec } from './engine'
import { changeAbsenceById, clearRecordById, decideRequests, openDates, placeApproved, recordsAt, setBidStates } from './state/store'
import { leaveInputsAt } from './sync'

useMsqWorld()

const R = 'bane'
const D = (n: number) => `2026-07-${n}`
const WED = D(15), THU = D(16), FRI = D(17), SAT = D(18), SUN = D(19), MON = D(20), TUE = D(21)
type Leave = readonly [remark: string, start: number, end: number]
const DENTIST: Leave = ['Dentist', 480, 540], BANK: Leave = ['Bank', 600, 660]
const bidsOn = (d = FRI, p = R) => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const bids = (d = FRI, p = R) => bidsOn(d, p).map(r => [r.code, r.state, r.remarks ?? '', (r.docIds ?? []).join()])
const leaves = (d = FRI, p = R) => leaveInputsAt(p, d).map(r => String(r.remarks)).sort()
/* each leave of a day with its hours: nothing of it may be lost on the way there and back */
const held = (d: string, p = R) => leaveInputsAt(p, d).map((r: any) => `${r.remarks} ${r.s}-${r.e}`).sort()
const idOf = (remark: string, d = FRI, p = R) => String(leaveInputsAt(p, d).find(r => r.remarks === remark)!.iid)
function give(d: string, p: string, ...list: Leave[]) {
  list.forEach(([remarks], i) => expect(placeApproved([{ personId: p, date: d }], i ? 'LL*' : '*LL', { remarks, docIds: [remarks] }).approved, remarks).toBe(1))
  const type = ([remarks, s, e]: Leave) => writeInputs(() => { const r = leaveInputsAt(p, d).find(x => x.remarks === remarks) as any; delete r.half; r.s = s; r.e = e })
  const left = list.filter(l => !type(l))
  for (const l of left) expect(type(l), l[0]).toBe(true)
  expect(leaves(d, p)).toEqual(list.map(l => l[0]).sort())
}
function world(...list: Leave[]) {
  signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  give(FRI, R, ...list)
}
const stretch = (change: object) => expect(writeInputs(() => { Object.assign(leaveInputsAt(R, FRI).find(x => x.remarks === 'Bank') as any, change) })).toBe(true)
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const linesOn = (d: string, rv?: string) => { elogFlush(); return ELOG.rows.filter(r => r.rv === rv && rowTouches(r, d)).map(r => r.lbl) }
const press = (to: 'refused' | 'pending', ...days: string[]) => { wipe(); return setBidStates(days.map(date => ({ personId: R, date })), to) }
const WEEK = [WED, THU, FRI, SAT, SUN, MON, TUE]
const DENTIST_LINE = 'Ranger · LL (08:00–09:00) approval taken back — refused · 17 Jul'
const BANK_LINE = 'Ranger · LL (10:00–11:00) approval taken back — refused · 16 Jul, 20 Jul'
const BANK_BID = ['*LL', 'refused', 'Bank', 'Bank'], DENTIST_BID = ['*LL', 'refused', 'Dentist', 'Dentist']

describe('"Bank" from Wed 15 to Tue 21 Jul, "Dentist" on Fri 17: one Refuse over Thu 16, Fri 17 and Mon 20', () => {
  const before = () => WEEK.map(d => held(d))
  const AFTER = [['Bank 600-660'], [], ['Bank 600-660'], ['Bank 600-660'], ['Bank 600-660'], [], ['Bank 600-660']]
  const set = () => { world(DENTIST, BANK); stretch({ date: 'Jul 15', endDate: 'Jul 21' }) }
  it('the premise: one leave, seven days', () => {
    set()
    expect(before()).toEqual([['Bank 600-660'], ['Bank 600-660'], ['Bank 600-660', 'Dentist 480-540'], ['Bank 600-660'], ['Bank 600-660'], ['Bank 600-660'], ['Bank 600-660']])
    expect(new Set(WEEK.map(d => idOf('Bank', d))).size).toBe(1)
  })
  it('three decided and one kept, the kept one named by its day', () => {
    set()
    const out = press('refused', THU, FRI, MON)
    expect(out).toMatchObject({ decided: 3, skipped: 1, why: ['Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused'] })
    expect(WEEK.map(d => held(d))).toEqual(AFTER)
    expect([bids(THU), bids(FRI), bids(MON), bids(WED), bids(TUE)]).toEqual([[BANK_BID], [DENTIST_BID], [BANK_BID], [], []])
  })
  it('"Changes" tells each refusal on its own day, and nothing on the days the pieces went on', () => {
    set(); press('refused', THU, FRI, MON)
    expect(WEEK.map(d => linesOn(d))).toEqual([[], [BANK_LINE], [DENTIST_LINE], [], [], [BANK_LINE], []])
  })
  it('its Undo brings every leave back with its hours, told on the three days alone; its Redo refuses the same three again', () => {
    set(); const was = before()
    press('refused', THU, FRI, MON); wipe()
    expect(globalUndo()).toMatchObject({ ok: true })
    expect(WEEK.map(d => held(d)), 'after Undo').toEqual(was)
    expect(WEEK.map(d => bids(d)), 'no bid left').toEqual(WEEK.map(() => []))
    expect(WEEK.map(d => linesOn(d, 'undo').length), 'the Undo’s line').toEqual([0, 1, 1, 0, 0, 1, 0])
    expect(globalRedo()).toMatchObject({ ok: true })
    expect(WEEK.map(d => held(d)), 'after Redo').toEqual(AFTER)
    expect([bids(THU), bids(FRI), bids(MON)], 'each bid with its remark and its file again').toEqual([[BANK_BID], [DENTIST_BID], [BANK_BID]])
    expect(WEEK.map(d => linesOn(d, 'redo').length), 'the Redo’s line').toEqual([0, 1, 1, 0, 0, 1, 0])
    expect(globalUndo()).toMatchObject({ ok: true })
    expect(WEEK.map(d => held(d)), 'after Undo again').toEqual(was)
  })
  it('the same days sent back to pending: each leave told on its own day', () => {
    set()
    const out = press('pending', THU, FRI, MON)
    expect(out).toMatchObject({ decided: 3, skipped: 1 })
    expect(WEEK.map(d => held(d))).toEqual(AFTER)
    const told = WEEK.map(d => linesOn(d))
    expect(told.map(l => l.length)).toEqual([0, 1, 1, 0, 0, 1, 0])
    expect(told[2]![0]).toContain('(08:00–09:00) approval taken back')
    expect(told[1]![0]).toContain('(10:00–11:00) approval taken back')
    expect(told[1]![0]).toContain('16 Jul, 20 Jul')
  })
})

/* a Refuse gives its reasons once the whole press is known, for a leave that starts later may be refused beside this one. A press back to
   pending makes waiting bids, and a waiting bid is asked before a refused one: "Whole" was then told of "Late", which the same press had made,
   and not of the refused "Early" that stood in its way (a blind read, 25 Dec 26) */
describe('a refused "Early" (AM), "Whole" from 08:30 to 15:30 and "Late" from 16:00 to 17:00, the two sent back to pending in one press', () => {
  const cell = [{ personId: R, date: FRI }]
  const EARLY_BID = ['*LL', 'refused', 'Early', 'Early']
  const set = () => {
    world(['Early', 420, 480], ['Late', 960, 1020])
    expect(placeApproved([{ personId: R, date: MON }], 'LL', { remarks: 'Whole' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(R, MON)[0] as any; r.date = 'Jul 17'; delete r.endDate; r.allday = false; r.s = 510; r.e = 930 })).toBe(true)
    expect(changeAbsenceById(R, FRI, idOf('Early'), 'refused')).toBeNull()
    expect([bids(), leaves()]).toEqual([[EARLY_BID], ['Late', 'Whole']])
  }
  it('"Whole" alone: stopped by the refused "Early", and told so', () => {
    set()
    expect(String(changeAbsenceById(R, FRI, idOf('Whole'), 'pending'))).toMatch(/[Dd]elete the refused LL \(AM\)/)
    expect([bids(), leaves()]).toEqual([[EARLY_BID], ['Late', 'Whole']])
  })
  it('both in one press: "Late" goes, "Whole" stays, and its reason still names the refused bid in its way', () => {
    set()
    const out = setBidStates(cell, 'pending')
    expect(out).toMatchObject({ decided: 1, skipped: 1 })
    expect(leaves()).toEqual(['Whole'])
    expect(bids()).toContainEqual(EARLY_BID)
    expect(out.why.join(' | ')).toMatch(/delete the refused LL \(AM\)/)
  })
})

/* …and the same the other way about: "Early", which starts first, goes first, and "Whole" was told of the bid it had just become, not of the
   refused "Late" that stood in its way before the press (a second blind read, 25 Dec 26) */
describe('"Early" from 07:00 to 08:00, "Whole" from 08:30 to 15:30 and a refused "Late" (PM), the two sent back in one press', () => {
  const LATE_BID = ['LL*', 'refused', 'Late', 'Late'], NAMED = 'Open his 17 Jul and delete the refused LL (PM). Then the LL 08:30–15:30 can go back to pending'
  const set = (whole: object = {}) => {
    world(['Early', 420, 480], ['Late', 960, 1020])
    expect(placeApproved([{ personId: R, date: D(29) }], 'LL', { remarks: 'Whole' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(R, D(29))[0] as any; r.date = 'Jul 17'; delete r.endDate; r.allday = false; r.s = 510; r.e = 930; Object.assign(r, whole) })).toBe(true)
    expect(changeAbsenceById(R, FRI, idOf('Late'), 'refused')).toBeNull()
    expect([bids(), leaves()]).toEqual([[LATE_BID], ['Early', 'Whole']])
  }
  it('"Whole" alone: told of the refused "Late"', () => {
    set()
    expect(changeAbsenceById(R, FRI, idOf('Whole'), 'pending')).toBe('Delete the refused LL (PM) first. Then this LL can go back to pending')
  })
  it('both by the drag window: "Early" goes, "Whole" stays and is told of the refused "Late"', () => {
    set()
    expect(setBidStates([{ personId: R, date: FRI }], 'pending')).toMatchObject({ decided: 1, skipped: 1, why: [NAMED] })
    expect(leaves()).toEqual(['Whole'])
    expect(bids()).toContainEqual(LATE_BID)
  })
  it('both by one press of two lines, each a whole leave', () => {
    set()
    const line = (n: string) => ({ personId: R, to: 'pending' as const, parts: [{ date: FRI, iid: idOf(n), state: 'approved' as const }] })
    expect(decideRequests([line('Early'), line('Whole')])).toMatchObject([{ kind: 'done' }, { kind: 'refused', why: NAMED }])
    expect(leaves()).toEqual(['Whole'])
  })
  it('over two days, "Whole" on both: it goes back on the Monday, and stays on the Friday with that reason', () => {
    set({ endDate: 'Jul 20' })
    expect(setBidStates([FRI, MON].map(date => ({ personId: R, date })), 'pending')).toMatchObject({ decided: 2, skipped: 1, why: [NAMED] })
    expect([leaves(), leaves(MON)]).toEqual([['Whole'], []])
  })
  it('refused, both in one press: every refused bid in its way is named, the press’s own too, for all of them have to go', () => {
    set()
    expect(setBidStates([{ personId: R, date: FRI }], 'refused')).toMatchObject({ decided: 1, skipped: 1, why: ['Open his 17 Jul and delete the refused LL (AM) and LL (PM). Then the LL 08:30–15:30 can be refused'] })
  })
  it('nothing but the press’s own bid in its way: that bid is named, in the words of today', () => {
    set()
    expect(clearRecordById(R, FRI, bidsOn()[0]!.id)).toBe(true)
    const out = setBidStates([{ personId: R, date: FRI }], 'pending')
    expect(out).toMatchObject({ decided: 1, skipped: 1 })
    expect(out.why.join(' | ')).toMatch(/LL request on .* — decide or clear it/)
  })
})

/* (leave from 11:00 to 14:00 goes back as an afternoon's bid: nothing of the refused morning beside it may go with it, D4510) */
describe('a refused "Dentist" (AM) and "Whole" from 11:00 to 14:00, sent back to pending or refused', () => {
  const set = () => {
    world(DENTIST)
    expect(placeApproved([{ personId: R, date: MON }], 'LL', { remarks: 'Whole' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(R, MON)[0] as any; r.date = 'Jul 17'; delete r.endDate; r.allday = false; r.s = 660; r.e = 840 })).toBe(true)
    expect(changeAbsenceById(R, FRI, idOf('Dentist'), 'refused')).toBeNull()
    expect([bids(), leaves()]).toEqual([[DENTIST_BID], ['Whole']])
  }
  it.each(['pending', 'refused'] as const)('%s: whether it goes or stays, the refused "Dentist" keeps its remark and its file, and Undo puts all back', to => {
    set()
    const why = changeAbsenceById(R, FRI, idOf('Whole'), to)
    expect(bids(), `the answer was ${JSON.stringify(why)}`).toContainEqual(DENTIST_BID)
    if (why == null) {
      expect(leaves()).toEqual([])
      expect(globalUndo()).toMatchObject({ ok: true })
      expect([bids(), held(FRI)]).toEqual([[DENTIST_BID], ['Whole 660-840']])
    } else expect(leaves()).toEqual(['Whole'])
  })
})
