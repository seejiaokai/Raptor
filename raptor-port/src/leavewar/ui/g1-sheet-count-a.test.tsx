// @vitest-environment jsdom
/* THE GUARD RAIL'S G1-1 ON THE BID WINDOW AND THE DRAG WINDOW (chat 317, 8 Dec 26; the KR plan docs/superpowers/plans/
   2026-11-27-msq-s1-kr-no-blocks-plan.md §16.3; the survey docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md,
   rows 1 and 2).

   His D3349: an open form with two or more boxes filled or changed is never lost silently; D3613 Q-A: "a Leave War sheet
   that loses its words" is a form; Q-B: one control one box (a pick too), counted while it differs from how the form
   opened, typed and put back not counted; Q-B2: a file picked always asks; Q-G: what the window keeps as it closes is
   saved, not lost, and never counted. Each window hands its count to the guard's list (state/guard.ts warSheetCounts)
   through its `<Sheet count>`; nothing a person sees changes until G1-2 asks the question. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { warSheetCounts } from '../../state/guard'
import { pickDate } from '../../ui/datecal-testkit'
import { warHolding } from '../engine'
import { getState, initStore, lwHistInit, placeApproved, setCell, setCellRange, setDayAward, setPeople, setRole } from '../state/store'
import { INPUTS } from '../../engine/inputs'
import { initStore as raptorInitStore } from '../../state/store'
import { setSession } from '../../state/auth'
import { projectPeople } from '../state/raptorRoster'
import { leaveInputAt, wireLeaveWarSync } from '../sync'
import { BidPicker } from './BidPicker'
import { _resetTimeline } from '../../undo/timeline'
import { installGlobalUndo } from '../../state/undo-wire'
import { memoryBackend } from '../state/storage'
import { Matrix } from './Matrix'
import { more } from './more-testkit'
import { SelectSheet } from './SelectSheet'

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })
afterEach(cleanup)

const P = 'dusk', D = '2026-02-11'
const counts = () => warSheetCounts().map(c => c.boxes)
const only = () => { const c = warSheetCounts(); expect(c).toHaveLength(1); return c[0]! }
const type = (id: string, value: string) => fireEvent.change(screen.getByTestId(id), { target: { value } })
const tap = (id: string) => fireEvent.click(screen.getByTestId(id))
/** the one-day window on a day, its approve switch off — what is placed stays a bid */
function openDay(date = D) {
  render(<Matrix />)
  fireEvent.click(screen.getByTestId(`cell-${P}-${date}`))
  const sheet = screen.getByTestId('bid-picker')
  const tick = within(sheet).queryByTestId('bid-approve-tick')
  if (tick && tick.getAttribute('aria-checked') === 'true') fireEvent.click(tick)
  return sheet
}
const pickFile = (sheet: HTMLElement, name = 'leave-form.pdf') => {
  const pick = sheet.querySelector('.docfield input[type="file"]') as HTMLInputElement
  fireEvent.change(pick, { target: { files: [new File(['%PDF-1.4'], name, { type: 'application/pdf' })] } })
}

describe('G1-1 — the bid window (BidPicker, row 1 of the survey)', () => {
  it('opens at 0; a new bid\'s words 1, a Duration picked 2; each put back counts down (Q-B)', () => {
    openDay()
    expect(counts()).toEqual([0])
    type('bid-remarks', 'Wedding')
    expect(counts()).toEqual([1])
    tap('portion-am')
    expect(counts()).toEqual([2])
    type('bid-remarks', '')
    expect(counts()).toEqual([1])
    tap('portion-full')
    expect(counts()).toEqual([0])
  })

  it('the till tick turned is a box; turned back it is not', () => {
    openDay()
    tap('bid-till')
    expect(counts()).toEqual([1])
    tap('bid-till')
    expect(counts()).toEqual([0])
  })

  it('a file picked for the new bid is a box and always asks (Q-B2)', () => {
    const sheet = openDay()
    expect(only().always).toBeFalsy()
    pickFile(sheet)
    expect(only().boxes).toBe(1)
    expect(only().always).toBe(true)
  })

  it('a range picked is a box; "Pick a range" seeded with the day alone is still the one day (D1332)', () => {
    openDay('2026-02-09')
    tap('span-range')
    expect(counts()).toEqual([0])
    tap('span-day-2026-02-20')
    expect(counts()).toEqual([1])
  })

  it('on a leave of several days, "All n days" opens picked; the day tapped picked instead is a box', () => {
    setCellRange(P, '2026-02-10', '2026-02-12', 'LL')
    openDay()
    expect(screen.getByTestId('scope-all').getAttribute('aria-pressed')).toBe('true')
    expect(counts()).toEqual([0])
    tap('scope-day')
    expect(counts()).toEqual([1])
    tap('scope-all')
    expect(counts()).toEqual([0])
  })

  it('Grant OIL: the reason, the giver and the amount — the pick and its "other" box ONE box', () => {
    openDay()
    tap('bid-oil')
    expect(counts()).toEqual([0])
    type('oil-why', 'Weekend exercise')
    expect(counts()).toEqual([1])
    type('oil-given-by', 'Boss')
    expect(counts()).toEqual([2])
    tap('oil-pick-ho')
    expect(counts()).toEqual([3])
    type('oil-days', '2')
    expect(counts()).toEqual([3])
  })

  it('Grant OIL opened filled from the day\'s award counts nothing until a box is changed (the fold\'s reading)', () => {
    setDayAward(P, D, 1, { note: 'Exercise', givenBy: 'Boss' })
    openDay()
    tap('bid-oil')
    expect((screen.getByTestId('oil-why') as HTMLInputElement).value).toBe('Exercise')
    expect(counts()).toEqual([0])
    type('oil-why', 'Exercise Cope')
    expect(counts()).toEqual([1])
    type('oil-why', 'Exercise')
    expect(counts()).toEqual([0])
  })

  it('Post out: the outcome and the date, two boxes', () => {
    openDay()
    fireEvent.click(more('bid-postout'))
    expect(counts()).toEqual([0])
    tap('po-sans')
    expect(counts()).toEqual([1])
    pickDate(screen.getByTestId('po-date'), '2026-03-02')
    expect(counts()).toEqual([2])
  })

  it('Post in: the date, one box', () => {
    openDay()
    fireEvent.click(more('bid-postin'))
    expect(counts()).toEqual([0])
    pickDate(screen.getByTestId('pi-date'), '2026-03-02')
    expect(counts()).toEqual([1])
  })

  it('a held bid\'s words are kept as the window closes — not counted; the record is the bid\'s day in the change stream', () => {
    setCell(P, D, 'LL', { remarks: 'Bali' })
    openDay()
    expect(only()).toEqual({ boxes: 0, record: { coll: 'lw.cell', id: `${warHolding(getState().wars, D)!.period.id}:${P}:${D}` } })
    type('bid-remarks', 'Bali and Lombok')
    expect(only().boxes).toBe(0)
  })

  it('a new bid has no record', () => {
    openDay()
    type('bid-remarks', 'Wedding')
    expect(only().record).toBeUndefined()
  })
})

describe('G1-1 — the drag window (SelectSheet, row 2 of the survey)', () => {
  const D1 = '2026-02-10', D2 = '2026-02-11'
  const sel = { people: [P], from: D1, to: D2, cells: [{ personId: P, date: D1 }, { personId: P, date: D2 }] }
  const mount = (s: typeof sel = sel) => render(
    <SelectSheet sel={s as any} people={() => 'Dusk'} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}}
      onPostOut={() => undefined} onPostIn={() => undefined} hasAccount={() => false} />,
  )

  it('opens at 0; words over empty days 1, a Duration 2; put back counts down', () => {
    mount()
    expect(counts()).toEqual([0])
    type('sel-remarks', 'Wedding')
    expect(counts()).toEqual([1])
    tap('sel-portion-pm')
    expect(counts()).toEqual([2])
    type('sel-remarks', '')
    tap('sel-portion-full')
    expect(counts()).toEqual([0])
  })

  it('a file picked over empty days is a box and always asks (Q-B2)', () => {
    mount()
    pickFile(screen.getByTestId('select-sheet'))
    expect(only().boxes).toBe(1)
    expect(only().always).toBe(true)
  })

  it('words typed over days holding a bid are kept on it as the window closes — not counted', () => {
    setCell(P, D1, 'LL')
    mount()
    type('sel-remarks', 'Wedding')
    pickFile(screen.getByTestId('select-sheet'))
    expect(only().boxes).toBe(0)
    expect(only().always).toBeFalsy()
  })

  it('Grant OIL: opened on half a day for a morning (the app\'s pick) counts nothing; the reason, the giver, the amount one box each', () => {
    mount()
    tap('sel-portion-am')
    expect(counts()).toEqual([1])
    tap('sel-oil')
    expect(screen.getByTestId('sel-oil-pick-ho').getAttribute('aria-pressed')).toBe('true')
    expect(counts()).toEqual([1])
    type('sel-oil-why', 'Weekend exercise')
    type('sel-oil-given-by', 'Boss')
    expect(counts()).toEqual([3])
    type('sel-oil-days', '1.5')
    expect(counts()).toEqual([4])
    tap('sel-oil-pick-ho')
    expect(counts()).toEqual([3])
  })

  it('Post out: the outcome and the date; Post in: the date', () => {
    mount()
    fireEvent.click(more('sel-postout'))
    tap('sel-po-sans')
    pickDate(screen.getByTestId('sel-po-date'), '2026-03-02')
    expect(counts()).toEqual([2])
    cleanup()
    mount()
    fireEvent.click(more('sel-postin'))
    expect(counts()).toEqual([0])
    pickDate(screen.getByTestId('sel-pi-date'), '2026-03-02')
    expect(counts()).toEqual([1])
  })

  it('has no record (it acts on the cells dragged, never one record)', () => {
    mount()
    type('sel-remarks', 'Wedding')
    expect(only().record).toBeUndefined()
  })
})

/* the war wired to the Inputs page (as dragwords.test.tsx wires it) — an approved leave is an input there, its words saved
   onto it as the window closes */
describe('G1-1 — an approved leave\'s words are kept, never counted (Q-G)', () => {
  const ISNAP = JSON.stringify(INPUTS)
  beforeEach(() => {
    try { localStorage.clear() } catch { /* none */ }
    INPUTS.length = 0
    JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
    setSession({ user: 'ad', role: 'admin' })
    raptorInitStore()
    initStore(memoryBackend())
    setPeople(projectPeople())
    wireLeaveWarSync()
    _resetTimeline(); lwHistInit(); installGlobalUndo()
    setRole('admin')
  })
  afterEach(() => { _resetTimeline(); setSession(null); INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i)) })

  it('the bid window on an approved leave: its Remarks typed count nothing', () => {
    expect(placeApproved([{ personId: P, date: D }], 'LL').approved).toBe(1)
    const row = leaveInputAt(P, D)
    expect(row).toBeTruthy()
    render(<BidPicker callsign="Dusk" personId={P} date={D} current="LL" dates={[D]} approvedRow={row} dayState="approved" onClose={() => {}} />)
    expect(screen.getByTestId('bid-picker').querySelector('[data-testid="bid-remarks"]')).toBeTruthy()
    expect(counts()).toEqual([0])
    type('bid-remarks', 'Bali')
    expect(counts()).toEqual([0])
  })

  it('the drag window over an approved leave: its words count nothing', () => {
    expect(placeApproved([{ personId: P, date: D }], 'LL').approved).toBe(1)
    render(<SelectSheet sel={{ people: [P], from: D, to: D, cells: [{ personId: P, date: D }] } as any} people={() => 'Dusk'} role="admin" canDecide
      onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(counts()).toEqual([0])
    type('sel-remarks', 'Bali')
    expect(counts()).toEqual([0])
  })
})
