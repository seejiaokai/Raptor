import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { setLwOnScreen } from '../state/screen'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { tapClock } from './secondtap'
import { closeDates, getState, initStore, setCell, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { SelectSheet } from './SelectSheet'
import { skipWhy } from './bidskip'
import type { Selection } from './select'
import { more } from './more-testkit'   // round 3: the three behind the ⋯ (D1326)

// The batched selection sheet (owner, 27 Aug 26). The DRAG that opens it needs
// a real browser and is covered by e2e; here the sheet is rendered directly to
// pin that its chips drive the batch store writers with the right guards.

const cell = (person: string, date: string) => ({ personId: person, date })
const rampTwo: Selection = {
  people: ['ramp'],
  from: '2026-01-06',
  to: '2026-01-07',
  cells: [cell('ramp', '2026-01-06'), cell('ramp', '2026-01-07')],
}
const noop = () => {}
const mount = (sel: Selection, props: Partial<Parameters<typeof SelectSheet>[0]> = {}) =>
  render(
    <SelectSheet
      sel={sel}
      people={id => id}
      role="admin"
      canDecide={false}
      onDone={noop}
      onMove={noop}
      onClose={noop}
      {...props}
    />,
  )

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })

describe('the selection sheet', () => {
  it('fills one code across the whole selection', () => {
    const onDone = vi.fn()
    mount(rampTwo, { onDone })
    fireEvent.click(screen.getByTestId('sel-LL'))
    expect(getState().grid.ramp['2026-01-06']).toBe('LL')
    expect(getState().grid.ramp['2026-01-07']).toBe('LL')
    expect(onDone).toHaveBeenCalledWith(true)
  })

  it('the portion rides the fill — a morning writes the *LL half', () => {
    mount(rampTwo)
    fireEvent.click(screen.getByTestId('sel-portion-am'))
    fireEvent.click(screen.getByTestId('sel-LL'))
    expect(getState().grid.ramp['2026-01-06']).toBe('*LL')
  })

  /* M1's code read (L2 / F4): the reason is true for whoever reads it */
  it('names why days were skipped, as true for an admin, a member and a delete', () => {
    expect(skipWhy('written', 'member')).toBe('closed for bidding, before today, or already holding leave or a medical')
    expect(skipWhy('written', 'admin')).toBe('already holding leave or a medical')
    expect(skipWhy('deleted', 'member')).toBe('already decided, or filed on the Inputs page')
    expect(skipWhy('cleared', 'admin')).toBe('already decided, or filed on the Inputs page')
  })

  it('reports a partial write and keeps the sheet up', () => {
    const onDone = vi.fn()
    // tata carries a Raptor-owned OIL on 2026-01-09 (seed) — it must skip
    const sel: Selection = {
      people: ['tata'], from: '2026-01-08', to: '2026-01-09',
      cells: [cell('tata', '2026-01-08'), cell('tata', '2026-01-09')],
    }
    mount(sel, { onDone })
    fireEvent.click(screen.getByTestId('sel-LL'))
    expect(screen.getByTestId('sel-note').textContent).toMatch(/1 written\. 1 skipped/)
    expect(getState().grid.tata['2026-01-09']).toBe('OIL')
  })

  it('delete confirms on a second tap (no undo here)', () => {
    setCell('ramp', '2026-01-06', 'LL')
    setCell('ramp', '2026-01-07', 'LL')
    const onDone = vi.fn()
    mount(rampTwo, { onDone })
    const clock = vi.spyOn(tapClock, 'now').mockReturnValueOnce(0).mockReturnValueOnce(600)
    fireEvent.click(screen.getByTestId('sel-delete'))
    expect(screen.getByTestId('sel-delete').textContent).toContain('sure')
    expect(getState().grid.ramp['2026-01-06']).toBe('LL') // not yet
    fireEvent.click(screen.getByTestId('sel-delete'))
    clock.mockRestore()
    expect(getState().grid.ramp?.['2026-01-06']).toBeUndefined()
    expect(onDone).toHaveBeenCalled()
  })

  it('offers Decide only when told to, and it batch-approves', () => {
    setCell('ramp', '2026-01-06', 'LL')
    setCell('ramp', '2026-01-07', 'LL')
    expect(screen.queryByTestId('sel-approve')).toBeNull() // canDecide false by default
    // the store itself refuses a decision unless an admin holds it (canDecide —
    // at any time since the stages went, D1177); the dates closed as well, the
    // old closed stage's translation
    setRole('admin'); closeDates('2026-01-01', '2026-12-31')
    mount(rampTwo, { canDecide: true })
    fireEvent.click(screen.getByTestId('sel-approve'))
    expect(getState().states.ramp['2026-01-06'].state).toBe('approved')
    expect(getState().states.ramp['2026-01-07'].state).toBe('approved')
  })

  /* WAS "the acknowledge decision uses the app word — Ack". Ack is gone (D1158, 21 Oct 26): the drag-selection's
     Decide row is Approve · Refuse, the same as the one-day window's, and nothing records "seen". */
  /* since round 3 Decide is drawn only where the days hold a bid (round3.test.tsx) — this test's days get one first */
  it('the Decide row is Approve · Refuse — no Ack (D1158)', () => {
    setCell('ramp', '2026-01-06', 'LL')
    mount(rampTwo, { canDecide: true })
    expect(screen.queryByTestId('sel-pending')).toBeNull()
    const row = screen.getByTestId('sel-approve').closest('.bidsheet-row')!
    expect([...row.querySelectorAll('button.approve, button.refuse')].map(b => b.textContent)).toEqual(['Approve', 'Refuse'])
    /* each its drawn tick or cross before its word, and never ringed or grey — a picked range is never one decided state
       (his D2881) */
    expect([...row.querySelectorAll('button.approve, button.refuse')].map(b => b.querySelector('svg.dec-ic')?.getAttribute('data-mark'))).toEqual(['approve', 'refuse'])
    for (const b of row.querySelectorAll('button.approve, button.refuse')) expect(b.className).not.toMatch(/dec-ring|dec-off/)
  })

  it('no Medical row for anyone, and no Decide row for a member', () => {
    // Medical is member-filed only now (owner, 13 Sep 26) — the batch sheet
    // never offers it, for admin or member.
    setRole('member')
    mount(rampTwo, { role: 'member', canDecide: false })
    expect(screen.queryByTestId('sel-OML')).toBeNull()
    expect(screen.queryByTestId('sel-approve')).toBeNull()
    expect(screen.getByTestId('sel-LL')).toBeTruthy() // but can still fill
  })

  it('hides Delete and Move when the box holds no movable bid (Fill-only)', () => {
    // rampTwo's cells are empty here — nothing to delete or move
    mount(rampTwo)
    expect(screen.queryByTestId('sel-delete')).toBeNull()
    expect(screen.queryByTestId('sel-move')).toBeNull()
    expect(screen.getByTestId('sel-LL')).toBeTruthy() // Fill still offered
  })

  it('shows Delete and Move once the box holds a movable bid', () => {
    setCell('ramp', '2026-01-06', 'LL')   // one input inside the box
    mount(rampTwo)
    expect(screen.getByTestId('sel-delete')).toBeTruthy()
    expect(screen.getByTestId('sel-move')).toBeTruthy()
  })

  it('offers Post-out only for a single-person selection', () => {
    const onPostOut = vi.fn()
    mount(rampTwo, { onPostOut })
    expect(more('sel-postout')).toBeTruthy()
    const twoPeople: Selection = {
      people: ['ramp', 'dusk'], from: '2026-01-06', to: '2026-01-06',
      cells: [cell('ramp', '2026-01-06'), cell('dusk', '2026-01-06')],
    }
    mount(twoPeople, { onPostOut })
    /* both mounts draw a ⋯ since D1356 (it holds Other for an admin); Post out stays the one man's */
    const mores = screen.queryAllByTestId('sel-more')
    expect(mores).toHaveLength(2)
    fireEvent.click(mores[1]!)
    expect(screen.getAllByTestId('sel-more-menu').some(m => !m.querySelector('[data-testid="sel-postout"]'))).toBe(true)
  })
})

/* [LW-DRAG-MORE-MENU] (his report, 26 Oct 26 — "Doesn't show post in"): the drag window's ⋯ carried Post out but not its
   twin, Post in, which the one-day window's ⋯ holds beside it (his D1326). For one man, an admin's, dated from the drag's
   first day; refused, the window stays and says why, as Post out's does. */
describe('the drag window posts one man in', () => {
  it('offers Post in beside Post out for one man, dated from the drag’s first day, and posts him in', () => {
    const onPostIn = vi.fn(() => undefined)
    const onDone = vi.fn()
    mount(rampTwo, { onPostOut: vi.fn(), onPostIn, onDone })
    const pi = more('sel-postin')
    expect(pi?.textContent).toBe('Post in')
    fireEvent.click(pi!)
    expect(boxValue(screen.getByTestId('sel-pi-date'))).toBe('2026-01-06')
    fireEvent.click(screen.getByTestId('sel-pi-confirm'))
    expect(onPostIn).toHaveBeenCalledWith('ramp', '2026-01-06')
    expect(onDone).toHaveBeenCalledWith(true)
  })
  it('not across several men, and not for a member', () => {
    const twoPeople: Selection = {
      people: ['ramp', 'dusk'], from: '2026-01-06', to: '2026-01-06',
      cells: [cell('ramp', '2026-01-06'), cell('dusk', '2026-01-06')],
    }
    mount(twoPeople, { onPostIn: vi.fn() })
    fireEvent.click(screen.getByTestId('sel-more'))
    expect(screen.queryByTestId('sel-postin')).toBeNull()
    cleanup()
    mount(rampTwo, { onPostIn: vi.fn(), role: 'member' })
    fireEvent.click(screen.getByTestId('sel-more'))
    expect(screen.queryByTestId('sel-postin')).toBeNull()
  })
  it('a refused posting in keeps the window and says why', () => {
    const onDone = vi.fn()
    mount(rampTwo, { onPostIn: () => 'Ramp is already in the squadron on that day', onDone })
    fireEvent.click(more('sel-postin')!)
    fireEvent.click(screen.getByTestId('sel-pi-confirm'))
    expect(screen.getByTestId('sel-note').textContent).toContain('already in the squadron')
    expect(onDone).not.toHaveBeenCalled()
  })
})

/* THE DRAG-SELECTION'S POST OUT SAYS WHY IT WAS REFUSED (AB5, 26 Sep 26): its confirm called onDone(true) whatever
   the store answered, so a posting that would close before it opens vanished with the sheet. */
describe('a refused post-out on the selection sheet', () => {
  it('keeps the sheet open with the reason, and reports nothing done', () => {
    const onDone = vi.fn()
    const onPostOut = vi.fn(() => 'Posted in on 10 Jan 26 — the post-out has to be after that day.')
    mount(rampTwo, { onDone, onPostOut })
    fireEvent.click(more('sel-postout'))
    /* the date is picked on the app's own calendar ([ONE-DATE-CALENDAR], D796) — and is the date the posting is asked for */
    pickDate(screen.getByTestId('sel-po-date'), '2026-01-05')
    expect(boxValue(screen.getByTestId('sel-po-date'))).toBe('2026-01-05')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(onPostOut).toHaveBeenCalledWith('ramp', '2026-01-05', 'overseas', expect.any(Function))
    expect(onDone).not.toHaveBeenCalled()
    expect(screen.getByTestId('sel-note').textContent).toMatch(/the post-out has to be after that day/)
  })
})

/* A DRAG THAT WOULD TAKE SOMEONE BELOW ZERO ASKS ONCE FIRST, AS A ONE-DAY BID DOES (his ruling D418, 29 Sep 26 — "Drag
   asks too"). Before, a three-day drag of CCL from a balance of 0 wrote -3 with no word. The sheet asks the matrix what
   each man's balance would read (`wouldLeave`, the one-day sheet's own question) — stubbed here to a plain count so the
   test is about the ASK; the count itself is pinned in state/balanceafter.test.ts and charge.test.ts (withFill), the wiring in the e2e. */
describe('the ask before a drag takes anyone below zero (D418)', () => {
  const zero = (balances: Record<string, number>) =>
    (pid: string, dates: readonly string[], code: string) =>
      code.replace(/\*/g, '') === 'CCL' ? { counter: 'ccl' as const, before: balances[pid] ?? 0, after: (balances[pid] ?? 0) - dates.length } : null
  const two: Selection = {
    people: ['ramp', 'tata'], from: '2026-01-06', to: '2026-01-07',
    cells: [cell('ramp', '2026-01-06'), cell('ramp', '2026-01-07'), cell('tata', '2026-01-06'), cell('tata', '2026-01-07')],
  }

  it('the first tap only asks, naming the man and the figure; the same leave again writes', () => {
    const onDone = vi.fn()
    mount(rampTwo, { onDone, wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.getByTestId('sel-note').textContent).toBe('That takes ramp to −2 CCL. Tap the same leave again to go ahead.')
    expect(getState().grid.ramp?.['2026-01-06']).toBeUndefined()
    expect(onDone).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(getState().grid.ramp['2026-01-06']).toBe('CCL')
    expect(getState().grid.ramp['2026-01-07']).toBe('CCL')
    expect(onDone).toHaveBeenCalledWith(true)
  })

  it('[LW-ARMS-PAGE-LEAVE-REST] the below-zero ask is taken back when the Leave War leaves the screen: the same leave again asks again', () => {
    setLwOnScreen(true)
    mount(rampTwo, { wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.getByTestId('sel-note').textContent).toMatch(/Tap the same leave again/)
    act(() => setLwOnScreen(false))                                  // another page in front
    act(() => setLwOnScreen(true))                                   // and back
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(getState().grid.ramp?.['2026-01-06'], 'asked again, nothing written').toBeUndefined()
  })
  it('a block of several men asks ONCE, naming only those it takes below zero', () => {
    mount(two, { wouldLeave: zero({ ramp: 0, tata: 5 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.getByTestId('sel-note').textContent).toBe('That takes ramp to −2 CCL. Tap the same leave again to go ahead.')
    cleanup()
    mount(two, { wouldLeave: zero({ ramp: 0, tata: 1 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.getByTestId('sel-note').textContent).toBe('That takes ramp to −2 CCL and tata to −1 CCL. Tap the same leave again to go ahead.')
  })

  it('a different leave or half asks afresh; a fill that stays at or above zero never asks', () => {
    mount(rampTwo, { wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    fireEvent.click(screen.getByTestId('sel-portion-am'))
    fireEvent.click(screen.getByTestId('sel-CCL'))           // *CCL is another code: it asks again
    expect(getState().grid.ramp?.['2026-01-06']).toBeUndefined()
    expect(screen.getByTestId('sel-note').textContent).toContain('Tap the same leave again')
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(getState().grid.ramp['2026-01-06']).toBe('*CCL')
  })

  it('a fill that leaves the balance at zero or above writes at once', () => {
    mount(rampTwo, { wouldLeave: zero({ ramp: 2 }) })          // 2 − 2 = 0: not below zero
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.queryByTestId('sel-note')).toBeNull()
    expect(getState().grid.ramp['2026-01-07']).toBe('CCL')
  })

  it('Delete after the ask drops it — the leave tapped next asks again', () => {
    setCell('ramp', '2026-01-06', 'LL')
    mount(rampTwo, { wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    fireEvent.click(screen.getByTestId('sel-delete'))           // arms Delete, and the leave's ask is dropped
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.getByTestId('sel-note').textContent).toContain('Tap the same leave again')
    expect(getState().grid.ramp['2026-01-07']).toBeUndefined()
  })

  it('How much changed away and back drops the ask — the leave asks again (Astra F2)', () => {
    mount(rampTwo, { wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    fireEvent.click(screen.getByTestId('sel-portion-am'))
    fireEvent.click(screen.getByTestId('sel-portion-full'))
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(getState().grid.ramp?.['2026-01-06']).toBeUndefined()
    expect(screen.getByTestId('sel-note').textContent).toContain('Tap the same leave again')
  })

  it('a Decide between the ask and the leave drops the ask (Astra F2)', () => {
    setCell('ramp', '2026-01-06', 'LL')
    setRole('admin'); closeDates('2026-01-01', '2026-12-31')
    mount(rampTwo, { canDecide: true, wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    fireEvent.click(screen.getByTestId('sel-refuse'))                // refuse the one bid (Ack, here before, is gone — D1158) — a partial decision keeps the sheet
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(getState().grid.ramp['2026-01-07']).toBeUndefined()
    /* the bid just refused is one this CCL would replace, so the ask is the one combined line (his D4112, 15 Dec 26) */
    expect(screen.getByTestId('sel-note').textContent).toBe('That takes ramp to −2 CCL and replaces his refused LL on Tue 6 Jan only. Tap CCL again to go ahead.')
  })

  it('a man already below zero whom the fill costs nothing is not asked about (Astra F4)', () => {
    // the stub for a fill that spends nothing: before = after, both in the red
    const flat = () => ({ counter: 'ccl' as const, before: -2, after: -2 })
    mount(rampTwo, { wouldLeave: flat })
    fireEvent.click(screen.getByTestId('sel-CCL'))
    expect(screen.queryByTestId('sel-note')).toBeNull()
    expect(getState().grid.ramp['2026-01-06']).toBe('CCL')
  })

  it('leave that spends nothing never asks', () => {
    mount(rampTwo, { wouldLeave: zero({ ramp: 0 }) })
    fireEvent.click(screen.getByTestId('sel-LL'))               // the stub spends nothing for LL
    expect(screen.queryByTestId('sel-note')).toBeNull()
    expect(getState().grid.ramp['2026-01-06']).toBe('LL')
  })
})
