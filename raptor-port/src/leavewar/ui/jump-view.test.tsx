/* THE GRID KNOWS WHERE ITS OWN JUMP LEFT IT ([LW-APPROVALS-PHONE-FLAKE], 28 Dec 26), held without a browser.
   A jump to a month that is not drawn yet (a month button, a period's landing kept while Approvals hid the grid, a request's
   dates, the bell, Undo) draws a window around the month and scrolls to it in the same commit. The commit's own re-measure
   reads the view BEFORE that scroll is made, so the drawing's note of "the months in view" names the months just left; the
   scroll event the write raises would correct it, with the next painted frame. A beat of the drawing that runs first sees a
   window "nowhere near the view" and replaces the months just drawn with the months left behind (Matrix.tsx, the fill
   engine's "the view comes first").
   jsdom lays nothing out and sends NO scroll event for a written scroll position — the very order the fault needs, every
   time. Given just enough layout for the grid to window its months (every day 30 wide, the pinned pair 140, a phone 390
   wide), the month pressed must still be the one drawn after the drawing's next beats.
   THE SECOND ROAD: Approvals pressed while a jump's scroll event is still on its way. The event reaches a hidden grid, whose
   place reads as the year's start; the hidden grid must not draw on toward January and let go of the month he left. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { setLwOnScreen } from '../state/screen'
import { LeaveWarPage } from '../LeaveWarPage'

const DAY = 30, WHO = 100, BAL = 40, WIDE = 390
const realRect = Element.prototype.getBoundingClientRect
const realScrollTo = window.scrollTo
const box = (left: number, width: number) => ({ left, top: 0, x: left, y: 0, width, right: left + width, height: 20, bottom: 20, toJSON: () => '' }) as unknown as DOMRect
const wrapOf = (el: Element) => el.closest<HTMLElement>('.mx-wrap')
/* the grid's own zoom, which its placeholders' widths are written under */
const zoomOf = (wrap: HTMLElement) => Number(wrap.querySelector<HTMLElement>(':scope > table.mx')?.style.zoom) || 1

/* another page stands in the grid's place: every box of the grid measures nothing */
let hidden = false

beforeEach(() => {
  initStore(memoryBackend())
  setRole('admin')
  hidden = false
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this === document.documentElement) return box(0, WIDE)
    if (hidden && this.closest('.mx-wrap')) return box(0, 0)
    if (this.classList.contains('mx-wrap')) return box(0, WIDE)
    const wrap = wrapOf(this)
    if (!wrap) return realRect.call(this)
    if (this.classList.contains('who')) return box(0, WHO)
    if (this.classList.contains('bal')) return box(WHO, BAL)
    const id = this instanceof HTMLElement ? this.dataset.testid ?? '' : ''
    if (id.startsWith('head-') && this.closest('.mxhead')) {
      /* where this day stands on the screen: the pinned pair, the months not drawn (one placeholder), the drawn days before it */
      const row = [...this.parentElement!.querySelectorAll('[data-testid^="head-"]')]
      const ph = parseFloat(this.parentElement!.querySelector<HTMLElement>('.lwph-l')?.style.width ?? '0') || 0
      return box(WHO + BAL + ph * zoomOf(wrap) + row.indexOf(this) * DAY - wrap.scrollLeft, DAY)
    }
    return realRect.call(this)
  }
  window.scrollTo = (() => {}) as typeof window.scrollTo
  /* a phone: narrow, a finger for a pointer */
  window.matchMedia = ((media: string) => ({ matches: /max-width|coarse/.test(media), media, onchange: null, addEventListener() {}, removeEventListener() {},
    addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  Element.prototype.getBoundingClientRect = realRect
  window.scrollTo = realScrollTo
  delete (window as { matchMedia?: unknown }).matchMedia
  setLwOnScreen(false)
})

const months = () => [...new Set([...document.querySelectorAll<HTMLElement>('.mx-wrap .mxhead [data-testid^="head-"]')].map(e => e.dataset.testid!.slice(5, 12)))]
/* the drawing's beats run on a 48 ms timer here (jsdom has no idle callback, as Safari has none) */
const beats = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })

const rows = () => document.querySelectorAll('.mx-wrap [data-testid^="row-"]').length

it('a month pressed that is not drawn yet stays the month drawn, with no scroll event to say where the grid now stands', async () => {
  render(<LeaveWarPage active={true} />)
  /* the phone's window: the month the war lands on and its three months ahead */
  await waitFor(() => expect(months().length).toBe(4), { timeout: 8000 })
  const year = months()[0]!.slice(0, 4)
  /* FROM MAY, NOT FROM JANUARY: the demo roster has a man whose row leaves after April, and a jump that changes the rows
     redraws them, which happens to read the view again and hides the fault. May and October hold the same rows. */
  await act(async () => { fireEvent.click(screen.getByTestId('month-MAY')) })
  await waitFor(() => expect(months()).toEqual([`${year}-04`, `${year}-05`, `${year}-06`, `${year}-07`, `${year}-08`]), { timeout: 8000 })
  expect(months(), 'October is not drawn yet').not.toContain(`${year}-10`)
  const before = rows()
  const seen: string[][] = []
  const mo = new MutationObserver(() => seen.push(months()))
  mo.observe(document.querySelector('.mx-wrap')!, { childList: true, subtree: true })
  await act(async () => { fireEvent.click(screen.getByTestId('month-OCT')) })
  expect(months(), 'the press draws October').toContain(`${year}-10`)
  expect(document.querySelector<HTMLElement>('.mx-wrap')!.scrollLeft, 'and scrolls the grid to it').toBeGreaterThan(5000)
  /* until the drawing has caught up: October's runway is drawn (the months behind it and December) */
  await waitFor(() => expect(months().length).toBeGreaterThanOrEqual(4), { timeout: 8000 })
  mo.disconnect()
  expect(rows(), 'the same rows either side of the jump, so no redraw of the rows read the view again').toBe(before)
  expect(seen.filter(m => !m.includes(`${year}-10`)).map(m => m.join(' ')), 'redraws that left October out, after it was pressed').toEqual([])
})

it('a jump\'s scroll event heard once the grid is hidden moves nothing: the month he left is still drawn when he comes back', async () => {
  render(<LeaveWarPage active={true} />)
  await waitFor(() => expect(months().length).toBe(4), { timeout: 8000 })
  const year = months()[0]!.slice(0, 4)
  await act(async () => { fireEvent.click(screen.getByTestId('month-OCT')) })
  await waitFor(() => expect(months()).toContain(`${year}-12`), { timeout: 8000 })
  /* at rest: the drawing come to its own end, whatever months that is */
  let rest = ''
  while (rest !== months().join(' ')) { rest = months().join(' '); await beats(500) }
  expect(rest).toContain(`${year}-10`)
  const wrap = document.querySelector<HTMLElement>('.mx-wrap')!, at = wrap.scrollLeft
  /* Approvals: the grid hidden, its place reading as the year's start, and only then the scroll's event */
  hidden = true
  await act(async () => { setLwOnScreen(false) })
  wrap.scrollLeft = 0
  await act(async () => { fireEvent.scroll(wrap) })
  /* he reads the list: the hidden grid draws once the app has been idle for two seconds, a month a beat */
  await beats(3200)
  /* (it would grow toward January first and let October go last, so the first month added there is already the fault) */
  expect(months().join(' '), 'the hidden grid still stands on the months he left').toBe(rest)
  wrap.scrollLeft = at
})
