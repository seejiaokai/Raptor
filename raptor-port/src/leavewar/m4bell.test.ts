/* THE OVERHAUL'S M4, BATCH 9 — THE BELL'S LEAVE WAR LINES (the build spec §2; owner D1142, D1214, D1216, D1422; the red
   team's B1).

   A decision on a man's leave tells him, one line a decision, naming who did it — a run of days one line; his own change
   tells nobody; the Inputs page's copy of a war-approved leave never tells him a second time (B1); Undo takes an unread
   line back and leaves "taken back" for one he had read, and Redo then writes a fresh line; bidding opened or closed
   tells everyone on the war but the admin who did it, one live line a stretch. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { INPUTS, holds } from '../engine/inputs'
import { ELOG, elogClear } from '../engine/editlog'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { installGlobalUndo } from '../state/undo-wire'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { Whiteboard } from '../storage/whiteboard'
import { makeSchema } from '../storage/schema'
import { SCHEMA_VERSION } from '../storage/reset'
import { globalUndo, globalRedo } from '../undo'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { activeEnvelope, setConflictChecker } from '../command'
import { _resetTimeline } from '../undo/timeline'
import { NOTICES, noticePass, noticesFor, noticeWords } from '../state/notices'
import { isUnread, noticeSeenLoad } from '../state/noticeseen'
import { commitInput, commitInputEdit, draftOf } from '../ui/inputedit'
import {
  closeDates, decideRequests, figureCtxOf, getState, initStore as lwInitStore, lwHistInit, movableRecords, moveRecords, openDates, placeApproved,
  inOneWarCommand, setBidStates, recordsAt, setCell, setCells, setCellRange, setPeople, clearCells, decisionTells, type DecideLine, type DecidePart,
} from './state/store'
import { oilLedgerOf, type RequestRec, setMemberTodayForTests } from './engine'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import { leaveInputAt, postOut, wireLeaveWarSync } from './sync'

const mem: Record<string, string> = {}
let db: ReturnType<typeof memoryBackend>
let PEOPLE0 = ''
const ISNAP = JSON.stringify(INPUTS)
const toast = HOOKS.toast

const T = (h: number, day = 15): number => { const d = new Date(2026, 6, day, h, 0, 0); vi.setSystemTime(d); return d.getTime() }
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
const saber = () => signInAs('ad', 'a')        // the admin — person `stiff`
const ranger = () => signInAs('us', 'us')      // a member — person `bane`

const reqs = (p: string, d: string): RequestRec[] => recordsAt(p, d).filter((r): r is RequestRec => r.kind === 'request')
const req = (p: string, d: string): RequestRec => { const l = reqs(p, d); expect(l, `${p} has one request on ${d}`).toHaveLength(1); return l[0]! }
const DAYS = ['2026-02-03', '2026-02-04', '2026-02-05']
const lineOf = (p: string, dates: string[], to: DecideLine['to']): DecideLine =>
  ({ personId: p, to, parts: dates.map(date => { const r = req(p, date); return { date, recId: r.id, state: r.state as DecidePart['state'] } }) })
/* his lines, in words — newest first */
/* a taken-back line's struck words shown in ~~ ~~, as the bell draws them struck through (his D1699) */
const lines = (pid: string) => noticesFor(pid).map(n => { const w = noticeWords(n); return [w.name, w.day, w.struck ? `~~${w.struck}~~ · ${w.what}` : w.what, w.who].filter(Boolean).join(' · ') })
const leaveOf = (p: string) => INPUTS.filter((r: any) => holds(r, p) && r.lw && String(r.date).startsWith('Feb'))
const bids = (p: string, code = 'LL') => { for (const d of DAYS) expect(setCell(p, d, code)).toBe(true) }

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
  db = memoryBackend()
  lwInitStore(db)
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

describe('D4069 direct approval and fresh Auto-approve', () => {
  const cell = { personId: 'bane', date: DAYS[0]! }
  const pair = DAYS.slice(0, 2)
  const doors = ['one-day', 'whole-leave', 'drag', 'fresh Auto-approve'] as const
  function press(door: typeof doors[number]) {
    const dates = door === 'whole-leave' ? pair : [cell.date]
    ranger()
    for (const date of dates) expect(setCell('bane', date, 'LL', { remarks: 'Wedding', docIds: ['paper'] })).toBe(true)
    saber()
    decideRequests([lineOf('bane', dates, 'refused')])
    const refusal = lines('bane')
    expect(refusal[0]).toContain('LL refused')
    elogClear()
    if (door === 'one-day') setBidStates([cell], 'approved')
    if (door === 'whole-leave') decideRequests([lineOf('bane', dates, 'approved')])
    if (door === 'drag') inOneWarCommand('lw.decide', () => setBidStates([cell], 'approved'))
    if (door === 'fresh Auto-approve') placeApproved([cell], 'LL')
    return refusal
  }

  it.each(doors)('%s — bell keeps the refusal and adds just the decision', door => {
    const refusal = press(door)
    const now = lines('bane')
    expect(now.slice(1)).toEqual(refusal)
    if (door === 'fresh Auto-approve') {
      expect(now[0]).toBe('Your leave · Tue 3 Feb · LL added and approved · Saber')
      expect(reqs('bane', cell.date)).toEqual([])
    } else {
      const span = door === 'whole-leave' ? 'Tue 3 – Wed 4 Feb' : 'Tue 3 Feb'
      expect(now[0]).toBe(`Your leave · ${span} · LL approved · Saber`)
    }
    expect(globalUndo().ok).toBe(true)
    expect(lines('bane')).toEqual(refusal)
  })

  it.each(doors)('%s — Changes shows the approval without a deletion or a kind change', door => {
    press(door)
    const labels = ELOG.rows.map(r => r.lbl)
    expect(labels).toContainEqual(expect.stringMatching(/LL.*approved on the Leave War/))
    expect(labels.join(' ')).not.toMatch(/deleted|kind changed|bid taken away/)
    if (door !== 'fresh Auto-approve') expect(labels).toHaveLength(1)
    else expect(labels).toContain('Leave War · Ranger · LL 3 Feb: refused bid replaced by new leave')
    expect(reqs('bane', cell.date)).toEqual([])
  })
})

describe('D4098 — replacing a refusal leaves its bell line alone', () => {
  const personId = 'bane', date = DAYS[1]!, from = DAYS[0]!
  const cell = { personId, date }
  function refuse() {
    expect(setCell(personId, date, 'LL')).toBe(true)
    expect(setBidStates([cell], 'refused').decided).toBe(1)
    const before = lines(personId)
    expect(before[0]).toContain('LL refused')
    T(9)
    return before
  }
  it.each(['day', 'range', 'selection'])('%s — a new bid sends nothing', door => {
    const before = refuse()
    if (door === 'day') expect(setCell(personId, date, 'OL')).toBe(true)
    if (door === 'range') expect(setCellRange(personId, date, DAYS[2]!, 'OL').written).toBe(2)
    if (door === 'selection') expect(setCells([cell], 'OL').written).toBe(1)
    expect(req(personId, date)).toMatchObject({ code: 'OL', state: 'pending' })
    expect(lines(personId)).toEqual(before)
  })
  it.each(['request', 'absence'] as const)('moving a %s only reports the move', kind => {
    const before = refuse()
    if (kind === 'request') expect(setCell(personId, from, 'LL')).toBe(true)
    else expect(placeApproved([{ personId, date: from }], 'LL').approved).toBe(1)
    const id = kind === 'request' ? req(personId, from).id : String(leaveOf(personId)[0]!.iid)
    const prior = lines(personId)
    expect(prior).toContain(before[0])
    T(10)
    expect(moveRecords([{ personId, date: from, id, kind }], 1)).toBe('moved')
    const what = kind === 'request' ? 'LL bid' : 'LL'
    expect(lines(personId)).toEqual([`Your leave · Tue 3 Feb · ${what} moved to Wed 4 Feb · Saber`, ...prior])
  })
  it('deliberate Delete still tells him', () => {
    const before = refuse()
    expect(clearCells([cell]).written).toBe(1)
    expect(lines(personId)).toEqual(['Your leave · Wed 4 Feb · LL bid deleted · Saber', ...before])
  })
  it('Inputs sends just its ordinary filing line', () => {
    const before = refuse()
    expect(commitInput(null, { type: 'OL', allday: true, half: '', start: date, end: '', sTime: '', eTime: '', remarks: '', sans: null, docIds: [] }, [personId])).toBe(true)
    expect(lines(personId).slice(1)).toEqual(before)
    expect(lines(personId)[0]).toMatch(/OL.*Saber/)
    expect(lines(personId)[0]).not.toMatch(/deleted|changed|taken away/)
  })
})

describe('D1142 — approved leave moved onto its own old days', () => {
  const personId = 'bane'
  const cells = (...days: number[]) => days.map(day => ({ personId, date: `2026-07-${day}` }))
  const pair = 'Mon 20 – Tue 21 Jul LL moved to Tue 21 – Wed 22 Jul'
  const separate = 'Thu 23 Jul LL moved to Fri 24 Jul'
  const bells = () => noticesFor(personId).map(n => {
    const w = noticeWords(n)
    return `${w.day} ${w.what}`
  })
  function move(days: number[], shift: number, gap = false, refusal = false) {
    const picked = cells(...days)
    expect(placeApproved(picked, 'LL').approved).toBe(days.length)
    if (gap) expect(clearCells(cells(22)).written).toBe(1)
    const target = cells(days[days.length - 1]! + shift)[0]!
    if (refusal) {
      expect(setCell(personId, target.date, 'OL')).toBe(true)
      expect(setBidStates([target], 'refused').decided).toBe(1)
      expect(req(personId, target.date).state).toBe('refused')
    }
    const prior = bells()
    T(9)
    expect(moveRecords(movableRecords(picked), shift)).toBe('moved')
    const first = bells().slice(0, bells().length - prior.length).sort()
    return { prior, first, target: target.date }
  }

  it.each(WHOM.flatMap(w => [[true, w], [false, w]] as const))('D1142 D4069: a move over a refused bid tells him where it went and again after Redo (gap %s), the posting set %s', (gap, who) => {
    const { prior, first, target } = move(gap ? [20, 21, 22, 23] : [20, 21], 1, gap, true)
    expect(globalUndo().ok).toBe(true)
    expect(bells()).toEqual(prior)
    act(who, () => { expect(postOut(personId, '2026-07-18', 'delete')).toBe(true); raptorNotify() })
    if (redoOver(who)) return
    const beforeRedo = bells()
    expect(globalRedo().ok).toBe(true)
    expect(leaveInputAt(personId, target)?.type).toBe('LL')
    expect(reqs(personId, target)).toHaveLength(0)
    const again = bells().slice(0, bells().length - beforeRedo.length).sort()
    const expected = gap ? [pair, separate] : [pair]
    expect([first, again]).toEqual([expected, expected])
  })

  it('after a Move the commit refused, the next Move’s bell line names only its own day', () => {
    expect(placeApproved(cells(20, 21), 'LL').approved).toBe(2)
    const prior = bells()
    T(9)
    setConflictChecker(() => activeEnvelope()?.type === 'lw.move' ? 'conflict' : null)
    try {
      expect(moveRecords(movableRecords(cells(20)), 2)).toMatchObject({ reason: 'nothing' })
    } finally {
      setConflictChecker(null)
    }
    expect(bells()).toEqual(prior)
    expect(moveRecords(movableRecords(cells(21)), 2)).toBe('moved')
    expect(bells()).toEqual(['Tue 21 Jul LL moved to Thu 23 Jul', ...prior])
  })

  it('D1142: moving two days forward one day tells the whole run without a refused bid', () => {
    expect(move([20, 21], 1).first).toEqual([pair])
  })
  it('D1142: moving a leave with a gap tells both runs, never a deletion', () => {
    expect(move([20, 21, 22, 23], 1, true).first).toEqual([pair, separate])
  })
  it('D1142: moving two days back one day tells the whole run', () => {
    expect(move([21, 22], -1).first).toEqual(['Tue 21 – Wed 22 Jul LL moved to Mon 20 – Tue 21 Jul'])
  })
  it('D1142: moving three days forward two days tells the whole run', () => {
    expect(move([20, 21, 22], 2).first).toEqual(['Mon 20 – Wed 22 Jul LL moved to Wed 22 – Fri 24 Jul'])
  })

  it('D1142: one leave moved past a separate leave beside it names only the day that moved', () => {
    expect(placeApproved(cells(19), 'LL', { remarks: 'Sun' }).approved).toBe(1)
    expect(placeApproved(cells(20, 21), 'LL', { remarks: 'Trip' }).approved).toBe(2)
    expect(leaveInputAt(personId, '2026-07-19')?.iid).not.toBe(leaveInputAt(personId, '2026-07-20')?.iid)
    const prior = bells()
    T(9)
    expect(moveRecords(movableRecords(cells(19)), 3)).toBe('moved')
    expect(leaveInputAt(personId, '2026-07-22')?.remarks).toBe('Sun')
    expect(leaveInputAt(personId, '2026-07-20')?.remarks).toBe('Trip')
    expect(bells().slice(0, bells().length - prior.length)).toEqual(['Sun 19 Jul LL moved to Wed 22 Jul'])
  })

  it('D1142: Move of 20 to 24 leaves an independent 22 alone', () => {
    for (const day of [20, 22]) expect(placeApproved(cells(day), 'LL').approved).toBe(1)
    const id = leaveInputAt(personId, '2026-07-22')!.iid
    expect(id).toBeTruthy()
    const count = bells().length
    expect(moveRecords(movableRecords(cells(20)), 4)).toBe('moved')
    expect(leaveInputAt(personId, '2026-07-22')!.iid).toBe(id)
    expect(leaveInputAt(personId, '2026-07-24')).toBeTruthy()
    expect(bells().slice(0, bells().length - count)).toEqual(['Mon 20 Jul LL moved to Fri 24 Jul'])
  })

  it('D1142: only Monday moved, including after Undo, Redo and reload', () => {
    const wb = new Whiteboard()
    wb.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
    wireRows(wb)
    writeSeedRows(wb)
    expect(placeApproved(cells(20, 21), 'LL').approved).toBe(2)
    const prior = lines(personId)
    T(9)
    expect(moveRecords(movableRecords(cells(20)), 2)).toBe('moved')
    const first = lines(personId)
    expect(cells(20, 21, 22).map(c => !!leaveInputAt(personId, c.date))).toEqual([false, true, true])
    expect(globalUndo().ok).toBe(true)
    expect(lines(personId)).toEqual(prior)
    expect(globalRedo().ok).toBe(true)
    expect(lines(personId)).toEqual(first)

    _resetTimeline()
    INPUTS.length = 0
    NOTICES.length = 0
    hydrate(wb)
    lwInitStore(db)
    raptorInitStore()
    setPeople(projectPeople())
    wireLeaveWarSync()
    saber()
    expect(lines(personId)).toEqual(first)
    expect(first).toEqual(['Your leave · Mon 20 Jul · LL moved to Wed 22 Jul · Saber', ...prior])
  })
})

describe('a decision on his leave — one line, naming who (9.1, 9.2)', () => {
  it.each([['*LL', 'LL'], ['LL*', 'LL'], ['LL', '*LL'], ['LL', 'LL*']])(
    'D1142 D1525 — the bell follows the approved portion from %s to %s', (before, after) => {
      const date = DAYS[1]!
      expect(setCell('bane', date, before)).toBe(true)
      expect(placeApproved([{ personId: 'bane', date }], after).approved).toBe(1)
      const name = after === '*LL' ? 'LL (AM)' : after === 'LL*' ? 'LL (PM)' : 'LL'
      expect(lines('bane')).toEqual([`Your leave · Wed 4 Feb · ${name} approved · Saber`])
    })

  it('D1142 D1525 — two bids covered by one approval give one whole-day bell line', () => {
    const date = DAYS[1]!
    for (const code of ['*LL', 'LL*']) expect(setCell('bane', date, code)).toBe(true)
    expect(placeApproved([{ personId: 'bane', date }], 'LL').approved).toBe(1)
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL approved · Saber'])
  })

  it.each([['*LL', 'OL*'], ['*OL', 'LL*']])('D1142 D1525 — one approval over %s and %s, both orders', (am, pm) => {
    const date = DAYS[1]!
    for (const code of [am, pm]) expect(setCell('bane', date, code)).toBe(true)
    expect(placeApproved([{ personId: 'bane', date }], 'LL').approved).toBe(1)
    const line = 'Your leave · Wed 4 Feb · LL approved · Saber'
    expect(lines('bane')).toEqual([line])
    expect(globalUndo().ok).toBe(true)
    expect(lines('bane')).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect(lines('bane')).toEqual([line])
  })

  it('D1142 D1216 D1209 — splitting OIL changes only the middle debit and its bell line', () => {
    bids('bane', 'OIL')
    const [a] = decideRequests([lineOf('bane', DAYS, 'approved')])
    if (a?.kind !== 'done') throw Error('approval failed')
    const check = (split: boolean) => {
      const ledger = oilLedgerOf(figureCtxOf(), 'bane')
      expect(ledger.taken).toBe(split ? 2 : 3)
      expect(ledger.debits.filter(d => d.source === 'taken').map(d => d.date)).toEqual(split ? [DAYS[0], DAYS[2]] : DAYS)
      expect(leaveOf('bane')).toHaveLength(split ? 2 : 1)
      const approval = 'Your leave · Tue 3 – Thu 5 Feb · OIL approved · Saber'
      expect(lines('bane')).toEqual(split ? ['Your leave · Wed 4 Feb · OIL refused · Saber', approval] : [approval])
    }
    check(false)
    T(9)
    expect(decideRequests([{ personId: 'bane', parts: [a.parts[1]!], to: 'refused' }])[0]!.kind).toBe('done')
    check(true)
    expect(globalUndo().ok).toBe(true)
    check(false)
    expect(globalRedo().ok).toBe(true)
    check(true)
  })
  it('a run approved together is ONE line; the Inputs page’s copy of it tells nothing beside it (B1)', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'approved')])
    expect(lines('bane')).toEqual(['Your leave · Tue 3 – Thu 5 Feb · LL approved · Saber'])
    expect(lines('stiff'), 'whoever did it is never told').toEqual([])
  })

  it('refused · put back to a bid · deleted · moved — each one line, never two', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'refused')])
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL refused · Saber')
    decideRequests([lineOf('bane', DAYS, 'pending')])
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL back to pending · Saber')
    const [a] = decideRequests([lineOf('bane', DAYS, 'approved')])
    T(9)
    decideRequests([{ personId: 'bane', parts: (a as any).parts, to: 'pending' }])
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL put back to a bid · Saber')
    expect(lines('bane')).toHaveLength(4)
    decideRequests([lineOf('bane', DAYS, 'approved')])
    T(10)
    const iid = String(leaveOf('bane')[0].iid)
    expect(moveRecords(DAYS.map(date => ({ kind: 'absence', personId: 'bane', date, id: iid })) as any, 7)).toBe('moved')
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL moved to Tue 10 – Thu 12 Feb · Saber')
    T(11)
    clearCells(['2026-02-10', '2026-02-11', '2026-02-12'].map(date => ({ personId: 'bane', date })))
    expect(lines('bane')[0]).toBe('Your leave · Tue 10 – Thu 12 Feb · LL deleted · Saber')
    expect(lines('bane'), 'one line a decision').toHaveLength(7)
  })

  it('his pending bid moved or deleted by an admin tells him (9.7); his own move or delete tells nobody', () => {
    bids('bane')
    const r = req('bane', DAYS[0]!)
    expect(moveRecords([{ kind: 'request', personId: 'bane', date: DAYS[0]!, id: r.id } as any], 6)).toBe('moved')
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 Feb · LL bid moved to Mon 9 Feb · Saber')
    T(9)
    setCell('bane', DAYS[1]!, '')
    expect(lines('bane')[0]).toBe('Your leave · Wed 4 Feb · LL bid deleted · Saber')
    /* his own */
    const p = getState().period; openDates(p.start, p.end)
    const before = noticesFor('bane').length
    ranger()
    setCell('bane', DAYS[2]!, '')
    expect(noticesFor('bane'), 'his own delete tells nobody').toHaveLength(before)
  })

  it('leave placed on his row already approved (D1422): "LL added and approved"', () => {
    placeApproved(DAYS.map(date => ({ personId: 'bane', date })), 'LL')
    expect(lines('bane')).toEqual(['Your leave · Tue 3 – Thu 5 Feb · LL added and approved · Saber'])
  })

  it('a change made on the Inputs page to the same leave still tells him through the Inputs door, once (D1166)', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'approved')])
    T(9)
    const row = leaveOf('bane')[0]
    expect(commitInputEdit(row, { ...draftOf(row), remarks: 'family' })).toBe(true)
    const all = lines('bane')
    expect(all).toHaveLength(2)
    expect(all[0]).toContain('Remark changed')
  })
})

/* THE FIXES' M2 (the Opus code read's 2, 28 Oct 26): his war-approved leave was read as ONE notation a date, so on a day
   holding two war-approved halves the later Input hid the earlier — the bell told him "deleted" beside "approved", "bid
   deleted" for an approval, or nothing at all for a put-back. Each case the read lists, and D1422 beside a half. */
describe('a day holding two war-approved halves (M2)', () => {
  const D = DAYS[1]!
  const approve = (code: string, date = D) => {
    expect(setCell('bane', date, code)).toBe(true)
    const r = reqs('bane', date).find(x => x.code === code && x.state === 'pending')!
    return decideRequests([{ personId: 'bane', to: 'approved', parts: [{ date, recId: r.id, code, state: 'pending' }] }])[0]!
  }
  const fresh = () => { NOTICES.length = 0; T(9) }
  /* (a line prints the kind with its half after it as AM / PM — "LL (AM) approved" — since his D1525, 30 Oct 26) */

  it('(a) the afternoon approved, then the morning: ONE line, "approved" — never "deleted" beside it', () => {
    approve('LL*')
    fresh()
    expect(approve('*LL').kind).toBe('done')
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL (AM) approved · Saber'])   // the half after the code (D1525)
  })

  it('(b) an approval that extends an older morning leave, on a day whose afternoon a later leave holds: "approved", not "bid deleted"', () => {
    approve('*LL', DAYS[0]!)          // the older morning leave, K
    approve('LL*')                     // the afternoon leave, A, filed later
    fresh()
    expect(approve('*LL').kind).toBe('done')    // extends K onto D
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL (AM) approved · Saber'])
  })

  it('(c) one half of a two-half day put back to a bid tells him so, whichever Input is older', () => {
    approve('*LL')
    const pm = approve('LL*')
    fresh()
    const parts = (pm as any).parts as DecidePart[]
    expect(decideRequests([{ personId: 'bane', parts, to: 'pending' }])[0]!.kind).toBe('done')
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL (PM) put back to a bid · Saber'])
  })

  it('(c, the other half) the older morning put back tells him so too', () => {
    const am = approve('*LL')
    approve('LL*')
    fresh()
    expect(decideRequests([{ personId: 'bane', parts: (am as any).parts, to: 'pending' }])[0]!.kind).toBe('done')
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL (AM) put back to a bid · Saber'])
  })

  it('"Approve what I enter" beside an approved afternoon (D1422): "added and approved" only', () => {
    approve('LL*')
    fresh()
    placeApproved([{ personId: 'bane', date: D }], '*LL')
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL (AM) added and approved · Saber'])
  })
})

describe('Undo (9.3 — D1216)', () => {
  it('an unread line goes with the Undo; a read one leaves "taken back"; Redo then writes a fresh line, unread', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'approved')])
    expect(globalUndo().ok).toBe(true)
    expect(lines('bane'), 'unread: it simply went').toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect(lines('bane')).toEqual(['Your leave · Tue 3 – Thu 5 Feb · LL approved · Saber'])
    /* he reads it — on his own phone: his read record arrives on the admin's device (Undo is per sign-in, so the admin
       stays signed in here) */
    mem['sqn142_noticeseen:bane'] = JSON.stringify({ upto: 0, ids: [noticesFor('bane')[0]!.id] }); noticeSeenLoad()
    T(9)
    expect(globalUndo().ok).toBe(true)
    expect(lines('bane')).toEqual(['Your leave · Tue 3 – Thu 5 Feb · ~~LL approved~~ · taken back · Saber'])
    T(10)
    expect(globalRedo().ok).toBe(true)
    const now = noticesFor('bane')
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL approved again · Saber')
    expect(isUnread(now[0]!, 'bane'), 'the fresh line is unread').toBe(true)
    expect(globalUndo().ok, 'the follow-up line is no Undo step: Undo takes the approval again').toBe(true)
    expect(leaveOf('bane')).toHaveLength(0)
  })
})

/* THE FIXES' M9 (the Opus read's 5): the "… approved again" line a Redo writes is the follow-up's own, not the step's, so
   the next Undo never looked at it — unread, it stayed in his bell for an approval that no longer stood (D1216: a line he
   has not read goes with the Undo). */
describe('an unread "again" line and the next Undo (M9 — D1216)', () => {
  const readNewest = () => { mem['sqn142_noticeseen:bane'] = JSON.stringify({ upto: 0, ids: noticesFor('bane').map(n => n.id) }); noticeSeenLoad() }
  it('Undo after a Redo he has not read: the "again" line goes; Redo brings ONE "again" line back', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'approved')])
    readNewest()
    T(9); expect(globalUndo().ok).toBe(true)
    T(10); expect(globalRedo().ok).toBe(true)
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL approved again · Saber')
    T(11); expect(globalUndo().ok).toBe(true)
    expect(lines('bane'), 'the unread "again" line went with the Undo').toEqual(['Your leave · Tue 3 – Thu 5 Feb · ~~LL approved~~ · taken back · Saber'])
    T(12); expect(globalRedo().ok).toBe(true)
    expect(lines('bane').filter(l => l.includes('approved again')), 'one "again" line, never two').toHaveLength(1)
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · LL approved again · Saber')
  })
  it('the twin: an "again" line he HAS read — the next Undo says "taken back" once more', () => {
    bids('bane')
    decideRequests([lineOf('bane', DAYS, 'approved')])
    readNewest()
    T(9); expect(globalUndo().ok).toBe(true)
    T(10); expect(globalRedo().ok).toBe(true)
    readNewest()
    T(11); expect(globalUndo().ok).toBe(true)
    expect(lines('bane')[0]).toBe('Your leave · Tue 3 – Thu 5 Feb · ~~LL approved~~ · taken back · Saber')
    expect(lines('bane').filter(l => l.includes('approved again')), 'the approval it repeated no longer stands').toHaveLength(0)
  })
})

describe('bidding opened or closed (9.4 — D1214)', () => {
  it('everyone on the war with a sign-in but the admin who did it; four month taps are ONE live line', () => {
    const p = getState().period
    closeDates(p.start, p.end)
    NOTICES.length = 0
    openDates('2026-03-01', '2026-03-31')
    expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 Mar · Bidding open · Saber'])
    expect(lines('stiff')).toEqual([])
    T(9); openDates('2026-04-01', '2026-04-30')
    T(10); openDates('2026-05-01', '2026-05-31')
    T(11); openDates('2026-06-01', '2026-06-30')
    expect(lines('bane')).toEqual(['Leave War · 1 Mar – 30 Jun · Bidding open · Saber'])
    /* shortening a stretch is ONE line with its new dates (spec 9.4) — the older Mar–Jun line hides under it, so a
       "Jun closed" line alone would leave him not knowing Mar–May is still open (the scenario designer's ★4) */
    T(12); closeDates('2026-06-01', '2026-06-30')
    expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 May · Bidding open · Saber'])
    /* a stretch closed whole says closed */
    T(13); closeDates('2026-03-01', '2026-05-31')
    expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 May · Bidding closed · Saber'])
  })
  /* THE WALK'S C-F3 (27 Oct 26): the "its dates ended" line was dated the midnight after the stretch, so a "bidding open"
     line written later (or any open line once the ended line passed its fourteen days) won as the newer line — his bell
     went on saying "bidding open" for dates long gone. Told it opened, he is told it ended, whenever that was. */
  it('a member told a stretch opened is told it ended — never left reading "bidding open" for past dates (walk C-F3)', () => {
    const p = getState().period
    closeDates(p.start, p.end)
    NOTICES.length = 0
    try {
      setMemberTodayForTests('2026-02-20')
      openDates('2026-03-01', '2026-03-31')   // written at 15 Jul by the clock, the war's today 20 Feb
      expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 Mar · Bidding open · Saber'])
      setMemberTodayForTests('2026-04-02')     // the dates have passed
      expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 Mar · Bidding closed · its dates ended'])
      setMemberTodayForTests('2026-05-20')     // weeks on: still the ended line, never the old "open" one back
      expect(lines('bane')).toEqual(['Leave War · 1 Mar – 31 Mar · Bidding closed · its dates ended'])
    } finally { setMemberTodayForTests('2000-01-01') }
  })
  it('a month closed out of the middle of a stretch: each piece left open is its own line (★4)', () => {
    const p = getState().period
    closeDates(p.start, p.end)
    openDates('2026-04-01', '2026-06-30')
    NOTICES.length = 0
    T(9); closeDates('2026-05-01', '2026-05-31')
    expect(lines('bane').sort()).toEqual(['Leave War · 1 Apr – 30 Apr · Bidding open · Saber', 'Leave War · 1 Jun – 30 Jun · Bidding open · Saber'])
  })
})

describe('the scenario designer’s faults (★5, ★6, ★7)', () => {
  /* ★5 as his D1460 has it (28 Oct 26 — reading R15 struck: "I think the user should be informed. if not they might get a
     shock"): an admin re-typing his pending bid tells him, one line a run, by the drag window and by the one-day window
     alike — and still never "LL bid deleted" for a bid that stands */
  it('★5 / D1460 an admin re-typing his pending bid tells him what it now is, by the drag window and by the one-day window alike', () => {
    ranger(); bids('bane'); saber()
    NOTICES.length = 0
    T(9)
    expect(setCellRange('bane', DAYS[0]!, DAYS[1]!, 'OL').written).toBeGreaterThan(0)
    expect(setCell('bane', DAYS[2]!, 'OL')).toBe(true)
    expect(reqs('bane', DAYS[0]!).map(r => r.code)).toEqual(['OL'])
    expect(lines('bane').sort()).toEqual(['Your leave · Thu 5 Feb · LL bid changed to OL · Saber', 'Your leave · Tue 3 – Wed 4 Feb · LL bid changed to OL · Saber'])
  })
  it('D1460 his own re-type tells nobody, and an Undo of the admin’s takes the line with it', () => {
    ranger(); bids('bane')
    NOTICES.length = 0
    T(9)
    expect(setCell('bane', DAYS[0]!, 'OL')).toBe(true)
    expect(lines('bane'), 'his own change').toEqual([])
    saber()
    expect(setCell('bane', DAYS[1]!, 'OL')).toBe(true)
    expect(lines('bane')).toEqual(['Your leave · Wed 4 Feb · LL bid changed to OL · Saber'])
    globalUndo()
    expect(lines('bane'), 'the Undo takes the unread line').toEqual([])
  })
  /* the bell fix read (28 Oct 26): F1 — a day holding his bid as two halves, re-typed whole, is ONE line; F2 — a whole-day
     bid re-typed on one half says the other half went too */
  it('D1460 two half-day bids re-typed whole are one line (F1)', () => {
    ranger(); expect(setCell('bane', DAYS[0]!, '*LL')).toBe(true); expect(setCell('bane', DAYS[0]!, 'LL*')).toBe(true); saber()
    NOTICES.length = 0
    T(9)
    expect(setCell('bane', DAYS[0]!, 'OL')).toBe(true)
    expect(lines('bane')).toEqual(['Your leave · Tue 3 Feb · LL bid changed to OL · Saber'])
  })
  it('D1460 a whole-day bid re-typed on its morning only says the afternoon went (F2)', () => {
    ranger(); expect(setCell('bane', DAYS[0]!, 'LL')).toBe(true); saber()
    NOTICES.length = 0
    T(9)
    expect(setCell('bane', DAYS[0]!, '*OL')).toBe(true)
    expect(lines('bane').sort()).toEqual(['Your leave · Tue 3 Feb · LL (PM) bid deleted · Saber', 'Your leave · Tue 3 Feb · LL bid changed to OL · Saber'])   // the afternoon named PM (D1525)
  })
  it('★6 "Approve what I enter" placing another kind over his pending bid names the kind placed', () => {
    ranger(); expect(setCell('bane', DAYS[0]!, 'LL')).toBe(true); saber()
    NOTICES.length = 0
    T(9)
    placeApproved([{ personId: 'bane', date: DAYS[0]! }], 'OL')
    expect(lines('bane')).toEqual(['Your leave · Tue 3 Feb · OL added and approved · Saber'])
  })
  it('★7 a remark changed on his war-approved leave from a war window still tells him once', () => {
    const was = { iid: 'L9', person: 'bane', type: 'LL', date: 'Feb 3', yr: 2026, allday: true, remarks: 'a', lw: getState().period.id, by: 'stiff', at: 1 }
    const now = { ...was, remarks: 'family' }
    NOTICES.length = 0
    noticePass(new Map([['L9', was]]), [now], { actor: 'stiff', skipLw: true })
    expect(lines('bane')).toHaveLength(1)
    expect(lines('bane')[0]).toContain('Remark changed')
    /* …while a war door's cut, move or delete of that leave stays the war's own line (B1) */
    NOTICES.length = 0
    noticePass(new Map([['L9', was]]), [{ ...was, date: 'Feb 4' }], { actor: 'stiff', skipLw: true })
    expect(lines('bane')).toEqual([])
  })
})

/* THE BREAK TESTS (28 Oct 26, list lw-m4 #38 and #40): the one body that works out a war command's lines for the bell
   (store.ts decisionTells — every door, today's or tomorrow's, goes through it), asked directly with the state before and
   after a command, so its own two rules are pinned where they live, whatever a later door does:
   · his own change tells nobody — the man who made the change is never told of it (the store's own skip; the notices'
     writer skips whoever did it too, which is why no end-to-end test could see this one go);
   · on a day holding two halves, an approval is matched to the request on ITS half (M2): a command that approves the
     morning bid and takes the afternoon's away reads "LL approved" and "OL bid deleted", never the other way round. */
describe('the bell\u2019s one body for a war command (decisionTells)', () => {
  const day = '2026-02-03'
  const war = (recs: any): any => ({ wars: [{ period: { id: 'w1' }, recs }] })
  it('D1142: tells the day that moved, not the untouched leave beside it', () => {
    const state = war({})
    const leave = (...days: number[]) => new Map([['bane', new Map(days.map(d => [`2026-07-${d}|LL`, 'LL'] as const))]])
    const tells = decisionTells('lw.move', state, state, leave(19, 20, 21), leave(20, 21, 22), 'stiff', [
      { personId: 'bane', code: 'LL', from: '2026-07-19', to: '2026-07-22' },
    ])
    expect(tells.map(t => [t.from, t.to, t.destFrom, t.destTo])).toEqual([
      ['2026-07-19', '2026-07-19', '2026-07-22', '2026-07-22'],
    ])
  })
  it('D1142: moving both halves together tells each half with its own full dates', () => {
    const state = war({})
    const halves = (dates: string[]) => new Map([['bane', new Map(dates.flatMap(date =>
      ['*LL', 'LL*'].map(code => [`${date}|${code}`, code] as const)))]])
    const before = halves(['2026-07-20', '2026-07-21'])
    const after = halves(['2026-07-21', '2026-07-22'])
    expect(decisionTells('lw.move', state, state, before, after, 'stiff', ['*LL', 'LL*'].flatMap(code => [
      { personId: 'bane', code, from: '2026-07-20', to: '2026-07-21' },
      { personId: 'bane', code, from: '2026-07-21', to: '2026-07-22' },
    ]))).toEqual(['*LL', 'LL*'].map(code => ({
      personId: 'bane', d: 'moved', code, from: '2026-07-20', to: '2026-07-21', destFrom: '2026-07-21', destTo: '2026-07-22',
    })))
  })
  it('D1142: a request already told as approved or put back cannot also supply a move', () => {
    const empty = war({})
    const bid = (date: string) => war({ bane: { [date]: [{ id: 'r1', kind: 'request', code: 'LL', state: 'pending' }] } })
    const leave = (...days: number[]) => new Map([['bane', new Map(days.map(d => [`2026-07-${d}|LL`, 'LL']))]])
    const tells = (before: ReturnType<typeof war>, after: ReturnType<typeof war>) =>
      decisionTells('lw.move', before, after, leave(20, 23), leave(21, 24), 'stiff', [
        { personId: 'bane', code: 'LL', from: '2026-07-20', to: '2026-07-21' },
        { personId: 'bane', code: 'LL', from: '2026-07-23', to: '2026-07-24' },
      ]).map(t => [t.d, t.from])
    expect(tells(bid('2026-07-24'), empty)).toEqual([
      ['approved', '2026-07-24'], ['deleted', '2026-07-20'], ['deleted', '2026-07-23'],
    ])
    expect(tells(empty, bid('2026-07-23'))).toEqual([['deleted', '2026-07-20'], ['putback', '2026-07-23']])
  })
  it('his own change tells nobody; the same change by another tells him', () => {
    const before = war({ bane: { [day]: [{ id: 'r1', kind: 'request', code: 'LL', state: 'pending' }] } })
    const after = war({ bane: {} })
    expect(decisionTells('lw.clear', before, after, new Map(), new Map(), 'bane')).toEqual([])
    expect(decisionTells('lw.clear', before, after, new Map(), new Map(), 'stiff').map(t => [t.d, t.code])).toEqual([['biddel', 'LL']])
  })
  it('M2 the approval is matched to the request on its own half, never the other half\u2019s', () => {
    const before = war({ bane: { [day]: [
      { id: 'pm', kind: 'request', code: 'OL*', state: 'pending' },
      { id: 'am', kind: 'request', code: '*LL', state: 'pending' },
    ] } })
    const after = war({ bane: {} })
    const leaveAfter = new Map([['bane', new Map([[`${day}|*LL`, '*LL']])]])
    expect(decisionTells('lw.decide', before, after, new Map(), leaveAfter, 'stiff').map(t => [t.d, t.code]))
      .toEqual([['approved', '*LL'], ['biddel', 'OL*']])
  })
})
