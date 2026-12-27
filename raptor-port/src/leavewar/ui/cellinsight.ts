/* ON A PHONE THE TAPPED CELL STAYS IN SIGHT (his D1290; red-team fix A5, the phone half — M3 5.7): a bid window over the
   day it was opened from scrolls the page so that day sits just above the window's top edge. A cell already clear of it
   does not move; the drag window also checks on desktop when a note or question grows over the pick.

   Two moments call it: the window opening (`Matrix.tsx`, once per day opened — Undo leaves the grid where it is, D672),
   and the window becoming a posting (`BidPicker.tsx`, as Post out or Post in opens — chat 196's find: the posting's sheet
   is taller than the leave's, so it rose over the very day it was opened from, and his D2732 Q3 press on that day landed
   on the sheet).

   Whichever window is shown (chat 197, the three code reads' shared find): the one-day bid window, an existing posting's
   or post-in's window (Matrix opens them from the same tap, so its call reaches them) and the drag window (SelectSheet
   asks for itself, as it opens over one man's days and as it becomes a posting). Only one of them is up at a time. */
import { rowBand } from './cellring'
import { dayPanelDate } from './daypanelopen'
import { PHONE_QUERY } from './phone'

const SHEETS = ['bid-picker', 'postout-sheet', 'postin-sheet', 'select-sheet'].map(t => `[data-testid="${t}"]`).join(', ')
export function keepCellAboveSheet(personId: string, date: string, opts?: { room?: boolean; wide?: boolean }): void {
  const cell = document.querySelector<HTMLElement>(`#page-leavewar [data-testid="cell-${personId}-${date}"]`)
  const sheet = document.querySelector<HTMLElement>(opts?.room ? '[data-testid="select-sheet"]' : SHEETS)
  if (!cell || !sheet) return
  const c = cell.getBoundingClientRect(), w = sheet.getBoundingClientRect()
  if (!c.height || !w.height || c.bottom <= w.top - 4) return
  if (opts?.wide && (c.right <= w.left || c.left >= w.right || c.top >= w.bottom)) return
  let dy = c.bottom - w.top + 8
  if (opts?.room) {
    // A full-height sheet can leave less than a row between it and the pinned dates.
    // Never scroll the selected row away behind the dates in that case.
    dy = Math.min(dy, c.top - rowBand().top)
    if (dy <= 0) return
    const extra = window.scrollY + dy + window.innerHeight - document.documentElement.scrollHeight
    const outer = cell.closest<HTMLElement>('.mx-outer')
    if (outer && extra > 0) outer.style.paddingBottom = `${(parseFloat(outer.style.paddingBottom) || 0) + extra}px`
  }
  window.scrollBy(0, dy)
}

// The day, Required and selected-days panels borrow the same space under the grid.
export function releaseCellRoom(): void {
  if (dayPanelDate() || document.querySelector('[data-testid="req-panel"], [data-testid="select-sheet"]')) return
  const outer = document.querySelector<HTMLElement>('#page-leavewar .mx-outer')
  if (outer) outer.style.paddingBottom = ''
}

/** the width at which the Leave War takes its phone layout — the one query the Leave War calls a phone (`phone.ts`) */
export const isPhoneWidth = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia(PHONE_QUERY).matches
