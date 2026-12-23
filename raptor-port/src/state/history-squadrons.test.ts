// @vitest-environment jsdom
/* WHOSE HISTORY A LINE ABOUT AN ABSENCE IS IN, AND UNDER WHOM (D263, D2243; round 15, 23 Dec 26). Each squadron's history tells
   the days a man of the line is ITS man: the days the line reached by the people in it after the change, the days it left by
   the people in it before, each copy filed under a man who is that squadron's there. Ranger is 149's from Thu 16 Jul; Hunter
   stays 142's. */
import { describe, expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, lineRuns, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { movableRecords, moveRecords, recordsAt, setCell } from '../leavewar/state/store'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

useMsqWorld()
const RANGER = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const nums = (rs: ReadonlyArray<readonly [string, string]>) => rs.flatMap(([a, b]) => { const out: number[] = []; for (let n = +a.slice(8); n <= +b.slice(8); n++) out.push(n); return out })
/* a squadron's lines of one sort: whose, the days reached, the days left (kept only where they are not the same days) */
const told = (u: string, want: RegExp | 'undo' | 'redo') => {
  elogFlush(); enterSquadron(u)
  return ELOG.rows.filter((r: ELogRow) => (want instanceof RegExp ? !r.rv && want.test(r.lbl) : r.rv === want)).map(r => [r.sub, nums(lineRuns(r).now), nums(lineRuns(r).was)])
}
const days = (u: string, want: 'undo' | 'redo') => told(u, want).flatMap(x => x[1] as number[]).sort((a, b) => a - b)
/* an input of these men, 15 to 17 Jul unless it says otherwise; then Ranger's move is saved */
const world = (men: string[], more: object = {}) => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', type: 'LL', people: men.map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  wipe()
  return INPUTS.find(x => x.iid === 'own')! as any
}
const save = (r: any, change: object, men: string[]) => { expect(commitInput(r, { ...draftOf(r), ...change }, men)).toBe(true) }
const KINDS = ['Meeting', 'LL', 'CSE'] as const

describe('a leave across the move', () => {
  it('begun a day earlier: the dates’ line, its Undo and its Redo, each squadron on its own days', () => {
    const r = world([RANGER])
    save(r, { start: D(14) }, [RANGER])
    for (const f of [globalUndo, globalRedo]) expect(f().ok).toBe(true)
    expect(told('u142', / · dates$/)).toEqual([[RANGER, [14, 15], [15]]])
    expect([days('u142', 'undo'), days('u142', 'redo')]).toEqual([[14, 15], [14, 15]])
    expect(told('u149', / · dates$/)).toEqual([[RANGER, [16, 17], []]])
    expect([days('u149', 'undo'), days('u149', 'redo')]).toEqual([[16, 17], [16, 17]])
  })
  it('its times, and then the leave itself deleted: told in both', () => {
    const r = world([RANGER])
    save(r, { allday: false, half: 'am' }, [RANGER])
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) })).toBe(true)
    for (const [u, on] of [['u142', [15]], ['u149', [16, 17]]] as const) {
      expect(told(u, / · times$/), u).toEqual([[RANGER, on, []]])
      expect(told(u, / deleted · /), u).toEqual([[RANGER, on, []]])
    }
  })
})

describe('an input of Ranger and Hunter: Hunter is 142’s on all three days', () => {
  it.each(KINDS.flatMap(k => [[k, RANGER, HUNTER], [k, HUNTER, RANGER]] as const))('%s, %s listed before %s: 142 told all three, 149 the two that are Ranger’s, under Ranger', (type, a, b) => {
    const r = world([a, b], { type })
    save(r, { remarks: 'Private', start: D(14) }, [a, b])
    expect(told('u142', / · remarks$/)).toEqual([[a, [15, 16, 17], []]])
    expect(told('u142', / · dates$/)).toEqual([[a, [14, 15, 16, 17], [15, 16, 17]]])
    expect(told('u149', / · remarks$/)).toEqual([[RANGER, [16, 17], []]])
    expect(told('u149', / · dates$/)).toEqual([[RANGER, [16, 17], []]])
  })
})

describe('an input handed from Ranger to Hunter', () => {
  it.each(KINDS)('%s: 142 told it is Hunter’s, 149 told its man lost the days that were its own, and so its Undo', type => {
    const r = world([RANGER], { type })
    save(r, {}, [HUNTER])
    expect(globalUndo().ok).toBe(true)
    expect(told('u142', / · whose$/)).toEqual([[HUNTER, [15, 16, 17], [15]]])
    expect(days('u142', 'undo')).toEqual([15, 16, 17])
    expect(told('u149', / · whose$/)).toEqual([[RANGER, [16, 17], []]])
    expect(days('u149', 'undo')).toEqual([16, 17])
  })
})

describe('one man put in or taken out while the input changes', () => {
  it('put in as it moves from the 15th to the 16th: on the 16th alone', () => {
    const r = world([HUNTER], { type: 'Meeting', endDate: undefined })
    save(r, { start: D(16) }, [HUNTER, RANGER])
    expect(told('u142', / · added$/)).toEqual([])
    expect(told('u149', / · added$/)).toEqual([[RANGER, [16], []]])
  })
  it('taken out as it moves on and changes kind: on the days he had, by the name it had', () => {
    const r = world([HUNTER, RANGER], { type: 'Meeting', date: 'Jul 16' })
    save(r, { type: 'Training', start: D(20), end: D(21) }, [HUNTER])
    expect(told('u142', / · taken out$/)).toEqual([])
    expect(told('u149', / · taken out$/)).toEqual([[RANGER, [16, 17], []]])
    expect(ELOG.rows.filter(x => / · taken out$/.test(x.lbl)).map(x => [x.lbl, x.itype])).toEqual([['Ranger · Meeting 16 Jul–17 Jul · taken out', 'Meeting']])
  })
})


/* (Astra's finding 9: the war's own door takes a bid off a day that is 149's by now and lands it on one that is still 142's) */
it('a waiting bid moved from the 17th to the 15th: 142 told where it landed, 149 the day it left', () => {
  signInAs('saber')
  expect(setCell(RANGER, D(17), 'LL')).toBe(true)
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  wipe()
  expect(moveRecords(movableRecords([{ personId: RANGER, date: D(17) }]), -2)).toBe('moved')
  expect(recordsAt(RANGER, D(15)).filter(r => r.kind === 'request')).toHaveLength(1)
  expect(told('u142', /moved from/)).toEqual([[RANGER, [15], []]])
  expect(told('u149', /moved from/)).toEqual([[RANGER, [17], []]])
})
