// @vitest-environment jsdom
/* "MOVE…" IN THE EVENT WINDOW WITH SOMETHING NOT SAVED (his D4993, D4994), IN THE WHOLE APP: the day tapped after each answer, Undo, a save the last step takes back, a phone, and
   the OIL list of a new public holiday. A quick second press: eventwindow-move-quick.test.tsx. The card's words, and where each save leaves the event: leavewar/ui/eventwindow-move.test.tsx. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, press, settle, tid } from '../test-support/msq-guard-testkit'
import { CARD, GRID, MOVING, WINDOW, a, camp, day, ended, land, named, on, put, red, steps, undo, up } from '../test-support/eventwindow-move-kit'
import { activeEnvelope, setConflictChecker } from '../command'
import { INPUTS } from '../engine/inputs'
import { setDayApproved, signOf } from '../engine/publish'
import { commitInput, draftOf } from './inputedit'
import { OILLIST } from './pops'

withThird()
afterEach(ended)

describe('each answer, then a day tapped', () => {
  it('“Save and move”: the changed event lands there; Undo takes back the move first, then the changes', async () => {
    await camp(); await press(tid('event-tag-work')); const n = steps(); await press(tid('event-move')); expect([up(), steps()]).toEqual([CARD, n])
    await press(tid('event-move-save')); expect([up(), on(a), steps()]).toEqual([MOVING, ['Camp A', 'work'], n + 1])
    await land(20); expect([up(), on(a), on(day(20)), steps()]).toEqual([GRID, null, ['Camp A', 'work'], n + 2])
    await undo(); expect([on(a), on(day(20))]).toEqual([['Camp A', 'work'], null])
    await undo(); expect([on(a), on(day(20)), steps()]).toEqual([['Camp', 'free'], null, n])
  })
  it('“Discard and move”: the event as last saved lands there, in one step', async () => {
    await camp(); const n = steps(); await press(tid('event-move')); await press(tid('event-move-discard')); expect([up(), on(a), steps()]).toEqual([MOVING, ['Camp', 'free'], n])
    await land(20); expect([up(), on(a), on(day(20)), steps()]).toEqual([GRID, null, ['Camp', 'free'], n + 1])
  })
  it('“Save and move” of one day made a bar, on the other row: that bar is the one picked up', async () => {
    await camp(false); await put(day(16), 'Off day'); await press(tid('event-scope-range')); await press(tid(`event-day-${a}`)); await press(tid(`event-day-${day(18)}`))
    await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), on(a, 1)]).toEqual([MOVING, ['Camp', 'free', a, day(18)]])
    await land(21, 1); expect([on(a, 1), on(day(21), 1), on(day(16))]).toEqual([null, ['Camp', 'free', day(21), day(25)], ['Off day', null]])
  })
  it('opened from the Events list: the list goes too', async () => {
    await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { kind: 'free' }); await press(tid('settings-open')); await press(tid('settings-events')); await press(tid(`evedit-0-${a}`)); await named('Camp A')
    await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), tid('events-sheet')]).toEqual([MOVING, null]); await land(20); expect(on(day(20))).toEqual(['Camp A', 'free'])
  })
})

describe('after “Save and move”, the move as ever', () => {
  const saved = async () => { await camp(); const n = steps(); await press(tid('event-move')); await press(tid('event-move-save')); return n }
  it.each<[string, () => Promise<void>]>([
    ['Cancel', () => press(tid('event-move-cancel'))], ['Escape', async () => { await act(async () => { fireEvent.keyDown(document.body, { key: 'Escape' }) }); await settle() }],
  ])('%s ends the move alone: what was saved stays, and one Undo takes it back', async (_what, end) => {
    const n = await saved(); await end(); expect([up(), on(a), steps()]).toEqual([GRID, ['Camp A', 'free'], n + 1]); await undo(); expect(on(a)).toEqual(['Camp', 'free'])
  })
  it('Undo before a day is tapped takes the save back and ends the move; a day tapped then moves nothing', async () => {
    await saved(); await undo(); expect([up(), on(a)]).toEqual([GRID, ['Camp', 'free']]); await land(20); expect([on(a), on(day(20))]).toEqual([['Camp', 'free'], null])
  })
  it('a day that is taken: the bar says why, the move stays on, and another day takes it', async () => {
    await saved(); await put(day(20), 'Visit'); await land(20); expect([up(), tid('event-move-banner')!.textContent]).toEqual([MOVING, expect.stringContaining('Those days already carry an event on this line.')])
    await land(21); expect([up(), on(day(20)), on(day(21))]).toEqual([GRID, ['Visit', null], ['Camp A', 'free']])
  })
  it('on a phone: the day is shown first, and Confirm moves it', async () => {
    const mm = (window as any).matchMedia
    ;(window as any).matchMedia = (q: string) => ({ matches: /max-width:\s*(700|1050|620|1099|820)px/.test(q), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })
    try {
      await saved(); expect(tid('event-move-confirm')).toBeNull(); await land(20); expect([on(a), tid('event-move-confirm') !== null]).toEqual([['Camp A', 'free'], true])
      await press(tid('event-move-confirm')); expect([up(), on(a), on(day(20))]).toEqual([GRID, null, ['Camp A', 'free']])
    } finally { (window as any).matchMedia = mm }
  })
})

/* (no press known reaches it: the store's last step taking a save back) */
describe('a save the store’s last step takes back is told as refused', () => {
  const NOT_SAVED = 'This change could not be saved.'
  const refusing = (why: string) => setConflictChecker(() => (activeEnvelope()?.type === 'lw.event.save' ? why : null))
  it.each([['a programmer’s words', 'type lw.event.save not permitted for member', NOT_SAVED], ['a bare word', 'conflict', NOT_SAVED], ['a sentence of its own', 'Somebody changed those days first.', 'Somebody changed those days first.']])(
    '%s', async (_what, why, said) => {
      await camp(); const n = steps(); refusing(why); await press(tid('event-move')); await press(tid('event-move-save'))
      expect([up(), red(), on(a), steps(), (tid('event-text') as HTMLInputElement).value]).toEqual([WINDOW, said, ['Camp', 'free'], n, 'Camp A'])
      await named('Camp B'); expect(red()).toBeNull(); await press(tid('event-apply')); expect([up(), red(), on(a)], 'Save the same').toEqual([WINDOW, said, ['Camp', 'free']])
      setConflictChecker(null); await press(tid('event-move')); await press(tid('event-move-save')); expect([up(), on(a)]).toEqual([MOVING, ['Camp B', 'free']])
    })
})

describe('a public holiday saved on a published working day with a duty to answer: its OIL list opens over the grid, the move still on beneath it', () => {
  const FRI = day(17)
  const ready = async () => {
    await app('hunter')
    await doing(() => {
      INPUTS.length = 0; expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Gate', date: 'Jul 17', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true)
      Object.assign(signOf(4), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(4, true)
    })
    await goLeaveWar(); await put(FRI, 'Camp', { kind: 'free' }); await press(tid(`event-0-${FRI}`)); await press(tid('event-peek-edit')); await press(tid('event-tag-off'))
    const n = steps(); await press(tid('event-move')); expect(OILLIST).toBeNull(); await press(tid('event-move-save'))
    expect([up(), OILLIST?.from, on(FRI), steps()]).toEqual([MOVING, FRI, ['Camp', 'off'], n + 1]); return n
  }
  const answer = () => (INPUTS as any[]).find(r => r.title === 'Gate')?.oil
  it('“Later”, then a day tapped: moved', async () => {
    const n = await ready(); await press(tid('odl-later')); expect([up(), OILLIST]).toEqual([MOVING, null]); await land(21); expect([on(FRI), on(day(21)), steps()]).toEqual([null, ['Camp', 'off'], n + 2])
  })
  it('an answer saved there is a step of its own: Undo takes back the move, the answer, then the changes', async () => {
    const n = await ready(); await press($('[data-testid^="odl-yes-"]')); await press(tid('odl-save')); expect([up(), steps(), !!answer()]).toEqual([MOVING, n + 2, true])
    await land(21); expect([on(FRI), on(day(21)), steps()]).toEqual([null, ['Camp', 'off'], n + 3])
    await undo(); expect([on(FRI), on(day(21)), !!answer()]).toEqual([['Camp', 'off'], null, true])
    await undo(); expect([on(FRI), !!answer()]).toEqual([['Camp', 'off'], false])
    await undo(); expect([on(FRI), steps()]).toEqual([['Camp', 'free'], n])
  })
})
