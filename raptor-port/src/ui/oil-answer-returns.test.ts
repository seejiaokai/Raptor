// @vitest-environment jsdom
/* A DUTY MOVED TO SUNDAY AND BACK KEEPS SATURDAY'S YES.
   The look-back's own test (R1-7), cured before the look-back's fixes by the multi-squadron build and kept as it was saved.
   (docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md, "still there on `main`"). */
import { expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { commitChipMove } from '../ui/caldrag'
import { InputEditor } from '../ui/InputWindow'
import { setInpEdit } from '../ui/pops'
import { OilWait } from '../ui/OilWaitSheet'
import { OILWAIT, setPage } from '../state/view'
import { oilDayFigures } from '../ui/oilmode'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()
async function press(id: string) {
  const button = document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)
  expect(button, id).toBeTruthy()
  await act(async () => { button!.click() })
}

it('D731 choice 7 — moving a duty to Sunday and answering No keeps Saturday’s Yes for the return', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  signInAs('hunter')
  setPage('inputs')
  const sat = '2026-07-18', sun = '2026-07-19'
  const draft = draftOf({ person: 'bane', type: 'Duty', title: 'Weekend duty', date: 'Jul 18',
    yr: 2026, allday: false, s: 540, e: 780, remarks: '' })
  expect(commitInput(null, draft, ['bane'], { oil: { [sat]: 0.5 } })).toBe(true)
  const live = () => INPUTS.find(r => r.title === draft.title)!
  const entry = { kind: 'input', iid: live().iid }
  expect(oilDayFigures(5).bane).toBe('HO')
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    // Edit the date in the input window first, then Undo to start the calendar move from the same Saturday.
    setInpEdit(live())
    await act(async () => { root.render(createElement(InputEditor)) })
    await act(async () => { document.querySelector<HTMLElement>(`#inpEdCal [data-iso="${sun}"]`)!.click() })
    await act(async () => { document.getElementById('inpEditSave')!.click() })
    await press('oil-no')
    await press('oilconf-save')
    expect(live().date).toBe('Jul 19')
    expect(live().oil?.[sun]).toBe(0)
    expect.soft(live().oil?.[sat], 'input window — Saturday Yes after Sunday No').toBe(0.5)
    await act(async () => { root.render(null) })
    expect(globalUndo().ok).toBe(true)
    expect(live().date).toBe('Jul 18')
    expect(live().oil).toEqual({ [sat]: 0.5 })

    commitChipMove(entry, sat, sun)
    expect(OILWAIT).toBeTruthy()
    await act(async () => { root.render(createElement(OilWait)) })
    await press('oil-no')
    await press('oilconf-save')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
  expect(live().date).toBe('Jul 19')
  expect(live().oil?.[sun]).toBe(0)
  expect.soft(live().oil?.[sat], 'Saturday Yes after Sunday No').toBe(0.5)
  expect([oilDayFigures(5).bane, oilDayFigures(6).bane]).toEqual([undefined, undefined])
  expect(globalUndo().ok).toBe(true)
  expect(live().oil).toEqual({ [sat]: 0.5 })
  expect(globalRedo().ok).toBe(true)
  expect.soft(live().oil, 'both answers after Redo').toEqual({ [sat]: 0.5, [sun]: 0 })
  commitChipMove(entry, sun, sat)
  expect.soft(!!OILWAIT, 'asked again on returning to Saturday').toBe(false)
  expect.soft(live().date).toBe('Jul 18')
  expect(oilDayFigures(5).bane).toBe('HO')
})
