// @vitest-environment jsdom
/* AN INPUT LONGER THAN 400 DAYS KEEPS ITS LAST OIL DAYS AND THE LEAVE IT TAKES.
   The look-back's own test (R1-5), cured before the look-back's fixes by the multi-squadron build and kept as it was saved,
   but for what the screen asks for now: `oilGate` who is on the input, the question what it was asked about.
   (docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md, "still there on `main`"). */
import { expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS, inputCoversDate } from '../engine/inputs'
import { dayApproved, setDayApproved, signOf } from '../engine/publish'
import { loadWeek } from '../state/store'
import { contribsOfInput, inputRowFor } from '../leavewar/absences'
import { balanceOf } from '../leavewar/engine/counters'
import { dayView } from '../leavewar/engine/dayview'
import { getState } from '../leavewar/state/store'
import { createOilPeriodFor, oilAskPlan, oilOpenOn, runOilPass } from '../leavewar/sync'
import { OilConfirm } from '../ui/OilConfirm'
import { commitInput, draftOf, oilGate } from '../ui/inputedit'

useMsqWorld()
async function press(id: string) {
  const button = document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)
  expect(button, id).toBeTruthy()
  await act(async () => { button!.click() })
}

it('D804, D923, D1578, D2294, D1484 — a 403-day input includes its last weekend and Monday', async () => {
  signInAs('hunter')
  const person = PID.ranger, from = '2027-01-01', to = '2028-02-07'
  const weekend = ['2028-02-05', '2028-02-06']
  const course = inputRowFor({ person, code: 'CSE', from, to })
  expect(inputCoversDate(course, 'Feb 7 2028')).toBe(true)
  const draft = draftOf(course)
  const gate = oilGate(draft, null, [person])
  if (gate.kind !== 'ask') throw new Error('Course did not open the OIL question')
  const last = (plan: typeof gate.plan) => plan.map(p => p.iso).filter(d => d >= weekend[0]!)
  expect(last(oilAskPlan(inputRowFor({ person, code: 'CSE', from: weekend[0]!, to })))).toEqual(weekend)
  expect.soft(last(gate.plan), 'last weekend in All days').toEqual(weekend)

  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    await act(async () => root.render(createElement(OilConfirm, {
      ...gate, asked: gate, again: () => gate, onCancel: () => {}, onSave: oil => { expect(commitInput(null, draft, [person], { oil })).toBe(true) },
    })))
    await press('oil-all')
    await press('oilconf-save')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
  const saved = INPUTS.find(r => r.type === 'CSE' && inputCoversDate(r, 'Feb 7 2028'))!
  expect(saved).toBeTruthy()
  expect.soft(weekend.map(d => saved.oil?.[d]), 'saved weekend answers').toEqual([1, 1])

  // Use the same day views and OIL counter for the continuous and split leave.
  const leave = (start: string, end: string) => ({
    ...inputRowFor({ person, code: 'OIL', from: start, to: end }), iid: 'leave-' + start,
  })
  const balance = (...rows: ReturnType<typeof leave>[]) => {
    const views = Object.fromEntries(rows.flatMap(contribsOfInput).map(([date, c]) => [date, dayView([c])]))
    return balanceOf({}, [], [{ grid: {}, states: {}, views: { [person]: views } }], person, 'oil')
  }
  const split = balance(leave(from, '2028-02-04'), leave(weekend[0]!, to))
  expect(balance(leave(to, to))).toBe(-1)
  expect.soft(balance(leave(from, to)), 'same balance as consecutive shorter inputs').toBe(split)

  expect(createOilPeriodFor('2028')).toBe('created')
  loadWeek('31/01/2028')
  for (const [index, date] of weekend.entries()) {
    const di = index + 5
    expect(oilOpenOn(date, date, 'u142').filter(o => o.iid === saved.iid)).toEqual([])
    Object.assign(signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    setDayApproved(di, true)
    expect(dayApproved(di)).toBe(true)
    runOilPass()
    const war = getState().wars.find(w => w.period.start === '2028-01-01')!
    expect.soft(war.grid[person]?.[date], `published credit on ${date}`).toBe('FO')
  }
})
