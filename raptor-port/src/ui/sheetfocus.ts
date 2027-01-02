/* THE APP'S ONE LIST OF WHAT ESCAPE CLOSES (his D2112, D4258): what is up, in the order he opened it or brought it forward. The next Escape closes the
   newest thing he can see (`front`), the same order is drawn on the screen (ui/layers.ts), and what takes the page away keeps Tab. What joins, and how:
   docs/ui-contracts.md. The oldest part of the file, and why it began here:
   A QUESTION SHEET TAKES THE KEYBOARD WHEN IT OPENS — AND KEEPS IT (W12, the Codex stack check, 5–6 Oct 26).
   The confirmation sheets — the OIL question, the upchit one, "covers other days", "no medical document", and on the
   Scheduler Board the cancel-reason and Sort all dialogs — are drawn over whatever surface asked for them, and none
   took focus: the caret stayed where it was, behind the sheet. From the schedule's own text boxes that meant typed
   characters and Tab went on editing the schedule unseen (a weekend duty request's start time changed + Tab → the OIL
   question, the caret in the end-time box behind it).
   On opening, focus moves to the sheet's box (never a button: nothing is one key-press from being answered by
   accident), without scrolling; on closing it goes back to where it was, if that is still on the page and nothing
   else has taken it. The box carries tabIndex -1 and no outline of its own — it is a place for the keys to land, not
   a control.
   AND IT KEEPS THEM (RF2, 6 Oct 26 — Astra's and Sol's reads of the first fix): taking focus once was not enough —
   Shift+Tab from the sheet's first button walked back into the editor underneath, where typing changed the request
   behind an unanswered question. While a sheet is up, Tab and Shift+Tab go round inside it: past its last control
   to its first, before its first to its last, and a Tab pressed anywhere else on the page comes back into it. Only
   the topmost sheet answers (they open one over another); the listener is on the document, in the capture phase, so
   it runs before the schedule's own Tab route and before any page's handler — and is taken off with the last sheet.
   THE ✕ IS THE LAST STOP, NOT THE FIRST (the design look's L2 and K7, owner D830 — 13 Oct 26). The ✕ is written first in
   a sheet's head, so the first Tab landed on "Close" — the one control nobody opened the sheet to press — before any
   answer. It is drawn in the head's corner now (08-windows-tools.css) and the keys agree with the eye: Tab goes through
   the sheet's own controls first and reaches the ✕ last; Shift+Tab from the first control goes to it. Only the two
   steps around the ✕ are taken over — every other Tab is the browser's own, as before.
   ONE SHEET MAY NAME WHERE THE KEYS LAND (`first`): the OIL question puts them on its first answer (K7) — picking an
   answer answers nothing until the sheet's right-hand button is pressed, so nothing is one key-press from being done by
   accident. Every other sheet still lands on its box. */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { blocks, drawnAt, drawOrder, frameOf } from './layers'
import { joined, sightIs } from './opened'
import { carried, holdNow, type Hold } from './holds'
import { forgetLastPress, pressesNothing, pressNow, pressOf, type Press } from './presses'

/* WHO HAS THE KEYS AS A THING OPENS, to be given them back as it closes. A control pressed with the caret in a schedule box leaves the box first, then
   acts (ui/textedit.ts boxToLeave), so by then nothing has them: it is the control pressed, named by that press for as long as it acts. Its redraw
   may have replaced it, so it is found again by its marks (`locate`). Never focused: only what opens asks (the read of 23 Dec 26) */
let pressed: (() => HTMLElement | null) | null = null
export function pressActs(control: HTMLElement | null, act: () => void): void {
  const mine = pressed = control ? locate(control) : null
  try { act() } finally { setTimeout(() => { if (pressed === mine) pressed = null }, 0) }
}
export function keysNow(): HTMLElement | null {
  const n = typeof document === 'undefined' ? null : document.activeElement
  return n instanceof HTMLElement && n !== document.body ? n : pressed?.() ?? null
}

let lastJoined = 0
/** ONE COUNT for everything Escape can close (the one list, below) */
export const nextTurn = (): number => ++lastJoined
/* the place a thing takes, as it is first drawn: a window is drawn before what stands in it, and joins after it. Kept in state, a new one
   for each opening, set as it is drawn: a memo is only for speed and may be thrown away, and a place taken again would bring the
   thing in front of what opened over it. With it, what had the keys then (a box that takes them as it is drawn has not yet), and the way back
   to it: a button of a menu or a window that goes as this one opens leads on to where that one would have given them */
interface Turn { at: number; keys: HTMLElement | null; back: (() => HTMLElement | null) | null }
/* WHERE THE KEYS REST IN A BOX WHOSE OWN CONTROLS GO, OR GO OUT OF SIGHT, WHILE IT STANDS (the redesign of 31 Dec 26). What closes gives the keys back to what had
   them, without scrolling: right for a button that stays where it was, and wrong for one its form has since scrolled away or taken down. Such a form says here
   where they go instead (`useKeysRest`), and is asked AS THEY ARE GIVEN, never after: `had` is the control that had them, null once it is gone. Until then the
   form found out a frame later, by the button's own focus, and a second Enter within that frame pressed the button unseen; and a button gone left the keys on
   nothing. The Holidays form's way out of a wait is the one such control (ui/HolidaysPanel.tsx). Tab and a press are the browser's own, and never ask */
type Rest = (had: HTMLElement | null) => HTMLElement | null
const rests = new Map<HTMLElement, Rest>()
export function useKeysRest(box: RefObject<HTMLElement | null>, rest: Rest): void {
  const now = useRef(rest)
  useLayoutEffect(() => { now.current = rest })
  useLayoutEffect(() => {
    const b = box.current
    if (!b) return
    rests.set(b, had => now.current(had))
    return () => { rests.delete(b) }
  }, [box])
}
const restOf = (keys: HTMLElement): { box: HTMLElement; rest: Rest } | null => {
  for (const [box, rest] of rests) if (box.contains(keys)) return { box, rest }
  return null
}
/* …SAVE ONE DRAWN AGAIN AS ANOTHER GOES, which it stood under (`after`, that one's marks): it is no new opening, and takes that one's place. The Events list, with the
   Calendar in front of an event opened from it, came up over the Calendar and the form in it as the event window closed by itself (at Undo, his D4990; at a holiday saved
   in that form, his D4991). Read as it is drawn, while the other is still in the list */
const turnOf = (open: unknown, after?: string): Turn & { open: unknown } => {
  const keys = keysNow(), its = after ? escs.find(x => x.box()?.matches(after)) : undefined
  const turn = its?.at ?? nextTurn()
  if (!keys) return { open, at: turn, keys, back: null }
  const found = locate(keys), home = restOf(keys), round = [...escs].reverse().find(x => x.box()?.contains(keys))
  const on = round ? round.back ?? (round.from ? locate(round.from) : null) : null
  /* (its box gone too, the form closed: as before, where that one would have given them) */
  const at = () => { const had = found(); return home?.box.isConnected ? home.rest(had) : had }
  return { open, at: turn, keys, back: () => at() ?? on?.() ?? null }
}
export function useTurn(open: unknown, after?: string): Turn {
  const [mine, setMine] = useState(() => turnOf(open, after))
  if (Object.is(mine.open, open)) return mine
  const next = turnOf(open)
  setMine(next)
  return next
}
const isOpen = (open: unknown): boolean => open != null && open !== false
/** what Tab stops at (the Scheduler Board adds what is typed in on the page: boardescape.ts) */
export const STOPS = 'button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
/* WHO KEEPS TAB: WHAT TAKES THE PAGE AWAY. A thing that says so (`holds`), or that draws a shade (ui/layers.ts blocks): then nobody has to
   remember to say it, and the day's details, Traffic, the jump to a week and the Tracker's Show All, which had not, let Tab walk out onto
   buttons under their shade (walks W1 E-03 and W3, 23 Dec 26). A movable window opened over such a thing has no page behind it to give the keys
   to, so it keeps them the same (the OIL list over the Events list: W2 E-10); over the plain page it does not (his D641).
   THE SHADE IS THE WINDOW'S, not what opened inside it: the calendar for exact days, joined by the buttons under it, took the shade of its window for
   its own, and Tab never came to a day (the read of 23 Dec 26) */
const inside = (x: EscEntry, b: HTMLElement): boolean => escs.some(y => { const o = y === x ? null : y.box(); return !!o && within(o, b) && frameOf(o) === frameOf(b) })
const holding = (x: EscEntry, b: HTMLElement): EscMore['holds'] => x.holds ?? (!x.inPlace && blocks(b) && !inside(x, b) ? true : undefined)
function keepKeys(e: KeyboardEvent): void {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return
  const under = newest((x, b) => !!holding(x, b))
  if (!under) return
  const keys = document.activeElement, over = (x: EscEntry) => !!x.win && x.at > under.entry.at
  const holder = under.box.contains(keys) ? under : newest((x, b) => over(x) && b.contains(keys)) ?? under   // (the keys on nothing at all come into the one whose shade it is)
  const each = holding(holder.entry, holder.box)
  /* (a Leave War window keeps its own; and the keys in something opened over the holder since are that thing's) */
  if (each === 'itself' || tabHeldOver(holder.entry.at, holder.box)) return
  const el = holder.box
  /* (a month's days are one stop between them, the rest at -1: Tab never comes to those, so none of them is the last) */
  const all = [...el.querySelectorAll<HTMLElement>(STOPS)].filter(n => n.tabIndex >= 0 && !(n as HTMLButtonElement).disabled && !n.closest('[hidden], [inert]'))
  /* (one the stylesheet hides cannot take them; where nothing is drawn, in the unit tests, every one counts) */
  const drawn = all.filter(n => n.getClientRects().length > 0), stops = drawn.length ? drawn : all
  const at = document.activeElement as HTMLElement | null
  /* the order the keys go round in: the sheet's own, with the head's ✕ moved to the end */
  const x = stops.find(n => n.classList.contains('x') && !!n.closest('.airpop-head, .modal-head'))
  const order = x ? [...stops.filter(n => n !== x), x] : stops
  const first = order[0], last = order[order.length - 1]
  /* (nothing in it to press, the war's Legend: the thing itself has them) */
  if (!first || !last) { e.preventDefault(); if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); return }
  const go = (n: HTMLElement) => { e.preventDefault(); n.focus({ preventScroll: true }) }
  if (!at || at === el || !el.contains(at)) { go(e.shiftKey ? last : first); return }
  /* a question card's answers: each step is taken here, for a browser that passes buttons over (Safari) would walk out of the card */
  if (each === 'each') { go(order[(order.indexOf(at) + (e.shiftKey ? -1 : 1) + order.length) % order.length]!); return }
  if (e.shiftKey && at === first) { go(last); return }
  if (!e.shiftKey && at === last) { go(first); return }
  if (!x) return
  /* the browser's own next stop would be the ✕ where it stands in the page — step over it, or onto it, by `order` */
  const i = order.indexOf(at), j = stops.indexOf(at)
  if (i < 0 || j < 0) return
  const natural = stops[j + (e.shiftKey ? -1 : 1)], wanted = order[i + (e.shiftKey ? -1 : 1)]
  if (wanted && natural !== wanted) go(wanted)
}

/** A SHEET THAT TAKES THE KEYBOARD: it stands in the app's one list, so Escape is its safe answer (`close`) in its turn, it is drawn over
    what it opened over, and it keeps Tab. The one way to make one: the keys and the Escape cannot be had apart. */
export function useSheet(box: RefObject<HTMLElement | null>, open: unknown, close: () => void, first?: (box: HTMLElement) => HTMLElement | null): void {
  useSheetFocus(box, isOpen(open), first)
  useStands(box, open, close, { holds: true })
}
/** ANYTHING ELSE A COMPONENT DRAWS THAT ESCAPE CLOSES: in the list while `open`, by its own box. `open` is false, null or undefined while
    it is shut; any other value is open, an empty name too (a new note has none yet), and a new value is a new opening. */
export function useStands(box: RefObject<HTMLElement | null> | (() => HTMLElement | null), open: unknown, close: () => void, more: EscMore = {}): void {
  const { at, keys, back } = useTurn(open), up = isOpen(open), now = useRef(close), drawn = useRef<HTMLElement | null>(null)
  const el = () => (typeof box === 'function' ? box() : box.current)
  useLayoutEffect(() => { now.current = close })
  useLayoutEffect(() => (up ? escCloses(el, () => now.current(), null, { at, back, ...more }) : undefined), [up, at])  // eslint-disable-line react-hooks/exhaustive-deps -- on opening and closing only: `box` is the caller's ref, `close` is read through its own, `more` is fixed for its life
  useGivesBack(el, up, { at, keys, back }, !!more.holds)
  /* a box drawn after it joined (the bell's list waits for its place), or drawn again as another element, is numbered then */
  useLayoutEffect(() => { const n = up ? el() : null; if (n !== drawn.current) { drawn.current = n; if (n) drawOrder(escs) } })
}

/** WHAT KEPT TAB GIVES THE KEYS BACK as it closes, to what had them as it opened, where they are nowhere or were left in it: Show All to its
    button, a question answered "Keep editing" to the box he was typing in, a Leave War window to what opened it (the read of 23 Dec 26, F7 and
    F8; walk W1's E-03). Last of all, so a window with a way back of its own has used it already */
export function useGivesBack(box: () => HTMLElement | null, up: boolean, { at, keys, back }: Turn, holds = false): void {
  useEffect(() => {
    const n = up ? box() : null
    if (!n || !(holds || blocks(n)) || (keys && n.contains(keys))) return
    return () => keysBack(back, n)
  }, [up, at])  // eslint-disable-line react-hooks/exhaustive-deps -- on opening and closing only: `box` reads the caller's ref, the rest is fixed for the opening
}

/** The keys only: into the sheet as it opens, back where they were as it closes. `useSheet` is the caller; nothing else is (the roll-call). */
export function useSheetFocus(box: RefObject<HTMLElement | null>, open = true, first?: (box: HTMLElement) => HTMLElement | null): void {
  useEffect(() => {
    const el = box.current
    if (!open || !el) return
    const before = keysNow()
    /* where the keys were, found again by its marks once a string redraw has replaced it ([WINDOWS-KEEP-KEYS]'s leftover,
       5 Nov 26): the answer to a question redraws the schedule behind it — the box or button the keys were on is a new
       one by the time the sheet closes, and they were given back to nothing */
    const was = before && before !== document.body && !el.contains(before) ? locate(before) : null
    const back = opener; opener = null
    if (!el.contains(before)) ((first && first(el)) || el).focus({ preventScroll: true })
    return () => {
      const now = document.activeElement
      /* where it came from — or, when that was a menu item the menu took away with it, the button that opened the menu */
      const to = (was && was()) || (back ? back() : null)
      if (!to) return
      if (now === document.body || now == null || el.contains(now)) to.focus({ preventScroll: true })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on opening and closing only: `box` is the caller's ref, and re-arming on a new `first` would move the keyboard on a repaint
  }, [open])   // on opening and closing only — a repaint of the sheet never moves the keys
}

/* A WINDOW OPENED FROM A MENU GIVES THE KEYBOARD BACK TO THE MENU'S BUTTON ([BOARD-MODALS-ESCAPE], 24 Oct 26). The
   Duty templates, Day templates and Plans windows open from an item of a small menu ("+ Block", Templates, the plans
   selector) that is taken away as the window opens, so the window's "where it came from" is gone by the time it closes.
   The menu notes its own button just before it opens the window; the next sheet to take the keyboard takes the note
   (once), and gives the keyboard back to that button when it closes. The week and the board are redrawn from strings, so
   the button may be a new one by then: it is found again by its id, or else by its first data attribute — the one shown
   on screen where there are two. */
let opener: (() => HTMLElement | null) | null = null
export function noteOpener(el: HTMLElement | null): void {
  opener = el ? locate(el) : null
}
/* how to find a control again once a string redraw may have replaced it — the same node while it is still on the page,
   else by its id, else by its first data attribute (the one shown on screen where there are two); shared with the
   Scheduler Board's own way back (ui/boardescape.ts)
   NO LIST OF "ITEM MARKS" ([LOCATE-ITEM-MARKS], closed 14 Nov 26 with this reason). It is asked to find again: the control
   the keys were on when a sheet or window opened (useSheetFocus, useEscWindow, barfree.ts, the board's way out in
   SchedBoard.tsx) — in practice the control pressed to open it; and the button a small menu hangs from (menuEscape,
   menuKeys, board.ts popMenu, noteOpener: + Block, Templates, the plans selector, + Wave, a jet's stores, the duty role).
   React keeps its own nodes, so only the string-drawn week, board and crew panel ever reach the search. Of every
   control those draw (html.ts, board.ts, board-html.ts, palette-html.ts, oilmode.ts, pendlist.ts, mission-role-offer.ts…),
   the first mark names its day, its slot or its item — a day index, a slot key, an input's or a template's id — or the
   control is one of its kind where it stands (a menu's own items, the crew panel's day arrows, Manage, Show all), or
   nothing opens a sheet or window with the keys on it, so it is never looked for: the blue / red question's buttons, and
   the "To go out" list's lines (pendlist.ts `data-plix` / `data-pltarget`, list positions, which name no item but are
   never searched). Two exceptions. The input's "→ Ground" / "→ Unavail" / "Reject" carries its input's mark
   (`data-acck`, html.ts accCtl draws every shape of it, and its own press reads it) and is matched on it below;
   oilkeysback.test.tsx proves it on the week's real buttons. And a PUCK on the week or the board takes the keys
   (tabindex) and carries only its man (`data-person`): a pilot on two waves of one day has two pucks, so after a sheet
   opened from one (the OIL question) the keys may come back to his other puck on that day. Enter and Space do nothing
   on a puck, so only the ring is on the other place — no press goes astray; left as it is, filed under
   [LOCATE-ITEM-MARKS] (filed, not fixed).
   A NEW CONTROL drawn into a day whose first mark names only a kind shared by several items carries the item's own mark
   too, and is added here beside `data-acck` — or, better, its first mark names the item. */
export function locate(el: HTMLElement): () => HTMLElement | null {
  const q = (v: string) => v.replace(/["\\]/g, '\\$&')
  const da = [...el.attributes].find(x => x.name.startsWith('data-'))
  /* …and, where its first mark names only a KIND (an input's "→ Ground" / "→ Unavail" / "Reject" — `data-acc` is g, u or x),
     by the mark that names WHICH ITEM it is too (`data-acck`, the input's key): another input's button of the same kind is
     never its twin (the round-2 read's H1, 5 Nov 26 — the keys landed on another input's "→ Ground", one Enter from putting
     it on the programme unseen). A control whose own kind changed (→ Ground become Reject) then has no twin: nowhere is
     better than the wrong one. */
  const own = el.getAttribute('data-acck')
  const sel = el.id ? `[id="${q(el.id)}"]` : da ? `${el.tagName.toLowerCase()}[${da.name}="${q(da.value)}"]${own != null && da.name !== 'data-acck' ? `[data-acck="${q(own)}"]` : ''}` : ''
  /* a control on the Scheduler Board is looked for again on the board: the week behind it draws the same buttons with the
     same marks (a wave's Traffic, a day's ⓘ), and the keys must not land on the week's copy, hidden under the board */
  const within: ParentNode = el.closest('#schedBoard') || document
  /* …and a control of a week's day on THAT day (the fresh read's F4, 5 Nov 26): an input covering Monday to Friday draws the
     same name button on each day, and the first one on the page was found — Monday's, perhaps scrolled out of sight — for a
     press made on Thursday's. The day is looked up afresh: the redraw may have replaced the day itself. */
  const dayEl = el.closest('.day[data-day]')
  const day = dayEl?.getAttribute('data-day') ?? null
  const weekId = (dayEl?.parentElement as HTMLElement | null)?.id || ''
  return () => {
    if (el.isConnected) return el
    if (!sel) return null
    const weekBox: ParentNode | null = weekId ? document.getElementById(weekId) : within
    const dayBox = day != null && weekBox ? weekBox.querySelector<HTMLElement>(`.day[data-day="${q(day)}"]`) : null
    /* …and where the day no longer draws it (the input moved to another day by its own window — the narrow read's G2), on the
       day it now stands on, in the same week; neither, nothing */
    const pick = (root: ParentNode | null) => {
      const all = root ? [...root.querySelectorAll<HTMLElement>(sel)] : []
      return all.find(n => n.getClientRects().length > 0) || all[0] || null
    }
    if (day != null) return pick(dayBox) || pick(weekBox)
    const all = [...within.querySelectorAll<HTMLElement>(sel)]
    return all.find(n => n.getClientRects().length > 0) || all[0] || null
  }
}

/* ONE ESCAPE, ONE THING: THE NEWEST HE CAN SEE, AND THAT ONE IS DRAWN IN FRONT (the design guide §2; his D2112, D4258; round 15's third
   redesign, 22 Dec 26).
   EVERYTHING ESCAPE CLOSES STANDS IN THIS LIST, and nothing else in the app closes anything on Escape: windows, sheets, questions,
   menus, small lists, an opened row, a picked seat, the bell's list, the Tracker's own windows. Joining (`escCloses`, or one of the
   hooks below that call it) gives a thing its turn for Escape and, with it, its number on the screen (ui/layers.ts) and its Tab where it
   draws a shade. The number counts only where nothing with a layer of its own stands between the thing and the page: that is the
   builder's to see to, and testing/escape-checker.ts fails a thing that hangs in such a box.
   WHY THERE IS NO "WAIT FOR THAT ONE" HERE. Until 22 Dec 26 a thing that answered Escape by itself was made good by telling the
   others about it: a list of what to wait for, a second order for the floating windows, a third for the question sheets, a flag per
   kind for the layer. Each round's faults were the pairs nobody had told. So a thing outside the list is a fault, never a case to
   allow for: testing/escape-checker.ts fails any test in which something stands on the page and is not here.
   THE RULES, all in `escTop`:
   - THE NEWEST IN SIGHT ANSWERS. Newest: opened, or brought forward by a press, last. What hangs inside a thing goes before it.
   - A QUESTION THAT KEEPS THE KEYS GOES BEFORE WHAT IS DRAWN IN THE PAGE'S OWN FLOW, whichever joined last: a row drawn anew under it is no new
     opening. (A window made narrow and wide again: Admin's open row came back as the newest and Escape no longer answered "Discard what you
     typed?", a walk of 1 Jan 27.) Not before what is carried in the hand, nor where a newer window stands over the question.
   - OUT OF SIGHT IS PASSED OVER, NOT FORGOTTEN: a window left up behind another tab answers again when he comes back to it.
   - WORDS HE HAS TYPED AND NOT SAVED ARE A THING TOO, as new as the typing: the keys in such a box, typed in since the newest thing
     opened, or inside that thing whenever it came forward (a press in his own box to move the caret brings its window forward), Escape
     puts the words back. TYPED IN MEANS ONE THING FOR EVERY BOX: its words differ from what stands (`standsAs`). Saved, by Enter or by
     leaving it, or the old words put back by hand, it owns nothing, and the first Escape is what is in front's.
     A box that keeps its own unsaved words says what stands (`data-stands`) and is told to put it back (`lw-revert`); any other is offered
     the press, and WHAT HAPPENED says whether it took it: its words changed, the keys left it, or it marked the press. If none did,
     the newest thing closes, so a press is never lost.
   - A held key's repeats are not a press (ui/escape.ts). */
export interface EscMore {
  /** names what a press brings forward (escToTop) */
  id?: string
  /** a movable window: the newest of them wears the front mark (ui/floatwin.ts frontWin) */
  win?: boolean
  /** its place, where it was taken as the thing was first drawn (nextTurn); left out, it is the newest now. 0: under everything, a mark of
   *  the page's own (a run of dates picked by the keys), let go once no window is up */
  at?: number
  /** where closing it gives the keys; left out, the button it hangs from (`from`) */
  back?: (() => HTMLElement | null) | null
  /** does it answer now? Its page, kept mounted behind another tab, is the one showing (the Leave War's); the keys are on it (the OIL bar) */
  shown?: () => boolean
  /** drawn in the page's own flow (a row, a picked seat): it has no layer, and what is round or in it is not its own */
  inPlace?: boolean
  /** it keeps Tab though it draws no shade (one that does keeps it unsaid: `holding`): `true`, here (keepKeys); 'each', here, every step of it
   *  (a question card's answers); 'itself', by its own listener (leavewar/ui/Sheet.tsx) */
  holds?: true | 'each' | 'itself'
  /** IT IS THE ONE THAT JUST LEFT UNDER THIS NAME, DRAWN AGAIN, never a new opening (ui/opened.ts, his D4790): the Leave War's number pad is made
   *  anew for each day, its keys where they stood. (And by that name that file leaves the pad out: READING D4790, open, its UNASKED.) Left
   *  out, every joining is an opening, and a window just opened ignores a finger's tap */
  same?: string
}
type EscEntry = EscMore & { at: number; box: () => HTMLElement | null; close: () => void; from: HTMLElement | null }
const escs: EscEntry[] = []                       // oldest first, by `at`
const watchers = new Set<() => void>()
const moved = (): void => { drawOrder(escs); for (const w of [...watchers]) w() }
/** told whenever the order changes: a thing opened, closed or brought forward */
export const subscribeEscOrder = (fn: () => void): (() => void) => { watchers.add(fn); return () => { watchers.delete(fn) } }
/* CAN IT BE SEEN NOW? The one answer, asked by this list, by what holds Tab, and by the tests' checker. A page that hides a part of itself by its
   stylesheet says so here, once, for all that stands in that part (the Tracker: its Info panel behind its Flow chart on a narrow screen):
   until 23 Dec 26 only whole pages were known, and a window behind the Flow chart took the Escape meant for the one he saw, its picks lost.
   (Which of two is drawn higher is worked out without it, from the list alone: ui/layers.ts says why.) */
const hidden: ((b: Element) => boolean)[] = []
export const hidesPart = (is: (b: Element) => boolean): void => { hidden.push(is) }
/** IS ITS PAGE THE ONE SHOWN? (Or it stands on none: a window over them all.) Less than "in sight": a part of Admin put away is on the page shown, and "Keep editing" brings it back */
export const pageShown = (b: Element): boolean => !b.closest('.page:not(.on):not(.trk-askonly)')
export const inSight = (b: Element): boolean => b.isConnected && pageShown(b) && !b.closest('[hidden]') && !hidden.some(is => is(b))
sightIs(inSight)
const seen = (x: EscEntry): HTMLElement | null => { const b = x.box(); return b && inSight(b) && x.shown?.() !== false ? b : null }
/** the newest in sight of those that pass `is` */
function newest(is: (x: EscEntry, box: HTMLElement) => boolean = () => true): { entry: EscEntry; box: HTMLElement } | null {
  for (let i = escs.length - 1; i >= 0; i--) { const box = seen(escs[i]!); if (box && is(escs[i]!, box)) return { entry: escs[i]!, box } }
  return null
}
const within = (outer: HTMLElement, b: HTMLElement): boolean => outer !== b && outer.contains(b)
/** THE ONE DECISION: what the next Escape closes. */
function front(): { entry: EscEntry; box: HTMLElement } | null {
  let best = newest()
  if (best?.entry.inPlace && best.box !== document.body) {
    const over = newest(x => !x.inPlace)
    if (over?.entry.holds === 'each') best = over
  }
  while (best && !best.entry.inPlace) {
    const outer: HTMLElement = best.box, inner = newest((_x, b) => within(outer, b))
    if (!inner) break
    best = inner
  }
  return best
}

/* WHAT STANDS IN THE BOX THE KEYS ARE IN, and when he began to type over it: its words as the keys came, then as each save left them
   (`change`, the browser's own word that what is in a box is settled: Enter in a one-line box, or leaving it, which is when the Scheduler
   Board saves). A box that saves by a way of its own says what stands instead (`data-stands`: the Leave War's figures and grade names) */
const TICKS = /^(button|checkbox|color|file|image|radio|range|reset|submit)$/
export const typingBox = (n: HTMLElement): boolean => n.tagName === 'TEXTAREA' || n.isContentEditable || n.matches('[contenteditable=""],[contenteditable="true"]')
  || (n.tagName === 'INPUT' && !TICKS.test((n as HTMLInputElement).type))
const isSearch = (n: HTMLElement): n is HTMLInputElement => n.tagName === 'INPUT' && (n as HTMLInputElement).type === 'search'
const wordsOf = (n: HTMLElement): string => (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' ? (n as HTMLInputElement).value : n.textContent ?? '')
let came: { box: HTMLElement; words: string | null; since: number; typed?: boolean } | null = null
/* null, not seen arriving: taken as typed in, just now, since the press is only offered to it */
const standsAs = (n: HTMLElement): string | null => n.dataset.stands ?? (came?.box === n ? came.words : null)
/** HAS HE TYPED IN IT, AND NOT SAVED? The one rule, for every box. (A figure refused, its words still beside the box, is not done with; an
    empty search box holds nothing to put back.) Asked by the Scheduler Board too, the ground under everything (ui/boardescape.ts) */
export const typedIn = (n: HTMLElement): boolean => typingBox(n) && !(isSearch(n) && !n.value)
  && (standsAs(n) !== wordsOf(n) || (n.dataset.stands !== undefined && n.getAttribute('aria-invalid') === 'true'))
/** he typed in it since the keys came, and has saved it or put it back by hand: it is done with. (One he has typed nothing in is not: ui/boardescape.ts) */
export const doneWith = (n: HTMLElement): boolean => came?.box === n && !!came.typed && !typedIn(n)
const typedAt = (n: HTMLElement): number => (came?.box === n && came.since ? came.since : Infinity)
/* a search box is emptied by Escape, as the browser does it by itself where nothing is up: here, since the press goes no further */
function emptied(n: HTMLElement): boolean {
  if (!isSearch(n) || !n.value) return false
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(n, '')
  n.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}

let offered: { e: KeyboardEvent; entry: EscEntry; at: HTMLElement; words: string; held: boolean } | null = null
/* the box the press was made in: a browser sends it to the one that has the keys */
const pressedIn = (e: KeyboardEvent): HTMLElement | null => [e.target, document.activeElement].find((n): n is HTMLElement => n instanceof HTMLElement && n !== document.body && n !== document.documentElement) ?? null
/* heard on the window, on the way down, before anything of the page (ui/escape.ts alone is before it): a press answered here goes no
   further, so no box and no page listener hears it. What listens on the window itself still does, marked as answered: what counts
   presses there must know a key went down (gridguard.ts, a double tap's two halves; AskCard.tsx, the press that raised a card) */
const take = (e: KeyboardEvent): void => { e.stopPropagation(); e.preventDefault() }
/** how many keys have gone down. Counted before the list answers: in a browser what a key closes is redrawn before the next listener hears that key,
    so whoever asks as it goes (the Leave War's double-tap guard, leavewar/ui/gridguard.ts) must find it counted already */
export const keysDown = (): number => keyed
let keyed = 0
function escTop(e: KeyboardEvent): void {
  keyed++
  offered = null
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || e.isComposing) return
  /* a menu taken off the page by any other way (a click outside, a pick, another menu) leaves the list here; one whose box is only
     not drawn for a moment (a row a filter hides) names none, and keeps its place */
  const n = escs.length
  for (let i = escs.length - 1; i >= 0; i--) { const b = escs[i]!.box(); if (b && !b.isConnected) escs.splice(i, 1) }
  if (escs.length !== n) moved()
  const at = pressedIn(e)
  /* the Timing readout is no window of his work: with the keys in it the press is its own (ui/timing.ts) */
  if (at?.closest('[data-bystander]')) return
  const f = front()
  /* (what is carried in the hand stands on the whole page, and is newer than any words in it) */
  const inside = !!f && f.box !== document.body && f.box.contains(at)
  const typed = !!at && typedIn(at) && !(f && !inside && (f.entry.from?.contains(at) || typedAt(at) < f.entry.at))
  if (typed && at.dataset.stands !== undefined) { take(e); at.dispatchEvent(new Event('lw-revert')); return }
  if (!f) return
  if (typed) { offered = { e, entry: f.entry, at, words: wordsOf(at), held: document.activeElement === at }; return }
  take(e)
  /* (what a key closes goes by no press: no second half to eat. Said here, since the key goes no further) */
  forgetLastPress()
  f.entry.close()
}
/* the press has come all the way up: did the box do anything with it? */
function escLate(e: KeyboardEvent): void {
  const was = offered
  offered = null
  if (!was || was.e !== e) return
  const used = e.defaultPrevented || (was.held && document.activeElement !== was.at) || wordsOf(was.at) !== was.words || emptied(was.at)
  /* (the first listener on the window: nothing after it takes the same press for its own) */
  e.preventDefault(); e.stopImmediatePropagation()
  if (!used) was.entry.close()
}
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', e => { const n = e.target; came = n instanceof HTMLElement && typingBox(n) ? { box: n, words: wordsOf(n), since: 0 } : null }, true)
  document.addEventListener('input', e => {
    const n = e.target
    if (!(n instanceof HTMLElement) || !typingBox(n)) return
    if (came?.box !== n) came = { box: n, words: null, since: 0 }
    came.typed = true
    if (standsAs(n) === wordsOf(n)) came.since = 0
    else if (!came.since) came.since = nextTurn()
  }, true)
  /* heard last, once whoever saves it has: what it left in the box is what stands */
  window.addEventListener('change', e => {
    if (came?.since && came.box === e.target) came = { box: came.box, words: wordsOf(came.box), since: 0, typed: true }
  })
  window.addEventListener('keydown', escTop, true)
  document.addEventListener('keydown', keepKeys, true)
  window.addEventListener('keydown', escLate)
}
/** JOIN THE LIST: Escape closes this until the returned function is called (or its box is off the page), and it is drawn over what it
    opened over. `close` does the closing and gives the keys back. `from`: the button or box it hangs from, whose keys are its own. */
export function escCloses(box: () => HTMLElement | null, close: () => void, from: HTMLElement | null = null, more: EscMore = {}): () => void {
  const entry: EscEntry = { box, close, from, ...more, at: more.at ?? nextTurn() }
  let i = escs.length
  while (i > 0 && escs[i - 1]!.at > entry.at) i--
  escs.splice(i, 0, entry)
  moved()
  /* WHEN HE COULD FIRST SEE IT IS NOTED HERE, ONCE, FOR EVERYTHING THAT OPENS (his D4790; ui/opened.ts says which of them are windows, and asks
     every press): so a window written tomorrow is covered because it joins, with nothing said. Never a row or a mark of the page */
  const gone = entry.inPlace ? null : joined(box, more.same)
  return () => {
    gone?.()
    const j = escs.indexOf(entry)
    if (j < 0) return
    /* (by the press being heard, never the newest: a second finger may be down by then. A key's answer has no second half) */
    const p = pressNow()
    if (p && pressedOn.get(p)?.has(entry)) answered()
    escs.splice(j, 1); moved()
  }
}
/* A PRESS THAT CLOSES WHAT TOOK THE PAGE AWAY IS ONE PRESS, HOWEVER FAST HE MAKES IT TWICE (his design lesson 51; walks W2 and W3, 23 Dec 26): a
   question answered, a sheet's Back, a window's cross. The thing goes as the first tap lands, and the second pressed what stood behind it:
   another day, a new input, a switch. So its going is told, from here, for every one of them; what is left of the double tap is eaten where a
   rule for it stands (ui/AskCard.tsx eatAnswerTwin). A key's answer has no second half. */
/* what each press went down in */
const pressedOn = new WeakMap<Press, Set<EscEntry>>()
let answered = (): void => {}
export const onAnswered = (fn: () => void): void => { answered = fn }
if (typeof window !== 'undefined') window.addEventListener('pointerdown', e => {
  const p = pressOf(e)
  if (p) pressedOn.set(p, new Set(escs.filter(x => { const b = seen(x); return !!b && !!holding(x, b) && b.contains(e.target as Node) })))
}, true)
/** A THING CARRIED IN THE HAND (a bar, a note, a row, a puck): newer than anything on the page while it is held, so Escape puts it back, and
    letting go afterwards presses nothing. AND A SWITCH TO ANOTHER WINDOW PUTS IT BACK (his D4981), as the loss of the button that carries it does
    (ui/holds.ts). `by`: the hold that carries it, which whoever lifts it by a timer, or after a wait, keeps from its going down; else the one being heard */
export const escHeld = (putBack: () => void, by: Hold | null = holdNow()): (() => void) => {
  const off = escCloses(() => document.body, () => { if (by?.down) pressesNothing(by.down); putBack() }, null, { inPlace: true })
  const done = carried(by, putBack, true)
  return () => { off(); done() }
}
/** Is anything up that Escape would close? Asked by the Scheduler Board, the ground everything opens over (ui/boardescape.ts). */
export const escUp = (): boolean => !!front()
/** The window named `id`, opened again or pressed, answers the next Escape first and is drawn in front: "Escape closes what opened
    last" read as the one he last brought forward. What hangs inside it goes with it (`front`, and ui/layers.ts).
    NEVER IN FRONT OF A QUESTION STANDING OVER IT: that one, with the window it hangs in, comes forward after it. A second finger's press is the page's while
    one rests on the question (D3288), and brought the window behind over both its answers; a press beside "Discard what you typed?" does nothing (D4942), so
    no tap got him out (a walk, 1 Jan 27) */
export function escToTop(id: string): void {
  const e = escs.find(x => x.id === id)
  if (!e) return
  const asks = newest(x => x.holds === 'each' && x.at > e.at)?.entry
  for (const x of asks ? [e, asks] : [e]) { escs.splice(escs.indexOf(x), 1); x.at = nextTurn(); escs.push(x) }
  moved()
}
/** the window named `id` leaves the list now, whatever its own way out does later */
export function escGone(id: string): void {
  const i = escs.findIndex(x => x.id === id)
  if (i >= 0) { escs.splice(i, 1); moved() }
}
/** the movable windows that are up, the one behind first; `sight`: only those he can see. A window is as new as the newest thing in it */
export function windowsUp(sight = false): string[] {
  return escs.filter(x => x.win && x.id && (!sight || seen(x)))
    .map(x => { const b = x.box(); return { id: x.id!, at: Math.max(x.at, ...escs.filter(y => { const c = y.box(); return !!b && !!c && within(b, c) }).map(y => y.at)) } })
    .sort((a, b) => a.at - b.at).map(x => x.id)
}
const standsIn = (x: EscEntry): HTMLElement | null => { const b = seen(x); return b && !x.inPlace ? frameOf(b) ?? b : null }
/** Is `n` in something that opened, or came forward, after `at`? Asked by a window that takes the page's presses for itself (the Leave
    War's touch shield): such a press is that thing's. */
export const inNewer = (at: number, n: Node | null): boolean => !!n && escs.some(x => x.at > at && !!standsIn(x)?.contains(n))
/** Is Tab another's? Something newer than `at` keeps the keys, or has them; `own`, the asking window, and `mine`, the parts it takes round
    with it (the Events list's note), are not another. */
export const tabHeldOver = (at: number, own: HTMLElement, mine: (keys: Element) => boolean = () => false): boolean => escs.some(x => {
  const s = x.at > at ? standsIn(x) : null
  const keys = document.activeElement
  return !!s && (!!holding(x, seen(x)!) || (!s.contains(own) && s.contains(keys) && !(keys && mine(keys))))
})
/** the layer the list gave a thing, by its name or its place; null, its stylesheet's own (ui/layers.ts): for the tests */
export function _layerOf(who: string | number): number | null {
  const b = escs.find(x => (typeof who === 'string' ? x.id === who : x.at === who))?.box()
  return b ? drawnAt(frameOf(b) ?? b) : null
}
/** draw the list again where a thing changed its shape without opening or closing: the phone's Changes window, between its panel and its
    slim bar (ui/ChangesWindow.tsx) */
export const escRedraw = (): void => drawOrder(escs)
/** what stands in the list and is in sight, the newest last: for the tests' checker (testing/escape-checker.ts) */
export const _escSeen = (): { box: HTMLElement; inPlace: boolean; holds: boolean; at: number }[] => escs.flatMap(x => { const box = seen(x); return box ? [{ box, inPlace: !!x.inPlace, holds: !!x.holds, at: x.at }] : [] })
/** every box that has joined by itself, in sight or not. (A row in a window is not the window) */
export const _escBoxes = (): HTMLElement[] => escs.flatMap(x => (x.inPlace ? [] : x.box() ?? []))
export const _escFront = (): HTMLElement | null => front()?.box ?? null
/** The control a window that does not hold the keys was opened from, found again if a redraw replaced it — where Escape would
    give them back, and where Tab goes into the window and comes out of it on the Scheduler Board (boardescape.ts); null
    where none is known. */
export function openedFrom(box: HTMLElement): HTMLElement | null {
  const e = escs.find(x => x.back && x.box() === box)
  return e ? e.back!() : null
}
/** The keys back on `to`, if they are nowhere or inside what just closed — never taken from where they went meanwhile. */
export function keysBack(to: (() => HTMLElement | null) | null, from?: HTMLElement | null): void {
  const now = document.activeElement
  if (now && now !== document.body && !(from && from.contains(now)) && now.isConnected) return
  const el = to ? to() : null
  if (el && el.isConnected) el.focus({ preventScroll: true })
}

/* A window that does not take the keys as it opens (the Traffic window, the day-details window — ui/Modals.tsx): Escape closes it, and
   only it, while it is up; what is being typed in one of its boxes is saved the ordinary way first, by that box's blur, as
   a press on its ✕ saves it; and when it closes, by any way out, the keys go back to where they were when it opened — its
   Traffic button or ⓘ — if they are nowhere or were inside it. `box` is the window's own element while it is up.
   The ALL AVAIL window and the changes window join the same way ([ALLAVAIL-ESCAPE], his D2112, 17 Nov 26): `opts.id` lets
   a press bring one forward in the list (escToTop).
   OPENED AGAIN, IT REMEMBERS THE NEW OPENER (the code reads of 17 Nov 26, D): `open` may be a value that changes with
   each explicit opening — the ALL AVAIL window opened from count B while up from count A — and never on a redraw; a new
   value joins the list afresh, the newest, and Escape gives the keys back to B. */
export function useEscWindow(box: RefObject<HTMLElement | null>, open: boolean | string, close: () => void,
  opts: { id?: string } = {}): void {
  useEffect(() => {
    if (!open) return
    const el = box.current
    const was = keysNow()
    const back = was && was !== document.body && was.isConnected && !(el && el.contains(was)) ? locate(was) : null
    const off = escCloses(() => el, () => {
      const a = document.activeElement as HTMLElement | null
      if (a && el && el.contains(a)) a.blur()
      close()
    }, was && was !== document.body ? was : null, { id: opts.id, win: !!opts.id, back })
    return () => { off(); keysBack(back, el) }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on opening and closing only: re-joining the list on a repaint would make this window the newest over a menu opened after it; `close` and `box` are the window's own, fixed for its life
  }, [open])
}

/* AN OPENED ROW ON AN ADMIN LIST ((p), his D2396 — Admin → Users and Admin → Squadrons): Escape closes it as its Cancel does,
   and the keys go to the row's own button, which is drawn afresh as the row closes. `key` — the open row, null when none
   or when it is not on his screen; `row` finds it on the page; `over` — a panel's name in this list (escToTop) that answers
   first even when it was opened before the row.
   `back` — for a page that knows better where the keys belong once the row is closed (Admin → Users, where closing a row
   can fold the group that held it, so the row is no longer drawn: that group's heading — U3's fix round 2); left out,
   the row's own button as `row` finds it, as before. */
export function useEscRow(key: string | null, row: (key: string) => HTMLElement | null, close: () => void, over?: string,
  back?: (key: string) => HTMLElement | null): void {
  const closing = useRef<string | null>(null)
  useEffect(() => {
    if (!key) return
    const off = escCloses(() => row(key), () => { closing.current = key; close() }, null, { inPlace: true })
    if (over) escToTop(over)
    return off
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on the row's opening and closing only: `row` and `close` are the page's own and read nothing that changes, and joining the list again on a redraw would put it above a menu opened after it
  }, [key])
  useEffect(() => {
    const k = closing.current
    if (key || !k) return
    closing.current = null
    keysBack(() => (back ? back(k) : row(k)?.querySelector<HTMLElement>('.acc-tap') ?? null))
  // eslint-disable-next-line react-hooks/exhaustive-deps -- after the row's closing only, as above
  }, [key])
}

/* A small menu hung from a button (board.ts popMenu, interactions.ts openStoresMenu): Escape takes it away, unhooking its
   outside-click listener as every other way of removing it does, and the keys go back to its button */
export function menuEscape(box: HTMLElement, anchor: HTMLElement): void {
  const back = locate(anchor)
  const off = escCloses(() => box, () => {
    off()
    const out = (box as any)._offClick
    if (out) document.removeEventListener('click', out)
    box.remove()
    keysBack(back)
  }, anchor)
}

/* A SMALL MENU OPENED BY THE KEYS PUTS THEM ON ITS FIRST ITEM, AND THE ARROWS MOVE THROUGH IT (owner D1646, 5 Nov 26 —
   "Go" on the mock-up page's question 2, docs/mock/2026-11-05-keys-windows/img/2b-desktop-blockmenu-drawn.png;
   [BOARD-KEYS-LEFT]). The board's small menus — + Block, Templates, the plans selector, a jet's stores, + Wave, the duty
   role list (board.ts popMenu, interactions.ts openStoresMenu) — were added at the page's end with the keys left on their
   button: Enter opened one and nothing in it could be reached. Opened by Enter, Space or ↓ on its button (↓ in the duty
   role's box), the keys go onto its first item — the first of its picks (`.wm`), not the pencil in its corner; ↑ and ↓ move
   through every button in it, round from the last to the first; Enter (or Space) is the button's own press, its pick;
   Escape was already its own (menuEscape). The ring is the app's keyboard ring, for the keys only (:focus-visible,
   10-board-history.css) — a menu opened by a press of the mouse or a finger opens exactly as before, the keys where they
   were and no ring.
   HOW "BY THE KEYS" IS KNOWN: the last key pressed (Enter, Space or ↓) was pressed on the menu's button — the keydown that
   becomes the button's click — and no pointer was pressed since. Read and forgotten as a menu opens. */
let keyOn: EventTarget | null = null
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', e => { keyOn = e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' ? e.target : null }, true)
  document.addEventListener('pointerdown', () => { keyOn = null }, true)
  document.addEventListener('mousedown', () => { keyOn = null }, true)
}
/** a menu's pickable items, in order: its buttons, less a disabled or hidden one — the board's string-drawn menus and
 *  its ⋯ menu alike (SchedBoard.tsx moreItems, [BOARD-KEYS-LOOKS]'s tidy-up) */
export const menuItems = (box: HTMLElement) =>
  [...box.querySelectorAll<HTMLElement>('button')].filter(b => !(b as HTMLButtonElement).disabled && !b.closest('[hidden]'))
/** `box` hangs from `anchor`: the arrows move through its buttons, and opened by the keys the keys land on its first pick */
export function menuKeys(box: HTMLElement, anchor: HTMLElement): void {
  const back = locate(anchor)
  /* the button it hangs from, so ↓ on ANOTHER menu button never goes into this one (the two reads of 8 Nov 26 — Opus
     finding 2, Astra finding 2; interactions.ts routeMenuKey) */
  ;(box as any)._anchor = anchor
  box.addEventListener('keydown', e => {
    /* A HELD ENTER OPENS THE MENU AND PICKS NOTHING (the Opus read's question 2, 8 Nov 26): Enter presses a button as it goes
       down, so the first Enter opens the menu and puts the keys on its first pick — and the same key, still held, repeats
       on that pick and pressed it (+ Block added a desk nobody chose). A repeat is never a press here; a fresh Enter is. */
    if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return }
    /* TAB OUT OF ITS END LEAVES THE MENU AS ESCAPE DOES (the fresh read's F3, 5 Nov 26): the menu stands at the page's end, so a
       Tab past its last item walked out of the page and then onto the top bar hidden under the Scheduler Board. Inside it Tab
       goes on as the browser's own (the stores menu's pencil turns it into a little form of names and buttons); past its last
       stop, or Shift+Tab before its first, it closes the menu, unhooking its outside-click listener as every other way out
       does, and the keys go back to its button — the next Tab is the board's. */
    if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const at = document.activeElement as HTMLElement | null
      if (!at || !box.contains(at)) return
      const stops = [...box.querySelectorAll<HTMLElement>(STOPS)].filter(n => n.tabIndex >= 0 && !(n as HTMLButtonElement).disabled && !n.closest('[hidden]'))
      if (stops.length && at !== (e.shiftKey ? stops[0] : stops[stops.length - 1])) return
      e.preventDefault()
      const out = (box as any)._offClick
      if (out) document.removeEventListener('click', out)
      box.remove()
      keysBack(back)
      return
    }
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const at = document.activeElement as HTMLElement | null
    if (!at || at.tagName !== 'BUTTON' || !box.contains(at)) return
    const list = menuItems(box), i = list.indexOf(at)
    if (i < 0) return
    e.preventDefault()
    list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]!.focus({ preventScroll: true })
  })
  if (pressedByKeys(anchor)) menuFirst(box)?.focus({ preventScroll: true })
}
/** whether the press now landing on `el` came from the keys — Enter, Space or ↓ pressed on it, and no pointer since; read
 *  and forgotten. A menu drawn by React (the board's ⋯, SchedBoard.tsx) asks it as it opens, and as one of its items is
 *  picked, as menuKeys asks it for the string-drawn menus. */
export function pressedByKeys(el: HTMLElement): boolean {
  const by = !!keyOn && (keyOn === el || (keyOn instanceof Node && el.contains(keyOn)))
  keyOn = null
  return by
}
/** the item a menu opened by the keys puts them on: its first pick, else its first button */
export function menuFirst(box: HTMLElement): HTMLElement | null {
  const list = menuItems(box)
  return list.find(b => b.classList.contains('wm')) || list[0] || null
}

/** the newest sheet holding the keyboard, if any (the Scheduler Board asks before its own Tab) */
export const topSheet = (): HTMLElement | null => newest((x, b) => { const h = holding(x, b); return !!h && h !== 'itself' })?.box ?? null
