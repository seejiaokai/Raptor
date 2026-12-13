// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { INPUTS, inpId } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { fillSlot, slotVal } from '../engine/slots'
import { rowLeaveTo } from '../ui/reqdoor'
import { pendItemWords, pendListHTML, pendKeysFor } from '../ui/pendlist'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D109 D736 D99 — leaving a shared meeting for SODB is one move pointing to SODB', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  const meeting = draftOf({ person: 'bane', type: 'Meeting', title: 'Team meeting', date: 'Jul 15',
    yr: 2026, allday: false, s: 840, e: 900, remarks: '' })
  expect(commitInput(null, meeting, ['bane', 'pike'])).toBe(true)
  const id = inpId(INPUTS.find((r: any) => r.title === 'Team meeting'))
  const row = () => DAYS[di].ground.findIndex((g: any) => g.src === id)
  expect(row()).toBeGreaterThanOrEqual(0)
  expect(DAYS[di].allhands[0].prog).toBe('SODB')
  const from = `g:2.${row()}.x0`, to = 'a:2.0.0'
  expect(slotVal(from)).toBe('pike')
  expect(slotVal(to)).toBe('')
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  expect(rowLeaveTo(from, 'a:2.0.+', () => fillSlot('a:2.0.+', 'pike'))).toEqual({ landed: to })
  function checkMove() {
    expect(slotVal(to)).toBe('pike')
    const items = dayPendingItems(di)
    expect(items).toHaveLength(1)
    const line = pendItemWords(di, items[0]!)
    expect.soft(`${line.where} ${line.from} → ${line.to}`).toMatch(/meeting.*→.*SODB/i)
    const list = document.createElement('div')
    list.innerHTML = pendListHTML(di)
    expect.soft(pendKeysFor(list.querySelector<HTMLElement>('.pl-item')!)?.[0]).toBe(to)
  }
  checkMove()
  expect(globalUndo().ok).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  expect(globalRedo().ok).toBe(true)
  checkMove()
})
