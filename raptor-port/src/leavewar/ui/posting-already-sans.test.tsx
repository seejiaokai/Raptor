/* [SANS-CHIP-ON-SANS] (his D2163, 17 Nov 26 — "the SANS chip is not offered for him"): a man who is already SANS on the
   day his posting starts is offered no "SANS" choice, on any of the three doors — the one-day sheet, his own Post out
   sheet and the drag window. "Already" is asked of the day, by the app's one dated question (engine/people.ts sansOn), and
   means by a tick or by a posting that has run: a day that is SANS only by a posting still waiting keeps the choice, since
   the new posting replaces that one. Driven through the real sheets in the wired world, and read at the saved posting. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend } from '../../engine/hooks'
import { PEOPLE, indexCallsigns, sansStart, sansStop } from '../../engine/people'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../../state/store'
import { accountsLoad, signIn, sessionFor } from '../../state/accounts'
import { updatePersonField } from '../../state/quals-write'
import { getState, initStore as lwInitStore, setPeople, setShowSans } from '../state/store'
import type { PostOutcome } from '../engine'
import { memoryBackend } from '../state/storage'
import { projectPeople } from '../state/raptorRoster'
import { postOut, wireLeaveWarSync } from '../sync'
import { setLwOnScreen } from '../state/screen'
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { more } from './more-testkit'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'

const mem: Record<string, string> = {}
let PEOPLE0 = ''
const P = (id: string): any => (PEOPLE as any)[id]
const MAN = 'rocky'                  // an ordinary aircrew man, not SANS

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  PEOPLE0 = JSON.stringify(PEOPLE)
})
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  resetSession(sessionFor(signIn('ad', 'a'))); raptorNotify()
  setLwOnScreen(true)
})
afterEach(() => { resetSession(null); vi.restoreAllMocks() })

/* a SANS man has a row on the war only while the admin shows SANS there ("+ SANS", D1221) — so this is his only way in */
const sansMan = () => {
  expect(setShowSans(true)).toBe(true)
  raptorNotify()
  const id = Object.keys(PEOPLE).find(k => P(k).san && !P(k).special && getState().people.some(x => x.id === k))
  if (!id) throw new Error('the demo has no SANS man on the war')
  return id
}
const has = (testid: string) => screen.queryByTestId(testid) !== null
const lit = (testid: string) => screen.queryByTestId(testid)?.getAttribute('aria-pressed') === 'true'
const openNew = (id: string, day: string) => {
  render(<Matrix />)
  fireEvent.click(screen.getByTestId(`cell-${id}-${day}`))
  fireEvent.click(more('bid-postout'))
  expect(boxValue(screen.getByTestId('po-date'))).toBe(day)
}
/* the drag window as the grid holds it: drawn again on every change of the war's (Matrix reads its version) */
type PostTo = (id: string, from: string, o: PostOutcome) => string | undefined
function Held({ sel, onPostOut }: { sel: any; onPostOut: PostTo }) {
  useVersion()
  return <SelectSheet sel={sel} people={() => 'Hex'} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={onPostOut} onPostIn={() => undefined} />
}
const openDrag = (id: string, from: string, save: PostTo = () => undefined) => {
  const sel = { people: [id], from, to: from, cells: [{ personId: id, date: from }] }
  const onPostOut = vi.fn(save)
  render(<Held sel={sel} onPostOut={onPostOut} />)
  fireEvent.click(screen.getByTestId('sel-more'))
  fireEvent.click(screen.getByTestId('sel-postout'))
  return onPostOut
}

describe('a man already SANS is offered no SANS posting (D2163)', () => {
  it('the one-day sheet opens for him, with Overseas Sqn and Delete and no SANS (D2163)', () => {
    openNew(sansMan(), '2026-07-20')
    expect(has('po-overseas')).toBe(true)
    expect(has('po-delete')).toBe(true)
    expect(has('po-sans'), 'no SANS for a SANS man').toBe(false)
  })
  it('his own Post out sheet, posted Overseas Sqn: no SANS either (D2163)', () => {
    const id = sansMan()
    expect(postOut(id, '2026-07-20', 'overseas')).toBe(true)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-07-25`))
    expect(has('postout-overseas')).toBe(true)
    expect(has('postout-sans')).toBe(false)
  })
  it('the drag window: no SANS either (D2163)', () => {
    openDrag(sansMan(), '2026-07-20')
    expect(has('sel-po-overseas')).toBe(true)
    expect(has('sel-po-sans')).toBe(false)
  })
  it('an aircrew man who is not SANS keeps the choice on each door (D2163, D294)', () => {
    openNew(MAN, '2026-07-20')
    expect(has('po-sans')).toBe(true)
    cleanup()
    openDrag(MAN, '2026-07-20')
    expect(has('sel-po-sans')).toBe(true)
    cleanup()
    expect(postOut(MAN, '2026-07-20', 'overseas')).toBe(true)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${MAN}-2026-07-25`))
    expect(has('postout-sans')).toBe(true)
  })
})

describe('"already SANS" is asked of the day the posting starts, never of the tick as it stands today (D2163, D2313, D2329)', () => {
  it('a dated tick, the one-day sheet: offered for a posting before it, gone for one on or after it, as the date is picked (D2163)', () => {
    sansStart(P(MAN), '2026-07-10')
    openNew(MAN, '2026-07-08')
    expect(has('po-sans')).toBe(true)
    pickDate(screen.getByTestId('po-date'), '2026-07-10')
    expect(has('po-sans')).toBe(false)
    pickDate(screen.getByTestId('po-date'), '2026-07-09')
    expect(has('po-sans')).toBe(true)
  })
  it('a tick with a date: a posting dated before it is offered SANS, one from it on is not (D2163, D2313)', () => {
    sansStart(P(MAN), '2026-07-10')
    openDrag(MAN, '2026-07-09')
    expect(has('sel-po-sans')).toBe(true)
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-10')
    expect(has('sel-po-sans')).toBe(false)
  })
  it('a tick taken off: he is offered SANS again from that day (D2163, D2313)', () => {
    sansStart(P(MAN), '2026-07-01'); sansStop(P(MAN), '2026-07-15')
    openDrag(MAN, '2026-07-14')
    expect(has('sel-po-sans')).toBe(false)
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-15')
    expect(has('sel-po-sans')).toBe(true)
  })
  it('SANS picked in the drag window, then the date moved onto a day he is SANS: no hidden choice is posted; back again, it is lit (D2163)', () => {
    sansStart(P(MAN), '2026-07-10')
    const posted = openDrag(MAN, '2026-07-08')
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-12')
    expect(has('sel-po-sans')).toBe(false)
    expect(screen.getByTestId('sel-po-line').textContent).toBe('On 12 Jul: off the manpower, nothing else.')
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-09')
    expect(lit('sel-po-sans'), 'he picked it').toBe(true)
    expect(screen.getByTestId('sel-po-line').textContent).toBe('On 9 Jul: becomes SANS.')
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-12')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(posted).toHaveBeenCalledTimes(1)
    expect(posted.mock.calls[0] as unknown[]).toEqual([MAN, '2026-07-12', 'none'])
  })
  it('…and on the one-day sheet the same (D2163)', () => {
    sansStart(P(MAN), '2026-07-10')
    openNew(MAN, '2026-07-08')
    fireEvent.click(screen.getByTestId('po-sans'))
    pickDate(screen.getByTestId('po-date'), '2026-07-12')
    expect(has('po-sans')).toBe(false)
    expect(screen.getByTestId('po-line').textContent).toBe('On 12 Jul: off the manpower, nothing else.')
    pickDate(screen.getByTestId('po-date'), '2026-07-09')
    expect(lit('po-sans'), 'he picked it').toBe(true)
    expect(screen.getByTestId('po-line').textContent).toBe('On 9 Jul: becomes SANS.')
  })
})

/* A SANS POSTING STILL WAITING, MOVED LATER THROUGH A NEW ONE (the walk of 23 Dec 26): he reads as SANS on the new day only
   by the posting this very press replaces, so the choice stays, and stays picked — it used to vanish, and "Post out" wrote
   over his SANS posting with one of no kind. Read at the saved posting, and on the day itself. */
describe('a SANS posting not yet run never hides the choice from the posting that replaces it (D2163, D2329)', () => {
  const savedSans = (day: string) => {
    expect(getState().postOuts[MAN]).toMatchObject({ to: `2026-07-${+day.slice(8) - 1}`, poOutcome: 'sans' })
    expect(!!P(MAN).san, 'not before its day').toBe(false)
    vi.setSystemTime(new Date(2026, 6, +day.slice(8), 9, 0, 0)); act(() => raptorNotify())
    expect(P(MAN).san, 'SANS once the day comes').toBe(true)
  }
  it.each(['2026-07-22', '2026-07-23', '2026-07-24'])('the one-day sheet, opened before it, SANS picked, PO from %s: saved as SANS, and SANS he becomes', day => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    openNew(MAN, '2026-07-18')
    fireEvent.click(screen.getByTestId('po-sans'))
    pickDate(screen.getByTestId('po-date'), day)
    expect(lit('po-sans')).toBe(true)
    expect(screen.getByTestId('po-line').textContent).toBe(`On ${+day.slice(8)} Jul: becomes SANS.`)
    fireEvent.click(screen.getByTestId('po-confirm'))
    savedSans(day)
  })
  it.each(['2026-07-22', '2026-07-23', '2026-07-24'])('the drag window the same, PO from %s', day => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    openDrag(MAN, '2026-07-18', (pid, from, o) => (postOut(pid, from, o) ? undefined : 'refused'))
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    pickDate(screen.getByTestId('sel-po-date'), day)
    expect(lit('sel-po-sans')).toBe(true)
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    savedSans(day)
  })
  it('once that posting has run he is SANS, and the choice is gone', () => {
    expect(setShowSans(true)).toBe(true)
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    vi.setSystemTime(new Date(2026, 6, 23, 9, 0, 0)); raptorNotify()
    openDrag(MAN, '2026-07-24')
    expect(has('sel-po-sans')).toBe(false)
  })
})

/* HE IS TICKED SANS ON QUALS WHILE THE WINDOW STANDS OPEN with SANS picked: the choice goes, and everything the window says
   and saves goes with it — it used to keep the line "becomes SANS" and save it. */
describe('a SANS choice no longer offered is neither said nor saved (D2163)', () => {
  const tickOnQuals = () => act(() => { expect(updatePersonField(MAN, { tick: 'san' })).toBe(null); raptorNotify() })
  it('the one-day sheet', () => {
    expect(setShowSans(true)).toBe(true)
    openNew(MAN, '2026-07-20')
    fireEvent.click(screen.getByTestId('po-sans'))
    tickOnQuals()
    expect(has('po-sans')).toBe(false)
    expect(screen.getByTestId('po-line').textContent).toBe('On 20 Jul: off the manpower, nothing else.')
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-19' })
    expect(getState().postOuts[MAN]!.poOutcome ?? 'none').toBe('none')
  })
  it('the drag window', () => {
    expect(setShowSans(true)).toBe(true)
    openDrag(MAN, '2026-07-20', (pid, from, o) => (postOut(pid, from, o) ? undefined : 'refused'))
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    tickOnQuals()
    expect(has('sel-po-sans')).toBe(false)
    expect(screen.getByTestId('sel-po-line').textContent).toBe('On 20 Jul: off the manpower, nothing else.')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-19' })
    expect(getState().postOuts[MAN]!.poOutcome ?? 'none').toBe('none')
  })
})

describe('a posting stored on him that IS SANS still opens and reads (D2163)', () => {
  const struck = () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${MAN}-2026-07-25`))
    expect(screen.getByTestId('postout-sheet')).toBeTruthy()
    expect(screen.getByTestId('postout-sans').getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByTestId('postout-line').textContent).toBe('On 22 Jul: becomes SANS.')
    expect(has('postout-undo')).toBe(true)
  }
  it('before its date: SANS stands lit, its line and Undo with it (D2163)', () => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    struck()
  })
  it('after it has run, SANS off the war: the same (D2163)', () => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    vi.setSystemTime(new Date(2026, 6, 23, 9, 0, 0)); raptorNotify()
    expect(P(MAN).san, 'the posting has run').toBe(true)
    struck()
  })
})
