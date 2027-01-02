// @vitest-environment jsdom
/* A HOLIDAY CHANGED IN THE CALENDAR WINDOW CLOSES THE LEAVE WAR'S OPEN EVENT WINDOW, AND "DISCARD WHAT YOU TYPED?" COMES FIRST, BEFORE THE HOLIDAY CHANGES, where
   anything in it is not saved (his D4991; at one change, D4992). In the whole app, by the buttons he presses. Keep editing leaves the holiday, its form, a sheet read in and
   the event's typing as they were; nothing closes at a save that is refused or changes nothing. What the store tells: leavewar/holidays-eventwindow.test.ts.
   One suite in three files: here three of the roads that save a holiday, and the leave period on screen; -sheet and -question hold the rest. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { doing, press, tid } from '../test-support/msq-guard-testkit'
import { setPage } from '../state/view'
import { ended, b, c, far, NAMED, ph, btn, val, card, says, kinds, open, typeEvent, camp, openCamp, calendar, pick, add, line, sheet, roads, roadTests } from '../test-support/eventwindow-holiday-kit'

withThird()
afterEach(ended)

roadTests(roads.slice(0, 3))

describe('only the leave period on screen', () => {
  it('a holiday of another period: nothing asked, nothing closed', async () => {
    await camp(); await openCamp(); await typeEvent(); await doing(() => { setPage('inputs') }); await calendar('2027'); await add('Fair', far); await btn('hol-save')
    expect([kinds(far), card(), val('event-text')]).toEqual([['ph'], false, 'Visit'])
  })
  it.each([['out of it', c, far, '2026'], ['into it', far, c, '2027']] as const)('one moved %s: asked', async (_way, from, to, year) => {
    await camp(); await ph(from); await openCamp(); await typeEvent(); await doing(() => { setPage('inputs') }); await calendar(year); await line(from); await pick(to); await btn('hol-save')
    expect([says(), kinds(from, to)]).toEqual([NAMED, ['ph', null]]); await press(tid('discard-go')); expect([kinds(from, to), open()]).toEqual([[null, 'ph'], false])
  })
  it('a sheet of two periods asks once; one of the other alone asks nothing', async () => {
    await camp(); await openCamp(); await typeEvent(); await doing(() => { setPage('inputs') }); await calendar()
    await sheet(b, far); await btn('hol-pv-add'); expect([says(), kinds(b, far)]).toEqual([NAMED, [null, null]]); await press(tid('discard-stay')); await press(tid('hol-pv-cancel'))
    await sheet(far); await btn('hol-pv-add'); expect([card(), kinds(b, far), val('event-text')]).toEqual([false, [null, 'ph'], 'Visit'])
    await sheet(b, '2027-07-21'); await btn('hol-pv-add'); await press(tid('discard-go')); expect([card(), kinds(b, '2027-07-21'), open()]).toEqual([false, ['ph', 'ph'], false])
  })
})
