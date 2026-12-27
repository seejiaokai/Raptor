// @vitest-environment jsdom
/* D4240. The decision to keep the work belongs to the outer command. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CmdRefused, setConflictChecker } from '../../command'
import { INPUTS } from '../../engine/inputs'
import { setSession } from '../../state/auth'
import { initStore as initApp } from '../../state/store'
import { installGlobalUndo } from '../../state/undo-wire'
import { setLeaveRemarks } from '../../ui/inputedit'
import { globalUndo } from '../../undo'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import { leaveInputAt, wireLeaveWarSync } from '../sync'
import { projectPeople } from './raptorRoster'
import { memoryBackend } from './storage'
import {
  awardsOnDay, clearCommandOf, initStore, inOneWarCommand, lwHistInit, placeApproved, recordsAt,
  setCell, setDayAward, setPeople, setRemarksOn, setRole, warPress,
} from './store'

const original = JSON.stringify(INPUTS)
const personId = 'dusk', date = '2026-02-10'
const cells = [{ personId, date }]
const read = () => [recordsAt(personId, date).find(r => r.kind === 'request')?.remarks, leaveInputAt(personId, date)?.remarks]
const steps = () => _timelineEntries().length
beforeEach(() => {
  setSession({ user: 'ad', role: 'admin' })
  initApp()
  initStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline()
  lwHistInit()
  installGlobalUndo()
  setRole('admin')
  expect(placeApproved(cells, 'LL*', { remarks: 'Trip' }).approved).toBe(1)
  expect(setCell(personId, date, '*OL', { remarks: 'Visit' })).toBe(true)
})
afterEach(() => {
  setConflictChecker(null)
  _resetTimeline()
  setSession(null)
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(original))
  vi.restoreAllMocks()
})

function writeBoth() {
  setRemarksOn(cells, { remarks: 'Private' })
  setLeaveRemarks(leaveInputAt(personId, date)!, 'Private', personId)
  return read()
}

it('saves both edits, returning the work’s result and one Undo', () => {
  const n = steps()
  expect(warPress('lw.reqmeta', writeBoth)).toEqual({ saved: true, out: ['Private', 'Private'] })
  expect(read()).toEqual(['Private', 'Private'])
  expect(steps() - n).toBe(1)
  expect(globalUndo().ok).toBe(true)
  expect(read()).toEqual(['Visit', 'Trip'])
})

it('nothing done returns the result but rolls back both edits with no step', () => {
  const n = steps()
  expect(warPress('lw.reqmeta', writeBoth, () => true)).toEqual({ saved: false, why: 'nothing', out: ['Private', 'Private'] })
  expect(read()).toEqual(['Visit', 'Trip'])
  expect(steps()).toBe(n)
})

it('a final conflict carries the refusal and discards both edits', () => {
  const n = steps()
  setConflictChecker(() => 'Someone changed this first')
  expect(warPress('lw.reqmeta', writeBoth)).toEqual({
    saved: false, why: 'refused', reason: 'conflict', message: 'Someone changed this first',
  })
  expect(read()).toEqual(['Visit', 'Trip'])
  expect(steps()).toBe(n)
})

it.each([new CmdRefused('Leave changed'), new Error('Unexpected error')])('work throws $message before it can return', error => {
  const n = steps()
  const refused = error instanceof CmdRefused
  const report = vi.spyOn(console, 'error')
  const answer = warPress('lw.reqmeta', () => {
    writeBoth()
    throw error
  })
  expect(answer).toEqual({ saved: false, why: 'refused', reason: refused ? 'refused' : 'invalid', message: error.message })
  if (!refused) expect(report).toHaveBeenCalledWith('[commit] reducer threw (rolled back)', error)
  expect(read()).toEqual(['Visit', 'Trip'])
  expect(steps()).toBe(n)
})

it('joined to a running command, nothing does not throw or cancel the parent', () => {
  const n = steps()
  const answer = inOneWarCommand('lw.reqmeta', () => {
    const result = warPress('lw.reqmeta', () => 0, out => out === 0)
    writeBoth()
    return result
  })
  expect(answer).toEqual({ saved: false, why: 'nothing', out: 0 })
  expect(read()).toEqual(['Private', 'Private'])
  expect(steps() - n).toBe(1)
})

it('D260 only an award named at confirmation makes Delete an award command', () => {
  expect(clearCommandOf(cells)).toBe('lw.edit')
  expect(setDayAward(personId, date, 1)).toBeNull()
  expect(clearCommandOf(cells, [])).toBe('lw.edit')
  expect(clearCommandOf(cells)).toBe('lw.clear')
  expect(clearCommandOf(cells, [awardsOnDay(personId, date)[0]!.id])).toBe('lw.clear')
})
