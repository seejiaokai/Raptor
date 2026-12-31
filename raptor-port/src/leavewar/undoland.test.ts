// @vitest-environment jsdom
/* WHERE UNDO AND REDO LEAVE THE LEAVE WAR'S GRID (owner, D670, 8 Oct 26): "if the change was already in view for the
   undo and redo, the screen should just remain there and show the undo/redo item, instead of snapping the change to the
   left of the screen. I understand if u scroll away from the screen and press undo/redo and it snaps back to 9feb it's
   ok."

   The grid is asked for a day through the store (`focusDay` → `focusDate` / `focusSeq`, read by `Matrix`). There are
   now TWO asks: the plain one — "put this day at the left", what a month button, the under-manned list, a new or a
   switched period want — and "only if it is out of view" (`focusDay(date, { ifHidden: true })` → `focusSoft`), which is
   what Undo and Redo send. What is pinned here is which ask each caller makes; whether a column IS in view is
   ui/inview.test.ts, and that the real grid stays put is the browser gate. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { render } from '@testing-library/react'
import { Matrix } from './ui/Matrix'
import * as columns from './ui/colwindow'
import { focusDateOf, setMemberTodayForTests } from './engine/opendates'
import { bringRowIntoView } from './ui/cellring'
import { HOOKS, storeBackend } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore, writeInputs } from '../state/store'
import { setSession } from '../state/auth'
import { globalRedo, globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { setFlyDays, setFlyRule } from '../state/flyplan'
import { setPage } from '../state/view'
import { projectPeople } from './state/raptorRoster'
import { createWar, focusDay, getState, holidayAdd, initStore as lwInitStore, lwHistInit, selectWar, setPeople, setRole, takeFocusRow } from './state/store'
import { memoryBackend } from './state/storage'
import { wireLeaveWarSync } from './sync'

const toast = HOOKS.toast
const mem = new Map<string, string>()
beforeEach(() => {
  /* the scheduler's settings rows (a day's class) need somewhere to be written */
  mem.clear()
  storeBackend.impl = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { if (v === 'null') mem.delete(k); else mem.set(k, v) }, keys: () => [...mem.keys()] } as any
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  setRole('admin')
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null); storeBackend.impl = null })

const ask = () => { const s = getState(); return { date: s.focusDate, soft: s.focusSoft, seq: s.focusSeq } }

it('a soft date outside the current period leaves the first drawn months at the usual landing (D672)', () => {
  const width = vi.spyOn(document.documentElement, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 390, 800))
  const initial = vi.spyOn(columns, 'windowAround')
  const today = '2026-09-14'
  setMemberTodayForTests(today)
  try {
    const month = Number(focusDateOf(getState().period, today).slice(5, 7)) - 1
    expect(month).toBeGreaterThan(0)
    focusDay('2031-04-03', { ifHidden: true })
    const grid = render(createElement(Matrix))
    grid.unmount()
    expect(initial.mock.calls[0]).toEqual([12, month])
  } finally {
    initial.mockRestore()
    width.mockRestore()
    setMemberTodayForTests(null)
  }
})

function checkRowAtScale(scale: number, check: (measure: (y: number) => number) => void) {
  const page = document.createElement('div')
  page.id = 'page-leavewar'
  page.innerHTML = '<div class="mxfixed"></div><div data-testid="row-last"></div><div class="mx-hbar"></div>'
  document.body.append(page)
  const top = 100, foot = 600, height = 20
  vi.stubGlobal('devicePixelRatio', scale)
  vi.spyOn(page.querySelector('.mxfixed')!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, top))
  vi.spyOn(page.querySelector('.mx-hbar')!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, foot, 800, 15))
  const row = vi.spyOn(page.querySelector('[data-testid="row-last"]')!, 'getBoundingClientRect')
  const scroll = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(fn => { fn(0); return 1 })
  try {
    check(y => {
      row.mockReturnValue(new DOMRect(0, y, 800, height))
      scroll.mockClear()
      bringRowIntoView('last', '2026-02-09')
      return scroll.mock.calls.length
    })
  } finally {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    page.remove()
  }
}

it.each([1, 1.25, 2])('at scale %s a row moves only from one device pixel behind either edge (D672)', scale => {
  checkRowAtScale(scale, measure => {
    for (const edge of ['top', 'foot']) {
      for (const pixels of [0, 0.75, 1]) {
        const cut = pixels / scale
        const y = edge === 'top' ? 100 - cut : 580 + cut
        expect.soft(measure(y), `${edge}, ${pixels} device pixels`).toBe(pixels < 1 ? 0 : 1)
      }
    }
  })
})

it.each([1.25, 3])('at scale %s a row cut by exactly one device pixel at the foot moves even with float32 rounding (D672)', scale => {
  checkRowAtScale(scale, measure => {
    expect(measure(Math.fround(580 + 1 / scale))).toBe(1)
  })
})

it('only a day panel at the foot across the changed cell adds room to the end of the grid (D672)', () => {
  const page = document.createElement('div')
  page.id = 'page-leavewar'
  page.innerHTML = '<div class="mx-outer"><div data-testid="row-last"><div data-testid="cell-last-2026-02-09"></div></div></div><div class="lwday"></div>'
  document.body.append(page)
  const outer = page.querySelector<HTMLElement>('.mx-outer')!
  const row = outer.firstElementChild!
  vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, innerHeight + 10, 1200, 20))
  vi.spyOn(row.firstElementChild!, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, innerHeight + 10, 30, 20))
  const panel = vi.spyOn(page.querySelector('.lwday')!, 'getBoundingClientRect')
  vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(fn => { fn(0); return 1 })
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(innerHeight + 30)
  try {
    panel.mockReturnValue(new DOMRect(0, 100, 300, 160))
    bringRowIntoView('last', '2026-02-09')
    expect(outer.style.paddingBottom).toBe('')
    panel.mockReturnValue(new DOMRect(130, innerHeight - 160, 300, 160))
    bringRowIntoView('last', '2026-02-09')
    expect(outer.style.paddingBottom).toBe('')
    panel.mockReturnValue(new DOMRect(120, innerHeight - 160, 300, 160))
    bringRowIntoView('last', '2026-02-09')
    expect(parseFloat(outer.style.paddingBottom)).toBeGreaterThan(0)
    outer.style.paddingBottom = ''
    panel.mockReturnValue(new DOMRect(0, innerHeight - 160, innerWidth, 160))
    bringRowIntoView('last', '2026-02-09')
    expect(parseFloat(outer.style.paddingBottom)).toBeGreaterThan(0)
  } finally {
    vi.restoreAllMocks()
    page.remove()
  }
})

describe('the two asks', () => {
  it('the plain ask is a jump: the day goes to the left wherever it was', () => {
    const n = ask().seq
    focusDay('2026-02-09')
    expect(ask()).toEqual({ date: '2026-02-09', soft: false, seq: n + 1 })
  })
  it('"only if hidden" is the other: the same day, marked soft — and asked twice it is two asks', () => {
    const n = ask().seq
    focusDay('2026-02-09', { ifHidden: true })
    expect(ask()).toEqual({ date: '2026-02-09', soft: true, seq: n + 1 })
    focusDay('2026-02-09', { ifHidden: true })
    expect(ask().seq).toBe(n + 2)
  })
  it('a plain ask after a soft one is plain again — the mark never sticks', () => {
    focusDay('2026-02-09', { ifHidden: true })
    focusDay('2026-03-02')
    expect(ask().soft).toBe(false)
  })
  it('switching the period on screen is a jump, never a soft ask', () => {
    createWar('Next', '2031-01-01', '2031-12-31')
    focusDay('2026-02-09', { ifHidden: true })
    selectWar(getState().wars.find(w => w.period.name === 'Next')!.period.id)
    expect(ask().soft).toBe(false)
    expect(ask().date).toBe('2031-01-01')
  })
})

describe('Undo and Redo ask softly', () => {
  /* A Wednesday in November changes just as the first Wednesday in January does. Neither press
     should take him away from the one he is reading (D670 (2), D672, chat 376's three reads). */
  it.each([false, true])('a weekday rule has no one day to land on (another period picked: %s)', other => {
    setPage('leavewar')
    if (other) createWar('Next', '2031-01-01', '2031-12-31')
    setFlyRule({ wd: 3, cls: 'night', from: '2026-01-07' })
    const period = other ? getState().wars.find(w => w.period.name === 'Next')!.period.id : getState().currentId
    if (other) selectWar(period)
    focusDay(other ? '2031-11-05' : '2026-11-04')
    const before = ask()
    for (const step of [globalUndo, globalRedo]) {
      expect(step().ok).toBe(true)
      expect(getState().currentId).toBe(period)
      expect(ask()).toEqual(before)
    }
  })
  it('an absence filed on Inputs, undone and redone on the Leave War, asks for its day and man (D670, D672)', () => {
    const person = getState().people[0].id
    setPage('inputs')
    writeInputs(() => {
      INPUTS.push({ person, type: 'LL', date: 'Nov 5', yr: 2026, allday: true, iid: 'war-absence' } as any)
    })
    setPage('leavewar')
    for (const step of [globalUndo, globalRedo]) {
      focusDay('2026-02-02')
      expect(step().ok).toBe(true)
      expect(ask()).toMatchObject({ date: '2026-11-05', soft: true })
      expect(takeFocusRow('2026-11-05')).toBe(person)
    }
  })
  it('a holiday undone, then redone: each lands on its day with the soft ask', () => {
    holidayAdd({ kind: 'ph', name: 'National Day', from: '2026-08-10', to: '2026-08-10' })
    focusDay('2026-01-05')                                   // he is looking somewhere else, by a plain jump
    expect(globalUndo().ok).toBe(true)
    expect(ask()).toMatchObject({ date: '2026-08-10', soft: true })
    focusDay('2026-01-05')
    expect(globalRedo().ok).toBe(true)
    expect(ask()).toMatchObject({ date: '2026-08-10', soft: true })
  })
  it('a Required figure typed on the Leave War, undone: the same', () => {
    setPage('leavewar')
    setFlyDays([{ iso: '2026-02-09', p: 12 }])
    focusDay('2026-01-05')
    expect(globalUndo().ok).toBe(true)
    expect(ask()).toMatchObject({ date: '2026-02-09', soft: true })
  })
  /* BOTH BLIND READS OF D672'S ROW (chat 375 — the fresh Opus F3a, Astra F6): a day's class shows on the Leave War as well
     as the calendars, so pressed on the war its Undo stays there — but only a step whose own page is the war asked the grid
     for a day, so the class changed back on 5 Nov while he looked at February, unseen (D670 (2) names "a day's class";
     D672). Pressed on the war, its day is asked softly too. */
  it("a day's class changed, Undo and Redo pressed on the Leave War: its day asked softly", () => {
    setPage('leavewar')
    setFlyDays([{ iso: '2026-11-05', cls: 'night' }])
    focusDay('2026-02-02')
    expect(globalUndo().ok).toBe(true)
    expect(ask(), 'Undo').toMatchObject({ date: '2026-11-05', soft: true })
    focusDay('2026-02-02')
    expect(globalRedo().ok).toBe(true)
    expect(ask(), 'Redo').toMatchObject({ date: '2026-11-05', soft: true })
  })
})

/* AN UNDO PRESSED ON ANOTHER PAGE, WITH THE WAR LEFT FROM BALANCES (the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], F2,
   11 Dec 26): since his D3606 leaving the Leave War from Balances keeps Balances up, so the Undo's landing found Balances
   standing in the grid's place and the grid's day never shown — the soft ask is dropped while another page stands there
   (Matrix.tsx). A change out of view is moved to (D672): coming from another page the grid is put in front, as the bell's
   line does (sync.ts openWarAt). An Undo pressed ON the Leave War while he reads Balances still moves nothing (the Balances
   builder's 4 — the page he reads is not moved). */
describe('an Undo from another page with Balances left up (D672, D3606)', () => {
  it('Undo of New period leaves the period already in view alone', () => {
    setPage('leavewar')
    const other = getState().wars[1]!.period.id
    selectWar(other)
    expect(createWar('Next', '2031-01-01', '2031-12-31')).toBe('created')
    expect(getState().currentId).toBe(other)
    expect(globalUndo().ok).toBe(true)
    expect(getState().wars.some(w => w.period.name === 'Next')).toBe(false)
    expect(getState().currentId).toBe(other)
  })
  it.each(['balances', 'approvals'] as const)('Undo and Redo of an award leave %s on the period in view (D4006)', async page => {
    const { lwPage, setBalancesUp, setApprMode, apprStepAsked } = await import('./ui/lwnav')
    const { grantOil } = await import('./state/store')
    setPage('leavewar')
    const pid = getState().people[0].id
    createWar('Next', '2031-01-01', '2031-12-31')
    const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
    selectWar(next)
    if (page === 'balances') setBalancesUp(true)
    else setApprMode('page')
    try {
      expect(grantOil([pid], 1, '2026-02-10', 'walk')).toBeNull()
      for (const step of [globalUndo, globalRedo]) {
        expect(step().ok).toBe(true)
        expect(lwPage()).toBe(page)
        expect(getState().currentId).toBe(next)
        expect(apprStepAsked()).toBeNull() // Only a request change can move Approvals. An award changes the ledger.
      }
    } finally {
      setApprMode('off')
      setBalancesUp(false)
    }
  })
  it('a holiday added on the grid, Balances left up, Undo pressed on Inputs: the grid in front, the day asked', async () => {
    const { lwPage, setBalancesUp } = await import('./ui/lwnav')
    setPage('leavewar')
    holidayAdd({ kind: 'ph', name: 'National Day', from: '2026-08-10', to: '2026-08-10' })
    setBalancesUp(true)
    setPage('inputs')
    expect(globalUndo().ok).toBe(true)
    expect(lwPage()).toBe('grid')
    expect(ask()).toMatchObject({ date: '2026-08-10', soft: true })
    setBalancesUp(false)
  })
  it('the same Undo pressed on the Leave War while he reads Balances: Balances stays', async () => {
    const { lwPage, setBalancesUp } = await import('./ui/lwnav')
    setPage('leavewar')
    holidayAdd({ kind: 'ph', name: 'National Day', from: '2026-08-10', to: '2026-08-10' })
    setBalancesUp(true)
    expect(globalUndo().ok).toBe(true)
    expect(lwPage()).toBe('balances')
    setBalancesUp(false)
  })
  /* WALKER C OF THE RE-WALK (chat 357, 11 Dec 26): the holiday above landed on the grid, but leave PLACED AND APPROVED on
     the grid (Auto-approve on — `lw.placeApproved`), Balances left up, Undo pressed on Inputs, came forward on Balances:
     the day undone never shown. Redo the same. */
  it('leave placed and approved on the grid, Balances left up, Undo then Redo pressed on Inputs: the grid in front, the day asked', async () => {
    const { lwPage, setBalancesUp } = await import('./ui/lwnav')
    const { placeApproved } = await import('./state/store')
    setPage('leavewar')
    const pid = getState().people[0].id
    expect(placeApproved([{ personId: pid, date: '2026-09-15' }], 'LL').written).toBe(1)
    setBalancesUp(true)
    setPage('inputs')
    expect(globalUndo().ok).toBe(true)
    expect(lwPage(), 'Undo: the grid, not Balances').toBe('grid')
    expect(ask()).toMatchObject({ date: '2026-09-15', soft: true })
    setBalancesUp(true)
    setPage('inputs')
    expect(globalRedo().ok).toBe(true)
    expect(lwPage(), 'Redo: the grid, not Balances').toBe('grid')
    setBalancesUp(false)
  })
  /* ASTRA'S READ OF D672'S ROW (chat 375, F1): an OIL award, and leave placed and approved, leave no war record and no
     cell — the period they were made in was not known to the landing, so with another period picked since, the Undo asked
     THAT period's grid for a day it does not hold (and brought a man's row into view in the wrong year). The day's own
     period comes forward first. */
  it('an award and approved leave made in one period, another period picked since: Undo and Redo bring their own period forward', async () => {
    const { placeApproved } = await import('./state/store')
    setPage('leavewar')
    const first = getState().currentId
    const pid = getState().people[0].id
    const { grantOil } = await import('./state/store')
    // Creating a period is itself undoable. Set it up before the two steps under test.
    createWar('Next', '2031-01-01', '2031-12-31')
    const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
    expect(grantOil([pid], 1, '2026-02-10', 'walk')).toBeNull()
    expect(placeApproved([{ personId: pid, date: '2026-09-15' }], 'LL').written).toBe(1)
    for (const [step, date] of [[globalUndo, '2026-09-15'], [globalUndo, '2026-02-10'], [globalRedo, '2026-02-10'], [globalRedo, '2026-09-15']] as const) {
      selectWar(next)
      expect(step().ok).toBe(true)
      expect(getState().currentId, `${step.name} of ${date}: its own period in front`).toBe(first)
      expect(ask()).toMatchObject({ date, soft: true })
    }
  })
  /* THE FRESH OPUS READ OF THE FIX ABOVE (chat 358, 11 Dec 26): that fix landed on the leave's FIRST day — a day cut from
     the end of a long approved leave, undone on the grid with the change in view, moved the grid to the leave's start, the
     day put back out of view (D670, D672). The day that changed is asked: the one covered by one side and not the other. */
  it('approved leave 1-21 Sep, its last day deleted, Undo then Redo: the day asked is the one changed', async () => {
    const { placeApproved, changeAbsenceById } = await import('./state/store')
    const { leaveInputAt } = await import('./sync')
    setPage('leavewar')
    const pid = getState().people[0].id
    const cells = Array.from({ length: 21 }, (_, i) => ({ personId: pid, date: `2026-09-${String(i + 1).padStart(2, '0')}` }))
    expect(placeApproved(cells, 'LL').written).toBeGreaterThan(0)
    const iid = String(leaveInputAt(pid, '2026-09-21')!.iid)
    expect(changeAbsenceById(pid, '2026-09-21', iid, 'removed')).toBeNull()
    focusDay('2026-09-21')
    expect(globalUndo().ok).toBe(true)
    expect(ask(), 'Undo: the day put back').toMatchObject({ date: '2026-09-21', soft: true })
    focusDay('2026-01-05')
    expect(globalRedo().ok).toBe(true)
    expect(ask(), 'Redo: the day taken away again').toMatchObject({ date: '2026-09-21', soft: true })
  })
  /* A LEAVE CUT IN TWO (the reads of 29 Dec 26): its last part is a record of its own, and Redo landed on that part's first day, which had not changed */
  it('approved leave 9-11 Feb, its middle day deleted, then moved to 15 Sep: Undo and Redo ask for the day that changed', async () => {
    const { placeApproved, changeAbsenceById, moveRecords } = await import('./state/store')
    const { leaveInputAt } = await import('./sync')
    setPage('leavewar')
    const pid = getState().people[0].id
    expect(placeApproved(['09', '10', '11'].map(d => ({ personId: pid, date: `2026-02-${d}` })), 'LL').written).toBe(3)
    const iid = () => String(leaveInputAt(pid, '2026-02-10')!.iid)
    expect(changeAbsenceById(pid, '2026-02-10', iid(), 'removed')).toBeNull()
    expect(globalUndo().ok).toBe(true); expect(ask(), 'deleted, Undo').toMatchObject({ date: '2026-02-10' })
    focusDay('2026-09-01')
    expect(globalRedo().ok).toBe(true); expect(ask(), 'deleted, Redo').toMatchObject({ date: '2026-02-10' })
    expect(globalUndo().ok).toBe(true)
    const delta = (Date.parse('2026-09-15') - Date.parse('2026-02-10')) / 86400000
    expect(moveRecords([{ personId: pid, date: '2026-02-10', kind: 'absence', id: iid() } as never], delta)).toBe('moved')
    expect(globalUndo().ok).toBe(true); expect(ask(), 'moved, Undo').toMatchObject({ date: '2026-02-10' })
    expect(globalRedo().ok).toBe(true); expect(ask(), 'moved, Redo').toMatchObject({ date: '2026-09-15' })
  })
  /* THE FRESH OPUS READ OF THAT FIX (chat 358, F1): a step that changed only an approved leave's WORDS (the drag window's
     remarks, `lw.reqmeta`) changed no day — pressed on the grid it asked for the leave's first day, so with 1 Sep out of
     view the grid jumped from the days he was working on (D670); before this job it asked for nothing. Pressed on the war
     it asks for nothing again; pressed on another page it still brings the grid forward at the leave's first day (D672). */
  it('only the words of a long approved leave changed: Undo on the grid moves nothing, from Inputs the grid at its first day', async () => {
    const { placeApproved, inOneWarCommand } = await import('./state/store')
    const { leaveInputAt } = await import('./sync')
    const { setLeaveRemarks } = await import('../ui/inputedit')
    const { lwPage, setBalancesUp } = await import('./ui/lwnav')
    setPage('leavewar')
    const pid = getState().people[0].id
    const cells = Array.from({ length: 21 }, (_, i) => ({ personId: pid, date: `2026-09-${String(i + 1).padStart(2, '0')}` }))
    expect(placeApproved(cells, 'LL').written).toBeGreaterThan(0)
    const words = () => inOneWarCommand('lw.reqmeta', () => { setLeaveRemarks(leaveInputAt(pid, '2026-09-18')!, 'new words', pid, [], undefined) })
    words()
    focusDay('2026-09-18')
    const n = ask().seq
    expect(globalUndo().ok).toBe(true)
    expect(ask().seq, 'Undo on the grid: no ask').toBe(n)
    expect(globalRedo().ok).toBe(true)
    expect(ask().seq, 'Redo on the grid: no ask').toBe(n)
    setBalancesUp(true)
    setPage('inputs')
    expect(globalUndo().ok).toBe(true)
    expect(lwPage(), 'from Inputs: the grid, not Balances').toBe('grid')
    expect(ask()).toMatchObject({ date: '2026-09-01', soft: true })
    setBalancesUp(false)
  })
})
