// @vitest-environment jsdom
/* AN INPUT LONGER THAN 400 DAYS IS ASKED FOR ITS LAST WEEKEND TOO (the read by seven of 22 Dec 26 — Astra 1's finding 1).
   The walk over an input's days stopped after 400, so a course of thirteen months ended on a Saturday nobody was asked
   about: on no list, on no bell, and its day signed with nobody told (D804, D762, D2294, D2800). */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS, inputSpanIso } from '../engine/inputs'
import { inputDates } from '../leavewar/absences'
import { oilAskPlan, oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { loadWeek } from '../state/store'
import { commitInput, draftOf, oilGate } from './inputedit'
import { saveOilDay } from './oilday'
import { signPick } from './oilsign'

useMsqWorld()
const END = '2027-08-28'                                // a Saturday, the 410th day
const course = () => ({ ...draftOf({ person: PID.saber, type: 'CSE', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), end: END })
beforeEach(() => { signInAs('saber'); INPUTS.length = 0 })

describe('a course from July to the August after next summer', () => {
  it('its question covers its last Saturday, and the answer given is kept', () => {
    const g = oilGate(course(), null, [PID.saber])
    if (g.kind !== 'ask') throw new Error(g.kind)
    expect(g.plan[g.plan.length - 1]!.iso).toBe(END)
    expect(commitInput(null, course(), [PID.saber], { oil: Object.fromEntries(g.plan.map(x => [x.iso, x.amt])) })).toBe(true)
    expect(inputSpanIso(INPUTS[0])).toEqual(['2026-07-15', END])
    expect((INPUTS[0] as any).oil[END]).toBe(1)
    expect(oilPendingFor(PID.saber)).toEqual([])
  })
  it('left open, it is on the list and the bell, and it holds the sign-off of its day', () => {
    expect(commitInput(null, course(), [PID.saber])).toBe(true)
    expect.soft(oilOpenOn(END, END, 'u142')).toHaveLength(1)
    expect.soft(oilPendingFor(PID.saber)[0]?.days ?? []).toContain(END)
    loadWeek('23/08/2027')
    expect.soft(signPick(5, 'sked', PID.ranger)).toBe('held')
    expect(saveOilDay(END, END, { [(INPUTS[0] as any).iid]: 'y' }, 'u142')).toBe(1)
  })
  it('the Leave War reads its last day too', () => {
    const d = inputDates({ person: PID.saber, type: 'CSE', date: 'Jul 15', endDate: 'Aug 28 2027', yr: 2026, allday: true } as any)
    expect([d[0], d[d.length - 1]]).toEqual(['2026-07-15', END])
  })
  it('a run of a lifetime ends, and quickly', () => {
    const t = performance.now()
    expect(oilAskPlan({ person: PID.saber, date: 'Jul 15', endDate: 'Dec 31 9999', yr: 2026, allday: true } as any).length).toBeGreaterThan(200)
    expect(performance.now() - t).toBeLessThan(3000)
  })
})
