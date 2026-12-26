// @vitest-environment jsdom
/* WHERE AN UNDO'S OR A REDO'S OWN LINE IS TOLD (D263, D3461; round 15, 23 Dec 26): on the days the step's own lines were on, in
   each squadron that was told of the step, and on nothing else. It was told on every day of every record the step touched, so
   Monday's leave showed an Undo when only Tuesday had been joined to it; and once its man had changed squadron, his Undo went
   to the new one and the old one still counted what he had taken back. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { moveMan, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, onCommit, setConflictChecker } from '../command'
import { ELOG, elogClear, elogFlush, logAction, rowTouches } from '../engine/editlog'
import { HOOKS, store } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { leaveInputsAt } from '../leavewar/sync'
import { placeApproved, setBidStates, setCell } from '../leavewar/state/store'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { commitInputsProjection } from './sched-commit'
import { enterSquadron, writeInputs } from './store'
import { reversalWords } from './changelines'
import { applyingRestore, _asking } from '../undo/timeline'
import { madeUpOnPurpose } from '../testing/history-rule'

useMsqWorld()
const P = 'bane'
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
/* every line kept, whichever squadron's: its squadron, its sort or its words, and the days of 13 to 31 Jul it is on */
const kept = (want: 'undo' | 'redo' | RegExp) => store.keys('elog:').map(k => store.get(k, null) as any)
  .filter(r => r && typeof r === 'object' && r.lbl && (want instanceof RegExp ? want.test(r.lbl) : r.rv === want))
  .map(r => [r.u, Array.from({ length: 19 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
const undo = () => { expect(globalUndo().ok).toBe(true); elogFlush() }
const redo = () => { expect(globalRedo().ok).toBe(true); elogFlush() }

describe('on the days the step was told on', () => {
  it('a day joined to the leave before it: that day alone, each time it is undone and redone', () => {
    signInAs('saber')
    expect(placeApproved(at(20), 'LL').approved).toBe(1)
    expect(setCell(P, D(21), 'LL')).toBe(true)
    wipe()
    expect(setBidStates(at(21), 'approved').decided).toBe(1)
    expect(leaveInputsAt(P, D(20))[0]!.iid).toBe(leaveInputsAt(P, D(21))[0]!.iid)
    undo(); redo(); undo()
    expect(kept('undo')).toEqual([['u142', [21]], ['u142', [21]]])
    expect(kept('redo')).toEqual([['u142', [21]]])
  })
  it('one line about two leaves: neither the day between them nor a line for it', () => {
    signInAs('saber')
    for (const n of [20, 22]) expect(placeApproved(at(n), 'LL', { remarks: 'Trip' }).approved).toBe(1)
    wipe()
    expect(writeInputs(() => { for (const x of INPUTS) if (x.type === 'LL' && x.remarks === 'Trip') x.remarks = 'Private' })).toBe(true)
    undo()
    expect(kept('undo').flatMap(x => x[1])).toEqual([20, 22])
  })
  it('a leave moved: the days it left and the days it reached', () => {
    signInAs('saber')
    expect(placeApproved(at(20), 'LL').approved).toBe(1)
    const r = leaveInputsAt(P, D(20))[0]! as any
    wipe()
    expect(commitInput(r, { ...draftOf(r), start: D(27), end: D(27) }, [P])).toBe(true)
    undo()
    expect(kept('undo').flatMap(x => x[1])).toEqual([20, 27])
  })
  /* TURNED OVER by his D4435 (23 Dec 26): the Undo was told by itself, of a bid "Changes" had never listed */
  it('a bid placed tells nothing, nor does its Undo, nor its Redo (D4435)', () => {
    signInAs('saber')
    wipe()
    expect(setCell(P, D(20), 'LL')).toBe(true)
    elogFlush()
    expect(ELOG.rows).toEqual([])
    undo()
    expect(kept('undo')).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect(kept('redo')).toEqual([])
  })
  it('a waiting bid deleted is told, and so is its Undo: only the placing is left out', () => {
    signInAs('saber')
    expect(setCell(P, D(20), 'LL')).toBe(true)
    wipe()
    expect(setCell(P, D(20), '')).toBe(true)
    undo()
    expect(kept('undo')).toEqual([['u142', [20]]])
  })
})

/* Ranger (142's member) changes his own leave of 15 to 17 Jul on the 15th; at midnight he is 149's. The change is told in 142
   on the 15th and in 149 on the 16th and 17th (D4512), so what must still reach 142 after midnight is the 15th's */
describe('where the step was told, though its man has changed squadron since', () => {
  afterEach(() => { setConflictChecker(null); vi.restoreAllMocks() })
  const hisOwn = () => {
    signInAs('saber')
    expect(placeApproved(at(15, 16, 17), 'LL', { remarks: 'Trip' }).approved).toBe(3)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    signInAs('ranger')
    wipe()
    expect(setLeaveRemarks(leaveInputsAt(P, D(15))[0]!, 'Private', P)).toBe(true)
    elogFlush()
    expect(kept(/ · remarks$/).sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
    return ELOG.rows.find(r => r.step)!.step!
  }
  /* (looked up among the inputs: past midnight the war on screen is 149's) */
  const leave = (): any => INPUTS.find(x => x.type === 'LL' && holds(x, P) && ['Trip', 'Private', 'Family'].includes(String(x.remarks)))!
  /* a line somebody made up, given while the next command that is not the history's own runs: found again by the name it was
     given under. Its words are the real line's, unless the case says others (`words`) */
  const madeUp = (more: object) => ({ sect: 'day', unit: 'u142', rv: 'undo', ...more }) as any
  const slipIn = (more: object, as?: string, words?: string) => {
    let done = false
    madeUpOnPurpose()
    setConflictChecker(() => {
      /* (the save gate is asked first, the restore run and put back whole: the line waits for the real one) */
      if (done || _asking() || String(activeEnvelope()?.type).startsWith('elog')) return null
      done = true
      const me = HOOKS.whoamiId, name = HOOKS.whoami, step = applyingRestore(activeEnvelope()!)
      if (as) HOOKS.whoamiId = () => as
      HOOKS.whoami = () => 'made up'
      try { logAction(null, words ?? reversalWords(step?.entry.label, 'undo'), madeUp(more)) } finally { HOOKS.whoamiId = me; HOOKS.whoami = name }
      return null
    })
    return () => { setConflictChecker(null); expect(done).toBe(true); elogFlush(); return keptBy('made up').filter(x => x[0] === 'u142') }
  }
  const keptBy = (who: string) => (store.keys('elog:').map(k => store.get(k, null)) as any[]).filter(r => r?.who === who)
    .map(r => [r.u, Array.from({ length: 19 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])

  it('his Undo, and his Redo, after midnight: with the change, each squadron on its own days', () => {
    hisOwn()
    pastMidnight()
    undo(); redo()
    expect(kept('undo').sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
    expect(kept('redo').sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
  })
  it('two lines of one step, the 15th’s and the two days’ after it: an Undo beside each', () => {
    signInAs('saber')
    expect(placeApproved(at(15), 'LL', { remarks: 'Trip' }).approved).toBe(1)
    expect(placeApproved(at(16, 17), 'LL', { remarks: 'Dentist' }).approved).toBe(2)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    signInAs('ranger')
    wipe()
    expect(writeInputs(() => { for (const x of INPUTS) if (x.remarks === 'Trip' || x.remarks === 'Dentist') x.remarks = 'Private' })).toBe(true)
    elogFlush()
    expect(kept(/ · remarks$/).sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
    pastMidnight()
    undo()
    expect(kept('undo').sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
  })
  it('a line made up outside any command is not let in', () => {
    const step = hisOwn()
    pastMidnight()
    logAction(null, 'Undo — made up', madeUp({ date: D(15), end: D(15), steps: [step] }))
    elogFlush()
    expect(kept(/made up/).filter(x => x[0] === 'u142')).toEqual([])
  })
  it('nor inside a change of his own', () => {
    const step = hisOwn()
    pastMidnight()
    const got = slipIn({ date: D(15), end: D(15), steps: [step] })
    expect(setLeaveRemarks(leave(), 'Family', P)).toBe(true)
    expect(got()).toEqual([])
  })
  it.each([
    ['on the step’s own day there: the one that is let in', {}, [15]],
    ['on other days', { date: D(20), end: D(31) }, null],
    ['on a day more than the step’s there', { end: D(16) }, null],
    ['of no step', { steps: [] }, null],
    ['of another step', { steps: ['x.s1'] }, null],
    ['about a man', { sub: 'prowler' }, null],
    ['about an input', { iid: 'i1' }, null],
    ['about a place of the schedule', { key: 'dn:0.0' }, null],
    ['that is no Undo’s', { rv: undefined }, null],
    ['with an old value in it', { from: 'Trip' }, null],
    ['with a new value in it', { to: 'Ranger is on leave' }, null],
    ['of a kind of input', { itype: 'LL' }, null],
    ['with an input’s title', { iname: 'Dentist' }, null],
    ['about an absence', { sect: 'abs' }, null],
  ] as const)('inside his real Undo, a line %s', (_what, more, days) => {
    const step = hisOwn()
    pastMidnight()
    const got = slipIn({ date: D(15), end: D(15), steps: [step], ...more })
    undo()
    expect(got()).toEqual(days ? [['u142', days]] : [])
    expect(kept('undo').filter(x => x[0] === 'u142').length).toBe(days ? 2 : 1)
  })
  it('inside his real Undo, a line in words of its own', () => {
    const step = hisOwn()
    pastMidnight()
    const got = slipIn({ date: D(15), end: D(15), steps: [step] }, undefined, 'Undo — Ranger was at the dentist')
    undo()
    expect(got()).toEqual([])
  })
  /* (found by the security read of 23 Dec 26: the later change was told in 149 alone, and naming it beside the earlier one let a
     line of 142's in, for a change that stands) */
  it('inside a real Undo of a change told in 149 alone, a line for 142 that names an earlier change as well, which stands', () => {
    const earlier = hisOwn()
    pastMidnight()
    expect(commitInput(null, draftOf({ person: P, type: 'Meeting', date: 'Jul 17', yr: 2026, allday: true, remarks: 'Old' } as any), [P])).toBe(true)
    elogFlush()
    const later = (store.keys('elog:').map(k => store.get(k, null)) as any[]).find(r => r?.step && r.step !== earlier)!
    expect(later.u).toBe('u149')
    const got = slipIn({ date: D(15), end: D(15), steps: [later.step, earlier] })
    undo()
    expect(leave().remarks, 'the earlier change stands').toBe('Private')
    expect(got()).toEqual([])
  })
  /* (the other step was told in 142 on those very days, so only its not being the one taken back keeps the line out) */
  it('inside his real Undo, a line of an earlier change of his, told in 142 on the same days, which stands', () => {
    const earlier = hisOwn()
    expect(setLeaveRemarks(leave(), 'Family', P)).toBe(true)
    pastMidnight()
    const got = slipIn({ date: D(15), end: D(15), steps: [earlier] })
    undo()
    expect(leave().remarks).toBe('Private')
    expect(got()).toEqual([])
    expect(kept('undo').filter(x => x[0] === 'u142')).toEqual([['u142', [15]]])
  })
  it('inside his real Undo, a line under another man’s name', () => {
    const step = hisOwn()
    pastMidnight()
    const got = slipIn({ date: D(15), end: D(15), steps: [step] }, 'prowler')
    undo()
    expect(got()).toEqual([])
  })
  it('inside a real Undo of a change told in 149 alone, a line for 142', () => {
    hisOwn()
    pastMidnight()
    signInAs('ranger'); wipe()
    expect(commitInput(null, draftOf({ person: P, type: 'Meeting', date: 'Jul 17', yr: 2026, allday: true, remarks: 'Old' } as any), [P])).toBe(true)
    elogFlush()
    const step = (store.keys('elog:').map(k => store.get(k, null)) as any[]).find(r => r?.step)!.step
    expect(new Set(kept(/./).map(x => x[0]))).toEqual(new Set(['u149']))
    const got = slipIn({ date: D(15), end: D(17), steps: [step] })
    undo()
    expect(got()).toEqual([])
    expect(new Set(kept('undo').map(x => x[0]))).toEqual(new Set(['u149']))
  })
  it('an Undo that is refused leaves no line', () => {
    hisOwn()
    pastMidnight()
    setConflictChecker(() => (_asking() ? null : 'Changed by somebody else'))   // (refused at the restore itself, not when the save gate is asked before it)
    expect(globalUndo().ok).toBe(false)
    setConflictChecker(null)
    elogFlush()
    expect([kept('undo'), leave().remarks]).toEqual([[], 'Private'])
    undo()
    expect(kept('undo').sort()).toEqual([['u142', [15]], ['u149', [16, 17]]])
  })
  /* (a change of the app's own that his press woke is folded into his step: its line, on the 14th, is the step's as well) */
  it('a step the app added a change of its own to: one Undo, on the days of both', () => {
    signInAs('saber')
    expect(placeApproved(at(15, 16, 17), 'LL', { remarks: 'Trip' }).approved).toBe(3)
    expect(writeInputs(() => { INPUTS.push({ iid: 'other', people: [{ p: P }], date: 'Jul 14', yr: 2026, allday: true, type: 'Meeting', remarks: 'Old' } as any) })).toBe(true)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    signInAs('ranger')
    wipe()
    let woken = false
    const off = onCommit(env => {
      if (woken || env.origin !== 'user' || !env.changes.some(c => c.collection === 'inputs')) return
      woken = true
      commitInputsProjection('test.follow', () => { (INPUTS.find(x => x.iid === 'other') as any).remarks = 'New'; logAction(null, 'Ranger · added by the app', { date: D(14), sect: 'abs', sub: P }) })
    })
    try { expect(setLeaveRemarks(leave(), 'Private', P)).toBe(true) } finally { off() }
    elogFlush()
    expect([woken, kept(/added by the app/)]).toEqual([true, [['u142', [14]]]])
    pastMidnight()
    undo()
    expect(kept('undo').sort()).toEqual([['u142', [14, 15]], ['u149', [16, 17]]])
    const row = (store.keys('elog:').map(k => store.get(k, null)) as any[]).find(r => r?.rv === 'undo')
    expect(row.steps).toHaveLength(2)
  })
  it('the squadron he is in now is told of its own days and nothing more', () => {
    hisOwn()
    pastMidnight()
    undo()
    signInAs('saber'); enterSquadron('u149')
    expect(ELOG.rows.filter(r => r.rv).map(r => [15, 16, 17].filter(n => rowTouches(r, D(n))))).toEqual([[16, 17]])
  })
})
