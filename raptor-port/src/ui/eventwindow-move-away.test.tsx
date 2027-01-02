// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D4993; the plan's part A, 2027-01-02-event-window-asks-plan-2.md): UNDO, REDO, another period, squadron or page, the member view, the Event rows and a leave bid while it waits.
   The other roads: the eventwindow-move-*.test.tsx beside this one. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, doing, press, settle, tid, topPick } from '../test-support/msq-guard-testkit'
import { MOVING, WAYS, day, ended, events, goesOn, land, over, put, undo, up, waiting } from '../test-support/eventwindow-move-kit'
import { addEventRow, createWar, getState, setCell } from '../leavewar/state/store'
import { setPage } from '../state/view'

withThird()
afterEach(ended)

const redo = () => press($('#redoBtn'))
const view = async (id: string) => { await act(async () => { fireEvent.change(tid('war-picker')!, { target: { value: id } }) }); await settle() }

describe.each(WAYS)('%s', (_way, saved) => {
  it('Undo, then Redo: the move ends at the Undo, and never comes back', async () => {
    await waiting(saved); await undo(); expect(up()[2]).toBe(false); await redo(); await over()
  })
  it('another period picked, and the first again: ended', async () => {
    await waiting(saved); await doing(() => { expect(createWar('Next', '2029-01-01', '2029-06-30')).toBe('created') }); const here = getState().period.id, next = getState().wars.find(w => w.period.start === '2029-01-01')!.period.id
    await view(next); expect(up()[2]).toBe(false); await view(here); await over()
  })
  it('another squadron picked, and his own again: ended', async () => {
    await waiting(saved); await topPick('u149'); expect(up()[2]).toBe(false); await topPick('u142'); await over()
  })
  it('another page, and the Leave War again: ended', async () => {
    await waiting(saved); await doing(() => { setPage('inputs') }); expect(up()[2]).toBe(false); await doing(() => { setPage('leavewar') }); await over()
  })
  it('the member view: a day tapped moves nothing; back in the admin view, it takes the event picked', async () => {
    const name = await waiting(saved), was = events(); await press($('#roleBadge')); expect(getState().role).toBe('member')
    await act(async () => { await new Promise(done => setTimeout(done, 700)) }); await land(20); expect(events()).toBe(was)
    await press($('#roleBadge')); expect(getState().role).toBe('admin'); await goesOn(name)
  })
  it('the last Event row, empty, taken away, and a leave filed: it waits on, and the day tapped takes the event picked', async () => {
    const name = await waiting(saved); await doing(() => { addEventRow() }); const rows = getState().eventRows
    await press(tid('settings-open')); await press(tid('event-remove')); expect([getState().eventRows, up()]).toEqual([rows - 1, MOVING])
    /* (on the grid a tap is the landing while a move waits, so no leave can be bid there: written past the screen) */
    await doing(() => { expect(setCell(PID.ranger, day(27), 'LL')).toBe(true) }); await goesOn(name)
  })
})
it('an event on the last Event row: that row cannot be taken away', async () => {
  await waiting(false); await doing(() => { addEventRow() }); await put(day(23), 'Fair', { line: getState().eventRows - 1 })
  await press(tid('settings-open')); expect((tid('event-remove') as HTMLButtonElement).disabled).toBe(true)
})
