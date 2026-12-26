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
import { deletePerson } from '../../state/person-delete'
import { getState, initStore as lwInitStore, recordsAt, setCell, setPeople, setShowSans } from '../state/store'
import type { PostOutcome, RequestRec } from '../engine'
import { memoryBackend } from '../state/storage'
import { projectPeople } from '../state/raptorRoster'
import { archivePerson, postOut, undoPostOut, wireLeaveWarSync } from '../sync'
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
const origEFP = document.elementFromPoint
afterEach(() => { document.elementFromPoint = origEFP; resetSession(null); vi.restoreAllMocks() })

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
const dim = (stem: 'po' | 'sel-po') => (screen.getByTestId(`${stem}-confirm`) as HTMLButtonElement).disabled
/* SANS withdrawn with SANS picked: no choice lit, no line saying what would happen, the button dim (D4439) */
const nothingPicked = (stem: 'po' | 'sel-po') => {
  expect(has(`${stem}-sans`)).toBe(false)
  expect(lit(`${stem}-overseas`), 'never Overseas Sqn by itself').toBe(false)
  expect(lit(`${stem}-delete`)).toBe(false)
  expect(has(`${stem}-line`), 'no line for a posting nobody chose').toBe(false)
  expect(dim(stem)).toBe(true)
}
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
  it('SANS picked in the drag window, then the date moved onto a day he is SANS: nothing is picked and it cannot be posted; back again, SANS is lit (D2163, D4439)', () => {
    sansStart(P(MAN), '2026-07-10')
    const posted = openDrag(MAN, '2026-07-08')
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-12')
    nothingPicked('sel-po')
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-09')
    expect(lit('sel-po-sans'), 'he picked it').toBe(true)
    expect(screen.getByTestId('sel-po-line').textContent).toBe('On 9 Jul: becomes SANS.')
    expect(dim('sel-po')).toBe(false)
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-12')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(posted, 'nothing picked, nothing posted').not.toHaveBeenCalled()
    /* …until he chooses: then that choice, and no other, is what is posted */
    fireEvent.click(screen.getByTestId('sel-po-overseas'))
    expect(lit('sel-po-overseas')).toBe(true)
    expect(dim('sel-po')).toBe(false)
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(posted).toHaveBeenCalledTimes(1)
    expect((posted.mock.calls[0] as unknown[]).slice(0, 3)).toEqual([MAN, '2026-07-12', 'overseas'])
  })
  it('…and on the one-day sheet the same (D2163, D4439)', () => {
    sansStart(P(MAN), '2026-07-10')
    openNew(MAN, '2026-07-08')
    fireEvent.click(screen.getByTestId('po-sans'))
    pickDate(screen.getByTestId('po-date'), '2026-07-12')
    nothingPicked('po')
    pickDate(screen.getByTestId('po-date'), '2026-07-09')
    expect(lit('po-sans'), 'he picked it').toBe(true)
    expect(screen.getByTestId('po-line').textContent).toBe('On 9 Jul: becomes SANS.')
    expect(dim('po')).toBe(false)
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

/* HE IS TICKED SANS ON QUALS WHILE THE WINDOW STANDS OPEN with SANS picked: the choice goes, nothing is picked in its place, and
   "Post out" is dim until he chooses (his D4439) — never on to Overseas Sqn by itself, which would archive the man. */
describe('a SANS choice no longer offered leaves nothing picked, and nothing to post (D4439, D2163)', () => {
  const tickOnQuals = () => act(() => { expect(updatePersonField(MAN, { tick: 'san' })).toBe(null); raptorNotify() })
  it('the one-day sheet', () => {
    expect(setShowSans(true)).toBe(true)
    openNew(MAN, '2026-07-20')
    fireEvent.click(screen.getByTestId('po-sans'))
    tickOnQuals()
    nothingPicked('po')
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().postOuts[MAN]).toBeUndefined()
    fireEvent.click(screen.getByTestId('po-overseas'))
    expect(lit('po-overseas')).toBe(true)
    expect(screen.getByTestId('po-line').textContent).toMatch(/^On 20 Jul: archived/)
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-19', poOutcome: 'overseas' })
  })
  it('the drag window', () => {
    expect(setShowSans(true)).toBe(true)
    openDrag(MAN, '2026-07-20', (pid, from, o) => (postOut(pid, from, o) ? undefined : 'refused'))
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    tickOnQuals()
    nothingPicked('sel-po')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(getState().postOuts[MAN]).toBeUndefined()
    fireEvent.click(screen.getByTestId('sel-po-overseas'))
    expect(lit('sel-po-overseas')).toBe(true)
    expect(screen.getByTestId('sel-po-line').textContent).toMatch(/^On 20 Jul: archived/)
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-19', poOutcome: 'overseas' })
  })
})

/* THE THIRD WAY SANS GOES: his own SANS posting, not yet run, is open in the form as midnight comes, and it runs under it */
describe('his SANS posting runs at midnight under the open form: nothing is picked (D4439)', () => {
  const midnight = () => {
    vi.setSystemTime(new Date(2026, 6, 22, 0, 5, 0)); act(() => raptorNotify())
    expect(P(MAN).san, 'the posting has run').toBe(true)
  }
  beforeEach(() => {
    expect(setShowSans(true)).toBe(true)
    vi.setSystemTime(new Date(2026, 6, 21, 23, 50, 0)); act(() => raptorNotify())
    expect(postOut(MAN, '2026-07-22', 'sans')).toBe(true)
  })
  it('the one-day sheet, its date on a day after', () => {
    openNew(MAN, '2026-07-21')
    expect(lit('po-sans'), 'the form opens on what is saved on him').toBe(true)
    pickDate(screen.getByTestId('po-date'), '2026-07-24')
    midnight()
    nothingPicked('po')
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-21', poOutcome: 'sans' })
  })
  it('the drag window the same', () => {
    const posted = openDrag(MAN, '2026-07-21')
    expect(lit('sel-po-sans')).toBe(true)
    pickDate(screen.getByTestId('sel-po-date'), '2026-07-24')
    midnight()
    nothingPicked('sel-po')
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(posted).not.toHaveBeenCalled()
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

/* HE LEAVES THE LEAVE WAR WHILE A WINDOW ABOUT HIM STANDS OPEN (the design of 23 Dec 26): ticked SANS on Quals with "+ SANS"
   off he has no row any more, and the windows stood on about nobody — still offering SANS, showing his id for his name, and
   writing leave onto a row nobody sees. A window stands only while its man is on the war. "+ SANS" is never switched on here
   except where the test says so. */
describe('a window about a man closes when he is no longer on the Leave War (D2163)', () => {
  const DAY = '2026-07-20', NEXT = '2026-07-21'
  const tick = (id = MAN) => { expect(updatePersonField(id, { tick: 'san' })).toBe(null); raptorNotify() }
  const onWar = (id = MAN) => getState().people.some(p => p.id === id)
  const cell = (id: string, day: string) => screen.getByTestId(`cell-${id}-${day}`)
  const up = () => ['bid-picker', 'select-sheet', 'postout-sheet', 'postin-sheet', 'daylist', 'move-banner'].filter(has)
  const press = (from: Element, to: Element) => {
    document.elementFromPoint = () => to
    from.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 })) })
  }
  const lift = async () => {
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 })) })
    await act(async () => { await new Promise(r => setTimeout(r, 2)) })
  }
  const dragOver = async (from: Element, to: Element) => { press(from, to); await lift() }
  /* the next man down the grid, so a drag over both holds two */
  const neighbour = () => {
    const ids = [...document.querySelectorAll(`[data-testid^="cell-"][data-testid$="-${DAY}"]`)].map(c => c.getAttribute('data-testid')!.slice(5, -11))
    return ids[ids.indexOf(MAN) + 1]!
  }

  it('his day window, SANS picked: gone with him, nothing saved', () => {
    openNew(MAN, DAY)
    fireEvent.click(screen.getByTestId('po-sans'))
    act(() => tick())
    expect(onWar(), 'he has left the war').toBe(false)
    expect(up()).toEqual([])
    expect(getState().postOuts[MAN]).toBeUndefined()
    expect(has('manning-bubble'), 'and no note about a bid nobody made').toBe(false)
  })
  it('the drag window over his days, SANS picked: gone with him, nothing saved', async () => {
    render(<Matrix />)
    await dragOver(cell(MAN, DAY), cell(MAN, NEXT))
    fireEvent.click(screen.getByTestId('sel-more'))
    fireEvent.click(screen.getByTestId('sel-postout'))
    fireEvent.click(screen.getByTestId('sel-po-sans'))
    act(() => tick())
    expect(onWar(), 'he has left the war').toBe(false)
    expect(up()).toEqual([])
    expect(getState().postOuts[MAN]).toBeUndefined()
  })
  /* words typed on leave already there are never dropped (D1339, D4422): the box never left, he goes, and they are on it */
  const wordsOn = (day: string) => recordsAt(MAN, day).map(r => (r as RequestRec).remarks ?? '')
  it('words typed in his bid\u2019s window, the box not left: kept on the bid as the window goes (D4422)', () => {
    expect(setCell(MAN, DAY, 'LL')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell(MAN, DAY))
    fireEvent.change(screen.getByTestId('bid-remarks'), { target: { value: 'Perth' } })
    expect(wordsOn(DAY), 'not saved while he types').toEqual([''])
    act(() => tick())
    expect(onWar()).toBe(false)
    expect(up()).toEqual([])
    expect(wordsOn(DAY)).toEqual(['Perth'])
  })
  it('words typed in the drag window over his bids: kept on them as the window goes (D4422)', async () => {
    expect(setCell(MAN, DAY, 'LL')).toBe(true)
    expect(setCell(MAN, NEXT, 'LL')).toBe(true)
    render(<Matrix />)
    await dragOver(cell(MAN, DAY), cell(MAN, NEXT))
    fireEvent.change(screen.getByTestId('sel-remarks'), { target: { value: 'Perth' } })
    expect(wordsOn(DAY), 'not saved while he types').toEqual([''])
    act(() => tick())
    expect(onWar()).toBe(false)
    expect(up()).toEqual([])
    expect([wordsOn(DAY), wordsOn(NEXT)]).toEqual([['Perth'], ['Perth']])
    expect(getState().postOuts[MAN]).toBeUndefined()
  })
  it('his own Post out window: gone, and no bid window takes its place', () => {
    expect(postOut(MAN, DAY, 'overseas')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell(MAN, '2026-07-25'))
    expect(up()).toEqual(['postout-sheet'])
    act(() => { undoPostOut(MAN); tick() })
    expect(onWar(), 'he has left the war').toBe(false)
    expect(up()).toEqual([])
  })
  it('a drag over two men, one leaves: the window goes, and nothing opens again when he comes back', async () => {
    render(<Matrix />)
    const mate = neighbour()
    await dragOver(cell(MAN, DAY), cell(mate, NEXT))
    expect(up()).toEqual(['select-sheet'])
    act(() => tick())
    expect(onWar(), 'he has left the war').toBe(false)
    expect(onWar(mate), 'his neighbour has not').toBe(true)
    expect(up()).toEqual([])
    act(() => { expect(setShowSans(true)).toBe(true); raptorNotify() })
    expect(onWar(), 'he is back on it').toBe(true)
    expect(up()).toEqual([])
  })
  it('the day window: nothing opens again when his tick comes off', () => {
    openNew(MAN, DAY)
    act(() => tick())
    expect(onWar()).toBe(false)
    act(() => tick())
    expect(onWar(), 'he is back on it').toBe(true)
    expect(up()).toEqual([])
  })
  it('his bid picked up by Move: the move ends with him, and his bid stays where it was', () => {
    expect(setCell(MAN, DAY, 'LL')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell(MAN, DAY))
    fireEvent.click(screen.getByTestId('decide-shift'))
    expect(up()).toEqual(['move-banner'])
    act(() => tick())
    expect(onWar()).toBe(false)
    expect(up()).toEqual([])
    act(() => tick())
    expect(getState().grid[MAN]?.[DAY]).toBe('LL')
    expect(up()).toEqual([])
  })
  it('he leaves while a drag over his days is still going: the lift opens nothing, and the next drag works', async () => {
    render(<Matrix />)
    const mate = neighbour()
    press(cell(MAN, DAY), cell(MAN, NEXT))
    act(() => tick())
    expect(onWar()).toBe(false)
    await lift()
    expect(up()).toEqual([])
    await dragOver(cell(mate, DAY), cell(mate, NEXT))
    expect(up()).toEqual(['select-sheet'])
  })
  it('a SANS posting from today saved in his window: saved, the window closed, his row kept (D283)', () => {
    openNew(MAN, '2026-07-15')
    fireEvent.click(screen.getByTestId('po-sans'))
    fireEvent.click(screen.getByTestId('po-confirm'))
    act(() => raptorNotify())
    expect(getState().postOuts[MAN]).toMatchObject({ to: '2026-07-14', poOutcome: 'sans' })
    expect(P(MAN).san).toBe(true)
    expect(onWar()).toBe(true)
    expect(up()).toEqual([])
  })
  it('drawn before the war has its people: no window, and a tap opens one once they are in', () => {
    const all = getState().people
    setPeople([])
    render(<Matrix />)
    expect(up()).toEqual([])
    act(() => { setPeople([...all]) })
    fireEvent.click(cell(MAN, DAY))
    expect(up()).toEqual(['bid-picker'])
  })

  /* …and a man who keeps his row keeps his windows */
  it('"+ SANS" on, the drag window: it stays, and only the choice goes', async () => {
    expect(setShowSans(true)).toBe(true)
    render(<Matrix />)
    await dragOver(cell(MAN, DAY), cell(MAN, NEXT))
    fireEvent.click(screen.getByTestId('sel-more'))
    fireEvent.click(screen.getByTestId('sel-postout'))
    expect(has('sel-po-sans')).toBe(true)
    act(() => tick())
    expect(onWar()).toBe(true)
    expect(up()).toEqual(['select-sheet'])
    expect(has('sel-po-sans')).toBe(false)
    expect(has('sel-po-overseas')).toBe(true)
  })
  const STAYS: [string, () => void][] = [
    ['posted out', () => { expect(postOut(MAN, '2026-07-28', 'overseas')).toBe(true) }],
    ['archived', () => { expect(archivePerson(MAN).bad).toBe(null); expect(P(MAN).archived).toBe(true) }],
    ['deleted', () => { expect(deletePerson(MAN)).toBe(null); expect(P(MAN).deleted).toBe(true) }],
  ]
  it.each(STAYS)('%s, he keeps his row: a window over a day of his stays', (_how, go) => {
    render(<Matrix />)
    fireEvent.click(cell(MAN, '2026-07-10'))
    expect(up()).toEqual(['bid-picker'])
    act(() => { go(); raptorNotify() })
    expect(onWar()).toBe(true)
    expect(up()).toEqual(['bid-picker'])
  })
  it.each(STAYS)('%s: the drag window over his days stays', async (_how, go) => {
    render(<Matrix />)
    await dragOver(cell(MAN, '2026-07-09'), cell(MAN, '2026-07-10'))
    act(() => { go(); raptorNotify() })
    expect(onWar()).toBe(true)
    expect(up()).toEqual(['select-sheet'])
  })
})
