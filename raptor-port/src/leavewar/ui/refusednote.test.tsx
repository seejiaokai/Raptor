/* THE BID WINDOWS' NOTE ABOUT A REFUSED BID A LEAVE WOULD REPLACE — round 15 of [LW-UNDO-LANDING-GAPS], step 5 (the plan
   docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md §4, §9 step 5; the approved drawing
   docs/mock/2026-12-15-lw-refused-note/, his D4118). One test a case of §4 — each "shows", each "No note" — and the
   step's extras: the days the leave cannot reach, the note following Duration and the range, the one combined line with a
   balance below zero, a refused press. Each names the ruling it holds. The scene is the plan's: Ranger (a member) has a
   refused LL on Tue 10 Feb; Saber is an admin. Where it stands on the screen, and that nothing below it moves, is the
   browser tests' (e2e/lw-refused-note.spec.ts): this room has no layout. */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../../engine/hooks'
import { PEOPLE, indexCallsigns } from '../../engine/people'
import { INPUTS } from '../../engine/inputs'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../../state/store'
import { accountsLoad, signIn, sessionFor } from '../../state/accounts'
import { installGlobalUndo } from '../../state/undo-wire'
import { globalUndo, globalRedo } from '../../undo'
import { _resetTimeline } from '../../undo/timeline'
import { NOTICES } from '../../state/notices'
import { noticeSeenLoad } from '../../state/noticeseen'
import { docAdd, docGet, rowDocIds } from '../../state/docs'
import { discardStanding } from '../../ui/discard'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { initStore as lwInitStore, lwHistInit, recordsAt, setBidStates, setCell, setCellRange, setPeople, setPostIn, setTypedBalance } from '../state/store'
import { refusedToClear } from '../state/refusednote'
import { setMemberTodayForTests } from '../engine'
import { memoryBackend } from '../state/storage'
import { projectPeople } from '../state/raptorRoster'
import { leaveInputAt, postOut, wireLeaveWarSync } from '../sync'
import { BidPicker } from './BidPicker'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'
import { refusedBelowZero, refusedNote, type NoteFacts, type ReplacedBid } from './refusedwords'

const mem: Record<string, string> = {}
let warDB: ReturnType<typeof memoryBackend>
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
const R = 'bane', PISTON = 'pump', CINCH = 'snap'
const MON = '2026-02-09', TUE = '2026-02-10', WED = '2026-02-11', THU = '2026-02-12'
const reqs = (p: string, d: string) => recordsAt(p, d).filter((r: any) => r.kind === 'request') as any[]
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')
const ranger = () => signInAs('us', 'us')
const noop = () => {}

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 0, 5, 9, 15, 0))
  try { localStorage.clear() } catch { /* none */ }
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v }, keys: () => Object.keys(mem) }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  NOTICES.length = 0
  warDB = memoryBackend()
  lwInitStore(warDB)
  raptorInitStore()
  accountsLoad()
  noticeSeenLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  setMemberTodayForTests('2026-01-05')
  saber()
})
afterEach(() => { cleanup(); HOOKS.toast = toast; setMemberTodayForTests(null); _resetTimeline(); resetSession(null) })

/** Ranger bids, Saber refuses: a refused bid of `code` on each of `days` (one leave where they are days in a row) */
function refuse(code = 'LL', days: string[] = [TUE], who = R, words?: { remarks?: string; docIds?: string[] }) {
  saber()
  expect(setCellRange(who, days[0]!, days[days.length - 1]!, code, words).written).toBe(days.length)
  expect(setBidStates(days.map(date => ({ personId: who, date })), 'refused').decided).toBe(days.length)
  expect(reqs(who, days[0]!)).toMatchObject([{ code, state: 'refused' }])
}
/** the one-day window, opened from the grid on a day of Ranger's row */
function open(date = TUE, who = R) {
  render(<Matrix />)
  fireEvent.click(screen.getByTestId(`cell-${who}-${date}`))
  return screen.getByTestId('bid-picker')
}
/** the one-day window itself, on a day whose two entries the grid would open as a list (a morning and an afternoon) */
function openWindow(current: string, dayState?: 'approved' | 'pending' | 'refused') {
  render(<BidPicker callsign="Ranger" personId={R} date={TUE} current={current} dates={[MON, TUE, WED, THU]} dayState={dayState} onClose={noop} />)
  return screen.getByTestId('bid-picker')
}
const sheet = () => screen.getByTestId('bid-picker')
const press = (id: string) => fireEvent.click(within(sheet()).getByTestId(id))
const note = () => within(sheet()).queryByTestId('bid-refused-note')?.textContent ?? null
/** the row directly above the Duration row */
const aboveDuration = (root: HTMLElement, portionId: string) => within(root).getByTestId(portionId).closest('.bidsheet-row')!.previousElementSibling as HTMLElement | null
const selOf = (people: string[], dates: string[]) => ({ people, from: dates[0]!, to: dates[dates.length - 1]!, cells: people.flatMap(p => dates.map(date => ({ personId: p, date }))) }) as any
const callsigns: Record<string, string> = { [R]: 'Ranger', [PISTON]: 'Piston', [CINCH]: 'Cinch' }
const drag = (people: string[], dates: string[], props: Partial<Parameters<typeof SelectSheet>[0]> = {}) =>
  render(<SelectSheet sel={selOf(people, dates)} people={id => callsigns[id] ?? id} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} {...props} />)

describe('the note shows, before he taps a leave, when a tap would replace a refused bid (D4069, D4185)', () => {
  it('D4069, D4185 — the one-day window on a day holding his refused bid, Whole day lit: one amber line of its own directly above the Duration row', () => {
    refuse()
    ranger()
    open()
    expect(note()).toBe("A new bid replaces Ranger's refused LL")
    const row = aboveDuration(sheet(), 'portion-full')!
    expect(row.getAttribute('data-testid')).toBe('bid-refnote-row')
    expect(row.querySelector('.note.warn')!.textContent).toBe("A new bid replaces Ranger's refused LL")
    /* never a question, never spoken aloud by itself (D3071) */
    expect(row.querySelector('[role="status"], [aria-live]')).toBeNull()
    expect(row.querySelector('button')).toBeNull()
  })

  it('D4185 — with no refused bid the window is exactly as before: no line and no room kept above the Duration row', () => {
    ranger()
    open()
    expect(note()).toBeNull()
    expect(within(sheet()).queryByTestId('bid-refnote-row')).toBeNull()
    expect(aboveDuration(sheet(), 'portion-full')!.getAttribute('data-testid')).toBe('bid-rmk-row')
  })

  it('D4069 — it follows Duration: an AM bid replaces the whole refused day, and says so; back on Whole day the first words return', () => {
    refuse()
    ranger()
    open()
    press('portion-am')
    expect(note()).toBe("An AM bid replaces Ranger's refused LL for the whole day")
    press('portion-pm')
    expect(note()).toBe("A PM bid replaces Ranger's refused LL for the whole day")
    press('portion-full')
    expect(note()).toBe("A new bid replaces Ranger's refused LL")
  })

  it('D4069 — after "Pick a range", when a day of the range holds one: it names that day only, and goes when the range is taken back', () => {
    refuse('LL', [WED])
    ranger()
    open(TUE)
    expect(note()).toBeNull()
    press('span-range')
    press(`span-day-${THU}`)
    expect(note()).toBe("A new bid replaces Ranger's refused LL on Wed 11 Feb only")
  })

  it('D4069 — the whole-leave window: "All 3 days" names the whole refused leave, the day tapped that day only (it follows the pick)', () => {
    refuse('LL', [MON, TUE, WED])
    ranger()
    open(TUE)
    expect(within(sheet()).getByTestId('scope-all').getAttribute('aria-pressed')).toBe('true')
    expect(note()).toBe("A new bid replaces all 3 days of Ranger's refused LL (9–11 Feb)")
    press('scope-day')
    expect(note()).toBe("A new bid replaces Ranger's refused LL on Tue 10 Feb only")
    /* …and the new bid's "till" is the day's own (the drawing's example 6b) */
    expect(within(sheet()).getByTestId('bid-tilldate').textContent).toBe('till 10 Feb')
  })

  it('D4116, D4120 — the drag window over several people names only the man whose refused bid goes, and lists his refused bid under the names, his name first', () => {
    refuse()
    saber()
    const { container } = drag([PISTON, R], [TUE])
    expect(screen.getByTestId('sel-refused-note').textContent).toBe("Placing leave replaces Ranger's refused LL")
    expect(aboveDuration(container as HTMLElement, 'sel-portion-full')!.getAttribute('data-testid')).toBe('sel-refnote-row')
    const lines = within(screen.getByTestId('sel-placed')).getAllByTestId('bid-placed-line')
    expect(lines).toHaveLength(1)
    expect(lines[0]!.textContent).toMatch(/^Ranger · LL · Placed Saber · Mon 5 Jan, 09:15 · Refused Saber · Mon 5 Jan, 09:15$/)
    expect(screen.getByTestId('sel-placed').textContent).not.toContain('Piston')
  })

  it('D4116, D4120, D4119 — three people, two refused bids: both named in the note and one line each, the half shown; nothing of the third', () => {
    refuse()
    refuse('OL*', [TUE], CINCH)
    drag([CINCH, PISTON, R], [TUE])
    expect(screen.getByTestId('sel-refused-note').textContent).toBe("Placing leave replaces Cinch's refused OL (PM) and Ranger's refused LL")
    const lines = within(screen.getByTestId('sel-placed')).getAllByTestId('bid-placed-line').map(l => l.textContent)
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(/^Cinch · OL \(PM\) · Placed /)
    expect(lines[1]).toMatch(/^Ranger · LL · Placed /)
  })

  it('D4069 — the drag window follows its Duration: AM over a refused afternoon shows no note, Whole day and PM show it', () => {
    refuse('LL*')
    drag([R], [TUE])
    expect(screen.getByTestId('sel-refused-note').textContent).toBe("Placing leave replaces Ranger's refused LL (PM)")
    fireEvent.click(screen.getByTestId('sel-portion-am'))
    expect(screen.queryByTestId('sel-refused-note')).toBeNull()
    fireEvent.click(screen.getByTestId('sel-portion-pm'))
    expect(screen.getByTestId('sel-refused-note').textContent).toBe("Placing PM leave replaces Ranger's refused LL (PM)")
  })

  it('D4090, D4097 — an admin’s window for another man, Auto-approve on or off: "Placing leave replaces …"', () => {
    refuse()
    saber()
    open()
    expect(within(sheet()).getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('true')
    expect(note()).toBe("Placing leave replaces Ranger's refused LL")
    press('bid-approve-tick')
    expect(within(sheet()).getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('false')
    expect(note()).toBe("Placing leave replaces Ranger's refused LL")
  })

  it('D4090 — a locked week, where the new bid really lands pending: the note shows, and after the tap the refused bid is gone', () => {
    refuse('OL', [THU])
    saber()
    stashPut('09/02/2026', 'null')
    try {
      open(THU)
      expect(note()).toBe("Placing leave replaces Ranger's refused OL")
      press('bid-LL')
      expect(reqs(R, THU).map(r => [r.code, r.state])).toEqual([['LL', 'pending']])
      expect(screen.getByText(/kept pending .*locked week/)).toBeTruthy()
    } finally {
      stashDrop('09/02/2026')
    }
  })
})

describe('no note where no refused bid would be replaced', () => {
  it('D4069 — a half that does not clash: a refused AM with PM lit shows none; Whole day and AM show it', () => {
    refuse('*LL')
    ranger()
    open()
    expect(note()).toBe("A new bid replaces Ranger's refused LL (AM)")
    press('portion-pm')
    expect(note()).toBeNull()
    press('portion-am')
    expect(note()).toBe("An AM bid replaces Ranger's refused LL (AM)")
  })

  it('D4069, D3038 — a range whose only refused bid sits on a day the range will skip: none for a whole-day range; a PM range reaches it', () => {
    /* Tuesday holds approved AM leave and a refused PM bid: a whole-day range skips Tuesday (D3038), a PM range does not */
    refuse('LL*')
    saber()
    expect(setCell(R, TUE, '*OL')).toBe(true)
    expect(setBidStates([{ personId: R, date: TUE }], 'approved').decided).toBe(1)
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL*', state: 'refused' }])
    ranger()
    open(MON)
    press('span-range')
    press(`span-day-${WED}`)
    expect(note()).toBeNull()
    expect(refusedToClear([MON, TUE, WED].map(date => ({ personId: R, date })), 'full')).toEqual([])
    press('portion-pm')
    expect(note()).toBe("A PM bid replaces Ranger's refused LL (PM) on Tue 10 Feb only")
    /* …and the write agrees with the note: the PM range replaces Tuesday's refused bid */
    press('bid-OL')
    expect(reqs(R, TUE).map(r => [r.code, r.state])).toEqual([['OL*', 'pending']])
  })

  it('D4097, D1544 — a day a medical holds, so no leave can be placed: no note, and the store’s question names nothing', () => {
    refuse()
    saber()
    expect(writeInputs(() => { INPUTS.push({ iid: 'med', person: R, type: 'OML', date: 'Feb 10', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' }) })).toBe(true)
    expect(reqs(R, TUE)).toMatchObject([{ state: 'refused' }])
    for (const portion of ['full', 'am', 'pm'] as const) expect(refusedToClear([{ personId: R, date: TUE }], portion)).toEqual([])
    /* …and no window with leave buttons opens on it: the day's two entries open its list, which places no leave */
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${R}-${TUE}`))
    expect(screen.queryByTestId('bid-refused-note')).toBeNull()
    expect(screen.queryByTestId('bid-LL')).toBeNull()
  })

  it('D4069 — another man’s refused bid is never touched: no note on Piston’s day, nor in a drag over Piston alone', () => {
    refuse()
    saber()
    open(TUE, PISTON)
    expect(note()).toBeNull()
    cleanup()
    drag([PISTON], [TUE])
    expect(screen.queryByTestId('sel-refused-note')).toBeNull()
    expect(screen.queryByTestId('sel-placed')).toBeNull()
  })

  it('D4097 — CSE, OD and the ⋯ remove nothing: the note’s words are about leave only, and a course filed leaves the refused bid whole', () => {
    refuse('LL', [TUE], R, { remarks: 'Wedding' })
    saber()
    open()
    expect(note()).toBe("Placing leave replaces Ranger's refused LL. Its remarks won't carry over.")
    press('bid-file-CSE')
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'refused', remarks: 'Wedding' }])
  })

  it('D4069 — a member’s day closed for bidding: the store’s question names nothing (no leave can be placed there)', () => {
    refuse()
    ranger()
    setMemberTodayForTests('2026-03-01')   // Tuesday is now before his today
    expect(refusedToClear([{ personId: R, date: TUE }], 'full')).toEqual([])
  })
})

describe('remarks on a drag over a refused bid', () => {
  const remarks = () => screen.getByTestId('sel-remarks') as HTMLTextAreaElement
  function mixedDrag(refusedRemark = 'Wedding') {
    refuse('LL', [TUE], R, { remarks: refusedRemark })
    expect(setCell(R, WED, 'OL', { remarks: 'Trip' })).toBe(true)
    drag([R], [TUE, WED])
  }
  function bidLL() {
    const tick = screen.getByTestId('sel-approve-tick')
    if (tick.getAttribute('aria-checked') === 'true') fireEvent.click(tick)
    fireEvent.click(screen.getByTestId('sel-LL'))
  }

  /* Both entries say Trip as the window opens. Thursday's medical keeps it open after LL replaces Tuesday's
     refused bid, so the two entries no longer agree. That redraw must not count as typing (D3613, D4097). */
  function partialDays() {
    refuse('LL', [TUE], R, { remarks: 'Trip' })
    expect(setCell(R, WED, 'OL', { remarks: 'Trip' })).toBe(true)
    expect(writeInputs(() => {
      INPUTS.push({ iid: 'med', person: R, type: 'OML', date: 'Feb 12', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    })).toBe(true)
  }

  function partialLL(untick = false) {
    partialDays()
    const onDone = vi.fn(), onClose = vi.fn(), onMove = vi.fn()
    drag([R], [TUE, WED, THU], { onDone, onClose, onMove })
    expect(remarks().value).toBe('Trip')
    if (untick) fireEvent.click(screen.getByTestId('sel-till'))
    bidLL()
    expect(onDone).toHaveBeenCalledWith(true, true)
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
    return { onClose, onMove }
  }

  it('D4097: a stretch’s words do not outlive the entry being refused in the same window — Undo, Redo and reload', () => {
    expect(setCell(R, TUE, 'LL', { remarks: 'Trip' })).toBe(true)
    expect(writeInputs(() => {
      INPUTS.push({ iid: 'med', person: R, type: 'OML', date: 'Feb 12', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    })).toBe(true)
    const sel = selOf([R], [TUE, WED, THU])
    const done = vi.fn()
    function Live() {
      useVersion()
      return <SelectSheet sel={sel} people={() => 'Ranger'} role="admin" canDecide onDone={done} onClose={noop} onMove={noop} />
    }
    render(<Live />)
    expect(remarks().value).toBe('Trip')
    bidLL()
    expect(done).toHaveBeenLastCalledWith(true, true)
    expect(reqs(R, WED)).toMatchObject([{ remarks: 'Trip' }])
    fireEvent.click(screen.getByTestId('sel-refuse'))
    expect(done).toHaveBeenLastCalledWith(true, true)
    expect(reqs(R, TUE)).toMatchObject([{ state: 'refused' }])
    fireEvent.click(screen.getByTestId('sel-OL'))
    expect(reqs(R, TUE)).toMatchObject([{ code: 'OL' }])
    const saved = () => [TUE, WED].map(d => reqs(R, d)[0].remarks ?? '')
    const placed = saved()
    cleanup()
    expect(globalUndo().ok).toBe(true)
    expect(reqs(R, TUE)).toMatchObject([{ state: 'refused', remarks: 'Trip' }])
    expect(globalRedo().ok).toBe(true)
    const redone = saved()
    _resetTimeline()
    lwInitStore(warDB)
    setPeople(projectPeople())
    wireLeaveWarSync()
    saber()
    expect([placed, redone, saved()]).toEqual([['', ''], ['', ''], ['', '']])
  })

  it.each([
    'LL', 'OL', 'OIL', 'CCL', 'EL', 'CL', 'FCL', 'PL', 'approve', 'refuse', 'move', 'cancel', 'escape',
    'outside', 'newpick', 'postin', 'postout', 'CSE', 'OD', 'ATCH', 'OTH',
  ])('D4097: untouched after a partial fill then %s', action => {
    partialDays()
    const flushRef: { current: (() => void) | null } = { current: null }
    const onDone = vi.fn()
    const click = (id: string) => fireEvent.click(screen.getByTestId(`sel-${id}`))
    drag([R], [TUE, WED, THU], {
      flushRef, onDone,
      onPostIn: (p, d) => { expect(setPostIn(p, d)).toBe(true) },
      onPostOut: (p, d, o) => { expect(postOut(p, d, o)).toBe(true) },
    })
    bidLL()
    expect(onDone).toHaveBeenCalledWith(true, true)
    if (action === 'escape') fireEvent.keyDown(document, { key: 'Escape' })
    else if (action === 'newpick') act(() => flushRef.current!())
    else if (action === 'outside') {
      const table = document.createElement('table')
      table.className = 'mx'
      const cell = table.insertRow().insertCell()
      cell.dataset.testid = 'cell-test'
      document.body.append(table)
      try { fireEvent.click(cell) } finally { table.remove() }
    } else if (action === 'postin' || action === 'postout') {
      click('more')
      click(action)
      click(action === 'postin' ? 'pi-confirm' : 'po-confirm')
      expect(onDone).toHaveBeenLastCalledWith(true)
    } else if (['CSE', 'OD', 'ATCH', 'OTH'].includes(action)) {
      if (action === 'ATCH' || action === 'OTH') click('more')
      const ids = new Set(INPUTS.map(x => x.iid))
      click(`file-${action}`)
      const filed = INPUTS.filter(x => !ids.has(x.iid))
      expect(filed.length).toBeGreaterThan(0)
      expect(filed.every(x => !x.remarks)).toBe(true)
    } else click(action)
    const saved = action === 'approve' ? leaveInputAt(R, TUE) : recordsAt(R, TUE).find(r => r.kind === 'request')
    expect(saved).toBeTruthy()
    expect(saved?.remarks ?? '').toBe('')
  })

  it('D4097: Undo with the partial fill still open closes it without a write, leaving Redo the clean bid', () => {
    partialDays()
    /* The grid drops its selection on restore. Only the day under the pointer needs standing in for here,
       since jsdom has no layout. Let the drag's trailing click land before pressing LL. */
    render(<Matrix />)
    const start = screen.getByTestId(`cell-${R}-${TUE}`), end = screen.getByTestId(`cell-${R}-${THU}`)
    const hit = document.elementFromPoint
    const mouse = { button: 0, pointerType: 'mouse', pointerId: 1, clientY: 10 }
    document.elementFromPoint = () => end
    try {
      fireEvent.pointerDown(start, { ...mouse, clientX: 10 })
      fireEvent.pointerMove(end, { ...mouse, clientX: 90 })
      fireEvent.pointerUp(end, { ...mouse, clientX: 90 })
      fireEvent.click(start)
    } finally { document.elementFromPoint = hit }
    expect(remarks().value).toBe('Trip')
    bidLL()
    expect(screen.getByTestId('sel-note').textContent).toContain('skipped')
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
    act(() => { expect(globalUndo().ok).toBe(true) })
    expect(screen.queryByTestId('select-sheet')).toBeNull()
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'refused', remarks: 'Trip' }])
    expect(reqs(R, WED)).toMatchObject([{ code: 'OL', remarks: 'Trip' }])
    act(() => { expect(globalRedo().ok).toBe(true) })
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
    expect(reqs(R, WED)).toMatchObject([{ code: 'LL', remarks: 'Trip' }])
  })

  it('D4097 D1341: Close after a partial fill writes nothing he did not type — one Undo brings the refused bid back', () => {
    const { onClose } = partialLL()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
    const result = reqs(R, TUE)[0].remarks ?? ''
    expect(globalUndo().ok).toBe(true)
    const oneUndo = reqs(R, TUE)[0]
    expect(globalRedo().ok).toBe(true)
    const redone = reqs(R, TUE)[0].remarks ?? ''
    cleanup()
    lwInitStore(warDB)
    expect([result, oneUndo.state, reqs(R, TUE)[0].remarks ?? '']).toEqual(['', 'refused', ''])
    expect(oneUndo.remarks).toBe('Trip')
    expect(redone).toBe('')
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
  })

  it.each(['pending', 'Auto-approve'])('D4097: an untouched remark is not written after a partial fill (%s)', mode => {
    const auto = mode === 'Auto-approve'
    refuse('LL', [TUE], R, { remarks: 'Trip' })
    expect(setCell(R, WED, 'LL', { remarks: 'Trip' })).toBe(true)
    if (auto) expect(setBidStates([{ personId: R, date: WED }], 'approved').decided).toBe(1)
    const sel = selOf([R], [TUE, WED])
    function Live() {
      useVersion()
      return <SelectSheet sel={sel} people={() => 'Ranger'} role="admin" canDecide onDone={noop} onMove={noop} onClose={noop} />
    }
    render(<Live />)
    const tick = screen.getByTestId('sel-approve-tick')
    if (tick.getAttribute('aria-checked') !== String(auto)) fireEvent.click(tick)
    expect(remarks().value).toBe('Trip')
    fireEvent.click(screen.getByTestId('sel-LL'))
    expect(screen.getByTestId('sel-note').textContent).toContain('skipped')
    const remarkAt = (date: string) => auto ? leaveInputAt(R, date)!.remarks : reqs(R, date)[0].remarks
    expect(remarkAt(TUE) ?? '').toBe('')
    fireEvent.click(screen.getByTestId('sel-cancel'))
    expect(remarkAt(WED)).toBe('Trip')
    expect(remarkAt(TUE) ?? '').toBe('')
  })

  it('D4097: a second leave press after a partial fill keeps the new bid free of the opening remark', () => {
    partialLL()
    fireEvent.click(screen.getByTestId('sel-OL'))
    expect(reqs(R, TUE)[0].code).toBe('OL')
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D4097: Refuse after a partial fill adds no remark and one Undo restores the clean pending bid', () => {
    partialLL()
    fireEvent.click(screen.getByTestId('sel-refuse'))
    expect(reqs(R, TUE)[0].state).toBe('refused')
    const result = reqs(R, TUE)[0].remarks ?? ''
    expect(globalUndo().ok).toBe(true)
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
    expect(result).toBe('')
  })

  it('D4097: Move after a partial fill adds no remark to the new bid', () => {
    const { onMove } = partialLL()
    fireEvent.click(screen.getByTestId('sel-move'))
    expect(onMove).toHaveBeenCalled()
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D4097 D953: unticking till, filling partly and closing keeps the tick choice alone', () => {
    partialLL(true)
    fireEvent.click(screen.getByTestId('sel-cancel'))
    expect(reqs(R, TUE)[0].till).toBe(false)
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D4097 D3249: a file added after a partial fill reaches both bids without copying the remark', () => {
    partialLL()
    const file = new File(['pdf'], 'trip.pdf', { type: 'application/pdf' })
    const input = screen.getByTestId('sel-doc-row').querySelector('input[type=file]')!
    fireEvent.change(input, { target: { files: [file] } })
    fireEvent.click(screen.getByTestId('sel-cancel'))
    const ids = reqs(R, TUE)[0].docIds
    expect(ids).toHaveLength(1)
    expect(docGet(ids[0]).blob).toBe(file)
    expect(reqs(R, WED)[0]).toMatchObject({ docIds: ids, remarks: 'Trip' })
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D1362 D1341: a course filed after a partial fill takes no untouched remark', () => {
    partialLL()
    const before = new Set(INPUTS.map(row => row.iid))
    fireEvent.click(screen.getByTestId('sel-file-CSE'))
    const courses = INPUTS.filter(row => row.type === 'CSE' && !before.has(row.iid))
    expect(courses.length).toBeGreaterThan(0)
    for (const course of courses) expect(course.remarks ?? '').toBe('')
  })

  it('D1362 D4097: a mixed drag left untouched writes no remark on the new bid; the kept entry keeps its own', () => {
    mixedDrag()
    bidLL()
    expect(reqs(R, WED)).toMatchObject([{ code: 'LL', state: 'pending', remarks: 'Trip' }])
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D1362 D4097: over a refused bid and a pending bid with different remarks the box opens empty', () => {
    mixedDrag()
    expect(remarks().value).toBe('')
    expect(screen.getByTestId('sel-remark-line').textContent).toContain('Trip')
  })

  it('D4097: a drag over a refused bid alone opens an empty box and a leave tapped starts clean', () => {
    const id = docAdd(new File(['pdf'], 'wedding.pdf', { type: 'application/pdf' })).id
    refuse('LL', [TUE, WED], R, { remarks: 'Wedding', docIds: [id] })
    drag([R], [TUE, WED])
    expect(screen.getByTestId('bid-placed-line').textContent).toContain('Refused')
    expect(remarks().value).toBe('')
    bidLL()
    for (const date of [TUE, WED]) {
      const bids = reqs(R, date)
      expect(bids).toMatchObject([{ code: 'LL', state: 'pending' }])
      expect(bids[0].remarks ?? '').toBe('')
      expect(bids[0].docIds ?? []).toEqual([])
    }
  })

  it('D1362 D4097: matching remarks show in the box but stay off the new bid when untouched', () => {
    mixedDrag('Trip')
    expect(remarks().value).toBe('Trip')
    bidLL()
    expect(reqs(R, WED)).toMatchObject([{ code: 'LL', state: 'pending', remarks: 'Trip' }])
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'pending' }])
    expect(reqs(R, TUE)[0].remarks ?? '').toBe('')
  })

  it('D1341: typing Dentist over a mixed drag gives both days that remark', () => {
    mixedDrag()
    fireEvent.change(remarks(), { target: { value: 'Dentist' } })
    bidLL()
    for (const date of [TUE, WED]) {
      expect(reqs(R, date)).toMatchObject([{ code: 'LL', state: 'pending', remarks: 'Dentist' }])
    }
  })
})

describe('with a balance below zero: one amber line, two taps at most (D4112, D2994)', () => {
  it('D4112, D2994 — the one combined line takes the note’s place above the Duration row; the second tap does both', () => {
    refuse()
    saber()
    expect(setTypedBalance(R, 'CL', 0)).toBe(true)
    ranger()
    open()
    expect(note()).toBe("A new bid replaces Ranger's refused LL")
    press('bid-CL')
    const line = within(sheet()).getByTestId('span-note')
    expect(line.textContent).toBe('That takes Ranger to −1 CL and replaces his refused LL. Tap CL again to go ahead.')
    expect(within(sheet()).getAllByText(/refused LL/).filter(e => e.classList.contains('warn'))).toHaveLength(1)
    expect(line.closest('.bidsheet-row')).toBe(aboveDuration(sheet(), 'portion-full'))
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'refused' }])
    press('bid-CL')
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(reqs(R, TUE).map(r => [r.code, r.state])).toEqual([['CL', 'pending']])
  })

  it('D4112 — on a day with no refused bid the below-zero line stays above the leave buttons, as before', () => {
    saber()
    expect(setTypedBalance(R, 'CL', 0)).toBe(true)
    ranger()
    open()
    press('bid-CL')
    const line = within(sheet()).getByTestId('span-note')
    expect(line.textContent).toBe('That takes Ranger to −1 CL. Tap the same leave again to go ahead.')
    expect(line.closest('.bidsheet-row')!.getAttribute('aria-label')).toBe('Which leave')
  })

  it('D4112, D4116 — the drag window: both go below zero, only Ranger’s refused bid goes — one line, in the note’s place; the second tap places both', () => {
    refuse()
    saber()
    const onDone = vi.fn()
    const below = (pid: string, dates: readonly string[], code: string) => (code.replace(/\*/g, '') === 'CL' ? { counter: 'cl' as const, before: 0, after: -dates.length } : null)
    const { container } = drag([PISTON, R], [TUE], { wouldLeave: below, onDone })
    fireEvent.click(screen.getByTestId('sel-CL'))
    const line = screen.getByTestId('sel-note')
    expect(line.textContent).toBe("That takes Piston and Ranger to −1 CL each and replaces only Ranger's refused LL. Tap CL again to go ahead.")
    expect(line.closest('.bidsheet-row')).toBe(aboveDuration(container as HTMLElement, 'sel-portion-full'))
    expect(container.querySelectorAll('.note.warn')).toHaveLength(1)
    fireEvent.click(screen.getByTestId('sel-CL'))
    expect(onDone).toHaveBeenCalledWith(true)
    expect(reqs(R, TUE).some(r => r.state === 'refused')).toBe(false)
  })
})

describe('D1307 — a refused save of an approved leave’s remarks', () => {
  const line = () => within(sheet()).queryByTestId('span-note')?.textContent ?? null

  function typeOnRemovedLeave(code: string) {
    expect(setCell(R, TUE, code)).toBe(true)
    expect(setBidStates([{ personId: R, date: TUE }], 'approved').decided).toBe(1)
    const leave = leaveInputAt(R, TUE)
    expect(leave).toBeTruthy()
    open()
    const box = within(sheet()).getByTestId('bid-remarks')
    /* Another admin has removed the leave while the window was open. The real save now refuses it (D850). */
    const index = INPUTS.findIndex(row => row.iid === leave!.iid)
    expect(index).toBeGreaterThanOrEqual(0)
    INPUTS.splice(index, 1)
    fireEvent.change(box, { target: { value: 'Wedding' } })
    return box
  }

  it.each(['LL*', 'LL'])('D1307: the "could not be saved" line survives the Duration press that blurred the box (%s)', code => {
    const box = typeOnRemovedLeave(code)
    const chip = within(sheet()).getAllByRole('button').find(b =>
      /^(AM|PM)$/.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled)!
    expect(chip).toBeTruthy()
    /* Pressing Duration blurs the box and saves the remark before the click reaches the button. */
    fireEvent.blur(box)
    expect(line()).toContain('could not be saved')
    fireEvent.click(chip)
    expect(line()).toContain('could not be saved')
  })

  it('D850: the "could not be saved" line goes once the same box is saved', () => {
    expect(setCell(R, TUE, 'LL*')).toBe(true)
    expect(setBidStates([{ personId: R, date: TUE }], 'approved').decided).toBe(1)
    const leave = leaveInputAt(R, TUE)!
    open()
    const box = within(sheet()).getByTestId('bid-remarks')
    /* The leave goes missing under the open window, then comes back before the second try. */
    const at = INPUTS.findIndex(row => row.iid === leave.iid)
    expect(at).toBeGreaterThanOrEqual(0)
    const [row] = INPUTS.splice(at, 1)
    fireEvent.change(box, { target: { value: 'Wedding' } })
    fireEvent.blur(box)
    expect(line()).toContain('could not be saved')
    INPUTS.splice(at, 0, row!)
    fireEvent.change(box, { target: { value: 'Wedding day' } })
    expect(line()).toContain('could not be saved')
    fireEvent.blur(box)
    expect(leaveInputAt(R, TUE)!.remarks).toBe('Wedding day')
    expect(line()).toBeNull()
    const chip = within(sheet()).getAllByRole('button').find(b =>
      /^(AM|PM)$/.test(b.textContent ?? '') && !(b as HTMLButtonElement).disabled)!
    fireEvent.click(chip)
    expect(line() ?? '').not.toContain('could not be saved')
  })

  it('D1307 D850: the next leave press replaces the refused save with its own warning', () => {
    const box = typeOnRemovedLeave('LL*')
    fireEvent.blur(box)
    expect(line()).toContain('could not be saved')
    press('bid-OL')
    expect(line()).toBe('The afternoon is LL. Pick AM to place the morning.')
    expect(within(sheet()).queryByText(/could not be saved/)).toBeNull()
  })
})

describe.each(['day', 'drag'])('changing Duration in the %s window', route => {
  const day = route === 'day'
  const tap = (id: string) => fireEvent.click(screen.getByTestId((day ? '' : 'sel-') + id))
  const cl = () => tap(day ? 'bid-CL' : 'CL')
  const warnings = () => Array.from(document.querySelectorAll('.note.warn'), line => line.textContent)

  function openAtZero() {
    if (day) {
      expect(setTypedBalance(R, 'CL', 0)).toBe(true)
      ranger()
      open()
    } else {
      drag([PISTON, R], [TUE], {
        wouldLeave: (_, __, code) => ({ counter: 'cl', before: 0, after: code === 'CL' ? -1 : -0.5 }),
      })
      const tick = screen.getByTestId('sel-approve-tick')
      if (tick.getAttribute('aria-checked') === 'true') fireEvent.click(tick)
    }
  }

  it('D4112 D2994: changing Duration retires the old below-zero line — one warning, for the current choice', () => {
    refuse('LL*')
    openAtZero()
    tap('portion-am')
    cl()
    expect(warnings()).toEqual([expect.stringContaining('−0.5 CL')])
    tap('portion-full')
    expect(warnings().join(' ')).toContain('refused LL')
    expect(warnings()).toHaveLength(1)
  })

  it('D4112: without a refusal, Whole day clears the AM warning and CL asks afresh before writing', () => {
    openAtZero()
    const people = day ? [R] : [PISTON, R]
    tap('portion-am')
    cl()
    expect(warnings()).toEqual([expect.stringContaining('−0.5 CL')])
    tap('portion-full')
    expect(warnings()).toEqual([])
    cl()
    expect(warnings()).toEqual([expect.stringContaining('−1 CL')])
    for (const person of people) expect(reqs(person, TUE)).toEqual([])
    cl()
    for (const person of people) expect(reqs(person, TUE)).toMatchObject([{ code: 'CL', state: 'pending' }])
  })

  it('D4112: changing to AM clears the combined warning above Duration for a refused PM', () => {
    refuse('LL*')
    openAtZero()
    tap('portion-full')
    cl()
    expect(warnings()).toEqual([expect.stringMatching(/−1 CL.*refused LL/)])
    tap('portion-am')
    expect(warnings()).toEqual([])
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL*', state: 'refused' }])
  })
})

describe('a refused press shows the refusal’s sentence — nothing was placed, so nothing was removed', () => {
  it('D4069, D1543 — the morning held by approved leave, lit: the press says which half to pick, no note promised, the refused afternoon stays', () => {
    refuse('LL*')
    saber()
    expect(setCell(R, TUE, '*OL')).toBe(true)
    expect(setBidStates([{ personId: R, date: TUE }], 'approved').decided).toBe(1)
    ranger()
    openWindow('*OL', 'approved')
    expect(within(sheet()).getByTestId('portion-am').getAttribute('aria-pressed')).toBe('true')
    expect(note()).toBeNull()
    press('bid-LL')
    expect(within(sheet()).getByTestId('span-note').textContent).toBe('The morning is OL. Pick PM to place the afternoon.')
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL*', state: 'refused' }])
    /* …and on the free half the note stands */
    press('portion-pm')
    expect(note()).toBe("A PM bid replaces Ranger's refused LL (PM)")
  })
})

describe('the Placed / Decided line starts with its leave and half (D4113, D4114, D4119)', () => {
  it('D4113 — a refused bid’s line names its leave whether or not the note shows', () => {
    refuse()
    ranger()
    open()
    expect(within(sheet()).getByTestId('bid-placed').textContent).toBe('LL · Placed Saber · Mon 5 Jan, 09:15 · Refused Saber · Mon 5 Jan, 09:15')
  })

  it('D4119 — a half-day entry shows its half even when it is the day’s only entry, and with no note (AM lit over a refused PM)', () => {
    refuse('LL*')
    ranger()
    open()
    press('portion-am')
    expect(note()).toBeNull()
    expect(within(sheet()).getByTestId('bid-placed').textContent).toMatch(/^LL \(PM\) · Placed Saber · .* · Refused Saber · /)
  })

  it('D4114 — a waiting bid’s line and an approved leave’s line start with their leave too, each with its half where the day holds two', () => {
    saber()
    expect(setCell(R, TUE, '*LL')).toBe(true)
    expect(setBidStates([{ personId: R, date: TUE }], 'approved').decided).toBe(1)
    expect(setCell(R, TUE, 'OL*')).toBe(true)
    openWindow('*LL', 'approved')
    const lines = within(within(sheet()).getByTestId('bid-placed')).getAllByTestId('bid-placed-line').map(l => l.textContent)
    expect(lines).toHaveLength(2)
    expect(lines.find(l => /Approved/.test(l!))).toMatch(/^LL \(AM\) · Placed Saber · .* · Approved Saber · /)
    expect(lines.find(l => !/Approved/.test(l!))).toMatch(/^OL \(PM\) · Placed Saber · /)
  })
})

describe('the refused bid’s remark and files, read only, on one quiet line; the new bid’s boxes empty (D4115, D4097)', () => {
  const pdf = (name: string) => new File([name], name, { type: 'application/pdf' })
  function refusedWedding() {
    const id = docAdd(pdf('wedding-invite.pdf')).id
    refuse('LL', [TUE], R, { remarks: 'Wedding', docIds: [id] })
    return id
  }

  it('D4097 D4115: Auto-approve beside a day approved alone starts without the refused bid\'s Document', () => {
    const file = pdf('wedding.pdf')
    const id = docAdd(file).id
    expect(docGet(id).blob).toBe(file)
    refuse('LL', [MON, TUE, WED], R, { docIds: [id] })
    open(MON)
    press('scope-day')
    press('decide-approve')
    expect(rowDocIds(leaveInputAt(R, MON))).toEqual([id])
    fireEvent.click(screen.getByTestId(`cell-${R}-${TUE}`))
    press('scope-day')
    expect(note()).toContain('Document')
    expect(within(sheet()).getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('true')
    press('bid-LL')
    expect(leaveInputAt(R, TUE)).toBeTruthy()
    expect(rowDocIds(leaveInputAt(R, TUE))).toEqual([])
  })

  it('D4115 — one quiet line under the Placed / Refused line: its remark in quotes and a paperclip with the count; the Remarks box and Document empty', () => {
    refusedWedding()
    ranger()
    open()
    const quiet = within(sheet()).getByTestId('bid-refused-words')
    expect(quiet.textContent).toBe('Refused bid’s remarks: “Wedding”1')
    expect(quiet.querySelector('input, textarea')).toBeNull()
    expect(within(quiet).getByTestId('bid-refused-docs').textContent).toBe('1')
    expect(within(sheet()).getByTestId('bid-placed').contains(quiet)).toBe(true)
    expect((within(sheet()).getByTestId('bid-remarks') as HTMLTextAreaElement).value).toBe('')
    expect(within(sheet()).getByTestId('bid-doc-row').querySelectorAll('.docchip')).toHaveLength(0)
    expect((within(sheet()).getByTestId('bid-till') as HTMLInputElement).checked).toBe(true)
    expect(note()).toBe("A new bid replaces Ranger's refused LL. Its remarks and Document won't carry over.")
  })

  it('D4115, D4097 — what he types goes with the new bid only: the new bid takes it, and takes none of the refused bid’s remark or files', () => {
    refusedWedding()
    ranger()
    open()
    fireEvent.change(within(sheet()).getByTestId('bid-remarks'), { target: { value: 'Dentist' } })
    press('bid-OL')
    expect(reqs(R, TUE)).toMatchObject([{ code: 'OL', state: 'pending', remarks: 'Dentist' }])
    expect(reqs(R, TUE)[0].docIds ?? []).toEqual([])
  })

  it('D4115 — the refused bid’s own remark is not changed from this window: words typed and the window closed leave it as it was', async () => {
    const id = refusedWedding()
    ranger()
    open()
    fireEvent.change(within(sheet()).getByTestId('bid-remarks'), { target: { value: 'Dentist' } })
    press('bid-cancel')
    if (discardStanding()) discardStanding()!.answer(true)
    await Promise.resolve()
    expect(reqs(R, TUE)).toMatchObject([{ code: 'LL', state: 'refused', remarks: 'Wedding', docIds: [id] }])
  })

  it('D4115 — a refused bid with no remark and no file draws no quiet line', () => {
    refuse()
    ranger()
    open()
    expect(within(sheet()).queryByTestId('bid-refused-words')).toBeNull()
  })
})

describe('the note’s words, in the one place they are written (the approved drawing’s 13 examples — D4118)', () => {
  const bid = (over: Partial<ReplacedBid> = {}): ReplacedBid => ({ callsign: 'Ranger', date: TUE, code: 'LL', runFrom: TUE, runTo: TUE, hasRemarks: false, files: 0, ...over })
  const facts = (over: Partial<NoteFacts> = {}): NoteFacts => ({ role: 'member', portion: 'full', hits: [bid()], days: 1, people: 1, ...over })
  it('D4118 — each example as drawn', () => {
    expect(refusedNote(facts())).toBe("A new bid replaces Ranger's refused LL")
    expect(refusedNote(facts({ portion: 'am' }))).toBe("An AM bid replaces Ranger's refused LL for the whole day")
    expect(refusedNote(facts({ hits: [bid({ code: 'LL*' })] }))).toBe("A new bid replaces Ranger's refused LL (PM)")
    expect(refusedNote(facts({ role: 'admin' }))).toBe("Placing leave replaces Ranger's refused LL")
    expect(refusedNote(facts({ hits: [bid({ hasRemarks: true, files: 1 })] }))).toBe("A new bid replaces Ranger's refused LL. Its remarks and Document won't carry over.")
    const run = [MON, TUE, WED].map(date => bid({ date, runFrom: MON, runTo: WED }))
    expect(refusedNote(facts({ hits: run, days: 3 }))).toBe("A new bid replaces all 3 days of Ranger's refused LL (9–11 Feb)")
    expect(refusedNote(facts({ hits: [run[1]!] }))).toBe("A new bid replaces Ranger's refused LL on Tue 10 Feb only")
    expect(refusedNote(facts({ portion: 'pm', hits: [bid({ code: 'LL*' })], days: 3 }))).toBe("A PM bid replaces Ranger's refused LL (PM) on Tue 10 Feb only")
    expect(refusedNote(facts({ role: 'admin', people: 2 }))).toBe("Placing leave replaces Ranger's refused LL")
    expect(refusedNote(facts({ hits: [] }))).toBe('')
  })
  it('D4112, D4116 — the combined line as drawn: one man, and two men of whom one loses a refused bid', () => {
    expect(refusedBelowZero(facts(), [{ callsign: 'Ranger', counter: 'cl', after: -1 }], 'CL')).toBe('That takes Ranger to −1 CL and replaces his refused LL. Tap CL again to go ahead.')
    expect(refusedBelowZero(facts({ role: 'admin', people: 2 }), [{ callsign: 'Piston', counter: 'cl', after: -1 }, { callsign: 'Ranger', counter: 'cl', after: -1 }], 'CL'))
      .toBe("That takes Piston and Ranger to −1 CL each and replaces only Ranger's refused LL. Tap CL again to go ahead.")
    expect(refusedBelowZero(facts({ portion: 'am', hits: [bid({ hasRemarks: true, files: 1 })] }), [{ callsign: 'Ranger', counter: 'cl', after: -0.5 }], '*CL'))
      .toBe("That takes Ranger to −0.5 CL and replaces his refused LL for the whole day. Its remarks and Document won't carry over. Tap CL again to go ahead.")
  })
})
