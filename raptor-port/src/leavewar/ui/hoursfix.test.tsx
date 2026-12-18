/* [LW-HOURS-BY-LENGTH], FIX ROUND 1 — what the four code reads of pull request 875 found in the WINDOWS, once a leave whose
   set hours run across noon counts as one half (his D2968, answered by D3031). Written before the fixes, red first.

   2. The bid window offered the afternoon beside a war-approved leave of 10:00–14:00 — "The morning is LL. Pick PM to place
      the afternoon." — and the door then refused it, since its hours run to 14:00 (Opus 1, Astra 1). Where the day's
      approved leave's typed hours touch both halves the window treats the day as held whole, as it did on `main`.
   4. A refusal and the clash note named such a leave by the half it counts as — "LL (AM) holds 11 Feb…" against an
      AFTERNOON bid (Fable F2, Opus 4). They name its hours, as the bid door already names a medical's.
   5. The day's list stood a leave across noon above an earlier leave of the same half (Fable F3, Opus 5, Astra 2).
   6. OLD: the day's list drew the box of a set-hours leave inside one half whole (Opus 6). */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { decideRequests, getState, initStore, recordsAt, setBidStates, setCell, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { fileAbsence } from '../testkit'
import { getClashes, syncAbsences } from '../sync'
import type { RequestRec } from '../engine'
import { Matrix } from './Matrix'

const P = 'dusk'
const D = '2026-02-11'
const hm = (h: number, m = 0) => h * 60 + m
const cell = () => screen.getByTestId(`cell-${P}-${D}`)
const sheet = () => screen.getByTestId('bid-picker')
const reqOn = () => recordsAt(P, D).find((r): r is RequestRec => r.kind === 'request')!
/** a leave with set hours, as the Inputs page stores one — approved on the war where `lw` */
function timed(code: string, s: number, e: number, lw = false) {
  const row = fileAbsence(P, code, D, D, { lw })
  row.allday = false; delete row.half; row.s = s; row.e = e
  syncAbsences()
  return row
}

beforeEach(() => {
  initStore(memoryBackend())
  setRole('admin')
  INPUTS.length = 0
})
afterEach(cleanup)

describe('2 — a war-approved leave whose hours cross noon holds the day whole in the bid window', () => {
  it.each([[hm(10), hm(14), '10:00–14:00'], [hm(9), hm(13), '09:00–13:00'], [hm(11), hm(15), '11:00–15:00']])('LL %i–%i (%s): Whole day lit and pressable, no "Pick AM / PM" sentence', (s, e) => {
    timed('LL', s, e, true)
    render(<Matrix />)
    fireEvent.click(cell())
    const w = within(sheet())
    expect(w.getByTestId('portion-full').getAttribute('aria-pressed'), 'Whole day lit').toBe('true')
    expect((w.getByTestId('portion-full') as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(w.getByTestId('bid-OL'))
    expect(sheet().textContent).not.toMatch(/Pick (AM|PM) to place/)
    expect(recordsAt(P, D).filter(r => r.kind === 'request' && /\*/.test(r.code)), 'no half-day bid placed beside it').toHaveLength(0)
  })
  it('left as it is: a war-approved LL 08:00–10:00 leaves the afternoon free — AM lit, Whole day greyed, PM offered, and the sentence', () => {
    timed('LL', hm(8), hm(10), true)
    render(<Matrix />)
    fireEvent.click(cell())
    const w = within(sheet())
    expect(w.getByTestId('portion-am').getAttribute('aria-pressed')).toBe('true')
    expect((w.getByTestId('portion-full') as HTMLButtonElement).disabled).toBe(true)
    expect((w.getByTestId('portion-pm') as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(w.getByTestId('bid-OL'))
    expect(sheet().textContent).toContain('The morning is LL. Pick PM to place the afternoon.')
  })
})

describe('4 — a leave across noon is named by its hours where it holds a bid\'s time', () => {
  it('the approve refusal: "LL 10:00–14:00 holds 11 Feb, so the bid can’t be approved" (WAS "LL (AM) holds…", against an afternoon bid)', () => {
    setCell(P, D, 'LL*')
    setBidStates([{ personId: P, date: D }], 'refused')
    timed('LL', hm(10), hm(14))
    const r = reqOn()
    const [out] = decideRequests([{ personId: P, to: 'approved', parts: [{ date: D, recId: r.id, code: r.code, state: 'refused' }] }])
    expect(out).toEqual({ kind: 'refused', why: 'LL 10:00–14:00 holds 11 Feb, so the bid can’t be approved' })
  })
  it('left as it is: a leave inside one half and a preset keep the half ("LL (AM) holds…")', () => {
    setCell(P, D, '*LL')
    setBidStates([{ personId: P, date: D }], 'refused')
    timed('OL', hm(8), hm(10))
    const r = reqOn()
    const [out] = decideRequests([{ personId: P, to: 'approved', parts: [{ date: D, recId: r.id, code: r.code, state: 'refused' }] }])
    expect(out).toEqual({ kind: 'refused', why: 'OL (AM) holds 11 Feb, so the bid can’t be approved' })
  })
  it('the clash note prints it by its hours: "LL 10:00–14:00" beside the afternoon bid (WAS "LL (AM)")', () => {
    setCell(P, D, 'OL*')
    timed('LL', hm(10), hm(14))
    const c = getClashes().find(x => x.person === P && x.date === D)!
    expect(c, 'the pending afternoon bid and the leave over its hours clash').toBeTruthy()
    expect([c.inputShown, c.bidShown].sort()).toEqual(['LL 10:00–14:00', 'OL (PM)'])
    /* the stored codes that key the clash are the counted ones, unchanged */
    expect([c.inputCode, c.bidCode].sort()).toEqual(['*LL', 'OL*'])
  })
})

describe('5 and 6 — the day\'s list: the earlier leave first, each box in its own half', () => {
  const boxes = () => [...screen.getByTestId('daylist-sheet').querySelectorAll('.dl-box .c')]
  it.each([['the LL filed first', true], ['the OL filed first', false]])('LL 08:00–09:00 above OL 09:00–13:00, %s; both boxes drawn in the morning', (_n, llFirst) => {
    if (llFirst) { timed('LL', hm(8), hm(9)); timed('OL', hm(9), hm(13)) } else { timed('OL', hm(9), hm(13)); timed('LL', hm(8), hm(9)) }
    render(<Matrix />)
    /* the grid's box is the earlier leave's */
    expect(getState().grid[P]?.[D]).toBe('*LL')
    fireEvent.click(cell())
    expect(boxes().map(b => b.textContent)).toEqual(['LL', 'OL'])
    expect(screen.getByTestId('daylist-sheet').textContent).toMatch(/08:00–09:00[\s\S]*09:00–13:00/)
    /* 6: a set-hours leave inside the morning is drawn in the morning's half (WAS the whole box) */
    expect(boxes().map(b => b.classList.contains('top'))).toEqual([true, true])
    expect(boxes().some(b => b.classList.contains('whole'))).toBe(false)
  })
})
