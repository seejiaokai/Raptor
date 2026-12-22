/* THE FLOATING WINDOWS' OWN STATE — where each was left, and the order they were brought forward in (moved whole out of
   ui/FloatWindow.tsx on 3 Nov 26, the Inputs batch's React Doctor ride: a file that draws a component
   exports only components, so the doors that open a window — the input's own window, the Inputs and SANS settings, the
   SANS day — and the tests that forget every window's place import these from here). Module state, never component
   state, as it always was. */
import { notify } from '../state/store'
import { frontWin, raiseWin, type FloatBox } from './floatwin'

/* where he left each window, by its id — module state, never component state: the page behind re-renders on every
   keystroke, and component state would throw a window back to its corner mid-drag (floatwin.ts) */
const BOXES = new Map<string, FloatBox | null>()
export const winBox = (id: string): FloatBox | null => BOXES.get(id) ?? null
export function setWinBox(id: string, b: FloatBox | null): void { BOXES.set(id, b) }
/** test-only: forget every window's place and which was in front */
export function _resetFloatWins(): void { BOXES.clear(); UP.length = 0; TURN.clear(); raiseWin('') }

/* THE WINDOWS THAT ARE UP, in the order they were last brought forward - so that when the front one closes, the one
   left is in front. "In front" (ui/floatwin.ts) is one remembered name; a closing window used to leave it behind, so
   NO window on screen was in front: none wore the mark, and Escape did nothing until one was pressed (the calendar
   job's bug check, 8 Oct 26). The input editor asks the same question before it takes an Escape (ui/inputedit.tsx). */
const UP: string[] = []
/* WHEN each was last brought forward: a number that only goes up, so a Leave War sheet can tell a window that opened or was
   pressed after it from one already there (D2112, D4258: one Escape closes one thing, what opened last). */
const TURN = new Map<string, number>()
let turns = 0
export const winTurn = (): number => turns
export function forward(id: string): boolean {
  const i = UP.indexOf(id)
  if (i >= 0) UP.splice(i, 1)
  UP.push(id)
  TURN.set(id, ++turns)
  return raiseWin(id)
}
/** A DOOR THAT OPENS A WINDOW BRINGS IT FORWARD WHEN IT IS ALREADY UP. Opening sets a flag; a window that is up does
 *  not mount again, so nothing raised it: "Calendar..." pressed in a settings window left the Calendar window BEHIND
 *  the settings window that asked for it (the calendar job's bug check, 8 Oct 26 - walker G). A window that is not up
 *  is never named in front. */
export function bringForward(id: string): void {
  if (UP.includes(id) && forward(id)) notify()
}
/** IS THIS MOVABLE WINDOW UP? — read only (the guard rail's table, ui/guard.ts — plan §3.2 (a)). A FloatWin joins the
 *  order in its own layout effect and leaves it as it unmounts, so for this frame "up" is "drawn"; a bystander window
 *  (the speed readout) never joins, so it is never counted. */
export const winUp = (id: string): boolean => UP.includes(id)
/** IS `a` IN FRONT OF `b`? — read only: both up, `a` brought forward after `b` (ui/guard.ts calendarOver: a settings
 *  window lies under the Calendar on a phone only when the Calendar came forward after it — the guard's note read it
 *  until KR-5 took its words out; nothing in the app reads it now) — kept for G1-1 (KR-5 brief, Part B) */
export const winAbove = (a: string, b: string): boolean => UP.includes(a) && UP.includes(b) && UP.indexOf(a) > UP.indexOf(b)
export function gone(id: string): boolean {
  const i = UP.indexOf(id)
  if (i >= 0) UP.splice(i, 1)
  TURN.delete(id)
  return frontWin() === id && raiseWin(UP[UP.length - 1] || '')
}

/** THE KEYS ARE IN A BOX ON THE PAGE BEHIND: that box keeps its own Escape and the floating window in front leaves it alone
 *  (ui/FloatWindow.tsx). A box in a Leave War sheet (`.bidsheet`) is not such a box: the sheet hears Escape first, and lets
 *  it through to a floating window only after standing aside for it. Read as the page's, nothing at all would close. */
export function keysInPageBox(): boolean {
  const at = document.activeElement as HTMLElement | null
  if (!at || at === document.body || !(/^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName) || at.isContentEditable)) return false
  return !at.closest('.floatwin, .bidsheet')
}
/** WOULD THE FLOATING WINDOW IN FRONT ANSWER AN ESCAPE NOW, HAVING COME FORWARD AFTER TURN `after`? A Leave War sheet
 *  remembers the turn as it opens and steps aside while this says yes. It asks only of the front one, drawn as a FloatWin,
 *  because that is the one whose listener answers: a press never falls between the two. ALL AVAIL and Changes are in this
 *  order too but answer through the Escape list; the ?timing readout never joins it. */
export function frontWinTakesEscape(after: number): boolean {
  const id = frontWin()
  return (TURN.get(id) ?? 0) > after && !!document.querySelector(`.floatwin[data-winid="${id}"]`) && !keysInPageBox()
}

/** ARE THE KEYS IN A FLOATING WINDOW BROUGHT FORWARD AFTER TURN `after`? A blocking Leave War sheet keeps Tab inside itself,
 *  but not from a window over it. */
export function keysInWinOver(after: number): boolean {
  const id = document.activeElement?.closest<HTMLElement>('.floatwin')?.dataset.winid
  return !!id && (TURN.get(id) ?? 0) > after
}

/* A WINDOW OPENED BESIDE ANOTHER (F9 of the 3 Nov 26 re-check — the Inputs batch): "Calendar…" in a SANS day opened the
   Calendar window at its own corner, which on a desktop lies right over the day — the day's ✕ under it. A door that
   knows which window asked for it says so here; a window with no place of his yet then opens to the left of that one,
   where it fits on the screen (FloatWindow.tsx), and otherwise at its own corner as before. A phone's windows are the
   stylesheet's panels, and are not moved. Asked once: the window takes it as it opens. */
const BESIDE = new Map<string, string>()
export function openBeside(id: string, besideId: string): void { if (!BOXES.get(id)) BESIDE.set(id, besideId) }
export function takeBeside(id: string): string | null { const v = BESIDE.get(id) ?? null; BESIDE.delete(id); return v }
