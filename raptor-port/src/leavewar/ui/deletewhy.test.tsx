// @vitest-environment jsdom
/* A DELETE OR A REFUSE THAT LEAVES A LEAVE SAYS WHY, AND A WINDOW NEVER CLOSES ON A SAVE THAT WAS REFUSED (round 15, stage
   R8b; the six reads' rows 14 and 20). The dragged block said "already decided, or filed on the Inputs page" of a leave
   that stayed because its week's saved copy cannot be read (D4273); the leave's own window closed as though it had worked. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, signInAs } from '../../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../../command'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { leaveInputsAt } from '../sync'
import { placeApproved, recordsAt, setCell } from '../state/store'
import { BidPicker } from './BidPicker'
import { tapClock } from './secondtap'
import { SelectSheet } from './SelectSheet'

useMsqWorld()
const P = 'bane', SUN = '2026-07-26', M = '2026-07-20', T = '2026-07-21'
const at = (...d: string[]) => d.map(date => ({ personId: P, date }))
const war = (d: string) => leaveInputsAt(P, d).filter(r => r.lw).map(r => String(r.type)).sort()
const said = () => ['sel-blocked', 'sel-note'].map(t => screen.queryByTestId(t)?.textContent ?? '').join(' ').trim()
const damaged: string[] = []
const damage = (week: string) => { damaged.push(week); stashPut(week, '{"unreadable":true}') }
afterEach(() => { cleanup(); vi.restoreAllMocks(); for (const w of damaged.splice(0)) stashDrop(w); setConflictChecker(null) })

function dragged(...days: string[]) {
  const onClose = vi.fn(), onDone = vi.fn()
  let now = 0
  vi.spyOn(tapClock, 'now').mockImplementation(() => (now += 1000))
  render(<SelectSheet sel={{ people: [P], from: days[0]!, to: days[days.length - 1]!, cells: at(...days) }} role="admin" canDecide people={() => 'Ranger'} onClose={onClose} onDone={onDone} onMove={() => {}} />)
  const tap = (t: string) => fireEvent.click(screen.getByTestId(`sel-${t}`))
  return { onClose, onDone, tap, del: () => { tap('delete'); tap('delete') } }
}

describe('row 14: the dragged block', () => {
  it('Delete over a leave in a damaged week names the week, and nothing is said to be filed elsewhere', () => {
    signInAs('saber')
    expect(placeApproved(at(M, T), 'LL').approved).toBe(2)
    damage('20/07/2026')
    dragged(M, T).del()
    expect(war(M)).toEqual(['LL'])
    expect(said()).toContain('Blocked: the saved copy of the week of 20 Jul')
    expect(said()).not.toContain('Inputs page')
  })
  it('Refuse there with nothing typed says the same', () => {
    signInAs('saber')
    expect(placeApproved(at(M, T), 'LL').approved).toBe(2)
    damage('20/07/2026')
    dragged(M, T).tap('refuse')
    expect(war(M)).toEqual(['LL'])
    expect(said()).toContain('Blocked: the saved copy of the week of 20 Jul')
  })
  /* Sunday 26 Jul: the afternoon a leave of its own, the morning part of one that runs into the damaged week of 27 Jul */
  const sunday = () => {
    signInAs('saber')
    expect(placeApproved(at(SUN, '2026-07-27'), '*LL', { remarks: 'Trip' }).approved).toBe(2)
    expect(placeApproved(at(SUN), 'OL*', { remarks: 'Wed' }).approved).toBe(1)
    damage('27/07/2026')
  }
  it('Delete that takes one half and leaves the other names the week the other runs into', () => {
    sunday()
    dragged(SUN).del()
    expect(war(SUN)).toHaveLength(1)
    expect(said()).toMatch(/^Only part was deleted\. Some leave is still there: the saved copy of the week of 27 Jul/)
  })
  it('…and so does Refuse', () => {
    sunday()
    dragged(SUN).tap('refuse')
    expect(war(SUN)).toHaveLength(1)
    expect(said()).toMatch(/^Only part was changed\. Some leave is still as it was: the saved copy of the week of 27 Jul/)
  })
  it('a day that went and one that stayed are told apart, an empty day not at all', () => {
    signInAs('saber')
    expect(placeApproved(at(M), 'LL').approved).toBe(1)
    expect(setCell(P, '2026-07-28', 'OL')).toBe(true)
    damage('20/07/2026')
    dragged(M, '2026-07-28', '2026-07-29').del()
    expect(said()).toMatch(/^1 deleted\. 1 not deleted: the saved copy of the week of 20 Jul[^.]*\.$/)
  })
})

/* D4410: the drag window counts leaves, never days — a morning and an afternoon of one day are two, as the live app says */
describe('D4410 the line after Approve or Refuse counts leaves', () => {
  it.each(['approve', 'refuse'])('%s over a day of a pending morning and a pending afternoon, and an empty day', button => {
    signInAs('saber')
    expect(setCell(P, M, '*LL')).toBe(true)
    expect(setCell(P, M, 'OL*')).toBe(true)
    dragged(M, T).tap(button)
    expect(said()).toBe('2 decided. 1 skipped (no bid, or filed on the Inputs page).')
  })
})

describe('row 14: the leave’s own window', () => {
  const open = (dates: string[], current: string) => {
    const close = vi.fn(), wrote = vi.fn()
    render(<BidPicker callsign="Ranger" personId={P} date={dates[0]!} dates={dates} current={current} onClose={close} onWrote={wrote} />)
    fireEvent.click(screen.getByTestId('bid-clear'))
    return { close, wrote, note: () => screen.queryByTestId('span-note')?.textContent ?? '' }
  }
  it('one day and the whole leave, nothing gone: the week is named as the drag window names it', () => {
    signInAs('saber')
    expect(placeApproved(at(M), 'LL').approved).toBe(1)
    damage('20/07/2026')
    const one = open([M], 'LL')
    expect(one.close).not.toHaveBeenCalled()
    expect(one.note()).toContain('Blocked: the saved copy of the week of 20 Jul')
    cleanup()
    stashDrop('20/07/2026')
    expect(placeApproved(at(T), 'LL').approved).toBe(1)
    damage('20/07/2026')
    const all = open([M, T], 'LL')
    expect(all.close).not.toHaveBeenCalled()
    expect(all.note()).toContain('Blocked: the saved copy of the week of 20 Jul')
  })
  it('one half goes and the other stays for the next week: the window stays and says so', () => {
    signInAs('saber')
    expect(placeApproved(at(SUN, '2026-07-27'), '*LL', { remarks: 'Trip' }).approved).toBe(2)
    expect(setCell(P, SUN, 'OL*')).toBe(true)
    damage('27/07/2026')
    const w = open([SUN], 'OL*')
    expect([war(SUN), recordsAt(P, SUN).length]).toEqual([['LL'], 0])
    expect(w.wrote).toHaveBeenCalledTimes(1)
    expect(w.close).not.toHaveBeenCalled()
    expect(w.note()).toMatch(/^Only part was deleted\. Some leave is still there: the saved copy of the week of 27 Jul/)
  })
})

describe('row 20: the leave’s own window stays open on a refused save, and says so', () => {
  const stop = () => setConflictChecker(() => (/^lw\./.test(String(activeEnvelope()?.type)) ? 'conflict' : null))
  const open = (dates: string[], current: string) => {
    const close = vi.fn(), wrote = vi.fn()
    render(<BidPicker callsign="Ranger" personId={P} date={dates[0]!} dates={dates} current={current} onClose={close} onWrote={wrote} />)
    return { close, wrote }
  }
  it('Delete on "All", then the day alone', () => {
    signInAs('saber')
    expect(placeApproved(at(M, T), 'LL').approved).toBe(2)
    stop()
    const { close, wrote } = open([M, T], 'LL')
    fireEvent.click(screen.getByTestId('bid-clear'))
    expect(war(M)).toEqual(['LL'])
    expect([wrote.mock.calls.length, close.mock.calls.length]).toEqual([0, 0])
    expect(document.querySelector('.bidsheet .bp-blocked')?.textContent).toContain('Blocked: ')
  })
  it('Delete on a one-day bid', () => {
    signInAs('saber')
    expect(setCell(P, M, 'LL')).toBe(true)
    stop()
    const { close, wrote } = open([M], 'LL')
    fireEvent.click(screen.getByTestId('bid-clear'))
    expect(recordsAt(P, M)).toHaveLength(1)
    expect([wrote.mock.calls.length, close.mock.calls.length]).toEqual([0, 0])
    expect(document.querySelector('.bidsheet .bp-blocked')?.textContent).toContain('Blocked: ')
  })
})

describe('the leave’s own window, by its looks (D1668) and its Refuse (D4273)', () => {
  const open = (dates: string[], current: string, decide?: 'approved' | 'pending') => {
    const close = vi.fn()
    render(<BidPicker callsign="Ranger" personId={P} date={dates[0]!} dates={dates} current={current} decide={decide && { state: decide }} onClose={close} />)
    return { close, tap: (t: string) => fireEvent.click(screen.getByTestId(t)) }
  }
  const grey = () => [...document.querySelectorAll('.bidsheet .bp-blocked')].map(n => [n.querySelector('b')?.textContent, !!n.querySelector('.bk-sign')])
  for (const [name, days] of [['one day', [M]], ['the whole leave', [M, T]]] as const)
    it(`${name}: Delete, then Refuse, in a damaged week: one grey note, naming the week`, () => {
      signInAs('saber')
      expect(placeApproved(at(...days), 'LL').approved).toBe(days.length)
      damage('20/07/2026')
      const { close, tap } = open([...days], 'LL', 'approved')
      tap('bid-clear')
      expect(grey()).toEqual([['Blocked:', true]])
      tap('decide-refuse')
      expect(grey()).toEqual([['Blocked:', true]])
      expect(screen.queryByTestId('span-note')).toBeNull()
      expect(screen.getByTestId('shift-problem').textContent).toContain('Blocked: the saved copy of the week of 20 Jul')
      tap('bid-clear')
      expect(screen.queryByTestId('shift-problem')).toBeNull()
      expect(grey()).toEqual([['Blocked:', true]])
      expect([war(M), close.mock.calls.length]).toEqual([['LL'], 0])
    })
})

describe('row 31: the drag window with Auto-approve', () => {
  it('a waiting bid it could not approve is not said to be written', () => {
    signInAs('saber')
    expect(setCell(P, M, 'LL')).toBe(true)
    expect(placeApproved(at(T), 'OL').approved).toBe(1)
    damage('20/07/2026')
    const { tap, onDone } = dragged(M, T)
    if (screen.getByTestId('sel-approve-tick').getAttribute('aria-checked') !== 'true') tap('approve-tick')
    tap('LL')
    expect(onDone).not.toHaveBeenCalled()
    expect(said()).toMatch(/^1 skipped: [^.]*\. 1 day kept pending — /)
  })
})
