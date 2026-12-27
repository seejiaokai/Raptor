// @vitest-environment jsdom
/* TAKING SOMEONE OFF IS NEVER A LATE CHANGE (his D4494, 24 Dec 26, the question's A: "Taking someone off never touches LATE").
   The Astra look-back's R7-2 read D1620 ("a member's later change takes the hiding off") as covering a take-off too; he answered
   that it does not. So a LATE mark a scheduler hid stays hidden, and an input filed on time stays on time, whoever is taken off
   and whoever does it. A save that also ADDS someone is still D1620's: LATE comes back. As built: no code came with the ruling,
   so these hold what was there (leavewar/groupwrite.test.ts OR27 holds that a take-off marks nobody late).
   Ranger (`bane`) files a meeting on Wed 15 Jul for himself, Hex (`rocky`) and Outlaw (`casper`); Saber is the scheduler. */
import { beforeEach, expect, it } from 'vitest'
import { idsOf, INPUTS, isLateInput } from '../engine/inputs'
import { SCHED_TYPES } from '../state/sched-commit'
import { writeInputsAs } from '../state/store'
import { lateShown, setLateOff } from '../state/view'
import { at, on, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { commitInput, draftOf } from './inputedit'

useMsqWorld()

const HEX = 'rocky', OUTLAW = 'casper', TRIDENT = 'harpoon'
const all = [PID.ranger, HEX, OUTLAW]
const meeting = () => INPUTS.find(r => r.remarks === 'late take-off')
const file = () => expect(commitInput(null, { type: 'Meeting', start: '2026-07-15', end: '', allday: false, half: '', sTime: '14:00', eTime: '15:00', remarks: 'late take-off', sans: null, docIds: [] }, all)).toBe(true)
const save = (people: string[]) => { expect(commitInput(meeting(), draftOf(meeting()), people), 'the save goes through').toBe(true); expect(idsOf(meeting())).toEqual(people) }
/* filed after the cut-off, and Saber hides its LATE mark */
function lateAndHidden() {
  on(14); signInAs('ranger'); file()
  expect(isLateInput(meeting()), 'the premise: filed late').toBe(true)
  signInAs('saber')
  expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(meeting(), true) })).toBe(true)
  expect(lateShown(meeting()), 'the premise: the mark is hidden').toBe(false)
}
beforeEach(() => { expect(meeting()).toBeUndefined() })

it('D4494 — a hidden LATE mark stays hidden after the member who filed it takes someone off', () => {
  lateAndHidden()
  const mod = meeting().mod
  on(15); signInAs('ranger'); save([PID.ranger, HEX])
  expect(lateShown(meeting())).toBe(false)
  expect(meeting().mod, 'its date of change did not move').toBe(mod)
})

it('D4494 — …and after a man in it takes himself out: Hex, who did not file it, and Ranger, who did', () => {
  lateAndHidden()
  on(15); signInAs('hex'); save([PID.ranger, OUTLAW])
  expect(lateShown(meeting()), 'Hex is out').toBe(false)
  signInAs('ranger'); save([OUTLAW])
  expect(lateShown(meeting()), 'Ranger is out').toBe(false)
})

it('D4494 — an input filed on time stays on time when someone is taken off it after the cut-off, or takes himself out', () => {
  at('2026-06-20'); signInAs('ranger'); file()
  expect(isLateInput(meeting()), 'the premise: filed on time').toBe(false)
  on(15); save([PID.ranger, HEX])
  expect(isLateInput(meeting()), 'Outlaw taken off').toBe(false)
  signInAs('hex'); save([PID.ranger])
  expect(isLateInput(meeting()), 'Hex took himself out').toBe(false)
})

it('D4494, D1620 — one off and one on in the same save is a change, as an add is: the hidden LATE mark comes back', () => {
  lateAndHidden()
  on(15); signInAs('ranger'); save([PID.ranger, HEX, TRIDENT])
  expect(isLateInput(meeting())).toBe(true)
  expect(lateShown(meeting())).toBe(true)
})
