// [ARCH-STACK] step 4 — ONE absence record. The Leave War READS the Inputs
// (no copy either way) and changes approved leave only through the absence
// door, inside one command. Replaces the old two-wire sync suite (runInbound /
// runOutbound / retractLwRow are deleted); every owner behaviour the old suite
// pinned is kept here in its new form.
//
// The harness is the minimum that makes the epilogues real: Raptor's
// initStore() plus the pristine-INPUTS restore, Leave War on a memory backend
// with the roster projection installed, exactly as main.tsx does. A test that
// changes INPUTS through the Raptor side calls `syncAbsences()` — what a Raptor
// notify does in the app (sync.ts `wireLeaveWarSync`).

import { beforeEach, describe, expect, it } from 'vitest'
import { INPUTS, holds, idsOf, remarksShown } from '../engine/inputs'
import { initStore as raptorInitStore, writeInputs } from '../state/store'
import { commandStream } from '../command'
import { balanceOf, figureParts, FIGURES } from './engine'
import { lockedOnWar } from './engine/dayview'
import { projectPeople } from './state/raptorRoster'
import {
  clearCells, getState, initStore as lwInitStore, rawState, setBidState, setCell, setPeople, setRole, moveCells,
} from './state/store'
import { memoryBackend } from './state/storage'
import { getClashes, leaveInputAt, syncAbsences } from './sync'
import { commitInput, commitInputEdit, draftOf, removeInput } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { Whiteboard } from '../storage/whiteboard'
import { makeSchema } from '../storage/schema'
import { SCHEMA_VERSION } from '../storage/reset'
import { signInAs, withThird, worlds } from '../test-support/msq-world'
import { DAY, HEX, LEAVE, MEETING, OUTLAW, RANGER, approved, people, the } from '../test-support/shareddelete-bell-kit'
import { movableRecords, moveRecords } from './state/store'
import { wireLeaveWarSync } from './sync'
import { placedFacts } from './ui/placedfacts'
/* [LW-SPARE-MOVE-DOORS] (28 Sep 26): the old one-bid mover `shiftBid` is RETIRED — every move goes through the one door,
   `moveRecords`, which the grid, the one-day sheet and the day's list all use. These tests keep what they pinned by asking
   that door the way a drag of the day does (`moveCells`, the store's kept cell adapter over it) and answering in the old
   words ('shifted' / the refusal's reason). */
const bidGap = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000)
const moveBidVia = (pid: string, from: string, to: string) => { const r = moveCells([{ personId: pid, date: from }], bidGap(from, to)); return r === 'moved' ? 'shifted' : r.reason }


const ISNAP = JSON.stringify(INPUTS)

beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  syncAbsences()
})

/** Approve a run of days the way the app does: bid, then decide (the admin decides at any time — D1177). */
function approve(person: string, dates: string[], code = 'LL') {
  const wasRole = getState().role
  setRole('admin')
  for (const d of dates) setCell(person, d, code)
  for (const d of dates) setBidState(person, d, 'approved')
  setRole(wasRole)
}
const lwInputs = () => INPUTS.filter((r: any) => r.lw)
const file = (row: any) => { writeInputs(() => INPUTS.push({ remarks: '', mod: '2026-06-01', yr: 2026, ...row })); syncAbsences() }
const raw = (p: string, d: string) => rawState().wars.flatMap(w => w.recs[p]?.[d] ?? [])

describe('approving turns the bids into the ONE Input', () => {
  it('a 3-day LL run becomes ONE spanned Input tagged with the war; the bids are gone', () => {
    approve('ammo', ['2026-02-02', '2026-02-03', '2026-02-04'])
    const rows = lwInputs()
    expect(rows).toHaveLength(1)
    expect(idsOf(rows[0]), 'one record, its one person in its list').toEqual(['ammo'])
    expect(rows[0]).toMatchObject({ type: 'LL', date: 'Feb 2', endDate: 'Feb 4', allday: true, lw: 'y2026' })
    /* nothing written into its remark; its date is printed from its dates (owner D948, 16 Oct 26) */
    expect([rows[0].remarks, remarksShown(rows[0])]).toEqual(['', 'till 4 Feb'])
    for (const d of ['2026-02-02', '2026-02-03', '2026-02-04']) {
      expect(raw('ammo', d)).toEqual([])                       // nothing approved is stored on the war
      expect(getState().grid.ammo[d]).toBe('LL')                // the war reads the Input
      expect(getState().states.ammo[d]).toEqual({ state: 'approved' }); expect(lockedOnWar(getState().views.ammo[d])).toBe(false)
    }
  })

  it('a single day prints "till <day>" (D948 — it read "on <day>"); an AM half lands with the AM minutes', () => {
    approve('ammo', ['2026-02-02'])
    /* a single day prints "till <that day>" since D948 (his answer B); it used to write "on 2 Feb" into the remark */
    expect([lwInputs()[0].remarks, remarksShown(lwInputs()[0])]).toEqual(['', 'till 2 Feb'])
    approve('rocky', ['2026-02-10'], '*LL')
    expect(INPUTS.find((r: any) => holds(r, 'rocky') && r.lw)).toMatchObject({ allday: false, half: 'am', s: 0, e: 720 })
    expect(getState().grid.rocky['2026-02-10']).toBe('*LL')
  })

  it('one approval gesture is ONE envelope holding the Input and the bid deletions', () => {
    const wasRole = getState().role
    setRole('admin')
    setCell('ammo', '2026-02-02', 'LL'); setCell('ammo', '2026-02-03', 'LL')
    const before = commandStream().length
    setBidState('ammo', '2026-02-02', 'approved')
    setRole(wasRole)
    const envs = commandStream().slice(before)
    const withInput = envs.filter(e => e.changes.some(c => c.collection === 'inputs'))
    expect(withInput).toHaveLength(1)
    expect(withInput[0]!.changes.some(c => c.collection === 'lw.cell')).toBe(true)
  })

  it('does not approve over leave already filed at the same time — skipped, the bid kept', () => {
    setRole('admin')
    setCell('ammo', '2026-02-02', 'LL')
    // an OL filed on the Inputs page AFTER the bid (the Inputs-door rules would
    // replace the bid; here it is pushed raw to stage the approval preflight)
    INPUTS.push({ person: 'ammo', date: 'Feb 2', yr: 2026, allday: true, type: 'OL', remarks: '', mod: '2026-06-01', iid: 'olx' })
    syncAbsences()
    setBidState('ammo', '2026-02-02', 'approved')
    expect(INPUTS.filter((r: any) => holds(r, 'ammo') && r.type === 'LL')).toHaveLength(0)
  })
})

describe('changing approved leave on the war (the absence door)', () => {
  it('refusing a mid-span day splits the Input in two — the first keeps its id — and leaves a refused bid there', () => {
    approve('ammo', ['2026-02-02', '2026-02-03', '2026-02-04'])
    const iid = lwInputs()[0].iid
    setRole('admin')
    setBidState('ammo', '2026-02-03', 'refused')
    const spans = lwInputs().map((r: any) => [r.date, r.endDate])
    expect(spans).toEqual([['Feb 2', undefined], ['Feb 4', undefined]])
    expect(lwInputs()[0].iid).toBe(iid)
    expect(getState().states.ammo['2026-02-03']?.state).toBe('refused')
  })

  it('refuse then re-approve keeps the member’s own remark (design FB2-06)', () => {
    approve('ammo', ['2026-02-02', '2026-02-03'])
    const row = lwInputs()[0]
    const d = draftOf(row); d.remarks = 'in Bali till 3 Feb'
    expect(commitInputEdit(row, d)).toBe(true)
    syncAbsences()
    setRole('admin')
    setBidState('ammo', '2026-02-02', 'refused')
    setBidState('ammo', '2026-02-03', 'refused')
    expect(lwInputs()).toHaveLength(0)
    setBidState('ammo', '2026-02-02', 'approved')
    setBidState('ammo', '2026-02-03', 'approved')
    expect(lwInputs().some((r: any) => /Bali/.test(r.remarks))).toBe(true)
  })

  it('deleting approved days on the war shrinks the Input, and it sticks', () => {
    approve('ammo', ['2026-02-02', '2026-02-03', '2026-02-04'])
    setRole('admin')
    clearCells([{ personId: 'ammo', date: '2026-02-04' }])
    expect(lwInputs().map((r: any) => [r.date, r.endDate])).toEqual([['Feb 2', 'Feb 3']])
    expect(getState().grid.ammo['2026-02-04']).toBeUndefined()
  })

  it('moving approved leave after bidding closes keeps it approved and marks where it came from', () => {
    approve('ammo', ['2026-02-02'])
    setRole('admin')
    expect(moveBidVia('ammo', '2026-02-02', '2026-02-09')).toBe('shifted')
    expect(getState().grid.ammo?.['2026-02-02']).toBeUndefined()
    expect(getState().states.ammo['2026-02-09']).toEqual({ state: 'approved', shiftedFrom: '2026-02-02' }); expect(lockedOnWar(getState().views.ammo['2026-02-09'])).toBe(false)
  })
})

describe('leave filed on the Inputs page shows on the war', () => {
  it('a spanned LL shows per day, approved, and read-only on the war (the blue edge)', () => {
    file({ person: 'ammo', date: 'Feb 10', endDate: 'Feb 12', allday: true, type: 'LL' })
    for (const d of ['2026-02-10', '2026-02-11', '2026-02-12']) {
      expect(getState().grid.ammo[d]).toBe('LL')
      expect(getState().states.ammo[d]).toEqual({ state: 'approved' }); expect(lockedOnWar(getState().views.ammo[d])).toBe(true)
    }
  })

  /* WAS 'a custom 10:00–14:00 window rounds OUT to the full day' (expecting 'LL'). His D2968, answered Q12 A (D3031 on the
     day-window branch): a leave with set hours counts by its LENGTH — four hours is half a day, its middle at 12:00 the
     morning; more than six hours is the whole day (src/leavewar/hours-by-length.test.ts holds the rule whole). */
  it('a PM half shows LL*; a custom 10:00–14:00 window is half a day, the morning — by its length (D2968); 08:00–17:00 the whole day', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: false, half: 'pm', s: 721, e: 1439, type: 'LL' })
    expect(getState().grid.ammo['2026-02-10']).toBe('LL*')
    file({ person: 'rocky', date: 'Feb 10', allday: false, s: 600, e: 840, type: 'LL' })
    expect(getState().grid.rocky['2026-02-10']).toBe('*LL')
    file({ person: 'rocky', date: 'Feb 11', allday: false, s: 480, e: 1020, type: 'LL' })
    expect(getState().grid.rocky['2026-02-11']).toBe('LL')
  })

  it('deleting the Input empties the day — nothing to withdraw', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: true, type: 'LL' })
    const row = INPUTS.find((r: any) => holds(r, 'ammo') && r.date === 'Feb 10')
    removeInput(row)
    syncAbsences()
    expect(getState().grid.ammo?.['2026-02-10']).toBeUndefined()
  })

  it('an Input in another war’s year shows in THAT war, not the one on screen', () => {
    file({ person: 'ammo', date: 'Mar 3', yr: 2027, allday: true, type: 'LL' })
    const y27 = getState().wars.find(w => w.period.id === 'y2027')!
    expect(y27.grid.ammo['2027-03-03']).toBe('LL')
    expect(getState().grid.ammo?.['2027-03-03']).toBeUndefined()
  })

  it('a course and overseas duty show too (clash check B2), and leave during OD shows the leave with +1', () => {
    file({ person: 'ammo', date: 'Feb 10', endDate: 'Feb 12', allday: true, type: 'OD' })
    file({ person: 'ammo', date: 'Feb 11', allday: true, type: 'LL' })
    expect(getState().grid.ammo['2026-02-10']).toBe('OD')
    expect(getState().grid.ammo['2026-02-11']).toBe('LL')
    expect(getState().views.ammo['2026-02-11']!.mark).toBe('+1')
  })

  it('a filed LL draws the balance down, and deleting it gives it back', () => {
    const balance = () => balanceOf(getState().openings, getState().ledger, getState().wars, 'pain', 'annual')
    const before = balance()
    file({ person: 'pain', date: 'Feb 10', allday: true, type: 'LL' })
    expect(balance()).toBe(before - 1)
    removeInput(INPUTS.find((r: any) => holds(r, 'pain') && r.date === 'Feb 10'))
    syncAbsences()
    expect(balance()).toBe(before)
  })
})

describe('medical is member-filed and shows on the war', () => {
  it('a spanned ATT C shows per-day ATTC, approved and read-only', () => {
    file({ person: 'ammo', date: 'Feb 10', endDate: 'Feb 12', allday: true, type: 'ATT C' })
    for (const d of ['2026-02-10', '2026-02-11', '2026-02-12']) {
      expect(getState().grid.ammo[d]).toBe('ATTC')
      expect(getState().states.ammo[d]).toEqual({ state: 'approved' }); expect(lockedOnWar(getState().views.ammo[d])).toBe(true)
    }
  })
  it('an Upchit never shows', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: true, type: 'Upchit' })
    expect(getState().grid.ammo?.['2026-02-10']).toBeUndefined()
  })
  it('six hours or less is a half day on the side of noon it sits on; more is a full day', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: false, s: 840, e: 960, type: 'ATT C' })
    expect(getState().grid.ammo['2026-02-10']).toBe('ATTC*')
    file({ person: 'rocky', date: 'Feb 10', allday: false, s: 480, e: 1020, type: 'ATT C' })
    expect(getState().grid.rocky['2026-02-10']).toBe('ATTC')
  })
  it('an admin cannot mark medical on the grid', () => {
    setRole('admin')
    expect(setCell('ammo', '2026-02-10', 'ATTC')).toBe(false)
    expect(getState().grid.ammo?.['2026-02-10']).toBeUndefined()
  })
  it('MED TOT follows a filed ATT C, halves included', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: false, half: 'am', s: 0, e: 720, type: 'ATT C' })
    const { openings, ledger, wars } = getState()
    expect(figureParts(FIGURES.find(f => f.id === 'medtot')!, { openings, ledger, sources: wars }, 'ammo')).toEqual([
      { label: 'ATT C', value: 0.5 }, { label: 'HL', value: 0 }, { label: 'OML', value: 0 },
    ])
  })
})

describe('edits on the Inputs page (design §5.4, owner §13 Q1)', () => {
  it('a remarks-only edit keeps the leave war-approved; the grid is untouched', () => {
    approve('ammo', ['2026-02-02', '2026-02-03'])
    const row = lwInputs()[0]
    const draft = draftOf(row)
    draft.remarks = 'in Bali till 3 Feb'
    expect(commitInputEdit(row, draft)).toBe(true)
    syncAbsences()
    expect(row.lw).toBe('y2026')
    expect(getState().states.ammo['2026-02-02']).toEqual({ state: 'approved' }); expect(lockedOnWar(getState().views.ammo['2026-02-02'])).toBe(false)
  })

  it('an ADMIN date edit moves the leave and keeps it war-approved', () => {
    approve('ammo', ['2026-02-02', '2026-02-03', '2026-02-04'])
    const row = lwInputs()[0]
    const draft = draftOf(row)
    draft.end = '2026-02-05'
    expect(commitInputEdit(row, draft)).toBe(true)
    syncAbsences()
    expect(getState().grid.ammo['2026-02-05']).toBe('LL')
    expect(INPUTS.filter((r: any) => holds(r, 'ammo') && r.type === 'LL')).toHaveLength(1)
  })

  it('editing the type carries across — LL becomes OL on the grid', () => {
    file({ person: 'ammo', date: 'Feb 10', allday: true, type: 'LL' })
    const row = INPUTS.find((r: any) => holds(r, 'ammo') && r.date === 'Feb 10')
    const d = draftOf(row); d.type = 'OL'
    expect(commitInputEdit(row, d)).toBe(true)
    syncAbsences()
    expect(getState().grid.ammo['2026-02-10']).toBe('OL')
  })
})

describe('leaveInputAt answers for the cell', () => {
  it('a morning LL and an afternoon OL: each half opens its own record', () => {
    file({ person: 'ammo', date: 'Feb 2', allday: false, half: 'am', s: 0, e: 720, type: 'LL', remarks: 'dentist' })
    file({ person: 'ammo', date: 'Feb 2', allday: false, half: 'pm', s: 721, e: 1439, type: 'OL', remarks: 'flight' })
    expect(leaveInputAt('ammo', '2026-02-02', '*LL')?.type).toBe('LL')
    expect(leaveInputAt('ammo', '2026-02-02', 'OL*')?.type).toBe('OL')
    expect(leaveInputAt('ammo', '2026-02-02', 'FO')).toBeNull()
    expect(leaveInputAt('ammo', '2026-02-02')).toBeTruthy()
  })
})

describe('the clash strip is derived', () => {
  it('two leaves at overlapping times go on the strip; removing one clears it', () => {
    file({ person: 'ammo', date: 'Feb 2', allday: true, type: 'LL' })
    INPUTS.push({ person: 'ammo', date: 'Feb 2', yr: 2026, allday: true, type: 'OL', remarks: '', mod: '2026-06-01', iid: 'dup1' })
    syncAbsences()
    expect(getClashes().some(c => c.person === 'ammo' && c.date === '2026-02-02')).toBe(true)
    INPUTS.splice(INPUTS.findIndex((r: any) => r.iid === 'dup1'), 1)
    syncAbsences()
    expect(getClashes().some(c => c.person === 'ammo' && c.date === '2026-02-02')).toBe(false)
  })
})

/* "APPROVED ON THE WAR" IS A WORD ABOUT A LEAVE: it goes when that leave is made something else, whoever does it, and does not come back with
   the kind (chat 624, 28 Dec 26; [ASTRA-LOOK-BACK-FAULTS] R7-1). Who files it then: state/shareddelete-handover.test.ts. Last in this file: it stands in
   the three-squadron world, with people signed in. */
describe('an approved leave made something else is the Inputs page’s from then on (D1166, D759)', () => {
  withThird()
  const NEXT = '2026-07-22'
  const moved = () => { approved(RANGER); signInAs('saber'); expect(moveRecords(movableRecords([{ personId: RANGER, date: DAY }]), 1)).toBe('moved')
    const r = leaveInputAt(RANGER, NEXT) as unknown as { iid: string; lwMoved?: unknown }; expect(r.lwMoved, 'the premise: moved on the war').toBeTruthy(); return r.iid }
  const at = (id: string): any => INPUTS.find((x: any) => x.iid === id)
  const save = (id: string, who: 'saber' | 'ranger', d: object) => { signInAs(who); return commitInput(at(id), { ...draftOf(at(id)), ...d }, [RANGER]) }

  it('made a Meeting, given to Outlaw and made leave again: the war names no approver on it and moves nothing', () => {
    approved(HEX)
    for (const [who, d] of [[HEX, MEETING], [OUTLAW, {}], [OUTLAW, LEAVE]] as const) expect(people('saber', [who], d)).toBe(true)
    expect(placedFacts(OUTLAW, DAY)).toEqual([]); expect(movableRecords([{ personId: OUTLAW, date: DAY }])).toEqual([])
    expect([getState().grid[OUTLAW]?.[DAY], lockedOnWar(getState().views[OUTLAW]![DAY]!)], 'on the war as leave filed on the Inputs page').toEqual(['LL', true])
  })
  it('a scheduler’s change that leaves it a leave keeps the approval: its words, its dates, LL made OL', () => {
    approved(HEX)
    for (const d of [{ remarks: 'Bali' }, { end: NEXT }, { type: 'OL' }]) { expect(people('saber', [HEX], d)).toBe(true); expect(!!the().lw, JSON.stringify(d)).toBe(true) }
  })
  for (const [who, d] of [['saber', MEETING], ['ranger', { allday: false, half: 'am', sTime: '00:00', eTime: '12:00' }]] as const)
    it(`a leave moved on the war, then ${who === 'saber' ? 'made a Meeting by Saber' : 'made a morning by Ranger himself'}: Ranger’s next change of it is saved`, () => {
      const id = moved()
      expect(save(id, who, d)).toBe(true)
      expect(save(id, 'ranger', { remarks: 'Bali' })).toBe(true)
      expect([at(id).remarks, at(id).lw ?? null, at(id).lwMoved ?? null]).toEqual(['Bali', null, null])
    })
  it('a leave moved on the war, made a Meeting: Undo gives it back moved and approved, Redo makes it the Meeting again', () => {
    const id = moved(), was = JSON.stringify(at(id))
    expect(save(id, 'saber', MEETING)).toBe(true)
    const now = JSON.stringify(at(id))
    expect(globalUndo().ok).toBe(true); expect(JSON.stringify(at(id))).toBe(was); expect(getState().states[RANGER]?.[NEXT]).toMatchObject({ state: 'approved' })
    expect(globalRedo().ok).toBe(true); expect(JSON.stringify(at(id))).toBe(now)
    expect([at(id).lw ?? null, at(id).lwMoved ?? null, getState().grid[RANGER]?.[NEXT] ?? null]).toEqual([null, null, null])
  })
  it('a reload after it: still the Meeting, with no approval, nothing on the war’s day, no request back', () => {
    const board = new Whiteboard()
    board.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
    wireRows(board); writeSeedRows(board)
    const id = moved()
    expect(save(id, 'saber', MEETING)).toBe(true)
    const now = JSON.stringify(at(id))
    _resetTimeline(); INPUTS.length = 0; hydrate(board); lwInitStore(worlds.u142!); raptorInitStore(); setPeople(projectPeople()); wireLeaveWarSync()
    expect(JSON.stringify(at(id))).toBe(now)
    expect([at(id).lw ?? null, at(id).lwMoved ?? null]).toEqual([null, null])
    for (const d of [DAY, NEXT]) expect([getState().grid[RANGER]?.[d] ?? null, raw(RANGER, d)], d).toEqual([null, []])
  })
})
