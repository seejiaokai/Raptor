/* WHAT A DRAGGED BLOCK SAYS IT DID (round 15, stage R8b; the six reads' rows 14, 17, 20, 24). A decision counts leaves, a
   morning and an afternoon two of them (D4410); a Delete counts days, as it always has; what stays carries its reason; and a press the last check took back did nothing, so it counts
   nothing (D260, D4240, D4273). */
import { afterEach, expect, it } from 'vitest'
import { useMsqWorld, signInAs, moveMan, on } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { stashDrop, stashPut } from '../engine/weekstash'
import type { RequestRec } from './engine'
import { leaveInputsAt } from './sync'
import { awardsIn, clearCells, clearRecords, grantOilDays, leaveRunAt, placeApproved, recordsAt, setBidStates, setCell } from './state/store'
import { pressWithWords, type TypedWords } from './ui/wordskeeper'

useMsqWorld()
const P = 'bane', M = '2026-07-20', T = '2026-07-21', NEXT = '2026-07-28', WEEK = '20/07/2026'
const at = (...d: string[]) => d.map(date => ({ personId: P, date }))
const none: TypedWords = { t: '', till: undefined, docs: [] }
const bids = (d: string) => recordsAt(P, d).filter((r): r is RequestRec => r.kind === 'request').map(r => `${r.code} ${r.state}`).sort()
const war = (d: string) => leaveInputsAt(P, d).filter(r => r.lw).map(r => String(r.type)).sort()
const damage = () => stashPut(WEEK, '{"unreadable":true}')
afterEach(() => { stashDrop(WEEK); setConflictChecker(null) })

const halves = (d: string) => { expect(setCell(P, d, '*LL')).toBe(true); expect(setCell(P, d, 'OL*')).toBe(true) }

it('D4410 two waiting halves are two leaves, refused or approved; an empty day beside them is one skipped', () => {
  signInAs('saber')
  halves(M)
  expect(setBidStates(at(M, T), 'refused')).toMatchObject({ decided: 2, skipped: 1 })
  halves(NEXT)
  expect(setBidStates(at(NEXT, '2026-07-29'), 'approved')).toMatchObject({ decided: 2, skipped: 1, refused: 0 })
  expect(war(NEXT)).toEqual(['LL', 'OL'])
})

it('D4410 two halves the rules stop are two leaves not approved', () => {
  signInAs('saber')
  halves(M)
  damage()
  expect(setBidStates(at(M, T), 'approved')).toMatchObject({ decided: 0, skipped: 3, refused: 2 })
  expect(bids(M)).toEqual(['*LL pending', 'OL* pending'])
})

it('row 17: Approve over a day of two refused halves approves both', () => {
  signInAs('saber')
  halves(M)
  setBidStates(at(M), 'refused')
  expect(bids(M)).toEqual(['*LL refused', 'OL* refused'])
  expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 2, skipped: 0 })   // two leaves (D4410)
  expect([war(M), bids(M)]).toEqual([['LL', 'OL'], []])
})

/* the approved half is what the day shows, so the refused one was passed over without a word (the read of 23 Dec 26) */
it('Approve over a day of an approved half and a refused half approves the refused one (D4410)', () => {
  signInAs('saber')
  expect(setCell(P, M, '*LL')).toBe(true); setBidStates(at(M), 'refused')
  expect(setCell(P, M, 'OL*')).toBe(true); expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 1 })
  expect([war(M), bids(M)], 'the premise').toEqual([['OL'], ['*LL refused']])
  expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 1, skipped: 0, already: 0 })
  expect([war(M), bids(M)]).toEqual([['LL', 'OL'], []])
  expect(setBidStates(at(M), 'approved'), 'nothing refused is left: already approved').toMatchObject({ decided: 0, already: 1 })
})

it('…and sent back to waiting, both wait', () => {
  signInAs('saber')
  halves(M)
  setBidStates(at(M), 'refused')
  expect(setBidStates(at(M), 'pending')).toMatchObject({ decided: 2, skipped: 0 })   // two leaves (D4410)
  expect(bids(M)).toEqual(['*LL pending', 'OL* pending'])
})

it('a waiting half is decided alone: the refused half beside it stays refused', () => {
  signInAs('saber')
  expect(setCell(P, M, '*LL')).toBe(true)
  setBidStates(at(M), 'refused')
  expect(setCell(P, M, 'OL*')).toBe(true)
  expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 1, skipped: 0 })
  expect([war(M), bids(M)]).toEqual([['OL'], ['*LL refused']])
})

it('row 24: an award beside leave that cannot go is deleted, dragged alone or with another day', () => {
  signInAs('saber')
  for (const more of [[], [NEXT]] as string[][]) {
    stashDrop(WEEK)
    if (!war(M).length) expect(placeApproved(at(M), 'LL').approved).toBe(1)
    expect(grantOilDays(at(M), 1, { note: 'Work' })).toBeFalsy()
    for (const d of more) expect(setCell(P, d, 'OL')).toBe(true)
    damage()
    const cells = at(M, ...more), ids = awardsIn(cells).map(a => a.id)
    expect(ids).toHaveLength(1)
    const r = pressWithWords({ type: 'lw.clear', cells, words: none, order: 'act first', act: () => clearCells(cells, ids), did: o => o.written > 0 })
    expect(r).toMatchObject({ went: true, out: { written: 1 + more.length, skipped: 1, part: true } })
    expect([awardsIn(cells).length, war(M), more.map(d => bids(d).length)]).toEqual([0, ['LL'], more.map(() => 0)])
  }
})

it('row 14: a leave a damaged week keeps carries the reason out, and how many days it was left on', () => {
  signInAs('saber')
  expect(placeApproved(at(M), 'LL').approved).toBe(1)
  damage()
  const r = clearCells(at(M, NEXT))
  expect(r).toMatchObject({ written: 0, skipped: 1, left: 1 })
  expect(r.why?.join()).toContain('locked week')
})

/* 142's admin, no rights in 149, over a man who has moved there: the save gate refuses the removal */
function hunterOverMoved(place: () => void) {
  signInAs('saber'); place()
  expect(moveMan(P, 'u149').ok).toBe(true); on(16); signInAs('hunter')
}
it('row 20: a whole leave whose Delete the save refused counts nothing and says it was stopped', () => {
  hunterOverMoved(() => { expect(placeApproved(at('2026-07-15', '2026-07-16', '2026-07-17'), 'LL').approved).toBe(3) })
  const r = clearRecords(leaveRunAt(P, '2026-07-15')!.recs)
  expect(war('2026-07-15')).toEqual(['LL'])
  expect(r).toMatchObject({ written: 0, skipped: 3 })
  expect(r.stopped).toBeTruthy()
})
it('row 31: Auto-approve over a bid that was waiting and still is wrote nothing; one it approved is counted', () => {
  signInAs('saber')
  expect(placeApproved(at(T), 'OL').approved).toBe(1)
  expect(setCell(P, M, 'LL')).toBe(true)
  expect(setCell(P, NEXT, 'LL')).toBe(true)
  damage()
  expect(placeApproved(at(M, T), 'LL')).toMatchObject({ changed: 0, placed: 0, skipped: 1, approved: 0, pending: at(M) })
  expect(placeApproved(at(M, T, NEXT), 'LL')).toMatchObject({ changed: 1, placed: 0, skipped: 1, approved: 1, pending: at(M) })
})
it('…and so do a range of days and a decision', () => {
  signInAs('saber')
  expect(placeApproved(at(M), 'LL').approved).toBe(1)
  expect(setCell(P, T, 'OL')).toBe(true)
  setConflictChecker(() => (/^lw\./.test(String(activeEnvelope()?.type)) ? 'conflict' : null))
  const cut = clearCells(at(M, T)), no = setBidStates(at(M, T), 'refused')
  expect([war(M), bids(T)]).toEqual([['LL'], ['OL pending']])
  expect(cut).toMatchObject({ written: 0, skipped: 2, stopped: { reason: 'conflict' } })
  expect(no).toMatchObject({ decided: 0, skipped: 2, refused: 0, stopped: { reason: 'conflict' } })
})
