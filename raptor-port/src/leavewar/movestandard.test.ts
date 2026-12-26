// [LW-MOVE-STANDARD] — A MOVE CARRIES THE RECORDS IT PICKED, NOT THE DAY'S TOP ONE (owner, D265, 27 Sep 26).
//
//   "For multiple records for those can be moved, u see my example 3rd and 4th picture, I couldn't see a move button
//    for vector."   (Vector's 3 Jan: an OIL award above an undecided LL bid — no Move on any door.)
//
// A day's box shows ONE main code by the ladder (leave, medical, OIL credit, course, bid…), and every grid move asked
// only that top record: a bid beneath an award, beside leave filed on the Inputs page, or in the other half of a day
// holding approved leave could be moved by no door. The record that can move now travels ALONE — the award, the filed
// leave, a medical stay where they are — and the day's list picks ONE record by its id (D266). The landing rules are
// unchanged (D265 (1)): refused whole, with its reason, when a moving record cannot land. Who may move is the store's one
// rule at every door (D333): the admin; a member on his own row inside the bidding window. A refused bid can move too,
// landing undecided. An overlapping new leave now clears it (D4069), and Undo cannot bring it back underneath (D4093).
// Scenarios: Fable's list,
// docs/superpowers/specs/2026-09-27-lw-move-standard-scenarios-fable.md (S1–S8, S27–S32).
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS, holds } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { initStore as raptorInitStore, writeInputs } from '../state/store'
import { setMe, setSession } from '../state/auth'
import { projectPeople } from './state/raptorRoster'
import {
  closeDates, deletableIn, getState, initStore as lwInitStore, lwHistInit, movableCells, movableRecords, moveCells,
  moveProblem, moveRecords, moveRecordsProblem, rawState, setBidStates, setCell, setDayAward, setPeople, setRole,
  setViewer, stayingIn, decideRequestById, absenceDoor, setAbsenceDoor, decidableIn, awardsOnDay,
} from './state/store'
import { memoryBackend } from './state/storage'
import { restoreAbsencesOf, wireLeaveWarSync } from './sync'
import { clearRecordById, lwStore, placeApproved } from './state/store'
import { setMemberTodayForTests } from './engine'
import { ELOG, elogClear } from '../engine/editlog'
import { NOTICES, noticesFor, noticeWords } from '../state/notices'
import { globalRedo, globalUndo, undoMark, undoState } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'

const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast

beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  setRole('admin')
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null); setMe('bane'); setViewer(null) })

let n = 0
/** File through the real inputs door, as the Inputs page does. */
function file(person: string, type: string, date: string, extra: Record<string, any> = {}): boolean {
  const row = { iid: `ms${++n}`, person, type, date, yr: 2026, allday: true, remarks: '', mod: '2026-02-01', ...extra }
  if (row.allday === false) delete (row as any).allday
  return writeInputs(() => { INPUTS.unshift(row) })
}
const recsAt = (p: string, d: string) => rawState().wars[0]!.recs[p]?.[d] ?? []
const bidsAt = (p: string, d: string) => recsAt(p, d).filter((r: any) => r.kind === 'request')
/* an award is a ledger entry drawn on its day ([OIL-AWARD-IS-A-GRANT]) — never a war record */
const awardAt = (p: string, d: string) => awardsOnDay(p, d).length > 0
const one = (p: string, d: string) => [{ personId: p, date: d }]
const lwRows = (p: string) => INPUTS.filter((r: any) => holds(r, p) && r.lw)
/** Close the whole period on screen for bidding — what stepping the war to "bidding closed" did before the stages went
 *  (D1177). The admin decides at any time now; the tests that closed bidding before deciding keep that world. */
function closeBidding(): void {
  const was = getState().role
  setRole('admin')
  const p = getState().period
  expect(closeDates(p.start, p.end)).toBe('set')
  setRole(was)
}

describe('a bid beneath an OIL award (Vector’s 3 Jan — D265)', () => {
  beforeEach(() => {
    expect(setDayAward('ammo', '2026-02-10', 1, { note: 'Exercise recovery' })).toBeNull()
    expect(setCell('ammo', '2026-02-10', 'LL')).toBe(true)
  })

  it('is a record that can move — the award is not', () => {
    const m = movableRecords(one('ammo', '2026-02-10'))
    expect(m).toHaveLength(1)
    expect(m[0]).toMatchObject({ personId: 'ammo', date: '2026-02-10', kind: 'request' })
    expect(movableCells(one('ammo', '2026-02-10'))).toEqual(one('ammo', '2026-02-10'))
  })

  it('moves alone: the bid lands undecided on the new day, the award stays', () => {
    expect(moveProblem(one('ammo', '2026-02-10'), 3)).toBeNull()
    expect(moveCells(one('ammo', '2026-02-10'), 3)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-13')).toHaveLength(1)
    expect(bidsAt('ammo', '2026-02-10')).toHaveLength(0)
    expect(awardAt('ammo', '2026-02-10')).toBe(true)
    expect(awardAt('ammo', '2026-02-13')).toBe(false)
  })

  it('what stays is named: the award', () => {
    const cells = one('ammo', '2026-02-10')
    expect(stayingIn(cells, movableRecords(cells)).map(s => s.what)).toEqual(['award'])
  })

  it('a day holding ONLY an award has nothing to move — refused, as before', () => {
    setDayAward('ammo', '2026-02-11', 1)
    expect(movableRecords(one('ammo', '2026-02-11'))).toEqual([])
    expect(moveCells(one('ammo', '2026-02-11'), 3)).toMatchObject({ reason: 'nothing' })
    expect(awardAt('ammo', '2026-02-11')).toBe(true)
  })
})

describe('the landing beside an award (S3)', () => {
  it('a bid lands on a day holding an award — the award is kept', () => {
    setDayAward('ammo', '2026-02-17', 1)
    setCell('ammo', '2026-02-12', 'LL')
    expect(moveCells(one('ammo', '2026-02-12'), 5)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-17')).toHaveLength(1)
    expect(awardAt('ammo', '2026-02-17')).toBe(true)
  })
})

describe('two things that can move on one day (D266 — only by halves)', () => {
  it('a morning bid and an afternoon bid: a block moves both, in ONE undo step (S5)', () => {
    setCell('ammo', '2026-02-10', '*LL')
    setCell('ammo', '2026-02-10', 'LL*')
    expect(movableRecords(one('ammo', '2026-02-10'))).toHaveLength(2)
    expect(moveCells(one('ammo', '2026-02-10'), 2)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-12').map((r: any) => r.code).sort()).toEqual(['*LL', 'LL*'])
    expect(bidsAt('ammo', '2026-02-10')).toHaveLength(0)
    expect(globalUndo().ok).toBe(true)
    expect(bidsAt('ammo', '2026-02-10').map((r: any) => r.code).sort()).toEqual(['*LL', 'LL*'])
    expect(bidsAt('ammo', '2026-02-12')).toHaveLength(0)
  })

  it('the day’s list picks ONE of them by its id — the other stays (S6)', () => {
    setCell('ammo', '2026-02-10', '*LL')
    setCell('ammo', '2026-02-10', 'LL*')
    const am = bidsAt('ammo', '2026-02-10').find((r: any) => r.code === '*LL')!
    const picked = movableRecords(one('ammo', '2026-02-10'), [{ personId: 'ammo', date: '2026-02-10', id: am.id }])
    expect(picked).toHaveLength(1)
    expect(moveRecords(picked, 4)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-14').map((r: any) => r.code)).toEqual(['*LL'])
    expect(bidsAt('ammo', '2026-02-10').map((r: any) => r.code)).toEqual(['LL*'])
  })

  it('a morning picked from the list lands where a morning is free — beside an afternoon bid', () => {
    setCell('ammo', '2026-02-10', '*LL')
    setCell('ammo', '2026-02-10', 'LL*')
    setCell('ammo', '2026-02-12', 'OL*')
    const am = bidsAt('ammo', '2026-02-10').find((r: any) => r.code === '*LL')!
    const picked = movableRecords(one('ammo', '2026-02-10'), [{ personId: 'ammo', date: '2026-02-10', id: am.id }])
    expect(moveRecordsProblem(picked, 2)).toBeNull()
    /* …and a whole-day bid there refuses it, whole, with where */
    setCell('ammo', '2026-02-13', 'OL')
    expect(moveRecordsProblem(picked, 3)).toEqual({ reason: 'occupied', at: '2026-02-13' })
  })

  it('a leave the war approved for the morning and an afternoon bid: both travel (S8)', () => {
    setCell('ammo', '2026-02-18', '*LL')
    closeBidding()
    setBidStates(one('ammo', '2026-02-18'), 'approved')
    expect(lwRows('ammo')).toHaveLength(1)
    expect(setCell('ammo', '2026-02-18', 'LL*')).toBe(true)
    const m = movableRecords(one('ammo', '2026-02-18'))
    expect(m.map(x => x.kind).sort()).toEqual(['absence', 'request'])
    expect(moveCells(one('ammo', '2026-02-18'), 3)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-21').map((r: any) => r.code)).toEqual(['LL*'])
    expect(bidsAt('ammo', '2026-02-18')).toHaveLength(0)
    expect(lwRows('ammo').map((r: any) => r.date)).toEqual(['Feb 21'])
  })

  it('leave filed on the Inputs page and an afternoon bid: the bid travels alone (W3-F3)', () => {
    expect(file('ammo', 'LL', 'Feb 10', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    expect(setCell('ammo', '2026-02-10', 'LL*')).toBe(true)
    expect(movableRecords(one('ammo', '2026-02-10')).map(x => x.kind)).toEqual(['request'])
    expect(moveCells(one('ammo', '2026-02-10'), 2)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-12').map((r: any) => r.code)).toEqual(['LL*'])
    expect(INPUTS.filter((r: any) => holds(r, 'ammo') && r.type === 'LL' && r.date === 'Feb 10')).toHaveLength(1)
    const cells = one('ammo', '2026-02-10')
    expect(stayingIn(cells, [])).toEqual([expect.objectContaining({ what: 'filed' })])
  })

  it('an afternoon bid beside a morning medical travels; the medical never moves (S27)', () => {
    expect(file('ammo', 'ATT C', 'Feb 10', { allday: false, s: 540, e: 720 })).toBe(true)
    expect(setCell('ammo', '2026-02-10', 'LL*')).toBe(true)
    expect(moveCells(one('ammo', '2026-02-10'), 1)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-11').map((r: any) => r.code)).toEqual(['LL*'])
    expect(INPUTS.some((r: any) => holds(r, 'ammo') && r.type === 'ATT C' && r.date === 'Feb 10')).toBe(true)
  })
})

describe('a refused bid (the mock-up’s reading, uncorrected — D331)', () => {
  it('alone on its day it moves, and lands undecided', () => {
    setCell('ammo', '2026-02-10', 'LL')
    closeBidding()
    const id = bidsAt('ammo', '2026-02-10')[0]!.id
    expect(decideRequestById('ammo', '2026-02-10', id, 'refused')).toBe(true)
    expect(movableRecords(one('ammo', '2026-02-10'))).toHaveLength(1)
    expect(moveCells(one('ammo', '2026-02-10'), 2)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-12')[0]).toMatchObject({ state: 'pending' })
  })

})

describe('who may move — one rule at every door (D333)', () => {
  it('a member moves his own bid while bidding is open, and nobody else’s', () => {
    setCell('ammo', '2026-02-10', 'LL')
    setCell('rocky', '2026-02-10', 'LL')
    setRole('member'); setViewer('ammo')
    expect(movableRecords([...one('ammo', '2026-02-10'), ...one('rocky', '2026-02-10')]).map(m => m.personId)).toEqual(['ammo'])
    expect(moveCells(one('ammo', '2026-02-10'), 2)).toBe('moved')
    expect(bidsAt('ammo', '2026-02-12')).toHaveLength(1)
  })

  /* D333 narrowed by D1177: a member moves his own bid only while its days are open — where it sits AND where it lands */
  it('once its days are closed a member moves nothing', () => {
    setCell('ammo', '2026-02-10', 'LL')
    closeBidding()
    setRole('member'); setViewer('ammo')
    expect(movableRecords(one('ammo', '2026-02-10'))).toEqual([])
  })

  it('a member’s move onto a day closed for bidding is refused, with where (D1177)', () => {
    setCell('ammo', '2026-02-10', 'LL')
    expect(closeDates('2026-02-12', '2026-02-12')).toBe('set')
    setRole('member'); setViewer('ammo')
    expect(movableRecords(one('ammo', '2026-02-10'))).toHaveLength(1)
    expect(moveCells(one('ammo', '2026-02-10'), 2)).toEqual({ reason: 'closed', at: '2026-02-12' })   // its own reason since M3 §4 (4): a day closed for him, not outside the war
    expect(bidsAt('ammo', '2026-02-10')).toHaveLength(1)
    expect(moveCells(one('ammo', '2026-02-10'), 3)).toBe('moved')
  })

  /* NOTHING IS FROZEN (D1177 — the published stage went, and with it "an approved leave on a published war is finished
     paperwork"; D418 narrowed): with bidding closed the admin still moves an approved leave, and nothing is named as
     staying */
  it('an approved leave moves at any time for the admin, bidding closed or not — nothing stays', () => {
    setCell('ammo', '2026-02-18', 'LL')
    setBidStates(one('ammo', '2026-02-18'), 'approved')
    closeBidding()
    setCell('ammo', '2026-02-20', 'LL')
    const cells = [...one('ammo', '2026-02-18'), ...one('ammo', '2026-02-20')]
    const m = movableRecords(cells)
    expect(m.map(x => x.date)).toEqual(['2026-02-18', '2026-02-20'])
    expect(stayingIn(cells, m)).toEqual([])
  })
})

describe('what a Delete would take — so the sheets offer Delete only where it can (D332)', () => {
  it('counts the days a Delete would change, for this role', () => {
    setDayAward('ammo', '2026-02-11', 1)
    setCell('ammo', '2026-02-12', 'LL')
    expect(file('ammo', 'LL', 'Feb 13')).toBe(true)
    expect(deletableIn(one('ammo', '2026-02-11'))).toBe(1)      // an award (the admin's)
    expect(deletableIn(one('ammo', '2026-02-12'))).toBe(1)      // a bid
    expect(deletableIn(one('ammo', '2026-02-13'))).toBe(0)      // leave filed on the Inputs page is changed there
    expect(deletableIn(one('ammo', '2026-02-14'))).toBe(0)      // an empty day
    setRole('member'); setViewer('ammo')
    expect(deletableIn(one('ammo', '2026-02-11'))).toBe(0)      // a member's Delete never takes an award
    expect(deletableIn(one('ammo', '2026-02-12'))).toBe(1)      // his own bid
  })
})

/* ---- THE TWO FINAL READS (Fable 5.1 and Astra, blind — docs/superpowers/briefs/2026-09-27-lw-move-standard-final-*.md) ---- */
const absId = (p: string, d: string) => (getState().wars[0]?.views[p]?.[d]?.all ?? []).filter((c: any) => c.kind === 'absence').map((c: any) => c.id)
const warId = () => getState().currentId

describe('FR1 — a block cutting a multi-day approved leave (Fable 1, Astra 1 — both, blind)', () => {
  it('a bid may not land on the leave’s day that is NOT moving — refused whole, nothing written', () => {
    expect(file('ammo', 'LL', 'Feb 11', { endDate: 'Feb 12', lw: warId() })).toBe(true)
    const a11 = absId('ammo', '2026-02-11'), a12 = absId('ammo', '2026-02-12')
    expect(a11).toHaveLength(1)
    expect(a12).toEqual(a11)                                    // ONE Input, two days — the premise
    expect(setCell('ammo', '2026-02-10', 'LL')).toBe(true)
    const cells = [...one('ammo', '2026-02-10'), ...one('ammo', '2026-02-11')]
    expect(moveProblem(cells, 2)).toEqual({ reason: 'occupied', at: '2026-02-12' })
    expect(moveCells(cells, 2)).toEqual({ reason: 'occupied', at: '2026-02-12' })
    expect(bidsAt('ammo', '2026-02-10')).toHaveLength(1)
    expect(absId('ammo', '2026-02-11')).toEqual(a11)
    expect(absId('ammo', '2026-02-12')).toEqual(a11)
  })
})

describe('FR2 — approved leave landing where a moving bid is leaving (Fable 3, Astra 1 — both, blind)', () => {
  it('fits: the leave slides onto the day the bid vacates, the bid on — ONE Undo takes both back', () => {
    expect(file('ammo', 'LL', 'Feb 10', { allday: false, half: 'am', s: 0, e: 720, lw: warId() })).toBe(true)
    expect(setCell('ammo', '2026-02-11', '*LL')).toBe(true)
    const cells = [...one('ammo', '2026-02-10'), ...one('ammo', '2026-02-11')]
    expect(movableRecords(cells).map(m => m.kind).sort()).toEqual(['absence', 'request'])
    expect(moveProblem(cells, 1)).toBeNull()
    expect(moveCells(cells, 1)).toBe('moved')
    expect(absId('ammo', '2026-02-11')).toHaveLength(1)
    expect(absId('ammo', '2026-02-10')).toHaveLength(0)
    expect(bidsAt('ammo', '2026-02-12').map((r: any) => r.code)).toEqual(['*LL'])
    expect(globalUndo().ok).toBe(true)
    expect(absId('ammo', '2026-02-10')).toHaveLength(1)
    expect(bidsAt('ammo', '2026-02-11').map((r: any) => r.code)).toEqual(['*LL'])
  })
})

describe('D4093 — FR3 and S32, one timeline across the Inputs page and the war', () => {
  const p = 'bane', tue = '2026-02-10', mon = '2026-02-09'
  const as = (id: string | null) => {
    const member = id === p
    setSession({ user: id ?? 'ad', role: member ? 'main' : 'admin' })
    setMe(id); setRole(member ? 'member' : 'admin'); setViewer(id)
  }
  const hex = () => as('rocky')
  const saber = () => as('stiff')
  const ranger = () => as(p)
  const bids = () => bidsAt(p, tue)
  const leaves = () => restoreAbsencesOf([])(p, tue).map(c => c.code)
  const bid = (code = 'LL', day = tue) => {
    expect(setCell(p, day, code)).toBe(true)
    return bidsAt(p, day)[0]!.id
  }
  const refuse = (id: string) => {
    hex()
    expect(decideRequestById(p, tue, id, 'refused')).toBe(true)
  }
  const deleteRefusal = () => {
    ranger()
    const id = bid()
    refuse(id)
    bid('LL', '2026-02-16')
    expect(clearRecordById(p, tue, id)).toBe(true)
  }
  const filed = (type = 'OL', extra = {}) => {
    expect(file(p, type, 'Feb 10', extra)).toBe(true)
    return INPUTS[0]!
  }
  const remove = (row: typeof INPUTS[number]) => {
    expect(INPUTS).toContain(row)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(row), 1) })).toBe(true)
  }
  const proof = () => {
    expect(ELOG.rows.some(r => r.sect === 'abs' && r.date === tue && r.lbl.includes('Ranger') && r.lbl.endsWith('refused'))).toBe(true)
    expect(noticesFor(p).map(noticeWords)).toContainEqual(expect.objectContaining({ day: 'Tue 10 Feb', what: 'LL refused', who: 'Hex' }))
  }
  const blocked = (words: string, press = globalUndo) => {
    const result = press()
    expect(result.ok).toBe(false)
    expect(result.reason).toMatch(new RegExp('^' + words + ' for Tue 10 Feb after your action — it can’t be undone now\\.'))
    proof()
  }
  const refusedAlone = () => {
    expect(leaves()).toEqual([])
    expect(bids()).toMatchObject([{ state: 'refused', code: 'LL' }])
  }
  beforeEach(() => {
    setMemberTodayForTests('2026-02-01')
    NOTICES.length = 0
    elogClear()
  })
  afterEach(() => setMemberTodayForTests('2000-01-01'))

  describe('fix D1', () => {
    const own = 'You changed this somewhere else after this action — it can’t be undone now.'
    const pendingAgain = (direction: 'Undo' | 'Redo') => {
      ranger()
      const id = bid()
      refuse(id)
      if (direction === 'Undo') expect(decideRequestById(p, tue, id, 'pending')).toBe(true)
      else expect(globalUndo().ok).toBe(true)
      expect(bids()).toMatchObject([{ id, state: 'pending' }])
      return id
    }

    it.each(['Undo', 'Redo'] as const)('%s names the admin who approved the already pending bid', direction => {
      const id = pendingAgain(direction)
      saber()
      const approve = () => { expect(decideRequestById(p, tue, id, 'approved')).toBe(true) }
      if (direction === 'Undo') approve()
      else {
        // An incoming decision on another device does not fork the local Redo list.
        expect(commitAs({ type: 'lw.decide', scope: { module: 'lw', warId: getState().period.id },
          apply: txn => { txn.enlist(lwStore); approve() },
        }, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
      }
      hex()
      const mark = undoMark()
      if (direction === 'Redo') expect(undoState().canRedo).toBe(true)
      const result = direction === 'Undo' ? globalUndo() : globalRedo()
      expect(result.ok).toBe(false)
      expect(result.reason).toContain('Saber approved the bid for Tue 10 Feb after your action — it can’t be undone now.')
      expect(bids()).toEqual([])
      expect(leaves()).toEqual(['LL'])
      if (direction === 'Redo') expect(undoState().canRedo).toBe(false)
      else expect(undoMark()).not.toBe(mark)
    })

    it.each(['LL', 'OL'])('Auto-approve of %s calls only the same kind an approval of the pending LL', code => {
      pendingAgain('Undo')
      saber()
      expect(placeApproved(one(p, tue), code).approved).toBe(1)
      hex()
      const words = code === 'LL' ? 'Saber approved the bid for Tue 10 Feb' : 'Saber changed this'
      expect(globalUndo().reason).toContain(`${words} after your action — it can’t be undone now.`)
      expect(leaves()).toEqual([code])
    })

    it('names the latest change to the approved leave when nobody added hours', () => {
      const id = pendingAgain('Undo')
      saber()
      expect(decideRequestById(p, tue, id, 'approved')).toBe(true)
      ranger()
      const row = lwRows(p)[0]!
      expect(writeInputs(() => { row.remarks = 'Trip' })).toBe(true)
      hex()
      expect(globalUndo().reason).toContain('Ranger changed this after your action — it can’t be undone now.')
      expect(lwRows(p)).toMatchObject([{ remarks: 'Trip' }])
    })

    it('keeps the filer ahead of a later approval and uses the usual apostrophe', () => {
      deleteRefusal()
      ranger()
      const id = bid('OL')
      saber()
      expect(decideRequestById(p, tue, id, 'approved')).toBe(true)
      hex()
      blocked('Ranger added leave')
      expect(leaves()).toEqual(['OL'])
    })

    /* (made here, his own later refusal has ended the Redo, D4590; made on another device of his it is met only at the press, as an Undo meets one: the next test) */
    it('his own later refusal here ends the Redo', () => {
      hex()
      filed()
      expect(globalUndo().ok).toBe(true)
      ranger()
      const id = bid()
      hex(); expect(undoState().canRedo, 'the bid was Ranger’s').toBe(true)
      refuse(id)
      expect([undoState().canRedo, undoState().redoWhy, globalRedo().ok]).toEqual([false, 'Nothing to redo.', false])
      refusedAlone()
    })
    it('retries Redo after he clears his own later refusal on another device', () => {
      hex()
      filed()
      expect(globalUndo().ok).toBe(true)
      ranger()
      const id = bid()
      hex()
      const elsewhere = (apply: () => void) => {
        expect(commitAs({ type: 'lw.decide', scope: { module: 'lw', warId: getState().period.id }, apply: txn => { txn.enlist(lwStore); apply() } },
          { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
      }
      /* (the other device stamps its own refusal: what arrives from it is not stamped again here) */
      elsewhere(() => { refuse(id); (bids()[0] as any).decidedBy ??= 'rocky' })
      expect.soft(globalRedo()).toMatchObject({ ok: false, reason: own })
      expect.soft(undoState().canRedo).toBe(true)
      refusedAlone()
      elsewhere(() => { expect(clearRecordById(p, tue, id)).toBe(true) })
      expect(globalRedo().ok).toBe(true)
      expect(leaves()).toEqual(['OL'])
      expect(bids()).toEqual([])
    })

    it('retries Undo after he removes his own later filing on another device', () => {
      deleteRefusal()
      const mark = undoMark()
      const elsewhere = (apply: () => void) => {
        expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply },
          { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
      }
      elsewhere(() => { filed() })
      expect.soft(globalUndo()).toMatchObject({ ok: false, reason: own })
      expect.soft(undoMark()).toBe(mark)
      expect(leaves()).toEqual(['OL'])
      expect(bids()).toEqual([])
      elsewhere(() => remove(INPUTS[0]!))
      expect(globalUndo().ok).toBe(true)
      refusedAlone()
    })
  })

  it.each(['Inputs', 'bid', 'remark', 'unknown'] as const)('a b l m n — deletion under later leave (%s)', route => {
    hex()
    const older = bid('LL', mon)
    deleteRefusal()
    ranger()
    if (route === 'bid') bid('OL')
    else {
      if (route === 'unknown') as(null)
      const row = filed()
      if (route === 'remark') {
        saber()
        expect(writeInputs(() => { row.remarks = 'Trip' })).toBe(true)
      }
    }
    hex()
    blocked(route === 'unknown' ? 'Leave was added' : 'Ranger added leave')
    expect(leaves()).toEqual(route === 'bid' ? [] : ['OL'])
    expect(bids()).toMatchObject(route === 'bid' ? [{ code: 'OL', state: 'pending' }] : [])
    expect(globalUndo().ok).toBe(true)
    expect(bidsAt(p, '2026-02-16')).toEqual([])
    expect(bidsAt(p, mon)[0]!.id).toBe(older)
    proof()
  })

  it.each([false, true])('c d — own replacement restores just the refusal even after closing (%s)', closed => {
    ranger()
    refuse(bid())
    const before = structuredClone(bids())
    ranger()
    bid('OL')
    expect(bids()).toMatchObject([{ code: 'OL', state: 'pending' }])
    if (closed) setMemberTodayForTests('2026-02-15')
    expect(globalUndo().ok).toBe(true)
    expect(bids()).toEqual(before)
    proof()
  })

  it.each(['delete', 'move', 'redo'] as const)('e f h — putting approved OL back over a refusal (%s)', route => {
    saber()
    if (route === 'move') {
      const id = bid('OL')
      expect(decideRequestById(p, tue, id, 'approved')).toBe(true)
      expect(moveCells(one(p, tue), 1)).toBe('moved')
    } else {
      const row = filed()
      if (route === 'delete') remove(row)
      else expect(globalUndo().ok).toBe(true)
    }
    ranger()
    refuse(bid())
    saber()
    blocked('Hex refused a bid', route === 'redo' ? globalRedo : globalUndo)
    refusedAlone()
    if (route === 'move') expect(lwRows(p).map(r => r.date)).toEqual(['Feb 11'])
  })

  it('g — his own bid was refused, then his earlier deletion cannot be undone either', () => {
    ranger()
    remove(filed())
    refuse(bid())
    ranger()
    expect(globalUndo().reason).toContain('Hex changed this after your action — it can’t be undone now.')
    refusedAlone()
    proof()
    blocked('Hex refused a bid')
    refusedAlone()
  })

  it.each(['Undo', 'Redo'])('safety read 1 — %s of a member’s Inputs LL over an admin’s refused LL', direction => {
    ranger()
    const row = filed('LL')
    if (direction === 'Undo') remove(row)
    else expect(globalUndo().ok).toBe(true)
    hex()
    refuse(bid())
    ranger()
    blocked('Hex refused a bid', direction === 'Undo' ? globalUndo : globalRedo)
    refusedAlone()
    expect(INPUTS).not.toContainEqual(row)
  })

  it('i — restoring the approved morning leaves a later refused afternoon alone', () => {
    saber()
    remove(filed('OL', { allday: false, half: 'am', s: 0, e: 720 }))
    ranger()
    refuse(bid('LL*'))
    saber()
    expect(globalUndo().ok).toBe(true)
    expect(leaves()).toEqual(['OL'])
    expect(bids()).toMatchObject([{ state: 'refused', code: 'LL*' }])
  })

  it.each([false, true])('j k — names the mover of Monday’s leave, not the placer (approved %s)', approved => {
    deleteRefusal()
    ranger()
    const id = bid('OL', mon)
    if (approved) {
      as('ammo')
      expect(decideRequestById(p, mon, id, 'approved')).toBe(true)
    }
    saber()
    expect(moveCells(one(p, mon), 1)).toBe('moved')
    hex()
    blocked('Saber added leave')
    expect(bidsAt(p, mon)).toEqual([])
    expect(leaves()).toEqual(approved ? ['OL'] : [])
    expect(bids()).toMatchObject(approved ? [] : [{ id, code: 'OL', state: 'pending' }])
    const cells = one(p, tue)
    expect(stayingIn(cells, movableRecords(cells))).toEqual([])
    expect(moveCells(cells, 2)).toBe('moved')
    expect(bids()).toEqual([])
    expect(restoreAbsencesOf([])(p, '2026-02-12').map(c => c.code)).toEqual(approved ? ['OL'] : [])
    expect(bidsAt(p, '2026-02-12')).toMatchObject(approved ? [] : [{ id, code: 'OL' }])
  })
})

describe('FR3b — the door’s answer at the commit is never thrown away (Fable 2 (b))', () => {
  it('a refusal the preview did not foresee rolls the whole move back and is said', () => {
    expect(file('ammo', 'LL', 'Feb 10', { lw: warId() })).toBe(true)
    expect(setCell('ammo', '2026-02-13', 'LL')).toBe(true)
    const real = absenceDoor()!
    setAbsenceDoor({ ...real, moveApproved: (items, delta, tracked, check, skip) => (check ? real.moveApproved(items, delta, tracked, true, skip) : { reason: 'occupied', at: '2026-02-12' }) })
    try {
      const cells = [...one('ammo', '2026-02-10'), ...one('ammo', '2026-02-13')]
      expect(moveCells(cells, 2)).toEqual({ reason: 'occupied', at: '2026-02-12' })
      expect(bidsAt('ammo', '2026-02-13')).toHaveLength(1)      // the bid did NOT move — rolled back whole
      expect(bidsAt('ammo', '2026-02-15')).toHaveLength(0)
      expect(lwRows('ammo').map((r: any) => r.date)).toEqual(['Feb 10'])
    } finally { setAbsenceDoor(real) }
  })
})


describe('FR4 — what a Decide over these days would answer (Fable 4, Astra 2 — both, blind)', () => {
  it('counts the days holding something to decide', () => {
    setCell('ammo', '2026-02-11', 'LL')
    setDayAward('ammo', '2026-02-12', 1)
    expect(decidableIn(one('ammo', '2026-02-11'))).toBe(1)
    expect(decidableIn(one('ammo', '2026-02-12'))).toBe(0)      // an award is nobody's to decide
    expect(decidableIn(one('ammo', '2026-02-13'))).toBe(0)
    setRole('member'); setViewer('ammo')
    expect(decidableIn(one('ammo', '2026-02-11'))).toBe(0)      // a member never decides
  })
})
