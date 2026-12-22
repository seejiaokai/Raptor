// @vitest-environment jsdom
/* WHERE AN UNDO'S OR A REDO'S OWN LINE IS TOLD (D263, D3461; round 15, 23 Dec 26): on the days the step's own lines were on, in
   each squadron that was told of the step, and on nothing else. It was told on every day of every record the step touched, so
   Monday's leave showed an Undo when only Tuesday had been joined to it. */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { leaveInputsAt } from '../leavewar/sync'
import { placeApproved, setBidStates, setCell } from '../leavewar/state/store'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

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
  it('a bid placed tells nothing, and its Undo is told on its day, as it always was', () => {
    signInAs('saber')
    wipe()
    expect(setCell(P, D(20), 'LL')).toBe(true)
    elogFlush()
    expect(ELOG.rows).toEqual([])
    undo()
    expect(kept('undo')).toEqual([['u142', [20]]])
  })
})
