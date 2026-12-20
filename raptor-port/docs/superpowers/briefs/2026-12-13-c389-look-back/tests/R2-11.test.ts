// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems, markEdit } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, afterSchedMutate } from '../state/view'
import { DAYS } from '../engine/data'
import { pendItemWords } from '../ui/pendlist'
import { settleWorld } from '../test-support/world'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D99 D100 D3014 — To go out shows the words replaced on a Traffic line', () => {
  signInAs('saber')
  setPage('editsched')
  const wave = DAYS[di].waves[0]
  const before = 'West corridor', after = 'East corridor'
  wave.traffic = [before]
  settleWorld()
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  wave.traffic[0] = after
  markEdit('tr:2.0', before, after)
  afterSchedMutate()
  const items = dayPendingItems(di)
  expect(items).toHaveLength(1)
  const { from, to } = pendItemWords(di, items[0]!)
  expect(`${from} → ${to}`).toBe(`${before} → ${after}`)
})
