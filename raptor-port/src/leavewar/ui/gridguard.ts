/* THE ONE DOOR TO THE GRID'S DOUBLE-TAP GUARD ([LW-DOUBLETAP-MORE-WINDOWS] — the two reads of the night of 11 Nov 26: the
   Opus read's F1, Astra's §1). A finger's second tap, a moment after a window over the grid closed by a press inside it,
   fell through to the day where the button had stood. The guard itself — what it swallows and what it lets through — is
   `guardGrid` in `Matrix.tsx`, and it is the ONLY guard: `Matrix` hands it to this door while it is drawn, and every
   window, wherever its open state lives (`Matrix` itself, `FlyRows`, the day panel's host, `StageBar`, `Topbar`), tells
   it when one of its windows goes, through `useGuardOnClose`. Kept in a file of its own so those files reach it without
   importing `Matrix` (which draws them).
   A WINDOW OR A NOTE THAT TAKES ITS PLACE has its own arrival: what arrives arms the app's one eater (ui/AskCard.tsx
   eatAnswerTwin), and arming it again replaces the one standing — the left-out note's is in OilLeftNote.tsx. */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { eatAnswerTwin } from '../../ui/AskCard'

/* WHERE A PRESS COUNTS AS INSIDE A WINDOW — asked by `Matrix`'s guard of what stood round each press (ui/presses.ts). The guard arms only for a window closed
   by a press inside it (a tap beside it, on the grid, is the grid's own — the built guard's N1): every Leave War window
   is a `.bidsheet` (Sheet.tsx — the Required panel and rename form, New period and Open for bidding among them); the
   event box is its own small box (`.evpeek`); the day panel the app's movable window (`.lwday`); the Required number pad
   (`.flypad`); the under-manned days list (`.umlist`); the move banners (`.mv-banner`); the slim "Back to Approvals" bar
   (`.appr-slim`) and the scheduler's Calendar window, opened from ⚙ (`.dayswin`) — the two blind reads of 15 Nov 26. */
export const WINDOW_PRESS = '.bidsheet, .evpeek, .lwday, .flypad, .umlist, .mv-banner, .appr-slim, .dayswin'

/* HAS A KEY GONE DOWN SINCE THAT PRESS (Astra's F1, 15 Nov 26)? A window closed by a key leaves no press to guard (the built guard's N2). The
   app's record of presses (ui/presses.ts) keeps the count with each, and a press whose count has moved on closed nothing since. A count, not a time. It is the app's one Escape
   list that counts, before it answers (ui/sheetfocus.ts keysDown): a listener of this file's own was heard after it, when the number pad
   had already gone and the guard had asked, so a day he meant to open was eaten (23 Dec 26). */
export { keysDown as keyCount } from '../../ui/sheetfocus'

let arm: (() => void) | null = null
/** `Matrix` only: the guard to arm, or null once the grid is gone (nothing then to guard) */
export function setGridGuard(f: (() => void) | null): void { arm = f }

/** One bit a window, up while it is open: a bit that was up and is now down arms the grid's guard — so a window closing
 *  while another stays up is guarded too. One window handing over to the next (a bit down as another goes up) arms it as
 *  well, which costs nothing: the guard eats only a click on the grid, never one on the new window. Whether a press
 *  inside the window closed it, and how fresh that press is, the guard checks for itself. */
export function useGuardOnClose(up: number): void {
  const was = useRef(0)
  useEffect(() => {
    if (was.current & ~up) arm?.()
    was.current = up
  }, [up])
}

/* WHAT STOOD UNDER HIS FINGER BEFORE THE PRESS: the control he pressed, and every control within reach of a second tap with the place it had. Undo
   pressed twice, a window changing at the first, took back one step only (a blind read, 25 Dec 26): Undo had not come, it stood there */
const controlAt = (n: EventTarget | null): Element | null => (n instanceof Element ? n.closest('button, a, input, select, textarea, label, td, th') ?? n : null)
const REACH = [-24, -16, -8, 0, 8, 16, 24]
let pressedOn: Element | null = null
let around = new Map<Element, DOMRect>()
const look = (e: PointerEvent): void => {
  if (e.isPrimary === false) return
  pressedOn = controlAt(e.target)
  around = new Map()
  if (typeof document.elementFromPoint !== 'function') return
  for (const dx of REACH) for (const dy of REACH) {
    const c = controlAt(document.elementFromPoint(e.clientX + dx, e.clientY + dy))
    if (c && !around.has(c)) around.set(c, c.getBoundingClientRect())
  }
}
const stoodThere = (e: PointerEvent): boolean => {
  const c = controlAt(e.target), was = c && around.get(c)
  return !!c && (c === pressedOn || (!!was && e.clientX >= was.left && e.clientX <= was.right && e.clientY >= was.top && e.clientY <= was.bottom))
}
/** The second tap of a double tap presses nothing in what CAME under the finger (his design lesson 51; the one rule and code of the question
 *  cards, `eatAnswerTwin`). What stood there before the first press, unmoved, is pressed as ever. */
export const eatSecondTap = (): void => eatAnswerTwin(stoodThere)

/** A NOTE AT THE FOOT OF A WINDOW COME, GONE OR CHANGED AT A PRESS. The window stands on the screen's foot, so its buttons moved by the note's
 *  height: "Refuse" pressed twice on a phone fell on "OL" and placed leave (the fit walk of 25 Dec 26). `line`: what the note says, '' for none. */
export function useFootNoteGuard(line: string): void {
  const was = useRef(line)
  useLayoutEffect(() => {
    if (was.current === line) return
    was.current = line
    eatSecondTap()
  }, [line])
}

/** ONE WINDOW COME IN ANOTHER'S PLACE AT A PRESS. The grid's guard never touches a window, so "Delete" pressed twice in the day's list placed a
 *  leave from the one-day window that followed (the walk of 25 Dec 26). `up`: the names of the windows open now, a space between. */
export function useSwapGuard(up: string): void {
  const was = useRef(up), any = up !== ''
  /* (heard after the question of the second tap, which is asked on the window) */
  useEffect(() => {
    if (!any) return
    document.addEventListener('pointerdown', look, true)
    return () => document.removeEventListener('pointerdown', look, true)
  }, [any])
  useLayoutEffect(() => {
    const before = new Set(was.current.split(' ').filter(Boolean)), now = new Set(up.split(' ').filter(Boolean))
    was.current = up
    if ([...before].some(x => !now.has(x)) && [...now].some(x => !before.has(x))) eatSecondTap()
  }, [up])
}
