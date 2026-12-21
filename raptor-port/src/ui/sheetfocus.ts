/* A QUESTION SHEET TAKES THE KEYBOARD WHEN IT OPENS — AND KEEPS IT (W12, the Codex stack check, 5–6 Oct 26).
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
import { useEffect, useRef, type RefObject } from 'react'
import { TIME_TXT } from '../engine/slots'

/* Reopening the same box gives it a new place above the bell (chat 481, 20 Dec 26). */
let lastJoined = 0
export const sheetVersion = () => lastJoined
const sheets: { el: HTMLElement; joined: number }[] = []
const STOPS = 'button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
function keepKeys(e: KeyboardEvent): void {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return
  const el = topSheet()
  if (!el) return
  const stops = [...el.querySelectorAll<HTMLElement>(STOPS)].filter(n => !(n as HTMLButtonElement).disabled && !n.closest('[hidden]'))
  const at = document.activeElement as HTMLElement | null
  /* the order the keys go round in: the sheet's own, with the head's ✕ moved to the end */
  const x = stops.find(n => n.classList.contains('x') && !!n.closest('.airpop-head, .modal-head'))
  const order = x ? [...stops.filter(n => n !== x), x] : stops
  const first = order[0], last = order[order.length - 1]
  if (!first || !last) { e.preventDefault(); el.focus({ preventScroll: true }); return }
  const go = (n: HTMLElement) => { e.preventDefault(); n.focus({ preventScroll: true }) }
  if (!at || at === el || !el.contains(at)) { go(e.shiftKey ? last : first); return }
  if (e.shiftKey && at === first) { go(last); return }
  if (!e.shiftKey && at === last) { go(first); return }
  if (!x) return
  /* the browser's own next stop would be the ✕ where it stands in the page — step over it, or onto it, by `order` */
  const i = order.indexOf(at), j = stops.indexOf(at)
  if (i < 0 || j < 0) return
  const natural = stops[j + (e.shiftKey ? -1 : 1)], wanted = order[i + (e.shiftKey ? -1 : 1)]
  if (wanted && natural !== wanted) go(wanted)
}

/** `open` — for a sheet that stays mounted and is shown and hidden (the board's two dialogs); a sheet that is mounted
    only while it is up leaves it at its default. */
export function useSheetFocus(box: RefObject<HTMLElement | null>, open = true, first?: (box: HTMLElement) => HTMLElement | null): void {
  useEffect(() => {
    const el = box.current
    if (!open || !el) return
    const before = document.activeElement as HTMLElement | null
    /* where the keys were, found again by its marks once a string redraw has replaced it ([WINDOWS-KEEP-KEYS]'s leftover,
       5 Nov 26): the answer to a question redraws the schedule behind it — the box or button the keys were on is a new
       one by the time the sheet closes, and they were given back to nothing */
    const was = before && before !== document.body && !el.contains(before) ? locate(before) : null
    const back = opener; opener = null
    if (!el.contains(before)) ((first && first(el)) || el).focus({ preventScroll: true })
    if (!sheets.length) document.addEventListener('keydown', keepKeys, true)
    const sheet = { el, joined: ++lastJoined }
    sheets.push(sheet)
    return () => {
      const i = sheets.indexOf(sheet)
      if (i >= 0) sheets.splice(i, 1)
      if (!sheets.length) document.removeEventListener('keydown', keepKeys, true)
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

/* ESCAPE CLOSES WHAT DOES NOT HOLD THE KEYS ([VEILED-WINDOWS-BAR]'s Escape part, 3 Nov 26 — the design guide §2: Escape
   closes what opened last, and the keys go back to the button that opened it). The board's small menus (+ Block,
   Templates, the plans selector, a jet's stores, + Wave — board.ts popMenu, interactions.ts openStoresMenu), the Traffic
   window and the day-details window take no keyboard, so no sheet's own Escape reaches them, and with one up Escape did
   nothing at all (the Scheduler Board under it rightly waits for what is over it — boardescape.ts overBoard).
   Each joins this one list as it opens and leaves it as it closes; the newest answers. One listener on the document, in
   the capture phase — before the board's own Escape comes back up the tree, and before the page's own keys — taking the
   press so nothing under it closes too. A question sheet or a window that holds the keys (topSheet) stands over these and
   answers its own Escape first. A held key's repeats are not a press, as on the board.
   IN A BOX BEHIND IT, ESCAPE IS THE BOX'S (the fresh read of 3 Nov 26, finding 1): with the keys in a schedule box on the
   page behind — a callsign, a time, a remark, Tabbed to while a window or menu stays up — Escape puts the box's old words
   back (textedit.ts routeKeyDown, D1011) and the window waits for the next one, as the movable windows (FloatWindow.tsx)
   and the board (boardescape.ts) already leave it. Taking it there closed the window and left the words typed, saved on
   the box's blur. Not the box the entry hangs from (`from`): the duty role's pick-list hangs from the role box itself,
   so there the first Escape closes the list and the second puts the role back.
   ONLY THE SCHEDULE'S OWN BOXES (the narrow read of that fix, R1): exactly the boxes whose Escape textedit.ts
   routeKeyDown answers — the week's text cells, an input's cells on the week and the board, the board's wrapping boxes, its
   time boxes, the in-time lines, the stores, area and area-time cells. Any other box (a search box, a select, a checkbox,
   a Traffic line under a menu) does nothing with Escape, and stepping aside there left every Escape dead until the keys
   moved. */
/* `id` names a window that comes forward by a press (escToTop); `waits` says something opened over it after it answers
   this Escape first, outside this list — a seat armed, the bell's list ([ALLAVAIL-ESCAPE], useEscWindow below). `waits` is
   made by `makeWaits` as the entry joins, and made AGAIN each time it comes forward (escToTop): what was opened before it
   came forward is older than it, and waits (the code reads of 17 Nov 26, B — a seat armed, then the window pressed,
   still took the Escape the window should have). */
type EscEntry = { box: () => HTMLElement | null; close: () => void; from: HTMLElement | null; id?: string
  makeWaits?: () => () => boolean; waits?: () => boolean }
const OWN_ESC = '[data-txt],[data-inp],[data-ifld],textarea[data-bfld],[data-itline],[data-bombs],[data-area],[data-atime]'
function ownEscape(at: HTMLElement): boolean {
  if (at.closest(OWN_ESC)) return true
  /* the board's <input> boxes put the old value back on Escape only where they hold a time (D1011) */
  const b = at.closest<HTMLElement>('input[data-bfld]')
  return !!b && TIME_TXT.test(b.dataset.bfld || '')
}
const escs: EscEntry[] = []
function escTop(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || e.isComposing) return
  /* a menu taken away by any other way (a click outside, a pick, another menu) leaves the list here */
  for (let i = escs.length - 1; i >= 0; i--) { const b = escs[i]!.box(); if (!b || !b.isConnected) escs.splice(i, 1) }
  const top = escs[escs.length - 1]
  if (!top) { document.removeEventListener('keydown', escTop, true); return }
  if (topSheet()) return
  if (top.waits && top.waits()) return
  const at = document.activeElement as HTMLElement | null
  if (at && at !== document.body && typeof at.closest === 'function' && ownEscape(at)) {
    const b = top.box()
    if (!(b && b.contains(at)) && !(top.from && top.from.contains(at))) return
  }
  e.stopPropagation(); e.preventDefault()
  top.close()
}
/** Escape closes this until the returned function is called (or `box` is off the page). `close` does the closing and
    gives the keys back. */
export function escCloses(box: () => HTMLElement | null, close: () => void, from: HTMLElement | null = null,
  more: { id?: string; makeWaits?: () => () => boolean } = {}): () => void {
  const entry: EscEntry = { box, close, from, ...more, waits: more.makeWaits ? more.makeWaits() : undefined }
  if (!escs.length) document.addEventListener('keydown', escTop, true)
  escs.push(entry)
  return () => {
    const i = escs.indexOf(entry)
    if (i >= 0) escs.splice(i, 1)
    if (!escs.length) document.removeEventListener('keydown', escTop, true)
  }
}
/** WHAT OF THIS LIST WOULD ANSWER AN ESCAPE NOW — the box of its newest entry still on the page; null with nothing up, a
    sheet holding the keys over it, or the entry waiting for something opened over it (escTop's own tests, asked without
    taking the press). A window that keeps an Escape listener of its own beside this list (an input's window on the Inputs
    page, ui/InputWindow.tsx) asks before it answers, so "what opened last" holds between the two: every entry here that
    can stand over that window is a menu a press outside closes, so one that is up was opened after the window's last
    press. */
export function escListTop(): HTMLElement | null {
  for (let i = escs.length - 1; i >= 0; i--) {
    const e = escs[i]!, b = e.box()
    if (!b || !b.isConnected) continue
    return topSheet() || (e.waits && e.waits()) ? null : b
  }
  return null
}
/** D2112, D4258: IS THIS ESCAPE SOMETHING ELSE'S BEFORE THE SHEET `own` MAY TAKE IT? The Leave War's sheets
    (leavewar/ui/Sheet.tsx) hear Escape beside this list and before most of the app, so they ask this one question instead of
    each keeping its own list of what may stand over them: the squadron menu and the Tracker's question were each missing
    from it, and one press closed two things, or the older one. True where a listener before has answered this very press; a
    question stands (always the newest thing, and Escape is its safe answer); or something of this list is up outside `own`.
    What of the list was already up as the sheet opened is not asked: nothing there stays up while a sheet opens. The menus
    close on a press elsewhere or as the keys leave them, ALL AVAIL and Changes on leaving the schedule (state/view.ts
    setPage). A floating window keeps an order of its own: ui/winorder.ts frontWinTakesEscape.
    The Tracker's question counts only where it is on screen, on its own page or asked over another. Left up on its page
    behind another tab, nobody would answer the press, and every Leave War window would be deaf to Escape. */
const ESC_QUESTIONS = '.askcard, .inped-xask, .page.on #dlgModal, .trk-askonly #dlgModal'
export function escAbove(own: HTMLElement | null, e?: KeyboardEvent): boolean {
  if (e?.defaultPrevented || document.querySelector(ESC_QUESTIONS)) return true
  const top = escListTop()
  return !!top && !own?.contains(top)
}
/** The window named `id`, opened again or pressed, answers the next Escape first — "Escape closes what opened last"
    (the design guide §2) read as the one he last brought forward, as the two floating windows stand one over the other
    by the press (ui/floatwin.ts raiseWin, which calls this) */
export function escToTop(id: string): void {
  const i = escs.findIndex(x => x.id === id)
  if (i < 0) return
  const e = escs[i]!
  if (e.makeWaits) e.waits = e.makeWaits()
  if (i < escs.length - 1) escs.push(escs.splice(i, 1)[0]!)
}
/** The keys back on `to`, if they are nowhere or inside what just closed — never taken from where they went meanwhile. */
export function keysBack(to: (() => HTMLElement | null) | null, from?: HTMLElement | null): void {
  const now = document.activeElement
  if (now && now !== document.body && !(from && from.contains(now)) && now.isConnected) return
  const el = to ? to() : null
  if (el && el.isConnected) el.focus({ preventScroll: true })
}

/* A window that does not hold the keys (the Traffic window, the day-details window — ui/Modals.tsx): Escape closes it, and
   only it, while it is up; what is being typed in one of its boxes is saved the ordinary way first, by that box's blur, as
   a press on its ✕ saves it; and when it closes, by any way out, the keys go back to where they were when it opened — its
   Traffic button or ⓘ — if they are nowhere or were inside it. `box` is the window's own element while it is up.
   The ALL AVAIL window and the changes window join the same way ([ALLAVAIL-ESCAPE], his D2112, 17 Nov 26): `opts.id` lets
   a press bring one forward in the list (escToTop), and `opts.makeWaits`, run as it opens and as it comes forward, says
   what was opened over it since — a seat armed, the bell's list — whose own Escape answers first (ui/floatwin.ts
   makeEscWaits).
   OPENED AGAIN, IT REMEMBERS THE NEW OPENER (the code reads of 17 Nov 26, D): `open` may be a value that changes with
   each explicit opening — the ALL AVAIL window opened from count B while up from count A — and never on a redraw; a new
   value joins the list afresh, the newest, and Escape gives the keys back to B. */
export function useEscWindow(box: RefObject<HTMLElement | null>, open: boolean | string, close: () => void,
  opts: { id?: string; makeWaits?: () => () => boolean } = {}): void {
  useEffect(() => {
    if (!open) return
    const el = box.current
    const was = document.activeElement as HTMLElement | null
    const back = was && was !== document.body && was.isConnected && !(el && el.contains(was)) ? locate(was) : null
    const off = escCloses(() => el, () => {
      const a = document.activeElement as HTMLElement | null
      if (a && el && el.contains(a)) a.blur()
      close()
    }, was && was !== document.body ? was : null, { id: opts.id, makeWaits: opts.makeWaits })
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
    const off = escCloses(() => row(key), () => { closing.current = key; close() })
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
      const stops = [...box.querySelectorAll<HTMLElement>(STOPS)].filter(n => !(n as HTMLButtonElement).disabled && !n.closest('[hidden]'))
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

/* the topmost sheet holding the keyboard, if any — a window with its own Escape asks it before closing under one */
export function topSheet(after = 0): HTMLElement | null {
  const top = sheets[sheets.length - 1]
  return top && top.joined > after && top.el.isConnected ? top.el : null
}

/* ESCAPE CLOSES THE WINDOW (the design guide §2 — Escape closes what opened last; [BOARD-MODALS-ESCAPE]). Heard on the
   document before the page's own keys (the Scheduler Board closes on Escape too, and must not go with it), and only while
   this window is the topmost sheet: a question sheet raised over it answers its own Escape first. */
export function useEscClose(box: RefObject<HTMLElement | null>, open: boolean, close: () => void): void {
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      const el = box.current
      if (!el || topSheet() !== el) return
      e.stopPropagation(); e.preventDefault()
      close()
    }
    document.addEventListener('keydown', esc, true)
    return () => document.removeEventListener('keydown', esc, true)
  })
}
