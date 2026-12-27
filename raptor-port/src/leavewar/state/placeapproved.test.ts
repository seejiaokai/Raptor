import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INPUTS, tillShown } from '../../engine/inputs'
import * as quarantine from '../../engine/quarantine'
import { setMe, setSession } from '../../state/auth'
import { initStore as raptorInitStore } from '../../state/store'
import { setMemberTodayForTests, type RequestRec } from '../engine'
import { leaveInputsAt, wireLeaveWarSync } from '../sync'
import { projectPeople } from './raptorRoster'
import {
  closeDates, getState, initStore, isDayOpen, openDates, placeApproved, recordsAt, setBidState, setBidStates,
  setCell, setPeople, setRemarksOn, setRole, setViewer, wordsMayGoOn,
} from './store'
import { memoryBackend } from './storage'

/* "APPROVE WHAT I ENTER" (owner D1147, D1186, D1187; M3 5.5): an admin's placing approves as it places — one command,
   one Undo; a member never reaches it. Through the real store, the absence door wired as the app wires it. */

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })

describe('placeApproved', () => {
  it('does nothing for a member', () => {
    setRole('member')
    const r = placeApproved([{ personId: 'dusk', date: '2026-02-11' }], 'LL')
    expect(r).toMatchObject({ written: 0, approved: 0 })
    expect(getState().grid.dusk?.['2026-02-11']).toBeUndefined()
  })

  it('writes the leave approved, as an input, and leaves no request behind', () => {
    const cells = [{ personId: 'dusk', date: '2026-02-11' }]
    expect(leaveInputsAt('dusk', '2026-02-11')).toEqual([])
    /* (through the real absence door: leavewar/test-setup.ts installs it for every file) */
    expect(placeApproved(cells, 'LL')).toMatchObject({ written: 1, placed: 1, approved: 1, pending: [], why: [] })
    expect(leaveInputsAt('dusk', '2026-02-11')).toMatchObject([{ type: 'LL' }])
    expect(recordsAt('dusk', '2026-02-11')).toEqual([])
  })

  it('a member\'s empty code or no code writes nothing', () => {
    expect(placeApproved([{ personId: 'dusk', date: '2026-02-11' }], '  ').written).toBe(0)
  })
})

describe('the drag window’s bids', () => {
  const initialInputs = structuredClone(INPUTS)
  const personId = 'bane'
  const first = '2026-07-20', last = '2026-07-21'
  const cells = [first, last].map(date => ({ personId, date }))
  function bid(date: string) {
    const bids = recordsAt(personId, date).filter((r): r is RequestRec => r.kind === 'request')
    expect(bids).toHaveLength(1)
    return bids[0]!
  }

  beforeEach(() => {
    setMemberTodayForTests('2026-07-15')
    setSession({ user: 'ad', role: 'admin' })
    raptorInitStore()
    setPeople(projectPeople())
    wireLeaveWarSync()
    setRole('admin')
    for (const { date } of cells) expect(setCell(personId, date, 'LL', { remarks: 'Trip' })).toBe(true)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    INPUTS.splice(0, INPUTS.length, ...structuredClone(initialInputs))
    setMemberTodayForTests(null)
    setSession(null)
    setMe('bane')
  })

  it('D4240 Auto-approve counts both locked bids as written but places and approves neither', () => {
    const before = cells.map(c => bid(c.date).id)
    vi.spyOn(quarantine, 'protectedDates').mockReturnValue(['Jul 20 2026', 'Jul 21 2026'])
    const result = placeApproved(cells, 'LL')
    expect(result.why.join(' ')).toContain('locked')
    expect(result.pending).toEqual(cells)
    expect(cells.map(c => bid(c.date).id)).toEqual(before)
    expect(result).toMatchObject({ written: 2, placed: 0, approved: 0, skipped: 0 })
  })

  it('D4240 Auto-approve places only the new bid when the other two are held', () => {
    const result = placeApproved([...cells, { personId, date: '2026-07-22' }], 'LL')
    expect(result).toMatchObject({ written: 3, placed: 1, approved: 3, skipped: 0 })
  })

  describe.each(['Approve', 'Auto-approve'])('D953 D1226 — %s', route => {
    const previous = '2026-07-19', next = '2026-07-22'
    const ticks = (date: string) => leaveInputsAt(personId, date).map(tillShown)
    function hidden(date: string) {
      expect(placeApproved([{ personId, date }], 'LL', { remarks: 'Trip', till: false }).approved).toBe(1)
      expect(ticks(date)).toEqual([false])
    }

    it.each([
      ['before a leave', [next]],
      ['after a leave', [previous]],
      ['between two leaves', [previous, next]],
    ] as const)('keeps the till tick turned back on %s with the date hidden', (_, neighbours) => {
      for (const date of neighbours) hidden(date)
      expect(setRemarksOn(cells, { till: false })).toBe(1)
      expect(bid(first).till).toBe(false)
      if (route === 'Approve') {
        expect(setRemarksOn(cells, { till: true })).toBe(1)
        expect(bid(first).till).toBeUndefined()
        expect(setBidStates(cells, 'approved', { till: true }).decided).toBe(2)
      } else {
        expect(placeApproved(cells, 'LL', { remarks: 'Trip', till: true }).approved).toBe(2)
      }
      for (const { date } of cells) expect(ticks(date)).toEqual([true])
      for (const date of neighbours) expect(ticks(date)).toEqual([false])
    })

    it('an untouched bid joins its neighbour and keeps the date hidden', () => {
      hidden(previous)
      if (route === 'Approve') expect(setBidStates(cells, 'approved').decided).toBe(2)
      else expect(placeApproved(cells, 'LL').approved).toBe(2)
      const neighbour = leaveInputsAt(personId, previous)
      for (const { date } of cells) {
        expect(ticks(date)).toEqual([false])
        expect(leaveInputsAt(personId, date)).toEqual(neighbour)
      }
    })
  })

  it.each([
    ['admin on a closed refused run', 'admin', 'refused', first, last, true],
    ['member on his own closed pending bid', personId, 'pending', first, first, true],
    ['member on his own open refused run', personId, 'refused', null, first, true],
    ['member with the previous day closed', personId, 'refused', first, last, false],
    ['member with the next day closed', personId, 'refused', last, first, false],
    ['member on another person’s open pending bid', 'dusk', 'pending', null, first, false],
  ] as const)('D1210 D1339 words on a bid — %s', (_, viewer, state, closed, date, allowed) => {
    openDates(first, last)
    if (state === 'refused') for (const c of cells) setBidState(personId, c.date, state)
    if (closed) closeDates(closed, closed)
    for (const c of cells) {
      expect(isDayOpen(c.date)).toBe(c.date !== closed)
      expect(bid(c.date)).toMatchObject({ state, remarks: 'Trip' })
    }
    if (viewer !== 'admin') {
      setSession({ user: 'us', role: 'main' })
      setMe(viewer)
      setRole('member')
      setViewer(viewer)
    }
    expect(wordsMayGoOn(personId, date, bid(date))).toBe(allowed)
    expect(setRemarksOn([{ personId, date }], { remarks: 'Private' })).toBe(allowed ? 1 : 0)
    for (const c of cells) expect(bid(c.date).remarks).toBe(allowed ? 'Private' : 'Trip')
  })
})
