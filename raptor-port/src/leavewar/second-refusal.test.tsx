// @vitest-environment jsdom
/* A SECOND LEAVE OF ONE HALF-DAY IS NOT PUT BACK OVER A REFUSED ONE (his D4510: until the two refused boxes are built, the app
   stops the second one). A refused bid forgets its hours and holds its whole half, and a half keeps one refused bid: so
   refusing "Bank" (10 to 11) after "Dentist" (8 to 9) threw Dentist's bid away with its remark and its file, and said
   nothing. The absence door answers for a whole press, in the press's own order: "Refuse" and "back to pending" alike, from
   every window. New leave over a refused bid still replaces it (D4061, D4069). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { me } from '../state/perms'
import { notify, writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import type { RequestRec, RequestState } from './engine'
import { changeAbsenceById, clearCells, clearRecordById, decideRequests, openDates, placeApproved, putBackOn, recordsAt, setBidStates } from './state/store'
import { leaveInputsAt } from './sync'
import { Matrix } from './ui/Matrix'
import { SelectSheet } from './ui/SelectSheet'
import { decidedWords } from './ui/decidedwords'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed })

const R = 'bane', V = 'stiff', FRI = '2026-07-17', MON = '2026-07-20', TUE = '2026-07-21'
type Leave = readonly [remark: string, start: number, end: number]
const DENTIST: Leave = ['Dentist', 480, 540], BANK: Leave = ['Bank', 600, 660]
const bidsOn = (d = FRI, p = R) => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const bids = (d = FRI, p = R) => bidsOn(d, p).map(r => [r.code, r.state, r.remarks ?? '', (r.docIds ?? []).join()])
const leaves = (d = FRI, p = R) => leaveInputsAt(p, d).map(r => String(r.remarks)).sort()
const idOf = (remark: string, d = FRI, p = R) => String(leaveInputsAt(p, d).find(r => r.remarks === remark)!.iid)
const put = (remark: string, to: RequestState = 'refused', d = FRI, p = R) => changeAbsenceById(p, d, idOf(remark, d, p), to)

let hunter: ReturnType<typeof deriveActor>
/** Saber (admin) signed in, and leaves of one man approved on one day, each with its own remark, file and hours */
function world(...list: Leave[]) {
  signInAs('hunter'); hunter = deriveActor()   /* (asked first: a sign-in empties the Undo list, D148) */
  signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  give(FRI, R, ...list)
}
function give(d: string, p: string, ...list: Leave[]) {
  list.forEach(([remarks], i) => expect(placeApproved([{ personId: p, date: d }], i ? 'LL*' : '*LL', { remarks, docIds: [remarks] }).approved, remarks).toBe(1))
  /* (their hours typed in the order that lets neither pass over the other) */
  const type = ([remarks, s, e]: Leave) => writeInputs(() => { const r = leaveInputsAt(p, d).find(x => x.remarks === remarks) as any; delete r.half; r.s = s; r.e = e })
  const left = list.filter(l => !type(l))
  for (const l of left) expect(type(l), l[0]).toBe(true)
  expect(leaves(d, p)).toEqual(list.map(l => l[0]).sort())
}
const whole = (d: string, code = 'LL', p = R) => expect(placeApproved([{ personId: p, date: d }], code, { remarks: 'Whole' }).approved).toBe(1)
const REFUSED_A = ['*LL', 'refused', 'Dentist', 'Dentist']
const FIRST = 'Delete the refused LL (AM) first. Then this LL can be refused'

describe('two leaves of one morning, one after the other', () => {
  it.each([['refused', FIRST], ['pending', 'Delete the refused LL (AM) first. Then this LL can go back to pending']] as const)('Dentist refused, then Bank %s: Bank stays approved and is told why; Dentist keeps its remark and its file', (to, why) => {
    world(DENTIST, BANK)
    expect(put('Dentist')).toBeNull()
    expect(put('Bank', to)).toBe(why)
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank']])
  })
  it('the refused Dentist deleted first: Bank can then be refused, and "Changes" tells both', () => {
    world(DENTIST, BANK)
    expect(put('Dentist')).toBeNull()
    expect(clearRecordById(R, FRI, bidsOn()[0]!.id)).toBe(true)
    const n = (elogFlush(), ELOG.rows.length)
    expect(put('Bank')).toBeNull()
    expect([bids(), leaves()]).toEqual([[['*LL', 'refused', 'Bank', 'Bank']], []])
    elogFlush()
    expect(ELOG.rows.length).toBeGreaterThan(n)
  })
  it('Dentist waiting instead of refused: today’s words for a waiting bid', () => {
    world(DENTIST, BANK)
    expect(put('Dentist', 'pending')).toBeNull()
    expect(put('Bank')).toMatch(/LL request on .* — decide or clear it before changing the LL$/)
    expect(leaves()).toEqual(['Bank'])
  })
  it('the second runs past noon, 10:00 to 14:00: it would be a morning too, so it is stopped', () => {
    world(DENTIST, ['Trip', 600, 840])
    expect(put('Dentist')).toBeNull()
    expect(put('Trip')).toBe(FIRST)
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Trip']])
  })
  it('a refused afternoon beside leave of 10:00 to 14:00: that one becomes a morning, so both refusals stand', () => {
    world(['Trip', 600, 840], ['School', 960, 1020])
    expect([put('School'), put('Trip')]).toEqual([null, null])
    expect([bids().map(b => b[0] + ' ' + b[2]).sort(), leaves()]).toEqual([['*LL Trip', 'LL* School'], []])
  })
})

it('a refused morning and a refused afternoon, and leave of 08:30 to 15:30 between them, which is a whole day: both are named', () => {
  world(['Early', 420, 480], ['Late', 960, 1020])
  expect(placeApproved([{ personId: R, date: MON }], 'LL', { remarks: 'Trip' }).approved).toBe(1)
  expect(writeInputs(() => { const r = leaveInputsAt(R, MON)[0] as any; r.date = 'Jul 17'; delete r.endDate; r.allday = false; r.s = 510; r.e = 930 })).toBe(true)
  expect([put('Early'), put('Late')]).toEqual([null, null])
  expect(put('Trip')).toBe('Delete the refused LL (AM) and LL (PM) first. Then this LL can be refused')
  expect([bids().length, leaves()]).toEqual([2, ['Trip']])
})

describe('both in one press', () => {
  const cell = [{ personId: R, date: FRI }]
  const DATED = 'Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused'
  const OWN = 'Open your 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused'
  it.each([['Dentist entered first', [DENTIST, BANK]], ['Bank entered first', [BANK, DENTIST]]] as const)('Refuse, %s: the one that starts first is refused, the other kept, counted and told', (_what, list) => {
    world(...list)
    expect(setBidStates(cell, 'refused')).toMatchObject({ decided: 1, skipped: 1, refused: 1, why: [DATED], whyBy: [{ personId: R, why: DATED }] })
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank']])
  })
  it('Saber refuses his own two: "your 17 Jul"', () => {
    world(); const S = me()!; give(FRI, S, DENTIST, BANK)
    expect(setBidStates([{ personId: S, date: FRI }], 'refused')).toMatchObject({ decided: 1, skipped: 1, why: [OWN] })
  })
  it('Dentist, and leave of 10:00 to 14:00 which counts as that morning too: the one that starts first, whichever was entered first', () => {
    world(['Trip', 600, 660], DENTIST)
    expect(writeInputs(() => { (leaveInputsAt(R, FRI).find(r => r.remarks === 'Trip') as any).e = 840 })).toBe(true)
    expect(setBidStates(cell, 'refused')).toMatchObject({ decided: 1, skipped: 1 })
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Trip']])
  })
  it('back to pending: the first waits, the other is kept in today’s words for a waiting bid', () => {
    world(DENTIST, BANK)
    const out = setBidStates(cell, 'pending')
    expect(out).toMatchObject({ decided: 1, skipped: 1, refused: 1 })
    expect(out.why.join()).toMatch(/LL request on .* — decide or clear it/)
    expect([bids(), leaves()]).toEqual([[['*LL', 'pending', 'Dentist', 'Dentist']], ['Bank']])
  })
  it.each([['a morning and an afternoon', [DENTIST, ['Bank', 780, 840]]], ['either side of noon, the first running past it', [['Dentist', 600, 840], ['Bank', 900, 960]]]] as const)('%s: both go, a bid each', (_what, list) => {
    world(...(list as unknown as Leave[]))
    expect(setBidStates(cell, 'refused')).toMatchObject({ decided: 2, skipped: 0 })
    expect([bids().map(b => b.slice(1)).sort(), leaves()]).toEqual([[['refused', 'Bank', 'Bank'], ['refused', 'Dentist', 'Dentist']], []])
  })
  it('three of one morning: the first is refused, the other two are each told why', () => {
    world(DENTIST, BANK)
    expect(writeInputs(() => { const r = leaveInputsAt(R, FRI).find(x => x.remarks === 'Bank') as any; r.s = 560; r.e = 600 })).toBe(true)
    expect(placeApproved(cell, 'LL*', { remarks: 'School' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(R, FRI).find(x => x.remarks === 'School') as any; delete r.half; r.s = 620; r.e = 660 })).toBe(true)
    expect(setBidStates(cell, 'refused')).toMatchObject({ decided: 1, skipped: 2 })
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank', 'School']])
  })
  /* (the middle one starts before the last, so its reason was written before that refusal was known: he deleted the one it named, pressed
     again and was stopped by the other) */
  it('three in one Refuse, the middle one from 08:30 to 15:30: it is told of both refusals the press made, and goes once both are deleted', () => {
    world(['Early', 420, 480], ['Late', 960, 1020]); whole(MON)
    expect(writeInputs(() => { const r = leaveInputsAt(R, MON)[0] as any; r.date = 'Jul 17'; delete r.endDate; r.allday = false; r.s = 510; r.e = 930 })).toBe(true)
    const why = 'Open his 17 Jul and delete the refused LL (AM) and LL (PM). Then the LL 08:30–15:30 can be refused'
    expect(setBidStates(cell, 'refused')).toMatchObject({ decided: 2, skipped: 1, why: [why], whyBy: [{ personId: R, why }] })
    expect(leaves()).toEqual(['Whole'])
    for (const b of bidsOn()) expect(clearRecordById(R, FRI, b.id)).toBe(true)
    expect(put('Whole')).toBeNull()
  })
  it('several days, one of them stopped: named by its day', () => {
    world(DENTIST, BANK); whole(MON)
    expect(put('Dentist')).toBeNull()
    expect(setBidStates([FRI, MON].map(date => ({ personId: R, date })), 'refused')).toMatchObject({ decided: 1, skipped: 1, why: [DATED] })
    expect([leaves(), leaves(MON)]).toEqual([['Bank'], []])
  })
  it('a day picked beside an empty one, the leave stopped: still named by its day', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull()
    expect(setBidStates([FRI, MON].map(date => ({ personId: R, date })), 'refused').why).toEqual([DATED])
  })
  it('the check of a leave’s files before a put-back leaves out one that would be stopped (D4338)', () => {
    world(DENTIST, BANK)
    expect(putBackOn(cell).map(x => x.iid)).toEqual([idOf('Dentist')])
  })
})

/* one Refuse over several days: "Dentist" goes and "Bank" keeps the same morning, so by the half-days of the two together nothing had left
   it, and "Changes" said nothing of the day, nor of its Undo and its Redo (24 Dec 26, D263). A line is of each leave by itself */
describe('one Refuse over several days, one of the two leaves of a day kept: "Changes" tells of that day', () => {
  const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
  const linesOn = (d: string, rv?: string) => { elogFlush(); return ELOG.rows.filter(r => r.rv === rv && rowTouches(r, d)).map(r => r.lbl) }
  const DENTIST_LINE = 'Ranger · LL (08:00–09:00) approval taken back — refused · 17 Jul'
  const press = (...days: string[]) => { wipe(); return setBidStates(days.map(date => ({ personId: R, date })), 'refused') }
  const stretch = (change: object) => expect(writeInputs(() => { Object.assign(leaveInputsAt(R, FRI).find(x => x.remarks === 'Bank') as any, change) })).toBe(true)
  it('Friday to Tuesday, "Bank" on all of it: the Friday’s refusal, and the other days’; its Undo and its Redo on them all', () => {
    world(DENTIST, BANK); stretch({ endDate: 'Jul 21' })
    expect(press(FRI, MON, TUE)).toMatchObject({ decided: 3, skipped: 1 })
    expect([bids(), leaves(), bids(MON), bids(TUE)]).toEqual([[REFUSED_A], ['Bank'], [['*LL', 'refused', 'Bank', 'Bank']], [['*LL', 'refused', 'Bank', 'Bank']]])
    expect(linesOn(FRI)).toEqual([DENTIST_LINE])
    for (const d of [MON, TUE]) expect(linesOn(d)).toEqual(['Ranger · LL (10:00–11:00) approval taken back — refused · 20 Jul–21 Jul'])
    expect(globalUndo().ok).toBe(true); for (const d of [FRI, MON, TUE]) expect(linesOn(d, 'undo'), d).toHaveLength(1)
    expect(globalRedo().ok).toBe(true); for (const d of [FRI, MON, TUE]) expect(linesOn(d, 'redo'), d).toHaveLength(1)
  })
  it('Thursday and Friday, "Bank" from Wednesday to Friday: its Friday goes on as a record of its own, and nobody is told that it went', () => {
    world(DENTIST, BANK); stretch({ date: 'Jul 15', endDate: 'Jul 17' })
    const was = idOf('Bank')
    /* (the Friday's piece has a new id, and was counted as refused with the rest: "3 decided", and the window closed without a word of it) */
    expect(press('2026-07-16', FRI)).toMatchObject({ decided: 2, skipped: 1, refused: 1, why: ['Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused'] })
    expect([leaves(), idOf('Bank') === was]).toEqual([['Bank'], false])
    expect([linesOn('2026-07-15'), linesOn('2026-07-16'), linesOn(FRI)]).toEqual([[], ['Ranger · LL (10:00–11:00) approval taken back — refused · 16 Jul'], [DENTIST_LINE]])
  })
  it('"Bank" in the afternoon: both go from the Friday, each told by itself, as before', () => {
    world(DENTIST, ['Bank', 840, 900]); stretch({ endDate: 'Jul 21' })
    expect(press(FRI, MON, TUE)).toMatchObject({ decided: 4, skipped: 0 })
    expect(linesOn(FRI).sort()).toEqual([DENTIST_LINE, 'Ranger · LL (14:00–15:00) approval taken back — refused · 17 Jul, 20 Jul–21 Jul'])
  })
})

describe('Undo and Redo (D148)', () => {
  /** Hunter, 142's other admin, from his own device while Saber stays signed in */
  const hunterDoes = (f: () => void) => expect(commitAs({ type: 'lw.decide', scope: { module: 'lw' }, apply: f } as any, { actor: hunter, origin: 'remote' })).toMatchObject({ ok: true })
  it('Dentist refused, undone and redone: both approved, then Dentist refused again', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull()
    expect(globalUndo().ok).toBe(true); expect([bids(), leaves()]).toEqual([[], ['Bank', 'Dentist']])
    expect(globalRedo().ok).toBe(true); expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank']])
  })
  it('undone, and Hunter refuses Bank since: the Redo is refused and says who; Bank’s bid is whole', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull(); expect(globalUndo().ok).toBe(true)
    hunterDoes(() => { expect(put('Bank')).toBeNull() })
    const r = globalRedo() as any
    expect([r.ok, r.reason]).toEqual([false, expect.stringMatching(/^Hunter changed this after your action/)])
    expect([bids(), leaves()]).toEqual([[['*LL', 'refused', 'Bank', 'Bank']], ['Dentist']])
  })
  it('the refused Dentist deleted, and Hunter refuses Bank since: the Undo is refused the same way', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull(); expect(clearRecordById(R, FRI, bidsOn()[0]!.id)).toBe(true)
    hunterDoes(() => { expect(put('Bank')).toBeNull() })
    const r = globalUndo() as any
    expect([r.ok, r.reason]).toEqual([false, expect.stringMatching(/^Hunter changed this after your action/)])
    expect([bids(), leaves()]).toEqual([[['*LL', 'refused', 'Bank', 'Bank']], []])
  })
})

/* a leave of two days that stands beside a refused bid. The Inputs page would replace the refused bid (D4069), so the pair is
   made as it is met: the leave first with its own hours, refused leave of the same half after it */
const twoDays = () => {
  world(DENTIST, BANK); expect(put('Dentist')).toBeNull()
  expect(writeInputs(() => { const r = leaveInputsAt(R, FRI).find(x => x.remarks === 'Bank') as any; r.endDate = 'Jul 21' })).toBe(true)
  return { personId: R, parts: [FRI, MON, TUE].filter(d => leaves(d).includes('Bank')).map(date => ({ date, iid: idOf('Bank', date), code: '*LL', state: 'approved' as const })) }
}
describe('a leave of several days is one line: one day stopped stops it all', () => {
  it('nothing decided, and the day named', () => {
    const line = twoDays()
    expect(line.parts.length).toBeGreaterThan(1)
    expect(decideRequests([{ ...line, to: 'refused' }])).toEqual([{ kind: 'refused', why: 'Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused' }])
    expect([bids(), bids(MON), leaves(), leaves(MON)]).toEqual([[REFUSED_A], [], ['Bank'], ['Bank']])
  })
  it('the last of its days stopped, not the first: nothing decided, and that day named', () => {
    world(BANK)
    expect(writeInputs(() => { (leaveInputsAt(R, FRI)[0] as any).endDate = 'Jul 20' })).toBe(true)
    expect(placeApproved([{ personId: R, date: TUE }], '*LL', { remarks: 'Dentist' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(R, TUE)[0] as any; delete r.half; delete r.endDate; r.s = 480; r.e = 540; r.date = 'Jul 20' })).toBe(true)
    expect(put('Dentist', 'refused', MON)).toBeNull()
    const parts = [FRI, MON].map(date => ({ date, iid: idOf('Bank', date), code: '*LL', state: 'approved' as const }))
    expect(decideRequests([{ personId: R, parts, to: 'refused' }])).toEqual([{ kind: 'refused', why: 'Open his 20 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused' }])
    expect([bids(), leaves(), leaves(MON)]).toEqual([[], ['Bank'], ['Bank']])
  })
  it('two lines in one press: the first goes, the second is stopped by it', () => {
    world(DENTIST, BANK)
    const line = (remark: string) => ({ personId: R, parts: [{ date: FRI, iid: idOf(remark), code: '*LL', state: 'approved' as const }], to: 'refused' as const })
    const out = decideRequests([line('Dentist'), line('Bank')])
    expect(out.map(o => o.kind)).toEqual(['done', 'refused'])
    expect((out[1] as any).why).toBe('Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused')
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank']])
  })
})

describe('the words in the windows', () => {
  const el = (id: string) => screen.getByTestId(id)
  const sheet = (men: string[], days = [FRI]) => render(<SelectSheet sel={{ people: men, from: days[0]!, to: days[days.length - 1]!, cells: men.flatMap(personId => days.map(date => ({ personId, date }))) } as any}
    people={id => (id === R ? 'Ranger' : 'Saber')} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
  const REASON = 'Open his 17 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused.'
  it('the day’s list: Refuse, and the lit Approved pressed again', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull()
    act(() => { notify() })
    render(<Matrix />)
    fireEvent.click(el(`cell-${R}-${FRI}`))
    fireEvent.click(el(`dl-refuse-${idOf('Bank')}`))
    expect(el('daylist-msg').textContent).toBe(`${FIRST}.`)
    fireEvent.click(el(`dl-approve-${idOf('Bank')}`))
    expect(el('daylist-msg').textContent).toBe('Delete the refused LL (AM) first. Then this LL can go back to pending.')
    expect(leaves()).toEqual(['Bank'])
  })
  it('the drag window, one man', () => {
    world(DENTIST, BANK); sheet([R])
    fireEvent.click(el('sel-refuse'))
    expect(el('sel-note').textContent).toBe(`1 decided. 1 not changed: ${REASON}`)
  })
  it('the drag window over Thursday and Friday, "Bank" from Wednesday to Friday: it says that "Bank" stayed on the Friday', () => {
    world(DENTIST, BANK)
    expect(writeInputs(() => { const r = leaveInputsAt(R, FRI).find(x => x.remarks === 'Bank') as any; r.date = 'Jul 15'; r.endDate = 'Jul 17' })).toBe(true)
    sheet([R], ['2026-07-16', FRI])
    fireEvent.click(el('sel-refuse'))
    expect(el('sel-note').textContent).toBe(`2 decided. 1 not changed: ${REASON}`)
  })
  it('the drag window, two men: each named before his reason', () => {
    world(DENTIST, BANK); give(FRI, V, DENTIST, BANK); sheet([R, V])
    fireEvent.click(el('sel-refuse'))
    expect(el('sel-note').textContent).toBe(`2 decided. 2 not changed: Ranger: ${REASON} Saber: ${REASON.replace('his', 'your')}`)
  })
  it('Refuse stopped on every leave of the press: nothing written, the remark typed for it neither', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull(); sheet([R])
    fireEvent.change(el('sel-remarks'), { target: { value: 'No cover' } })
    fireEvent.click(el('sel-refuse'))
    expect(el('sel-note').textContent).toBe(`1 not changed: ${REASON}`)
    expect([bids(), leaves()]).toEqual([[REFUSED_A], ['Bank']])
  })
  /* the line must never send him to the Delete in front of him: that one takes every leave of the picked days */
  it('the drag window’s own Delete takes the approved leave too, which is why its line opens the day', () => {
    world(DENTIST, BANK); expect(put('Dentist')).toBeNull()
    clearCells([{ personId: R, date: FRI }])
    expect([bids(), leaves()]).toEqual([[], []])
  })
  it('a reason that brings its own full stop is not given a second one', () => {
    const stopped = { decided: 0, skipped: 1, already: 0, refused: 1, part: false, why: ['This change could not be saved.'], whyBy: [{ personId: R, why: 'This change could not be saved.' }] }
    expect(decidedWords(stopped as any, 'refused', null, w => w.join('. '))).toBe('1 not changed: This change could not be saved.')
  })
})
