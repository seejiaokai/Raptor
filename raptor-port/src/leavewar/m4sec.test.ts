/* THE OVERHAUL'S M4 — THE SECURITY READ'S FOUR HOLES (D1411; docs/handpass/parts/lw-m4/security-read.md), each pinned by the
   reader's own failure case, red before its fix:
   1. a change that only CALLS itself a restore is judged as any other — only the Undo or Redo the timeline is applying,
      record for record, writes back a stamp someone else placed (a war request's, an Input's `lwBy` / `lwAt`);
   2. a member's request carries exactly the stamp of the record it came from: the same record (a move, a half cut) keeps
      its own; a re-typed kind keeps the first of those it replaces; a new one is placed by him, now — never stampless,
      never borrowed from another record, never dated ahead;
   3. "approved by the war" on an Input (`lw`, `lwMoved`) is never a member's to set: his change keeps it or drops it, and a
      new record carries it only as a piece cut from a record of his this same command changed;
   4. a member's notice never carries a Leave War line, and the war's own follow-up notice command is an admin's alone. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, inputUnitOf } from '../engine/inputs'
/* (a line's squadron stamp, as the pass writes it — batch 1's second half, §7 item 1) */
const stampOf = (r: any): { u?: string } => { const u = inputUnitOf(r); return u ? { u } : {} }
import { ELOG } from '../engine/editlog'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, writeInputs } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline, verifiedReplay } from '../undo/timeline'
import { NOTICES } from '../state/notices'
import { noticeSeenLoad } from '../state/noticeseen'
import { cmdAuthorize, ownershipViolation, setInputReplayCheck, setStoredRowProbe } from '../state/perms'
import { Whiteboard } from '../storage/whiteboard'
import { canBidOn, clearCells, getState, initStore as lwInitStore, lwEditLists, lwHistInit, recordsAt, setBidState, setCell, setPeople, setWarHomeProbe, worldUnit } from './state/store'
import { memberToday, setMemberTodayForTests, type RequestRec } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { leaveReplacements, wireLeaveWarSync } from './sync'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast

const T = (h: number, day = 15): number => { const d = new Date(2026, 6, day, h, 0, 0); vi.setSystemTime(d); return d.getTime() }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')        // the admin — person `stiff`
const ranger = () => signInAs('us', 'us')      // a member — person `bane`
const reqs = (p: string, d: string) => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const D = '2026-02-10', D2 = '2026-02-11'
const BANE = { role: 'member', personId: 'bane' }

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); PEOPLE0 = JSON.stringify(PEOPLE) })
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  T(8)
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v }, keys: () => Object.keys(mem) }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  NOTICES.length = 0
  ELOG.rows.length = 0
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  noticeSeenLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  HOOKS.toast = () => {}
  saber()
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); resetSession(null) })

const cellId = (d: string, p = 'bane') => `${getState().period.id}:${p}:${d}`
const cell = (before: any[], after: any[], d = D) => ({ collection: 'lw.cell', id: cellId(d), op: 'put', before, after })
const req = (extra: any = {}) => ({ id: 'q1', kind: 'request', code: 'LL', state: 'pending', ...extra })
const env = (changes: any[], type = 'lw.edit', origin = 'user'): any => ({ type, origin, actor: BANE, changes })
const inp = (extra: any = {}) => ({ iid: 'x1', person: 'bane', type: 'LL', date: 'Feb 10', yr: 2026, allday: true, remarks: '', mod: '2026-02-01', by: 'bane', at: Date.now(), ...extra })

describe('1b — D4069, a member replacing a refused bid on a closed day', () => {
  let today: string
  beforeEach(() => { today = memberToday(); setMemberTodayForTests('2026-02-15') })
  afterEach(() => { setMemberTodayForTests(today) })

  const refused = req({ state: 'refused', decidedBy: 'stiff', decidedAt: 5 })
  let removal: ReturnType<typeof cell>
  beforeEach(() => { removal = cell([refused], []) })
  const filing = (after = inp(), before: unknown = null) => ({ collection: 'inputs', id: after.iid, op: 'put', before, after })
  const check = (...changes: unknown[]) => ownershipViolation(env(changes, 'inputs.write'))

  const am = req({ id: 'am', code: '*LL', placedBy: 'bane', placedAt: 1 })
  const refusedPM = { ...refused, code: 'LL*' }
  const wholeOL = () => filing(inp({ type: 'OL' }))
  const closed = /a war day not open for bidding/

  const pmHours = { allday: false, half: 'pm', s: 721, e: 1439 }
  it('D4069 — a closed-day leave over his medical cannot take the refusal, at Inputs or at commit', () => {
    expect(setCell('bane', D, 'LL*')).toBe(true)
    setBidState('bane', D, 'refused')
    ranger()
    expect(canBidOn('bane', D)).toBe(false)
    const before = recordsAt('bane', D)
    expect(before).toMatchObject([{ state: 'refused', code: 'LL*' }])
    expect(writeInputs(() => { INPUTS.push(inp({ iid: 'med', type: 'OML', ...pmHours })) })).toBe(true)
    const leave = inp(pmHours)
    expect(writeInputs(() => { INPUTS.push(leave) })).toBe(false)
    expect(recordsAt('bane', D)).toEqual(before)
    expect(check(filing(leave), cell([...before], []))).toEqual(expect.stringMatching(closed))
  })

  it('D4069 — the final hours of a medical changed in this command protect only its new half', () => {
    const med = inp({ iid: 'med', type: 'OML', ...pmHours })
    const before = { ...med, half: 'am', s: 0, e: 720 }
    const moved = filing(med, before)
    expect(check(moved, wholeOL(), cell([{ ...refused, code: '*LL' }], []))).toBeNull()
    expect(check(moved, wholeOL(), cell([refusedPM], []))).toEqual(expect.stringMatching(closed))
  })

  it('D4069 — a second copy of untouched PM leave adds no hours and cannot empty the closed day', () => {
    ranger()
    expect(writeInputs(() => { INPUTS.push(inp({ iid: 'existing', ...pmHours })) })).toBe(true)
    const copy = inp(pmHours)
    expect(writeInputs(() => { INPUTS.push(copy) })).toBe(false)
    expect(check(filing(copy), cell([refusedPM], []))).toEqual(expect.stringMatching(closed))
  })

  it('D4069 — hours approved by another squadron already cover the afternoon for both checks', () => {
    const existing = inp({ iid: 'existing', lw: getState().period.id, lwU: 'u149', ...pmHours })
    expect(writeInputs(() => { INPUTS.push(existing) })).toBe(true)
    ranger()
    const copy = { ...filing(inp(pmHours)), collection: 'inputs' as const, op: 'put' as const }
    const drop = cell([refusedPM], [])
    expect.soft(leaveReplacements([copy]).removed(drop.id, [refusedPM])).toEqual([])
    expect(check(copy, drop)).toEqual(expect.stringMatching(closed))
  })

  it('D1166 — closed-day AM leave takes only the AM refusal beside his PM medical', () => {
    for (const code of ['*LL', 'LL*']) {
      expect(setCell('bane', D, code)).toBe(true)
      setBidState('bane', D, 'refused')
    }
    const before = reqs('bane', D)
    expect(before.map(r => r.state)).toEqual(['refused', 'refused'])
    ranger()
    expect(canBidOn('bane', D)).toBe(false)
    expect(writeInputs(() => { INPUTS.push(inp({ iid: 'med', type: 'OML', ...pmHours })) })).toBe(true)
    expect(recordsAt('bane', D)).toEqual(before)
    expect(file('am', [])).toBe(true)
    expect(recordsAt('bane', D)).toEqual(before.filter(r => r.code === 'LL*'))
    expect(INPUTS).toContainEqual(expect.objectContaining({ iid: 'med', type: 'OML', ...pmHours }))
  })

  it('D1166 — his closed Dec 31–Jan 1 filing reaches the next period, a bare removal cannot', () => {
    const jan = '2027-01-01'
    setMemberTodayForTests('2027-01-02')
    expect(setCell('bane', jan, 'LL')).toBe(true)
    setBidState('bane', jan, 'refused')
    const old = recordsAt('bane', jan)
    expect(old).toMatchObject([{ state: 'refused' }])
    ranger()
    expect(canBidOn('bane', jan)).toBe(false)
    expect(canBidOn('bane', '2026-12-31')).toBe(false)
    const id = getState().wars.find(w => w.period.start === jan)!.period.id
    const drop = { ...cell([...old], []), id: `${id}:bane:${jan}` }
    expect(check(drop)).toMatch(closed)
    const leave = inp({ date: 'Dec 31', endDate: 'Jan 1 2027' })
    expect(check(filing(leave), drop)).toBeNull()
    expect(writeInputs(() => { INPUTS.push(leave) })).toBe(true)
    expect(recordsAt('bane', jan)).toEqual([])
    expect(globalUndo().ok).toBe(true)
    expect(recordsAt('bane', jan)).toEqual(old)
    expect(globalRedo().ok).toBe(true)
    expect(recordsAt('bane', jan)).toEqual([])
  })

  it('A3 — whole-day OL may take the pending AM and keep the refused PM unchanged', () => {
    expect(check(wholeOL(), cell([am, refusedPM], [{ ...refusedPM }]))).toBeNull()
  })

  it('whole-day OL cannot change the kind of the kept refused PM', () => {
    expect(check(wholeOL(), cell([am, refusedPM], [{ ...refusedPM, code: 'OL*' }]))).toMatch(closed)
  })

  it('A2 — whole-day OL cannot add a live bid beside the kept refused PM', () => {
    const bid = { ...am, id: 'new' }
    expect(check(wholeOL(), cell([am, refusedPM], [refusedPM, bid]))).toMatch(closed)
  })

  it('removing a refused bid with leave cannot also add a live bid on a closed day', () => {
    const bid = req({ id: 'new', placedBy: 'bane', placedAt: Date.now() })
    expect(check(wholeOL(), cell([refused], [bid]))).toMatch(closed)
  })

  it('checks the saved whole day again when a shortened before image claims to add PM', () => {
    const saved = inp({ type: 'OL' })
    const short = { ...saved, allday: false, half: 'am', s: 0, e: 720 }
    const change = filing({ ...saved, remarks: 'new' }, short)
    const dropPM = cell([refusedPM], [])
    expect(check(change, dropPM)).toBeNull()
    const wb = new Whiteboard()
    wb.set('inputs', saved.iid, JSON.stringify(saved))
    setStoredRowProbe((collection, id) => wb.get(collection, id))
    try {
      expect(check(change, dropPM)).toMatch(/a saved record changed.*a war day not open for bidding/)
    } finally { setStoredRowProbe(null) }
  })

  it('leave approved on another squadron’s war cannot remove this war’s refused PM', () => {
    const extend = (lwU: string) => {
      const leave = inp({ lw: getState().period.id, lwU })
      return filing(leave, { ...leave, allday: false, half: 'am', s: 0, e: 720 })
    }
    const dropPM = cell([refusedPM], [])
    expect(check(extend(worldUnit()), dropPM)).toBeNull()
    expect(check(extend('u149'), dropPM)).toMatch(closed)
  })

  it('requires leave added in this command, never a bare removal, a medical or unchanged hours', () => {
    expect(check(removal)).toBeTruthy()
    expect(check(filing(inp({ type: 'OML' })), removal)).toBeTruthy()
    expect(check(filing(inp({ remarks: 'new' }), inp()), removal)).toBeTruthy()
    expect(check(filing(), removal)).toBeNull()
  })

  it('requires the same person, period and date on each day of a multi-day filing', () => {
    expect(check(filing(), { ...removal, id: cellId(D, 'stiff') })).toMatch(/another person's war row/)
    expect(check(filing(), { ...removal, id: `another:bane:${D}` })).toBeTruthy()
    const second = cell([{ ...refused, id: 'q2' }], [], D2)
    expect(check(filing(), second)).toBeTruthy()
    expect(check(filing(inp({ endDate: 'Feb 11' })), removal, second)).toBeNull()
  })

  it('allows only the date still belonging to this squadron on a filing across a posting', () => {
    setWarHomeProbe((_, d) => d === D ? worldUnit() : 'u149')
    try {
      const leave = filing(inp({ endDate: 'Feb 11' }))
      expect(check(leave, cell([refused], [], D2))).toBeTruthy()
      expect(check(leave, removal)).toBeNull()
    } finally { wireLeaveWarSync() }
  })

  it('checks a kept record from the lawful base, allowing pending words alone but no change of kind', () => {
    const kept = req({ id: 'q2', code: '*LL', placedBy: 'bane', placedAt: 1 })
    const before = [kept, { ...refused, code: 'LL*' }]
    const pm = filing(inp({ allday: false, half: 'pm', s: 721, e: 1439 }))
    expect(check(pm, cell(before, [{ ...kept, code: '*OL' }]))).toBeTruthy()
    expect(check(pm, cell(before, [{ ...kept, remarks: 'new' }]))).toBeNull()
  })

  it('10:00–14:00 reaches a refused whole day and both halves, only where hours were added', () => {
    const hours = inp({ allday: false, s: 600, e: 840 })
    const am = cell([{ ...refused, code: '*LL' }], [])
    const pm = cell([{ ...refused, code: 'LL*' }], [])
    const extended = filing(hours, inp({ allday: false, s: 600, e: 720 }))
    expect(check(extended, am)).toBeTruthy()
    expect(check(filing(hours), removal)).toBeNull()
    expect(check(filing(hours), am)).toBeNull()
    expect(check(extended, pm)).toBeNull()
  })

  it('an overnight filing reaches only the real tail on the next date', () => {
    const night = filing(inp({ allday: false, s: 1320, e: 120 }))
    expect(check(night, cell([{ ...refused, code: 'LL*' }], [], D2))).toBeTruthy()
    expect(check(night, cell([{ ...refused, code: '*LL' }], [], D2))).toBeNull()
  })

  // Only the refused attempt below supplies its own drop. Successful filings use the real Inputs rule.
  const file = (half: 'am' | 'pm' | 'whole', drop: string[]) => writeInputs(() => {
    const times = half === 'whole' ? {} : { allday: false, half, s: half === 'am' ? 0 : 721, e: half === 'am' ? 720 : 1439 }
    INPUTS.push(inp({ type: 'OL', ...times }))
    if (drop.length) lwEditLists([{ personId: 'bane', date: D, drop, add: [] }])
  })
  const prepare = () => {
    expect(setCell('bane', D, 'LL*')).toBe(true)
    setBidState('bane', D, 'refused')
    expect(setCell('bane', D, '*LL')).toBe(true)
    ranger()
    const before = recordsAt('bane', D)
    expect(reqs('bane', D).map(r => [r.code, r.state]).sort()).toEqual([['*LL', 'pending'], ['LL*', 'refused']])
    return { before, id: reqs('bane', D).find(r => r.state === 'refused')!.id }
  }

  it('A1 — D4069 Inputs saves whole-day OL on a closed day, taking pending AM and refused PM', () => {
    prepare()
    expect(canBidOn('bane', D)).toBe(false)
    expect(writeInputs(() => { INPUTS.push(inp({ type: 'OL' })) })).toBe(true)
    expect(INPUTS).toContainEqual(expect.objectContaining({ iid: 'x1', type: 'OL', allday: true }))
    expect(recordsAt('bane', D)).toEqual([])
  })

  it.each(['whole', 'am', 'pm'] as const)('closed day, pending AM and refused PM — %s OL, Undo and Redo', half => {
    const { before, id } = prepare()
    expect(canBidOn('bane', D)).toBe(false)
    if (half === 'am') expect(file(half, [id])).toBe(false)
    expect(file(half, [])).toBe(true)
    const after = before.filter(r => r.kind === 'request' && (half === 'am' ? r.id === id : half === 'pm' && r.id !== id))
    const filed = () => INPUTS.some((r: { iid: string }) => r.iid === 'x1')
    expect(filed()).toBe(true)
    expect(recordsAt('bane', D)).toEqual(after)
    expect(globalUndo()).toBeTruthy()
    expect(filed()).toBe(false)
    expect(recordsAt('bane', D)).toEqual(before)
    expect(globalRedo()).toBeTruthy()
    expect(filed()).toBe(true)
    expect(recordsAt('bane', D)).toEqual(after)
  })

  it.each(['pm', 'whole'] as const)('D1263 — after closing, Undo of %s OL can restore only a refusal, never a live bid', half => {
    setMemberTodayForTests('2026-02-01')
    const { before } = prepare()
    expect(canBidOn('bane', D)).toBe(true)
    expect(file(half, [])).toBe(true)
    setMemberTodayForTests('2026-02-15')
    expect(canBidOn('bane', D)).toBe(false)
    globalUndo()
    expect(recordsAt('bane', D)).toEqual(half === 'pm' ? before : [])
    expect(INPUTS.some((r: { iid: string }) => r.iid === 'x1')).toBe(half === 'whole')
  })
})

describe('1. a change that only calls itself a restore is judged as any other', () => {
  it('the reader’s two cases: a forged placed / decided stamp, and an Input’s placer, both refused', () => {
    const bare = (changes: any[]) => ({ type: 'undo.restore', origin: 'restore', actor: BANE, changes } as any)
    expect(ownershipViolation(bare([cell([], [req({ state: 'refused', placedBy: 'stiff', placedAt: 5, decidedBy: 'stiff', decidedAt: 6 })])])))
      .toMatch(/who (placed|decided) a request/)
    expect(ownershipViolation(bare([{ collection: 'inputs', id: 'x1', op: 'put', before: null, after: inp({ lw: true, lwBy: 'stiff', lwAt: 5 }) }])))
      .toBeTruthy()
  })
  it('his real Undo and Redo still write back what they took: a bid the admin placed for him, and his own bid an hour on', () => {
    expect(setCell('bane', D, 'LL')).toBe(true)                       // the admin places it for him, pending
    expect(reqs('bane', D).map(r => [r.state, r.placedBy])).toEqual([['pending', 'stiff']])
    ranger()
    T(9)
    expect(clearCells([{ personId: 'bane', date: D }]).written).toBe(1)
    expect(reqs('bane', D)).toEqual([])
    expect(globalUndo()).toBeTruthy()
    expect(reqs('bane', D).map(r => [r.placedBy, r.placedAt])).toEqual([['stiff', T(8)]])
    T(9)
    expect(setCell('bane', D2, 'LL')).toBe(true)
    const placed = reqs('bane', D2)[0]!.placedAt
    T(11)
    expect(globalUndo()).toBeTruthy()
    expect(reqs('bane', D2)).toEqual([])
    expect(globalRedo()).toBeTruthy()
    expect(reqs('bane', D2).map(r => [r.placedBy, r.placedAt]), 'his Redo two hours on puts his own bid back as it was').toEqual([['bane', placed]])
  })
})

/* THE BREAK TESTS (28 Oct 26, list lw-m4 #27): while his real Undo is being applied, the timeline vouches for a war record
   only as the very image the step took (undo/timeline.ts verifiedReplay) — a record of the same id carrying anything else
   (another man's "placed by", say) is judged as any other change. Asked of the check the commit gate itself is handed. */
describe('1b. the timeline vouches for a war record only as the image its step took', () => {
  it('during his real Undo: the step’s own image is vouched for; the same record with another stamp is not', () => {
    expect(setCell('bane', D, 'LL')).toBe(true)                       // the admin places it for him, pending
    ranger()
    T(9)
    expect(clearCells([{ personId: 'bane', date: D }]).written).toBe(1)
    let seen: { fn: (c: any) => boolean; change: any } | null = null
    setInputReplayCheck(e => {
      const fn = verifiedReplay(e)
      const change = e.changes.find((c: any) => c.collection === 'lw.cell' && c.op === 'put' && Array.isArray(c.after) && c.after.length)
      if (fn && change && !seen) seen = { fn, change }
      return fn
    })
    try { expect(globalUndo()).toBeTruthy() } finally { setInputReplayCheck(verifiedReplay) }
    expect(reqs('bane', D).map(r => r.placedBy), 'the Undo wrote the bid back').toEqual(['stiff'])
    expect(seen, 'the commit gate asked the timeline').not.toBeNull()
    expect(seen!.fn(seen!.change), 'the step’s own image').toBe(true)
    const forged = { ...seen!.change, after: seen!.change.after.map((r: any) => (r.kind === 'request' ? { ...r, placedBy: 'bane', placedAt: 1 } : r)) }
    expect(seen!.fn(forged), 'the same record with another stamp').toBe(false)
  })
})

describe('2. a request carries the stamp of the record it came from', () => {
  it('a new bid with no stamp, a borrowed stamp, or his own name at an old or future time — refused', () => {
    expect(ownershipViolation(env([cell([], [req()])]))).toContain('who placed a request')
    /* his Tuesday bid the admin placed rides along unchanged; the new Wednesday bid borrows its stamp */
    const tue = req({ id: 'q0', placedBy: 'stiff', placedAt: 5 })
    expect(ownershipViolation(env([cell([tue], [tue]), cell([], [req({ placedBy: 'stiff', placedAt: 5 })], D2)])))
      .toContain('who placed a request')
    /* …or his own oldest bid's time */
    const old = req({ id: 'q0', placedBy: 'bane', placedAt: 5 })
    expect(ownershipViolation(env([cell([old], [old]), cell([], [req({ placedBy: 'bane', placedAt: 5 })], D2)])))
      .toContain('who placed a request')
    expect(ownershipViolation(env([cell([], [req({ placedBy: 'bane', placedAt: Date.now() + 60_000 })])])), 'a minute ahead')
      .toContain('who placed a request')
  })
  it('a move keeps its record’s own stamp — a bid saved before M4 moves with none; a changed stamp on the way is refused', () => {
    const q = req({ placedBy: 'stiff', placedAt: 5 })
    expect(ownershipViolation(env([cell([q], []), cell([], [q], D2)], 'lw.move'))).toBeNull()
    expect(ownershipViolation(env([cell([q], []), cell([], [{ ...q, placedAt: 4 }], D2)], 'lw.move'))).toContain('who placed a request')
    expect(ownershipViolation(env([cell([q], []), cell([], [{ ...q, placedBy: 'bane', placedAt: Date.now() }], D2)], 'lw.move'))).toContain('who placed a request')
    const bare = req()
    expect(ownershipViolation(env([cell([bare], []), cell([], [bare], D2)], 'lw.move'))).toBeNull()
    expect(ownershipViolation(env([cell([q], []), cell([], [req({ placedBy: undefined, placedAt: undefined })], D2)], 'lw.move')), 'a stamp dropped on the way')
      .toContain('who placed a request')
  })
  it('a re-typed kind keeps the first stamp of those it replaces; a bid saved before M4 re-typed is placed by him now', () => {
    const a = req({ id: 'q1', code: 'LL*', placedBy: 'stiff', placedAt: 7 }), b = req({ id: 'q2', code: '*LL', placedBy: 'bane', placedAt: 5 })
    expect(ownershipViolation(env([cell([a, b], [req({ id: 'q3', code: 'OL', placedBy: 'bane', placedAt: 5 })])]))).toBeNull()
    expect(ownershipViolation(env([cell([a, b], [req({ id: 'q3', code: 'OL', placedBy: 'stiff', placedAt: 7 })])]))).toContain('who placed a request')
    expect(ownershipViolation(env([cell([req()], [req({ id: 'q3', code: 'OL', placedBy: 'bane', placedAt: Date.now() })])]))).toBeNull()
  })
  /* THE FIXES' M10 (the Opus read's 7): two hand-made commands still let a member's new bid borrow an old stamp — sorting
     to the top of Approvals and never showing as "New". A re-typed kind takes the stamp only of a LIVE bid on the half it
     replaces (as the store's setCell does), and "the same record" is one that LEFT its old place, never a copy. */
  it('M10 his old REFUSED request dropped for a new bid carrying its stamp — refused; the other half’s bid’s stamp — refused', () => {
    const refusedOld = req({ id: 'q0', state: 'refused', placedBy: 'stiff', placedAt: 5, decidedBy: 'stiff', decidedAt: 6 })
    expect(ownershipViolation(env([cell([refusedOld], [req({ id: 'q9', placedBy: 'stiff', placedAt: 5 })])])))
      .toContain('who placed a request')
    const am = req({ id: 'q0', code: '*LL', placedBy: 'stiff', placedAt: 5 })
    expect(ownershipViolation(env([cell([am], [req({ id: 'q9', code: 'OL*', placedBy: 'stiff', placedAt: 5 })])])), 'the afternoon borrows the morning’s')
      .toContain('who placed a request')
    /* …while a re-type on the half it replaces keeps its stamp, as before */
    expect(ownershipViolation(env([cell([am], [req({ id: 'q9', code: '*OL', placedBy: 'stiff', placedAt: 5 })])]))).toBeNull()
  })
  it('M10 a copy of his request on another day, the original kept where it was — refused; a real move still passes', () => {
    const q = req({ id: 'q0', placedBy: 'stiff', placedAt: 5 })
    expect(ownershipViolation(env([cell([q], [q]), cell([], [q], D2)], 'lw.edit'))).toContain('who placed a request')
    expect(ownershipViolation(env([cell([q], []), cell([], [q], D2)], 'lw.move'))).toBeNull()
  })
  it('through the real stores: his bid placed, re-typed and moved passes the check', () => {
    ranger()
    expect(setCell('bane', D, 'LL')).toBe(true)
    T(10)
    expect(setCell('bane', D, 'OL')).toBe(true)
    expect(reqs('bane', D).map(r => [r.code, r.placedBy, r.placedAt])).toEqual([['OL', 'bane', T(8)]])
  })
})

describe('3. "approved by the war" on an Input is never a member’s to set', () => {
  it('his own leave filed carrying it, or his change that adds or alters it — refused', () => {
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: null, after: inp({ lw: true }) }], 'inputs.write')))
      .toContain('approved on the war')
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: inp(), after: inp({ lw: 'w1' }) }], 'inputs.write')))
      .toContain('approved on the war')
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: inp({ lw: 'w1' }), after: inp({ lw: 'w2' }) }], 'inputs.write')))
      .toContain('approved on the war')
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: inp({ lw: 'w1' }), after: inp({ lw: 'w1', lwMoved: { '2026-02-10': '2026-02-09' } }) }], 'inputs.write')))
      .toContain('approved on the war')
  })
  it('his change that keeps it, or drops it (a re-dated leave), passes; a piece cut from his own war leave carries it', () => {
    const was = inp({ lw: 'w1', date: 'Feb 9', endDate: 'Feb 11', lwMoved: { '2026-02-10': '2026-02-05', '2026-02-11': '2026-02-06' } })
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: was, after: { ...was, remarks: 'hi' } }], 'inputs.write'))).toBeNull()
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: was, after: { ...was, lw: undefined, lwMoved: undefined, date: 'Feb 12' } }], 'inputs.write'))).toBeNull()
    /* a medical cuts Feb 10 out: the record keeps Feb 9, a new piece holds Feb 11 with its own moved day */
    const head = { ...was, endDate: undefined, lwMoved: undefined }
    const tail = { ...was, iid: 'x2', date: 'Feb 11', endDate: undefined, lwMoved: { '2026-02-11': '2026-02-06' } }
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: was, after: head },
      { collection: 'inputs', id: 'x2', op: 'put', before: null, after: tail }], 'inputs.write'))).toBeNull()
    expect(ownershipViolation(env([{ collection: 'inputs', id: 'x1', op: 'put', before: was, after: head },
      { collection: 'inputs', id: 'x2', op: 'put', before: null, after: { ...tail, lwMoved: { '2026-02-11': '2026-01-01' } } }], 'inputs.write')), 'a moved day it never had')
      .toContain('approved on the war')
  })
  it('through the real stores: his medical over his war-approved leave still cuts it', () => {
    expect(writeInputs(() => { INPUTS.push(inp({ iid: 'L1', by: 'stiff', date: 'Feb 9', endDate: 'Feb 11', lw: getState().period.id })) })).toBe(true)
    ranger()
    expect(writeInputs(() => { INPUTS.push({ iid: 'M1', person: 'bane', type: 'OML', date: 'Feb 10', yr: 2026, allday: true, remarks: '', mod: '2026-02-01', by: 'bane', at: Date.now() }) })).toBe(true)
    const left = INPUTS.filter((r: any) => r.person === 'bane' && r.type === 'LL' && r.yr === 2026 && String(r.date).startsWith('Feb'))
    expect(left.length, 'the leave cut around the medical').toBeGreaterThan(0)
    expect(left.every((r: any) => r.lw === getState().period.id)).toBe(true)
  })
})

describe('4. a member’s notice never carries a Leave War line', () => {
  it('the reader’s case: his own new input with a forged "LL refused" line to another man — refused', () => {
    expect(ownershipViolation(env([
      { collection: 'inputs', id: 'x4', op: 'put', before: null, after: inp({ iid: 'x4' }) },
      { collection: 'notices', id: 'n1', op: 'put', before: null, after: { id: 'n1', to: 'ammo', by: 'bane', iid: 'x4', name: 'Your leave', what: [{ k: 'lw', c: 'LL', a: D, b: D, d: 'refused' }] } },
    ], 'inputs.write'))).toContain('notice')
    for (const k of [{ k: 'lwopen', a: D, b: D, open: true }, { k: 'lwback', a: D, b: D, d: 'approved', ref: 'x' }]) {
      expect(ownershipViolation(env([
        { collection: 'inputs', id: 'x4', op: 'put', before: null, after: inp({ iid: 'x4' }) },
        { collection: 'notices', id: 'n1', op: 'put', before: null, after: { id: 'n1', to: 'ammo', by: 'bane', iid: 'x4', name: 'x', what: [k] } },
      ], 'inputs.write')), k.k).toContain('notice')
    }
    /* his ordinary line about his own filing still passes */
    expect(ownershipViolation(env([
      { collection: 'inputs', id: 'x4', op: 'put', before: null, after: inp({ iid: 'x4', type: 'OD', people: [{ p: 'bane', by: 'bane', at: 1 }, { p: 'ammo', by: 'bane', at: 1 }], person: undefined }) },
      /* (stamped with the input's squadron, as the pass stamps it — batch 1's second half, §7 item 1) */
      { collection: 'notices', id: 'n1', op: 'put', before: null, after: { id: 'n1', to: 'ammo', by: 'bane', at: Date.now(), iid: 'x4', name: 'OD', what: [{ k: 'in' }], ...stampOf(inp({ iid: 'x4', type: 'OD', people: [{ p: 'bane', by: 'bane', at: 1 }, { p: 'ammo', by: 'bane', at: 1 }], person: undefined })) } },
    ], 'inputs.write')) ?? '').not.toMatch(/notice/)
  })
  it('the war’s follow-up notice command is the admin’s alone', () => {
    expect(cmdAuthorize('lw.notice', { role: 'member', personId: 'bane' } as any)).toBe(false)
    expect(cmdAuthorize('lw.notice', { role: 'admin', personId: 'stiff' } as any)).toBe(true)
  })
})
