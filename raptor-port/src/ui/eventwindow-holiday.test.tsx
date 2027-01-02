// @vitest-environment jsdom
/* A HOLIDAY CHANGED IN THE CALENDAR WINDOW CLOSES THE LEAVE WAR'S OPEN EVENT WINDOW, AND "DISCARD WHAT YOU TYPED?" COMES FIRST, BEFORE THE HOLIDAY CHANGES, where
   anything in it is not saved (his D4991; at one change, D4992). In the whole app, by the buttons he presses. Keep editing leaves the holiday, its form, a sheet read in and
   the event's typing as they were; nothing closes at a save that is refused or changes nothing. What the store tells: leavewar/holidays-eventwindow.test.ts. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PID, signOut, withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, readSheet, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { activeEnvelope, setConflictChecker } from '../command'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { me } from '../state/perms'
import { CURPAGE, setPage } from '../state/view'
import { addEventRow, deleteEvent, getState, holidayAdd, saveEvent, updateEventType, type EventSave } from '../leavewar/state/store'
import { dayFacts, holidaysIn } from '../leavewar/sync'
import { _timelineEntries } from '../undo/timeline'
import { discardStanding } from './discard'
import { commitInput, draftOf } from './inputedit'
import { standsAt } from './layers'
import { OILLIST, setDaysWin } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { vi.restoreAllMocks(); setConflictChecker(null); await guardTeardown() })

const a = '2026-07-14', b = '2026-07-15', c = '2026-07-20', d = '2026-07-22', far = '2027-07-20', NAMED = 'Leave War event: Camp, 14 Jul', NOT_SAVED = 'This change could not be saved.'
const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
const ph = (iso: string, name = 'Trip') => doing(() => { expect(holidayAdd({ kind: 'ph', name, from: iso, to: iso })).toEqual({ ok: true }) })
/* as a click with the mouse or the keys does it: the button takes the keys, and the box typed in is left */
const byButton = async (sel: string) => { await act(async () => { $(sel)!.focus() }); await press($(sel), sel) }
const btn = (id: string) => byButton(`[data-testid="${id}"]`)
const val = (id: string) => (tid(id) as HTMLInputElement | null)?.value ?? null
const card = () => tid('discard-card') !== null
const says = () => tid('discard-card')?.querySelector('.askcard-sub')?.textContent ?? null
const kinds = (...isos: string[]) => isos.map(i => dayFacts(i).kind)
const open = () => tid('event-sheet') !== null || tid('event-types-sheet') !== null
const keysOn = () => (document.activeElement as HTMLElement | null)?.getAttribute('data-testid') ?? document.activeElement?.id
const steps = () => _timelineEntries().filter(s => !s.undone).length
const typeEvent = (v = 'Visit') => typeIn('[data-testid="event-text"]', v)

async function camp(more: Partial<EventSave> = {}) { await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { kind: 'work', ...more }) }
const openCamp = async () => { await press(tid('settings-open')); await press(tid('settings-events')); await press(tid(`evedit-0-${a}`)) }
/* the Calendar's Holidays list, on `year` */
const calendar = async (year = '2026') => { await doing(() => { setDaysWin(`${year}-07-01`) }); if (tid('days-tab-holidays')) await press(tid('days-tab-holidays')) }
const pick = async (...isos: string[]) => {
  for (const iso of isos) {
    for (let i = 0; i < 40 && !tid(`holcal-day-${iso}`); i++) await press(tid(tid('holcal')!.dataset.month! < iso.slice(0, 7) ? 'holcal-next' : 'holcal-prev'))
    await press(tid(`holcal-day-${iso}`)); if (isos.length === 1) await press(tid(`holcal-day-${iso}`))
  }
}
const add = async (name: string, ...isos: string[]) => { await press(tid('hol-add')); await typeIn('[data-testid="hol-name"]', name); await pick(...isos) }
const line = (iso: string) => press($(`.hol-line[data-from="${iso}"]`), `the holiday on ${iso}`)
const sheet = (...isos: string[]) => readSheet(['From,To,Name,Kind', ...isos.map((i, n) => `${i},,Sheet ${n + 1},PH`)].join('\r\n'))

/* FOUR ROADS, each ready to be pressed: what it makes of the days b, c and d, and the button */
type Road = { ready: () => Promise<void>; go: string; was: (string | null)[]; now: (string | null)[]; stands: () => unknown; left: unknown }
const ROADS: Record<string, Road> = {
  'a holiday added': { ready: () => add('Fair', d), go: 'hol-save', was: [null, 'ph', null], now: [null, 'ph', 'ph'], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', d] },
  '…by “Save and add another”': { ready: () => add('Fair', d), go: 'hol-save-more', was: [null, 'ph', null], now: [null, 'ph', 'ph'], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', d] },
  'a holiday changed': { ready: async () => { await line(c); await typeIn('[data-testid="hol-name"]', 'Fair'); await pick(b) }, go: 'hol-save', was: [null, 'ph', null], now: ['ph', null, null], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', b] },
  'a holiday deleted': { ready: () => line(c), go: 'hol-delete', was: [null, 'ph', null], now: [null, null, null], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Trip', c] },
  'a sheet’s holidays added': { ready: () => sheet(b, d), go: 'hol-pv-add', was: [null, 'ph', null], now: ['ph', 'ph', 'ph'], stands: () => tid('hol-pv-counts')?.textContent, left: '2 to add · 0 already here · 0 not read' },
}
const roads = Object.entries(ROADS)
/* Camp open on the Leave War, a holiday on `c`; then the Inputs page, its Calendar, and the road ready */
async function ready(road: Road, typed = true) {
  await camp(); await ph(c); await openCamp(); if (typed) await typeEvent()
  await doing(() => { setPage('inputs') }); await calendar(); await road.ready()
  expect([kinds(b, c, d), open(), card()]).toEqual([road.was, true, false])
}

describe.each(roads)('%s', (_name, road) => {
  it('the event window untouched: it closes, nothing asked, the Events list under it', async () => {
    await ready(road, false); await btn(road.go)
    expect([kinds(b, c, d), open(), card(), tid('events-sheet') !== null, CURPAGE]).toEqual([road.now, false, false, true, 'inputs'])
  })
  it('one change in it: asked first, by its name and dates; Keep editing leaves everything as it was, the keys on the button, and it asks afresh', async () => {
    await ready(road); const n = steps(); await btn(road.go)
    expect([says(), kinds(b, c, d), steps(), discardStanding()!.at]).toEqual([NAMED, road.was, n, tid(road.go)])
    await press(tid('discard-stay'))
    expect([card(), kinds(b, c, d), steps(), road.stands(), val('event-text'), keysOn(), CURPAGE]).toEqual([false, road.was, n, road.left, 'Visit', road.go, 'inputs'])
    await btn(road.go); expect([says(), kinds(b, c, d)]).toEqual([NAMED, road.was])
  })
  it('Discard: saved and closed; one Undo takes back the holidays alone', async () => {
    await ready(road); const n = steps(); await btn(road.go); await press(tid('discard-go'))
    expect([card(), kinds(b, c, d), open(), steps(), tid('hol-preview'), !!tid('win-holiday')]).toEqual([false, road.now, false, n + 1, null, road.go === 'hol-save-more'])
    await byButton('#undoBtn'); expect([kinds(b, c, d), card(), getState().period.days.find(x => x.date === a)!.events[0]]).toEqual([road.was, false, 'Camp'])
  })
  it.each([['before the question', false], ['after Discard', true]] as const)('refused at the store’s last step, %s: it says so, and nothing is lost or opened', async (_when, typed) => {
    await ready(road, typed); const n = steps(), stood = road.stands(), oil = OILLIST   // (the holiday made on `c` has its own)
    setConflictChecker(() => (/^lw\.holiday/.test(activeEnvelope()?.type ?? '') ? 'type lw.holiday.add not permitted for member' : null))
    await btn(road.go); if (typed) await press(tid('discard-go'))
    const red = () => tid(road.go === 'hol-pv-add' ? 'hol-pv-err' : 'hol-err')?.textContent ?? null
    expect([red(), kinds(b, c, d), steps(), road.stands(), open(), val('event-text'), OILLIST, tid('hol-saved')]).toEqual([NOT_SAVED, road.was, n, stood, true, typed ? 'Visit' : 'Camp', oil, null])
    /* (said until the form next changes; then the same press goes through) */
    setConflictChecker(null)
    if (tid('hol-name')) { await doing(() => {}); expect(red()).toBe(NOT_SAVED); await typeIn('[data-testid="hol-name"]', 'Gala'); expect(red()).toBeNull() }
    await btn(road.go); if (typed) await press(tid('discard-go')); expect([kinds(b, c, d), open()]).toEqual([road.now, false])
  })
  it('a mouse button still held: no question and nothing written; let go and pressed again, it asks', async () => {
    await ready(road)
    const mouse = (type: string, buttons: number) => act(async () => { document.body.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 2, buttons })) })
    await mouse('pointerdown', 2); await act(async () => { fireEvent.click($(`[data-testid="${road.go}"]`)!, { detail: 0 }) }); await settle()
    expect([card(), kinds(b, c, d), road.stands(), val('event-text')]).toEqual([false, road.was, road.left, 'Visit'])
    await mouse('pointerup', 0); await btn(road.go); expect(says()).toBe(NAMED)
  })
})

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

describe('nothing changed, nothing closed', () => {
  const start = async () => { await camp(); await ph(c); await openCamp(); await typeEvent(); await doing(() => { setPage('inputs') }); await calendar() }
  const still = () => expect([card(), val('event-text')]).toEqual([false, 'Visit'])
  it('every Event row used, a period’s edge, a holiday gone since: its own words, no question', async () => {
    await start(); await doing(() => { saveEvent({ line: 0, date: d, scope: 'day', text: 'X', was: null }); saveEvent({ line: 1, date: d, scope: 'day', text: 'Y', was: null }) })
    await add('Fair', d); await btn('hol-save'); expect(tid('hol-err')!.textContent).toMatch(/Every Event row/); still(); await press(tid('hol-cancel')); await press(tid('hol-add'))
    await pick('2026-12-30', '2027-01-02'); await btn('hol-save'); expect(tid('hol-err')!.textContent).toMatch(/run past 31 Dec/); still(); await press(tid('hol-cancel'))
    await line(c); await doing(() => { deleteEvent(0, c) }); await btn('hol-delete'); expect(tid('hol-err')!.textContent).toMatch(/no longer there/); still()
  })
  it('a Save that changes nothing', async () => { await start(); await line(c); await btn('hol-save'); expect(tid('win-holiday')).toBeNull(); still() })
  it('a sheet only looked at; its Add stopped to be checked', async () => {
    await start(); await sheet(b, d); still(); await doing(() => { deleteEvent(0, a) }); await ph(b, 'Made meanwhile')
    /* (a holiday made elsewhere meanwhile closes the window as any other: another one is opened, to be left alone) */
    await doing(() => { setPage('leavewar') }); if (!tid('events-add')) { await press(tid('settings-open')); await press(tid('settings-events')) }
    await press(tid('events-add')); await typeEvent(); await doing(() => { setPage('inputs') })
    await btn('hol-pv-add'); expect(tid('hol-pv-err')!.textContent).toMatch(/holidays changed since/); still(); expect(kinds(d)).toEqual([null])
  })
})

describe('which window', () => {
  const save = async () => { await doing(() => { setPage('inputs') }); await calendar(); await add('Fair', d); await btn('hol-save') }
  it('a new event’s: closed untouched; changed, it is named as one', async () => {
    await camp(); await press(tid(`event-0-${b}`)); await save(); expect([kinds(d), open(), card()]).toEqual([['ph'], false, false])
    await doing(() => { setPage('leavewar') }); await press(tid(`event-0-${b}`)); await typeEvent(); await doing(() => { setPage('inputs') }); await line(d); await btn('hol-delete')
    expect(says()).toBe('New Leave War event, 15 Jul')
  })
  it('a new one from the Events list, no dates yet', async () => {
    await camp(); await press(tid('settings-open')); await press(tid('settings-events')); await press(tid('events-add')); await typeEvent(); await save(); expect(says()).toBe('New Leave War event')
  })
  it('a bar, by both its dates', async () => {
    await camp({ scope: 'merge', from: a, to: b }); await openCamp(); await typeEvent(); await save(); expect(says()).toBe('Leave War event: Camp, 14–15 Jul')
  })
  it('“Edit presets” over an untouched event: closed; over a changed one, its ＋ row half filled too: both named, and Keep editing leaves both', async () => {
    await camp(); await openCamp(); await press(tid('event-edit-types')); await save(); expect([open(), card()]).toEqual([false, false])
    await doing(() => { setPage('leavewar') }); await press(tid(`evedit-0-${a}`)); await typeEvent(); await press(tid('event-edit-types'))
    await typeIn('[data-testid="evtype-add-name"]', 'Drill'); await typeIn('[data-testid="evtype-add-short"]', 'DR')
    await doing(() => { setPage('inputs') }); await line(d); await btn('hol-delete'); expect(says()).toBe(`${NAMED} · Leave War event presets`)
    await press(tid('discard-stay')); expect([kinds(d), val('evtype-add-name')]).toEqual([['ph'], 'Drill']); await btn('hol-delete'); await press(tid('discard-go')); expect([kinds(d), open()]).toEqual([[null], false])
  })
  it('“Edit presets” opened by itself stays, its ＋ row half filled, nothing asked', async () => {
    await camp(); await press(tid('settings-open')); await press(tid('settings-events')); await press(tid('events-presets'))
    await typeIn('[data-testid="evtype-add-name"]', 'Drill'); await typeIn('[data-testid="evtype-add-short"]', 'DR'); await save(); expect([kinds(d), card(), val('evtype-add-name')]).toEqual([['ph'], false, 'Drill'])
  })
  it('a preset changed in the window itself, or an Event row added, does not close it', async () => {
    await camp(); await openCamp(); await press(tid('event-edit-types')); await doing(() => { expect(updateEventType(0, { short: 'XY' })).toBeNull(); expect(addEventRow()).toBe(true) }); expect(open()).toBe(true)
  })
  it('“Save and add another” twice: the second asks nothing', async () => {
    await ready(ROADS['…by “Save and add another”']!); await btn('hol-save-more'); await press(tid('discard-go')); expect(open()).toBe(false)
    await typeIn('[data-testid="hol-name"]', 'Gala'); await pick(b); await btn('hol-save-more'); expect([card(), kinds(b, d)]).toEqual([false, ['ph', 'ph']])
  })
})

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
