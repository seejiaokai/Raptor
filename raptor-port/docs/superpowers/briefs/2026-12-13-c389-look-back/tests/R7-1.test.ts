// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { entryOf, idsOf, INPUTS } from '../engine/inputs'
import { mayEditInput, membersFileOn } from '../state/perms'
import { setPage } from '../state/store'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { InputEditor } from '../ui/InputWindow'
import { setInpEdit } from '../ui/pops'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()

it('D755, D763 — the scheduler adds the filer to a group, so he may leave but cannot delete it for all', async () => {
  const draft = { type: 'Meeting', start: '2026-10-13', end: '', allday: false, half: '',
    sTime: '09:00', eTime: '10:00', remarks: 'R7 shared meeting', sans: null, docIds: [] }
  const original = ['rocky', 'casper']
  const group = [...original, PID.ranger]
  const withdrawal = { ...draft, start: '2026-10-14', remarks: 'R7 withdrawal' }
  const meeting = () => INPUTS.find(r => r.remarks === draft.remarks)
  const other = () => INPUTS.find(r => r.remarks === withdrawal.remarks)

  // Control: the only person expands a meeting filed for him by the scheduler.
  signInAs('saber')
  const solo = { ...draft, start: '2026-10-12', remarks: 'R7 solo' }
  expect(commitInput(null, solo, [PID.ranger])).toBe(true)
  const own = () => INPUTS.find(r => r.remarks === solo.remarks)
  signInAs('ranger')
  expect(membersFileOn()).toBe(true)
  expect(commitInput(own(), draftOf(own()), [PID.ranger, 'rocky'])).toBe(true)
  expect(mayEditInput(own())).toBe(true)

  // Separate meetings let us check both actions even if the first deletes the entire record.
  expect(commitInput(null, withdrawal, original)).toBe(true)
  expect(commitInput(null, draft, original)).toBe(true)
  expect(idsOf(meeting())).toEqual(original)
  signInAs('saber')
  expect(commitInput(other(), draftOf(other()), group)).toBe(true)
  expect(commitInput(meeting(), draftOf(meeting()), group)).toBe(true)
  signInAs('ranger')
  expect(meeting().by).toBe(PID.ranger)
  expect(idsOf(meeting())).toEqual(group)
  expect(entryOf(meeting(), PID.ranger).by).toBe(PID.saber)

  setPage('inputs')
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  try {
    setInpEdit(meeting())
    await act(async () => { root.render(createElement(InputEditor)) })
    const win = document.querySelector('#inpEditPop')!
    expect(win).toBeTruthy()
    expect.soft(!!win.querySelector('[data-testid="inped-ro"]'), 'read-only window').toBe(true)
    expect.soft(!!win.querySelector('#inpEditSave, #inpEditDel'), 'Save or Delete for everyone offered').toBe(false)
  } finally {
    await act(async () => { root.unmount(); setInpEdit(null) })
    host.remove()
  }
  const deleted = removeInput(meeting())
  expect.soft(deleted, 'member deletion for everyone succeeded').toBe(false)
  expect.soft(meeting() && idsOf(meeting()), 'people left after deletion attempt').toEqual(group)

  expect(idsOf(other())).toEqual(group)
  expect(commitInput(other(), draftOf(other()), original)).toBe(true)
  expect(idsOf(other())).toEqual(original)
})
