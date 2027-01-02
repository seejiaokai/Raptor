/* THE FLOATING WINDOW'S CHROME — ONE BODY for every movable, resizable window the app has ([DRAFT-PENDING],
   28 Sep 26: moved here whole from the ALL AVAIL window, AvailWindow.tsx, so the one changes window — D167: "the ALL
   AVAIL window's own pattern" — shares it instead of copying it; two copies of a placement rule drift).

   What it owns, each rule with the finding that made it (kept word for word from AvailWindow, where they were found):
   · WHERE THE WINDOW SITS — one body for every render and every browser resize (Fable S8, S11, S15). The box lives
     OUTSIDE React (the caller's module), never in component state: he edits the schedule behind it, so every keystroke
     re-renders, and component state would throw the window back to the corner mid-drag-and-type.
     NO BOX: the STYLESHEET places and sizes it, so every inline position and size is CLEARED (the element is reused
     between windows — S11 — and an inline size beats the phone rule — S8). A BOX: put it back where he left it, then
     CLAMP it into the screen so a browser narrowed never strands the bar and its ✕ (S15) — display only, the box keeps
     where he put it. A box made in the OTHER layout is kept, not applied (Astra 3).
   · A DRAG writes the element's style directly and notifies nobody (re-rendering on every pointer frame would repaint
     the board behind sixty times a second); it is committed on release — and ONLY A REAL MOVE is remembered (Fable,
     final read): a plain tap on the bar puts the stylesheet back in charge.
   · A RESIZE is committed without a re-render, through a ResizeObserver, and ONLY A SIZE HE CHOSE is remembered — never
     one the stylesheet decided (the first frame, the phone panel, a browser resized; the e2e caught that on 23 Sep 26).
   · THE PHONE LAYOUT is the stylesheet's own breakpoint for these windows (≤620px, scheduler.css), asked of the browser,
     so the two can never disagree about which layout a box belongs to (Astra 3). */
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { fixedOrigin, putBack, refit } from './kbscroll'
import { escToTop, inSight, subscribeEscOrder, windowsUp } from './sheetfocus'
import { KEEP_CLEAR } from './layers'

/** THE ROOM A MOVABLE WINDOW'S TOP EDGE MAY BE LET GO IN: from under what must be read at the screen's head ("Not saved") to 42 above what
 *  stands over the windows at its foot (the phone's slim Changes bar), or above the screen's own foot. A window let go lower cannot be taken
 *  hold of again, its cross out of reach; let go higher, it hides that his work is not saved (walk W1's E-04 and E-24, 23 Dec 26). Asked as he
 *  drags, so it stops there as it stops at the screen's edge. One rule for every movable window, the Leave War's own among them. */
export function titleRoom(): { top: number; foot: number } {
  let top = 0, foot = window.innerHeight
  for (const [sel, how] of KEEP_CLEAR) for (const n of document.querySelectorAll<HTMLElement>(sel)) {
    const r = n.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0)) continue   // not drawn now
    if (how === 'read') top = Math.max(top, Math.round(r.bottom))
    else foot = Math.min(foot, Math.round(r.top))
  }
  return { top, foot: Math.max(top, foot - 42) }
}

/** WHERE A FAILED SAVE'S "NOT SAVED" STANDS, ITS RETRY IN IT (ui/SaveStatus.tsx), or null with none up. Under the bar of a full-screen page
 *  over the app that one is the one he sees, else the top bar's. Never "Not kept", which has no Retry: not asked about (D4437). In the
 *  measure a fixed window's own `top` is given in (kbscroll.ts fixedOrigin). */
export function warningBand(): { top: number; bottom: number } | null {
  for (const sel of ['.saveband:not(.moveband)', '.topbar > .savestat.failed']) for (const n of document.querySelectorAll<HTMLElement>(sel)) {
    if (!n.querySelector('button') || !inSight(n)) continue
    const r = n.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0)) continue   // not drawn now
    const at = fixedOrigin().top
    return { top: Math.round(r.top - at), bottom: Math.round(r.bottom - at) }
  }
  return null
}
/** NO WINDOW THAT CAN BE DRAGGED COVERS IT (his D4437, 23 Dec 26, which replaces D1523): the top of one that would, 8 below the warning; null, it
 *  is not over the warning and stays where it is. The one rule for every movable window, the Leave War's own among them
 *  (leavewar/ui/Sheet.tsx). Where he had it is never written over, so it goes back there when the warning goes, unless he has moved it since. */
export const belowWarning = (top: number, height: number, band: { top: number; bottom: number } | null): number | null =>
  band && top < band.bottom && top + height > band.top ? band.bottom + 8 : null

/* `moved` — he dragged the window by its bar, so where it stands is his. A box without it has only a SIZE of his (resized by
   its corner, never moved): its place stays the app's, below the top bar and the board's */
export type FloatBox = { x: number, y: number, w: number, h: number, phone?: boolean, moved?: boolean }

/** WHICH FLOATING WINDOW WEARS THE FRONT MARK (Astra DP-10): the newest he can see in the app's one list (ui/sheetfocus.ts), by its
 *  name; '' with none. There is no second order and no remembered name: a window left up behind another tab is passed over and is in
 *  front again when he comes back to it, and one nothing draws is never in front. */
export const frontWin = (): string => windowsUp(true).at(-1) ?? ''
/** …and the same for a window as it is drawn: drawn again whenever another opens, closes or is pressed */
export const useIsFront = (id: string): boolean => useSyncExternalStore(subscribeEscOrder, () => frontWin() === id)
/** brought forward by a press or its door; true where that changed which window wears the mark (the caller repaints). A name nothing
 *  draws changes nothing */
export function raiseWin(id: string): boolean {
  const was = frontWin()
  escToTop(id)
  return frontWin() !== was
}

/* EACH EXPLICIT OPENING OF THE ALL AVAIL OR CHANGES WINDOW IS COUNTED (the code reads of 17 Nov 26, D): opened again from
   another count while up, the window is the same window, so nothing re-ran its Escape entry and Escape gave the keys back
   to the FIRST count. The count is the window's open key for the one Escape list (sheetfocus.ts useEscWindow): a door
   that opens it bumps it (availopen.ts, changesopen.ts), a redraw never does. */
const OPENS = new Map<string, number>()
export function countOpen(id: string): void { OPENS.set(id, (OPENS.get(id) || 0) + 1) }
export const openKey = (id: string): string => 'open' + (OPENS.get(id) || 0)

export const phoneLayout = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width:620px)').matches

/* A FINGER ON A WINDOW NEVER SCROLLS THE PAGE BEHIND IT (owner D686, 9 Oct 26; confirmed on his iPhone, D703). Where what
   is in the window FITS, or has reached its top or its foot, an iPhone hands the swipe on to the page behind; the
   stylesheet's `overscroll-behavior:contain` holds it only where there is something to scroll. So the window decides
   itself: a swipe up or down that began on `n` is left alone while something INSIDE it can still move that way, and is
   otherwise taken by nobody. A native listener, not React's: only a non-passive one may stop a touch move. Sideways
   swipes are not its business. One body for every window that holds a finger (FloatWindow.tsx; the schedule's own input
   window, inputedit.tsx — [SCHED-INPUT-WINDOW-PHONE], 18 Oct 26). Returns the clean-up.
   WHERE THE FINGER CAME DOWN IS HEARD AT THE WINDOW, before anything under it: a question card stops that event for what is
   under it (ui/AskCard.tsx swallowRest), and the swipe was then measured from his last tap, so the list under "Discard what
   you typed?", which stays up (D4942), would not scroll (a code read, 1 Jan 27). */
export function holdPageScroll(n: HTMLElement): () => void {
  let x0 = 0, y0 = 0
  const start = (e: TouchEvent) => { const t = e.touches && e.touches[0]; if (t && n.contains(e.target as Node)) { x0 = t.clientX; y0 = t.clientY } }
  const move = (e: TouchEvent) => {
    const t = e.touches && e.touches[0]
    if (!t || e.touches.length !== 1 || !e.cancelable) return
    const dy = t.clientY - y0, dx = t.clientX - x0
    if (Math.abs(dy) <= Math.abs(dx)) return
    for (let a = e.target as HTMLElement | null; a; a = a.parentElement) {
      const oy = getComputedStyle(a).overflowY
      if ((oy === 'auto' || oy === 'scroll') && a.scrollHeight > a.clientHeight + 1) {
        /* finger down: what is above comes into view — it can, unless it is at its top; finger up: unless at its foot */
        if (dy > 0 ? a.scrollTop > 0 : a.scrollTop + a.clientHeight < a.scrollHeight - 1) return
      }
      if (a === n) break
    }
    e.preventDefault()
  }
  window.addEventListener('touchstart', start, { capture: true, passive: true })
  n.addEventListener('touchmove', move, { passive: false })
  return () => { window.removeEventListener('touchstart', start, { capture: true }); n.removeEventListener('touchmove', move) }
}

/* THE BOARD'S PREVIEW BAR — the one thing a floating window must never open over ([AVAILWIN-PREVIEW-BAR], 28 Sep 26;
   the amendment re-test's W2-F7). On a preview the board's side column opens with the bar that is the way home —
   "← Back to live copy", "Load onto working copy" (armed: "Discard N edits & load — confirm", "Keep editing") — and both
   windows' stylesheet corner (right 16, top 96) sat right over it. ONE body for both windows: `clear` is the bar when it
   is shown (null otherwise), `watch` the panel the board rewrites it in (`#sbWarn`, SchedBoard.tsx), so a bar that
   appears, grows when armed, or goes re-places the window at once. The edit week and View-only need none (measured:
   the corner sits over the week's crew palette there, and View-only's bar carries no button); the phone's windows are
   the bottom panel and the bar sits at the top of the board's scroller. */
export const BOARD_BAR = {
  clear: (): Element | null => {
    const b = document.querySelector('#schedBoard:not([hidden]) #sbWarn .dprev-bar') as HTMLElement | null
    return b && (b.offsetWidth || b.offsetHeight) ? b : null
  },
  watch: (): Element | null => document.getElementById('sbWarn'),
}

/* THE TOP BAR A WINDOW OPENS UNDER ([FLOATWIN-TWO-LINE-BAR], 21 Oct 26). The stylesheet's corner (top 96) clears a
   one-line top bar, 57–58 tall; but on the schedule pages and the Inputs page the bar runs to two lines at most desktop
   widths between about 900 and 1366 — 103–104 tall, measured 21 Oct 26 — and every window lay over its last 7px. So a
   window he has not placed opens 8px below the bar's REAL bottom — measured, as the failed-save band follows the bar
   (SaveStatus.tsx). When the bar's height changes the window is placed again by what changed it: a failed save's band
   or the OIL bar arriving sends a resize (ui/Shell.tsx), the store's change re-draws the window, and a page change
   closes it. (A watch on the bar's own height was tried and dropped: breaking it turned no test red and no route was
   found by which the bar changes height with the window open and none of those three — the night's break test 3.) Only where the bar is what lies under
   the window's top edge, asked of the browser with the window itself left out: under the open Scheduler Board — a
   full-screen surface laid over the top bar — the bar is covered, and the board's OWN bar is what lies there instead.
   THE BOARD'S BAR (owner D1106, 21 Oct 26 — [FLOATWIN-BOARD-BAR]): the corner lay over its right end at every desktop
   width (its foot 106 at 1366 and wider, 145 at 1200, 186 at 1024), covering the bell, Insights and ✓ Done; so over
   the open board a window he has not placed opens 8px below the board's bar, by the same rule as the top bar's. */
/* where a window the app places must start, so that it lies under none of the bars — the top bar (with a failed save's
   band, which is part of it), the board's bar, the board's preview bar (`clear`) — 8px below the lowest it meets; 0 when it
   meets none and the stylesheet's corner stands. `r` is the window where the stylesheet put it. */
function clearTop(n: HTMLElement, r: DOMRect, clear?: () => Element | null): number {
  let top = 0
  for (const c of [...barsUnder(n, r), clear ? clear() : null]) {
    if (!c) continue
    const q = c.getBoundingClientRect()
    if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) top = Math.max(top, Math.round(q.bottom + 8))
  }
  return top
}
const BARS = (): Element[] => [document.getElementById('burger')?.closest('.topbar'), document.querySelector('#schedBoard:not([hidden]) .sb-top')]
  .filter((b): b is Element => !!b)
function barsUnder(n: HTMLElement, r: DOMRect): Element[] {
  if (typeof document.elementsFromPoint !== 'function') return []
  return BARS().filter(bar => {
    const q = bar.getBoundingClientRect()
    if (!(q.height > 0 && q.width > 0) || r.top >= q.bottom || r.bottom <= q.top || q.left >= r.right || q.right <= r.left) return false
    const x = Math.min(Math.max(r.left + r.width / 2, q.left), q.right - 1, window.innerWidth - 1), y = (Math.max(r.top, q.top) + q.bottom) / 2
    /* every movable window is left out, not only this one: two of them open together each met the OTHER there, and
       neither moved (the look-and-keys read, finding 2); each places itself */
    const under = document.elementsFromPoint(x, y).find(e => !e.closest('.floatwin, .chgwin, .availwin'))
    return !!under && bar.contains(under)
  })
}

/* `open` — whether the window is up; `getBox`/`setBox` — the caller's module box; `deps` — what makes a NEW window
   (the observers are re-armed on it); `closeSel` — the bar's close button, which never starts a drag; `clear`/`watch`
   — what a window he has not placed opens clear of, and where that thing is rewritten (BOARD_BAR above) */
export function useFloatWin(opts: {
  open: boolean
  getBox: () => FloatBox | null
  setBox: (b: FloatBox | null) => void
  deps: any[]
  closeSel?: string
  /** FloatWin fits its content. The two resizable lists keep his size. */
  size?: 'content' | 'rests'
  clear?: () => Element | null
  watch?: () => Element | null
  /** the window is being moved by a hand of the caller's own (FloatWindow.tsx, the phone panel's two heights): place() waits */
  pulled?: () => boolean
}) {
  const { open, getBox, setBox, deps } = opts
  const el = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ dx: number, dy: number, w: number, h: number, x0: number, y0: number, moved: boolean } | null>(null)

  /* BELOW "NOT SAVED" (D4437). `down`: place() has put the window below the warning, and its box still says where he had it. `held`: it is
     held shorter than its size, which is still his. `kept`: the held height he let it go at, kept until the warning goes, so that it does not
     jump taller under his hand; 0 for none */
  const down = useRef(false), held = useRef(false), kept = useRef(0)
  const holdTo = (n: HTMLElement, h: number) => { n.style.maxHeight = h + 'px'; n.style.minHeight = '0px'; held.current = true }
  /* THE ONE BODY THAT STANDS IT SOMEWHERE. `h`, given where it is put lower than its own place: taller than the room left, it is held to it,
     its foot 12 above the screen's */
  const standAt = (n: HTMLElement, top: number, h = 0) => {
    const phone = phoneLayout()
    n.style.top = top + 'px'
    if (opts.size === 'content' || (opts.size === 'rests' && !phone)) {
      n.style.width = n.style.height = ''
      n.style.maxHeight = Math.max(160, window.innerHeight - top - (phone ? 6 : 8)) + 'px'
      return
    }
    const left = Math.max(0, window.innerHeight - top - 12)
    if (h > left) holdTo(n, left)
  }

  /* THE ROOM UNDER THE BARS, for a stylesheet whose window has a smallest height (.chgwin): a smallest height beats a cap, so
     on a short screen the changes window's foot hung below the screen under the look banner (the read of 25 Dec 26; 613 on a
     screen of 600). It is said wherever the app picks the top, and taken back wherever the cap is */
  const room = (n: HTMLElement, px?: number) => { if (px === undefined) n.style.removeProperty('--win-room'); else n.style.setProperty('--win-room', px + 'px') }
  const place = () => {
    const n = el.current
    if (!open) kept.current = 0
    if (!n || !open || drag.current || opts.pulled?.()) return
    /* WHAT HE HAD SCROLLED TO STAYS (walk w of the holiday warning, 29 Dec 26). Below, the height limit is taken off and written anew at every drawing; measured in between,
       the window is whole, its contents have nothing to scroll, and Chrome puts them back to their top: a date pressed in a form dragged low on a tall phone threw it there */
    const list = n.style.maxHeight ? n.querySelector('.win-body') : null, at = list ? list.scrollTop : 0
    stand(n)
    if (list && at && list.scrollTop !== at) list.scrollTop = at
  }
  const stand = (n: HTMLElement) => {
    down.current = held.current = false
    n.style.minHeight = ''
    placeOwn(n)
    /* its own place first, then what the warning asks of it: worked out afresh each time, so it goes back by itself. Nothing more is measured
       while no save has failed */
    const band = warningBand()
    if (!band) { kept.current = 0; return }
    const r = n.getBoundingClientRect()
    /* (its place less what it is raised by for a phone's keys — kbscroll.ts) */
    const to = belowWarning(r.top - fixedOrigin().top + +(n.dataset.kblift || 0), r.height, band)
    if (to == null) { if (kept.current && r.height > kept.current) holdTo(n, kept.current); return }
    kept.current = 0; down.current = true
    /* a phone's window in the middle of the screen is held there by both its edges (22-float-windows.css); its day panel stretches to its foot */
    if (phoneLayout() && opts.size !== 'rests') n.style.bottom = 'auto'
    standAt(n, to, r.height)
  }
  /* where it stands with no warning up */
  const placeOwn = (n: HTMLElement) => {
    const b = getBox()
    const phone = phoneLayout()
    /* `data-placed` says "he put this window here" — a desktop box of his own. The failed-save rule that lowers and
       shortens a window at its DEFAULT spot (17-save-status.css) must not reach a placed one: a stylesheet cap would
       shrink it, and the ResizeObserver below would then record the shrunken height as the size he chose
       ([SAVE-NOTE-COVERS], Astra's second read R2-2). */
    n.toggleAttribute('data-placed', !!b && !b.phone && !phone)
    if (!b || !!b.phone !== phone) {
      n.style.left = n.style.top = n.style.right = n.style.bottom = n.style.width = n.style.height = n.style.maxHeight = ''
      room(n)
      /* HIS PLACE IS HIS; THE STYLESHEET'S CORNER YIELDS TO THE TOP BAR AND THE PREVIEW BAR. Only a window he has not
         placed, on a desktop: when the top bar lies under the corner (barsUnder, above), or the board's preview bar is
         shown and the corner overlaps it, the window starts just below the lower of the two, and is capped to
         end on the screen. Only `top`, `max-height` and the room are written — never width or height — so the ResizeObserver
         below never mistakes this for a size he chose, and the next place() with no bar clears both again. */
      if (phone) return
      const top = clearTop(n, n.getBoundingClientRect(), opts.clear)
      if (top) {
        const left = Math.max(0, window.innerHeight - top - 12)
        n.style.top = top + 'px'
        n.style.maxHeight = left + 'px'
        room(n, left)
      }
      return
    }
    n.style.maxHeight = ''
    room(n)
    /* A title tap or resize lost the cap and Save without a redraw (chat 481, 19 Dec 26).
       Fit on every placement, from the unlifted top even with the phone's keys up. */
    const fit = opts.size === 'content' || (opts.size === 'rests' && !phone)
    const gap = phone ? 6 : 8
    /* He can park just the title on screen. Only lift the window if even that no longer fits. */
    const lastTitleTop = titleRoom().foot
    const fallbackTop = fit ? Math.min(window.innerHeight - 160 - gap, lastTitleTop) : lastTitleTop
    const movedTop = Math.max(0, b.y <= lastTitleTop ? b.y : fallbackTop)
    if (phone) {
      /* the phone panel is the stylesheet's — only how far he dragged it up or down is his, so only its top is
         written, clamped so the bar stays on screen */
      n.style.left = n.style.right = n.style.width = n.style.height = ''
      n.style.bottom = 'auto'
      standAt(n, movedTop)
      return
    }
    n.style.right = 'auto'; n.style.bottom = 'auto'
    n.style.width = b.w + 'px'; n.style.height = b.h + 'px'
    if (!b.moved) {
      /* RESIZED, NEVER MOVED ([WIN-RESIZED-OVER-RETRY], 30 Oct 26): the size is his, the place the app's. Where
         the top bar is two lines (1200, 1366) such a window kept the top it had under the bar, and a failed save's band
         grew under it — "Not saved" and Retry lay under the window. So its top is worked out as an unplaced window's is:
         the stylesheet's corner, or 8px below the lowest bar it meets; its left edge and its size stay his. Where it has
         moved down, its foot is held on the screen by standAt — which the ResizeObserver below never records as his size. */
      n.style.top = ''
      /* its left edge is his BEFORE the window is measured ([BANNER-OLD-FINDS], the walk's Fable W6 / Astra 20, 4 Dec 26):
         the first placement after a corner resize found `left` still empty (the unplaced branch above had cleared it, and
         `right` is 'auto' here), so the window was measured at the screen's left edge, met the board's full-width bar but
         never the preview bar in the side column, and stood over Back, the confirm and Keep editing */
      n.style.left = Math.min(Math.max(0, b.x), Math.max(0, window.innerWidth - b.w)) + 'px'
      const r0 = n.getBoundingClientRect()
      const top = clearTop(n, r0, opts.clear)
      if (top) room(n, Math.max(0, window.innerHeight - top - 12))
      standAt(n, top || Math.round(r0.top), top ? b.h : 0)
      n.style.left = Math.min(Math.max(0, b.x), Math.max(0, window.innerWidth - n.getBoundingClientRect().width)) + 'px'
      return
    }
    /* The app never grows it past the foot of the screen: let go whole at 346 tall on a short one, its smallest height (371) stood
       it at 613 of 600 on the next redraw. So that height yields to the room under him, or to the size he left if that is more */
    room(n, Math.max(b.h, window.innerHeight - movedTop - 12))
    /* measured AFTER the size is written, so the stylesheet's max-width and max-height have had their say */
    const r = n.getBoundingClientRect()
    const x = Math.min(Math.max(0, b.x), Math.max(0, window.innerWidth - r.width))
    n.style.left = x + 'px'
    standAt(n, movedTop)
  }
  useLayoutEffect(place)
  /* TODAY'S place, getBox and setBox for the three listeners below, which are armed once per window (`deps`), not once
     per render. Written after each commit, never during a render React may throw away; every reader is a listener that
     runs later (a resize, a mutation of the board's panel, a change of the window's size), never inside a render. */
  const live = useRef({ place, getBox, setBox })
  useLayoutEffect(() => { live.current = { place, getBox, setBox } })
  /* `deps` is the CALLER's list — what makes a NEW window (the hook's contract, as useEffect's own); `open` and the
     window's identity are in every caller's list, and everything else is read live through the ref above. */
  useEffect(() => {
    if (!open) return
    const on = () => live.current.place()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps say when a new window opens; the rest is read live through `live`
  }, deps)
  /* THE BOARD'S BAR MOVES WHEN THE BOARD SCROLLS — on a phone on its side, where the board scrolls as one page and its
     head goes up and away over the bar (owner D1780). A window opened with the head away rests at the stylesheet's
     corner; scrolled back, the head brought the bar down under it, over the bell, Insights and ✓ Done (D1106 — the two
     code reads of 8 Nov 26). So while a window is up, the board's own scroll places it again, in the same frame, by
     the same rule: a window he has moved keeps his place (but below "Not saved", D4437); one he has not, or only resized, starts below the bar.
     THE PREVIEW BAR MOVES WHEN ITS OWN BOX SCROLLS ([BANNER-OLD-FINDS] L8's other door — Fable's scenario design of
     4 Dec 26, reproduced by chat 271): the board's preview bar sits inside the Live Checks box, which scrolls; a window
     opened with the bar scrolled out of sight takes the corner, and the bar scrolled back came down under it, neither
     replaced nor resized. So a scroll of any box that holds the bar places the window again too. */
  const clearIn = opts.clear
  useEffect(() => {
    if (!open) return
    const holdsBar = (t: EventTarget | null) => { const c = clearIn ? clearIn() : null; return !!c && t instanceof Element && t.contains(c) }
    const on = (e: Event) => { if ((e.target as HTMLElement | null)?.id === 'schedBoard' || holdsBar(e.target)) live.current.place() }
    document.addEventListener('scroll', on, { capture: true, passive: true })
    return () => document.removeEventListener('scroll', on, { capture: true })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps say when a new window opens; the rest is read live through `live`
  }, deps)
  /* THE EXACT MOMENT THE BAR CHANGES. The board writes its preview bar in a PASSIVE effect, after this window's layout
     effect has placed it, so a preview started while the window is open would be measured one render late. The board
     REPLACES the panel's markup whenever the bar appears, is armed or goes, so a watch on that panel's children re-places
     the window then — whatever order the two components mount in. The ref keeps the observer calling today's place(). */
  /* …AND THE MOMENT IT ONLY CHANGES SIZE ([BANNER-OLD-FINDS] L8, Astra's code read of 4 Dec 26, reproduced on the running
     board by chat 271). Narrowing the board's side column by its grip, by a drag or by the keys, wraps the bar's words
     onto more rows: the bar grows downwards without being replaced, so the watch on the panel never fired and the window
     stayed over the bar's lower words and its buttons (Discard & load, Keep editing). So the bar the window keeps clear of
     is watched for its SIZE too, and a bar the panel replaces is watched in its place; both watches end with the window.
     place() keeps its own rules: a window he dragged keeps his place, one only resized keeps his size, the phone panel
     the stylesheet's. */
  const panelOf = opts.watch
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- both observers are disconnected by the cleanup returned on each path; the resize watch's observe() sits in track(), which the check does not follow
  useEffect(() => {
    const w = open && panelOf ? panelOf() : null
    if (!w || typeof MutationObserver === 'undefined') return
    if (!clearIn || typeof ResizeObserver === 'undefined') {
      const mo0 = new MutationObserver(() => live.current.place())
      mo0.observe(w, { childList: true })
      return () => mo0.disconnect()
    }
    const ro = new ResizeObserver(() => live.current.place())
    let seen: Element | null = null
    const track = () => {
      const c = clearIn()
      if (c === seen) return
      if (seen) ro.unobserve(seen)
      seen = c
      if (c) ro.observe(c)
    }
    track()
    const mo = new MutationObserver(() => { track(); live.current.place() })
    mo.observe(w, { childList: true })
    return () => { mo.disconnect(); ro.disconnect() }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps say when a new window opens; the panel and its bar are found afresh each time it does
  }, deps)

  useEffect(() => {
    const n = el.current
    if (!n || !open || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      if (drag.current) return
      const b = live.current.getBox()
      /* a phone's size is the stylesheet's; one that grew in the middle of the screen may have come up over "Not saved" (D4437) */
      if (phoneLayout() || (b && b.phone)) { if (warningBand()) live.current.place(); return }
      if (!b && !n.style.width && !n.style.height) return
      const r = n.getBoundingClientRect()
      if (b && Math.abs(r.width - b.w) < 1 && Math.abs(r.height - b.h) < 1) return
      /* a window held shorter while it stands lower (standAt): the held height is not his size, nor the lower place his */
      const cap = parseFloat(n.style.maxHeight)
      const short = !!b && (held.current || !b.moved) && !!cap && Math.abs(r.height - cap) < 1 && b.h > cap
      if (b && short && Math.abs(r.width - b.w) < 1) return
      /* a size he chose keeps whether he had moved it */
      // A smaller screen does not change his chosen place (chat 481, 20 Dec 26).
      const x = opts.size && b?.moved ? b.x : r.left
      const y = b && (down.current || (opts.size && b.moved)) ? b.y : r.top
      live.current.setBox({ x, y, w: r.width, h: b && short ? b.h : r.height, phone: false, ...(b && b.moved ? { moved: true } : {}) })
    })
    ro.observe(n)
    return () => ro.disconnect()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps say when a new window opens; the box is read live through `live`
  }, deps)

  const onBarDown = (e: React.PointerEvent) => {
    const n = el.current
    if (!n) return
    if ((e.target as HTMLElement).closest(opts.closeSel || '.win-x')) return
    /* raised or held for a phone's keys (kbscroll.ts): put back first, so the drag starts from where it really stands */
    putBack(n)
    const r = n.getBoundingClientRect()
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, x0: e.clientX, y0: e.clientY, moved: false }
    n.style.left = r.left + 'px'; n.style.top = r.top + 'px'
    n.style.right = 'auto'; n.style.bottom = 'auto'
    n.style.width = r.width + 'px'; n.style.height = r.height + 'px'
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* jsdom */ }
    e.preventDefault()
  }
  const onBarMove = (e: React.PointerEvent) => {
    const d = drag.current, n = el.current
    if (!d || !n) return
    /* from the drag's first MOVEMENT it is where he puts it — not from the press: `data-placed` gives back the room a page
       makes for a window at rest, and set at the press it made that page jump on a plain click of the bar (the fresh Opus
       read of chat 29, 8 Nov 26). A tap that never moves ends in place(), as before. */
    if (!d.moved && (Math.abs(e.clientX - d.x0) > 3 || Math.abs(e.clientY - d.y0) > 3)) {
      d.moved = true
      if (!phoneLayout()) n.setAttribute('data-placed', '')
    }
    const x = Math.min(Math.max(0, e.clientX - d.dx), Math.max(0, window.innerWidth - d.w))
    const room = titleRoom(), y = Math.min(Math.max(room.top, e.clientY - d.dy), room.foot)
    n.style.left = x + 'px'; n.style.top = y + 'px'
  }
  const onBarUp = () => {
    const d = drag.current, n = el.current
    if (d && d.moved && n) {
      const r = n.getBoundingClientRect(), b = getBox()
      kept.current = held.current ? r.height : 0
      setBox({ x: r.left, y: r.top, w: r.width, h: b && held.current ? b.h : r.height, phone: phoneLayout(), moved: true })
    }
    drag.current = null
    if (d) place()   // (after a drag too: "Not saved" may have come under the window while he held it — D4437)
    if (d && !d.moved) requestAnimationFrame(refit)   // a tap, not a drag: back above the keys (kbscroll.ts)
  }
  /* true while a drag started on the bar has moved — a tap on the bar is not a drag. NOTHING READS IT TODAY
     ([INP-ROOM-TIDY-2], 14 Nov 26): it came with the move of the drag out of the ALL AVAIL window (28 Sep 26), and no
     window's bar — ALL AVAIL, the changes window, FloatWindow — has ever called it; the "phone bar's own tap" this line
     once named is not a caller. Kept beside the drag it reports on, for a bar that does something of its own on a tap. */
  const dragging = () => !!(drag.current && drag.current.moved)
  return { el, place, onBarDown, onBarMove, onBarUp, dragging }
}
