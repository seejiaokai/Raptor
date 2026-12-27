// The absence rules at the inputs door ([ARCH-STACK] step 4 — clash check B7,
// H1, H2; design §25, §26; owner answers A–D). Driven through the REAL Raptor
// inputs door (writeInputs) and the real global undo, over both wired stores.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hearGateCuts, inputGate } from '../state/inputgate-hook'
import { onCommit, type CommitEnvelope } from '../command'
import { ownershipViolation } from '../state/perms'
import { absencesAt } from './state/merge'
import { INPUTS, holds, remarksShown } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { initStore as raptorInitStore, writeInputs } from '../state/store'
import { setMe, setSession } from '../state/auth'
import { projectPeople } from './state/raptorRoster'
import {
  ackReplacement, awardsIn, closeDates, cellProblem, fileStraight, getState, setBidState, initStore as lwInitStore, lwEditLists, lwHistInit, rawState, setCell, setCells, clearCells, setBidStates, setDayAward, setPeople, setRole, setViewer, setWarHomeProbe,
} from './state/store'
import { memoryBackend } from './state/storage'
import { MAX_CARRIED_REMARK } from './engine/warrecs'
import { bidHeldWhy, closedDayBase, wireLeaveWarSync, sliceInput, syncAbsences } from './sync'
import { globalRedo, globalUndo } from '../undo'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'

const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast
let said: string[] = []

beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  said = []
  HOOKS.toast = (m: any) => { said.push(String(m)) }
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null); setMe('bane') })

let n = 0
/** File through the real inputs door, as the Inputs page does. */
function file(person: string, type: string, date: string, extra: Record<string, any> = {}): boolean {
  const row = { iid: `g${++n}`, person, type, date, yr: 2026, allday: true, remarks: '', mod: '2026-02-01', ...extra }
  if (row.allday === false) delete (row as any).allday
  return writeInputs(() => { INPUTS.unshift(row) })
}
const rowsOf = (person: string, type?: string) => INPUTS.filter((r: any) => holds(r, person) && (!type || r.type === type))
const codeAt = (p: string, d: string) => getState().grid[p]?.[d]
const recsAt = (p: string, d: string) => rawState().wars[0]!.recs[p]?.[d] ?? []
/** Close the whole period on screen for bidding — what stepping the war to "bidding closed" did before the stages went
 *  (D1177). The admin decides at any time now; the tests that closed bidding before deciding keep that world. */
function closeBidding(): void {
  const was = getState().role
  setRole('admin')
  const p = getState().period
  expect(closeDates(p.start, p.end)).toBe('set')
  setRole(was)
}

describe('the invariant — no overlapping leave, no leave over a medical (B7, §25)', () => {
  it('refuses a second leave on the same time and names the first', () => {
    expect(file('ammo', 'LL', 'Feb 10')).toBe(true)
    const before = JSON.stringify(INPUTS)
    expect(file('ammo', 'OL', 'Feb 10')).toBe(false)
    expect(JSON.stringify(INPUTS)).toBe(before)
    expect(said.some(m => m.includes('already has LL on 10 Feb'))).toBe(true)
  })

  it('allows two leaves in one morning at times that do not overlap (owner, 20 Sep 26)', () => {
    expect(file('ammo', 'LL', 'Feb 10', { allday: false, s: 8 * 60, e: 10 * 60 })).toBe(true)
    expect(file('ammo', 'OL', 'Feb 10', { allday: false, s: 10 * 60 + 30, e: 11 * 60 + 30 })).toBe(true)
    expect(rowsOf('ammo').filter((r: any) => r.date === 'Feb 10')).toHaveLength(2)
  })

  it('refuses leave over a medical, whole', () => {
    expect(file('ammo', 'ATT C', 'Feb 11')).toBe(true)
    expect(file('ammo', 'LL', 'Feb 10', { endDate: 'Feb 12' })).toBe(false)
    expect(rowsOf('ammo', 'LL')).toHaveLength(0)
    expect(said.some(m => m.includes("leave can't go over a medical"))).toBe(true)
  })

  it('a course or overseas duty is no bar to leave (owner Q8)', () => {
    expect(file('ammo', 'CSE', 'Feb 10', { endDate: 'Feb 14' })).toBe(true)
    expect(file('ammo', 'LL', 'Feb 12')).toBe(true)
    expect(codeAt('ammo', '2026-02-12')).toBe('LL')
  })
})

describe('leave over recorded work is FLAGGED, not refused (owner, 20 Sep 26)', () => {
  /* The owner reversed the refusal on 20 Sep 26, on the app's own doctrine:
     "does making a hard refusal be a bit contradicting to what I'm allowing
     for the schedule? Currently on the schedule if there's a clash I still
     allow planning but there is just flagging." So leave over recorded work
     is written, the day goes amber, and the filer is told in the same breath.
     The TIME test (§26.3, B4) is untouched: hours that miss are not a clash
     at all, and nothing is said. */
  /* B8 and Q7 — "a credit may carry work times; none means the WHOLE day" —
     still stand, NARROWED by N13 (20 Sep 26) to the credit they now describe:
     an AUTOMATIC one, read off a published schedule that reported no hours.
     They no longer reach a hand-typed award, which says a man is OWED a day
     and nothing about where he was.
     THE EARNED-CREDIT HALF of this rule is proved in `scenarios-bughunt`
     ("filing the leave the other way round is flagged too"), where a real
     duty input is published and the OIL pass mints the credit itself. It
     cannot be staged here: the pass's reverse half takes an earned credit
     straight back off any day no published schedule supports, so a
     hand-planted one is gone before the door is reached. What belongs
     here is the half that door decides — an AWARD is not work. */
  it('…and says NOTHING when the day only carries an AWARD (N13, N16 — not B8/Q7)', () => {
    /* The other half, which nothing pinned before: an award is not evidence
       that anybody worked, so filing leave beside one is an ordinary filing.
       Invisible until N16 let the two share a day — and the reason this is
       the place it would have gone wrong. */
    setRole('admin')
    expect(setDayAward('ammo', '2026-02-14', 1)).toBeNull()
    expect(file('ammo', 'LL', 'Feb 14')).toBe(true)
    expect(said.some(m => m.includes('recorded as working'))).toBe(false)
    expect(getState().views.ammo?.['2026-02-14']?.amber).toBe(false)
    expect(codeAt('ammo', '2026-02-14')).toBe('LL')
  })


  it('approving a bid on a day later credited as worked GRANTS it and flags the day (owner, 20 Sep 26)', () => {
    /* This used to skip the day (owner Q5, §26.3). The owner reversed it on
       20 Sep 26: recorded work never refuses a write, on any screen, because
       the same leave must not be kept or lost depending on where it was typed.
       The leave is granted, and the day carries the amber for a human. */
    setRole('admin')
    expect(setCell('ammo', '2026-02-14', 'LL')).toBe(true)
    // the work was credited after the bid
    // the SCHEDULE credited the work after the bid — an award would not flag
    // the day at all (N13), so it cannot stand in for one here
    lwEditLists([{ personId: 'ammo', date: '2026-02-14', drop: [], add: [{ id: 'c-late', kind: 'credit', code: 'FO', oil: 'auto' } as any] }])
    closeBidding()
    setBidState('ammo', '2026-02-14', 'approved')
    expect(rowsOf('ammo', 'LL')).toHaveLength(1)                    // granted
    expect(codeAt('ammo', '2026-02-14')).toBe('LL')
  })
})

describe('sick cuts leave in half-day steps (H2, §26.1)', () => {
  it('LL 14–18 Jul, medical 16–17 → LL 14–15 + 18; undo → LL 14–18', () => {
    expect(file('rocky', 'LL', 'Jul 14', { endDate: 'Jul 18' })).toBe(true)
    expect(file('rocky', 'ATT C', 'Jul 16', { endDate: 'Jul 17' })).toBe(true)
    const ll = rowsOf('rocky', 'LL').map((r: any) => `${r.date}-${r.endDate ?? r.date}`).sort()
    expect(ll).toEqual(['Jul 14-Jul 15', 'Jul 18-Jul 18'])
    expect(codeAt('rocky', '2026-07-16')).toBe('ATTC')
    expect(codeAt('rocky', '2026-07-18')).toBe('LL')
    expect(said.some(m => m.includes('is cut for the ATT C'))).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(rowsOf('rocky', 'LL').map((r: any) => `${r.date}-${r.endDate}`)).toEqual(['Jul 14-Jul 18'])
    expect(rowsOf('rocky', 'ATT C')).toHaveLength(0)
  })

  it('a morning medical turns a full leave day into the afternoon', () => {
    expect(file('rocky', 'LL', 'Jul 14')).toBe(true)
    expect(file('rocky', 'ATT C', 'Jul 14', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    const ll = rowsOf('rocky', 'LL')
    expect(ll).toHaveLength(1)
    expect(ll[0].half).toBe('pm')
    expect(ll[0].allday).toBe(false)
  })

  it('ATT B leaves the leave alone', () => {
    expect(file('rocky', 'LL', 'Jul 14')).toBe(true)
    expect(file('rocky', 'ATT B', 'Jul 14')).toBe(true)
    expect(rowsOf('rocky', 'LL')[0].allday).toBe(true)
  })
})

describe('a clashing input replaces an undecided bid (owner rule, H1, answer B, B6)', () => {
  function bid(p: string, d: string, code = 'LL') {
    setRole('admin')
    expect(setCell(p, d, code)).toBe(true)
  }

  it('an admin filing over a pending bid replaces it and leaves a notice until "OK, seen"', () => {
    /* [ACCOUNTS] (D166 (5), 26 Sep 26): the admin is a person now — signed in as Saber —
       and the notice names him by callsign, not "an admin" */
    setMe('stiff')
    bid('ammo', '2026-02-10')
    expect(file('ammo', 'ATT C', 'Feb 10')).toBe(true)
    const list = recsAt('ammo', '2026-02-10')
    expect(list.some(r => r.kind === 'request')).toBe(false)
    const notice = list.find(r => r.kind === 'notice') as any
    expect(notice).toMatchObject({ code: 'LL', was: 'pending', byType: 'ATT C', byWho: PEOPLE.stiff.cs })
    expect(getState().wars[0]!.views.ammo['2026-02-10']!.mark).toBe('!')
    expect(said.some(m => m.includes('bid on 10 Feb'))).toBe(true)
    // OK, seen — the person or an admin
    setViewer('ammo')
    expect(ackReplacement('ammo', notice.id)).toBe(1)
    expect(recsAt('ammo', '2026-02-10').some(r => r.kind === 'notice')).toBe(false)
  })

  it('undoing the filing brings the bid back and takes the notice away', () => {
    bid('ammo', '2026-02-10')
    expect(file('ammo', 'LL', 'Feb 10')).toBe(true)
    expect(globalUndo().ok).toBe(true)
    const list = recsAt('ammo', '2026-02-10')
    expect(list.filter(r => r.kind === 'request')).toHaveLength(1)
    expect(list.some(r => r.kind === 'notice')).toBe(false)
  })

  /* the war's restore check must not refuse this one: the medical the undo takes away is the thing that replaced the
     bid (Astra's final code read, finding 1, step 8 — the day judged as the restore leaves it) */
  it('undoing a MEDICAL filed over a bid brings the bid back in one step, and redo takes it again', () => {
    bid('ammo', '2026-02-10')
    expect(file('ammo', 'ATT C', 'Feb 10')).toBe(true)
    expect(recsAt('ammo', '2026-02-10').some(r => r.kind === 'request')).toBe(false)
    expect(globalUndo().ok).toBe(true)
    expect(rowsOf('ammo', 'ATT C')).toHaveLength(0)
    expect(recsAt('ammo', '2026-02-10').filter(r => r.kind === 'request')).toHaveLength(1)
    expect(globalRedo().ok).toBe(true)
    expect(rowsOf('ammo', 'ATT C')).toHaveLength(1)
    expect(recsAt('ammo', '2026-02-10').some(r => r.kind === 'request')).toBe(false)
  })

  it('the bid\'s own person filing over it gets a message and no notice', () => {
    bid('ammo', '2026-02-10')
    setSession({ user: 'us', role: 'main' }); setMe('ammo')
    expect(file('ammo', 'OL', 'Feb 10')).toBe(true)
    expect(recsAt('ammo', '2026-02-10')).toEqual([])
    expect(said.some(m => m.includes('your LL bid on 10 Feb'))).toBe(true)
  })

  it('a morning filing removes only the morning of a full-day bid; the afternoon keeps its state', () => {
    bid('ammo', '2026-02-10')
    closeBidding()
    const id = (recsAt('ammo', '2026-02-10')[0] as any).id
    expect(file('ammo', 'OL', 'Feb 10', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    const req = recsAt('ammo', '2026-02-10').find(r => r.kind === 'request') as any
    expect(req).toMatchObject({ id, code: 'LL*', state: 'pending' })
    /* his D1525: the sentence names the half that went after its code — "LL (AM) bid", never "bid on 10 Feb (morning)" */
    expect(said.some(m => m.includes('LL (AM) bid on 10 Feb')), said.join(' | ')).toBe(true)
    expect(said.some(m => m.includes('(morning)'))).toBe(false)
  })

  it('a course, overseas duty or ATT B leaves the bid alone', () => {
    bid('ammo', '2026-02-10')
    expect(file('ammo', 'CSE', 'Feb 10')).toBe(true)
    expect(file('ammo', 'ATT B', 'Feb 10')).toBe(true)
    expect(recsAt('ammo', '2026-02-10').filter(r => r.kind === 'request')).toHaveLength(1)
  })

  const day = '2026-02-10'
  const am = { allday: false, half: 'am', s: 0, e: 720 }
  const refuse = (p = 'ammo', code = 'LL', date = day) => {
    bid(p, date, code)
    setBidState(p, date, 'refused')
    const old = recsAt(p, date).find(r => r.kind === 'request' && r.code === code)!
    expect(old).toMatchObject({ state: 'refused' })
    return old
  }

  it('D4069 Inputs AM leave removes a whole refused day without a notice or cut message', () => {
    const old = refuse()
    closeBidding()
    expect(file('ammo', 'LL', 'Feb 11')).toBe(true)
    expect(recsAt('ammo', day)).toEqual([old])
    const cuts = hearGateCuts(() => { expect(file('ammo', 'OL', 'Feb 10', am)).toBe(true) })
    expect(recsAt('ammo', day)).toEqual([])
    expect(cuts).toEqual([])
    expect(said.join(' ')).not.toMatch(/replaces/)
    expect(globalUndo().ok).toBe(true)
    expect(recsAt('ammo', day)).toEqual([old])
    expect(globalRedo().ok).toBe(true)
    expect(recsAt('ammo', day)).toEqual([])
  })

  it('D1544 guard — medical keeps the refusal and gives the window its disabled Approve reason', () => {
    const old = refuse()
    expect(file('ammo', 'OML', 'Feb 10')).toBe(true)
    expect(recsAt('ammo', day)).toEqual([old])
    expect(bidHeldWhy('ammo', day, old.id)).toBe('OML holds 10 Feb, so the bid can’t be approved')
  })

  for (const [code, type] of [['CSE', 'CSE'], ['OD', 'OD'], ['OTH', 'Other'], ['ATCH', 'Attach']] as const) {
    it.each(['war', 'Inputs'])(`D4069 rule 10 — ${type} from %s leaves the refusal intact`, route => {
      const old = refuse()
      if (route === 'war') expect(fileStraight([{ personId: 'ammo', date: day }], code).done).toBe(1)
      else expect(file('ammo', type, 'Feb 10', { acc: 'u' })).toBe(true)
      expect(rowsOf('ammo', type).some(r => r.date === 'Feb 10')).toBe(true)
      expect(recsAt('ammo', day)).toEqual([old])
    })
  }

  it('D4069 guard — Inputs AM keeps the pending AM notice and leaves the refused PM alone', () => {
    setMe('stiff')
    const pm = refuse('ammo', 'LL*')
    bid('ammo', day, '*LL')
    expect(file('ammo', 'OL', 'Feb 10', am)).toBe(true)
    expect(recsAt('ammo', day)).toEqual([pm, expect.objectContaining({ kind: 'notice', code: '*LL', was: 'pending', byType: 'OL' })])
    expect(said.join(' ')).toBe("This replaces Cinder's LL bid on 10 Feb on the Leave War")
  })

  it('D4069 closed day — a member’s whole OL is saved over pending AM and refused PM', () => {
    refuse('bane', 'LL*')
    bid('bane', day, '*LL')
    closeBidding()
    setSession({ user: 'us', role: 'main' })
    setMe('bane')
    setRole('member')
    setViewer('bane')
    expect(file('bane', 'OL', 'Feb 10')).toBe(true)
    expect(rowsOf('bane', 'OL').some(r => r.date === 'Feb 10')).toBe(true)
    expect(recsAt('bane', day)).toEqual([])
  })

  it('D4069 Inputs change — a re-save and a new id covering the same hours take nothing, crossing noon takes only PM', () => {
    expect(file('ammo', 'OL', 'Feb 10', { allday: false, s: 540, e: 720 })).toBe(true)
    // Put the two refusals beside an existing leave to distinguish old from newly covered hours.
    const morning = { id: 'old-am', kind: 'request', code: '*LL', state: 'refused' } as const
    const afternoon = { ...morning, id: 'old-pm', code: 'LL*' }
    lwEditLists([{ personId: 'ammo', date: day, drop: [], add: [morning, afternoon] }])
    const both = recsAt('ammo', day)
    expect(both).toMatchObject([morning, afternoon])
    const row = () => rowsOf('ammo', 'OL').find(r => r.date === 'Feb 10')!
    expect(writeInputs(() => { row().remarks = 'Re-saved' })).toBe(true)
    expect(recsAt('ammo', day)).toEqual(both)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(row()), 1, { ...row(), iid: 'new-id' }) })).toBe(true)
    expect(recsAt('ammo', day)).toEqual(both)
    expect(writeInputs(() => { row().e = 735 })).toBe(true)
    expect(recsAt('ammo', day)).toEqual([both[0]])
  })

  it('D4069 group leave — judge each person and half separately, including a person added later', () => {
    refuse('ammo', '*LL')
    const pm = refuse('bane', 'LL*')
    const next = refuse('rocky')
    expect(file('ammo', 'OL', 'Feb 10', { ...am, people: [{ p: 'ammo' }, { p: 'bane' }] })).toBe(true)
    expect(recsAt('ammo', day)).toEqual([])
    expect(recsAt('bane', day)).toEqual([pm])
    expect(recsAt('rocky', day)).toEqual([next])
    expect(writeInputs(() => { INPUTS[0].people.push({ p: 'rocky' }) })).toBe(true)
    expect(recsAt('rocky', day)).toEqual([])
    expect(recsAt('bane', day)).toEqual([pm])
  })

  it('D4069 overnight — take the PM and the real tail on the next date, leaving its PM', () => {
    refuse('ammo', 'LL*')
    refuse('ammo', '*LL', '2026-02-11')
    const pm = refuse('ammo', 'LL*', '2026-02-11')
    expect(file('ammo', 'OL', 'Feb 10', { allday: false, s: 1320, e: 120 })).toBe(true)
    expect(recsAt('ammo', day)).toEqual([])
    expect(recsAt('ammo', '2026-02-11')).toEqual([pm])
  })

  it('D4069 guard — leave spanning a change of squadron leaves the other squadron’s day alone', () => {
    const old = refuse()
    setWarHomeProbe(() => 'u149')
    try {
      expect(file('ammo', 'OL', 'Feb 10')).toBe(true)
      expect(recsAt('ammo', day)).toEqual([old])
    } finally { setWarHomeProbe(null) }
  })

  it('D4069 — dropping another war’s approval refreshes the absence when the refusal goes, before notification', () => {
    const old = refuse()
    expect(file('ammo', 'OL', 'Feb 10', { lw: 'y2026', lwU: 'u149' })).toBe(true)
    expect(recsAt('ammo', day)).toEqual([old])
    expect(absencesAt('ammo', day)[0]?.lwU).toBe('u149')
    const gate = inputGate()!
    const apply = gate.apply
    let atApply: ReturnType<typeof absencesAt> = []
    const spy = vi.spyOn(gate, 'apply').mockImplementation(before => {
      apply(before)
      atApply = absencesAt('ammo', day)
    })
    try {
      expect(writeInputs(() => { delete INPUTS[0].lw; delete INPUTS[0].lwU })).toBe(true)
      expect(spy).toHaveBeenCalledOnce()
      expect(recsAt('ammo', day)).toEqual([])
      expect(atApply).toMatchObject([{ code: 'OL' }])
      expect(atApply[0]?.lwU).toBeUndefined()
    } finally { spy.mockRestore() }
  })

  it('D4069 Seat B agrees with the member commit check when AM leave widens over a closed-day refusal', () => {
    const old = refuse('bane', 'LL*')
    closeBidding()
    setSession({ user: 'us', role: 'main' })
    setMe('bane')
    setRole('member')
    setViewer('bane')
    expect(file('bane', 'OL', 'Feb 10', am)).toBe(true)
    expect(recsAt('bane', day)).toEqual([old])
    const commits: CommitEnvelope[] = []
    const off = onCommit(e => { commits.push(e) })
    try {
      expect(writeInputs(() => {
        const row = rowsOf('bane', 'OL').find(r => r.date === 'Feb 10')!
        row.allday = true
        delete row.half
        delete row.s
        delete row.e
      })).toBe(true)
    } finally { off() }
    expect(recsAt('bane', day)).toEqual([])
    const saved = commits.find(e => e.changes.some(c => c.collection === 'lw.cell'))!
    expect(saved.actor).toMatchObject({ role: 'member', personId: 'bane' })
    const input = saved.changes.find(c => c.collection === 'inputs')!
    expect(input.before).toMatchObject({ half: 'am', s: 0, e: 720 })
    expect(input.after).toMatchObject({ allday: true })
    const cell = saved.changes.find(c => c.collection === 'lw.cell')!
    expect(cell.before).toEqual([old])
    expect(cell.after ?? []).toEqual(recsAt('bane', day))
    expect(ownershipViolation(saved)).toBeNull()
    expect(ownershipViolation({ ...saved, changes: [cell] })).toMatch(/a war day not open for bidding/)
  })

  // Observe the write inside the approval door, before it takes its own request away.
  // Compare the gate's answer on the very same Inputs images to the records actually left.
  it.each(['closed', 'open', 'medical', 'other squadron', 'other lwU', 'direct approval'])(
    'D4069 Seat B and the closed-day helper agree by record id — %s', scenario => {
      const old = refuse('bane')
      if (scenario === 'closed') closeBidding()
      if (scenario === 'other squadron') setWarHomeProbe(() => 'u149')
      const gate = inputGate()!
      const apply = gate.apply
      const seen: string[][] = []
      const prior = new Set(INPUTS.map(r => r.iid))
      const spy = vi.spyOn(gate, 'apply').mockImplementation(before => {
        apply(before)
        const added = INPUTS.filter(r => !prior.has(r.iid))
        expect(added).toHaveLength(1)
        const base = closedDayBase(added.map(after => ({ id: String(after.iid), after, op: 'put', collection: 'inputs' })))
        const id = `${getState().period.id}:bane:${day}`
        const expected = scenario === 'closed' || scenario === 'open' ? [] : [old]
        expect(base({ collection: 'lw.cell', id, op: 'delete', before: [old] })).toEqual(expected)
        seen.push(recsAt('bane', day).map(r => r.id))
        expect(seen[0]).toEqual(expected.map(r => r.id))
      })
      try {
        if (scenario === 'direct approval') setBidState('bane', day, 'approved')
        else expect(file('bane', scenario === 'medical' ? 'OML' : 'OL', 'Feb 10',
          scenario === 'other lwU' ? { lw: getState().period.id, lwU: 'u149' } : {})).toBe(true)
        expect(seen).toHaveLength(1)
        if (scenario === 'direct approval') expect(recsAt('bane', day)).toEqual([])
      } finally { spy.mockRestore(); setWarHomeProbe(null) }
    })
})

describe('undo and redo obey the same rules (B7)', () => {
  it('a redo that would put two leaves on the same time is refused, naming the blocker', () => {
    expect(file('ammo', 'LL', 'Feb 10')).toBe(true)
    expect(globalUndo().ok).toBe(true)
    // the redo tail survives a change on another person's day? No — any new
    // edit drops it, so put the blocker in WITHOUT a timeline entry
    INPUTS.unshift({ iid: 'blocker', person: 'ammo', type: 'OL', date: 'Feb 10', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    const r = globalRedo()
    expect(r.ok).toBe(false)
    expect(said.some(m => m.includes('already has OL on 10 Feb'))).toBe(true)
    expect(rowsOf('ammo', 'LL')).toHaveLength(0)
  })
  /* (the save gate is asked before anything moves, so this rule is met there: undo/timeline.ts gateSays holds its note and says it for the step he pressed) */
  it('…and it says so once, not once as it is asked and again as it is pressed', () => {
    expect(file('ammo', 'LL', 'Feb 10')).toBe(true); expect(globalUndo().ok).toBe(true)
    INPUTS.unshift({ iid: 'blocker', person: 'ammo', type: 'OL', date: 'Feb 10', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    said = []
    expect(globalRedo().ok).toBe(false)
    expect(said.filter(m => m.includes('already has OL on 10 Feb'))).toHaveLength(1)
    expect(HOOKS.toast('after', 'warn'), 'the door for notes is given back').toBeUndefined(); expect(said.at(-1)).toBe('after')
  })
})

/* A CUT LEAVE SAYS ITS OWN LAST DAY (the absence-record re-test, AB3, 26 Sep 26 — Fable F3, reproduced on screen). The
   medical trim and the war's approve-extend rewrite a remark's "till <date>" (withRemarksTail); the one body every
   OTHER cut uses — a medical cutting leave, the war's un-approve, delete and move (sliceInput) — copied the remark
   verbatim, so the first piece of "LL 20–24 Jul, Bali till 24 Jul" cut on the 22nd still said "till 24 Jul" on the
   Inputs page, the week and the board. And D189 counts that token: a published day the piece covers must read the
   words that match it. */
describe('a cut leave says its own last day (AB3)', () => {
  it('a medical in the middle leaves each piece "till" its OWN last day, the typist’s words kept', () => {
    expect(file('ammo', 'LL', 'Feb 9', { endDate: 'Feb 13', remarks: 'Bali till 13 Feb' })).toBe(true)
    expect(file('ammo', 'ATT C', 'Feb 11')).toBe(true)
    /* since D948 (16 Oct 26) each piece keeps the typed words alone and PRINTS its own last day from its dates */
    const pieces = rowsOf('ammo', 'LL').map((r: any) => `${r.date}${r.endDate ? '-' + r.endDate : ''}: ${r.remarks} | ${remarksShown(r)}`).sort()
    expect(pieces).toEqual(['Feb 12-Feb 13: Bali | Bali till 13 Feb', 'Feb 9-Feb 10: Bali | Bali till 10 Feb'])
  })
  it('a remark with no date in it is left exactly as typed', () => {
    expect(file('ammo', 'LL', 'Feb 9', { endDate: 'Feb 13', remarks: 'Bali' })).toBe(true)
    expect(file('ammo', 'ATT C', 'Feb 11')).toBe(true)
    expect(rowsOf('ammo', 'LL').map((r: any) => r.remarks)).toEqual(['Bali', 'Bali'])
  })
  it('the war’s own cut body rewrites it too — un-approve, delete and move all go through it', () => {
    const row = { iid: 'x1', person: 'ammo', type: 'LL', date: 'Feb 9', endDate: 'Feb 13', yr: 2026, allday: true, remarks: 'till 13 Feb Bali' }
    /* a remark saved with its date in it (before D948) loses the date, its words kept — and each piece prints its own */
    const a = sliceInput(row, '2026-02-09', '2026-02-10', true), b = sliceInput(row, '2026-02-12', '2026-02-12', false)
    expect([a.remarks, remarksShown(a)]).toEqual(['Bali', 'Bali till 10 Feb'])
    expect([b.remarks, remarksShown(b)]).toEqual(['Bali', 'Bali till 12 Feb'])
    const c = sliceInput({ ...row, remarks: 'on 9 Feb' }, '2026-02-16', '2026-02-16', false)
    expect([c.remarks, remarksShown(c)], 'an "on" is kept as typed, never read as the date (the code read)').toEqual(['on 9 Feb', 'on 9 Feb till 16 Feb'])
  })
})

/* A REMARK CARRIED BACK ONTO A REQUEST IS KEPT AT THE LENGTH A RELOAD KEEPS ([STORE-READER-SWEEP], [DB-READINESS] group
   A, phase 7). Approving a bid writes its remark onto the leave WITH its date ("… on 18 Feb"), which can carry a
   200-letter remark past 200; taking the approval back stored that whole text on the request, and the store's reader
   cuts a carried remark at MAX_CARRIED_REMARK — so the record in memory and the record after a reload differed, and the
   date came back cut mid-word. The writer now keeps the reader's length. (Since M3 7.1 the remark is the request's own `remarks`, no longer in `carried`.) */
describe('a carried remark is stored at the length a reload keeps', () => {
  it('approve → take back → approve → take back: the request never holds more than the reader keeps', () => {
    setRole('admin')
    const cell = [{ personId: 'ammo', date: '2026-02-18' }]
    setCells(cell, 'LL')
    closeBidding()
    setBidStates(cell, 'approved')                             // the war approves: a leave on the Inputs page
    /* its remark typed to the box's limit on the Inputs page (the box holds 200 letters) */
    expect(writeInputs(() => { (rowsOf('ammo', 'LL')[0] as any).remarks = 'B'.repeat(200) })).toBe(true)
    setBidStates(cell, 'pending')                              // taken back: a request carrying that remark
    const req = () => recsAt('ammo', '2026-02-18').find((r: any) => r.kind === 'request') as any
    expect(req()?.remarks, 'carried whole — 200 letters').toBe('B'.repeat(200))
    setBidStates(cell, 'approved')                             // back to a leave: its date is printed, never written in (D948)
    const leave = rowsOf('ammo', 'LL')[0] as any
    expect(String(leave.remarks), 'the typed words alone').toBe('B'.repeat(200))
    expect(remarksShown(leave).endsWith('till 18 Feb'), 'its date printed from its dates').toBe(true)
    setBidStates(cell, 'pending')
    expect(String(req()?.remarks).length, 'what is stored is what a reload reads').toBeLessThanOrEqual(MAX_CARRIED_REMARK)
  })
})

/* A BID IS NOT PUT BACK OVER A MEDICAL BY UNDO OR REDO (the absence-record re-test, W3-F8, 26 Sep 26 — found by the war
   walker, reproduced by the host). Bid on a day, Undo it, file a medical there, Redo: the bid came back and stood on
   the sick day (amber), where filing the same medical while the bid existed replaces it with a notice. The medical is a
   change to the Inputs and the bid a change to the war, so the timeline's own "touches the same thing" test never met
   them; B7 says the rules hold at every door, undo and redo included. The restore now asks the war first. */
describe('undo and redo do not put a bid back over a medical (B7, W3-F8)', () => {
  it.each(WHOM)('Redo of a bid, after a medical was filed on its day %s, is refused by name (by himself: ended, D4590) — the bid stays gone', who => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-10' }], 'LL')
    expect(recsAt('ammo', '2026-02-10').some((r: any) => r.kind === 'request')).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(recsAt('ammo', '2026-02-10').some((r: any) => r.kind === 'request')).toBe(false)
    expect(act(who, () => file('ammo', 'ATT C', 'Feb 10'))).toBe(true)
    if (redoOver(who)) return expect(recsAt('ammo', '2026-02-10').some((x: any) => x.kind === 'request')).toBe(false)
    const r = globalRedo()
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/ATT C now holds 10 Feb/)
    expect(recsAt('ammo', '2026-02-10').some((x: any) => x.kind === 'request')).toBe(false)
  })
  it('Undo of a bid’s deletion, after a medical was filed on its day, is refused the same way', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-11' }], 'LL')
    setCells([{ personId: 'ammo', date: '2026-02-11' }], '')
    expect(recsAt('ammo', '2026-02-11').some((r: any) => r.kind === 'request')).toBe(false)
    INPUTS.unshift({ iid: 'medx', person: 'ammo', type: 'ATT C', date: 'Feb 11', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    syncAbsences()
    const r = globalUndo()
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/ATT C now holds 11 Feb/)
  })
  /* and the Undo of a REFUSAL (Fable's final code read, F2): the refused bid would come back undecided on the sick day.
     Reached when the medical is NOT the latest step on the admin's own list — filed by someone else once Undo reverses
     only your own changes (D148, decided) — so it goes in here without a timeline entry, as the test above does. */
  it('Undo of a bid’s refusal, after a medical was filed on its day, is refused by name — the bid stays refused', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-13' }], 'LL')
    closeBidding()
    setBidStates([{ personId: 'ammo', date: '2026-02-13' }], 'refused')
    const st = () => (recsAt('ammo', '2026-02-13').find((x: any) => x.kind === 'request') as any)?.state
    expect(st()).toBe('refused')
    INPUTS.unshift({ iid: 'medr', person: 'ammo', type: 'ATT C', date: 'Feb 13', yr: 2026, allday: true, remarks: '', mod: '2026-02-01' })
    syncAbsences()
    const r = globalUndo()
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/ATT C now holds 13 Feb/)
    expect(st()).toBe('refused')
  })
  /* THE SAME BID, A DIFFERENT STATE (Astra's final code read, finding 1, 26 Sep 26): a refused bid is history and a
     medical filed beside it leaves it be — but a Redo that turns it back into an acknowledged bid made it live again on
     the sick day. The first fix only asked about a bid that was not there at all. */
  it.each(WHOM)('Redo that turns a refused bid back into a live one, after a medical was filed on its day %s, is refused by name (by himself: ended, D4590)', who => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-12' }], 'LL')
    closeBidding()
    setBidState('ammo', '2026-02-12', 'refused')
    /* Ack is gone (D1158): re-expressed with the decisions that remain */ 
    setBidState('ammo', '2026-02-12', 'pending')
    const st = () => (recsAt('ammo', '2026-02-12').find((x: any) => x.kind === 'request') as any)?.state
    expect(st()).toBe('pending')
    expect(globalUndo().ok).toBe(true)
    expect(st()).toBe('refused')
    expect(act(who, () => file('ammo', 'ATT C', 'Feb 12'))).toBe(true)
    expect(st()).toBe('refused')
    if (redoOver(who)) return expect(st()).toBe('refused')
    const r = globalRedo()
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/ATT C now holds 12 Feb/)
    expect(st()).toBe('refused')
  })
})

/* THE BULK GESTURES OVER A DAY WHOSE TOP RECORD IS FILED LEAVE (the absence-record re-test, 26 Sep 26 — the war walker
   W3). Delete asked only the day's TOP record: a morning filed on the Inputs page sits above the afternoon bid (the
   ladder), so the bid was "skipped — locked, owned by Raptor" and left where it was (W3-F3; old plan D3: delete removes
   the editable requests). And Approve counted an already-approved leave as "decided" — "3 decided" for two changes
   (AB7, Fable F7). */
describe('bulk Delete and Approve over mixed days (W3-F3, AB7)', () => {
  it('Delete takes the bid beneath Inputs-filed leave, and leaves the filed leave alone', () => {
    setRole('admin')
    expect(file('ammo', 'LL', 'Feb 10', { allday: false, half: 'am', s: 0, e: 720 })).toBe(true)
    setCells([{ personId: 'ammo', date: '2026-02-10' }], 'LL*')
    expect(recsAt('ammo', '2026-02-10').some((r: any) => r.kind === 'request')).toBe(true)
    const r = clearCells([{ personId: 'ammo', date: '2026-02-10' }])
    expect(r).toEqual({ written: 1, skipped: 0 })
    expect(recsAt('ammo', '2026-02-10').some((x: any) => x.kind === 'request')).toBe(false)
    expect(rowsOf('ammo', 'LL')).toHaveLength(1)
  })
  /* THE SAME GESTURE UNDER A WAR-APPROVED LEAVE (Fable's final code read, F3, 26 Sep 26): the bid beneath a leave the
     war approved stayed behind a Delete, where under Inputs-filed leave it went — same gesture, two answers. */
  it('Delete over a WAR-approved morning takes the afternoon bid beside it too', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-18' }], '*LL')
    closeBidding()
    setBidStates([{ personId: 'ammo', date: '2026-02-18' }], 'approved')
    expect(rowsOf('ammo', 'LL').some((r: any) => r.lw)).toBe(true)
    setCells([{ personId: 'ammo', date: '2026-02-18' }], 'LL*')
    expect(recsAt('ammo', '2026-02-18').some((r: any) => r.kind === 'request')).toBe(true)
    clearCells([{ personId: 'ammo', date: '2026-02-18' }])
    expect(recsAt('ammo', '2026-02-18').some((r: any) => r.kind === 'request')).toBe(false)
    expect(rowsOf('ammo', 'LL').some((r: any) => r.lw)).toBe(false)
  })
  /* EVERYTHING IN THE BLOCK, AWARDS INCLUDED (owner, D260, 27 Sep 26): an award is its own record beside the day's
     leave (N13 — it flags no leave day), so a day can hold both. Delete asked the TOP record, and under a leave the award
     stayed while the leave went — under Inputs-filed leave too. His "B": the Delete takes every award in the block. */
  it('Delete takes an OIL award beneath a WAR-approved leave, and beneath leave filed on the Inputs page', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-18' }], 'LL')
    closeBidding()
    setBidStates([{ personId: 'ammo', date: '2026-02-18' }], 'approved')
    expect(setDayAward('ammo', '2026-02-18', 2)).toBeNull()
    expect(file('ammo', 'LL', 'Feb 19')).toBe(true)
    expect(setDayAward('ammo', '2026-02-19', 0.5)).toBeNull()
    const awardAt = (d: string) => recsAt('ammo', d).some((r: any) => r.kind === 'credit' && r.oil === 'manual')
    expect(awardsIn([{ personId: 'ammo', date: '2026-02-18' }, { personId: 'ammo', date: '2026-02-19' }])).toHaveLength(2)
    clearCells([{ personId: 'ammo', date: '2026-02-18' }, { personId: 'ammo', date: '2026-02-19' }])
    expect(awardAt('2026-02-18')).toBe(false)
    expect(awardAt('2026-02-19')).toBe(false)
    expect(rowsOf('ammo', 'LL').some((r: any) => r.lw)).toBe(false)     // the war's own leave went
    expect(rowsOf('ammo', 'LL').some((r: any) => r.date === 'Feb 19')).toBe(true)   // the Inputs page's stayed
  })
  /* …AND WITH BIDDING CLOSED, NOTHING IS FROZEN (D1177, 21 Oct 26 — the published stage went, and with it "approved
     leave on a published war is finished paperwork"; D418 narrowed: the admin puts back, moves or deletes approved leave
     at any time). Fable's D260 scenario S18 pinned the published war's leave STAYING and being counted; what replaced it:
     on a day closed for bidding the admin's Delete takes the award AND the approved leave, and counts nothing skipped. */
  it('with bidding closed Delete takes the award AND the approved leave — nothing is frozen (D1177)', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-18' }], 'LL')
    setBidStates([{ personId: 'ammo', date: '2026-02-18' }], 'approved')
    expect(setDayAward('ammo', '2026-02-18', 1)).toBeNull()
    closeBidding()
    const r = clearCells([{ personId: 'ammo', date: '2026-02-18' }])
    expect(recsAt('ammo', '2026-02-18').some((x: any) => x.kind === 'credit' && x.oil === 'manual')).toBe(false)
    expect(rowsOf('ammo', 'LL').some((x: any) => x.lw)).toBe(false)      // the approved leave goes too
    expect(r).toEqual({ written: 1, skipped: 0 })
  })
  it('Approve does not count a leave that was already approved as a decision', () => {
    setRole('admin')
    setCells([{ personId: 'ammo', date: '2026-02-16' }, { personId: 'ammo', date: '2026-02-17' }], 'LL')
    closeBidding()
    setBidStates([{ personId: 'ammo', date: '2026-02-16' }], 'approved')
    const r = setBidStates([{ personId: 'ammo', date: '2026-02-16' }, { personId: 'ammo', date: '2026-02-17' }], 'approved')
    expect(r.decided).toBe(1)
    expect(r.already).toBe(1)
  })
})

/* THE BID SHEET NAMES WHAT HOLDS THE TIME (the absence-record re-test's break tests, 26 Sep 26 — bug-check order §8.4):
   switching off every clash refusal the bid sheet gives past its open-day / row / medical-code checks turned only ONE test
   red, the timed-medical one. The two sentences a bidder meets most — a leave filed on the Inputs page already there,
   and a whole-day medical — are pinned here, through the store's own question (`cellProblem`, what the sheet asks
   before it writes). */
describe('the bid sheet refuses by name (the break test for its refusals)', () => {
  it('a bid onto leave filed on the Inputs page, and onto a whole-day medical, is refused and names what holds it', () => {
    setRole('admin')
    expect(file('ammo', 'LL', 'Feb 10')).toBe(true)
    expect(cellProblem('ammo', '2026-02-10', 'OL')).toBe('That time is already taken by LL — clear it first.')
    expect(file('ammo', 'ATT C', 'Feb 12')).toBe(true)
    expect(cellProblem('ammo', '2026-02-12', 'LL')).toBe("That day is already ATT C — leave can't go over a medical.")
    expect(cellProblem('ammo', '2026-02-11', 'LL')).toBeNull()
  })
})
