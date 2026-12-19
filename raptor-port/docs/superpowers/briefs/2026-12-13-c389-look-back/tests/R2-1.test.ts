// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems, daySigned, signShown, dayCurVer } from '../engine/publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { INPUTS, idsOf } from '../engine/inputs'
import { commitInput, draftOf, setInpField } from '../ui/inputedit'
import { pendItemWords } from '../ui/pendlist'
import { loadWeek } from '../state/store'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D103 D178 D736 — editing the separate duty again needs four new signatures', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  const duty = draftOf({ person: 'bane', type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: 'Exercise X' })
  expect(commitInput(null, duty, ['bane', 'split', 'rocky', 'ignite'])).toBe(true)
  const duties = () => INPUTS.filter((r: any) => r.type === 'OD' && r.date === 'Jul 15' && r.remarks.startsWith('Exercise X'))
  const own = () => duties().find((r: any) => idsOf(r).length === 1 && idsOf(r)[0] === 'rocky')
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const signed = 'Exercise X back Thursday', revised = 'Exercise X back Friday'
  expect(setInpField(duties()[0], 'rmks', signed, 'rocky')).toBe(true)
  expect(own()).toMatchObject({ remarks: signed })
  sign()
  expect(daySigned(di)).toBe(true)
  const names = signShown(di)
  expect(setInpField(own(), 'rmks', revised, 'rocky')).toBe(true)
  expect(own()).toMatchObject({ remarks: revised })
  const items = dayPendingItems(di)
  expect(items).toHaveLength(1)
  const line = pendItemWords(di, items[0]!)
  expect.soft(signShown(di)).toEqual({ cur: '', sked: '', plan: '', appr: '' })
  expect.soft(line.to).toContain(revised)
  expect(setInpField(own(), 'rmks', signed, 'rocky')).toBe(true)
  expect(signShown(di)).toEqual(names)
  expect(setInpField(own(), 'rmks', revised, 'rocky')).toBe(true)
  loadWeek('20/07/2026')
  loadWeek('13/07/2026')
  expect(own()).toMatchObject({ remarks: revised })
  const original = dayCurVer(di)
  expect.soft(daySigned(di), 'signed after reopening with the revised remark').toBe(false)
  commitPublishALDay(di)
  expect(dayCurVer(di), 'publication with the unsigned remark').toBe(original)
})
