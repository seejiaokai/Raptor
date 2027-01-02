// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D4993; the plan's part A, 2027-01-02-event-window-asks-plan-2.md): other holidays changed while it waits, a bar, and the event taken
   away in the very moment of the landing. The other roads: the eventwindow-move-*.test.tsx beside this one. */
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, press, settle, tid } from '../test-support/msq-guard-testkit'
import { GRID, MOVING, WAYS, a, day, ended, events, gear, goesOn, on, over, put, shut, up, waiting } from '../test-support/eventwindow-move-kit'
import { add, btn, line, pick, sheet } from '../test-support/eventwindow-holiday-kit'
import { deleteEvent, saveEvent } from '../leavewar/state/store'

withThird()
afterEach(ended)

const holidays = async () => { await gear('settings-days'); if (tid('days-tab-holidays')) await press(tid('days-tab-holidays')) }
const STAYS: [string, () => Promise<void>][] = [
  ['another holiday added', async () => { await add('Visit', day(23)); await btn('hol-save') }],
  ['a sheet’s holidays added, one on its very day', async () => { await sheet(a, day(23)); await btn('hol-pv-add') }],
]
describe.each(WAYS)('%s', (_way, saved) => {
  it.each(STAYS)('%s: it waits on, and the day tapped takes the event picked', async (_what, road) => { const name = await waiting(saved); await holidays(); await road(); await goesOn(name) })
  /* (no press of his comes between the two: the landing asks for itself, whatever the page has drawn) */
  it('another put in its place in the very moment the day is tapped: nothing moves', async () => {
    await waiting(saved); await act(async () => { await new Promise(done => setTimeout(done, 700)) }); let was = ''
    await act(async () => {
      deleteEvent(0, a); saveEvent({ line: 0, date: a, scope: 'day', text: 'Visit', was: null }); was = events()
      expect(up(), 'not drawn again yet').toEqual(MOVING); tap($(`[data-testid="event-0-${day(20)}"]`)!)
    }); await settle(); expect([up(), on(a)?.[0], events() === was]).toEqual([GRID, 'Visit', true])
  })
})
const tap = (el: Element) => {
  const o = { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 900, clientY: 300 }
  el.dispatchEvent(new PointerEvent('pointerdown', { ...o, buttons: 1 })); el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 }))
}
describe('a bar of three days picked', () => {
  const bar = async () => {
    await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { scope: 'merge', from: a, to: day(16), kind: 'free' })
    await press(tid(`event-band-0-${a}`)); await press(tid('event-peek-edit')); await press(tid('event-move')); expect(up()).toEqual(MOVING); await holidays(); await line(a)
  }
  it('made a day longer: the move ends, nothing moves', async () => { await bar(); await pick(a, day(17)); await btn('hol-save'); expect(on(a)).toEqual(['Camp', 'free', a, day(17)]); await over() })
  it('made its first day alone: the move ends, nothing moves', async () => { await bar(); await pick(a); await btn('hol-save'); expect(on(a)).toEqual(['Camp', 'free']); await over() })
  it('left as it was: it waits on, and the whole bar moves', async () => {
    await bar(); await btn('hol-save'); expect(up()).toEqual(MOVING); await shut(); await doing(() => {}); await act(async () => { await new Promise(done => setTimeout(done, 700)) })
    await act(async () => { tap($(`[data-testid="event-0-${day(21)}"]`)!) }); await settle(); expect([up(), on(a), on(day(22))]).toEqual([GRID, null, ['Camp', 'free', day(21), day(23)]])
  })
})
