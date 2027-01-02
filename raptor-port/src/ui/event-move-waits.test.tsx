// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D5012), begun by "⇄ Move" in the event's small box: UNDO, REDO, another period, squadron or page, the member view, the Event rows, the Events
   list and "Edit presets" while it waits. Where the event is no longer there under its name, the move ends and nothing moves; a change of anything else ends nothing.
   The Calendar window's holidays: event-move-holidays.test.tsx. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, doing, press, settle, tid, topPick, typeIn } from '../test-support/msq-guard-testkit'
import { MOVING, a, day, ended, gear, goesOn, move, named, on, over, put, undo, up, waiting, world } from '../test-support/event-move-kit'
import { addEventRow, createWar, getState, setCell } from '../leavewar/state/store'
import { setPage } from '../state/view'

withThird()
afterEach(ended)

const view = async (id: string) => { await act(async () => { fireEvent.change(tid('war-picker')!, { target: { value: id } }) }); await settle() }

describe('D5012: left, or taken back', () => {
  it('Undo, then Redo: the move ends at the Undo, and never comes back', async () => {
    await waiting(); await undo(); expect(up()[2]).toBe(false); await press($('#redoBtn')); await over()
  })
  it('another period picked, and the first again: ended', async () => {
    await waiting(); await doing(() => { expect(createWar('Next', '2029-01-01', '2029-06-30')).toBe('created') }); const here = getState().period.id, next = getState().wars.find(w => w.period.start === '2029-01-01')!.period.id
    await view(next); expect(up()[2]).toBe(false); await view(here); await over()
  })
  it('another squadron picked, and his own again: ended', async () => {
    await waiting(); await topPick('u149'); expect(up()[2]).toBe(false); await topPick('u142'); await over()
  })
  it('another page, and the Leave War again: ended', async () => {
    await waiting(); await doing(() => { setPage('inputs') }); expect(up()[2]).toBe(false); await doing(() => { setPage('leavewar') }); await over()
  })
  /* (its bar stood on there, said "Nothing to move." of the day tapped, and said so still back in the admin view, where the next day tapped moved it: a walk, 2 Jan 27) */
  it('the member view, and the admin view again: ended', async () => {
    await waiting(); await press($('#roleBadge')); expect([getState().role, up()[2]]).toEqual(['member', false])
    await press($('#roleBadge')); expect(getState().role).toBe('admin'); await over()
  })
  it('the last Event row, empty, taken away, and a leave filed: it waits on, and the day tapped takes the event picked', async () => {
    await waiting(); await doing(() => { addEventRow() }); const rows = getState().eventRows
    await press(tid('settings-open')); await press(tid('event-remove')); expect([getState().eventRows, up()]).toEqual([rows - 1, MOVING])
    /* (on the grid a tap is the landing while a move waits, so no leave can be bid there: written past the screen) */
    await doing(() => { expect(setCell(PID.ranger, day(27), 'LL')).toBe(true) }); await goesOn()
  })
  it('an event on the last Event row: that row cannot be taken away', async () => {
    await waiting(); await doing(() => { addEventRow() }); await put(day(23), 'Fair', { line: getState().eventRows - 1 })
    await press(tid('settings-open')); expect((tid('event-remove') as HTMLButtonElement).disabled).toBe(true)
  })
})

describe('D5012: the Events list (⚙ → Events…) used while it waits', () => {
  const list = () => gear('settings-events')
  const cross = async (key: string) => { await press(tid(`evdel-${key}`)); await press(tid(`evdel-${key}`)) }
  const pencil = async () => { await press(tid(`evedit-0-${a}`)) }
  const save = () => press(tid('event-apply'))
  it('its ✕ twice: the move ends; that note’s Undo brings the event back, never the move', async () => {
    await waiting(); await list(); await cross(`0-${a}`); expect([up()[2], on(a)]).toEqual([false, null])
    await press(tid('events-undo')); expect(on(a)?.[1]).toBe('free'); await over()
  })
  it.each<[string, () => Promise<void>]>([
    ['another name', () => named('Visit')], ['its name in capitals', () => named('CAMP')],
    ['made a bar of three days', async () => { await press(tid('event-scope-range')); await press(tid(`event-day-${a}`)); await press(tid(`event-day-${day(16)}`)) }],
  ])('its pencil, %s saved: the move ends, nothing moves', async (_what, change) => { await waiting(); await list(); await pencil(); await change(); await save(); await over() })
  it('its pencil, another kind saved: it is that event still, and moves as it now is', async () => {
    await waiting(); await list(); await pencil(); await press(tid('event-tag-work')); await save(); await goesOn('Camp', 'work')
  })
  it('＋ Event on its very day, and another event’s ✕ twice: it waits on, and the day tapped takes the event picked', async () => {
    await waiting(); await put(day(23), 'Fair'); await list()
    await press(tid('events-add')); await named('Visit'); await press(tid(`event-day-${a}`)); await press(tid(`event-day-${a}`)); await save(); expect(on(a, 1)?.[0]).toBe('Visit')
    await cross(`0-${day(23)}`); expect(on(day(23))).toBeNull(); await goesOn(); expect(on(a, 1)?.[0], 'the other stays').toBe('Visit')
  })
})

/* (an event named by a preset takes its kind from it: stored with neither kind nor letters) */
describe('D5012: “Edit presets” used while it waits on an event named by one', () => {
  const at = (n: string) => getState().eventDefs.findIndex(x => x.name === n)
  const blur = async (id: string, v: string) => { const b = tid(id) as HTMLInputElement; await typeIn(`[data-testid="${id}"]`, v); await act(async () => { fireEvent.blur(b) }); await settle() }
  it.each<[string, (i: number) => Promise<void>]>([
    ['renamed', i => blur(`evtype-name-${i}`, 'HOLS')], ['removed', i => press(tid(`evtype-del-${i}`))], ['its kind changed', i => press(tid(`evtype-kind-${i}-work`))],
  ])('the preset %s: the event keeps its name, and it is the one moved', async (_what, change) => {
    await world([14, 'PH', { kind: null }]); await move(14); await gear('settings-events'); await press(tid('events-presets')); await change(at('PH')); await press(tid('types-done'))
    await goesOn('PH', on(a)![1] as string | null)
  })
})
