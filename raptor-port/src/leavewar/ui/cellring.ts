/* A DAY BROUGHT INTO VIEW AND RINGED (the overhaul's M4 — 8.5: a request's dates in Approvals; 9.6: a tap on the bell's
   Leave War line). The grid lands the date (store.ts focusDay — the one jump, clear of the frozen columns), and the man's
   cell on it wears the app's ONE just-added mark (D860 — the plain blue ring, no glow) for about six seconds.

   The ring is VIEW STATE, kept outside the person rows' memo (docs/performance.md §E): a class put on the one cell for six
   seconds, never a repaint of the grid. The cell exists only once its month is drawn, so it is looked for over a few
   frames after the jump. Then the page is scrolled up or down, only as far as needed, so the cell stands clear of the
   grid's frozen top and the slim bar at the foot (§7.11 lesson 5 — what is brought into sight must not land under a bar).
   Nothing is saved. */
import { focusDay } from '../state/store'

const RING_MS = 6000
const LOOK_MS = 4000
let timer: ReturnType<typeof setTimeout> | null = null
let ringed: HTMLElement | null = null
let GEN = 0

function clearRing(): void {
  if (timer) { clearTimeout(timer); timer = null }
  if (ringed) { ringed.classList.remove('lw-ring'); ringed = null }
}

/** Bring this man's day into view on the grid and ring his cell. `bar` — the height kept clear at the foot (the slim bar). */
export function ringCell(personId: string, date: string, bar = 0): void {
  clearRing()
  focusDay(date)
  /* looked for by TIME, not by a count of frames: a far month, or the war's first visit of a session, takes about a second
     to draw, and 40 frames (two-thirds of a second) gave up before it came (the scenario designer's ★3) */
  const until = performance.now() + LOOK_MS
  /* (a second ask while the first still looks wins: the first stops — it never rings a day he has left) */
  const gen = ++GEN
  const look = () => {
    if (gen !== GEN) return
    const cell = document.querySelector<HTMLElement>(`[data-testid="cell-${personId}-${date}"]`)
    if (!cell || cell.getBoundingClientRect().width === 0) {
      if (performance.now() < until) requestAnimationFrame(look)
      return
    }
    /* up or down, only as far as needed: below the grid's frozen header, above the slim bar */
    const r = cell.getBoundingClientRect()
    const head = document.querySelector<HTMLElement>('#page-leavewar .lw-thead, #page-leavewar thead')
    const top = Math.max(120, head ? head.getBoundingClientRect().bottom + 8 : 120)
    const bottom = window.innerHeight - bar - 16
    if (r.top < top) window.scrollBy(0, r.top - top)
    else if (r.bottom > bottom) window.scrollBy(0, r.bottom - bottom)
    cell.classList.add('lw-ring')
    ringed = cell
    timer = setTimeout(clearRing, RING_MS)
  }
  requestAnimationFrame(look)
}

/* A MAN'S ROW BROUGHT INTO VIEW, UP OR DOWN, ONLY WHEN IT IS OUT OF VIEW (D672 — "Undo and Redo, everywhere, leave the
   screen where it is when what they change is in view, moving to the change only when it is out of view"; chat 358's
   re-walk of [LW-RETURN-KEEPS-SEARCH]: an Undo from Inputs brought the right day's COLUMN into view, but the desktop page
   opens at its top, so the row of a man far down — the change undone — was below the window). What Undo and Redo ask
   (store.ts focusDay's `row`, taken once by the grid). "In view" is the row WHOLLY clear of the pinned date row above and
   the window's foot (and the slim Approvals bar) below — D670's reading (1) has "wholly" for a column, and both blind
   scenario designers read a row the same way. A row partly hidden is brought clear by the least move; a row in view moves
   nothing. The row may not be drawn yet (a phone draws the men of the month on screen, and a far month takes a moment), so
   it is looked for by time, as the ring's cell is; a row never drawn — his group folded, SANS off the war — moves nothing.
   Nothing is saved. */
let ROWGEN = 0
/** Stop a row still being looked for — any newer jump of the grid wins over it. */
export function stopRowLook(): void { ROWGEN++ }

/** Where a row must stand to count as in view: below the date row (in the grid, or its pinned copy under the top bar),
 *  above the window's foot less the slim bar. */
export function rowBand(bar = 0): { top: number; bottom: number } {
  /* the grid's own date row, never its pinned copy (`.mxfixed`, drawn only while the page is scrolled past the row) */
  const head = [...document.querySelectorAll<HTMLElement>('#page-leavewar tbody.mxhead')].find(el => !el.closest('.mxfixed')) ?? null
  const topbar = document.querySelector<HTMLElement>('.topbar')
  const barFoot = topbar ? topbar.getBoundingClientRect().bottom : 0
  const h = head ? head.getBoundingClientRect() : null
  /* the grid's own date row where it shows; scrolled past it, its pinned copy stands at the top bar's foot, as tall */
  const top = Math.max(barFoot, h ? Math.max(h.bottom, barFoot + h.height) : barFoot) + 8
  return { top, bottom: window.innerHeight - bar - 16 }
}

export function bringRowIntoView(personId: string, bar = 0): void {
  const gen = ++ROWGEN
  const until = performance.now() + LOOK_MS
  const look = () => {
    if (gen !== ROWGEN) return
    const row = document.querySelector<HTMLElement>(`#page-leavewar [data-testid="row-${personId}"]`)
    const r = row ? row.getBoundingClientRect() : null
    if (!r || r.height === 0) {
      if (performance.now() < until) requestAnimationFrame(look)
      return
    }
    const { top, bottom } = rowBand(bar)
    /* a window too short for the row moves it to the top of the room and stops (never a loop between the two edges) */
    if (r.top < top || r.bottom - r.top > bottom - top) window.scrollBy(0, r.top - top)
    else if (r.bottom > bottom) window.scrollBy(0, r.bottom - bottom)
  }
  /* from the next frame, never at once: brought forward from another page, the war puts back where he was on it
     (LeaveWarPage.tsx — `savedY`, its effect running after the grid's), which undid a move made in the same commit
     (this build's own browser test, red first) */
  requestAnimationFrame(look)
}
