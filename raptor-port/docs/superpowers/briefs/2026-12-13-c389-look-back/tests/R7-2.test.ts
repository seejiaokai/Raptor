// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { idsOf, INPUTS, isLateInput, nowStamp } from '../engine/inputs'
import { SCHED_TYPES } from '../state/sched-commit'
import { writeInputsAs } from '../state/store'
import { lateShown, setLateOff } from '../state/view'
import { on, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalUndo } from '../undo'

useMsqWorld()

it('D1620, D1586, D763 — removing another person alone brings LATE back for a member edit', () => {
  on(14)
  signInAs('ranger')
  const all = [PID.ranger, 'rocky', 'casper']
  const remaining = all.slice(0, 2)
  const draft = { type: 'Meeting', start: '2026-07-15', end: '', allday: false, half: '',
    sTime: '14:00', eTime: '15:00', remarks: 'R7 late meeting', sans: null, docIds: [] }
  expect(commitInput(null, draft, all)).toBe(true)
  const meeting = () => INPUTS.find(r => r.remarks === draft.remarks)
  expect(isLateInput(meeting())).toBe(true)
  signInAs('saber')
  expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(meeting(), true) })).toBe(true)
  expect(meeting().lateOff).toBe(true)
  expect(lateShown(meeting())).toBe(false)

  on(15)
  const removeOne = () => {
    expect(commitInput(meeting(), draftOf(meeting()), remaining)).toBe(true)
    expect(idsOf(meeting())).toEqual(remaining)
    expect(isLateInput(meeting())).toBe(true)
  }
  signInAs('ranger')
  removeOne()
  const shownAfterMemberEdit = lateShown(meeting())
  const changedOn = meeting().mod
  expect(globalUndo().ok).toBe(true)
  expect(idsOf(meeting())).toEqual(all)
  expect(meeting().lateOff).toBe(true)
  expect(lateShown(meeting())).toBe(false)

  signInAs('saber')
  removeOne()
  expect(meeting().lateOff).toBe(true)
  expect(lateShown(meeting())).toBe(false)
  expect.soft(shownAfterMemberEdit, 'LATE visible after the filer removes another person').toBe(true)
  expect(changedOn, 'date of the member edit').toBe(nowStamp())
})
