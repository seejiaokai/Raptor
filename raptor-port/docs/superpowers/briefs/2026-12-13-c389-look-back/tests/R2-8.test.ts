// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems, SCHED, alCount } from '../engine/publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { writeText } from '../state/store'
import { boardMbtn } from '../ui/board'
import { pendItemWords } from '../ui/pendlist'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()
const di = 0

function press(data: Record<string, string>) {
  const button = document.createElement('button')
  button.className = 'mbtn'
  Object.assign(button.dataset, data)
  boardMbtn({ target: button } as unknown as MouseEvent)
}

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D98 D99 D103 — removing Alpha leaves Beta untouched and issues one change', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  expect(writeText('dn:0.0', 'Alpha')).toBe(true)
  expect(writeText('dn:0.1', 'Beta')).toBe(true)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const beta = DAYS[di].notes[1].rid
  press({ ndel: '0.0' })
  expect(DAYS[di].notes).toMatchObject([{ t: 'Beta', rid: beta }])
  const lines = dayPendingItems(di).map(item => {
    const w = pendItemWords(di, item)
    return `${w.where} · ${w.from} → ${w.to}`
  })
  expect.soft(lines).toEqual([expect.stringMatching(/Alpha.*removed/i)])
  expect(globalUndo().ok).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  expect(globalRedo().ok).toBe(true)
  sign()
  commitPublishALDay(di)
  expect(SCHED.als).toHaveLength(1)
  expect(alCount(SCHED.als[0]), 'AL1 changes for deleting Alpha').toBe(1)
})
