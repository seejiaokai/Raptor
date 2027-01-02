// @vitest-environment jsdom
/* THE SUITE OF eventwindow-holiday.test.tsx, its third file: the question up, the Events list behind the Calendar, the wait for a leave period, and asked from another page. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, PID, signOut } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { activeEnvelope, setConflictChecker } from '../command'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { me } from '../state/perms'
import { CURPAGE, setPage } from '../state/view'
import { getState, saveEvent } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { discardStanding } from './discard'
import { commitInput, draftOf } from './inputedit'
import { standsAt } from './layers'
import { OILLIST, setDaysWin } from './pops'
import { ended, a, b, c, d, NAMED, NOT_SAVED, put, ph, byButton, btn, val, card, says, kinds, open, keysOn, typeEvent, camp, openCamp, calendar, pick, add, line, ROADS, ready } from '../test-support/eventwindow-holiday-kit'

withThird()
afterEach(ended)

describe('the question up', () => {
  it('Escape is Keep editing; Logout beside it does nothing; signed out from elsewhere, nothing is written', async () => {
    await ready(ROADS['a holiday added']!); await btn('hol-save'); await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }); await settle()
    expect([card(), kinds(d), val('hol-name'), val('event-text'), keysOn()]).toEqual([false, [null], 'Fair', 'Visit', 'hol-save'])
    await btn('hol-save'); await press($('#logout')); expect([card(), me(), kinds(d)]).toEqual([true, PID.hunter, [null]])
    await doing(() => signOut()); expect([card(), kinds(d)]).toEqual([false, [null]])
  })
  it('the form gone by his Discard: nothing is written', async () => {
    await ready(ROADS['a holiday added']!); await btn('hol-save'); const s = discardStanding()!
    await doing(() => { setDaysWin(null) }); await doing(() => s.answer(true, true)); expect([kinds(d), val('event-text')]).toEqual([[null], 'Visit'])
  })
  it('planned afresh at Discard: the last Event row taken meanwhile, it says why, and the event’s typing stands', async () => {
    await ready(ROADS['a holiday added']!); await doing(() => { saveEvent({ line: 1, date: d, scope: 'day', text: 'Y', was: null }) }); await btn('hol-save'); expect(says()).toBe(NAMED)
    await doing(() => { saveEvent({ line: 0, date: d, scope: 'day', text: 'X', was: null }) }); await press(tid('discard-go'))
    expect([tid('hol-err')!.textContent, kinds(d), val('event-text')]).toEqual([expect.stringMatching(/Every Event row/), [null], 'Visit'])
  })
  it('tapped on his iPhone, where a button takes no keys: they go to the button, never into the event window', async () => {
    await ready(ROADS['a holiday added']!); await act(async () => { tid('hol-name')!.focus() }); await press(tid('hol-save')); await press(tid('discard-stay')); expect(keysOn()).toBe('hol-save')
  })
  it('the Calendar over the event window on the Leave War itself: named in full all the same, and the keys stay on the button', async () => {
    await camp(); await openCamp(); await typeEvent(); await calendar(); await add('Fair', d); await btn('hol-save'); expect([CURPAGE, says()]).toEqual(['leavewar', NAMED])
    await press(tid('discard-stay')); expect([keysOn(), val('event-text'), kinds(d)]).toEqual(['hol-save', 'Visit', [null]])
    await btn('hol-save'); await press(tid('discard-go')); expect([kinds(d), open()]).toEqual([['ph'], false])
  })
  it('a new public holiday’s OIL list opens all the same', async () => {
    await app('hunter'); await doing(() => { INPUTS.length = 0; expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Gate', date: 'Jul 22', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true) })
    await goLeaveWar(); await put(a, 'Camp', { kind: 'work' }); await openCamp(); await typeEvent(); await doing(() => { setPage('inputs') }); await calendar(); await add('Fair', d)
    await btn('hol-save'); expect([card(), OILLIST]).toEqual([true, null]); await press(tid('discard-go')); expect([open(), OILLIST?.from]).toEqual([false, d])
  })
})

/* THE EVENTS LIST IS UNDER THE EVENT WINDOW OPENED FROM IT, AND IS DRAWN AGAIN AS THAT GOES. With the Calendar in front it came up over the Calendar and the holiday form, its veil
   over both, and took the next Escape: at a holiday saved, and at Undo (his D4990) the same */
describe('on the Leave War, the Calendar in front of an event window opened from the Events list: the list comes back where that window stood', () => {
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) }); await settle() }
  const over = (x: string, y: string) => standsAt(tid(x)!)! > standsAt(tid(y)!)!
  const behind = async (form: boolean) => {
    expect([open(), card(), tid('win-holiday') !== null, over('win-days', 'events-sheet'), tid('events-sheet')!.contains(document.activeElement)]).toEqual([false, false, form, true, false])
    if (form) expect(over('win-holiday', 'events-sheet')).toBe(true)
    for (let i = 0; i < 6 && tid('win-days'); i++) { await esc(); expect(tid('events-sheet'), 'Escape closes what is in front of the list first').not.toBeNull() }
    await esc(); expect([tid('win-days'), tid('events-sheet')]).toEqual([null, null])
  }
  it('Undo', async () => { await camp(); await ph(c); await openCamp(); await calendar(); await press(tid('hol-add')); await byButton('#undoBtn'); await behind(true) })
  it('a holiday saved, the event window untouched', async () => { await camp(); await openCamp(); await calendar(); await add('Fair', d); await btn('hol-save'); await behind(false) })
  it('…changed, and Discard', async () => { await camp(); await openCamp(); await typeEvent(); await calendar(); await add('Fair', d); await btn('hol-save'); await press(tid('discard-go')); await behind(false) })
  it('…by “Save and add another”: the form stays in front for the next', async () => { await camp(); await openCamp(); await calendar(); await add('Fair', d); await btn('hol-save-more'); await behind(true) })
  it('…and the event window in front of the Calendar: the list is too, as before', async () => {
    await camp(); await ph(c); await calendar(); await openCamp(); await byButton('#undoBtn'); expect([open(), over('events-sheet', 'win-days')]).toEqual([false, true]); await esc(); expect([tid('events-sheet'), tid('win-days') !== null]).toEqual([null, true])
  })
})

describe('kept for want of a leave period, then saved by itself', () => {
  const Y = '2028', new28 = `${Y}-07-20`
  /* the holiday on `c` moved to a year with no period, Save pressed: it waits, and the button makes the year */
  const waits = async (typed = true) => {
    await camp(); await ph(c); await openCamp(); if (typed) await typeEvent(); await doing(() => { setPage('inputs') }); await calendar()
    await line(c); await pick(new28); await btn('hol-save'); expect([card(), tid('hol-wait-create') !== null, kinds(c)]).toEqual([false, true, ['ph']])
  }
  const made = () => getState().wars.some(w => w.period.start.startsWith(Y))
  it('the event window untouched: saved, and it closes', async () => { await waits(false); await btn('hol-wait-create'); expect([made(), kinds(c, new28), open(), tid('win-holiday')]).toEqual([true, [null, 'ph'], false, null]) })
  it('changed: asked once, from Save; Keep editing keeps the year made and both drafts, and it is never tried again by itself', async () => {
    await waits(); await btn('hol-wait-create'); expect([says(), made(), kinds(c, new28), discardStanding()!.at]).toEqual([NAMED, true, ['ph', null], tid('hol-save')])
    await press(tid('discard-stay')); expect([card(), made(), kinds(c, new28), tid('hol-dates')!.dataset.from, val('event-text'), keysOn(), tid('hol-waiting')]).toEqual([false, true, ['ph', null], new28, 'Visit', 'hol-save', null])
    for (const way of ['#undoBtn', '#redoBtn']) { await byButton(way); expect([made(), card(), kinds(c)]).toEqual([way === '#redoBtn', false, ['ph']]) }
    await btn('hol-save'); expect(says()).toBe(NAMED); await press(tid('discard-go')); expect([kinds(c, new28), open()]).toEqual([[null, 'ph'], false])
  })
  it('Discard: saved, and it closes', async () => { await waits(); await btn('hol-wait-create'); await press(tid('discard-go')); expect([kinds(c, new28), open(), tid('win-holiday')]).toEqual([[null, 'ph'], false, null]) })
  it('Escape is Keep editing there too', async () => {
    await waits(); await btn('hol-wait-create'); await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }); await settle(); expect([card(), kinds(c), keysOn()]).toEqual([false, ['ph'], 'hol-save'])
  })
  it('a mouse button held as the year is made: no question, nothing written, and the wait is over; Save asks', async () => {
    await waits(); await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2, buttons: 2 })) })
    await act(async () => { fireEvent.click(tid('hol-wait-create')!, { detail: 0 }) }); await settle(); expect([made(), card(), kinds(c, new28), tid('hol-waiting')]).toEqual([true, false, ['ph', null], null])
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2, buttons: 0 })) })
    await doing(() => {}); expect(card()).toBe(false); await btn('hol-save'); expect(says()).toBe(NAMED)
  })
  it('refused at the last step: it says so and waits no longer', async () => {
    await waits(false); setConflictChecker(() => (/^lw\.holiday/.test(activeEnvelope()?.type ?? '') ? 'conflict' : null)); await btn('hol-wait-create')
    expect([made(), kinds(c, new28), tid('hol-err')?.textContent, tid('hol-waiting'), open()]).toEqual([true, ['ph', null], NOT_SAVED, null, true])
    setConflictChecker(null); await doing(() => {}); expect(kinds(c)).toEqual(['ph'])
  })
})

describe('asked from another page, the event window behind it: Keep editing stays where he is', () => {
  let scrolled: ReturnType<typeof vi.spyOn>
  beforeEach(() => { scrolled = vi.spyOn(window, 'scrollBy').mockImplementation(() => {}) })
  const away = async () => { await camp(); await openCamp(); await act(async () => { tid('event-text')!.focus() }); await typeEvent(); await doing(() => { setPage('inputs') }) }
  it.each([['Logout', '#logout'], ['Undo', '#undoBtn']])('%s: its full name, the keys back on that button, the page still', async (_w, sel) => {
    await away(); await byButton(sel); expect(says()).toBe(NAMED); await press(tid('discard-stay'))
    expect([me(), CURPAGE, document.activeElement === $(sel), val('event-text'), scrolled.mock.calls.length]).toEqual([PID.hunter, 'inputs', true, 'Visit', 0])
  })
  it('another squadron picked: the same, the keys on the list’s button', async () => {
    await away(); await byButton('#sqnMenuBtn'); await byButton('#sqnMenu .sqm-row[data-unit="u149"]'); expect(says()).toBe(NAMED); await press(tid('discard-stay'))
    expect([UNIT, CURPAGE, tid('event-sheet')!.contains(document.activeElement), !!document.activeElement?.closest('.sqm-wrap'), scrolled.mock.calls.length]).toEqual(['u142', 'inputs', false, true, 0])
  })
  it('a holiday form half filled as well: both named at Logout, the keys in the form he can see', async () => {
    await away(); await calendar(); await press(tid('hol-add')); await typeIn('[data-testid="hol-name"]', 'Fair'); await pick(d); await byButton('#logout')
    expect(says()).toBe(`Add a holiday · ${NAMED}`); await press(tid('discard-stay')); expect([tid('win-holiday')!.contains(document.activeElement), val('hol-name'), val('event-text')]).toEqual([true, 'Fair', 'Visit'])
  })
  it('on the Leave War itself the keys go back to the box in it, as before', async () => {
    await camp(); await openCamp(); await act(async () => { tid('event-text')!.focus() }); await typeEvent(); await byButton('#logout'); expect(says()).toBe('Event 1'); await press(tid('discard-stay')); expect(keysOn()).toBe('event-text')
  })
})

it('the premise of the years: 2026 on screen, 2027 there, 2028 not', async () => {
  await app('hunter'); await goLeaveWar(); expect([getState().period.start, getState().wars.some(w => w.period.start === '2027-01-01'), getState().wars.some(w => w.period.start.startsWith('2028')), holidaysIn(2026).some(h => [a, b, c, d].includes(h.from))]).toEqual(['2026-01-01', true, false, false])
})
