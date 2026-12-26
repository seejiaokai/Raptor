// @vitest-environment jsdom
/* THE HISTORY RULE GOES RED (testing/history-rule.ts). It stands behind every test of the app, so nobody would notice if it
   stopped looking. Here each of its rules is shown a history that is wrong in its own way, a real press whose line is spoiled
   as it is kept, and must say so; and the same press, its line left alone, must pass. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { moveMan, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { elogFlush, logAction, type ELogRow, type LineAt } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { absenceDoor, clearCells, gradesList, moveCells, openDates, placeApproved, setAbsenceDoor, setBidStates, setCell, setDayAward, setPersonGrade } from '../leavewar/state/store'
import { leaveInputsAt, postOut } from '../leavewar/sync'
import { commitInput, draftOf, setInpField, setLeaveRemarks } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { _asking } from '../undo/timeline'
import { stashDrop } from '../engine/weekstash'
import { deletePerson } from '../state/person-delete'
import { enterSquadron, loadWeek, writeInputs } from '../state/store'
import { takeFinds } from './history-rule'

/* (`lands`: the tap turned, given the line and where the app's own tap goes) */
const JUMP = vi.hoisted(() => ({ broken: false, lands: null as null | ((l: any, j: { keys: string[]; di: number } | null) => { keys: string[]; di: number } | null) }))
vi.mock('../ui/changesjump', async real => {
  const m = await real<typeof import('../ui/changesjump')>()
  return { ...m, jumpOf: (...a: Parameters<typeof m.jumpOf>) => { const j = m.jumpOf(...a); return JUMP.broken ? null : JUMP.lands ? JUMP.lands(a[0], j) : j } }
})

/* (a reader that follows a line to its input whatever squadron's the day is. And a TAP that, with the week looked at, lands on the input's
   first day in the week that is the line's squadron's, a day of the line's own or not, `other day`; or on its first day whoever's,
   `not theirs`) */
const READER = vi.hoisted(() => ({ follows: false, only: null as any, lands: '' as '' | 'other day' | 'not theirs' }))
vi.mock('../engine/lineinput', async real => {
  const m = await real<typeof import('../engine/lineinput')>(), I = await import('../engine/inputs')
  const its = (r: any): any => (READER.follows && r.iid && (!READER.only || ((['t', 'lbl', 'u', 'to'] as const).every(k => READER.only[k] === r[k]))) ? I.inpById(r.iid) : null)
  const goes = (r: any, days: readonly string[], pick?: string | null): any => {
    const x: any = READER.lands && r.iid && !(pick && days.includes(pick)) ? I.inpById(r.iid) : null, sp = x && I.inputSpanIso(x)
    const day = sp && days.find(d => sp[0] <= d && d <= sp[1] && (READER.lands === 'not theirs' || I.inputOnDay(x, r.u, d)))
    return day ? { inp: x, day } : m.lineGoes(r, days, pick)
  }
  return { ...m, lineGoes: goes, lineInputOn: (r: any, iso?: any) => its(r) ?? m.lineInputOn(r, iso), lineItem: (r: any, iso?: any) => { const x = its(r); return x ? { id: String(r.iid), inp: x } : m.lineItem(r, iso) } }
})

useMsqWorld()
const P = 'bane', D = (n: number) => `2026-07-${n}`
const leave = (): any => INPUTS.find(x => x.type === 'LL' && holds(x, P))
const kept = HOOKS.elogKept
afterEach(() => { HOOKS.elogKept = kept; JUMP.broken = false; JUMP.lands = null; READER.follows = false; READER.only = null; READER.lands = ''; takeFinds() })
/* the rules that spoke, once each */
const rules = () => { elogFlush(); return [...new Set(takeFinds().map(f => +/— rule (\d+):/.exec(f)![1]!))].sort((a, b) => a - b) }
/* every line of the next press as `turn` makes it: null, it was never kept; two, it was kept twice */
const spoil = (turn: (r: ELogRow) => Array<ELogRow>) => { HOOKS.elogKept = r => { for (const x of turn(r)) kept(x) } }
const three = () => {
  signInAs('saber')
  expect(placeApproved([15, 16, 17].map(n => ({ personId: P, date: D(n) })), 'LL', { remarks: 'Trip', docIds: ['a'] }).approved).toBe(3)
  expect(rules(), 'the filing itself').toEqual([])
}
const reword = () => expect(setLeaveRemarks(leave(), 'Private')).toBe(true)

describe('one leave re-worded', () => {
  it('told as it is: nothing found', () => { three(); reword(); expect(rules()).toEqual([]) })
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['said to be from words it never had', r => [{ ...r, from: 'Dentist' }], [1, 2]],
    ['not told', () => [], [2, 9]],
    ['told on one of its days only', r => [{ ...r, end: D(15), runs: [[D(15), D(15)]] }], [2, 9]],
    ['told twice', r => [r, { ...r }], [3]],
    ['told in another squadron', r => [{ ...r, u: 'u149' }], [2, 4, 9]],
    ['told of another man', r => [{ ...r, sub: 'stiff' }], [1, 4]],
    ['its days kept as a list', r => [{ ...r, days: [D(15), D(16), D(17)] }], [7]],
  ])('%s', (_what, turn, want) => {
    three(); spoil(turn); reword()
    expect(rules()).toEqual(want)
  })
  it('a tap on it that goes nowhere', () => { three(); JUMP.broken = true; reword(); expect(rules()).toEqual([6]) })
  it.each([
    ['its Undo told on a day more', [[D(15), D(18)]]], ['its Undo told on a day fewer', [[D(15), D(16)]]],
  ] as Array<[string, ELogRow['runs']]>)('%s', (_what, runs) => {
    three(); reword(); expect(rules()).toEqual([])
    spoil(r => [{ ...r, runs, end: runs![0]![1] }])
    expect(globalUndo().ok).toBe(true)
    expect(rules()).toEqual([5])
  })
})
it('a morning’s leave re-worded, its half not said', () => {
  signInAs('saber')
  expect(placeApproved([{ personId: P, date: D(15) }], '*LL', { remarks: 'Trip' }).approved).toBe(1)
  expect(rules(), 'the filing itself').toEqual([])
  spoil(r => [{ ...r, lbl: r.lbl.replace(' (AM)', '') }]); reword()
  expect(rules()).toEqual([11])
})
/* 17: a morning and an afternoon refused in one press. The door is spoiled: it gives one bid for the two, as the war once kept one refused
   bid for two leaves of one morning (D4510); then none for either */
describe('two approved leaves refused in one press', () => {
  const day = [{ personId: P, date: D(15) }]
  const both = () => {
    signInAs('saber')
    for (const [code, remarks] of [['*LL', 'Dentist'], ['LL*', 'Bank']] as const) expect(placeApproved(day, code, { remarks, docIds: [remarks] }).approved).toBe(1)
    expect(rules(), 'the filing itself').toEqual([])
  }
  const door = absenceDoor()
  afterEach(() => setAbsenceDoor(absenceDoor() === door ? door! : REAL!))
  let REAL: ReturnType<typeof absenceDoor> = null
  const refuse = () => expect(setBidStates(day, 'refused').decided).toBe(2)
  it('a bid each: nothing found', () => { both(); REAL = absenceDoor(); refuse(); expect(rules()).toEqual([]) })
  it.each([['one bid for the two', 1], ['no bid for either', 2]] as const)('%s', (_what, lost) => {
    both(); const real = REAL = absenceDoor()!
    setAbsenceDoor({ ...real, decideApproved: (items, to, dated) => {
      const gone = real.removeApproved(items.slice(0, lost)), rest = real.decideApproved(items.slice(lost), to, dated)
      return { ...rest, done: gone.done + rest.done }
    } })
    refuse()
    expect(rules()).toContain(17)
  })
})
/* 17: …and the middle day of a longer leave, which is no first or last day of any record there is */
describe('the middle day of a leave of three days refused', () => {
  const three17 = () => { signInAs('saber'); expect(placeApproved([15, 16, 17].map(n => ({ personId: P, date: D(n) })), 'LL', { remarks: 'Trip' }).approved).toBe(3); expect(rules()).toEqual([]) }
  const door = absenceDoor(), press = () => expect(setBidStates([{ personId: P, date: D(16) }], 'refused').decided).toBe(1)
  afterEach(() => setAbsenceDoor(REAL ?? door!))
  let REAL: ReturnType<typeof absenceDoor> = null
  it('a bid stands for it: nothing found', () => { three17(); press(); expect(rules()).toEqual([]) })
  it('no bid stands for it', () => {
    three17(); const real = REAL = absenceDoor()!
    setAbsenceDoor({ ...real, decideApproved: items => ({ ...real.removeApproved(items), whyOf: [] }) })
    press(); expect(rules()).toContain(17)
  })
})
/* 17: a refused bid that new leave takes the place of (D4069, D4098): the new leave's own line is no word of it */
describe('leave filed on the Inputs page over a refused bid', () => {
  const REPLACED = / replaced by new leave$/
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([['told as it is', r => [r], []], ['the refused bid’s own line lost', r => (REPLACED.test(r.lbl) ? [] : [r]), [17]]])('%s', (_what, turn, want) => {
    signInAs('saber'); expect(setCell(P, D(20), 'LL')).toBe(true); expect(setBidStates([{ personId: P, date: D(20) }], 'refused').decided).toBe(1); expect(rules()).toEqual([])
    let told = 0
    spoil(r => { if (REPLACED.test(r.lbl)) told++; return turn(r) })
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'LL', people: [{ p: P }], date: 'Jul 20', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    expect(rules()).toEqual(want); expect(told, 'the app told it').toBe(1)
  })
})
/* 17: …nor is it when that line says "moved", nor is a line of anything else that went from the day */
describe('a refused bid of Mon 20 Jul that goes, its own line lost', () => {
  const REPLACED = / replaced by new leave$/, AT20 = [{ personId: P, date: D(20) }]
  const set = () => { signInAs('saber'); expect(setCell(P, D(20), 'LL')).toBe(true); expect(setBidStates(AT20, 'refused').decided).toBe(1) }
  const lost = (of: RegExp) => { let told = 0; spoil(r => { if (!of.test(r.lbl)) return [r]; told++; return [] }); return () => told }
  it.each([['told as it is', false, []], ['the refused bid’s own line lost', true, [17]]])('leave moved onto it from the 21st, %s', (_what, lose, want) => {
    set(); expect(placeApproved([{ personId: P, date: D(21) }], 'LL', { remarks: 'Trip' }).approved).toBe(1); expect(rules()).toEqual([])
    const told = lose ? lost(REPLACED) : null
    expect(moveCells([{ personId: P, date: D(21) }], -1)).toBe('moved')
    expect(leaveInputsAt(P, D(20)).map(r => String(r.remarks)), 'the premise: the leave stands on the 20th').toEqual(['Trip'])
    expect(rules()).toEqual(want); if (told) expect(told(), 'the app told it').toBe(1)
  })
  it.each([['told as it is', false, []], ['the refused bid’s own line lost', true, [17]]])('Delete of the day, an OIL award on it too, %s', (_what, lose, want) => {
    set(); expect(setDayAward(P, D(20), 1, { note: 'Duty' })).toBeNull(); expect(rules()).toEqual([])
    const told = lose ? lost(/ · LL .*: deleted$/) : null
    expect(clearCells(AT20).written).toBe(1)
    expect(rules()).toEqual(want); if (told) expect(told(), 'the app told it').toBe(1)
  })
  it.each([['told as it is', false, []], ['the refused bid’s own line lost', true, [9, 17]]])('Ranger himself deleted, %s', (_what, lose, want) => {
    set(); expect(rules()).toEqual([])
    const told = lose ? lost(/ · LL .*: bid removed$/) : null
    expect(deletePerson(P)).toBeNull()
    expect(rules()).toEqual(want); if (told) expect(told(), 'the app told it').toBe(1)
  })
})
/* 5: a waiting bid's change of kind, and its Undo */
describe('a waiting bid re-typed from LL to OL', () => {
  const bid = (by: 'saber' | 'ranger') => {
    signInAs('saber'); expect(openDates(D(20), D(24))).toBe('set'); expect(setCell(P, D(20), 'LL')).toBe(true); signInAs(by)
    expect(rules(), 'the bid itself').toEqual([])
  }
  const retype = () => expect(setCell(P, D(20), 'OL')).toBe(true)
  /* a line of somebody's making, given inside the next command (an Undo asks the save gate first, and puts that back: the line waits for the restore itself) */
  const slip = (lbl: string, at: LineAt) => { let done = false; setConflictChecker(() => { if (!done && !_asking() && activeEnvelope()?.type.startsWith('elog') === false) { done = true; logAction(null, lbl, at) } return null }) }
  afterEach(() => setConflictChecker(null))
  it.each(['saber', 'ranger'] as const)('by %s, told as it is, its Undo too: nothing found', by => { bid(by); retype(); expect(globalUndo().ok).toBe(true); expect(rules()).toEqual([]) })
  it('by an admin, and not told', () => { bid('saber'); spoil(() => []); retype(); expect(rules()).toContain(5) })
  it('by its own member, and told', () => {
    bid('ranger'); slip('Leave War · Ranger · OL 20 Jul: kind changed', { sect: 'abs', sub: P, date: D(20), fld: 'kind', itype: 'OL', from: 'LL', to: 'OL' })
    retype(); expect(rules()).toContain(5)
  })
  it('by its own member, and its Undo told', () => {
    bid('ranger'); retype(); expect(rules()).toEqual([])
    slip('Undo — Ranger’s leave', { sect: 'day', date: D(20), rv: 'undo', steps: ['x.s1'] })
    expect(globalUndo().ok).toBe(true); expect(rules()).toEqual([5])
  })
})
/* (Hunter stays 142's; Ranger is 149's from the 16th) */
describe('a meeting of Hunter and Ranger, and one of ALL AVAIL and Ranger', () => {
  const HUNTER = 'prowler'
  const meeting = (men: string[], more: object = {}) => {
    signInAs('saber')
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'Meeting', people: men.map(p => ({ p })), date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
    expect(rules(), 'the filing itself').toEqual([])
    return INPUTS.find(x => x.iid === 'm') as any
  }
  const save = (r: any, change: object, men: string[]) => expect(commitInput(r, { ...draftOf(r), ...change }, men)).toBe(true)
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['not marked as about the whole', r => [{ ...r, all: undefined }], [4]],
    ['told in a squadron with nobody in it', r => [r, { ...r, u: 'u150' }], [4]],
    ['149 not told', r => (r.u === 'u149' ? [] : [r]), [2, 9]],
    ['149’s copy filed under 142’s man', r => [r.u === 'u149' ? { ...r, sub: HUNTER } : r], [4]],
  ])('re-worded: %s', (_what, turn, want) => {
    const r = meeting([HUNTER, P]); spoil(turn)
    save(r, { remarks: 'Private' }, [HUNTER, P])
    expect(rules()).toEqual(want)
  })
  it('Ranger taken out as its hours change: 149 told of the hours too', () => {
    const r = meeting([HUNTER, P])
    spoil(x => (/ · times$/.test(x.lbl) ? [x, { ...x, u: 'u149' }] : [x]))
    save(r, { allday: false, half: 'am' }, [HUNTER])
    expect(rules()).toEqual([4, 13])
  })
  /* 16 (D4514): each squadron told, the meeting's and the man's */
  const OUT = / · (taken out|added)$/
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['142, whose meeting it is, not told', r => (r.u === 'u142' ? [] : [r]), [16]],
    ['149, whose man he is, not told', r => (r.u === 'u149' ? [] : [r]), [9, 16]],
    ['told in a squadron with nobody in it', r => [r, { ...r, u: 'u150' }], [4]],
    ['142’s copy said to be of Hunter', r => [r.u === 'u142' ? { ...r, sub: HUNTER } : r], [16]],
    ['142’s copy not marked as one man’s', r => [r.u === 'u142' ? { ...r, one: undefined } : r], [4, 16]],
  ])('Ranger taken out, and then put in: %s', (_what, turn, want) => {
    const r = meeting([HUNTER, P]); spoil(x => (OUT.test(x.lbl) ? turn(x) : [x]))
    save(r, {}, [HUNTER]); expect(rules()).toEqual(want)
    save(r, {}, [HUNTER, P]); expect(rules()).toEqual(want)
  })
  /* (one of his own squadron stays: the meeting's own, that of the first named who stays, is owed it all the same) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['142, whose meeting it is, not told', r => (r.u === 'u142' ? [] : [r]), [16]],
    ['149, whose man he is, not told', r => (r.u === 'u149' ? [] : [r]), [9, 16]],
  ])('Ranger out of, and then into, a meeting of Hunter that also names 149’s Osprey: %s', (_what, turn, want) => {
    const r = meeting([HUNTER, 'osp9', P]); spoil(x => (OUT.test(x.lbl) ? turn(x) : [x]))
    save(r, {}, [HUNTER, 'osp9']); expect(rules()).toEqual(want)
    save(r, {}, [HUNTER, 'osp9', P]); expect(rules()).toEqual(want)
  })
  it('Ranger out of a meeting of 149’s Osprey that also names Hunter: told in 142 too, which he did not choose', () => {
    const r = meeting(['osp9', HUNTER, P]); spoil(x => [x, { ...x, u: 'u142' }])
    save(r, {}, ['osp9', HUNTER]); expect(rules()).toEqual([4])
  })
  it('Saber, 142’s own, out of a meeting that also names 149’s Osprey: told in 149 too, which he did not choose', () => {
    const r = meeting([HUNTER, 'stiff', 'osp9']); spoil(x => [x, { ...x, u: 'u149' }])
    save(r, {}, [HUNTER, 'osp9']); expect(rules()).toEqual([4])
  })
  /* (Hunter is 149's from the 18th: on the 17th the meeting is 142's by him, on the 20th it is not) */
  it.each<[string, boolean, number[]]>([['told as it is', false, []], ['142 told that Ranger is out, though the meeting has no day of 142’s left', true, [4]]])('Ranger taken out as it moves off all of 142’s days: %s', (_what, spoiled, want) => {
    const r = meeting([HUNTER, P]); on(17); signInAs('saber'); expect(moveMan(HUNTER, 'u149')).toMatchObject({ ok: true }); rules()
    if (spoiled) spoil(x => (OUT.test(x.lbl) ? [x, { ...x, u: 'u142' }] : [x]))
    save(r, { start: D(20), end: D(20) }, [HUNTER]); expect(rules()).toEqual(want)
  })
  it('one man’s input said to be about the whole', () => {
    const r = meeting([HUNTER]); spoil(x => [{ ...x, all: 1 }])
    save(r, { remarks: 'Private' }, [HUNTER])
    expect(rules()).toEqual([4])
  })
  it('an older line about the whole that dies when Ranger leaves', () => {
    const r = meeting([P, HUNTER], { date: 'Jul 15' })
    save(r, { remarks: 'Private' }, [P, HUNTER]); expect(rules()).toEqual([])
    JUMP.broken = true
    save(r, {}, [HUNTER])
    expect(rules()).toEqual([6])
  })
})
/* 6 and 13: A LINE THAT ONE MAN WENT, HELD AGAINST HIS PART. Hunter and Ranger share leave; a remark typed in Ranger's own row cuts him out,
   and a tap on "Ranger … taken out" goes to the leave that is now his own. Each broken tap goes somewhere the app once went, or could */
describe('a line about one man no longer in the input', () => {
  const HUNTER = 'prowler', both = () => INPUTS.find(x => x.iid === 'm') as any
  const his = (words = 'Trip, late') => INPUTS.find(x => holds(x, P) && x.remarks === words) as any
  const file = (x: object, men: string[]) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ type: 'LL', people: men.map(p => ({ p })), yr: 2026, allday: true, remarks: 'Trip', ...x } as any) })).toBe(true) }
  const shared = (x: object = {}, moves = false) => { file({ iid: 'm', date: 'Jul 15', endDate: 'Jul 17', ...x }, [HUNTER, P]); if (moves) expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); expect(rules(), 'the filing itself').toEqual([]) }
  const cut = () => expect(setInpField(both(), 'rmks', 'Trip, late', P)).toBe(true)
  const out = (r: any, men: string[]) => expect(commitInput(r, draftOf(r), men)).toBe(true)
  /* every tap of "Ranger … taken out" goes where `to` says */
  const lands = (to: (j: { keys: string[]; di: number } | null) => { keys: string[]; di: number } | null) => { JUMP.lands = (l, j) => (/ · taken out$/.test(l.rows[0].lbl) && l.rows[0].sub === P ? to(j) : j) }
  const WED = 2, FRI = 4, SAT = 5

  it('as the app has it, cut out, his own re-worded, shared, left again and deleted: nothing found', () => {
    shared(); cut(); expect(rules()).toEqual([])
    expect(setLeaveRemarks(his(), 'Private')).toBe(true); out(his('Private'), [P, 'stiff']); expect(rules()).toEqual([])
    out(both(), [HUNTER, 'pike']); out(his('Private'), ['stiff']); expect(rules()).toEqual([])
  })
  it('taken out altogether, no part of his anywhere, and the leave changed again: no button, and nothing found', () => {
    shared(); out(both(), [HUNTER]); expect(setLeaveRemarks(both(), 'Private')).toBe(true); expect(rules()).toEqual([])
  })
  it('no button, though his own leave stands there', () => { shared(); lands(() => null); cut(); expect(rules()).toEqual([6]) })
  it('on a day the line is not about, his own leave made to run to the 18th', () => {
    shared(); cut(); expect(rules()).toEqual([])
    lands(j => j && { ...j, di: SAT }); expect(commitInput(his(), { ...draftOf(his()), end: D(18) } as any, [P])).toBe(true)
    expect(rules()).toEqual([6])
  })
  it('on a day of the line that his own leave has since left', () => {
    shared(); cut(); expect(rules()).toEqual([])
    lands(j => j && { ...j, di: FRI }); expect(commitInput(his(), { ...draftOf(his()), end: D(15) } as any, [P])).toBe(true)
    expect(rules()).toEqual([6])
  })
  it('on Hunter’s row under Unavailable, though his own leave stands there', () => {
    shared(); lands(() => ({ keys: [`iu:m~${HUNTER}`, 'iu:m'], di: WED })); cut(); expect(rules()).toEqual([6])
  })
  it('…and with no part of his left to go to', () => {
    shared(); lands(() => ({ keys: [`iu:m~${HUNTER}`, 'iu:m'], di: WED })); out(both(), [HUNTER]); expect(rules()).toEqual([6])
  })
  it('on another’s row of the leave that is his, since shared', () => {
    shared(); cut(); expect(rules()).toEqual([])
    lands(j => j && { ...j, keys: j.keys.map(k => k.replace(`~${P}`, '~stiff')) }); out(his(), [P, 'stiff']); expect(rules()).toEqual([6])
  })
  it('on a day that is not 142’s of his part: he is 149’s from the 16th', () => {
    shared({}, true); lands(j => j && { ...j, di: FRI }); cut(); expect(rules()).toEqual([13])
  })
  it('on another leave of his, filed apart: the press that took him out did not make it', () => {
    file({ iid: 'other', type: 'OD', date: 'Jul 15', endDate: 'Jul 17', remarks: 'Trip two' }, [P]); shared({ type: 'OD' })
    lands(j => j && { ...j, keys: ['iu:other'] }); cut(); expect(rules()).toEqual([6])
  })
  it('…and with no part of his left', () => {
    file({ iid: 'other', type: 'OD', date: 'Jul 15', endDate: 'Jul 17', remarks: 'Trip two' }, [P]); shared({ type: 'OD' })
    lands(() => ({ keys: ['iu:other'], di: WED })); out(both(), [HUNTER]); expect(rules()).toEqual([6])
  })
  it('past the day looked at, where his part stands', () => {
    shared(); JUMP.lands = (l, j) => (j && / · taken out$/.test(l.rows[0].lbl) ? { ...j, di: WED } : j); cut(); expect(rules()).toEqual([6])
  })
  it('of a meeting on the Ground Programme, to nowhere: found by the very press that takes him out, not two presses after', () => {
    shared({ type: 'Meeting', title: 'Sync', date: 'Jul 17', endDate: undefined }); lands(() => null); out(both(), [HUNTER]); expect(rules()).toEqual([6])
  })
  it('of a meeting of 15 to 17 Jul, Hunter 149’s from the 16th: 142’s line opens nothing from the 16th, 149’s day of it, and nothing is found', () => {
    shared({ type: 'Meeting', title: 'Sync' }); expect(moveMan(HUNTER, 'u149')).toMatchObject({ ok: true }); rules()
    const none: unknown[] = []; lands(j => { if (!j) none.push(j); return j })
    out(both(), [HUNTER]); expect(rules()).toEqual([]); expect(none.length, 'the check asked, and it was no button').toBeGreaterThan(0)
  })
  it('of a meeting on the Ground Programme, one row for everyone: to that row, nothing found; to nowhere, found', () => {
    const meet = () => { shared({ type: 'Meeting', title: 'Sync', date: 'Jul 17', endDate: undefined }) }
    meet(); out(both(), [HUNTER]); expect(commitInput(both(), { ...draftOf(both()), remarks: 'Private' } as any, [HUNTER])).toBe(true); expect(rules()).toEqual([])
    lands(() => null); out(both(), [HUNTER, P]); out(both(), [HUNTER]); expect(commitInput(both(), { ...draftOf(both()), remarks: 'Trip' } as any, [HUNTER, 'stiff'])).toBe(true)
    expect(rules()).toEqual([6])
  })
})
describe('records', () => {
  it('a part of a leave that goes on under a new id with nobody saying so', () => {
    three()
    /* (a body that cuts the last day into a record of its own, and forgets to say what it came from) */
    expect(writeInputs(() => { const r = leave(); INPUTS.push({ ...r, iid: 'copy', date: 'Jul 17', endDate: undefined }); r.endDate = 'Jul 16' })).toBe(true)
    expect(rules()).toEqual([8])
  })
  it('a file that goes with nothing told of it', () => {
    three(); spoil(() => [])
    expect(writeInputs(() => { const r = leave(); delete r.docIds; delete r.docId })).toBe(true)
    expect(rules()).toEqual([2, 9, 10])
  })
  it('the day a man’s squadron changes: his leave told in the old one alone', () => {
    three()
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    rules()
    spoil(r => (r.u === 'u149' ? [] : [r])); reword()
    expect(rules()).toEqual([2, 9])
  })
})

/* (Ranger is 149's from the 16th, and the leave is cut back to the 15th as its kind changes) */
describe('a squadron left behind (D4432)', () => {
  const cut = () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'LL', people: [{ p: P }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); expect(rules()).toEqual([])
  }
  const save = () => expect(commitInput(leave(), { ...draftOf(leave()), type: 'OL', end: D(15) } as any, [P])).toBe(true)
  const in149 = (turn: (r: ELogRow) => ELogRow) => (r: ELogRow) => [r.u === 'u149' ? turn(r) : r]
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['told the new kind in words', in149(r => ({ ...r, lbl: r.lbl.replace('LL', 'OL') })), [13]],
    ['its row kept as the new kind', in149(r => ({ ...r, itype: 'OL' })), [13]],
    ['told of the kind too', r => (/ · type$/.test(r.lbl) ? [r, { ...r, u: 'u149' }] : [r]), [4, 13]],
  ])('%s', (_what, turn, want) => { cut(); spoil(turn); save(); expect(rules()).toEqual(want) })
  it('its Undo told by the new kind', () => {
    cut(); save(); rules(); spoil(in149(r => ({ ...r, lbl: r.lbl.replace('LL', 'OL') })))
    expect(globalUndo().ok).toBe(true); expect(rules()).toEqual([13])
  })
})
/* (24 Dec 26: the check and the app worked the same thing out by the same rule, from the same roster, so the check agreed) */
describe('where a line stands in, and what it is told of', () => {
  const HUNTER = 'prowler'
  const own = () => INPUTS.find(x => x.iid === 'm') as any
  const goes = () => { signInAs('saber'); expect(moveMan(P, 'u149')).toMatchObject({ ok: true }) }
  const file = (x: object, men = [P], moves = true) => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', people: men.map(p => ({ p })), yr: 2026, allday: true, remarks: 'Trip', ...x } as any) })).toBe(true)
    if (moves) goes()
    expect(rules(), 'the filing itself').toEqual([])
  }
  /* a meeting of his that he re-words while he is 142's, all of it told there, and his move saved after */
  const reworded = (x: object) => { file({ type: 'Meeting', ...x }, [P], false); signInAs('ranger'); save({ remarks: 'Private' }); expect(rules()).toEqual([]); goes() }
  const save = (change: object, men = [P]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
  const of = (want: RegExp, turn: (r: ELogRow) => ELogRow[]) => (r: ELogRow) => (want.test(r.lbl) ? turn(r) : [r])
  /* (the reader spoiled, not the line: no line says of itself where it may be followed) */
  it.each<[string, boolean, number[]]>([['read as it is', false, []], ['a reader that opens the meeting from it', true, [13]]])('142’s line of Ranger’s own meeting of the 17th, his move saved since, the meeting re-worded again: %s', (_what, follows, want) => {
    reworded({ date: 'Jul 17' }); signInAs('ranger'); READER.follows = follows; save({ remarks: 'Hall 2' }); expect(rules()).toEqual(want)
  })
  it('the same of a meeting of 15 to 17 Jul: a reader that opens 142’s line from the 17th, 149’s day', () => {
    reworded({ date: 'Jul 15', endDate: 'Jul 17' }); signInAs('ranger'); READER.follows = true; save({ remarks: 'Hall 2' }); expect(rules()).toEqual([13])
  })
  /* (D4512: a day still to come of what is his alone is never told in a squadron that stands in) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told in 149, as it is', r => [r], []],
    ['told in 142, where he is today', r => [{ ...r, u: 'u142' }], [2, 4, 9]],
    ['told in both', r => [r, { ...r, u: 'u142' }], [4]],
  ])('Ranger’s own meeting of the 17th, 149’s day, re-worded by him: %s', (_what, turn, want) => {
    file({ type: 'Meeting', date: 'Jul 17' }); signInAs('ranger'); spoil(turn); save({ remarks: 'Private' }); expect(rules()).toEqual(want)
  })
  it('an older line of 142’s that follows the leave out of it, his move saved since', () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'LL', people: [{ p: P }], date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    rules(); expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); rules()
    READER.follows = true; save({ type: 'ATT C' }); expect(rules()).toEqual([13])
  })
  it('an older line of 142’s that follows the leave onto the 17th, 149’s day, Hunter taken out of it, though 142 has the 15th', () => {
    file({ type: 'LL', date: 'Jul 15', endDate: 'Jul 17' }, [HUNTER, P]); save({ remarks: 'Private' }, [HUNTER, P])
    rules(); READER.follows = true; save({}, [P]); expect(rules()).toEqual([13])
  })
  /* (24 Dec 26, D2243, D4432, D2194: the week is asked too, and where a tap lands) */
  it.each<[string, '' | 'other day', object, number[]]>([
    ['the meeting made to run 15 to 17, led as it is', '', { start: D(15), end: D(17) }, []],
    ['the meeting made to run 15 to 17, a tap that follows it from the week to the 15th, 142’s other day of it', 'other day', { start: D(15), end: D(17) }, [13]],
    ['the meeting moved to the 15th, led as it is', '', { start: D(15) }, []],
    ['the meeting moved to the 15th, a tap that follows it there from the week', 'other day', { start: D(15) }, [13]],
  ])('142’s line of Ranger’s own meeting of the 17th, his move saved since: %s', (_what, lands, change, want) => {
    reworded({ date: 'Jul 17' })
    signInAs('saber'); READER.lands = lands; save(change); expect(rules()).toEqual(want)
  })
  it('his leave of 16 to 17 Jul re-worded, 149 told, then made to start on the 15th: a tap that lands 149’s lines on the 15th, 142’s day', () => {
    file({ type: 'LL', date: 'Jul 16', endDate: 'Jul 17' }); save({ remarks: 'Family' }); expect(rules()).toEqual([])
    READER.lands = 'not theirs'; save({ start: D(15), end: D(17) }); expect(rules()).toEqual([13])
  })
  it('an older line of 142’s from before his move, and a newer one of 142’s from between two moves behind it: a reader that follows the older one alone', () => {
    let old: ELogRow | undefined
    file({ type: 'Meeting', date: 'Jul 17' }, [P], false); signInAs('ranger'); spoil(r => { old ??= r; return [r] }); save({ remarks: 'Private' }); HOOKS.elogKept = kept
    goes(); expect(moveMan(P, 'u142')).toMatchObject({ ok: true }); save({ remarks: 'Hall 2' }); expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); expect(rules()).toEqual([])
    READER.follows = true; READER.only = old
    signInAs('kestrel'); enterSquadron('u149'); save({ title: 'Board of inquiry' }); expect(rules()).toEqual([13])
  })
  /* (142 has the 14th and 15th of it, the week on screen the 20th and 21st: its older line is listed there and is no button, and that is right) */
  it('leave of 14 to 21 Jul re-worded twice with the week of the 20th on screen, none of whose days of it is 142’s', () => {
    file({ type: 'LL', date: 'Jul 14', endDate: 'Jul 21' }); loadWeek('20/07/2026'); rules()
    save({ remarks: 'Family' }); save({ remarks: 'Private' }); expect(rules()).toEqual([])
    loadWeek('13/07/2026'); stashDrop('20/07/2026')
  })
  /* (his leave of 149's 16th and 17th, made a medical to the 18th by himself: told in 149 on all its days, D4512) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['told nowhere', () => [], [9]],
    ['told to 142 instead', r => [{ ...r, u: 'u142', sub: P, end: D(18) }], [4, 9]],
    ['149 told of another input', r => [{ ...r, iid: 'other' }], [4]],
  ])('Ranger’s own leave made a medical a day longer: %s', (_what, turn, want) => {
    file({ type: 'LL', date: 'Jul 16', endDate: 'Jul 17' }); signInAs('ranger'); spoil(turn); save({ type: 'ATT C', end: D(18) }); expect(rules()).toEqual(want)
  })
  /* (Hunter's meeting of the 14th and 15th, given to Ranger on the 17th and 18th in one save) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['142’s line of the days it left under the man it went to', of(/ · dates$/, r => [r.u === 'u142' ? { ...r, sub: P } : r]), [13]],
    ['...or naming him', of(/ · dates$/, r => [r.u === 'u142' ? { ...r, lbl: r.lbl.replace('Hunter', 'Ranger') } : r]), [13]],
    ['...or naming nobody', of(/ · dates$/, r => [r.u === 'u142' ? { ...r, lbl: r.lbl.replace('Hunter', '') } : r]), [13]],
    ['its new remark said to be from words it never had', of(/ · remarks$/, r => [{ ...r, from: 'Dentist' }]), [1]],
  ])('handed over and moved in one save: %s', (_what, turn, want) => {
    file({ type: 'Meeting', date: 'Jul 14', endDate: 'Jul 15' }, [HUNTER]); spoil(turn)
    save({ start: D(17), end: D(18), remarks: 'Private' }); expect(rules()).toEqual(want)
  })
  /* (Hunter's meeting of the 14th, given to Ranger on the 15th in one save: the 14th was never Ranger's) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is, on the 15th', r => [r], []],
    ['told under Ranger on the 14th, the day Hunter had it', of(/ · remarks$/, r => [{ ...r, date: D(14), end: undefined, runs: undefined }]), [1]],
  ])('handed over, moved a day and re-worded: its new remark %s', (_what, turn, want) => {
    file({ type: 'Meeting', date: 'Jul 14' }, [HUNTER]); spoil(turn)
    save({ start: D(15), end: D(15), remarks: 'Private' }); expect(rules()).toEqual(want)
  })
  it('a row about a meeting that keeps the morning its leave was', () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'LL', people: [{ p: P }], date: 'Jul 20', yr: 2026, allday: false, half: 'am', s: 0, e: 720, remarks: 'Trip' } as any) })).toBe(true); rules()
    spoil(of(/ · remarks$/, r => [{ ...r, part: 'am' }])); save({ type: 'Meeting', half: '', sTime: '14:00', eTime: '15:00', remarks: 'Agenda' }); expect(rules()).toEqual([14])
  })
})
describe('the part of the day (D4419, D4434)', () => {
  const at = [{ personId: P, date: D(20) }]
  const hours = () => {
    signInAs('saber'); expect(placeApproved(at, '*LL', { remarks: 'Trip' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leave(); delete r.half; r.s = 600; r.e = 660 })).toBe(true); expect(rules()).toEqual([])
  }
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['its hours said as a half', r => [{ ...r, lbl: r.lbl.replace('10:00–11:00', 'AM') }], [14]],
    ['its hours not said', r => [{ ...r, lbl: r.lbl.replace(' (10:00–11:00)', '') }], [14]],
    ['its row without them', r => [{ ...r, part: undefined }], [14]],
  ])('leave of set hours deleted: %s', (_what, turn, want) => {
    hours(); spoil(turn); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(leave()), 1) })).toBe(true)
    expect(rules()).toEqual(want)
  })
  it('two halves approved in one press, the afternoon’s line leading to the morning', () => {
    signInAs('saber'); setCell(P, D(20), '*LL'); setCell(P, D(20), 'LL*'); expect(rules()).toEqual([])
    spoil(r => { const am = leaveInputsAt(P, D(20)).find(x => (x as any).half === 'am')!; return [{ ...r, iid: String(am.iid), iids: undefined }] })
    expect(setBidStates(at, 'approved').decided).toBe(2)
    expect(rules()).toEqual([11, 14])
  })
})
describe('a waiting bid that goes', () => {
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []], ['not marked as gone', r => [{ ...r, fld: undefined, itype: undefined }], [15]],
  ])('taken by an input: %s', (_what, turn, want) => {
    signInAs('saber'); expect(setCell(P, D(20), 'LL')).toBe(true); rules(); spoil(turn)
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'CCL', people: [{ p: P }], date: 'Jul 20', yr: 2026, allday: true } as any) })).toBe(true)
    expect(rules()).toEqual(want)
  })
  /* (a record of 149's Leave War about a man who is 142's by now; its giver holds rights in 149 alone) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told in 149, whose Leave War it stood in', r => [r], []], ['told in a squadron of neither', r => [{ ...r, u: 'u150' }], [4]], ['told nowhere', () => [], [9, 15]],
  ])('deleted by Kestrel from 149’s Leave War, on a day Osprey is 142’s: %s', (_what, turn, want) => {
    signInAs('kestrel'); openDates(D(15), D(30))
    signInAs('osprey'); expect(setCell('osp9', D(22), 'LL')).toBe(true)
    signInAs('saber'); expect(moveMan('osp9', 'u142')).toMatchObject({ ok: true })
    signInAs('kestrel'); enterSquadron('u149'); rules(); spoil(turn)
    expect(setCell('osp9', D(22), '')).toBe(true)
    expect(rules()).toEqual(want)
  })
})
describe('a record of the war that is no day of his, told nowhere', () => {
  it.each<[string, () => unknown]>([
    ['his grade', () => expect(setPersonGrade(P, gradesList()[0]!.id)).toBe(true)], ['his posting', () => expect(postOut(P, D(24), 'overseas')).toBe(true)],
    ['an award', () => expect(setDayAward(P, D(18), 1, { note: 'Duty' })).toBeNull()],
  ])('%s', (_what, press) => { signInAs('saber'); rules(); spoil(() => []); press(); expect(rules()).toEqual([9]) })
})
