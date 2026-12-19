// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { slotVal } from '../engine/slots'
import { writeFill, writeSlot } from '../state/store'
import { linesFor } from '../ui/changesmodel'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D169 D109 D338 — separate add and remove actions on SODB stay separate in History', () => {
  signInAs('saber')
  setPage('editsched')
  const key = 'a:2.0.0'
  expect(DAYS[di].allhands[0].prog).toBe('SODB')
  expect(slotVal(key)).toBe('')
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const start = ELOG.rows.length
  writeFill('a:2.0.+', 'bane')
  expect(slotVal(key)).toBe('bane')
  vi.setSystemTime(Date.now() + 900)
  writeSlot(key, '')
  expect(slotVal(key)).toBe('')
  expect(dayPendingItems(di)).toHaveLength(0)
  const edits = ELOG.rows.slice(start)
  expect(edits).toHaveLength(2)
  expect(edits[1]!.t - edits[0]!.t).toBe(900)
  expect(edits.every(r => !!r.step)).toBe(true)
  expect(edits[1]!.step).not.toBe(edits[0]!.step)
  const history = linesFor(['2026-07-15'], () => false)
    .filter(line => line.seqs.some(seq => edits.some(r => r.seq === seq)))
  expect(history.map(line => line.text)).toEqual(['taken off Programme · SODB', 'put on Programme · SODB'])
})
