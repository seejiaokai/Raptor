// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { VCONF } from '../engine/rules'
import { minus } from '../engine/time'
import { timeGapsOf } from '../engine/timegaps'
import { addWave } from '../ui/board'
import { loadWeek, writeText } from '../state/store'
import { pendItemWords } from '../ui/pendlist'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D98 D186 D2005 — a changed brief lead matters only when a suggestion can appear', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  loadWeek('27/07/2026')
  setBoardDay(di)
  addWave(di, null)
  expect(DAYS[di].waves).toHaveLength(1)
  const line = DAYS[di].waves[0].formations[0]
  expect(line).toMatchObject({ to: '', ld: '', aircraft: [{ p: '', w: '' }] })
  expect(timeGapsOf(di).items).toBe(0)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const lead = VCONF.briefLead
  try {
    expect(minus(line.to, lead)).toBe('')
    VCONF.briefLead = lead + 15
    expect(minus(line.to, VCONF.briefLead)).toBe('')
    const pending = dayPendingItems(di).map(item => pendItemWords(di, item).where)
    expect.soft(pending, 'pending on a line with no take-off').toEqual([])

    VCONF.briefLead = lead
    expect(dayPendingItems(di)).toHaveLength(0)
    expect(writeText('ff:2.0.0.to', '12:00')).toBe(true)
    expect(writeText('ff:2.0.0.ld', '13:00')).toBe(true)
    sign()
    commitPublishALDay(di)
    expect(dayPendingItems(di)).toHaveLength(0)
    VCONF.briefLead = lead + 15
    expect(minus(line.to, lead)).not.toBe(minus(line.to, VCONF.briefLead))
    expect(dayPendingItems(di)).toHaveLength(1)
  } finally {
    VCONF.briefLead = lead
  }
})
