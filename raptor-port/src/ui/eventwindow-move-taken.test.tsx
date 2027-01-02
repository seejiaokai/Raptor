// @vitest-environment jsdom
/* "SAVE AND MOVE" NEVER CARRIES AWAY AN EVENT NOBODY OPENED, IN THE WHOLE APP (his D4993, D4950; three blind readers of 2 Jan 27, each alone; a fresh Fable's design,
   docs/superpowers/briefs/2027-01-02-save-and-move-redesign-fable.md). A day picked, other than those of the event opened, that would hold after the save the very event it held before is
   taken: nothing is saved, nothing moves, the window says so. Whichever box was changed, whether the other stands next door or apart, as a day, a run or a bar.
   And where Save would change nothing, "Move…" asks nothing: after every "Save and move" Undo is two presses, the move and then the changes. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, goLeaveWar, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { CARD, GRID, MOVING, WINDOW, day, ended, events, land, named, on, put, red, steps, undo, up } from '../test-support/eventwindow-move-kit'
import { getState } from '../leavewar/state/store'
import type { EventSave } from '../leavewar/state/store'

withThird()
afterEach(ended)

const FREE = { kind: 'free' } as Partial<EventSave>
const bar = (from: number, to: number): Partial<EventSave> => ({ ...FREE, scope: 'merge', from: day(from), to: day(to) })
const run = (from: number, to: number): Partial<EventSave> => ({ ...FREE, scope: 'repeat', from: day(from), to: day(to) })
const chip = async (name: string) => { const i = getState().eventDefs.findIndex(d => d.name === name); expect(i).toBeGreaterThanOrEqual(0); await press(tid(`event-quick-${i}`)) }
const world = async (...made: [number, string, Partial<EventSave>?][]) => { await app('hunter'); await goLeaveWar(); for (const [n, text, more] of made) await put(day(n), text, more) }
const open = async (n: number, band = false) => { await press(tid(`event-${band ? 'band-' : ''}0-${day(n)}`)); await press(tid('event-peek-edit')); expect(up(), 'the window is open').toEqual(WINDOW) }
/* (on a day opened, the first tap lengthens it, the second starts afresh, the third ends the run) */
const days = async (...taps: number[]) => { if (taps.length) await press(tid('event-scope-range')); for (const n of taps) await press(tid(`event-day-${day(n)}`)) }

type Made = [number, string, Partial<EventSave>?][]
const nothing = async () => {}

describe('a day picked already holds that very event: refused, nothing saved, nothing moved', () => {
  const ROWS: [string, Made, boolean, () => Promise<void>, number[]][] = [
    ['another preset pressed, a PH there', [[14, 'Off day'], [16, 'PH']], false, () => chip('PH'), [16, 16]],
    ['another name typed', [[14, 'Camp', FREE], [16, 'Visit', FREE]], false, () => named('Visit'), [16, 16]],
    ['another name, a bar there', [[14, 'Visit', FREE], [16, 'Camp', bar(16, 17)]], false, () => named('Camp'), [16, 16, 17]],
    ['letters typed', [[14, 'Camp', FREE], [16, 'Camp', { ...FREE, short: 'XY' }]], false, () => typeIn('[data-testid="event-short"]', 'XY'), [16, 16]],
    ['another kind pressed', [[14, 'Camp', { kind: null }], [16, 'Camp', FREE]], false, () => press(tid('event-tag-free')), [16, 16]],
    ['capitals alone', [[14, 'Camp', FREE], [16, 'Camp', FREE]], false, () => named('CAMP'), [16, 16]],
    ['the dates alone, over a word repeated there', [[14, 'Camp', FREE], [16, 'Camp', run(16, 18)]], false, nothing, [16, 16, 18]],
    ['made longer, over a bar next door', [[14, 'Camp', FREE], [15, 'Camp', bar(15, 17)]], false, nothing, [17]],
    ['made a bar over a day of it', [[14, 'Camp', FREE], [17, 'Camp', FREE]], false, nothing, [16, 16, 18]],
    ['a word repeated, all its days made one bar', [[14, 'Camp', run(14, 16)]], false, nothing, [16]],
    ['a word repeated, capitals alone, another of its days', [[14, 'Camp', run(14, 16)]], false, () => named('CAMP'), [16, 16]],
    ['a bar opened, given the name and days of another bar', [[14, 'Camp', bar(14, 15)], [16, 'Visit', bar(16, 17)]], true, () => named('Visit'), [16, 17]],
    ['a bar opened, given the name and days of a word repeated', [[14, 'Camp', bar(14, 15)], [16, 'Visit', run(16, 17)]], true, () => named('Visit'), [16, 17]],
    ['a bar opened, its new days over a day of the same', [[14, 'Camp', bar(14, 16)], [18, 'Camp', FREE]], true, nothing, [15, 18]],
  ]
  it.each(ROWS)('%s', async (_what, made, band, change, taps) => {
    await world(...made); await open(14, band); await change(); await days(...taps); const n = steps(), was = events()
    await press(tid('event-move')); expect(up(), 'the card').toEqual(CARD); await press(tid('event-move-save'))
    expect([up(), red(), steps(), events()]).toEqual([WINDOW, 'Those days already carry an event on this line.', n, was])
    /* …and "Discard and move" still takes the event that was opened */
    await press(tid('event-move')); await press(tid('event-move-discard')); expect(up()).toEqual(MOVING)
  })
})

describe('what is his own is saved and waits to be moved', () => {
  const ROWS: [string, Made, () => Promise<void>, number[], number, unknown[]][] = [
    ['a free day, another preset', [[14, 'Off day']], () => chip('PH'), [16, 16], 16, ['PH', null]],
    ['another day of the very run opened, another name', [[14, 'Camp', run(14, 16)]], () => named('Visit'), [16, 16], 16, ['Visit', 'free']],
    ['another day of the very run opened, other letters', [[14, 'Camp', run(14, 16)]], () => typeIn('[data-testid="event-short"]', 'XY'), [16, 16], 16, ['Camp', 'free']],
  ]
  it.each(ROWS)('%s', async (_what, made, change, taps, n, stands) => {
    await world(...made); await open(14); await change(); await days(...taps); const before = steps()
    await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), steps()]).toEqual([MOVING, before + 1]); expect(on(day(n))).toEqual([...stands, day(n), day(n)])
    await land(22); expect([up(), steps(), on(day(n)), on(day(22))]).toEqual([GRID, before + 2, null, [...stands, day(22), day(22)]])
  })
})

describe('Save would change nothing: “Move…” asks nothing, and one Undo takes the move back', () => {
  const ROWS: [string, () => Promise<void>][] = [
    ['the preset of the kind it has', () => chip('Off day')],
    ['“Repeat each day” over its own day', async () => { await press(tid('event-scope-range')); await press(tid('event-mode-repeat')) }],
    ['both', async () => { await chip('Off day'); await press(tid('event-scope-range')); await press(tid('event-mode-repeat')) }],
  ]
  it.each(ROWS)('%s', async (_what, change) => {
    await world([14, 'Camp', FREE]); await open(14); await change(); const n = steps()
    await press(tid('event-move')); expect([up(), steps()]).toEqual([MOVING, n])
    await land(21); expect([steps(), on(day(14)), on(day(21))]).toEqual([n + 1, null, ['Camp', 'free']])
    await undo(); expect([on(day(14)), on(day(21))]).toEqual([['Camp', 'free'], null])
  })
})
