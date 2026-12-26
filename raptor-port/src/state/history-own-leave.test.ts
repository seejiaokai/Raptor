// @vitest-environment jsdom
/* HIS OWN CHANGE TO WHAT IS HIS OWN, PAST THE DAY HE MOVES SQUADRON (D4512, first D4418; the checks are state/perms.ts elogOwnOk's):
   each squadron's "Changes" tells it on its own days, as when an admin of both makes it, and so its Undo and its Redo. Here of his
   leave and bids; of a meeting, a medical and the rest: history-own-input.test.ts. Ranger is 142's member and 149's from Thu 16 Jul;
   it is Wed the 15th.
   A PERMISSION: a line is let into a squadron its giver holds no rights in. So each check is shown to refuse by itself, at both
   places that ask (the writer, and the save's own guard), in the middle of a real change of his whose own lines are let in. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { ELOG, elogClear, elogFlush, elogLoad, logAction, rowTouches, type LineAt } from '../engine/editlog'
import { HOOKS, store } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { leaveInputsAt } from '../leavewar/sync'
import { openDates, placeApproved, recordsAt, setCell, setRequestWords } from '../leavewar/state/store'
import { madeUpOnPurpose } from '../testing/history-rule'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { elogWriteProblem, setAppsWords } from './perms'
import { enterSquadron, writeInputs } from './store'
import { madeUpLines } from '../testing/histstamp-guard'

madeUpLines('by 149’s admin')   // written by this test, by no command of the app

useMsqWorld()
const P = 'bane'
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
/* every line kept, whichever squadron's: its squadron, its words, old and new, the days of 13 to 31 Jul it is on */
const kept = (want: RegExp) => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r && r.lbl && want.test(r.lbl))
  .map(r => [r.u, r.lbl.split(' — ')[0], r.from, r.to, Array.from({ length: 19 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))]).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)) }
const units = (want: RegExp) => kept(want).map(r => [r[0], r[4]])
const leave = (): any => INPUTS.find(x => x.type === 'LL' && holds(x, P) && ['Trip', 'Private', 'Family'].includes(String(x.remarks)))!
/* the admin files, he is moved from the 16th, and he signs in */
const world = (file: () => void) => {
  signInAs('saber')
  file()
  openDates(D(15), D(24))
  expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
  signInAs('ranger')
  wipe()
}
const three = () => world(() => expect(placeApproved(at(15, 16, 17), 'LL', { remarks: 'Trip' }).approved).toBe(3))
const both = (word: string) => {
  expect(units(/^Undo/)).toEqual([]); expect(globalUndo().ok).toBe(true)
  expect(units(/^Undo/), `${word}, its Undo`).toEqual([['u142', [15]], ['u149', [16, 17]]])
  expect(globalRedo().ok).toBe(true)
  expect(units(/^Redo/), `${word}, its Redo`).toEqual([['u142', [15]], ['u149', [16, 17]]])
}

describe('each squadron on its own days, its Undo and its Redo with it', () => {
  it('his remark', () => {
    three()
    expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true)
    expect(kept(/./)).toEqual([
      ['u142', 'Ranger · LL 15 Jul · remarks', 'Trip', 'Private', [15]], ['u149', 'Ranger · LL 16 Jul–17 Jul · remarks', 'Trip', 'Private', [16, 17]]])
    both('the remark')
  })
  it('his leave filed on the Inputs page, taken away', () => {
    world(() => expect(writeInputs(() => { INPUTS.push({ iid: 'own', people: [{ p: P }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, type: 'LL', remarks: 'Trip' } as any) })).toBe(true))
    expect(writeInputs(() => { INPUTS.splice(INPUTS.findIndex(x => x.iid === 'own'), 1) })).toBe(true)
    expect(units(/ deleted /)).toEqual([['u142', [15]], ['u149', [16, 17]]])
    both('the delete')
  })
  it('two of his leaves side by side, both 149’s days, in one save: one line over both (Astra’s finding 12)', () => {
    world(() => { for (const [n, docIds] of [[16, []], [17, ['a']]] as Array<[number, string[]]>) expect(placeApproved(at(n), 'LL', { remarks: 'Trip', docIds }).approved).toBe(1) })
    if (leaveInputsAt(P, D(16))[0]!.iid === leaveInputsAt(P, D(17))[0]!.iid) throw new Error('premise: two leaves')
    expect(writeInputs(() => { for (const x of INPUTS) if (x.remarks === 'Trip' && holds(x, P)) x.remarks = 'Private' })).toBe(true)
    expect(kept(/ · remarks$/)).toEqual([['u149', 'Ranger · LL 16 Jul–17 Jul · remarks', 'Trip', 'Private', [16, 17]]])
  })
  it('his bid on a day that is 149’s: he may take it back, and 149 is told; its words he cannot change there (D4279)', () => {
    world(() => expect(setCell(P, D(16), 'LL', { remarks: 'Trip' })).toBe(true))
    const bid = recordsAt(P, D(16)).find(r => r.kind === 'request')!
    expect(setRequestWords(P, D(16), bid.id, { remarks: 'Private' })).toBe(false)
    expect(setCell(P, D(16), '')).toBe(true)
    expect(units(/bid withdrawn/)).toEqual([['u149', [16]]])
  })
})

/* (his words say "a member"; an admin's own leave is the same leave, and it is no more theirs in the squadron they go to) */
it('an admin’s own leave the same: Hunter, 142’s admin, 149’s from the 16th', () => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', people: [{ p: 'prowler' }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, type: 'LL', remarks: 'Trip' } as any) })).toBe(true)
  expect(moveMan('prowler', 'u149')).toMatchObject({ ok: true })
  signInAs('hunter'); wipe()
  expect(writeInputs(() => { INPUTS.find(x => x.iid === 'own')!.remarks = 'Private' })).toBe(true)
  expect(units(/ · remarks$/)).toEqual([['u142', [15]], ['u149', [16, 17]]])
  both('the remark')
})

describe('what goes where it always went', () => {
  it('a meeting of his: each squadron on its own days too, his D4512 (it was all told in 142)', () => {
    world(() => expect(writeInputs(() => { INPUTS.push({ iid: 'm', people: [{ p: P }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, type: 'Meeting', remarks: 'Trip' } as any) })).toBe(true))
    expect(writeInputs(() => { INPUTS.find(x => x.iid === 'm')!.remarks = 'Private' })).toBe(true)
    expect(units(/ · remarks$/)).toEqual([['u142', [15]], ['u149', [16, 17]]])
  })
  it('his leave changed after he has moved: all of it in 149, where he now is', () => {
    three()
    pastMidnight()
    expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true)
    expect(units(/ · remarks$/)).toEqual([['u149', [15, 16, 17]]])
  })
})

/* (found by the security read of 23 Dec 26: a line let into a list that is full pushed its oldest out, which its giver may not
   do, and the refusal came out of the press itself: an Undo made and never marked as made) */
describe('the other squadron’s list full, and on their screen: the line is kept, nothing of that squadron’s is deleted, and nothing is refused', () => {
  /* five old lines of that squadron's, and the limit set to what its list holds */
  const full = (unit: string, press: () => void) => {
    for (let i = 1; i <= 5; i++) store.set(`elog:old.${i}`, { t: i, who: 'Old', u: unit, sect: 'day', date: D(13), key: '', lbl: `old ${i}`, from: '', to: '' })
    enterSquadron(unit)
    expect(ELOG.rows.length).toBeGreaterThanOrEqual(5)
    const cap = ELOG.cap
    ELOG.cap = ELOG.rows.length
    try { press(); elogFlush() } finally { ELOG.cap = cap }
  }
  const old = () => kept(/^old/).length
  it('his own change on an ordinary save', () => {
    three()
    full('u149', () => expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true))
    expect([units(/ · remarks$/), old()]).toEqual([[['u142', [15]], ['u149', [16, 17]]], 5])
  })
  it('his Undo and his Redo after he has moved, his old squadron’s page open', () => {
    three()
    expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true)
    pastMidnight()
    full('u142', () => {
      expect(globalUndo()).toMatchObject({ ok: true }); expect(leave().remarks).toBe('Trip')
      expect(globalRedo()).toMatchObject({ ok: true }); expect(leave().remarks).toBe('Private')
    })
    expect([units(/^Undo/), units(/^Redo/)]).toEqual([[['u142', [15]], ['u149', [16, 17]]], [['u142', [15]], ['u149', [16, 17]]]])
    expect(old()).toBe(5)
  })
  it('the next line kept by one who may brings the list back to its limit, after a reload too', () => {
    three()
    full('u149', () => expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true))
    signInAs('kestrel')
    const cap = ELOG.cap
    ELOG.cap = 5
    try { elogLoad(); logAction(null, 'by 149’s admin', { sect: 'day', date: D(15) }); elogFlush() } finally { ELOG.cap = cap }
    expect(store.keys('elog:').map(k => (store.get(k, null) as any)).filter(r => r?.u === 'u149')).toHaveLength(5)
    expect(kept(/^by 149/)).toHaveLength(1)
  })
})

/* A LINE SOMEBODY MADE UP, given in the middle of his own change (he re-words his leave of 15 to 17 Jul): `row` is what is
   asked for, on 149's 16th and 17th about his own leave, and `more` spoils it in one way. Its words are taken for the app's (check 5), so that
   each of the other checks is seen to refuse by itself */
describe('each check refuses by itself', () => {
  let real: ReturnType<typeof setAppsWords> = null
  beforeEach(() => { madeUpOnPurpose(/made up/); real = setAppsWords((env, row) => row.lbl === 'Ranger · made up' || !!real?.(env, row)) })
  afterEach(() => { setConflictChecker(null); setAppsWords(real) })
  const slipIn = (more: LineAt & { pid?: string }, press: () => unknown, as?: string, name?: string) => {
    let asked: string | null | undefined, done = false
    setConflictChecker(() => {
      const env = activeEnvelope()
      if (done || !env || String(env.type).startsWith('elog')) return null
      done = true
      const row = { sect: 'abs', sub: P, itype: 'LL', iid: String(leave()?.iid ?? ''), date: D(16), end: D(17), ...more } as LineAt
      const me = HOOKS.whoamiId, called = HOOKS.whoami
      if (as) HOOKS.whoamiId = () => as
      if (name) HOOKS.whoami = () => name
      try { logAction(null, 'Ranger · made up', { ...row, unit: 'u149' }) } finally { HOOKS.whoamiId = me; HOOKS.whoami = called }
      asked = elogWriteProblem(env.actor, 'elog:made.up', { pid: as ?? P, who: name ?? 'Ranger', di: null, lbl: 'Ranger · made up', ...row, u: 'u149' }, env)
      return null
    })
    press()
    setConflictChecker(null)
    expect(done, 'his change ran').toBe(true)
    return { writer: kept(/made up/).some(r => r[0] === 'u149'), guard: asked === null }
  }
  const reword = () => expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true)
  const OUT = { writer: false, guard: false }
  it('spoiled in nothing: let in, by both', () => { three(); expect(slipIn({}, reword)).toEqual({ writer: true, guard: true }) })
  it.each<[string, LineAt]>([
    ['1: about a day, not an absence', { sect: 'day' }],
    ['1: at a place of the schedule', { key: 'dn:0.0' }],
    ['1: about his posting', { fld: 'posting' }],
    ['1: about a figure of his', { fld: 'balance' }],
    ['1: an Undo’s', { rv: 'undo', steps: ['x.s1'] }],
    ['1: about an input as a whole', { all: 1 }],
    ['1: with a list of days', { days: [D(16)] }],
    ['2: about another man', { sub: 'prowler' }],
    ['3: on a day that is 142’s', { date: D(15), end: D(15) }],
    ['3: on 142’s last day and 149’s first', { date: D(15), end: D(16) }],
    ['3: its outer days 142’s, its exact ones not', { date: D(15), end: D(17), runs: [[D(16), D(17)]] }],
    ['4: on a day he changed nothing of', { date: D(17), end: D(18) }],
    ['4: it left a day he changed nothing of', { wdate: D(20), wend: D(20) }],
    ['4: naming an input the change did not touch', { iids: ['someone-else', 'another'] }],
  ])('%s', (_what, more) => { three(); expect(slipIn(more, reword)).toEqual(OUT) })
  it('2: made under another man’s name', () => { three(); expect(slipIn({}, reword, 'prowler')).toEqual(OUT) })
  it('3: the days are past: he is 149’s now, and the line is for 142', () => {
    three()
    pastMidnight()
    let asked: string | null | undefined
    setConflictChecker(() => { const env = activeEnvelope(); if (asked === undefined && env) asked = elogWriteProblem(env.actor, 'elog:made.up', { sect: 'abs', sub: P, pid: P, who: 'Ranger', lbl: 'Ranger · made up', di: null, iid: leave().iid, date: D(15), u: 'u142' }, env); return null })
    reword()
    expect(asked).toMatch(/another squadron/)
  })
  const meeting = (men: string[]) => world(() => expect(writeInputs(() => { INPUTS.push({ iid: 'm', people: men.map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, type: 'Meeting', remarks: 'Trip' } as any) })).toBe(true))
  it('4: his change is to a meeting of his alone on those days: let in (D4512)', () => {
    meeting([P])
    expect(slipIn({ iid: 'm', itype: 'Meeting' }, () => expect(writeInputs(() => { INPUTS.find(x => x.iid === 'm')!.remarks = 'Private' })).toBe(true))).toEqual({ writer: true, guard: true })
  })
  it('4: his change is to a meeting he shares, on those days', () => {
    meeting([P, 'prowler'])
    const m = INPUTS.find(x => x.iid === 'm') as any
    expect(slipIn({ iid: 'm', itype: 'Meeting' }, () => expect(commitInput(m, draftOf(m), ['prowler'])).toBe(true))).toEqual(OUT)
  })
  it('5: in words the app did not say', () => { three(); setAppsWords(real); expect(slipIn({}, reword)).toEqual(OUT) })
  it('2: under a name that is not his', () => { three(); expect(slipIn({}, reword, undefined, 'Kestrel')).toEqual(OUT) })
  it('4: his leave stands on those days, and his change is to another', () => {
    world(() => {
      expect(placeApproved(at(16, 17), 'LL', { remarks: 'Trip' }).approved).toBe(2)
      expect(placeApproved(at(22), 'OL', { remarks: 'Home' }).approved).toBe(1)
    })
    const other = leaveInputsAt(P, D(22))[0]!
    expect(slipIn({}, () => expect(setLeaveRemarks(other, 'Private', P)).toBe(true))).toEqual(OUT)
  })
  it('outside any change of his: not let in', () => {
    three()
    logAction(null, 'Ranger · made up', { sect: 'abs', sub: P, itype: 'LL', iid: leave().iid, date: D(16), end: D(17), unit: 'u149' })
    expect(kept(/made up/).map(r => r[0])).toEqual(['u142'])
    expect(elogWriteProblem({ role: 'member', personId: P, id: 'acus' } as any, 'elog:made.up', { sect: 'abs', sub: P, pid: P, di: null, date: D(16), u: 'u149' }, null)).toMatch(/another squadron/)
  })
  it('it opens nothing else: an old line of 149’s is not his to rewrite or delete, even in the middle of his change', () => {
    three()
    store.set('elog:old.1', { t: 1, who: 'Kestrel', pid: 'kes9', u: 'u149', sect: 'abs', sub: P, date: D(16), lbl: 'old', lineId: 'old.1', seq: 1 } as any)
    const asked: unknown[] = []
    setConflictChecker(() => {
      const env = activeEnvelope()
      if (env && !asked.length) for (const v of [null, { sect: 'abs', sub: P, pid: P, di: null, iid: leave().iid, date: D(16), end: D(17), u: 'u149' }]) asked.push(elogWriteProblem(env.actor, 'elog:old.1', v, env))
      return null
    })
    reword()
    expect(asked).toEqual([expect.stringMatching(/another squadron/), expect.stringMatching(/another squadron/)])
  })
})
