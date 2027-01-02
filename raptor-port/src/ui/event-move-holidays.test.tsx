// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D5012): THE CALENDAR WINDOW'S HOLIDAYS changed while it waits, and the event taken away in the very moment of the landing. Where the event is no
   longer there under its name, the move ends and nothing moves; a change of anything else ends nothing. The other roads: event-move-waits.test.tsx. */
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { GRID, MOVING, a, day, ended, events, gear, goesOn, land, move, on, over, rest, shut, up, waiting, world } from '../test-support/event-move-kit'
import { add, btn, line, pick, sheet } from '../test-support/eventwindow-holiday-kit'
import { deleteEvent, saveEvent } from '../leavewar/state/store'

withThird()
afterEach(ended)

const holidays = async () => { await gear('settings-days'); if (tid('days-tab-holidays')) await press(tid('days-tab-holidays')) }
it.each<[string, () => Promise<void>]>([
  ['deleted', async () => { await line(a); await btn('hol-delete') }],
  ['deleted, and another put in its place', async () => { await line(a); await btn('hol-delete'); await add('Visit', a); await btn('hol-save') }],
  ['deleted, and one of its name put back (it ended at the delete)', async () => { await line(a); await btn('hol-delete'); await add('Camp', a); await btn('hol-save') }],
  ['its name changed', async () => { await line(a); await typeIn('[data-testid="hol-name"]', 'Visit'); await btn('hol-save') }],
  ['its dates changed', async () => { await line(a); await pick(day(15)); await btn('hol-save') }],
])('D5012: %s: the move ends, nothing moves', async (_what, road) => { await waiting(); await holidays(); await road(); await over() })

it.each<[string, () => Promise<void>]>([
  ['another holiday added', async () => { await add('Visit', day(23)); await btn('hol-save') }],
  ['a sheet’s holidays added, one on its very day', async () => { await sheet(a, day(23)); await btn('hol-pv-add') }],
])('D5012: %s: it waits on, and the day tapped takes the event picked', async (_what, road) => { await waiting(); await holidays(); await road(); await goesOn() })

/* (no press of his comes between the two: the landing asks for itself, whatever the page has drawn) */
it('D5012: another put in its place in the very moment the day is tapped: nothing moves', async () => {
  const tap = (el: Element) => {
    const o = { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 900, clientY: 300 }
    el.dispatchEvent(new PointerEvent('pointerdown', { ...o, buttons: 1 })); el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 }))
  }
  await waiting(); await rest(); let was = ''
  await act(async () => {
    deleteEvent(0, a); saveEvent({ line: 0, date: a, scope: 'day', text: 'Visit', was: null }); was = events()
    expect(up(), 'not drawn again yet').toEqual(MOVING); tap($(`[data-testid="event-0-${day(20)}"]`)!)
  }); await settle(); expect([up(), on(a)?.[0], events() === was]).toEqual([GRID, 'Visit', true])
})

describe('D5012: a bar of three days picked', () => {
  const bar = async () => { await world([14, 'Camp', { scope: 'merge', from: a, to: day(16) }]); await move(14); await holidays(); await line(a) }
  it('made a day longer: the move ends, nothing moves', async () => { await bar(); await pick(a, day(17)); await btn('hol-save'); expect(on(a)).toEqual(['Camp', 'free', a, day(17)]); await over() })
  it('made its first day alone: the move ends, nothing moves', async () => { await bar(); await pick(a); await btn('hol-save'); expect(on(a)).toEqual(['Camp', 'free']); await over() })
  it('left as it was: it waits on, and the whole bar moves', async () => {
    await bar(); await btn('hol-save'); expect(up()).toEqual(MOVING); await shut(); await rest(); await land(21); expect([up(), on(a), on(day(22))]).toEqual([GRID, null, ['Camp', 'free', day(21), day(23)]])
  })
})
