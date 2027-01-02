// @vitest-environment jsdom
/* THE GUARD RAIL'S G1-1 ON THE LEAVE WAR, THE SECOND SET (chat 317, 8 Dec 26; the KR plan docs/superpowers/plans/
   2026-11-27-msq-s1-kr-no-blocks-plan.md §16.3; the survey docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md
   rows 3, 8, 9, 10, 11, 12).

   His D3349: an open form with two or more boxes filled or changed is never lost silently; D3613 Q-A: "a Leave War sheet
   that loses its words" is a form; Q-B: one control one box, counted while it differs from how the form opened, typed and
   put back not counted; Q-G: a box that saves at once is never counted; D3413: the OIL tracker's two editors ask at two
   boxes. Each sheet hands its count to the guard's list (state/guard.ts warSheetCounts) through its `<Sheet count>`;
   nothing a person sees changes until G1-2 asks the question. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { warSheetCounts } from '../../state/guard'
import { discardStanding } from '../../ui/discard'
import { AVAIL_P } from '../engine/availrows'
import { awardsOnDay, getState, grantTo, ingestDutyCredit, initStore, setDayAward, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { elevenCounters } from '../testkit'
import { CounterForm } from './CounterForm'
import { EventSheet } from './EventSheet'
import { askLw } from './lwnav'
import { Matrix } from './Matrix'
import { OpenDatesSheet } from './OpenDatesSheet'
import { sheetCountAsks } from './sheetask'

beforeEach(() => { initStore(memoryBackend()); elevenCounters(); setRole('admin') })
afterEach(cleanup)

const counts = () => warSheetCounts().map(c => c.boxes)
/* the event window holds no number since his D4992 (one change asks): whether each of its forms asks, the event then its presets' add row */
const asks = () => warSheetCounts().map(sheetCountAsks)
const records = () => warSheetCounts().map(c => c.record ?? null)
const type = (id: string, value: string) => fireEvent.change(screen.getByTestId(id), { target: { value } })
const press = (id: string) => fireEvent.click(screen.getByTestId(id))

/* ---- survey row 3: a counter ------------------------------------------------------------------------------------ */
describe('G1-1 — a counter (counter-form)', () => {
  it('a new counter: 0 as it opens, its name 1, amber 2, red 3; the name put back 2; no record (a new item)', () => {
    render(<CounterForm ruleId={null} onClose={() => {}} />)
    expect(counts()).toEqual([0])
    type('cform-name', 'NVG PILOTS')
    expect(counts()).toEqual([1])
    type('cform-amber', '2')
    expect(counts()).toEqual([2])
    type('cform-red', '1')
    expect(counts()).toEqual([3])
    type('cform-name', '')
    expect(counts()).toEqual([2])
    expect(records()).toEqual([null])
  })
  it('its filter counts each of its fields — the crew, is / is not, the CATs, Holding and Without (survey row 3)', () => {
    render(<CounterForm ruleId={null} onClose={() => {}} />)
    press('cf-seat-pilot')
    expect(counts()).toEqual([1])
    press('cf-catmode')
    expect(counts()).toEqual([2])
    press('cf-cat-OCU')
    expect(counts()).toEqual([3])
    press('cf-qual-sxo')
    expect(counts()).toEqual([4])
    press('cf-noqual-scDay')
    expect(counts()).toEqual([5])
    press('cf-seat-any')                       // the crew picked back as it opened
    expect(counts()).toEqual([4])
  })
  it('sets / teams: the count kind, a slot\'s number and its filter, a slot added, "People in them" — each a box', () => {
    render(<CounterForm ruleId={null} onClose={() => {}} />)
    press('cform-mode-team')
    expect(counts()).toEqual([1])
    type('s0-count', '2')
    expect(counts()).toEqual([2])
    press('s1-cat-OCU')
    expect(counts()).toEqual([3])
    press('cform-slot-add')                    // the slots list: one box, however many slots
    expect(counts()).toEqual([4])
    type('s2-count', '3')                      // a slot added counts what is typed in it against a new slot's own
    expect(counts()).toEqual([5])
    press('cform-show-people')
    expect(counts()).toEqual([6])
    press('cform-mode-people')                 // back to People: what Save would write is the people filter, untouched
    expect(counts()).toEqual([0])
  })
  it('an existing counter: 0 as it opens; its record is the change stream\'s Leave War settings record', () => {
    const rule = getState().requirements.default.rules.find(r => r.count.kind === 'people' && !r.id.startsWith('avail'))!
    render(<CounterForm ruleId={rule.id} onClose={() => {}} />)
    expect(counts()).toEqual([0])
    expect(records()).toEqual([{ coll: 'lw.config', id: 'all' }])
    type('cform-name', `${rule.label} X`)
    expect(counts()).toEqual([1])
  })
  it('an Available row: its two points are boxes', () => {
    render(<CounterForm ruleId={AVAIL_P} onClose={() => {}} />)
    expect(counts()).toEqual([0])
    type('cform-amber-pt', '+ 3')
    expect(counts()).toEqual([1])
    type('cform-red-pt', '− 1')
    expect(counts()).toEqual([2])
  })
})

/* ---- survey row 8: the event window and its presets' add row --------------------------------------------------------- */
describe('G1-1 — the event window (event-sheet) and its presets (event-types-sheet)', () => {
  it('an empty day: asks nothing as it opens, no record; the name, the scope, the bar or repeat, the dates — each alone asks', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    expect(asks()).toEqual([false])
    expect(records()).toEqual([null])
    type('event-text', 'CO visit')
    expect(asks()).toEqual([true])
    type('event-text', '')
    expect(asks(), 'the name put back').toEqual([false])
    press('event-scope-range')
    expect(asks()).toEqual([true])
    press('event-mode-repeat')
    press('event-day-2026-01-07')
    expect(asks()).toEqual([true])
    press('event-scope-day')
    expect(asks(), 'one day again: the range behind it is not saved').toEqual([false])
  })
  it('a preset picked asks; "Other…" and a kind ask', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    press('event-quick-0')
    expect(asks()).toEqual([true])
    press('event-other')
    expect(asks()).toEqual([true])
    press('event-tag-work')
    expect(asks()).toEqual([true])
  })
  it('On grid: the app\'s suggestion is no change; typed, it is', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    type('event-text', 'Range day')
    expect((screen.getByTestId('event-short') as HTMLInputElement).value, 'the premise: suggested').toBe('RD')
    type('event-text', '')
    expect(asks(), 'the suggestion went with the name').toEqual([false])
    type('event-short', 'RNG')
    expect(asks()).toEqual([true])
    type('event-short', '')
    expect(asks()).toEqual([false])     // emptied: none typed, as it opened
  })
  it('an event already on the day: asks nothing as it opens; its record is the war\'s own record in the change stream', () => {
    render(<EventSheet line={0} date="2026-01-01" onClose={() => {}} />)   // the seed's PH
    expect((screen.getByTestId('event-text') as HTMLInputElement).value).toBe('PH')
    expect(asks()).toEqual([false])
    expect(records()).toEqual([{ coll: 'lw.war', id: getState().period.id }])
    type('event-text', 'PH (moved)')
    expect(asks()).toEqual([true])
  })
  it('the presets opened from the event: the add row\'s name, short and kind count, beside the event behind it', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    type('event-text', 'CO visit')
    press('event-edit-types')
    expect(screen.getByTestId('event-types-sheet')).toBeTruthy()
    /* a door here closes the event with it (the survey's finding 2): its name is lost. Two forms, each on its own, never added up (his D3413 144 A): the event
       asks at its one change, the add row from two boxes */
    expect([asks(), counts()[1]]).toEqual([[true, false], 0])
    type('evtype-add-name', 'Stand-down')
    expect([asks(), counts()[1]]).toEqual([[true, false], 1])
    type('evtype-add-short', 'SD')
    expect([asks(), counts()[1]]).toEqual([[true, true], 2])
    press('evtype-add-kind-work')
    expect([asks(), counts()[1]]).toEqual([[true, true], 3])
    press('types-done')                 // back to the event: the add row goes with its view, as today
    expect(screen.getByTestId('event-sheet')).toBeTruthy()
    expect(asks()).toEqual([true])
  })
  it('an event with two boxes changed, its presets opened: still asks — the event\'s draft stays counted while they show (the coordinator\'s Fable check)', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    type('event-text', 'CO visit')
    press('event-scope-range')
    expect(asks()).toEqual([true])
    press('event-edit-types')
    expect(screen.queryByTestId('event-sheet')).toBeNull()
    expect(screen.getByTestId('event-types-sheet')).toBeTruthy()
    expect(asks()).toEqual([true, false])
  })
  it('the presets opened from the Events list: the add row alone; a preset\'s kind saves at once and is not counted', () => {
    render(<EventSheet line={0} date="2026-01-05" presets onClose={() => {}} />)
    expect(counts()).toEqual([0])
    press('evtype-kind-0-work')
    expect(counts()).toEqual([0])
    type('evtype-add-name', 'Stand-down')
    expect(counts()).toEqual([1])
  })
})

/* ---- the fix round's item 4 (chat 325 — Astra's finding 5): the preset row and the Kind row counted by what they show --------
   His D3613 (Q-B): one control one box, counted while its value differs from how the form opened. The window kept two of
   its own working values — the preset he pressed, and the kind under "Other…" — and counted each as a box: an already-lit
   preset pressed again changed both while the preset shown and the event saved stayed the same (two boxes: a door asked).
   Now the preset row is judged by the preset it lights, and the Kind row only while it is shown under "Other…". Since his
   D4992 each is asked about at one change, so these say asks or does not. */
describe('G1-fix item 4 — the preset row and the Kind row, by what they show (his D3613 Q-B, D4992)', () => {
  it('a preset saved, the event opened again, its lit preset pressed again: nothing changed, so it asks nothing', () => {
    let saved = false
    const first = render(<EventSheet line={0} date="2026-01-05" onClose={() => { saved = true }} />)
    press('event-quick-0')
    press('event-apply')
    expect(saved, 'the premise: saved').toBe(true)
    first.unmount()
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    expect(screen.getByTestId('event-quick-0').getAttribute('aria-pressed'), 'the premise: lit as it opens').toBe('true')
    expect(asks()).toEqual([false])
    press('event-quick-0')
    expect(asks()).toEqual([false])
  })
  it('the seed\'s PH opened, another preset pressed then PH again: asks, then does not', () => {
    render(<EventSheet line={0} date="2026-01-01" onClose={() => {}} />)
    expect((screen.getByTestId('event-text') as HTMLInputElement).value, 'the premise: the seed\'s PH').toBe('PH')
    expect(screen.getByTestId('event-quick-0').getAttribute('aria-pressed'), 'the premise: PH lit').toBe('true')
    expect(asks()).toEqual([false])
    press('event-quick-1')
    expect(asks(), 'another preset lit').toEqual([true])
    press('event-quick-0')
    expect(asks(), 'back to the preset it opened on').toEqual([false])
  })
  it('"Other…" pressed with a preset lit asks, and a kind chosen then', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    press('event-quick-0')
    press('event-other')
    expect(asks(), 'the preset row alone').toEqual([true])
    const k = screen.getByTestId('event-kindrow').querySelector<HTMLElement>('[aria-pressed="false"]')!
    fireEvent.click(k)
    expect(asks(), 'a kind chosen').toEqual([true])
  })
  it('"Other…" with nothing lit asks, then a kind', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    press('event-other')
    expect(asks()).toEqual([true])
    press('event-tag-off')
    expect(asks()).toEqual([true])
  })
  it('a preset\'s own name typed into a new event asks; rubbed out, it does not', () => {
    render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
    type('event-text', 'PH')
    expect(screen.getByTestId('event-quick-0').getAttribute('aria-pressed'), 'the premise: PH lit by its name').toBe('true')
    expect(asks()).toEqual([true])
    type('event-text', '')
    expect(asks()).toEqual([false])
  })
})

/* ---- survey row 9: the day list's award editor ------------------------------------------------------------------- */
describe('G1-1 — the day list\'s OIL award editor (daylist-sheet)', () => {
  const P = 'dusk', SAT = '2026-01-03'
  const openList = () => {
    setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' })
    ingestDutyCredit(P, SAT, 'FO', 'Duty', [[480, 1080]])
    const award = awardsOnDay(P, SAT)[0]!
    render(<Matrix />)
    press(`cell-${P}-${SAT}`)
    expect(screen.getByTestId('daylist-sheet')).toBeTruthy()
    return award
  }
  it('0 with no editor open; Edit… opens on the award\'s own values (0); each box changed counts; its record the award', async () => {
    const award = openList()
    expect(counts()).toEqual([0])
    expect(records()).toEqual([null])
    press(`dl-oil-edit-${award.id}`)
    expect(counts()).toEqual([0])
    expect(records()).toEqual([{ coll: 'lw.ledger', id: award.id }])
    type(`oil-edit-why-${award.id}`, 'Recovery')
    expect(counts()).toEqual([1])
    type(`oil-edit-given-${award.id}`, 'CO')
    expect(counts()).toEqual([2])
    type(`oil-edit-days-${award.id}`, '0.5')
    expect(counts()).toEqual([3])
    press(`oil-edit-half-${award.id}-pm`)
    expect(counts()).toEqual([4])
    type(`oil-edit-why-${award.id}`, 'Exercise recovery')
    expect(counts()).toEqual([3])
    /* RE-POINTED at G1-fix3 item 8 (the second walk's R1; the coordinator's reading, by analogy with D3492 160 A): Edit…
       pressed again with three boxes changed asks "Discard what you typed?" first — the editor still held while it stands;
       Discard then shuts it, nothing held. (Before: it shut at once, the typing dropped with nothing asked.) */
    press(`dl-oil-edit-${award.id}`)
    expect(discardStanding(), 'Edit… again asks').not.toBeNull()
    expect(counts()).toEqual([3])
    await act(async () => { discardStanding()?.answer(true); await Promise.resolve() })
    expect(counts()).toEqual([0])
    expect(records()).toEqual([null])
  })
})

/* ---- survey rows 10 and 11: the OIL tracker's two editors and its credit bar ---------------------------------------- */
/* (RE-POINTED at the fix round's item 6, chat 325 — his D3413 144 A, each form counted on its own; D3442 readings 13, 16: a
   door reads the tracker's two forms apart, [the award editor, the credit bar], where it read the window's one count) */
describe('G1-1 — the OIL tracker (oil-sheet): the award and correction editors and the credit bar, each a form', () => {
  const openTracker = () => {
    render(<Matrix />)
    act(() => { askLw({ kind: 'oil' }) })
    press('oil-range-first')
    expect(screen.getByTestId('oil-sheet')).toBeTruthy()
  }
  it('an award: 0 as it opens (on its own values); amount, reason, given by, its half — each a box; its record the ledger row', () => {
    openTracker()
    expect(counts()).toEqual([0, 0])
    press('oil-entry-l4')               // the seed's CNY grant
    expect(counts()).toEqual([0, 0])
    expect(records()).toEqual([{ coll: 'lw.ledger', id: 'l4' }, null])
    type('oil-edit-reason', 'CNY workplan (three days)')
    expect(counts()).toEqual([1, 0])
    type('oil-edit-given', 'OC Ops')
    expect(counts()).toEqual([2, 0])
    type('oil-edit-amt', '0.5')
    expect(counts()).toEqual([3, 0])
    press('oil-edit-half-pm')
    expect(counts()).toEqual([4, 0])
    press('oil-edit-cancel')
    expect(counts()).toEqual([0, 0])
    expect(records()).toEqual([null, null])
  })
  it('a correction: amount and reason; its record the ledger row', () => {
    expect(grantTo(['slammed'], 'oil', -0.5, '2026-01-13', 'Double entry', 'OC Ops')).toBeNull()
    const id = getState().ledger.at(-1)!.id
    openTracker()
    press(`oil-entry-${id}`)
    expect(counts()).toEqual([0, 0])
    expect(records()).toEqual([{ coll: 'lw.ledger', id }, null])
    type('oil-edit-reason', 'Double entry, fixed')
    expect(counts()).toEqual([1, 0])
    type('oil-edit-amt', '1')
    expect(counts()).toEqual([2, 0])
  })
  it('the credit bar: the people picked, the amount, + / −, the reason and given by — each a box; no record (a new grant)', () => {
    openTracker()
    press('oil-name-slammed')
    expect(screen.getByTestId('oil-credit-panel')).toBeTruthy()
    expect(counts()).toEqual([0, 1])    // the people picked
    expect(records()).toEqual([null, null])
    type('oil-amt', '2')
    expect(counts()).toEqual([0, 2])
    press('oil-sign')
    expect(counts()).toEqual([0, 3])
    type('oil-reason', 'Det recovery')
    expect(counts()).toEqual([0, 4])
    type('oil-given', 'CO')
    expect(counts()).toEqual([0, 5])
    type('oil-amt', '1')                // put back as it opened
    expect(counts()).toEqual([0, 4])
  })
  it('its settings\' chips save at once: not counted', () => {
    openTracker()
    press('oil-settings')
    expect(counts()).toEqual([0, 0])
    press('oil-exp-days')
    expect(counts()).toEqual([0, 0])
  })
})

/* ---- survey row 12: the exact-days calendar ----------------------------------------------------------------------- */
describe('G1-1 — "Open for bidding" (open-dates): the exact-days calendar only', () => {
  it('a stretch\'s calendar: 0 as it opens on the stretch; a day picked 1; its record the war\'s own; Cancel 0', () => {
    render(<OpenDatesSheet onClose={() => {}} />)
    expect(counts()).toEqual([0])
    press('od-cal-2026-01-01')
    expect(counts()).toEqual([0])
    expect(records()).toEqual([{ coll: 'lw.war', id: getState().period.id }])
    press('od-range-day-2026-01-10')
    expect(counts()).toEqual([1])
    press('od-range-day-2026-01-20')
    expect(counts()).toEqual([1])       // one control, one box: the range, whatever its two ends
    press('od-cancel')
    expect(counts()).toEqual([0])
    expect(records()).toEqual([null])
  })
  it('a new stretch: 0 as it opens with nothing picked, no record; a day picked 1', () => {
    render(<OpenDatesSheet onClose={() => {}} />)
    press('od-more')
    expect(counts()).toEqual([0])
    expect(records()).toEqual([null])
    press('od-new-day-2026-03-10')
    expect(counts()).toEqual([1])
  })
  it('a month\'s tap saves at once: not counted', () => {
    render(<OpenDatesSheet onClose={() => {}} />)
    press('od-month-2026-06')
    expect(getState().period.open.some(s => s.from <= '2026-06-15' && '2026-06-15' <= s.to)).toBe(true)
    expect(counts()).toEqual([0])
  })
})
