// @vitest-environment jsdom
/* A WINDOW ASKED FOR IS THE ONE IN FRONT (his D2112, D641; the blind read of 23 Dec 26, its first two finds). The page behind a window works, so an
   opened day can be brought over the input's window and "+ Input", or an input's own card, pressed in it. The window was up already and stayed
   behind the day: on a phone the press looked dead, and the next Escape closed the day. */
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { $, tid, app, doing, escape, goInputsCal, guardTeardown, press, settle, tap, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS, inpId } from '../engine/inputs'
import { writeInputs } from '../state/store'
import { setPage, setInpView } from '../state/view'
import { frontWin } from './floatwin'
import { standsAt } from './layers'
import { setDaysWin } from './pops'
import { bringForward } from './winorder'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const day = (d: number) => tap($(`[data-icday="2026-07-${d}"]`), `the ${d}th`)
const add = () => [...tid('win-inputsday')!.querySelectorAll('button')].find(n => /Input/.test(n.textContent!))!
const title = () => tid('win-inputedit')!.querySelector('.win-ttl')!.textContent
/* a real press: down on the window it stands in, which that brings forward, then its click */
const pressIn = async (b: Element) => {
  await act(async () => { for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 })) })
  await press(b); await settle()
}
const leave = (d: string) => { const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: PID.ranger, type: 'LL', date: d }; inpId(x); return x }

it('"+ Input" on another day, an empty new input up: it comes in front of that day, and Escape is its own', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input')
  expect(title()).toContain('15'); expect(frontWin()).toBe('inputedit')
  await day(20)
  expect(frontWin(), 'the premise: the day pressed is in front').toBe('inputsday')
  await pressIn(add())
  expect(title(), 'the premise: it shows the 20th').toContain('20')
  expect(frontWin()).toBe('inputedit')
  expect(standsAt(tid('win-inputedit')!)!).toBeGreaterThan(standsAt(tid('win-inputsday')!)!)
  await escape()
  expect([!!tid('win-inputedit'), !!tid('win-inputsday')]).toEqual([false, true])
})
it('...and "+ Input" on the same day again', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await day(15)
  expect(frontWin()).toBe('inputsday')
  await pressIn(add())
  expect(frontWin()).toBe('inputedit')
})
it('with a remark typed it asks first, the day staying in front with the question; "Discard and open" brings the new one forward', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await typeIn('#inpEditRmk', 'keep')
  await day(20); await pressIn(add())
  expect([!!tid('inped-swap-stay'), frontWin()], 'asked, on the day it was pressed in').toEqual([true, 'inputsday'])
  await pressIn(tid('inped-swap-go')!)
  expect(title()).toContain('20')
  expect(frontWin()).toBe('inputedit')
})
it('..."Keep editing" leaves the first one as it was, and the day in front', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await typeIn('#inpEditRmk', 'keep')
  await day(20); await pressIn(add()); await pressIn(tid('inped-swap-stay')!)
  expect(title()).toContain('15')
  expect(frontWin()).toBe('inputsday')
})
it('an input\'s own card pressed again, its window behind the day: it comes forward', async () => {
  const a = leave('Jul 20')
  await app(); await goInputsCal('member')
  await doing(() => writeInputs(() => { INPUTS.unshift(a) }))
  await day(20)
  const card = () => tid('win-inputsday')!.querySelector<HTMLElement>(`[data-popiid="${a.iid}"] [data-testid="idy-open"]`)!
  await pressIn(card())
  expect(frontWin(), 'the premise: open, in front').toBe('inputedit')
  await day(20)
  expect(frontWin()).toBe('inputsday')
  await pressIn(card())
  expect(frontWin()).toBe('inputedit')
})
it('...and from its row in the List, its window behind the Calendar', async () => {
  const a = leave('Jul 20')
  await app(); await doing(() => { setPage('inputs'); setInpView('table') })
  await doing(() => writeInputs(() => { INPUTS.unshift(a) }))
  const row = () => document.querySelector<HTMLElement>(`[data-iid="${a.iid}"]`)!
  expect(!!row(), 'the premise: its row').toBe(true)
  await press(row(), 'its row'); await settle()
  expect(frontWin()).toBe('inputedit')
  await doing(() => { setDaysWin('2026-07-01'); bringForward('days') }); await settle()
  expect(frontWin()).toBe('days')
  await press(row(), 'its row'); await settle()
  expect(frontWin()).toBe('inputedit')
})
