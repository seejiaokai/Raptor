// @vitest-environment jsdom
/* A RESTORED MAN BIDS ON NO DAY HE WAS AWAY (D320, 27 Sep 26: "should Oct–Feb read 'away' (not counted, no bids)" — "A";
   the look-back's R6-6). Reached on screen today: an admin archives him on Admin → Users, restores him with a later
   post-in date in the row's own calendar, and he signs in that day (his sign-in is back at once, D322) — the days between
   were open for bidding, his tap on one opened the bid window, and a bid or a moved bid landed there.
   To him such a day is a closed one: the closed note (D1176), his own pending bid there his to delete (D1225). An admin is
   bound by neither the open dates nor this (D1177), and a day after a man's last stint still takes a bid, as before. */
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ownershipViolation } from '../state/perms'
import type { CommitEnvelope } from '../command'
import { archivePerson, postOut, restoreArchivedPerson } from './sync'
import { betweenStints, type Person } from './engine/people'
import type { WarRec } from './engine/warrecs'
import {
  canBidOn, cellProblem, getState, moveCells, openDates, ownPendingOnClosedDay, recordsAt, setCell, setCellRange,
} from './state/store'
import { CLOSED_NOTE } from './ui/ClosedNoteSheet'
import { Matrix } from './ui/Matrix'

useMsqWorld()
afterEach(cleanup)

const id = PID.ranger
/* today is Wed 15 Jul 26; archived today, back from Mon 20 Jul: away 15 – 19 Jul */
const TODAY = '2026-07-15', GAP = '2026-07-17', GAP2 = '2026-07-18', BACK = '2026-07-20'
const bids = (day: string) => recordsAt(id, day).filter(r => r.kind === 'request')
const opened = () => { signInAs('saber'); expect(openDates('2026-07-15', '2026-07-31')).toBe('set') }
const awayAndBack = (before: () => void = opened) => {
  before()
  signInAs('saber')
  expect(archivePerson(id).bad).toBeNull()
  expect(restoreArchivedPerson(id, BACK)).toBe(true)
}

describe('D320 — a day between a man’s two stints takes no bid of his', () => {
  it('D320: his tap on such a day opens the closed note, never the bid window; from his post-in date the bid window', () => {
    awayAndBack()
    expect(signInAs('ranger').kind).toBe('ok')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-${GAP}`))
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(screen.getByTestId('closed-note-text').textContent).toBe(CLOSED_NOTE)
    fireEvent.click(screen.getByTestId('closed-note-close'))
    fireEvent.click(screen.getByTestId(`cell-${id}-${BACK}`))
    expect(screen.getByTestId('bid-picker')).toBeTruthy()
  })

  it('D320: a typed bid, a range and a move all leave it alone, today and the last day away included', () => {
    awayAndBack()
    signInAs('ranger')
    for (const day of [TODAY, GAP, '2026-07-19']) {
      expect.soft(canBidOn(id, day), day).toBe(false)
      expect.soft(cellProblem(id, day, 'LL'), day).toBe('Bidding is closed on that day.')
      expect.soft(setCell(id, day, 'LL'), day).toBe(false)
      expect.soft(bids(day), day).toHaveLength(0)
    }
    /* a range over the join writes only the days he is here, and counts the rest */
    expect(setCellRange(id, GAP, '2026-07-21', 'LL')).toMatchObject({ written: 2, skipped: 3 })
    expect(bids(GAP2)).toHaveLength(0)
    const before = bids(BACK)
    expect(before).toHaveLength(1)
    expect(moveCells([{ personId: id, date: BACK }], -3)).toEqual({ reason: 'closed', at: GAP })
    expect(bids(GAP)).toHaveLength(0)
    expect(bids(BACK)).toEqual(before)
  })

  it('D320, D1225: a bid he placed there before he was archived stays, and is his to delete', () => {
    awayAndBack(() => { opened(); signInAs('ranger'); expect(setCell(id, GAP, 'LL')).toBe(true) })
    signInAs('ranger')
    expect(ownPendingOnClosedDay(id, GAP)).toHaveLength(1)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-${GAP}`))
    /* a leave dated outside his time opens the day's list, as on any day he is away; its Delete works, its Move is gone */
    const line = screen.getByTestId('daylist')
    expect([...line.querySelectorAll('button')].map(b => b.textContent)).not.toContain('Move')
    fireEvent.click([...line.querySelectorAll('button')].find(b => b.textContent === 'Delete')!)
    expect(bids(GAP)).toHaveLength(0)
  })

  it('D320: the permission on saving refuses his new bid there too, and lets him take his own away', () => {
    awayAndBack()
    signInAs('ranger')
    const war = getState().wars.find(w => w.period.days.some(d => d.date === GAP))!.period.id
    const bid = { id: 'n1', kind: 'request', code: 'LL', state: 'pending', placedBy: id, placedAt: Date.now() } as WarRec
    const env = (date: string, before: WarRec[], after: WarRec[]): CommitEnvelope => ({
      seq: 0, at: '', type: 'lw.edit', origin: 'user', scope: { module: 'lw', warId: war } as any,
      actor: { id: 'us', role: 'member', personId: id, session: {} },
      changes: [{ op: 'put', collection: 'lw.cell', id: `${war}:${id}:${date}`, before, after }],
    } as CommitEnvelope)
    expect(ownershipViolation(env(GAP, [], [bid]))).toMatch(/not open for bidding/)
    expect(ownershipViolation(env(GAP, [bid], []))).toBeNull()
    expect(ownershipViolation(env(BACK, [], [bid]))).toBeNull()
  })
})

describe('D320 — what the rule leaves as it was', () => {
  it('D1177: an admin still places leave on such a day', () => {
    awayAndBack()
    expect(canBidOn(id, GAP)).toBe(true)
    expect(setCell(id, GAP, 'LL')).toBe(true)
  })

  it('a day after his posting-out date, with no return, still takes his bid', () => {
    opened()
    expect(postOut(id, '2026-07-22', 'overseas')).toBe(true)
    signInAs('ranger')
    expect(canBidOn(id, '2026-07-24')).toBe(true)
    expect(setCell(id, '2026-07-24', 'LL')).toBe(true)
  })

  it('betweenStints: every gap, and never before his first stint, in one, or after his last', () => {
    const p = { from: '2026-05-01', to: '2026-06-30', past: [{ from: '2026-01-10', to: '2026-01-31' }, { from: '2026-03-01', to: '2026-03-31' }] } as unknown as Person
    const on = (d: string) => betweenStints(p, d)
    expect(['2026-02-01', '2026-02-28', '2026-04-01', '2026-04-30'].map(on)).toEqual([true, true, true, true])
    expect(['2026-01-09', '2026-01-10', '2026-01-31', '2026-03-15', '2026-05-01', '2026-06-30', '2026-07-01'].map(on))
      .toEqual([false, false, false, false, false, false, false])
    expect(betweenStints({ from: '2026-05-01', to: null } as unknown as Person, '2026-04-01')).toBe(false)
  })
})
