// The sheet every decision in this app is made in, and the backdrop that
// dismisses it.
//
// Closing a sheet used to be its own ✕ or nothing, so a tap on the grid
// behind it — which is what most people try first — did nothing at all. The
// owner hit that on the counter sheet (10 Aug 26).
//
// The scrim lives HERE, in the wrapper, rather than in each of the seven
// places a sheet is opened: a sheet cannot be written without one, which is a
// stronger guarantee than a component everybody has to remember to add beside
// their own. It is transparent rather than dimmed — these sheets never dimmed
// the grid, and the manning counts behind an open sheet are exactly what
// somebody is reading while they decide.

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import './bidpicker.css'
import { setWarWindowsProbe, warWindowGone, subscribeBands, warBand } from '../../state/typing-hold'
import { setWarSheetsProbe, whileLeavingBy, type FormCount, type WarSheet } from '../../state/guard'
import { MoveBandView } from '../../ui/MoveBand'
import { holdReadOnly } from '../../ui/heldro'
import { followVisible } from '../../ui/vvfollow'
import { belowWarning, holdPageScroll, titleRoom, warningBand } from '../../ui/floatwin'
import { fixedOrigin, screenBox } from '../../ui/kbscroll'
import { escToTop, inNewer, tabHeldOver, useGivesBack, useTurn } from '../../ui/sheetfocus'
import { openedAgain } from '../../ui/opened'
import { lwEscCloses } from './lwescape'
import { usePhone } from './phone'
import { askSheet, blurIn, closeForDay, gridDay, pressAgain, sheetCountAsks, tappedControl } from './sheetask'

/* THE PAGE STAYS FULLY SCROLLABLE UNDER A SHEET (owner, 28 Aug 26 — "enable
   me to still scroll up and down when this window is opened … on the desktop
   if i decide to use the horizontal bar or vertical bar to scroll, this is
   allowed as well"). This REVERSES the 17 Aug "one-scroll" body lock: the page
   used to be frozen (`body.lw-sheet-lock { overflow:hidden }`) so a swipe could
   never jump the grid under a reader. The owner now wants exactly that jump —
   to read the grid behind the panel — so the lock is GONE. The panel itself is
   `position: fixed`, so it does not move with the page; only the grid behind it
   scrolls. The sheet's OWN inner list still keeps `overscroll-behavior: contain`
   (bidpicker.css) so scrolling to the end of the list does not also drag the
   page — that was never the complaint. */

const PAN_THRESH = 6 // px before a gesture commits to an axis

/* THE ORDER THE WAR'S WINDOWS OPENED IN (the fresh read of the M5a fixes, finding 1, 29 Oct 26 — the design guide §3:
   Escape closes what opened last). Escape and the Tab hold below act only for the topmost window, which they used to find
   by DOCUMENT order — the last `.bidsheet` in the page. The person window is portalled to the end of the Leave War page
   (Matrix.tsx), so it was always that last one, whatever opened after it: with it up, a bid window or Grades opened over it
   lost Escape to it, and the bid window no longer held Tab. Each panel is pushed here as it mounts and taken out as it
   goes, so the last entry is the window opened last. */
const OPEN: HTMLElement[] = []
/* …AND THE PAGE ASKS IT WHETHER A WINDOW IS OPEN (the reshape plan §3.2 A-iv "Typed work at the swap"; state/typing-hold.ts):
   an open war window holds the war's swap when his squadron changes under it — his own move at midnight — whatever is
   typed in it, so no form has to report its typing */
setWarWindowsProbe(() => OPEN.length)
/* …AND BESIDE EACH, ITS SHOW-ONLY MARK AND ITS OWN CLOSER (the guard rail, his D2740 — the plan §3.2 (f)): the two sheets
   that only show things (a leave filed on the Inputs page, an OIL award) are opened `showOnly`, and close by themselves at
   a pick; every other sheet refuses it. Kept by panel, read in OPEN's order, handed to the guard's seam (state/guard.ts);
   the count above, which holds the war's swap, is every sheet's, marked or not, as before. */
/* (G1-1 — and, for a sheet whose words a door would lose, its `count`: how many of its boxes differ from how it opened,
   read when asked — the sheet's `count` prop, his D3349, D3613 Q-A, Q-B; state/guard.ts WarSheet) */
/* (G1-4 — and `goesAt`, the sheet's own word that every applied Undo or Redo closes it: the `goesAt` prop below) */
const MARK = new Map<HTMLElement, WarSheet>()
/* (each with its panel as its `key`: the guard's loop that closes every sheet — state/guard.ts closeWarAll, step KR — asks
   by it whether the sheet it closed has left; a sheet leaves OPEN only as it unmounts, so the list stays honest) */
setWarSheetsProbe(() => OPEN.map(n => ({ ...(MARK.get(n) ?? { showOnly: false, close: () => {}, count: () => null }), key: n })))

/* THE BAND ACROSS AN OPEN WINDOW WHEN HIS SQUADRON CHANGES UNDER IT (his D2243 Q7, "as drawn" — docs/mock/
   2026-11-20-multi-sqn-reshape/page.html §7, pictures q7b-d and q7b-p, D1478). While the war loaded is no longer the page's
   own squadron, every open war window carries one band across its top, under its title strip — the failed-save band's
   own look (ui/scheduler/17-save-status.css: the drawn sign, the lead in bold amber, the rest quieter), let out to the
   window's edges — and one button, "Close", the window's own chip (`pchip`, as "Pick a range" is drawn). Close closes the
   window: the swap it held then runs and 149's Leave War opens (typing-hold.ts warWindowGone). His typed words stay
   visible under the band, so he can copy them; nothing is saved by it. On the iPhone the band takes two lines.
   The band is drawn in a slot of its own put after the window's title strip (`.bidsheet-hd`, on every sheet) — the frame
   cannot place it inside a title strip each sheet writes itself. */
function useMoveBand(panelRef: { current: HTMLDivElement | null }, onClose: () => void): ReactNode {
  const band = useSyncExternalStore(subscribeBands, warBand, warBand)
  const up = !!band
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!up || !panel) return
    const el = document.createElement('div')
    el.className = 'moveband-slot'
    /* let out to the window's own edges past its padding, as the board's band is let out past its bar's */
    const cs = getComputedStyle(panel)
    const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0
    el.style.margin = `0 -${pr}px 8px -${pl}px`
    el.style.width = `calc(100% + ${pl + pr}px)`
    const hd = panel.querySelector('.bidsheet-hd')
    if (hd && hd.parentElement) hd.after(el); else panel.prepend(el)
    setSlot(el)
    return () => { el.remove(); setSlot(null) }
  }, [panelRef, up])
  /* A WINDOW OPEN AT A PICK (batch 1's second half §16 D2; his D2323 — the drawing f7a): the band reads "This is 142's. You
     picked 149 — close this to go on." and the window under it is read only, every control greyed — its title strip with
     the ✕ and the band's Close still working (ui/heldro.ts); picking 142 again gives the window back as it was */
  const ro = !!band?.ro
  /* …AND "DISCARD WHAT YOU TYPED?", DRAWN INSIDE IT, STAYS LIVE (G1-6a — the second check's F8; his D3442 reading 17: "the
     window's own ✕ asks"): the card for the ✕ is a part drawn later inside the window, and the lock catches those — dead, its
     ✕ could never close the window. Live, as the Input window keeps its own card (ui/InputWindow.tsx) */
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!ro || !slot || !panel) return
    return holdReadOnly(panel, '.bidsheet-hd, .moveband-slot, .askcard')
  }, [panelRef, ro, slot])
  if (!band || !slot) return null
  return createPortal(<MoveBandView band={band} onClose={onClose} testid="move-band" closeClass="pchip" />, slot)
}

/** How much of the visual viewport must be gone before it counts as a KEYBOARD
 *  rather than a URL bar showing or hiding — below this, a docked panel must
 *  not re-anchor itself. Exported since 6 Sep 26, for the grid's balance bar
 *  (gone with D1491, 28 Oct 26) — two literals for one physical judgement is
 *  the drift seam the house rules name. */
export const KEYBOARD_MIN = 120

/* A FINGER SCROLLS THE GRID ITSELF (owner, 6 Sep 26 — "when a window like
   this is open, the swipe on the background of the leave war doesn't
   decelerate smoothly. Like it stops immediately … fix the swipe animation to
   be exactly the same"; then, of the first fix, "the scrolling is fix …
   however it feels more laggy/stuttery as compared to a window that's
   closed"). Since 28 Aug the scrim forwarded a sideways drag onto `.mx-wrap`
   by hand from pointer events: 1:1 under the finger and dead the instant it
   lifted, because a hand-written scrollLeft carries no momentum. The first
   fix (same day, superseded within hours) made the scrim a native scroller of
   its own, mirrored onto the grid: it coasted, but every step of the coast
   reached the grid as a `scrollLeft` write from a scroll event, so the columns
   moved only when the main thread got round to it. A bare fling runs on the
   compositor and never waits for the main thread; a mirrored one waits behind
   everything a scroll event sets off — the in-motion month draw (Matrix.tsx
   onWrapScroll, 5 Sep), the date-bar sync, the rest timers — and every frame
   that ran long showed as a stutter, which is exactly what the owner then saw.
   Nothing that drives the grid from JavaScript can be "exactly the same"; only
   the grid being the thing under the finger is.

   So on a touch screen (`(pointer: coarse)`) the scrim no longer takes the
   finger at all: it is `pointer-events: none`, the finger lands on `.mx-wrap`
   and the browser scrolls it the way it does with no sheet up — the same
   drag, fling, deceleration and edge bounce, on the same thread, with
   nothing of ours in between. What the scrim used to do by being in the way —
   swallow a tap (a bare tap on a cell behind an open sheet would open a second
   cell sheet; a press would start a drag-select or a row drag) and dismiss on
   it — a document-level CAPTURE listener does instead: for a press, a tap or a
   click aimed under the sheet it stops propagation before the grid's handlers
   (React's root listener and the grid's own) can see it, closes the sheet on
   the click, and never `preventDefault`s the touch — a stopped touchstart
   still scrolls, a cancelled one would not. The one default it does cancel is
   the compat `mousedown` of a tap, so a tapped cell is not focused (a focus
   scrolls its cell into view: a jump). Moves are left alone: the grid handles
   none, and a listener on every move frame is a cost for nothing.

   A mouse cannot drag-scroll a native scroller, so on a fine pointer the scrim
   stays the interceptor it has been since 28 Aug: drag-to-pan by hand, wheel
   forwarded, click dismisses, hover kept off the grid. A touch screen on a
   fine-pointer device (a touch laptop) gets that hand pan too — 1:1, no coast
   — the pre-6 Sep behaviour; docs/leavewar/known-gaps.md records it. */

/* Everything a bare tap or press on the grid sets off, in the order a touch
   produces them; `click` is the one the shield also acts on. */
const SHIELDED = ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'touchcancel', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu'] as const

function useGridPan(movedRef: { current: boolean }, tapRef: { current: (t: EventTarget | null) => void }, panelRef: { current: HTMLElement | null }, turn: number) {
  const scrimRef = useRef<HTMLDivElement>(null)
  // A layout effect: the scrim must be out of the finger's way, and the
  // shield in place, before a finger can land on the freshly-opened sheet.
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- every listener added here is removed by the cleanup returned below; the touch screen's shield is added and removed in the same loop over SHIELDED, which the check does not follow
  useLayoutEffect(() => {
    const scrim = scrimRef.current
    if (!scrim) return
    // `.mx-wrap` is Leave War's own (and only) sideways scroller — the class
    // appears nowhere in Raptor's scheduler, so no page scope is needed.
    const grid = () => document.querySelector<HTMLElement>('.mx-wrap')

    // ---- the touch screen: the finger goes to the grid, the shield takes the tap
    // Decided ONCE, here, and the scrim's own pointer-events follow the same
    // answer as an inline style (React never sets `style` on the scrim, so it
    // is left alone), so the two can never disagree. jsdom has no matchMedia:
    // a fine pointer, the scrim in the way, as every scrim test expects.
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
    scrim.style.pointerEvents = coarse ? 'none' : ''
    const shield = (e: Event) => {
      // KEPT-MOUNTED guard, as the Escape listener's: the Leave War tab stays
      // mounted behind a tab switch, so a sheet left open would otherwise eat
      // every tap on a RAPTOR page. Act only while this section is showing.
      const pg = document.getElementById('page-leavewar')
      if (pg && !pg.classList.contains('on')) return
      const t = e.target
      if (!(t instanceof Node)) return
      /* Not "under the sheet": the scrim itself, this sheet, AND WHATEVER OPENED OVER IT SINCE, read from the app's one list
         (ui/sheetfocus.ts inNewer). It was a list of names here - another sheet, the date calendar, the Events list's note, a question,
         a pop-up - each added after its own taps had been eaten and the sheet behind it closed instead; the floating windows never
         were, so "No to all" in the OIL list closed the Events list under it (round 15's reads, row 13). What is in the list is drawn
         over this sheet, so a tap there is a tap on it. */
      if (scrim.contains(t) || panelRef.current?.contains(t) || inNewer(turn, t)) return
      const el = t instanceof Element ? t : t.parentElement
      // A reachable Undo or Redo owns the question and must resume that step on Discard (D4005).
      if (el?.closest('#undoBtn:enabled, #redoBtn:enabled')) return
      /* Timing sits outside the sheet too, and outside the list. Its tap lost the picked bidding date (chat 481, 19 Dec 26). */
      /* nor is the date calendar's see-through patch, which nobody opens: it takes the second half of the tap that opened the calendar or
         picked a date (ui/DateBox.tsx), and a tap let past it closed the window he was typing in (the read of 23 Dec 26) */
      if (el?.closest('#timingRoot, .dcal-patch')) return
      e.stopPropagation()
      if (e.type === 'mousedown') e.preventDefault()
      /* the tap closes the sheet — by its way out that asks first (G1-6a: the tap handed on, for the control it landed on) */
      if (e.type === 'click') tapRef.current(t)
    }
    if (coarse) for (const type of SHIELDED) document.addEventListener(type, shield, true)

    // ---- the fine pointer: drag-to-pan by hand, as since 28 Aug -------------
    let x0 = 0, y0 = 0, sl0 = 0, axis: '' | 'x' | 'y' = '', captured = false
    // Whether a press is in progress. A mouse fires `pointermove` on a bare
    // HOVER too, and the scrim covers the whole page behind a sheet — so
    // without this, the first mouse motion after a sheet opened was read as a
    // drag from (0,0), forwarded as `scrollLeft = 0 − clientX`, and the grid
    // snapped back to January (owner, 2 Sep 26 — "when I click on a date in
    // September the month in the background jumps back to JAN"). `buttons`
    // alone is not enough: a touch reports it too, but pointer capture can
    // deliver a move after the release on some browsers, so the press is
    // tracked here as well — and a mouse whose button has gone up (released
    // over the panel, say, where the scrim never hears the `pointerup`) ends
    // the press on its next move rather than panning from the stale origin.
    let pressed = false
    const down = (e: PointerEvent) => {
      const g = grid()
      x0 = e.clientX; y0 = e.clientY; sl0 = g ? g.scrollLeft : 0
      axis = ''; movedRef.current = false; captured = false; pressed = true
    }
    const move = (e: PointerEvent) => {
      if (!pressed) return
      if (e.pointerType === 'mouse' && e.buttons === 0) { pressed = false; return }
      const dx = e.clientX - x0, dy = e.clientY - y0
      if (!axis) {
        if (Math.abs(dx) < PAN_THRESH && Math.abs(dy) < PAN_THRESH) return
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        movedRef.current = true // a committed drag, either axis, is no longer a tap
      }
      if (axis === 'x') {
        // Capture only now, so a vertical drag is left to the browser's own
        // page pan (touch-action: pan-y) rather than swallowed here.
        if (!captured) { try { scrim.setPointerCapture(e.pointerId); captured = true } catch { /* jsdom / unsupported */ } }
        const g = grid()
        if (g) g.scrollLeft = sl0 - dx
        e.preventDefault()
      }
      // axis === 'y': do nothing — the browser pans the page up-down natively.
    }
    const upOrCancel = (e: PointerEvent) => {
      if (captured) { try { scrim.releasePointerCapture(e.pointerId) } catch { /* ignore */ } }
      captured = false; pressed = false
    }
    const wheel = (e: WheelEvent) => {
      const g = grid()
      if (!g) return
      const d = Math.abs(e.deltaX) > 0 ? e.deltaX : (e.shiftKey ? e.deltaY : 0)
      if (!d) return // a plain vertical wheel: let the page scroll up-down, as asked
      g.scrollLeft += d
      e.preventDefault()
    }

    scrim.addEventListener('pointerdown', down)
    scrim.addEventListener('pointermove', move)
    scrim.addEventListener('pointerup', upOrCancel)
    scrim.addEventListener('pointercancel', upOrCancel)
    scrim.addEventListener('wheel', wheel, { passive: false })
    return () => {
      if (coarse) for (const type of SHIELDED) document.removeEventListener(type, shield, true)
      scrim.removeEventListener('pointerdown', down)
      scrim.removeEventListener('pointermove', move)
      scrim.removeEventListener('pointerup', upOrCancel)
      scrim.removeEventListener('pointercancel', upOrCancel)
      scrim.removeEventListener('wheel', wheel)
    }
  }, [movedRef, tapRef, panelRef, turn])
  return scrimRef
}

/* THE PANEL IS MOVABLE (owner, 28 Aug 26 — "make this window movable, so that
   it doesnt block my view"). Its title strip (`.bidsheet-hd`, present on every
   sheet) is the drag handle: pressing anywhere on it but a button and dragging
   slides the whole panel via a translate offset, clamped so the handle can
   never be lost off-screen. The offset lives in CSS custom properties on the
   panel so it composes with the panel's own `translateX(-50%)` centering
   without React re-rendering the sheet on every pointer frame. It resets to
   zero whenever the sheet remounts (a fresh open), which is the behaviour the
   owner expects — a panel opens where it always did, then he moves it. */
function useSheetDrag(enabled = true) {
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !enabled) return
    const handle = panel.querySelector<HTMLElement>('.bidsheet-hd')
    if (!handle) return

    let dx = 0, dy = 0            // committed offset
    let px = 0, py = 0           // pointer at drag start
    let dx0 = 0, dy0 = 0         // offset at drag start
    let rect0: DOMRect | null = null
    let dragging = false

    const setVars = () => {
      panel.style.setProperty('--lw-dx', `${dx}px`)
      panel.style.setProperty('--lw-dy', `${dy}px`)
    }
    /* BELOW "NOT SAVED" (his D4437; the rule is ui/floatwin.ts belowWarning, every movable window's). How far the app has it down is an offset
       of its own beside his, never written into his, so it goes back by itself. Taller than the room left, it is held shorter: by its height,
       which nothing else writes (its greatest height is the keyboard follower's, below), its foot no lower than where a window of the war
       stands, over Approvals' slim bar or the screen's foot. Nothing is measured while no save has failed. */
    let low = 0, short = false, since = false          // `since`: he has moved it since the app put it down
    const topOf = () => panel.getBoundingClientRect().top - fixedOrigin().top
    /* HELD SHORTER, ITS BOX NO LONGER CHANGES WITH WHAT IT HOLDS: the event window's calendar put away left it as tall as it was held, Save half way up
       over an empty panel (30 Dec 26). So while it is held its parts are watched, and it is as tall as they are, never over what it was held to */
    let held = 0, watched = new WeakSet<Element>()
    const refit = () => {
      if (!short) return
      const at = panel.scrollTop
      panel.style.height = ''
      if (panel.getBoundingClientRect().height > held) panel.style.height = `${held}px`
      if (panel.scrollTop !== at) panel.scrollTop = at
      watch()
    }
    const parts = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refit)
    /* each part once (another view of the window brings others): to watch one again is told as a change, without end */
    const watch = () => { for (const c of panel.children) if (!watched.has(c)) { watched.add(c); parts?.observe(c) } }
    const unwatch = () => { parts?.disconnect(); watched = new WeakSet() }
    const clearOfWarning = () => {
      if (dragging) return
      const band = warningBand()
      if (!band && !low && !short) return
      /* let go while held short: as short until the warning goes, then its own size, its title where he put it */
      if (band && since && short) { refit(); if (topOf() >= band.bottom) return }
      const at = since && short ? topOf() : null
      panel.style.removeProperty('--lw-warn')
      if (short) { panel.style.height = ''; unwatch() }
      low = 0; short = since = false
      if (at != null) { dy += at - topOf(); setVars() }
      const h = panel.getBoundingClientRect().height, to = belowWarning(topOf(), h, band)
      if (to == null) return
      const slim = document.querySelector('[data-testid="appr-slim"]')?.getBoundingClientRect()
      const room = Math.max(0, (slim?.height ? slim.top - fixedOrigin().top - 8 : window.innerHeight - 14) - to)
      if (h > room) { panel.style.height = `${room}px`; held = room; short = true; watch() }
      low = to - topOf()
      panel.style.setProperty('--lw-warn', `${low}px`)
    }
    /* the warning comes and goes with a resize (ui/Shell.tsx), on which a window may dock itself again (PersonWindow.tsx): read once they
       all have; and as it opens or changes its size */
    let frame = 0
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(clearOfWarning) }
    window.addEventListener('resize', soon)
    const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(clearOfWarning)
    sized?.observe(panel)
    const down = (e: PointerEvent) => {
      // The ✕ and any control on the header keep doing their own job — a tick and its words too ("Approve what I enter",
      // M3's walk, fault A1: the drag captured the press, so a mouse click or a Safari tap never reached the tick).
      if ((e.target as HTMLElement).closest('button, label, input, select, textarea, a')) return
      dragging = true
      px = e.clientX; py = e.clientY; dx0 = dx; dy0 = dy
      rect0 = panel.getBoundingClientRect()
      try { handle.setPointerCapture(e.pointerId) } catch { /* jsdom / unsupported */ }
      e.preventDefault()
    }
    const move = (e: PointerEvent) => {
      if (!dragging || !rect0) return
      /* moved, not only pressed: where the app has put it is his place now */
      if ((low || short) && !since && (Math.abs(e.clientX - px) > 3 || Math.abs(e.clientY - py) > 3)) {
        since = true
        dy0 += low; low = 0
        panel.style.removeProperty('--lw-warn')
      }
      const rawDx = dx0 + (e.clientX - px)
      const rawDy = dy0 + (e.clientY - py)
      // Clamp against the viewport so at least a strip of the handle always
      // stays reachable — never lose the panel behind the top bar or an edge.
      // Prefer the VISUAL viewport when there is one: a phone keyboard shrinks
      // and pans it while innerWidth/innerHeight stay the layout size, so a
      // keyboard-up drag clamped to the layout size could still shove the panel
      // behind the keys. jsdom has no visualViewport, so this falls straight
      // back to the layout size and the drag-clamp tests are byte-identical.
      const KEEP = 48
      const topbar = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0
      const vv = window.visualViewport
      /* the visible slice in the measure the panel's box is given in (ui/kbscroll.ts screenBox — his iPhone, the keys up
         and the screen panned, measures from the visible top) */
      const sb = vv ? screenBox(vv) : null
      const vLeft = sb ? sb.left : 0, vTop = sb ? sb.top : 0
      const vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight
      const left0 = rect0.left, top0 = rect0.top
      const minLeft = vLeft + KEEP - rect0.width, maxLeft = vLeft + vw - KEEP
      /* (…nor let go over "Not saved", nor with its title behind the phone's slim Changes bar: ui/floatwin.ts titleRoom, every movable window's) */
      const room = titleRoom(), minTop = Math.max(topbar, vTop, room.top), maxTop = Math.max(minTop, Math.min(vTop + vh - KEEP, room.foot))
      const clampedLeft = Math.min(Math.max(left0 + (rawDx - dx0), minLeft), maxLeft)
      const clampedTop = Math.min(Math.max(top0 + (rawDy - dy0), minTop), maxTop)
      dx = dx0 + (clampedLeft - left0)
      dy = dy0 + (clampedTop - top0)
      setVars()
      e.preventDefault()
    }
    const up = (e: PointerEvent) => {
      dragging = false
      try { handle.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
      clearOfWarning()
    }
    handle.addEventListener('pointerdown', down)
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
    return () => {
      handle.removeEventListener('pointerdown', down)
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', up)
      /* re-armed when `enabled` changes — a phone turned past the full page's width (D1264; the fresh read's F3): the
         drag offset goes with it, so the sheet it becomes opens where a sheet always does */
      panel.style.removeProperty('--lw-dx')
      panel.style.removeProperty('--lw-dy')
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', soon)
      sized?.disconnect(); parts?.disconnect()
      panel.style.removeProperty('--lw-warn')
      if (short) panel.style.height = ''
    }
  }, [enabled])
  return panelRef
}

/* KEYBOARD-AWARE ANCHORING (owner, 31 Aug 26 — "can this fit the top area of
   the screen [so] the save buttons and calendar don't get blocked by the
   keyboard"). A sheet with a focused field raises a phone's on-screen keyboard;
   because the panel is `position:fixed` with `bottom:14px` — LAYOUT coordinates
   — while the keyboard shrinks and pans the VISUAL viewport, the panel's lower
   half (calendar, Save/Delete) lands behind the keys. When the visual viewport
   is shrunk by a keyboard, re-anchor the panel to the top of the visible slice
   and cap its height to that slice, so the whole sheet sits above the keyboard
   and scrolls inside. Mirrors histbubble.ts:place() — the same visual-viewport
   idiom, the same resize+scroll signals (a keyboard pan fires neither a
   document scroll nor a resize on `window`, only on `visualViewport`), the same
   jsdom guard (jsdom has no visualViewport at all). It is a strict no-op
   whenever no keyboard is up, so the default bottom-anchor — and every geometry
   assertion, which all run without a keyboard — is untouched. */
function useKeyboardInset(panelRef: { current: HTMLDivElement | null }) {
  useEffect(() => {
    const vv = window.visualViewport
    const panel = panelRef.current
    if (!vv || !panel) return
    const GAP = 8
    /* WHAT STOOD BEFORE THE KEYS CAME UP, put back when they go (the M5a browser tests, 29 Oct 26): a window that places
       itself — the person window docked at the grid's right edge, the Grades window under "Grades…" — writes its own top
       and height on the panel. This hook used to clear all three on every no-keyboard call (on opening, and on every
       focus change), which dropped such a window to its place in the page's flow, off the screen. Now it touches the
       panel only while a keyboard is up, and on the way down restores exactly what it found. */
    let before: { top: string; bottom: string; maxHeight: string } | null = null
    /* …AND WHAT THIS HOOK ITSELF LAST WROTE (the fresh read of the M5a fixes, finding 5, 29 Oct 26): `before` was taken once,
       at the keys' first frame, so a window that placed itself afresh while they were up — a phone turned sideways while
       typing, the person window docking again (PersonWindow.tsx), Grades the same — had its old place put back on the way
       down: the phone form's empty top on a window whose desktop CSS has none, dropped below the screen. A field that no
       longer holds what this hook wrote was written by another hand, and what it holds now is what goes back. */
    let wrote: { top: string; bottom: string; maxHeight: string } | null = null
    const place = () => {
      /* the layout's full height from the fixed mark (ui/kbscroll.ts screenBox), not the window's: his iPhone gives the
         window's as what is left below the visible top once the keys have panned the screen (684 − 184 = 500), which read
         as no keyboard at all and dropped the sheet back to its foot, under the keys (his recordings of 25 Oct 26) */
      const sb = screenBox(vv)
      if (sb.layH - vv.height <= KEYBOARD_MIN) {
        // No keyboard: drop our overrides, so what stood before (the CSS
        // bottom-anchor + dvh cap, or the window's own place) takes back over.
        // (The host probe's `data-docked` guard, 29 Oct 26 — the person window's top at 860 on an 860-high screen — is
        // folded into this: it kept the person window, but not the Grades window, which places itself the same way.)
        if (before) {
          panel.style.top = before.top
          panel.style.bottom = before.bottom
          panel.style.maxHeight = before.maxHeight
          before = null
        }
        wrote = null
        return
      }
      if (!before) before = { top: panel.style.top, bottom: panel.style.bottom, maxHeight: panel.style.maxHeight }
      else if (wrote) {
        if (panel.style.top !== wrote.top) before.top = panel.style.top
        if (panel.style.bottom !== wrote.bottom) before.bottom = panel.style.bottom
        if (panel.style.maxHeight !== wrote.maxHeight) before.maxHeight = panel.style.maxHeight
      }
      // Zero any drag offset so the top anchor composes cleanly with the
      // panel's own translateX(-50%) centering.
      panel.style.setProperty('--lw-dx', '0px')
      panel.style.setProperty('--lw-dy', '0px')
      // Sit just below the app top bar, but never above the visible slice's
      // own top (a pinch-zoom pan moves it down); cap the height to the slice.
      /* the bar's foot measured, then given in the layout's own measure, as the panel's `top` is */
      const bar = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? sb.layTop) - sb.layTop
      const top = Math.round(Math.max(vv.offsetTop + GAP, bar + GAP))
      panel.style.top = `${top}px`
      panel.style.bottom = 'auto'
      panel.style.maxHeight = `${Math.round(vv.offsetTop + vv.height - top - GAP)}px`
      wrote = { top: panel.style.top, bottom: panel.style.bottom, maxHeight: panel.style.maxHeight }
    }
    /* frame by frame while the keys move, not a few frames behind them (D1081) */
    return followVisible(place)
  }, [panelRef])
}

/* "DISCARD WHAT YOU TYPED?" AT THE WINDOW'S OWN WAYS OUT (G1-6a — his D3413 140 A, 7 Dec 26: "✕ and Escape ask on every window
   as a tap outside does (D3613's 121), Cancel never"; D3613 121 A: a tap outside a sheet that closes on it asks too, two or
   more boxes lost; the G1-6 brief's Revision 3 and its two Fable checks). Asked at the way out — the head ✕, a tap outside
   (the scrim's click on a desktop, the shield's on a touch screen) and Escape — never inside the window's close, which is
   also its Save's, its Cancel's and the doors' own closer (MARK, above; the first check's F3). The window's own count
   decides (`count`, two boxes, a file picked, or any change of the event window — sheetask.ts sheetCountAsks); fewer, it closes at once as before.
   - THE ✕ is every window's own guarded close, handed down to its head (SheetX, below — every head ✕ of the Leave War uses
     it, counted or not, for the box left first: the check's question 5 and F6; a roll-call test holds the list).
   - WHERE THE CARD HANGS: from the ✕ pressed; at Escape from the window's own ✕ (READING D1628, of a key, told to him on
     card 154 part 1); at a tap outside from what the tap landed on where that is a control (round three's 121 picture 2,
     the squadron button; a grid day — sheetask.ts tappedControl), else from the ✕ (121 picture 4, a desktop's click
     beside the window). A control inside one of the scheduler's movable windows lies under a sheet that opened over it
     (ui/layers.ts): there the card hangs from the ✕ (the second check's browser case 6 — the
     builder's choice, put to him in the G1-6a report).
   - DISCARD closes it exactly as that way out does today, and does nothing more: the shield or the scrim took the tap, so
     the squadron menu is not opened, the day not opened (the check's "traps", Discard does what the press does today).
   - BLUR FIRST at the ✕ and a tap outside, never at Escape (sheetask.ts blurIn — the survey's finding 1, as the
     builder took it; put to him in the G1-6a report). */
const SheetX_CTX = createContext<((at: HTMLElement) => void) | null>(null)

/** THE HEAD ✕ OF A LEAVE WAR WINDOW — its own guarded close (above). Drawn by each window in its head (`.bidsheet-hd`), in
 *  place of a bare button: what Discard closes by is the window's own `onClose`, the very close its ✕ called before. */
/* (`glyph` — what the button shows, ✕ unless said: the presets window opened by itself shows "‹", its only head control,
   which closes the window — G1-fix2 item 8, EventSheet.tsx) */
export function SheetX({ testid, label, glyph = '✕' }: { testid: string; label: string; glyph?: string }) {
  const press = useContext(SheetX_CTX)
  return (
    <button type="button" className="x" data-sheet-x="" data-testid={testid} aria-label={label} onClick={e => press?.(e.currentTarget)}>
      {glyph}
    </button>
  )
}

// D3613, D4276. Catch a day on the grid itself, after the document has swallowed
// a drag's trailing click but before the day's own handler can open anything.
function useGridDayClose(
  modal: boolean, closeMayStay: boolean, panelRef: RefObject<HTMLElement | null>,
  countRef: RefObject<FormCount | null>, closeRef: RefObject<WarSheet['close']>,
) {
  useLayoutEffect(() => {
    if (modal) return
    const grid = document.querySelector<HTMLElement>('.mx-wrap')
    if (!grid) return
    /* (the day pressed again after Discard passes untouched, whatever the close left on the page) */
    let passing = false
    const onClick = (e: MouseEvent) => {
      const day = gridDay(e.target)
      const panel = panelRef.current
      if (passing || !day || !panel) return
      blurIn(panel)
      // Required keeps its usual bubble listener below the question threshold.
      if (!sheetCountAsks(countRef.current)) {
        if (closeMayStay && !closeForDay(closeRef.current)) { e.stopPropagation(); e.preventDefault() }
        return
      }
      e.stopPropagation()
      e.preventDefault()
      void askSheet(panel, day, countRef.current).then(go => {
        if (!go || !closeForDay(closeRef.current)) return
        /* (the one helper the OIL tracker's click-away shares — G1-fix2 item 4, sheetask.ts pressAgain: a day is pressed
           itself, as before, and nothing once it has left the page) */
        pressAgain(day, on => { passing = on })
      })
    }
    grid.addEventListener('click', onClick, true)
    return () => grid.removeEventListener('click', onClick, true)
  }, [modal, panelRef, closeMayStay, countRef, closeRef])
}

export function Sheet({
  testid,
  label,
  onClose,
  narrow,
  full,
  modal = true,
  asked,
  page = false,
  showOnly = false,
  count = null,
  lost,
  goesAt,
  closeOnSignOut,
  closeMayStay = false,
  after,
  children,
}: {
  testid: string
  label: string
  onClose: WarSheet['close']
  /** D4276. Only Selected days can answer false and keep the day behind it shut. */
  closeMayStay?: boolean
  /** A read-only info sheet (a figure breakdown, a person's figures) — drawn
   *  narrower and tighter, since its rows are read, not tapped (owner,
   *  28 Aug 26: "make all the window smaller … theres alot of empty space"). */
  narrow?: boolean
  /** A sheet that FILLS the screen (the OIL tracker grid — owner, 2 Sep 26:
   *  "on the desktop it fills the entire screen"). It does not scroll
   *  itself — its content owns a 2-D scroller (frozen columns, sticky
   *  header) — and it is not movable, there being nowhere to move it to. */
  full?: boolean
  /** `false` = a window that does NOT block the page (owner, D641, D642 — 7 Oct 26: "should be able to drag around
   *  and the background still works (clickable editable) when this window is up"). No scrim is drawn, so nothing
   *  stands between a press and the grid; a press outside does not close it; Tab is not held inside it. It closes by
   *  its own ✕, by Escape, or by the button that finishes it. Used by the Required panel and by the panel for a
   *  picked block of people's days (`SelectSheet`); every other Leave War window keeps the blocking form
   *  (`OUTSTANDING.md` `[LW-WINDOWS-NONBLOCKING]`). This sets aside, for those two, the 4 Sep 26 rule that a click
   *  outside closes a pop-up (the later instruction wins — `docs/guide-full.md` carries the exception). */
  modal?: boolean
  /** ON A PHONE, A FULL PAGE FROM THE TOP (owner D1264, 23 Oct 26 — "put the open for bidding at the top full page. So that
   *  when the dates below jumps it doesn't affect the user to chase the buttons"). A sheet docked at the foot grows UPWARD,
   *  so buttons near its top move each time what is under them grows or shrinks; this one fills the screen from the top and
   *  grows down, its buttons where they were. Not movable there (it fills the screen). A desktop keeps the floating sheet. */
  page?: boolean
  /** A WINDOW THAT ONLY SHOWS THINGS (his D2740): nothing in it to type, pick or save, so a pick of another squadron, the
   *  member-view switch or another squadron's bell line closes it by its own closer and goes through, where every other
   *  window refuses the press (ui/guard.ts, the `lwshow` row). Two sheets carry it — a leave filed on the Inputs page and
   *  an OIL award (BidPicker.tsx); a sheet added later carries it only on his ruling (the roll-call's R3 and R8). */
  showOnly?: boolean
  /** WHAT IT WAS ASKED FOR, a new value at each asking (the days dragged, the name pressed) and the same one at a redraw: a window that leaves the grid
   *  working and is asked for again, up already, comes to the front (his D2112, D4258; the app's own windows, ui/FloatWindow.tsx) */
  asked?: unknown
  /** WHAT A DOOR WOULD LOSE OF IT (G1-1 — his D3349, D3613 Q-A: "a Leave War sheet that loses its words" is a form): its
   *  boxes filled or changed since it opened, from the sheet's own state, given on every draw; none (the default) for a
   *  sheet that holds nothing a close drops — it only shows, or saves as it changes or as it closes (Q-G). */
  count?: FormCount | null
  /** D3413. Ask at Undo or Redo about edits an ordinary close would keep. */
  lost?: () => FormCount | null
  /** EVERY APPLIED UNDO OR REDO CLOSES IT (G1-4 — his D3413, an Undo or Redo that would close the form asks first, drawn for
   *  this panel on card 154 part 1; the G1-4 brief's second Fable check F1): the panel
   *  for a block of picked days, whose selection the step's own signal drops — so the Undo's question asks about it
   *  (state/guard.ts WarSheet). None for every other sheet */
  goesAt?: 'restore'
  /** A bid may still have words and files to save before the session ends. */
  closeOnSignOut?: boolean
  /** THE WINDOW IT IS DRAWN AGAIN AFTER, as that one closes: it takes that one's place, behind whatever he had in front of it (ui/sheetfocus.ts useTurn) */
  after?: string
  children: ReactNode
}) {
  // A drag that scrolled the grid ends in a trailing click on the scrim
  // (mouse) — swallow that one so a sideways scroll never dismisses the sheet.
  // A real tap sets this false at pointerdown, so it still closes.
  const movedRef = useRef(false)
  // The latest onClose, for listeners armed once: the Escape key below and, on
  // a touch screen, the tap shield in useGridPan.
  const closeRef = useRef(onClose)
  useLayoutEffect(() => { closeRef.current = onClose })
  /* (its count as of its last draw, read by the guard when asked — G1-1) */
  const countRef = useRef<FormCount | null>(count)
  useLayoutEffect(() => { countRef.current = count })
  const lostRef = useRef(lost)
  useLayoutEffect(() => { lostRef.current = lost })
  const phone = usePhone()
  const asPage = page && phone
  const panelRef = useSheetDrag(!full && !asPage)
  /* LEAVING BY A WAY OUT THAT ASKS (G1-6a, above): `how` the way, `at` the control the card hangs from (none: the window's
     own ✕), `close` what Discard runs — the window's own close of the moment. The box holding the keys left first at a
     press, never at Escape; then the count, as that left it */
  const leave = (how: 'x' | 'tap' | 'esc', at: HTMLElement | null, close: () => void = () =>
    whileLeavingBy(how === 'esc' ? 'esc' : 'x', () => closeRef.current())) => {
    const panel = panelRef.current
    if (how !== 'esc') blurIn(panel)
    if (!panel || !sheetCountAsks(countRef.current)) { close(); return }
    const x = panel.querySelector<HTMLElement>('[data-sheet-x]') ?? panel.querySelector<HTMLElement>('.bidsheet-hd button.x')
    /* (its count handed in: a window of two forms names each that asks, as a door does — G1-fix2 item 6, sheetask.ts) */
    void askSheet(panel, at && at.isConnected ? at : x, countRef.current).then(go => { if (go) close() })
  }
  const leaveRef = useRef(leave)
  useLayoutEffect(() => { leaveRef.current = leave })
  /* a tap outside on a touch screen: the card from the control the tap landed on, where it is one and lies above this
     window's layer — never inside one of the scheduler's movable windows under it (above) */
  const tapRef = useRef((t: EventTarget | null) => {
    const c = tappedControl(t)
    leaveRef.current('tap', c && !c.closest('.floatwin') ? c : null)
  })
  const mine = useTurn(true, after), turn = mine.at, { back } = mine
  useGivesBack(() => panelRef.current, true, mine, modal)
  const scrimRef = useGridPan(movedRef, tapRef, panelRef, turn)
  /* the head ✕'s press, handed down to SheetX — one function for the window's life, the latest `leave` read through its ref */
  const xPress = useRef((at: HTMLElement) => leaveRef.current('x', at)).current
  useKeyboardInset(panelRef)
  useEffect(() => {
    const n = panelRef.current
    if (!n) return
    OPEN.push(n)
    /* a window going lets what it held run — the war's swap, or the landing off a page no longer offered
       (state/typing-hold.ts warWindowGone; the page decides whether anything waited) */
    return () => { const i = OPEN.lastIndexOf(n); if (i >= 0) OPEN.splice(i, 1); warWindowGone() }
  }, [panelRef])
  /* ITS SHOW-ONLY MARK, KEPT APART (his D2740): an effect of its own, so a change of the mark never runs the cleanup
     above — which tells the war a window went (warWindowGone) though none did. Set at mount, before the effect above;
     a sheet with no mark in MARK reads as unmarked, with a closer that does nothing (the probe's fallback). */
  useLayoutEffect(() => {
    const n = panelRef.current
    if (!n) return
    MARK.set(n, {
      showOnly, close: () => closeRef.current(), count: () => countRef.current,
      lost: () => lostRef.current?.() ?? null, closeOnSignOut, ...(goesAt ? { goesAt } : {}),
    })
    return () => { MARK.delete(n) }
  }, [panelRef, showOnly, goesAt, closeOnSignOut])
  const moveBand = useMoveBand(panelRef, () => closeRef.current())
  /* A FINGER ON THE WINDOW NEVER SCROLLS THE PAGE BEHIND IT (owner D686, 9 Oct 26; found on this window on his iPhone,
     22 Oct 26 — "I could scroll the page behind this page somehow vertically"). The inner list's `overscroll-behavior:
     contain` (bidpicker.css) holds only where there is something left to scroll; where what is in the window fits, or has
     reached its end, an iPhone hands the swipe to the page. The app's other windows decide it themselves — one body,
     ui/floatwin.ts holdPageScroll — and so does this one now. Only a swipe that BEGINS on the window: a finger on the
     background still scrolls the grid (his 28 Aug 26 ruling, above). */
  useEffect(() => {
    const n = panelRef.current
    if (!n) return
    return holdPageScroll(n)
  }, [panelRef])
  const onScrimClick = () => {
    if (movedRef.current) { movedRef.current = false; return }
    /* a desktop's click beside the window lands on the scrim — no control: the card from the ✕ (121 picture 4) */
    leave('tap', null)
  }
  /* ESCAPE CLOSES IT (bug sweep, 28 Aug 26). Every other dismissible surface in
     the app already answers Escape — the input editor peels one layer at a
     time, the Medical as-of picker closes — but no Leave War sheet did: its ✕
     and a scrim tap were the only ways out. That leaves anyone on a keyboard
     stuck inside a `role="dialog"`, and it reads as broken next to the sibling
     surfaces. Fixed HERE, in the one wrapper every sheet is built from, for the
     same reason the scrim lives here: a sheet cannot then be written without it.
     Only the TOPMOST sheet acts. Today that guard never fires — Leave War
     sheets REPLACE one another (the person editor takes the figures sheet's
     place, a decision sheet yields to the remarks editor), so there is only
     ever one — but the day two are mounted at once, one press must peel one
     layer rather than clearing the pile. The listener captures so a field's own
     Escape handler cannot swallow it first. */
  /* …AND A WINDOW OF THE APP'S OWN OPENED OVER IT ANSWERS FIRST (the M5a walk's C-F2, 29 Oct 26 — the design guide §3:
     Escape closes what opened last). The document viewer a paperclip opens (ui/DocViewer.tsx), and the app's other
     keyboard-holding windows (ui/sheetfocus.ts — the "No document" question and the rest), are not Leave War sheets, so
     the topmost-sheet guard below never saw them: one Escape closed the viewer AND the person window under it, this
     listener being heard first on the same document. While such a window opened AFTER this sheet stands, Escape is left
     to it; one that was already up when this sheet opened is under it, and changes nothing.
     ITS PLACE IS TAKEN AS IT IS FIRST DRAWN, so the keys and the eye agree: a window that opens in the same go is over it. A holiday
     saved from the Events list draws that list again and opens the OIL list on it at once; read after both had joined, the OIL
     list counted as under it (chat 514, 22 Dec 26).
     IT STANDS IN THE APP'S ONE LIST since round 15's redesign (ui/sheetfocus.ts: only the newest thing in sight answers, and one place
     says which), and so does everything that can open over it: a question, the Events list's note, a pop-up. Escape asks as
     the ✕ does (his D3413 140 A), the card from the ✕ — where it hangs at a key that presses no control is not in his words
     (READING D1628; told to him on card 154 part 1) — and leaves no box first: Escape abandons (the first check's F1).
     THE LIST DRAWS IT TOO, whichever kind of window it is: over what it opened over, its veil with it. Until 22 Dec 26 only a window
     that blocks was lifted, by a class worked out here at each draw, and the four that leave the grid working (Selected days, Required,
     a man's window, Grades) opened BEHIND the Calendar while Escape closed them first (row 14; round 15's reads, row 6). */
  useLayoutEffect(() => lwEscCloses(() => panelRef.current, () => leaveRef.current('esc', null), null, { at: turn, back, ...(modal ? { holds: 'itself' as const } : { id: `lw-${turn}` }) }), [panelRef, turn, back, modal])
  /* A WINDOW THAT LEAVES THE GRID WORKING COMES FORWARD WHEN IT IS PRESSED, as the app's movable windows do (ui/FloatWindow.tsx; his D641,
     D2112): Selected days, Required, a man's window and Grades, opened before the Calendar, stayed behind it however often they were pressed.
     One that blocks has nothing newer beside it but what opened over it, and keeps its place. */
  const askedFor = useRef(asked)
  useLayoutEffect(() => {
    if (askedFor.current === asked) return
    askedFor.current = asked
    if (!modal) escToTop(`lw-${turn}`)
  }, [asked, modal, turn])
  const pressed = modal ? undefined : (e: React.PointerEvent) => { if (e.currentTarget.contains(e.target as Node)) escToTop(`lw-${turn}`) }
  /* ITS NAME CHANGES WHERE IT STANDS: ANOTHER WINDOW HAS COME IN ITS PLACE, and a window just opened ignores a finger's tap for half a second (his
     D4790; ui/opened.ts, which notes every window as it joins the app's one list). An event and its presets, the OIL tracker and its settings and the
     one-day window turned posting form are each ONE of these wrappers showing another window: nothing joins, so it is said here, once, for all of
     them, by the two names every sheet must give (the tests' and the screen's). A redraw changes neither */
  const named = useRef(`${testid}\n${label}`)
  useLayoutEffect(() => {
    const now = `${testid}\n${label}`
    if (named.current === now) return
    named.current = now
    openedAgain(panelRef.current)
  }, [testid, label, panelRef])
  /* TAB STAYS IN THE SHEET (the absence-record re-test, W5-F3, 26 Sep 26 — found by the orders walker). The scrim
     keeps a MOUSE off the war behind an open sheet; the keyboard was never held — Tab walked out to the Period picker,
     Stage advance and the rest, and a war switched there left this sheet open and live, its next bid landing in the war
     no longer on screen. Tab and Shift+Tab now go round inside the topmost sheet, and focus left behind it is brought
     in. Same guards as the Escape above: only the topmost sheet, only while the Leave War is the page showing. */
  /* …AND, AS THE ESCAPE ABOVE, IT LEAVES TAB TO A KEYBOARD-HOLDING WINDOW OPENED OVER IT ([LW-VIEWER-TAB], the doc-chip read's
     note 1, 2 Nov 26). The document viewer (ui/DocViewer.tsx) keeps its own Tab round (ui/sheetfocus.ts), but this listener was
     heard first: it pulled the keys into the sheet, the viewer's pulled them back to its first button, and every Tab landed on
     that one button — its ✕ and ‹ never reached. One already up when this sheet opened is under it, and changes nothing. */
  useEffect(() => {
    if (!modal) return          // a window that does not block the page does not hold the keyboard either (D641)
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const pg = document.getElementById('page-leavewar')
      if (pg && !pg.classList.contains('on')) return
      const panel = panelRef.current
      /* (another of the war's windows, a question, a pop-up, or a floating window the keys are in: whatever is newer in the one list) */
      if (!panel) return
      const inside = (el: Element) => panel.contains(el) || !!el.closest('.sheet-part')
      if (tabHeldOver(turn, panel, inside)) return
      const SEL = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      /* the sheet's own parts drawn on the page (`.sheet-part` — the Events list's note with Undo) are in the round too, after
         the panel's own: the keyboard reaches them and comes back to them (the Events fix's narrow read, 29 Oct 26) */
      const parts = [...document.querySelectorAll<HTMLElement>('.sheet-part')].flatMap(p => [...p.querySelectorAll<HTMLElement>(SEL)])
      const f = [...panel.querySelectorAll<HTMLElement>(SEL), ...parts].filter(el => el.tabIndex >= 0 && !el.closest('[hidden], [inert]'))   // (a month's days: one stop between them)
      const at = document.activeElement as HTMLElement | null
      if (!f.length) { e.preventDefault(); return }
      const first = f[0]!, last = f[f.length - 1]!
      if (!at || !inside(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return }
      if (!e.shiftKey && at === last) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && at === first) { e.preventDefault(); last.focus() }
    }
    document.addEventListener('keydown', trap, true)
    return () => document.removeEventListener('keydown', trap, true)
  }, [panelRef, modal, turn])
  useGridDayClose(modal, closeMayStay, panelRef, countRef, closeRef)
  return (
    <>
      {/* Not a button and not focusable: it carries nothing a screen reader
          needs, and every sheet already has a real labelled ✕. This is a
          pointer convenience on top of that, never the only way out. On a
          touch screen useGridPan turns its pointer-events OFF, so a finger
          falls through to the grid and its click here never fires there. */}
      {/* NO scrim for a non-blocking window: with nothing mounted, useGridPan arms neither the mouse's interceptor
          nor the touch screen's tap shield (both hang off the scrim's own node), so every press reaches the grid. */}
      {modal && <div ref={scrimRef} className="sheetscrim" data-testid="sheet-scrim" aria-hidden="true" onClick={onScrimClick} />}
      {/* eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the app's own stacking order, with its own backdrop and focus rules; the Leave War's windows are layered and placed on purpose (a raised window over another, the non-blocking ones) */}
      <div ref={panelRef} className={`bidsheet${narrow ? ' narrow' : ''}${full ? ' full' : ''}${asPage ? ' fullpage' : ''}${modal ? '' : ' nonmodal'}`} data-testid={testid} role="dialog" aria-label={label} onPointerDownCapture={pressed}>
        <SheetX_CTX.Provider value={xPress}>{children}</SheetX_CTX.Provider>
      </div>
      {moveBand}
    </>
  )
}
