// @vitest-environment jsdom
/* THE RING ON THE DATE ROW ONLY WHERE THE PERIOD HOLDS TODAY (his D4793, 29 Dec 26, beside D1177, D1266, D1449, D2158). A period picked puts the
   grid on a day of its own, and that day was ringed as if it were today: 1 January of next year's leave, on a June morning. The day the grid lands
   on is not changed. What changes is who may ring it:
     · THE PAGE'S OWN DAY (it opened, a period was picked, came back or was made, a squadron was picked, midnight passed): ringed only while today
       lies in the period on screen, its first and its last day counted in;
     · A DAY SOMEBODY ASKED FOR (the bell, Approvals' dates, the under-manned list, a clash, an Undo): ringed wherever it is, as ever.
   Read as he sees it, off the date row itself: both drawings of it, the grid's and the one frozen at the top. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HOOKS, storeBackend } from '../../engine/hooks'
import { setSession } from '../../state/auth'
import { initStore as raptorInitStore } from '../../state/store'
import { installGlobalUndo } from '../../state/undo-wire'
import { setPage } from '../../state/view'
import { globalRedo, globalUndo } from '../../undo'
import { _resetTimeline } from '../../undo/timeline'
import { setMemberTodayForTests } from '../engine'
import { LeaveWarPage } from '../LeaveWarPage'
import { projectPeople } from '../state/raptorRoster'
import { setLwOnScreen } from '../state/screen'
import { closeDates, createWar, dayTurned, focusDay, getState, holidayAdd, initStore, lwHistInit, lwStore, openDates, selectWar, setPeople, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { wireLeaveWarSync } from '../sync'
import { ringCell } from './cellring'
import { Topbar } from './Chrome'
import { Matrix } from './Matrix'

const toast = HOOKS.toast
beforeEach(() => {
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { if (v === 'null') mem.delete(k); else mem.set(k, v) }, keys: () => [...mem.keys()] } as any
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  initStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  setRole('admin'); setPage('leavewar')
})
afterEach(() => { cleanup(); HOOKS.toast = toast; _resetTimeline(); setSession(null); storeBackend.impl = null; setLwOnScreen(false); setMemberTodayForTests('2000-01-01') })

const today = (iso: string) => setMemberTodayForTests(iso)
const idOf = (name: string) => getState().wars.find(w => w.period.name === name)!.period.id
const made = (name: string, from: string, to: string) => { expect(createWar(name, from, to)).toBe('created'); return idOf(name) }
const pick = (id: string) => act(() => { selectWar(id) })
/* every ring on a date row, and that the day's every drawing wears it (the grid's own row and the frozen one) */
const rings = (): string[] => {
  const on = [...document.querySelectorAll<HTMLElement>('th.day.focus')].map(t => t.dataset.d!)
  const days = [...new Set(on)]
  for (const d of days) expect(on.filter(x => x === d).length, `${d} ringed on every drawing of the date row`).toBe(document.querySelectorAll(`th.day[data-d="${d}"]`).length)
  return days
}
const stands = () => getState().focusDate

describe('the page\'s own day: ringed only in a period that holds today (D4793)', () => {
  it('the first visit: today ringed where the period holds it', () => {
    today('2026-06-10'); render(<LeaveWarPage active={true} />)
    expect([stands(), rings()]).toEqual(['2026-06-10', ['2026-06-10']])
  })
  it('…and nothing where it does not', () => {
    today('2028-06-10'); render(<LeaveWarPage active={true} />)
    expect([stands()!.slice(0, 4), rings()], 'it lands as ever, unringed').toEqual(['2026', []])
  })
  it('a period picked, next year\'s: it lands on 1 January, unringed; this year\'s picked again: today, ringed', () => {
    today('2026-06-10'); pick('y2026'); render(<Matrix />)
    pick('y2027')
    expect([stands(), rings()]).toEqual(['2027-01-01', []])
    pick('y2026')
    expect([stands(), rings()]).toEqual(['2026-06-10', ['2026-06-10']])
  })
  it('next year\'s, its dates open from 1 February: it lands there, unringed', () => {
    today('2026-06-10'); pick('y2027'); expect(['set', 'unchanged']).toContain(openDates('2027-02-01', '2027-03-31')); pick('y2026'); render(<Matrix />)
    pick('y2027')
    expect([stands(), rings()]).toEqual(['2027-02-01', []])
  })
  it('a period that holds today, its open dates still to come: the first of them ringed, left as it was', () => {
    today('2026-06-10'); expect(openDates('2026-08-01', '2026-08-31')).toBe('set'); pick('y2027'); render(<Matrix />)
    pick('y2026')
    expect([stands(), rings()]).toEqual(['2026-08-01', ['2026-08-01']])
  })
  /* the period itself, never the year: JAN - MAR 29 in April is over */
  it.each([
    ['its first day', '2029-01-10', ['2029-01-10']], ['its last day', '2029-03-31', ['2029-03-31']],
    ['the day before it', '2029-01-09', []], ['the day after it, the same year', '2029-04-01', []],
  ])('a short period, today %s', (_say, now, want) => {
    today(now); const id = made('JAN - MAR 29', '2029-01-10', '2029-03-31'); render(<Matrix />)
    pick(id)
    expect(rings()).toEqual(want)
  })
  /* pressed through the window, as an admin makes one: the grid is sent to its first day by a second ask */
  it('New period made: its first day in view, unringed', () => {
    today('2026-06-10'); render(<><Topbar /><Matrix /></>)
    fireEvent.change(screen.getByTestId('war-picker'), { target: { value: String.fromCharCode(0) + 'new' } })
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL 28' } })
    const day = (iso: string) => {
      for (let i = 0; i < 72 && screen.getByTestId('war').getAttribute('data-month') !== iso.slice(0, 7); i++) fireEvent.click(screen.getByTestId('war-next'))
      fireEvent.click(screen.getByTestId(`war-day-${iso}`))
    }
    day('2028-07-01'); day('2028-07-31')
    fireEvent.click(screen.getByTestId('war-create'))
    expect([getState().period.name, stands(), rings()]).toEqual(['JUL 28', '2028-07-01', []])
  })
  it('Undo of a new period picked: the one that takes its place, by the same rule; Redo and pick: the same', () => {
    today('2028-06-10'); const id = made('Next', '2031-01-01', '2031-12-31'); render(<Matrix />)
    pick(id)
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect([getState().wars.some(w => w.period.name === 'Next'), stands()!.slice(0, 4), rings()], 'today is in no period').toEqual([false, '2026', []])
    act(() => { expect(globalRedo().ok).toBe(true) })
    pick('y2026'); pick(idOf('Next'))
    expect([stands(), rings()]).toEqual(['2031-01-01', []])
    today('2026-06-10')
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect([stands(), rings()], 'today is in the period that takes its place').toEqual(['2026-06-10', ['2026-06-10']])
  })
  it('another squadron\'s war in this one\'s place', () => {
    const world = (unit: string, from: string, to: string) => { const b = memoryBackend(); initStore(b, { unit }); setRole('admin'); selectWar(made(unit, from, to)); return b }
    today('2029-08-05')
    const later = world('u200', '2030-01-01', '2030-12-31'), now = world('u149', '2029-04-01', '2029-12-31')
    world('u142', '2029-01-01', '2029-12-31')
    render(<Matrix />)
    const load = (b: ReturnType<typeof memoryBackend>, unit: string) => act(() => { initStore(b, { unit, started: true, keepListeners: true }); setRole('admin') })
    load(later, 'u200')
    expect([stands(), rings()], 'its year does not hold today').toEqual(['2030-01-01', []])
    load(now, 'u149')
    expect([stands(), rings()], 'its year does').toEqual(['2029-08-05', ['2029-08-05']])
  })
})

describe('a day somebody asked for: ringed wherever it is (D2158, as ever)', () => {
  it.each([
    ['a request\'s dates on Approvals, the bell', () => ringCell(getState().people[0]!.id, '2027-03-02')],
    ['the under-manned list', () => focusDay('2027-03-02')],
    ['a clash line', () => focusDay('2027-03-02', { open: getState().people[0]!.id })],
    ['an Undo that names a day', () => focusDay('2027-03-02', { ifHidden: true })],
  ])('%s', (_say, ask) => {
    today('2026-06-10'); render(<Matrix />); pick('y2027')
    expect(rings(), 'the premise: nothing ringed').toEqual([])
    act(() => ask())
    expect(rings()).toEqual(['2027-03-02'])
  })
  it('the very day the page had landed on, asked for: ringed; the period picked afresh: not', () => {
    today('2026-06-10'); render(<Matrix />); pick('y2027')
    act(() => focusDay('2027-01-01'))
    expect(rings()).toEqual(['2027-01-01'])
    pick('y2026'); pick('y2027')
    expect([stands(), rings()]).toEqual(['2027-01-01', []])
  })
  it('a real Undo, of a holiday in next year\'s period: its day ringed', () => {
    today('2026-06-10'); pick('y2027')
    holidayAdd({ kind: 'ph', name: 'National Day', from: '2027-08-09', to: '2027-08-09' })
    render(<Matrix />)
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect([stands(), rings()]).toEqual(['2027-08-09', ['2027-08-09']])
  })
})

describe('midnight with the page left open (D1266 stays)', () => {
  const night = (was: string, now: string) => act(() => { today(now); dayTurned(was, now) })
  it.each(['the page\'s own', 'the same day asked for'])('an ordinary midnight, the ring on today: %s: it moves', who => {
    today('2026-06-10'); pick('y2027'); render(<Matrix />); pick('y2026')
    if (who !== 'the page\'s own') act(() => focusDay('2026-06-10'))
    expect(rings()).toEqual(['2026-06-10'])
    night('2026-06-10', '2026-06-11')
    expect(rings()).toEqual(['2026-06-11'])
  })
  it.each(['the page\'s own', 'the same day asked for'])('New Year\'s: %s: 31 December loses its ring, and 1 January of the year gone by gets none', who => {
    today('2026-12-31'); pick('y2027'); render(<Matrix />); pick('y2026')
    if (who !== 'the page\'s own') act(() => focusDay('2026-12-31'))
    expect(rings()).toEqual(['2026-12-31'])
    night('2026-12-31', '2027-01-01')
    expect(rings()).toEqual([])
  })
  it('New Year\'s, next year\'s period up: its first day is ringed from midnight', () => {
    today('2026-12-31'); render(<Matrix />); pick('y2027')
    expect(rings()).toEqual([])
    night('2026-12-31', '2027-01-01')
    expect(rings()).toEqual(['2027-01-01'])
  })
  it('the dates opened for bidding changed since the page landed: its own ring moves on all the same', () => {
    today('2026-02-14'); act(() => { closeDates('2026-01-01', '2026-12-31'); expect(openDates('2026-03-01', '2026-03-31')).toBe('set') })
    pick('y2027'); render(<Matrix />); pick('y2026')
    expect(rings()).toEqual(['2026-03-01'])
    act(() => { expect(openDates('2026-02-01', '2026-02-28')).toBe('set') })
    night('2026-02-14', '2026-02-15')
    expect(rings()).toEqual(['2026-02-15'])
  })
  it('another day he asked for stays ringed through the night, New Year\'s too', () => {
    today('2026-12-31'); pick('y2027'); render(<Matrix />); pick('y2026')
    act(() => focusDay('2026-11-05'))
    night('2026-12-30', '2026-12-31')
    expect(rings()).toEqual(['2026-11-05'])
    night('2026-12-31', '2027-01-01')
    expect(rings()).toEqual(['2026-11-05'])
  })
})

describe('a step refused or taken back puts back who chose the day, with the day', () => {
  it('a day asked for stands ringed again', () => {
    today('2026-06-10'); pick('y2027'); render(<Matrix />)
    act(() => { focusDay('2027-01-01'); holidayAdd({ kind: 'ph', name: 'Founders Day', from: '2027-05-05', to: '2027-05-05' }) })
    const snap = lwStore.capture()
    pick('y2026'); pick('y2027')
    expect(rings(), 'the page\'s own again').toEqual([])
    act(() => { lwStore.restore(snap); focusRedraw() })
    expect([stands(), rings()]).toEqual(['2027-01-01', ['2027-01-01']])
  })
})
/* the store put back says nothing by itself: a redraw, as the refused command's own end asks for */
function focusRedraw() { setRole('member'); setRole('admin') }
