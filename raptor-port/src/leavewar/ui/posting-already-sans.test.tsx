/* [SANS-CHIP-ON-SANS] (his D2163, 17 Nov 26 — "the SANS chip is not offered for him"): a man who is already SANS on the
   day his posting starts is offered no "SANS" choice, on any of the three doors — the one-day sheet, his own Post out
   sheet and the drag window. "Already" is asked of the day, by the app's one dated question (engine/people.ts sansOn): a
   SANS date still ahead leaves the choice for a posting before it. Driven through the real sheets in the wired world. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend } from '../../engine/hooks'
import { PEOPLE, indexCallsigns, sansStart, sansStop } from '../../engine/people'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../../state/store'
import { accountsLoad, signIn, sessionFor } from '../../state/accounts'
import { getState, initStore as lwInitStore, setPeople, setShowSans } from '../state/store'
import { memoryBackend } from '../state/storage'
import { projectPeople } from '../state/raptorRoster'
import { postOut, wireLeaveWarSync } from '../sync'
import { setLwOnScreen } from '../state/screen'
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { more } from './more-testkit'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'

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
const openNew = (id: string, day: string) => {
  render(<Matrix />)
  fireEvent.click(screen.getByTestId(`cell-${id}-${day}`))
  fireEvent.click(more('bid-postout'))
  expect(boxValue(screen.getByTestId('po-date'))).toBe(day)
}
const openDrag = (id: string, from: string) => {
  const sel = { people: [id], from, to: from, cells: [{ personId: id, date: from }] }
  const onPostOut = vi.fn(() => undefined)
  render(<SelectSheet sel={sel as any} people={() => 'Hex'} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={onPostOut} onPostIn={() => undefined} />)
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
  it('a SANS date still ahead: offered for a posting before it, gone for one on or after it, as the date is picked (D2163)', () => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    expect(!!P(MAN).san, 'not SANS yet').toBe(false)
    openNew(MAN, '2026-07-18')
    expect(has('po-sans')).toBe(true)
    pickDate(screen.getByTestId('po-date'), '2026-07-22')
    expect(has('po-sans')).toBe(false)
    pickDate(screen.getByTestId('po-date'), '2026-07-21')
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
  it('SANS picked in the drag window, then the date moved onto a day he is SANS: no hidden choice is posted (D2163)', () => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    const posted = openDrag(MAN, '2026-07-18')
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-24')
    expect(has('sel-po-sans')).toBe(false)
    expect(screen.getByTestId('sel-po-line').textContent).toBe('On 24 Jul: off the manpower, nothing else.')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(posted).toHaveBeenCalledTimes(1)
    expect(posted.mock.calls[0] as unknown[]).toContain('none')
  })
  it('…and on the one-day sheet the same (D2163)', () => {
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
    openNew(MAN, '2026-07-18')
    fireEvent.click(screen.getByTestId('po-sans'))
    pickDate(screen.getByTestId('po-date'), '2026-07-24')
    expect(has('po-sans')).toBe(false)
    expect(screen.getByTestId('po-line').textContent).toBe('On 24 Jul: off the manpower, nothing else.')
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
