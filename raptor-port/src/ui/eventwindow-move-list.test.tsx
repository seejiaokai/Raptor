// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D4993; the plan's part A, 2027-01-02-event-window-asks-plan-2.md): THE EVENTS LIST (⚙ → Events…) used while it waits. Where the event is no longer there under
   its name, the move ends and nothing moves; a change of anything else ends nothing.
   The other roads: the eventwindow-move-*.test.tsx beside this one. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { press, tid } from '../test-support/msq-guard-testkit'
import { WAYS, a, day, ended, gear, goesOn, named, on, over, put, up, waiting } from '../test-support/eventwindow-move-kit'

withThird()
afterEach(ended)

const list = () => gear('settings-events')
const cross = async (key: string) => { await press(tid(`evdel-${key}`)); await press(tid(`evdel-${key}`)) }
const pencil = async () => { await press(tid(`evedit-0-${a}`)) }
const save = () => press(tid('event-apply'))

describe.each(WAYS)('%s', (_way, saved) => {
  it('its ✕ twice: the move ends; that note’s Undo brings the event back, never the move', async () => {
    await waiting(saved); await list(); await cross(`0-${a}`); expect([up()[2], on(a)]).toEqual([false, null])
    await press(tid('events-undo')); expect(on(a)?.[1]).toBe('free'); await over()
  })
  it.each<[string, () => Promise<void>]>([
    ['another name', () => named('Visit')], ['its name in capitals', async () => named(String(on(a)![0]).toUpperCase())],
    ['made a bar of three days', async () => { await press(tid('event-scope-range')); await press(tid(`event-day-${a}`)); await press(tid(`event-day-${day(16)}`)) }],
  ])('its pencil, %s saved: the move ends, nothing moves', async (_what, change) => { await waiting(saved); await list(); await pencil(); await change(); await save(); await over() })
  it('its pencil, another kind saved: it is that event still, and moves as it now is', async () => {
    const name = await waiting(saved); await list(); await pencil(); await press(tid('event-tag-work')); await save(); await goesOn(name, 'work')
  })
  it('its pencil, and “Move…” there: one move waits, on the event as it is now', async () => {
    await waiting(saved); await list(); await pencil(); await named('Visit'); await press(tid('event-move')); await press(tid('event-move-save')); expect(tid('event-move-banner')).not.toBeNull(); await goesOn('Visit')
  })
  it('＋ Event on its very day, and another event’s ✕ twice: it waits on, and the day tapped takes the event picked', async () => {
    const name = await waiting(saved); await put(day(23), 'Fair'); await list()
    await press(tid('events-add')); await named('Visit'); await press(tid(`event-day-${a}`)); await press(tid(`event-day-${a}`)); await save(); expect(on(a, 1)?.[0]).toBe('Visit')
    await cross(`0-${day(23)}`); expect(on(day(23))).toBeNull(); await goesOn(name); expect(on(a, 1)?.[0], 'the other stays').toBe('Visit')
  })
})
