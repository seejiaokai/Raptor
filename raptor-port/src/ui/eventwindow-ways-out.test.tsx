// @vitest-environment jsdom
/* EVERY WAY OUT OF THE LEAVE WAR'S EVENT WINDOW ASKS "DISCARD WHAT YOU TYPED?" AT ONE CHANGE (his D4992; the ways out: D3413), in the whole app, and the question names what is at risk:
   the event as its window reads while the Leave War is the page shown, and in full from any other page, where "Event 1" says nothing. What counts as a change is
   leavewar/ui/eventwindow-asks.test.tsx. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { setPage } from '../state/view'
import { UNIT } from '../engine/unitview'
import { createWar, getState, saveEvent, type EventSave } from '../leavewar/state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const a = '2026-07-14', b = '2026-07-15'
const put = (date: string, text: string, more: Partial<EventSave> = {}) => doing(() => { expect(saveEvent({ line: 0, date, scope: 'day', text, was: null, ...more })).toEqual({ ok: true }) })
const at = (iso: string) => getState().period.days.find(d => d.date === iso)!.events[0] || ''
const byButton = async (sel: string) => { await act(async () => { $(sel)!.focus() }); await press($(sel), sel) }
const list = async () => { await press(tid('settings-open')); await press(tid('settings-events')) }
const openLine = async (iso = a) => { await list(); await press(tid(`evedit-0-${iso}`)) }
const name = (v: string) => typeIn('[data-testid="event-text"]', v)
const card = () => tid('discard-card')
const says = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const val = (id: string) => (tid(id) as HTMLInputElement | null)?.value
const escape = () => act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
async function camp(more: Partial<EventSave> = {}) { await app('hunter'); await goLeaveWar(); await put(a, 'Camp', { kind: 'work', ...more }) }
const pick149 = async () => { await byButton('#sqnMenuBtn'); await byButton('#sqnMenu .sqm-row[data-unit="u149"]') }
const pick2029 = async () => {
  const sel = tid('war-picker') as HTMLSelectElement
  await act(async () => { sel.focus(); fireEvent.change(sel, { target: { value: getState().wars.find(w => w.period.name === '2029')!.period.id } }) })
}

describe('each way out, with one change: the name’s capitals', () => {
  const ways: [string, () => Promise<void>][] = [
    ['the ✕', () => press(tid('event-cancel'))], ['Escape', escape], ['a tap outside', () => press(tid('sheet-scrim'))],
    ['Undo', () => byButton('#undoBtn')], ['Logout', () => byButton('#logout')], ['another squadron', pick149], ['another period', pick2029],
  ]
  it.each(ways)('%s: asked, and nothing has happened yet; Keep editing keeps it all', async (_way, go) => {
    await app('hunter'); await goLeaveWar(); const here = getState().currentId
    await doing(() => { expect(createWar('2029', '2029-01-01', '2029-12-31')).toBe('created') })
    await pick(here); await put(a, 'Camp', { kind: 'work' }); await openLine(); await name('camp'); await go()
    expect([says(), at(a), UNIT, getState().currentId]).toEqual(['Event 1', 'Camp', 'u142', here])
    await press(tid('discard-stay')); expect([card(), val('event-text')]).toEqual([null, 'camp'])
  })
  it.each(ways)('%s, the change put back: nothing asked', async (_way, go) => {
    await app('hunter'); await goLeaveWar(); const here = getState().currentId
    await doing(() => { expect(createWar('2029', '2029-01-01', '2029-12-31')).toBe('created') })
    await pick(here); await put(a, 'Camp', { kind: 'work' }); await openLine(); await name('camp'); await name('Camp'); await go()
    expect([card(), tid('event-sheet')]).toEqual([null, null])
  })
  const pick = async (id: string) => { const sel = tid('war-picker') as HTMLSelectElement; await act(async () => { fireEvent.change(sel, { target: { value: id } }) }) }
  it('Redo', async () => {
    await camp(); await put(b, 'Visit'); await byButton('#undoBtn'); await openLine(); await name('camp'); await byButton('#redoBtn')
    expect([says(), at(b)]).toEqual(['Event 1', '']); await press(tid('discard-go')); expect([tid('event-sheet'), at(b)]).toEqual([null, 'Visit'])
  })
  it('a page change alone closes nothing, so it asks nothing; back on the Leave War the change stands', async () => {
    await camp(); await openLine(); await name('camp'); await doing(() => { setPage('inputs') }); expect(card()).toBeNull()
    await doing(() => { setPage('leavewar') }); expect(val('event-text')).toBe('camp')
  })
})

describe('“Edit presets” over a changed event', () => {
  const over = async () => { await camp(); await openLine(); await name('camp'); await press(tid('event-edit-types')) }
  it.each<[string, () => Promise<void>]>([['Escape', escape], ['a tap outside', () => press(tid('sheet-scrim'))], ['Undo', () => byButton('#undoBtn')]])('%s: asked, and it names the event', async (_way, go) => {
    await over(); await go(); expect(says()).toBe('Event 1')
  })
  it('two boxes of its ＋ row as well: both named', async () => {
    await over(); await typeIn('[data-testid="evtype-add-name"]', 'Drill'); await typeIn('[data-testid="evtype-add-short"]', 'DR')
    await escape(); expect(says()).toBe('Event 1 · Event presets'); await press(tid('discard-stay'))
    await byButton('#undoBtn'); expect(says()).toBe('Event 1 · Event presets')
  })
  it('two boxes of its ＋ row, the event untouched: the presets alone', async () => {
    await camp(); await openLine(); await press(tid('event-edit-types')); await typeIn('[data-testid="evtype-add-name"]', 'Drill')
    await typeIn('[data-testid="evtype-add-short"]', 'DR'); await byButton('#undoBtn'); expect(says()).toBe('Event presets')
  })
  it('“‹” asks nothing, then the ✕ asks', async () => {
    await over(); await press(tid('types-back')); expect([card(), val('event-text')]).toEqual([null, 'camp'])
    await press(tid('event-cancel')); expect(says()).toBe('Event 1')
  })
})

describe('the question’s name for it', () => {
  const away = async () => { await doing(() => { setPage('inputs') }); await byButton('#undoBtn'); return says() }
  it('one day, from another page: in full, by the name it was opened with and never what he typed', async () => {
    await camp(); await openLine(); await name('Visit'); expect(await away()).toBe('Leave War event: Camp, 14 Jul')
    await press(tid('discard-stay')); await doing(() => { setPage('leavewar') }); await byButton('#undoBtn'); expect(says(), 'read as it is asked').toBe('Event 1')
  })
  it('a bar; a name with a dot in it is one name', async () => {
    await camp({ scope: 'merge', from: a, to: b, text: 'Camp · north' }); await openLine(); await name('Visit'); expect(await away()).toBe('Leave War event: Camp, north, 14–15 Jul')
  })
  it('a new one from the Events list, with no dates yet', async () => {
    await camp(); await list(); await press(tid('events-add')); await name('Visit'); await byButton('#undoBtn'); expect(says()).toBe('New event')
    await press(tid('discard-stay')); expect(await away()).toBe('New Leave War event')
  })
  it('a new one on a day', async () => {
    await camp(); await press(tid(`event-0-${b}`)); await name('Visit'); expect(await away()).toBe('New Leave War event, 15 Jul')
  })
  it('its presets with it; opened by themselves, at Logout', async () => {
    await camp(); await openLine(); await name('Visit'); await press(tid('event-edit-types'))
    await typeIn('[data-testid="evtype-add-name"]', 'Drill'); await typeIn('[data-testid="evtype-add-short"]', 'DR')
    expect(await away()).toBe('Leave War event: Camp, 14 Jul · Leave War event presets')
    await press(tid('discard-go')); await doing(() => { setPage('leavewar') }); await press(tid('events-presets'))
    await typeIn('[data-testid="evtype-add-name"]', 'Drill'); await typeIn('[data-testid="evtype-add-short"]', 'DR')
    await byButton('#logout'); expect(says()).toBe('Event presets'); await press(tid('discard-stay'))
    await doing(() => { setPage('inputs') }); await byButton('#logout'); expect(says()).toBe('Leave War event presets')
  })
})
