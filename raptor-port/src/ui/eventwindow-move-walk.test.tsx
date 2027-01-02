// @vitest-environment jsdom
/* "MOVE…" IN THE EVENT WINDOW, WHAT ITS WALK FOUND (2 Jan 27), IN THE WHOLE APP: "Save and move" onto a day that already holds that same event moves nothing (his D4993: a refused save
   moves nothing and the window says why), and Escape closes the OIL list standing over the grid before it ends the move. The member view: eventwindow-move-away.test.tsx. */
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, press, settle, tid } from '../test-support/msq-guard-testkit'
import { CARD, GRID, MOVING, WINDOW, a, day, ended, events, land, on, put, red, steps, up } from '../test-support/eventwindow-move-kit'
import type { EventSave } from '../leavewar/state/store'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from './inputedit'
import { OILLIST } from './pops'

withThird()
afterEach(ended)

const b = day(15)
const key = async (k: string) => { await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) }); await settle() }

describe('the one day picked already holds that same event', () => {
  const THERE: [string, string, Partial<EventSave>][] = [
    ['a bar nobody opened', b, { scope: 'merge', from: b, to: day(17) }],
    ['a single day of it', b, {}],
    ['the middle of a bar', b, { scope: 'merge', from: a, to: day(17), line: 0 }],
  ]
  const open = async (at: number, more: Partial<EventSave>, pick: string) => {
    await app('hunter'); await goLeaveWar(); await put(day(at), 'Camp', { kind: 'free' }); await put(b, 'Camp', { kind: 'free', ...more })
    await press(tid(`event-0-${day(at)}`)); await press(tid('event-peek-edit')); expect(up()).toEqual(WINDOW)
    await press(tid('event-scope-range')); await press(tid(`event-day-${pick}`)); await press(tid(`event-day-${pick}`)); await press(tid('event-mode-repeat'))
  }
  it.each(THERE)('%s: “Save and move” is refused, nothing is saved or picked up, and the window says why', async (_what, pick, more) => {
    await open(more.from === a ? 13 : 14, more, pick); const n = steps(), was = events()
    await press(tid('event-move')); expect(up()).toEqual(CARD); await press(tid('event-move-save'))
    expect([up(), red(), steps(), events()]).toEqual([WINDOW, 'Those days already carry an event on this line.', n, was])
    /* …and “Discard and move” still takes the day that was opened */
    await press(tid('event-move')); await press(tid('event-move-discard')); expect(up()).toEqual(MOVING)
    await land(21); expect([up(), on(day(21)), on(b)]).toEqual([GRID, ['Camp', 'free'], more.scope ? ['Camp', 'free', more.from, more.to] : ['Camp', 'free']])
  })
  it('the very days of a bar nobody opened, as one merged bar: refused the same, the bar where it was', async () => {
    await open(14, { scope: 'merge', from: b, to: day(17) }, b); await press(tid(`event-day-${day(17)}`)); await press(tid('event-mode-merge')); const n = steps(), was = events()
    await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), red(), steps(), events()]).toEqual([WINDOW, 'Those days already carry an event on this line.', n, was])
  })
  it('a free day picked instead: saved there, and that day alone moves', async () => {
    await open(14, { scope: 'merge', from: b, to: day(17) }, day(20)); await press(tid('event-move')); await press(tid('event-move-save')); expect(up()).toEqual(MOVING)
    await land(22); expect([on(day(20)), on(day(22)), on(b)]).toEqual([null, ['Camp', 'free'], ['Camp', 'free', b, day(17)]])
  })
})

describe('the OIL list of a new public holiday up over the grid, the move waiting beneath it', () => {
  const FRI = day(17)
  it('Escape closes the list and the move waits on; a second ends the move', async () => {
    await app('hunter')
    await doing(() => { INPUTS.length = 0; expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Gate', date: 'Jul 17', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true) })
    await goLeaveWar(); await put(FRI, 'Camp', { kind: 'free' }); await press(tid(`event-0-${FRI}`)); await press(tid('event-peek-edit')); await press(tid('event-tag-off'))
    await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), OILLIST?.from]).toEqual([MOVING, FRI])
    await key('Escape'); expect([up(), OILLIST], 'the list first').toEqual([MOVING, null])
    await key('Escape'); expect([up(), on(FRI)], 'then the move').toEqual([GRID, ['Camp', 'off']])
    expect($('[data-testid="odl-later"]')).toBeNull()
  })
})
