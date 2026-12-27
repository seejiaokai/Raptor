// [LW-MOVE-STANDARD] — a leave the WAR approved
// beside leave filed on the Inputs page (Fable's scenario S10). The move reads records by id (D265), so the approved
// leave moves — the grid used to refuse the whole day as "owned by Raptor" while the day's list, by id, could move it.
// A block's Delete reads them by id too since round 15's redesign (R5, row 3; D260 "removes everything in the block"), so the
// block offers both. Until then it asked the day's top record and took a war-approved leave only when it was the day's one
// absence, and these tests held "Move and NOT Delete" (turned over, D4303). Mounted with the real wiring (sync.ts
// wireLeaveWarSync, as main.tsx does), because an approved leave lives on the Inputs page.
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { INPUTS, holds } from '../../engine/inputs'
import { initStore as raptorInitStore, writeInputs } from '../../state/store'
import { setMe, setSession } from '../../state/auth'
import { projectPeople } from '../state/raptorRoster'
import { closeDates, deletableIn, initStore as lwInitStore, movableRecords, moveCells, setBidStates, setCell, setPeople, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { wireLeaveWarSync } from '../sync'
import { SelectSheet } from './SelectSheet'
import type { Selection } from './select'

const ISNAP = JSON.stringify(INPUTS)
beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  setRole('admin')
})
afterEach(() => { setSession(null); setMe('bane') })

const D = '2026-02-18'
const cells = [{ personId: 'ammo', date: D }]

describe('approved leave beside leave filed on the Inputs page (Fable’s S10)', () => {
  beforeEach(() => {
    expect(setCell('ammo', D, '*LL')).toBe(true)
    closeDates('2026-01-01', '2026-12-31')                          // every date closed (was the closed stage, D1177) — the admin decides
    setBidStates(cells, 'approved')
    const row = { iid: 'mss1', person: 'ammo', type: 'LL', date: 'Feb 18', yr: 2026, half: 'pm', s: 721, e: 1439, remarks: '', mod: '2026-02-01' }
    expect(writeInputs(() => { INPUTS.unshift(row) })).toBe(true)
    expect(INPUTS.filter((r: any) => holds(r, 'ammo') && r.type === 'LL' && r.date === 'Feb 18')).toHaveLength(2)
  })

  it('D260 the approved leave is a record that moves; a block’s Delete would take it too', () => {
    expect(movableRecords(cells).map(m => m.kind)).toEqual(['absence'])
    expect(deletableIn(cells)).toBe(1)
  })

  it('D260 the block offers Move and Delete', () => {
    const sel: Selection = { people: ['ammo'], from: D, to: D, cells }
    render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(screen.getByTestId('sel-move')).toBeTruthy()
    expect(screen.getByTestId('sel-delete')).toBeTruthy()
  })

  it('and the move goes: the approved morning slides, the filed afternoon stays', () => {
    expect(moveCells(cells, 2)).toBe('moved')
    const ll = INPUTS.filter((r: any) => holds(r, 'ammo') && r.type === 'LL')
    expect(ll.find((r: any) => r.lw)?.date).toBe('Feb 20')
    expect(ll.some((r: any) => !r.lw && r.date === 'Feb 18')).toBe(true)
  })
})
