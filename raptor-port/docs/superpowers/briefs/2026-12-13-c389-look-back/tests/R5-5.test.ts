// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import {
  $, app, C, chartEdit, doing, goTracker, guardTeardown, press, settle, tid, topPick, typeIn,
} from '../test-support/msq-guard-testkit'
import { fileFor, tapLine } from '../test-support/msq-guard-drops-kit'
import { INPUTS, inpById } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { allNoticesFor, noticesFor, NOTICES } from '../state/notices'
import { isUnread } from '../state/noticeseen'
import { BUG_CATS } from '../state/reports-model'
import { writeInputs } from '../state/store'
import { CURPAGE } from '../state/view'
import { trackerAsking } from '../tracker/role.js'
import { INPEDIT, setInpEdit } from '../ui/pops'
import { globalUndo } from '../undo/timeline'

withThird()
afterEach(guardTeardown)

// Capture the other admin's real edit and Undo before mounting the reader's app.
// Deliver just the affected records, never the writer's own page navigation.
async function incoming(day: string) {
  const { iid } = await fileFor(PID.hunter, 'Training', day)
  const remarks = `New time for ${day}`
  expect(writeInputs(() => { inpById(iid).remarks = remarks })).toBe(true)
  const changed = { ...inpById(iid) }
  const line = noticesFor(PID.hunter).find(n => n.iid === iid && n.by === PID.saber && n.what.some(p => p.k === 'rmk'))!
  expect(line).toMatchObject({ to: PID.hunter, u: 'u142' })
  expect(globalUndo()).toMatchObject({ ok: true })
  const restored = { ...inpById(iid) }
  expect(restored).toMatchObject({ iid, remarks: '' })
  expect(allNoticesFor(PID.hunter).some(n => n.id === line.id)).toBe(false)
  return { iid, line, changed, restored }
}

it('D1693, D1699, D2437, D3349 — withdrawing an unread line cancels its waiting tap and keeps the work on 149', async () => {
  signInAs('saber')
  const updates = [
    ['Discard them', await incoming('2026-07-23')],
    ['Save them', await incoming('2026-07-27')],
    ['Discard', await incoming('2026-07-30')],
  ] as const
  await app('hunter')
  const report = 'The bell rang twice'
  const fields = () => [($('#bugCat') as HTMLSelectElement | null)?.value, ($('#bugText') as HTMLTextAreaElement | null)?.value]
  for (const [answer, { iid, line, changed, restored }] of updates) {
    const help = answer === 'Discard'
    expect(UNIT).toBe('u142')
    await doing(() => {
      INPUTS[INPUTS.indexOf(inpById(iid))] = changed
      NOTICES.push(line)
    })
    await topPick('u149')
    expect(UNIT).toBe('u149')
    if (help) {
      await press($('#topnav a[data-page="help"]'), 'Help')
      await typeIn('#bugCat', BUG_CATS[1])
      await typeIn('#bugText', report)
      expect(fields()).toEqual([BUG_CATS[1], report])
    } else {
      await goTracker()
      await chartEdit()
    }
    const chart = help ? null : JSON.stringify(C.SYL)
    await tapLine(line)
    const question = () => help ? tid('discard-card')?.textContent : C.dlg?.msg
    const words = help ? 'Report a problem' : 'Save them before switching to 142?'
    await vi.waitFor(() => expect(question()).toContain(words))
    expect(isUnread(line)).toBe(true)
    expect(inpById(iid).remarks).toBe(changed.remarks)
    expect(noticesFor(PID.hunter)).toContain(line)
    await doing(() => {
      INPUTS[INPUTS.indexOf(inpById(iid))] = restored
      NOTICES.splice(NOTICES.indexOf(line), 1)
    })
    expect(allNoticesFor(PID.hunter).some(n => n.id === line.id), 'withdrawn').toBe(false)
    expect(inpById(iid)).toMatchObject({ iid, remarks: '' })
    expect(line.to).toBe(PID.hunter)
    expect(question()).toContain(words)
    expect(UNIT).toBe('u149')
    expect(CURPAGE).toBe(help ? 'help' : 'tracker')
    expect(INPEDIT).toBeNull()
    await press(help ? tid('discard-go') : $(answer === 'Save them' ? '#dlgOk' : '#dlgAlt'), answer)
    if (!help) {
      await vi.waitFor(() => expect(trackerAsking()).toBe(false))
      await act(async () => { await C.whenUnitSettled(); await C.whenLoaded() })
      await settle()
    }
    expect.soft(UNIT, `${answer} after withdrawal`).toBe('u149')
    expect.soft(INPEDIT?.iid, 'no input opened').toBeUndefined()
    if (help) {
      expect.soft(CURPAGE, 'keep the report open').toBe('help')
      expect.soft(fields()).toEqual([BUG_CATS[1], report])
    } else {
      expect.soft(CURPAGE, answer).toBe('tracker')
      expect.soft(C.sylDirty, `${answer} must leave the chart unsaved`).toBe(true)
      expect.soft(JSON.stringify(C.SYL) === chart, 'keep the edit').toBe(true)
      // Reset only after recording the outcome, ready for the next answer.
      if (C.sylDirty) await act(async () => { await C.saveChangesClick() })
      await doing(() => setInpEdit(null))
      if (UNIT !== 'u142') await topPick('u142')
    }
  }
})
