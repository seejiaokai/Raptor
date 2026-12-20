// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs, signOut, PID, ACCT } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { dayApproved, daySigned, signMissing, signPeople } from '../engine/publish'
import { setGrant } from '../state/units'
import { switchUnit } from '../state/store'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import '../state/sign-more'

useMsqWorld()

it('D2243 D2245 — losing Plan of 149 invalidates an unissued APPROVED BY', () => {
  const di = 2
  signInAs('saber')
  PEOPLE[PID.hunter].quals.sched = true
  expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
  switchUnit('u149')
  expect(signPeople(true, undefined, di)).toContain(PID.hunter)
  expect(signPeople(false, undefined, di)).not.toContain(PID.hunter)
  writeSign(di, 'cur', PID.osprey)
  writeSign(di, 'sked', PID.kestrel)
  writeSign(di, 'plan', PID.saber)
  writeSign(di, 'appr', PID.hunter)
  expect(daySigned(di)).toBe(true)
  expect(setGrant(ACCT.hunter, 'u149', 'view', PID.hunter).ok).toBe(true)
  signOut()
  signInAs('kestrel')
  expect(signPeople(true, undefined, di)).not.toContain(PID.hunter)
  expect(dayApproved(di)).toBe(false)
  expect.soft(signMissing(di)).toEqual(['APPROVED BY'])
  commitSetDayApproved(di, true)
  expect(dayApproved(di), '149 published with a View-only approver').toBe(false)
})
