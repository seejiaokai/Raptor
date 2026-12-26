// @vitest-environment jsdom
/* ONE PRESS, ONE QUESTION (D3436; round 15's six reads, 22 Dec 26). Three days dragged, the man another squadron's from the second,
   his words and his Duration changed: a tap on a day asks "Discard what you typed?" (Sheet.tsx useGridDayClose), and Discard
   closes. It used to leave the window up with a note, and the next tap asked the same again. */
import '../../ui/escape'
import { act } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { app, doing, goLeaveWar, guardTeardown, press, settle, tid, typeIn } from '../../test-support/msq-guard-testkit'
import { moveMan, PID, withThird } from '../../test-support/msq-world'
import { setCell } from '../state/store'

withThird()
const pointed = document.elementFromPoint
afterEach(async () => { vi.restoreAllMocks(); document.elementFromPoint = pointed; await guardTeardown() })
const pid = PID.ranger, cell = (d: string) => tid(`cell-${pid}-2026-07-${d}`)!
async function dragged() {
  await app('hunter')
  await goLeaveWar()
  await doing(() => {
    for (const d of ['15', '16', '17']) expect(setCell(pid, `2026-07-${d}`, 'LL', { remarks: 'Trip' })).toBe(true)
    expect(moveMan(pid, 'u149')).toMatchObject({ ok: true })
  })
  await settle()
  const from = cell('15'), to = cell('17')
  document.elementFromPoint = () => to
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
    from.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  document.elementFromPoint = () => null
  expect(tid('select-sheet')).not.toBeNull()
  await typeIn('[data-testid="sel-remarks"]', 'Private')
}
it.each(['the cross', 'a tap on a day'])('%s: asked once, and Discard closes', async way => {
  await dragged()
  await press(tid('sel-portion-am'), 'AM')
  await press(way === 'the cross' ? tid('sel-cancel') : cell('22'), way)
  await settle()
  expect(tid('discard-card')).not.toBeNull()
  await press(tid('discard-go'), 'Discard')
  await settle()
  expect([tid('discard-card'), tid('select-sheet')]).toEqual([null, null])
})
it('one box alone is not asked about: the tap waits and says why (D4276, D4279)', async () => {
  await dragged()
  await press(cell('22'), 'a day')
  await settle()
  expect(tid('discard-card')).toBeNull()
  expect(tid('sel-blocked')?.textContent).toContain('so what you typed can\u2019t go on the days in 149')
})
