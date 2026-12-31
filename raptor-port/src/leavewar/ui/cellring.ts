/* A DAY BROUGHT INTO VIEW AND RINGED (the overhaul's M4 — 8.5: a request's dates in Approvals; 9.6: a tap on the bell's
   Leave War line). The grid lands the date (store.ts focusDay — the one jump, clear of the frozen columns), and the man's
   cell on it wears the app's ONE just-added mark (D860 — the plain blue ring, no glow) for about six seconds.

   The ring is VIEW STATE, kept outside the person rows' memo (docs/performance.md §E): a class put on the one cell for six
   seconds, never a repaint of the grid. The cell exists only once its month is drawn, so it is looked for over a few
   frames after the jump. Then the page is scrolled up or down, only as far as needed, so the cell stands clear of the
   grid's frozen top and the slim bar at the foot (§7.11 lesson 5 — what is brought into sight must not land under a bar).
   Nothing is saved. */
import { noteTop } from '../../ui/toast'
import { focusDay } from '../state/store'

const RING_MS = 6000
const LOOK_MS = 4000
let timer: ReturnType<typeof setTimeout> | null = null
let ringed: HTMLElement | null = null
let GEN = 0
let lookedFor = ''

/** The grid was asked for another day: a cell still being looked for is no longer the newest ask, and moves nothing. */
export function stopRingLook(date: string | null): void { if (date !== lookedFor) GEN++ }

function clearRing(): void {
  if (timer) { clearTimeout(timer); timer = null }
  if (ringed) { ringed.classList.remove('lw-ring'); ringed = null }
}

/** Bring this man's day into view on the grid and ring his cell. `bar` — the height kept clear at the foot (the slim bar). */
export function ringCell(personId: string, date: string, bar = 0): void {
  clearRing()
  lookedFor = date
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

/** Use the edges as drawn to decide visibility. The landing margins apply only after that decision. */
export function rowBand(): { top: number; bottom: number } {
  const head = document.querySelector('#page-leavewar .mx-wrap tbody.mxhead')?.getBoundingClientRect()
  const bar = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0
  const pinned = document.querySelector('#page-leavewar .mxfixed')?.getBoundingClientRect()
  /* Until the dates pin, every person's row is below them already. The space a panel leaves for a
     landing is measured with the dates pinned, even when the grid starts at the top of the page. */
  const top = Math.max(bar, pinned?.height ? pinned.bottom : bar + (head?.height ?? 0))
  let bottom = window.innerHeight
  for (const el of document.querySelectorAll('#page-leavewar .mx-hbar, .appr-slim')) {
    const r = el.getBoundingClientRect()
    if (r.height > 0) bottom = Math.min(bottom, r.top)
  }
  return { top, bottom }
}

// Scrolling steps by a device pixel. Float32 rounding can leave a full pixel a fraction short.
export function verticallyInView(r: Pick<DOMRect, 'top' | 'bottom'>, top: number, bottom: number): boolean {
  const pixel = 1 / window.devicePixelRatio - 0.001
  return r.top > top - pixel && r.bottom < bottom + pixel
}

export function bringRowIntoView(personId: string, date: string): void {
  const gen = ++ROWGEN
  const until = performance.now() + LOOK_MS
  const look = () => {
    if (gen !== ROWGEN) return
    const row = document.querySelector<HTMLElement>(`#page-leavewar [data-testid="row-${personId}"]`)
    const r = row ? row.getBoundingClientRect() : null
    /* The row spans the table. A desktop panel at the foot can sit beside the changed day,
       so wait for that month's cell before deciding whether the panel covers its column. */
    const panels = Array.from(document.querySelectorAll('.lwday, [data-testid="req-panel"]'), p => p.getBoundingClientRect())
      .filter(p => p.height > 0 && p.bottom >= window.innerHeight - 40)
    const cell = panels.length ? row?.querySelector(`[data-testid="cell-${personId}-${date}"]`)?.getBoundingClientRect() : null
    if (!r || r.height === 0 || (panels.length && !cell?.width)) {
      if (performance.now() < until) requestAnimationFrame(look)
      return
    }
    const { top, bottom: foot } = rowBand()
    let bottom = foot
    /* Like the board, count a window resting on the foot only if the row can still fit above it. */
    for (const panel of panels) {
      if (cell && panel.left < cell.right && panel.right > cell.left && panel.top - top >= r.height) bottom = Math.min(bottom, panel.top)
    }
    const panelAtFoot = bottom < foot
    if (verticallyInView(r, top, bottom)) return
    /* A passing note never makes a visible row move. A row coming up from below rests above it. */
    const note = noteTop(window.innerHeight)
    if (note != null && note - top >= r.height) bottom = Math.min(bottom, note)
    const spare = Math.max(0, bottom - top - r.height)
    if (r.top < top || r.height > bottom - top) {
      window.scrollBy(0, r.top - top - Math.min(8, spare))
      return
    }
    const dy = Math.ceil(r.bottom - bottom + Math.min(16, spare))
    /* At the very last row the page can run out of scroll before it clears the day panel. Give it just
       the missing space while that panel is up. */
    const extra = window.scrollY + dy + window.innerHeight - document.documentElement.scrollHeight
    const outer = row?.closest<HTMLElement>('.mx-outer')
    if (panelAtFoot && outer && extra > 0) {
      outer.style.paddingBottom = `${(parseFloat(outer.style.paddingBottom) || 0) + extra}px`
    }
    window.scrollBy(0, dy)
  }
  /* from the next frame, never at once: brought forward from another page, the war puts back where he was on it
     (LeaveWarPage.tsx — `savedY`, its effect running after the grid's), which undid a move made in the same commit
     (this build's own browser test, red first) */
  requestAnimationFrame(look)
}
