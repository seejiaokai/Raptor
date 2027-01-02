/* THE HELPERS OF ui/eventwindow-holiday*.test.tsx (a holiday changed in the Calendar window, the Leave War's event window open): one suite in three files, so that they
   run side by side. Each file calls withThird() itself and hands `ended` to its own afterEach. */
import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { $, app, doing, goLeaveWar, guardTeardown, press, readSheet, settle, tid, typeIn } from './msq-guard-testkit'
import { activeEnvelope, setConflictChecker } from '../command'
import { CURPAGE, setPage } from '../state/view'
import { getState, holidayAdd, saveEvent, type EventSave } from '../leavewar/state/store'
import { dayFacts } from '../leavewar/sync'
import { _timelineEntries } from '../undo/timeline'
import { discardStanding } from '../ui/discard'
import { OILLIST, setDaysWin } from '../ui/pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

export const a = '2026-07-14', b = '2026-07-15', c = '2026-07-20', d = '2026-07-22', far = '2027-07-20', NAMED = 'Leave War event: Camp, 14 Jul', NOT_SAVED = 'This change could not be saved.'
export const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
export const ph = (iso: string, name = 'Trip') => doing(() => { expect(holidayAdd({ kind: 'ph', name, from: iso, to: iso })).toEqual({ ok: true }) })
/* as a click with the mouse or the keys does it: the button takes the keys, and the box typed in is left */
export const byButton = async (sel: string) => { await act(async () => { $(sel)!.focus() }); await press($(sel), sel) }
export const btn = (id: string) => byButton(`[data-testid="${id}"]`)
export const val = (id: string) => (tid(id) as HTMLInputElement | null)?.value ?? null
export const card = () => tid('discard-card') !== null
export const says = () => tid('discard-card')?.querySelector('.askcard-sub')?.textContent ?? null
export const kinds = (...isos: string[]) => isos.map(i => dayFacts(i).kind)
export const open = () => tid('event-sheet') !== null || tid('event-types-sheet') !== null
export const keysOn = () => (document.activeElement as HTMLElement | null)?.getAttribute('data-testid') ?? document.activeElement?.id
export const steps = () => _timelineEntries().filter(s => !s.undone).length
export const typeEvent = (v = 'Visit') => typeIn('[data-testid="event-text"]', v)

export async function camp(more: Partial<EventSave> = {}) { await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { kind: 'work', ...more }) }
export const openCamp = async () => { await press(tid('settings-open')); await press(tid('settings-events')); await press(tid(`evedit-0-${a}`)) }
/* the Calendar's Holidays list, on `year` */
export const calendar = async (year = '2026') => { await doing(() => { setDaysWin(`${year}-07-01`) }); if (tid('days-tab-holidays')) await press(tid('days-tab-holidays')) }
export const pick = async (...isos: string[]) => {
  for (const iso of isos) {
    for (let i = 0; i < 40 && !tid(`holcal-day-${iso}`); i++) await press(tid(tid('holcal')!.dataset.month! < iso.slice(0, 7) ? 'holcal-next' : 'holcal-prev'))
    await press(tid(`holcal-day-${iso}`)); if (isos.length === 1) await press(tid(`holcal-day-${iso}`))
  }
}
export const add = async (name: string, ...isos: string[]) => { await press(tid('hol-add')); await typeIn('[data-testid="hol-name"]', name); await pick(...isos) }
export const line = (iso: string) => press($(`.hol-line[data-from="${iso}"]`), `the holiday on ${iso}`)
export const sheet = (...isos: string[]) => readSheet(['From,To,Name,Kind', ...isos.map((i, n) => `${i},,Sheet ${n + 1},PH`)].join('\r\n'))

/* FOUR ROADS, each ready to be pressed: what it makes of the days b, c and d, and the button */
export type Road = { ready: () => Promise<void>; go: string; was: (string | null)[]; now: (string | null)[]; stands: () => unknown; left: unknown }
export const ROADS: Record<string, Road> = {
  'a holiday added': { ready: () => add('Fair', d), go: 'hol-save', was: [null, 'ph', null], now: [null, 'ph', 'ph'], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', d] },
  '…by “Save and add another”': { ready: () => add('Fair', d), go: 'hol-save-more', was: [null, 'ph', null], now: [null, 'ph', 'ph'], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', d] },
  'a holiday changed': { ready: async () => { await line(c); await typeIn('[data-testid="hol-name"]', 'Fair'); await pick(b) }, go: 'hol-save', was: [null, 'ph', null], now: ['ph', null, null], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Fair', b] },
  'a holiday deleted': { ready: () => line(c), go: 'hol-delete', was: [null, 'ph', null], now: [null, null, null], stands: () => [val('hol-name'), tid('hol-dates')?.dataset.from], left: ['Trip', c] },
  'a sheet’s holidays added': { ready: () => sheet(b, d), go: 'hol-pv-add', was: [null, 'ph', null], now: ['ph', 'ph', 'ph'], stands: () => tid('hol-pv-counts')?.textContent, left: '2 to add · 0 already here · 0 not read' },
}
export const roads = Object.entries(ROADS)
/* Camp open on the Leave War, a holiday on `c`; then the Inputs page, its Calendar, and the road ready */
export async function ready(road: Road, typed = true) {
  await camp(); await ph(c); await openCamp(); if (typed) await typeEvent()
  await doing(() => { setPage('inputs') }); await calendar(); await road.ready()
  expect([kinds(b, c, d), open(), card()]).toEqual([road.was, true, false])
}
/** after every test: the file's own afterEach */
export async function ended() { vi.restoreAllMocks(); setConflictChecker(null); await guardTeardown() }

/** the six tests of each road; two files share the roads between them */
export const roadTests = (some: typeof roads) => describe.each(some)('%s', (_name, road) => {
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
    await byButton('#undoBtn'); expect([kinds(b, c, d), card(), getState().period.days.find(x => x.date === a)?.events[0]]).toEqual([road.was, false, 'Camp'])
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
