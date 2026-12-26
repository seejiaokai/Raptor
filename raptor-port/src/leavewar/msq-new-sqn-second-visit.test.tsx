/* [LW-NEW-SQN-EMPTY] — the walk's O-F1 (chat 488, 20 Dec 26): a new squadron's Leave War showed no person on the second
   visit. The cause is not the squadron and not the store: LEAVING the Leave War for another page on a desktop throws the
   grid's sideways place back (15 Jul → 9 Feb in the walk), for every squadron; the people of a new squadron were all
   posted in "today", so in February none of them has a row (the late-joiner rule, below) and the grid reads empty.

   How the place is lost (traced in the browser: D:/raptor-work/488/w/fable/p2.txt, p2f.txt):
     1. the page is left → the grid shrinks its drawn months to three around the month in view (Matrix.tsx, the on → off
        branch of the on-screen listener), so a LEFT placeholder cell mounts in every row — at the width last WRITTEN
        (`phWRef`), which with the whole year drawn was 0px. The grid's own layout effect sizes them (`applyPlaceholders`),
        but it is not the first to run in that commit;
     2. something reads a box BEFORE it. With the Manning rows open: the Required / Available rows' own layout effect
        (FlyRows `onWiden` → Matrix `onArchiveChange`), a child's, so it runs first. Until fix round 11 of the Undo landing
        (2a167fdd2c, 13 Dec 26) that call sized the placeholders itself, first thing (`remeasureRef`); round 11 blanks the
        re-measure for the length of a redraw, and the very next call, the frozen date row's re-pin, reads a box. With the
        Manning rows folded: the grid's own earlier layout effect for the bottom scroll bar (`[hbar]` → `syncHbar`), which
        the leave's resize kick has just switched on;
     3. that read makes the browser lay the table out with both placeholders 0px wide — three months, narrower than the
        scroll position, which the browser clamps for good. The placeholders are sized a moment later, and the months
        under the clamped position are February's.
   jsdom lays nothing out and clamps nothing, so this pins step 2: between the placeholder cells' mounting and their
   sizing, nothing may read a box. The browser half — the place itself — belongs in e2e/leavewar.spec.ts. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setMemberTodayForTests, type Person } from './engine'
import { initStore, setRole } from './state/store'
import { memoryBackend } from './state/storage'
import { setLwOnScreen } from './state/screen'
import { LeaveWarPage } from './LeaveWarPage'
import { rowInWindow } from './ui/rowinwindow'

const realRect = Element.prototype.getBoundingClientRect
const realScrollW = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollWidth')!
const realClientW = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')!
const realScrollTo = window.scrollTo
/* the width the header's left placeholder had each time a box was read, while `watching` */
let watching = false
let seen: string[] = []
/* where the grid's scroller stands on the page: above the screen's foot while the Leave War is up */
let wrapAt: { top: number; bottom: number } = { top: 0, bottom: 0 }
const leftPh = () => document.querySelector<HTMLElement>('.mxhead .lwph-l')
/* …or, for a run of redraws, what each read saw, kept by the months drawn at that moment */
let perWindow: Map<string, Set<string>> | null = null
const note = () => {
  if (watching) { const ph = leftPh(); if (ph) seen.push(ph.style.width) }
  if (perWindow) {
    /* cheap on purpose — a redraw reads thousands of boxes: the first date drawn and how many cells its row holds */
    const head = document.querySelector<HTMLElement>('.mxhead')
    const first = head?.querySelector<HTMLElement>('[data-testid^="head-"]')
    const key = `from ${first?.dataset.testid?.slice(5)}, ${first?.parentElement?.childElementCount} cells`
    if (!perWindow.has(key)) perWindow.set(key, new Set())
    perWindow.get(key)!.add(head?.querySelector<HTMLElement>('.lwph-l')?.style.width ?? 'no placeholder')
  }
}
const box = (width: number, top = 0, bottom = 0) => ({ left: 0, top, x: 0, y: top, width, right: width, height: bottom - top, bottom, toJSON: () => '' }) as unknown as DOMRect
const isWrap = (el: Element) => el.classList.contains('mx-wrap')
/* the Required cells a box read asked for, while `watching`, and where the 15 Jul one stands on the screen */
let cellReads: string[] = []
let cellLeft = 0

beforeEach(() => {
  initStore(memoryBackend())
  setRole('admin')
  /* the walk's day: the war lands on July, six months from the grid's left end */
  setMemberTodayForTests('2026-07-15')
  seen = []; watching = false; perWindow = null; wrapAt = { top: 0, bottom: 0 }; cellReads = []; cellLeft = 0
  /* a desktop with a real width — the page and the grid's scroller measure 1536 wide and the grid is a year wide, so it
     windows its months as it does in a browser (Matrix `hasLayout`); every other box stays jsdom's 0×0 */
  Element.prototype.getBoundingClientRect = function (this: Element) {
    note()
    if (this === document.documentElement) return box(1536)
    if (isWrap(this)) return box(1536, wrapAt.top, wrapAt.bottom)
    const cell = this instanceof HTMLElement ? this.dataset.testid ?? '' : ''
    if (watching && cell.startsWith('req-')) cellReads.push(cell)
    if (cell === 'req-p-2026-07-15') return { ...box(20), left: cellLeft, right: cellLeft + 20 }
    return realRect.call(this)
  }
  Object.defineProperty(Element.prototype, 'scrollWidth', { configurable: true, get(this: Element) { note(); return isWrap(this) ? 9141 : realScrollW.get!.call(this) } })
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, get(this: Element) { note(); return isWrap(this) ? 1494 : realClientW.get!.call(this) } })
  window.scrollTo = (() => {}) as typeof window.scrollTo
  /* …and a browser's matchMedia, answering "no" to all (not a phone, a fine pointer): without it the frozen date row's
     pin never arms in jsdom (Matrix's pin effect returns early) */
  window.matchMedia = ((media: string) => ({ matches: false, media, onchange: null, addEventListener() {}, removeEventListener() {},
    addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  Element.prototype.getBoundingClientRect = realRect
  Object.defineProperty(Element.prototype, 'scrollWidth', realScrollW)
  Object.defineProperty(Element.prototype, 'clientWidth', realClientW)
  window.scrollTo = realScrollTo
  delete (window as { matchMedia?: unknown }).matchMedia
  setLwOnScreen(false)
})

const heads = () => document.querySelectorAll('.mxhead [data-testid^="head-"]').length
/* the Leave War up on a desktop, the whole year drawn: no placeholder is left, and the width last written for each is 0px */
async function upWithTheYearDrawn() {
  const view = render(<LeaveWarPage active={true} />)
  await waitFor(() => expect(heads()).toBe(365), { timeout: 8000 })
  expect(leftPh(), 'the whole year drawn: no left placeholder').toBeNull()
  return view
}
/* another page is pressed; what every box read saw of the placeholder is compared with the width it was then given */
function leaveAndCheck(view: { rerender: (ui: ReactElement) => void }) {
  watching = true
  act(() => view.rerender(<LeaveWarPage active={false} />))
  watching = false
  /* shrunk to three months around July, the six before them one placeholder */
  expect(heads(), 'July, August and September stay drawn').toBe(31 + 31 + 30)
  const sized = leftPh()!.style.width
  expect(parseFloat(sized), 'January to June stand as one placeholder of their width').toBeGreaterThan(0)
  /* THE FAULT: a box read while the placeholder was still 0px — in a browser that read lays the table out three months
     wide and the scroll position is clamped for good */
  expect(seen.filter(w => w !== sized), 'boxes read before the placeholders were sized').toEqual([])
}

describe('[LW-NEW-SQN-EMPTY] leaving the Leave War keeps the grid\'s sideways place: no box is read between the placeholder cells\' mounting and their sizing', () => {
  it('with the Manning rows open (the Required rows\' re-measure runs first)', async () => {
    const view = await upWithTheYearDrawn()
    expect(document.querySelectorAll('[data-testid^="fly-row-"]').length, 'the Required and Available rows are drawn').toBe(4)
    leaveAndCheck(view)
  })
  it('with the Manning rows folded, the bottom scroll bar switched on by the leave (the grid\'s own earlier effect runs first)', async () => {
    const view = await upWithTheYearDrawn()
    fireEvent.click(screen.getByTestId('counts-toggle'))
    await waitFor(() => expect(document.querySelectorAll('[data-testid^="fly-row-"]').length).toBe(0))
    /* the page he goes to stands above the dozing Leave War, so its scroller now measures across the screen's foot —
       which is when the grid mounts its bottom scroll bar (measureHbar), in the same commit as the shrink */
    wrapAt = { top: 600, bottom: 1300 }
    leaveAndCheck(view)
  })
  /* THE SAME HOLE WHERE NO CELL MOUNTS: back on the page the year fills in again a month at a time, the placeholder cells
     staying and their width changing with each month drawn on the left. The Required rows' re-measure reads a box in each
     of those redraws — before fix round 11 it had sized the placeholders first. For one set of drawn months every read
     must see one width. (Too wide for a moment here, which clamps nothing; the same order with a month PRUNED behind the
     view at the year's end leaves the table too narrow — a phone's rolling window.) */
  it('and back on the page, as the year fills in again, no box is read while the placeholder still has the last window’s width', async () => {
    const view = await upWithTheYearDrawn()
    act(() => view.rerender(<LeaveWarPage active={false} />))
    expect(heads()).toBe(31 + 31 + 30)
    perWindow = new Map()
    act(() => view.rerender(<LeaveWarPage active={true} />))
    await waitFor(() => expect(heads()).toBe(365), { timeout: 15000 })
    const torn = [...perWindow].filter(([, w]) => w.size > 1).map(([k, w]) => `${k}: ${[...w].join(' then ')}`)
    perWindow = null
    expect(torn, 'months drawn, and the widths the placeholder was read at').toEqual([])
  })
})

/* AN OPEN REQUIRED FIGURE'S BOX IS A THIRD READER ([MSQ-FAULTS-486], the first read's row 22, chat 507, 22 Dec 26): it is
   laid over its cell on every paint (ui/FlyEdit.tsx), a child's layout effect, so on the leave it read the grid before the
   placeholders had their widths. An outside press saves and closes the box, so it is still open only where the page is
   left by the keyboard, or that save was refused or is still pending. */
describe('[MSQ-FAULTS-486] row 22 — a Required figure\'s box left open as the page is left', () => {
  const CELL = 'req-p-2026-07-15'
  const openBox = () => {
    fireEvent.click(screen.getByTestId(CELL))
    return screen.getByTestId('fly-edit-input')
  }
  it('no box is read before the placeholders are sized', async () => {
    const view = await upWithTheYearDrawn()
    openBox()
    leaveAndCheck(view)
    expect(screen.queryByTestId('fly-edit-input'), 'the box is still open').not.toBeNull()
  })
  it('back on the page it lies over its cell again, wherever the grid now draws it, by its ordinary paint', async () => {
    cellLeft = 400
    const view = await upWithTheYearDrawn()
    expect(openBox().style.left).toBe('400px')
    act(() => view.rerender(<LeaveWarPage active={false} />))
    cellLeft = 700
    act(() => view.rerender(<LeaveWarPage active={true} />))
    await waitFor(() => expect(heads()).toBe(365), { timeout: 15000 })
    expect(screen.getByTestId('fly-edit-input').style.left).toBe('700px')
  })
  it('a box that moves to the other seat while the page is away reads no cell and leaves the grid\'s place alone', async () => {
    const view = await upWithTheYearDrawn()
    const input = openBox()
    act(() => view.rerender(<LeaveWarPage active={false} />))
    const wrap = document.querySelector<HTMLElement>('.mx-wrap')!, at = wrap.scrollLeft
    watching = true
    fireEvent.keyDown(input, { key: 'Tab' })
    watching = false
    expect(screen.getByTestId('fly-edit-input').getAttribute('aria-label'), 'the premise: the other seat is open').toMatch(/^Required W/)
    expect(cellReads).toEqual([])
    expect(wrap.scrollLeft).toBe(at)
  })
})

/* THE OTHER HALF, AS DESIGNED (owner, 19 Aug 26 — rowinwindow.ts): a man's row rides only the months his time in the
   squadron touches. It is why a squadron the demo starts with "escapes": its people have no post-in date, so they are
   drawn in February as in July and only the lost place shows; in a squadron made today every person was posted in today.
   Passing today and to stay passing — the fix is the grid's place, never this rule. */
describe('[LW-NEW-SQN-EMPTY] why only a new squadron reads empty', () => {
  const man = (from: string | null): Person => ({ id: 'x', callsign: 'Kite', from, to: null }) as unknown as Person
  it('a man posted in on 15 Jul has no row while February to April is on screen, and has one in July', () => {
    expect(rowInWindow(man('2026-07-15'), '2026-02|2026-04')).toBe(false)
    expect(rowInWindow(man('2026-07-15'), '2026-07|2026-08')).toBe(true)
  })
  it('a man of the demo\'s squadrons, with no post-in date, has his row in every month', () => {
    expect(rowInWindow(man(null), '2026-02|2026-04')).toBe(true)
  })
})
