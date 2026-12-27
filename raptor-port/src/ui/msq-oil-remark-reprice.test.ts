// @vitest-environment jsdom
/* A REMARK TYPED ON THE SCHEDULE LEAVES EVERY OIL ANSWER AS IT WAS (the read by seven of 22 Dec 26 — Astra 1's finding 4).
   A save from a row re-priced every Yes the input carries, one for a day it no longer covers among them (D731 (7): that
   answer is left as it is), so after the "Full day of OIL" line moved, a remark alone rewrote it and the history said the
   OIL had changed. D739 reading 4 re-prices "when the hours change". */
import { beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { VCONF, rulesSave } from '../engine/rules'
import { commitInput, draftOf, setInpField } from './inputedit'

useMsqWorld()
const SAT = '2026-07-18'
const row = () => INPUTS.find((x: any) => x.title === 'Trip') as any
beforeEach(() => {
  signInAs('saber'); INPUTS.length = 0
  VCONF.oilFullMin = 360; rulesSave()
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: false, s: 540, e: 840, remarks: '' })
  expect(commitInput(null, d, ['rocky'], { oil: { [SAT]: 0.5 } })).toBe(true)
  expect(commitInput(row(), { ...draftOf(row()), start: '2026-07-17', end: '' }, ['rocky'])).toBe(true)
  VCONF.oilFullMin = 240; rulesSave()
})
it('a remark alone', () => {
  expect(setInpField(row(), 'rmks', 'Bring keys')).toBe(true)
  expect([row().remarks, row().oil]).toEqual(['Bring keys', { [SAT]: 0.5 }])
})
it('new hours still give the Yes what they are worth (D739, D740)', () => {
  VCONF.oilFullMin = 330; rulesSave()                   // five hours are half a day again, six a full one
  expect(setInpField(row(), 'end', '1500')).toBe(true)
  expect(row().oil).toEqual({ [SAT]: 1 })
})
