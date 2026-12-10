// @vitest-environment jsdom
/* THE GUARD RAIL'S G1-1 ON THE LEAVE WAR (chat 316, 8 Dec 26; the KR plan docs/superpowers/plans/
   2026-11-27-msq-s1-kr-no-blocks-plan.md §16.3; the survey docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md).

   His D3349: an open form with two or more boxes filled or changed is never lost silently; D3364 Q-A: "a Leave War sheet
   that loses its words" is a form; Q-B: one control one box, counted while it differs from how the form opened, typed and
   put back not counted. Each sheet that loses boxes at a door hands its count to the guard's list (state/guard.ts
   warSheetCounts) through its `<Sheet count>`; nothing a person sees changes until G1-2 asks the question. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { warSheetCounts } from '../../state/guard'
import { initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { elevenCounters } from '../testkit'
import { changedBoxes } from './sheetcount'
import { ManningSheet } from './ManningSheet'
import { ReqNameForm } from './ReqNameForm'
import { ReqPanel } from './ReqPanel'
import { WarSheet } from './WarSheet'

beforeEach(() => { initStore(memoryBackend()); elevenCounters(); setRole('admin') })
afterEach(cleanup)

const counts = () => warSheetCounts().map(c => c.boxes)
const records = () => warSheetCounts().map(c => c.record ?? null)
const type = (id: string, value: string) => fireEvent.change(screen.getByTestId(id), { target: { value } })

describe('G1-1 — the count of a Leave War sheet', () => {
  it('one control one box, compared whole; put back as it opened, it counts nothing (Q-B)', () => {
    expect(changedBoxes(['a', null, { from: '2026-01-01', to: '2026-01-02' }], ['a', null, { from: '2026-01-01', to: '2026-01-02' }])).toBe(0)
    expect(changedBoxes(['b', 'x', { from: '2026-01-01', to: '2026-01-03' }], ['a', null, { from: '2026-01-01', to: '2026-01-02' }])).toBe(3)
  })
  it('no sheet open: none', () => { expect(counts()).toEqual([]) })
  it('"New leave war": 0 as it opens with its dates; the name typed 1 — the name the dates give is the app\'s (D2158)', () => {
    render(<WarSheet onClose={() => {}} initial={{ from: '2031-04-01', to: '2031-12-31' }} />)
    expect(counts()).toEqual([0])
    type('war-name', 'Rest of 31')
    expect(counts()).toEqual([1])
  })
  it('renaming a Required row: 0, then 1 with a new name, 0 with the name typed back', () => {
    render(<ReqNameForm seat="p" onClose={() => {}} />)
    const was = (screen.getByTestId('reqname-name') as HTMLInputElement).value
    expect(counts()).toEqual([0])
    type('reqname-name', 'Pilots needed')
    expect(counts()).toEqual([1])
    type('reqname-name', was)
    expect(counts()).toEqual([0])
  })
  it('a Manning row\'s numbers (an admin): amber 1, red 2 — two boxes, the count that asks', () => {
    render(<ManningSheet ruleId="sets" onClose={() => {}} onEdit={() => {}} />)
    expect(counts()).toEqual([0])
    type('thresh-amber', '6')
    expect(counts()).toEqual([1])
    type('thresh-red', '3')
    expect(counts()).toEqual([2])
  })
  it('the Required panel: the number typed 1, "From <date> on" picked 2 — both put back, 0', () => {
    render(<ReqPanel pick={{ rows: ['p'], from: '2026-01-05', to: '2026-01-06', dates: ['2026-01-05', '2026-01-06'] }}
      include={false} onInclude={() => {}} onClose={() => {}} />)
    expect(counts()).toEqual([0])
    type('req-panel-num', '4')
    expect(counts()).toEqual([1])
    fireEvent.click(screen.getByTestId('req-panel-run'))
    expect(counts()).toEqual([2])
    fireEvent.click(screen.getByTestId('req-panel-days'))
    type('req-panel-num', '')
    expect(counts()).toEqual([0])
    /* a pick of days, not a record: nothing named */
    expect(records()).toEqual([null])
  })
  it('the record a sheet edits, in the change stream\'s own names: a Manning row\'s numbers and a Required row\'s name are both in the war\'s one settings record (lw.config/all — store.ts lwDecompose); a new war names none', () => {
    const a = render(<ManningSheet ruleId="sets" onClose={() => {}} onEdit={() => {}} />)
    expect(records()).toEqual([{ coll: 'lw.config', id: 'all' }])
    a.unmount()
    const b = render(<ReqNameForm seat="w" onClose={() => {}} />)
    expect(records()).toEqual([{ coll: 'lw.config', id: 'all' }])
    b.unmount()
    render(<WarSheet onClose={() => {}} initial={{ from: '2031-04-01', to: '2031-12-31' }} />)
    expect(records()).toEqual([null])
  })
  it('the sheet gone, its count gone', () => {
    const r = render(<ReqNameForm seat="p" onClose={() => {}} />)
    type('reqname-name', 'Pilots needed')
    r.unmount()
    expect(counts()).toEqual([])
  })
})
