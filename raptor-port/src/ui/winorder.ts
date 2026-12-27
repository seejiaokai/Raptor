/* THE FLOATING WINDOWS' OWN STATE — where each was left, and the order they were brought forward in (moved whole out of
   ui/FloatWindow.tsx on 3 Nov 26, the Inputs batch's React Doctor ride: a file that draws a component
   exports only components, so the doors that open a window — the input's own window, the Inputs and SANS settings, the
   SANS day — and the tests that forget every window's place import these from here). Module state, never component
   state, as it always was. */
import { notify } from '../state/store'
import { frontWin, raiseWin, type FloatBox } from './floatwin'
import { escGone, windowsUp } from './sheetfocus'
import { INPEDIT, setInpEdit } from './pops'

/* where he left each window, by its id — module state, never component state: the page behind re-renders on every
   keystroke, and component state would throw a window back to its corner mid-drag (floatwin.ts) */
const BOXES = new Map<string, FloatBox | null>()
export const winBox = (id: string): FloatBox | null => BOXES.get(id) ?? null
export function setWinBox(id: string, b: FloatBox | null): void { BOXES.set(id, b) }
/** test-only: forget every window's place */
export function _resetFloatWins(): void { BOXES.clear() }

/* THE WINDOWS' ORDER IS THE APP'S ONE LIST (ui/sheetfocus.ts): a press brings a window forward there, and what is in front, for the
   mark, for Escape and on the screen, is read from it. True where that changed which window wears the mark (the caller repaints) */
export const forward = raiseWin
/** A PRESS ON A WINDOW BRINGS IT FORWARD, AND NEVER REDRAWS WHAT IS UNDER THE FINGER. The app was repainted here, while the press was still on its
 *  way to what it landed on: a part drawn from words (a man's name on a planning note) was drawn afresh and never heard it, so the first
 *  carry of a man off his note did nothing with a newer window up (walk W3's E-17, 23 Dec 26). Nothing needs that repaint: the layer is
 *  written at once by the list, and the front mark listens to it (floatwin.ts useIsFront). */
export const pressForward = (id: string): void => { forward(id) }
/** A DOOR THAT OPENS A WINDOW BRINGS IT FORWARD WHEN IT IS ALREADY UP. Opening sets a flag; a window that is up does
 *  not mount again, so nothing raised it: "Calendar..." pressed in a settings window left the Calendar window BEHIND
 *  the settings window that asked for it (the calendar job's bug check, 8 Oct 26 - walker G). A window that is not up
 *  is never named in front. */
export function bringForward(id: string): void {
  if (forward(id)) notify()
}
/** THE ONE DOOR TO AN INPUT'S OWN WINDOW, from a card, a row, a bar, a bell line, the OIL list or its papers. Another input shown brings the window forward by itself (FloatWindow.tsx
 *  `shows`); the one it shows already changes nothing in it, so it is brought forward here: pressed again on its day, it stayed behind that
 *  day and the press looked dead (the read of 23 Dec 26). Another input waits for "lose them?" where he typed, and the window behind it stays.
 *  (Not the Leave War's, leavewar/sync.ts openInputWindow: off the Inputs page an input is a blocking box, no window, so there it opens afresh, in front) */
export function showInputWin(r: any): void {
  const again = !!r && !!INPEDIT && (r === INPEDIT || (r.iid != null && r.iid === INPEDIT.iid))
  setInpEdit(r); notify()
  if (again) bringForward('inputedit')
}
/** WHICH ASKING a window answers (`shows`), where what it shows has no id of its own: each "+ Input" makes a new record, never named by its date, which he
 *  changes in it; and each door that puts up the OIL list hands over a list of its own, though it be the very same days asked again */
const NEWS = new WeakMap<object, string>()
let news = 0
export function newNo(seed: object): string {
  let n = NEWS.get(seed)
  if (!n) NEWS.set(seed, n = `new${++news}`)
  return n
}
/** IS THIS MOVABLE WINDOW UP? — read only (the guard rail's table, ui/guard.ts — plan §3.2 (a)). A FloatWin joins the
 *  order in its own layout effect and leaves it as it unmounts, so for this frame "up" is "drawn"; a bystander window
 *  (the speed readout) never joins, so it is never counted. */
export const winUp = (id: string): boolean => windowsUp().includes(id)
/** IS `a` IN FRONT OF `b`? — read only: both up, `a` brought forward after `b` (ui/guard.ts calendarOver: a settings
 *  window lies under the Calendar on a phone only when the Calendar came forward after it — the guard's note read it
 *  until KR-5 took its words out; nothing in the app reads it now) — kept for G1-1 (KR-5 brief, Part B) */
export const winAbove = (a: string, b: string): boolean => { const up = windowsUp(); return up.includes(b) && up.indexOf(a) > up.indexOf(b) }
/** closed by its own door: out of the order at once, before it is taken off the page */
export function gone(id: string): boolean {
  const was = frontWin()
  escGone(id)
  return frontWin() !== was
}

/* A WINDOW OPENED BESIDE ANOTHER (F9 of the 3 Nov 26 re-check — the Inputs batch): "Calendar…" in a SANS day opened the
   Calendar window at its own corner, which on a desktop lies right over the day — the day's ✕ under it. A door that
   knows which window asked for it says so here; a window with no place of his yet then opens to the left of that one,
   where it fits on the screen (FloatWindow.tsx), and otherwise at its own corner as before. A phone's windows are the
   stylesheet's panels, and are not moved. Asked once: the window takes it as it opens. */
const BESIDE = new Map<string, string>()
export function openBeside(id: string, besideId: string): void { if (!BOXES.get(id)) BESIDE.set(id, besideId) }
export function takeBeside(id: string): string | null { const v = BESIDE.get(id) ?? null; BESIDE.delete(id); return v }
