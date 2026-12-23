// @vitest-environment jsdom
/* WHAT BRINGS A WINDOW FORWARD WITHOUT A PRESS ON IT (his D2112, D641; ui/FloatWindow.tsx `shows`; the reads of 23 Dec 26): he asks for something else in
   it, another input, another date. A change to the very thing it shows is not that: an Undo, or another person's change arriving, wrote new
   dates into the title of an input's window and brought it over the one he was working in, which then lost his next Escape to it. */
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { withThird, PID } from '../test-support/msq-world'
import { app, doing, escape, guardTeardown, settle, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, inpId } from '../engine/inputs'
import { notify, writeInputs } from '../state/store'
import { setPage } from '../state/view'
import { setDaysWin, setInpEdit } from './pops'
import { frontWin } from './floatwin'
import { bringForward } from './winorder'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const input = (person: string, date: string) => {
  const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person, type: 'LL', date }
  inpId(x); return x
}
const title = () => tid('win-inputedit')?.querySelector('.win-ttl')?.textContent
async function behindTheCalendar() {
  const a = input(PID.ranger, 'Jul 20'), b = input(PID.ranger, 'Jul 24')
  await app('hunter'); await doing(() => setPage('inputs'))
  await doing(() => writeInputs(() => { INPUTS.unshift(a, b) }))
  await doing(() => { setInpEdit(a); notify() })
  await doing(() => { setDaysWin('2026-07-01'); bringForward('days') }); await settle()
  expect([!!tid('win-inputedit'), frontWin()], 'the premise: both up, the Calendar in front').toEqual([true, 'days'])
  return { a, b }
}

it('the input it shows is given other dates by somebody else: the title follows, and the window he is in stays in front', async () => {
  const { a } = await behindTheCalendar(), was = title()
  await doing(() => writeInputs(() => { INPUTS.find((x: any) => x.iid === a.iid)!.date = 'Jul 21' })); await settle()
  expect(title(), 'the premise: the title follows').not.toBe(was)
  expect(frontWin()).toBe('days')
  await escape()
  expect([!!tid('win-days'), !!tid('win-inputedit')]).toEqual([false, true])
})
it('another input pressed on the page: he asked for it, so the window comes forward', async () => {
  const { b } = await behindTheCalendar()
  await doing(() => { setInpEdit(b); notify() }); await settle()
  expect(frontWin()).toBe('inputedit')
})
