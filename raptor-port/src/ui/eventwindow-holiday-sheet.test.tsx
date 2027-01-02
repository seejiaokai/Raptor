// @vitest-environment jsdom
/* THE SUITE OF eventwindow-holiday.test.tsx, its second file: a holiday deleted and a sheet’s holidays added, nothing changed and nothing closed, and which window is open. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, doing, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { setPage } from '../state/view'
import { addEventRow, deleteEvent, saveEvent, updateEventType } from '../leavewar/state/store'
import { ended, a, b, c, d, NAMED, ph, btn, val, card, says, kinds, open, typeEvent, camp, openCamp, calendar, pick, add, line, sheet, ROADS, roads, roadTests, ready } from '../test-support/eventwindow-holiday-kit'

withThird()
afterEach(ended)

roadTests(roads.slice(3))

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
