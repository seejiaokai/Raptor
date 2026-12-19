// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { dayApproved, dayPendingItems, daySigned, signShown } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage } from '../state/view'
import { DAYS } from '../engine/data'
import { storesText } from '../engine/stores'
import { writeText } from '../state/store'
import { routeClick } from '../ui/interactions'
import { settleWorld } from '../test-support/world'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D98 D103 — deselecting the only Stores option restores the published and signed states', () => {
  signInAs('saber')
  setPage('editsched')
  const jet = DAYS[di].waves[0].formations[0].aircraft[0]
  const other = DAYS[di].waves[0].formations[0].aircraft[1]
  jet.opts = {}
  other.opts = {}
  settleWorld()
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const empty = storesText(jet.opts)
  const button = document.createElement('button')
  button.dataset.stcfg = '2.0.0.0'
  document.body.appendChild(button)
  button.addEventListener('click', routeClick)
  button.click()
  function toggle() {
    const option = document.querySelector<HTMLButtonElement>('.stmenu [data-cfg="tk2"]')!
    expect(option).toBeTruthy()
    option.click()
  }
  toggle()
  expect(storesText(jet.opts)).not.toBe(empty)
  expect(dayPendingItems(di)).toHaveLength(1)
  toggle()
  expect(storesText(jet.opts)).toBe(empty)
  expect.soft(dayPendingItems(di).length, 'pending after deselection').toBe(0)
  // Sign with the other field still empty, then repeat on that field.
  button.dataset.stcfg = '2.0.0.1'
  button.click()
  expect(writeText('dn:2.0', 'New orders')).toBe(true)
  sign()
  expect(daySigned(di)).toBe(true)
  const signed = signShown(di)
  toggle()
  expect(storesText(other.opts)).not.toBe(empty)
  expect(daySigned(di)).toBe(false)
  toggle()
  expect(storesText(other.opts)).toBe(empty)
  expect.soft(signShown(di)).toEqual(signed)
  button.remove()
})
