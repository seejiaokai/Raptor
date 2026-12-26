// @vitest-environment jsdom
/* A LEAVE WAR WINDOW ASKED FOR AGAIN COMES TO THE FRONT (his D2112, D4258; the blind read of 23 Dec 26). Required and a man's window leave the grid working, so
   the Calendar can stand over them while more days are dragged, or his name pressed again. They were up already and stayed behind it, and the
   next Escape closed the Calendar instead. The browser stays the judge of what is over what; here, the app's one list and its layers. */
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { tid, app, doing, escape, goLeaveWar, guardTeardown, press, settle } from '../test-support/msq-guard-testkit'
import { notify } from '../state/store'
import { setDaysWin } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { (document as any).elementFromPoint = () => null; await guardTeardown() })
const drag = async (a: HTMLElement, b: HTMLElement) => {
  ;(document as any).elementFromPoint = () => b
  await act(async () => {
    const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: 5, clientY: 5, button: 0 }
    a.dispatchEvent(new PointerEvent('pointerdown', p))
    window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 })); window.dispatchEvent(new PointerEvent('pointerup', p))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle(); (document as any).elementFromPoint = () => null
}
const calendar = async () => { await doing(() => setDaysWin('2026-07-01')); await settle() }
const req = () => [...document.querySelectorAll<HTMLElement>('[data-testid^="req-p-2026-07-"]')]
const names = () => [...document.querySelectorAll<HTMLElement>('[data-testid^="bal-name-"]')]
const up = (id: string) => [!!tid(id), !!tid('win-days')]

it.each([['the same days', 0, 1], ['other days', 6, 8]] as const)('Required, the Calendar over it, then %s dragged: Escape closes Required', async (_n, a, b) => {
  await app('hunter'); await goLeaveWar()
  await drag(req()[0]!, req()[1]!); await calendar(); await drag(req()[a]!, req()[b]!)
  expect(up('req-panel'), 'the premise: both up').toEqual([true, true])
  await escape()
  expect(up('req-panel')).toEqual([false, true])
})
it('...and with nothing asked again, a redraw leaves the Calendar in front', async () => {
  await app('hunter'); await goLeaveWar()
  await drag(req()[0]!, req()[1]!); await calendar(); await doing(() => notify()); await settle()
  await escape()
  expect(up('req-panel')).toEqual([true, false])
})
it.each([['the same man\'s name', 0], ['another man\'s name', 1]] as const)('a man\'s window, the Calendar over it, then %s pressed: Escape closes his', async (_n, i) => {
  await app('hunter'); await goLeaveWar(); await press(tid('lw-tab-balances'), 'Balances')
  await press(names()[0]!, 'the first name'); await calendar(); await press(names()[i]!, 'a name'); await settle()
  expect(up('person-window'), 'the premise: both up').toEqual([true, true])
  await escape()
  expect(up('person-window')).toEqual([false, true])
})
