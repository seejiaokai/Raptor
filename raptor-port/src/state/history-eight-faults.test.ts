// @vitest-environment jsdom
/* THE EIGHT FAULTS OF THE CHANGE HISTORY FOUND ON 23 DEC 26 (H1 to H8), each by the press that showed it, with the cases beside
   it from the same cause. Every one came of a line whose subject was worked out again further on, from a day or from the input as
   it is now. The standing check (testing/history-rule.ts) looks at every press here too, and catches each fault by itself: the
   by-lot tests hit H1, H6 and H8 only by luck, so these presses stay.
   Ranger is 142's member and 149's from Thu 16 Jul; Hunter, 142's admin, has Plan of 149; Osprey is 149's member. */
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, on, signInAs, third, withThird } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, elogLoad, rowTouches, weekDates } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { lineInputOn } from '../engine/lineinput'
import { stashDrop } from '../engine/weekstash'
import { changeAbsenceById, movableRecords, moveRecords, openDates, placeApproved, setBidStates, setCell } from '../leavewar/state/store'
import { leaveInputsAt, postOut } from '../leavewar/sync'
import { personLeave } from '../leavewar/ui/personleave'
import { pressWithWords } from '../leavewar/ui/wordskeeper'
import { jumpOf } from '../ui/changesjump'
import { entriesOf, linesFor } from '../ui/changesmodel'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', OSPREY = 'osp9'
const D = (n: number) => `2026-07-${n}`
const at = (n: number) => [{ personId: RANGER, date: D(n) }]
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const num = (u: string) => (u === third.u150 ? '150' : u.slice(1))
/* every line kept, whichever squadron's */
const all = (): any[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl) }
/* …as [squadron, words, old, new, its days of 13 to 24 Jul] */
const kept = (u?: string) => all().map(r => [num(r.u), r.lbl, r.from, r.to, Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
  .filter(r => !u || r[0] === u).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
/* what 149's own member reads of a day: each line's words, the item it is headed by, and whether a tap leads anywhere */
const read149 = (n: number) => {
  elogFlush(); signInAs('osprey'); enterSquadron('u149'); elogLoad()
  return linesFor([D(n)]).map(l => [l.rows[0]!.lbl, entriesOf(l, [D(n)])[0]!.title, !!jumpOf(l, weekDates('13/07/2026'), D(n))])
}
const own = () => INPUTS.find(x => x.iid === 'own') as any
const file = (x: object) => expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: [{ p: RANGER }], ...x } as any) })).toBe(true)
const save = (change: object, men: string[]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
/* the master files it over 15 to 17 Jul, then Ranger's move is saved */
const across = (men: string[], more: object = {}) => {
  signInAs('saber'); file({ type: 'LL', people: men.map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', remarks: 'Trip', ...more })
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); wipe()
}
afterEach(() => { stashDrop('20/07/2026') })

describe('H1: Hunter works on Osprey, who is 150’s from the 16th, with 149’s Leave War open', () => {
  const given = () => {
    signInAs('kestrel'); openDates(D(15), D(30))
    signInAs('osprey'); expect(setCell(OSPREY, D(22), 'LL', { remarks: 'Trip' })).toBe(true)
    signInAs('saber'); expect(moveMan(OSPREY, third.u150)).toMatchObject({ ok: true })
    signInAs('hunter'); enterSquadron('u149'); wipe()
  }
  it('a posting out: told in 149, never in Hunter’s own 142', () => {
    given(); expect(postOut(OSPREY, D(21), 'overseas')).toBe(true)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · posting out 21 Jul · Overseas Sqn', '', '', [21]]])
  })
  it('a bid deleted: the same', () => {
    given(); expect(setCell(OSPREY, D(22), '')).toBe(true)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · LL 22 Jul: deleted', '', '', [22]]])
  })
})

describe('H2: cut back to the 15th and changed in the same save: 149 reads the leave as it had it (D4432)', () => {
  it.each<[string, object]>([['its kind', { type: 'OL' }], ['made a medical', { type: 'ATT C' }], ['given set hours', { allday: false, sTime: '10:00', eTime: '12:00' }]])('%s, and its Undo', (_what, change) => {
    across([RANGER]); save({ ...change, end: D(15) }, [RANGER])
    expect(kept('149')).toEqual([['149', 'Ranger · LL · dates', '15 Jul–17 Jul', '15 Jul', [16, 17]]])
    expect(all().find(r => r.u === 'u149').itype).toBe('LL')
    wipe(); enterSquadron('u142'); expect(globalUndo().ok).toBe(true)
    expect(kept('149')).toEqual([['149', 'Undo — Ranger’s LL', '', '', [16, 17]]])
  })
  it('its title', () => {
    across([RANGER], { type: 'Event', title: 'Sports day' }); save({ title: 'Secret', end: D(15) }, [RANGER])
    expect(kept('149')).toHaveLength(1)
    expect(JSON.stringify([kept('149'), all().find(r => r.u === 'u149').iname, read149(17)])).not.toMatch(/Secret/)
  })
  it('handed to Hunter with a new title in one save: the same', () => {
    across([RANGER], { type: 'Event', title: 'Sync' }); save({ title: 'Secret' }, [HUNTER])
    expect(kept('149').map(r => r[1])).toEqual(['Sync 15 Jul–17 Jul · whose'])
    expect(JSON.stringify([all().filter(r => r.u === 'u149'), read149(17)])).not.toMatch(/Secret/)
  })
})

describe('H2, by the man himself: Ranger moves his own input from 142’s last day to a day of 149’s and changes it in the same save (D4432)', () => {
  it.each<[string, object, object]>([
    ['leave made a medical', { type: 'LL' }, { type: 'ATT C' }], ['leave made a meeting', { type: 'LL' }, { type: 'Meeting' }], ['a meeting re-titled', { type: 'Meeting', title: 'Sync' }, { title: 'Secret' }],
    ['a meeting re-worded', { type: 'Meeting', title: 'Sync' }, { remarks: 'Private' }],
  ])('%s: 142 hears that it left its days, and no more', (_what, was, change) => {
    across([RANGER], { ...was, endDate: undefined }); signInAs('ranger'); wipe()
    save({ ...change, start: D(17), end: D(17) }, [RANGER])
    expect(kept('142').map(r => String(r[1]).split(' · ').slice(1))).toEqual([[(was as any).title ?? 'LL', 'dates']])
  })
})
/* (142's line from before his move was saved. Until his D4512 a member's own meeting was told in 142 after it too, which is how it was met) */
it('a line of 142’s about Ranger’s own meeting, his move saved since: no day of that meeting is 142’s, so the line is read there and opens nothing, from the day or from the week', () => {
  signInAs('saber'); file({ type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip' }); signInAs('ranger'); wipe()
  save({ remarks: 'Private' }, [RANGER]); signInAs('saber'); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); elogFlush(); elogLoad()
  const l = linesFor([D(17)]).find(x => / · remarks$/.test(x.rows[0]!.lbl))!
  expect([l.rows[0]!.u, !!lineInputOn(l.rows[0]!, D(17)), !!jumpOf(l, weekDates('13/07/2026'), D(17)), !!jumpOf(l, weekDates('13/07/2026'), null)]).toEqual(['u142', false, false, false])
})

describe('H3: a meeting Ranger has left, and 149 with him: 149’s old lines keep their own words and open nothing (D2243, D4432)', () => {
  it('re-titled since', () => {
    signInAs('saber'); file({ type: 'Meeting', title: 'Sync', people: [RANGER, HUNTER].map(p => ({ p })), date: 'Jul 17', remarks: 'Trip' })
    expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); wipe()
    save({ remarks: 'Private' }, [RANGER, HUNTER]); save({}, [HUNTER]); save({ title: 'Board of inquiry' }, [HUNTER, 'stiff'])
    const read = read149(17)
    expect(read.map(r => r[2])).toEqual([false, false])
    expect(JSON.stringify(read)).not.toMatch(/Board of inquiry/)
  })
  it('Ranger taken out in the save that re-titles it: the heading in 149 keeps the old title', () => {
    across([RANGER, HUNTER], { type: 'Event', title: 'Sync' }); save({ title: 'Secret' }, [HUNTER])
    expect(read149(17)).toEqual([['Ranger · Sync 15 Jul–17 Jul · taken out', expect.not.stringMatching(/Secret/), false]])
  })
})

describe('H4: leave of set hours refused with a new remark: the remark’s line gives its hours, never a half (D4434)', () => {
  const refuse = (t: string) => expect(pressWithWords({
    type: 'lw.decide', cells: at(20), words: { t, till: undefined, docs: [] }, order: 'words first', putsBack: true, act: () => setBidStates(at(20), 'refused'), did: o => o.decided > 0,
  }).went).toBe(true)
  it('one', () => {
    signInAs('saber'); expect(placeApproved(at(20), '*LL', { remarks: 'Bank' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leaveInputsAt(RANGER, D(20))[0] as any; delete r.half; r.s = 600; r.e = 660 })).toBe(true)
    wipe(); refuse('Private')
    expect(kept().map(r => r[1])).toEqual(['Ranger · LL (10:00–11:00) 20 Jul · remarks', 'Ranger · LL (10:00–11:00) approval taken back — refused · 20 Jul'])
  })
  it('two of one morning: told apart', () => {
    signInAs('saber'); placeApproved(at(20), '*LL', { remarks: 'Dentist' }); placeApproved(at(20), 'LL*', { remarks: 'Bank' })
    expect(writeInputs(() => { for (const r of leaveInputsAt(RANGER, D(20)) as any[]) { const am = r.half === 'am'; delete r.half; r.s = am ? 480 : 600; r.e = am ? 540 : 660 } })).toBe(true)
    wipe(); refuse('Private')
    expect(kept().filter(r => / · remarks$/.test(String(r[1]))).map(r => r.slice(1, 4))).toEqual([
      ['Ranger · LL (08:00–09:00) 20 Jul · remarks', 'Dentist', 'Private'], ['Ranger · LL (10:00–11:00) 20 Jul · remarks', 'Bank', 'Private']])
  })
})

/* (24 Dec 26: the meeting of 14:00 was told, and its row kept, with the hours its leave had) */
it.each<[string, object, object, string]>([
  ['leave of set hours made a meeting of 14:00', { s: 600, e: 660 }, { half: '', sTime: '14:00', eTime: '15:00' }, 'Ranger · Meeting 20 Jul · remarks'],
  ['a morning’s leave made a meeting of 14:00', { half: 'am', s: 0, e: 720 }, { half: '', sTime: '14:00', eTime: '15:00' }, 'Ranger · Meeting 20 Jul · remarks'],
])('%s with a new remark in one save: the remark’s line gives it no part of the day it never had (D4419, D4434)', (_what, was, now, lbl) => {
  signInAs('saber'); file({ type: 'LL', date: 'Jul 20', allday: false, remarks: 'Trip', ...was }); wipe()
  save({ type: 'Meeting', remarks: 'Agenda', ...now }, [RANGER])
  const l = all().find(r => / · remarks$/.test(r.lbl))
  expect([l.lbl, l.itype, l.part]).toEqual([lbl, 'Meeting', undefined])
})
it('a meeting made a morning’s leave with a new remark in one save: the remark’s line says (AM) (D4419)', () => {
  signInAs('saber'); file({ type: 'Meeting', date: 'Jul 20', remarks: 'Trip' }); wipe()
  save({ type: 'LL', allday: false, half: 'am', sTime: '00:00', eTime: '12:00', remarks: 'Rest' }, [RANGER])
  const l = all().find(r => / · remarks$/.test(r.lbl))
  expect([l.lbl, l.itype, l.part]).toEqual(['Ranger · LL (AM) 20 Jul · remarks', 'LL', 'am'])
})

describe('H5: a morning and an afternoon in one press: each line leads to its own leave', () => {
  const halves = (n: number) => { elogFlush(); return ELOG.rows.map(r => [r.lbl, (lineInputOn(r, D(n)) as any)?.half]) }
  it('approved', () => {
    signInAs('saber'); setCell(RANGER, D(20), '*LL', { remarks: 'Trip' }); setCell(RANGER, D(20), 'LL*', { remarks: 'Dentist' }); wipe()
    expect(setBidStates(at(20), 'approved').decided).toBe(2)
    expect(halves(20)).toEqual([['Ranger · LL (AM) approved on the Leave War · 20 Jul', 'am'], ['Ranger · LL (PM) approved on the Leave War · 20 Jul', 'pm']])
  })
  it('moved', () => {
    signInAs('saber'); placeApproved(at(20), '*LL', { remarks: 'Trip' }); placeApproved(at(20), 'LL*', { remarks: 'Dentist' }); wipe()
    expect(moveRecords(movableRecords(at(20)), 1)).toBe('moved')
    expect(halves(21)).toEqual([['Ranger · LL (AM) moved on the Leave War · 20 Jul → 21 Jul', 'am'], ['Ranger · LL (PM) moved on the Leave War · 20 Jul → 21 Jul', 'pm']])
  })
  it('refused: each names the leave it was', () => {
    signInAs('saber'); placeApproved(at(20), '*LL', { remarks: 'one' }); placeApproved(at(20), 'LL*', { remarks: 'two' })
    const was = Object.fromEntries(leaveInputsAt(RANGER, D(20)).map(x => [(x as any).half, String(x.iid)])); wipe()
    expect(setBidStates(at(20), 'refused').decided).toBe(2)
    expect(all().map(r => [r.lbl, r.iid]).sort()).toEqual([
      ['Ranger · LL (AM) approval taken back — refused · 20 Jul', was.am], ['Ranger · LL (PM) approval taken back — refused · 20 Jul', was.pm]])
  })
})

it('H6: Ranger re-words his own part of a leave of two across his move: 142, whose Hunter goes on with it, told on all its days (D4514), 149 on its own (D4512)', () => {
  across([RANGER, HUNTER]); signInAs('ranger'); wipe()
  expect(setLeaveRemarks(own(), 'Private', RANGER)).toBe(true)
  expect(kept().filter(r => / · taken out$/.test(String(r[1]))).map(r => [r[0], r[4]])).toEqual([['142', [15, 16, 17]], ['149', [16, 17]]])
})

describe('H7: a change to one half of a day, in his own window', () => {
  const two = () => { signInAs('saber'); placeApproved(at(20), '*LL', { remarks: 'Trip' }); placeApproved(at(20), 'LL*', { remarks: 'Trip' }); wipe(); return String(leaveInputsAt(RANGER, D(20)).find(r => (r as any).half === 'pm')!.iid) }
  it('the afternoon deleted: half a day struck out, not a whole one', () => {
    const pm = two(); expect(changeAbsenceById(RANGER, D(20), pm, 'removed')).toBeNull()
    signInAs('ranger')
    expect(personLeave(RANGER, 1).filter(l => l.state === 'deleted').map(l => [l.code, l.half, l.days])).toEqual([['LL', 'PM', 0.5]])
  })
  it('the afternoon put back to a bid: the morning, untouched, is not marked', () => {
    const pm = two(); on(15, 10); const since = Date.now() - 1; expect(changeAbsenceById(RANGER, D(20), pm, 'pending')).toBeNull()
    signInAs('ranger')
    expect(personLeave(RANGER, since).filter(l => l.state === 'approved').map(l => [l.half, l.news?.words ?? null])).toEqual([['AM', null]])
  })
})

it('H8: an afternoon’s bid taken by an input while a morning’s bid stands: marked as gone, and struck out in his own window', () => {
  signInAs('saber'); setCell(RANGER, D(20), '*LL'); setCell(RANGER, D(20), 'OL*'); wipe()
  file({ type: 'CCL', date: 'Jul 20', allday: false, half: 'pm', s: 721, e: 1439 })
  expect(all().filter(r => /bid taken away/.test(r.lbl)).map(r => [r.fld, r.itype])).toEqual([['deleted', 'OL*']])
  signInAs('ranger')
  expect(personLeave(RANGER, 1).filter(l => l.state === 'deleted').map(l => [l.code, l.half])).toEqual([['OL', 'PM']])
})
