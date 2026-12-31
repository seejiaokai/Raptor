/* THE GRID'S DOUBLE-TAP GUARD, WHOLE ([LW-NIGHT1025-OLDER] (d), [LW-DOUBLETAP-OTHER-WINDOWS], [LW-DOUBLETAP-MORE-WINDOWS]; out of `Matrix.tsx` and
   redesigned by the blind pair of 29 Dec 26). A leave, a ✕, a Delete pressed closes a window over the grid, and the finger's second tap a moment later fell
   through to the day where the button had stood. `Matrix` runs it while the grid is drawn (`watchGrid`), and every window, wherever its open state lives
   (`Matrix` itself, `FlyRows`, the day panel's host, `StageBar`, `Topbar`), tells it when it goes, through `useGuardOnClose`. Which press did what, and
   whose a click is, is asked of the app's one record (ui/presses.ts), never of the press heard last.
   WHAT IT STOPS: a pointer's click on the grid, never a key's, one on the top bar or a window, nor the month buttons drawn in the grid's table (the walk's
   S4e; after the Calendar's ✕ all of the page is asked: UNDER below). After "Show ›" every one, for 0.45 s. After a window closed by a press inside it, only a SECOND press: a finger's, or a click the browser counts as a
   double, within 32 px of the press that closed it, made within 0.6 s of the close. A mouse's single click and a quick tap anywhere else go through at
   once (D262: "a time alone also dropped a deliberate click made quickly on another day").
   A WINDOW OR A NOTE THAT TAKES A WINDOW'S PLACE has its own arrival: what arrives arms the app's one eater (ui/AskCard.tsx eatAnswerTwin), and arming it
   again replaces the one standing — the left-out note's is in OilLeftNote.tsx. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { eatAnswerTwin } from '../../ui/AskCard'
import { madeAt } from '../../ui/madeat'
import { clickMadeAt, forgetLastPress, ignore, isFinger, pressCount, pressesSince, pressNow, pressOf, refuse, unheard, type Press } from '../../ui/presses'
import { keysDown } from '../../ui/sheetfocus'
import { pressForward } from '../../ui/winorder'

/* WHERE A PRESS COUNTS AS INSIDE A WINDOW: every Leave War window is a `.bidsheet` (Sheet.tsx — the Required panel and rename form, New period and Open
   for bidding among them); the event box is its own small box (`.evpeek`); the day panel the app's movable window (`.lwday`); the Required number pad
   (`.flypad`); the under-manned days list (`.umlist`); the move banners (`.mv-banner`); the slim "Back to Approvals" bar (`.appr-slim`) and the
   scheduler's Calendar window, opened from ⚙ (`.dayswin`) — the two blind reads of 15 Nov 26 — with its own two forms, "Every <weekday>" and a
   holiday's (`.everywin`). */
const WINDOW_PRESS = '.bidsheet, .evpeek, .lwday, .flypad, .umlist, .mv-banner, .appr-slim, .dayswin, .everywin'
const SECOND_MS = 600, SHOW_MS = 450, SECOND_PX = 32
const small = (r: DOMRect | undefined): DOMRect | null => (r && r.width <= 2 * SECOND_PX && r.height <= 2 * SECOND_PX ? r : null)
/* WHAT ELSE A SECOND TAP NEVER PRESSES, BESIDE THE GRID: what stands under one window's closing button. One line a window: [the window, what may
   lie under its ✕]. THE CALENDAR'S (his D4791, 29 Dec 26: on a phone a quick double tap on that ✕ closed the Calendar and opened Settings, for ⚙ stands
   under it; the second tap does nothing): ANYTHING OF THE LEAVE WAR'S OWN PAGE, the month buttons too. On a phone the Calendar stands still while the
   page's top scrolls away behind it, so what lies under its ✕ is ⚙, MY LEAVE, the Legend or a month, by how far he has scrolled.
   The same guard, armed by the same going, with the same exceptions: only what is stopped is wider, and only here. NEVER THE APP'S TOP BAR, which
   stands outside the page and stays pressable (his D1984, of the bell under the Events list's ✕). ON THE GRID'S PAGE ⚙ under the day panel's ✕ and MY LEAVE under a
   man's window's are left as they were: a second quick tap there opens Settings, or his leave (a line each here would stop it: [LW-DOUBLETAP-LEFTOVERS] 16).
   AFTER ANY OF THEM, WHILE APPROVALS IS UP, ANYTHING OF THE LEAVE WAR'S PAGE (his D4795, 30 Dec 26: "a tap at that same spot is ignored"; the walk: MY LEAVE
   over Approvals, a line's Refuse under the window's ✕, tapped twice, and that leave was refused). Its own top row too, ⚙, MY LEAVE and the tabs: he
   may have dragged the window up over it. With the grid up all is as it was: there he has not been asked.
   AND WHERE HE CLOSED THE WINDOW BY A TAP BESIDE IT (the same answer: "every window he closes there"). On a touch screen that tap goes to the window
   alone, whatever it falls on (Sheet.tsx), so the second one, at that spot, decided the line there: `arm`, the last lines. Over Approvals only
   AFTER ONE OF THE CALENDAR'S OWN FORMS, ANYTHING OF THE CALENDAR TOO (the same walk: "Every Monday", its Cancel tapped twice, and 29 Dec beneath it turned
   to night flying, saved): D4791's "the second tap does nothing", of the window it came from.
   AND OVER APPROVALS THE CALENDAR IS PART OF THAT SPOT (a reader, 30 Dec 26; `OVER`): it stands outside the Leave War's page, so MY LEAVE closed over it, its ✕
   over a date's button and tapped twice, changed that date and saved it.
   EVERY WINDOW CLOSED THERE, NOT THE WAR'S ALONE (D4795; two readers): the document viewer goes by a tap on its dark surround, which is no part of its box,
   and told nobody; it now says that it has gone as the war's windows do (ui/DocViewer.tsx), and the press beside it is guarded at its own spot.
   AND THE PRESS, NOT ITS CLICK ALONE (a reader's find, 30 Dec 26; seen in Chromium): "does nothing" is more than the click. A browser's own mouse press, just
   before that click, gives a box the keys: over Balances the caret stood in a figure's box, on a phone with the keyboard up and the page moved; and held 0.2 s
   over the grid, that press began a pick of days. So under a window with a line here the second press is refused WHOLE as it lands (`secondPress`), by its own
   number (ui/presses.ts), its down kept from the page; its touch is left alone, so a swipe begun there scrolls. One already down as the window goes is
   refused in what stands under it (`arm`). Judged by when it BEGAN: however long it is held, it is the second half of that double tap. On the
   grid, behind every other window, only the click is stopped, as it was.
   AND WHERE NO WINDOW GOES BUT THE VERY BUTTON HE PRESSED: Remove on an "Every…" form (his D4890, 31 Dec 26; `useGuardOnRemove`). The rule goes, the form stays and closes up, and a
   date, the next rule's Remove or the form's own Save stands there: at that spot, the whole of that Remove with it, the second press presses nothing but the app's top bar */
const PAGE = '#page-leavewar', approvalsUp = (): boolean => !!document.querySelector('.appr-page:not([hidden])')
/* what a tap may fall on at the spot of a window closed over Approvals: the Leave War's page, and the Calendar with its forms where they stand over it */
const OVER = `${PAGE}, .dayswin, .everywin`
const UNDER: readonly (readonly [window: string, under: string])[] = [['.dayswin', PAGE], ['.everywin', '.dayswin']]
/* the app's own top bar, never the Leave War's row of the same look */
const BAR = '.topbar:not(.lw-top)'
const underOf = (box: Element | undefined): string | null => {
  const own = box && UNDER.find(([w]) => box.matches(w))?.[1], all = box?.matches(WINDOW_PRESS) && approvalsUp() ? OVER : null
  return own && all && own !== all ? `${own}, ${all}` : own ?? all
}

/* THE LAST CLICK HE MADE IN EACH WINDOW, press and click both inside it: what may be found to have closed it. `keys`: how many keys had gone down by then.
   `on`: the control he pressed. `lay`: where it lay, asked only of what UNDER names: a second tap towards the other edge of a 44 px ✕ is more
   than 32 px from the first, and is still a tap on where that ✕ stood. OF A WINDOW'S, ONLY A SMALL CONTROL (`small`), one a second tap reaches across both ways: a wide
   button's far end is another place. "Every Monday", Cancel 172 px wide, tapped at one end, and at once a date under its other end, 152 px away, was
   refused, though a tap elsewhere counts at once (D4797; the host's press, 30 Dec 26) */
interface Act { box: Element; press: Press; click: MouseEvent; heard: number; keys: number; on: Element | null; lay: DOMRect | null }
let acts: Act[] = []
/* the moment that runs: until when, how many presses had gone down as it began, and the press whose window went (none after "Show ›"), with that window.
   `beside`: he closed it by that press beside it. `button`: only the button he pressed went,
   and this is the window it stood in, by its id among the app's windows */
let moment: { until: number; before: number; from?: Press; box?: Element; lay?: DOMRect | null; beside?: true; button?: string } | null = null
/* what a second tap at that spot presses nothing of, beside the grid */
const underNow = (): ((on: Element) => boolean) | null => {
  if (moment?.button) return on => !on.closest(BAR)
  const what = moment?.beside ? (approvalsUp() ? OVER : null) : underOf(moment?.box)
  return what ? on => !!on.closest(what) : null
}

/** what goes now goes by no press of his: a scroll, a resize, a pinch, the top row's ask for the grid. An earlier click in it did not close it (the fix
 *  round's F1) */
export function noGridPress(): void { acts = []; forgetLastPress() }
/** "Show ›" moved him up to the Manning rows: a second quick press landed where the note had stood, on the grid (the night's walk, F2) */
export function guardShow(): void { moment = { until: performance.now() + SHOW_MS, before: pressCount() } }

/* A WINDOW HAS GONE. It is guarded only where he closed it by a click inside that very window: the click still being heard, however long the page took over
   it, or heard within the last second (slack for a window that goes a moment after its press; one that goes later went by itself, the fix round's F4).
   Not where another press is being heard now: a tap on the grid that put the window away is the grid's own, and the same day tapped again at once is a
   press he meant (N1, his D1985). But over Approvals that press, beside the window, is guarded at its own spot (D4795). Nor where a key has gone down
   since, one a window's own listener stopped among them (N2; Astra's F1, 15 Nov 26). */
function arm(): void {
  const by = pressNow(), a = acts.filter(x => !x.box.isConnected).at(-1)
  acts = acts.filter(x => x.box.isConnected)
  if (by && by !== a?.press && approvalsUp()) begin({ from: by, beside: true })
  else if (a && didIt(a)) begin({ from: a.press, box: a.box, lay: a.lay && small(a.lay) })
}
const didIt = (a: Act): boolean => {
  const by = pressNow()
  return a.keys === keysDown() && (!by || by === a.press) && (a.click.eventPhase !== 0 || performance.now() - a.heard < 1000)
}
/** THE "EVERY…" FORM'S REMOVE: `win` is the form's id among the app's windows, `rules` names what it lists. One gone by his own press on its Remove arms the same guard, by the same signs, though the form is still there; not
 *  one gone by a key or an Undo, nor a removal refused or not yet answered, which takes nothing off the list */
export function useGuardOnRemove(win: string, rules: string): void {
  const was = useRef(rules)
  useLayoutEffect(() => {
    if (was.current === rules) return
    was.current = rules
    const a = acts.find(x => x.box.matches('.everywin') && x.box.isConnected && !!x.on && !x.on.isConnected)
    if (a && didIt(a)) begin({ from: a.press, lay: a.lay, button: win })
  }, [win, rules])
}
function begin(m: { from: Press; box?: Element; lay?: DOMRect | null; beside?: true; button?: string }): void {
  moment = { until: performance.now() + SECOND_MS, before: pressCount(), ...m }
  const { from, box, lay } = m, under = underNow()
  if (!under) return
  /* the second finger may be down already, on a busy page before the first one's click is heard: on the window that has gone, or beside where he pressed it */
  for (const q of pressesSince(from)) {
    if (q.primary && isFinger(q) && ((box && q.path.includes(box)) || again(from, lay, q.x, q.y))) refuse(q, e => !(e.target instanceof Element && under(e.target)))
  }
}
/* where the first press was, or where the control it pressed lay */
const again = (from: Press, lay: DOMRect | null | undefined, x: number, y: number): boolean => Math.hypot(x - from.x, y - from.y) <= SECOND_PX
  || (!!lay && lay.width > 0 && x >= lay.left && x <= lay.right && y >= lay.top && y <= lay.bottom)
/* IS THIS THE SECOND PRESS ON A CLOSING BUTTON THAT HAS A LINE IN UNDER, on what stands there now? */
const secondPress = (on: EventTarget | null, x: number, y: number, made: number): boolean => {
  const under = underNow()
  return !!moment?.from && !!under && made <= moment.until && on instanceof Element && under(on) && again(moment.from, moment.lay, x, y)
}
function stops(e: MouseEvent, on: Element): boolean {
  const grid = !!on.closest('.mx') && !on.closest('.mstripe')
  /* (…or what may stand under the closing button of the window that went: UNDER) */
  const under = (box: Element | undefined): boolean => { const what = underOf(box); return !!what && !!on.closest(what) }
  const p = pressOf(e), finger = (q: Press) => isFinger(q) || e.detail >= 2
  /* A PRESS THAT WENT DOWN IN A WINDOW IS NEVER THE GRID'S, wherever in the window and whatever closed it: the window has gone from under it */
  const win = p?.path.find(n => n.matches(WINDOW_PRESS))
  if (p && win && !win.isConnected && (grid || under(win))) return finger(p)
  /* THE MOMENT IS ASKED OF THE PRESS, never kept by a timer, and never of when the page heard it: a slow tablet redrawing the grid hears a second tap late.
     So a click made after it goes through and ends nothing: one made inside it may still be to come */
  if (!moment || clickMadeAt(e, moment.before) > moment.until) return false
  const from = moment.from, also = !!underNow()?.(on)
  if (!also && (!grid || moment.beside)) return false
  if (!from) return true
  if (p === from) return false
  return finger(p ?? from) && again(from, also ? moment.lay : null, (p ?? { x: e.clientX }).x, (p ?? { y: e.clientY }).y)
}
/** `Matrix`, while the grid is drawn, and the Calendar window, which other pages open too (each its own listeners: a press or a click asked twice is
 *  answered the same). ASKED ON THE WINDOW, ON THE WAY DOWN, so before the grid's own listeners on the document: Move's reads a click
 *  there to land the leave, and a click stopped on the same node reached it all the same */
let watching = 0
export function watchGrid(): () => void {
  watching++
  const guard = (e: MouseEvent) => { if (e.detail > 0 && e.target instanceof Element && stops(e, e.target)) { ignore(e); e.stopPropagation(); e.preventDefault() } }
  /* (on the document: a click the app has taken for itself on the window is no click in a window) */
  const note = (e: MouseEvent) => {
    const p = pressOf(e), box = e.target instanceof Element ? e.target.closest(WINDOW_PRESS) : null
    if (!p || !box || !p.path.includes(box)) return
    const on = controlAt(e.target)
    acts = [...acts.filter(a => a.box !== box).slice(-15), { box, press: p, click: e, heard: performance.now(), keys: keysDown(), on, lay: (underOf(box) && on?.getBoundingClientRect()) || null }]
  }
  /* (heard after the record of presses has numbered the press: that file's listener is hung as it loads) */
  const down = (e: PointerEvent) => {
    const p = pressOf(e)
    if (!p?.primary || !isFinger(p) || !secondPress(e.target, p.x, p.y, p.down)) return
    refuse(p); unheard(p)
    e.stopPropagation()
  }
  /* a mouse's double click says so only here: its second half gives no box the keys. Its single click is his, box and all.
     Its `pointerdown`, just before, could not say so, and brought the window it fell on in front of the form that stayed: put back at once, before a frame is drawn */
  const mouse = (e: MouseEvent) => {
    if (e.detail < 2 || !secondPress(e.target, e.clientX, e.clientY, madeAt(e))) return
    if (moment?.button) pressForward(moment.button)
    e.stopPropagation(); e.preventDefault()
  }
  window.addEventListener('click', guard, true)
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('mousedown', mouse, true)
  document.addEventListener('click', note, true)
  return () => {
    window.removeEventListener('click', guard, true)
    window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('mousedown', mouse, true)
    document.removeEventListener('click', note, true)
    /* (the Calendar going keeps what the grid's own guard still needs: that very press closed it) */
    if (!--watching) { acts = []; moment = null }
  }
}

/** One bit a window, up while it is open: a bit that was up and is now down arms the grid's guard — so a window closing
 *  while another stays up is guarded too. One window handing over to the next (a bit down as another goes up) arms it as
 *  well, which costs nothing: the guard eats only a click on the grid, never one on the new window. Whether a press
 *  inside the window closed it, the guard finds for itself (`arm`). */
export function useGuardOnClose(up: number): void {
  const was = useRef(0)
  useLayoutEffect(() => {
    if (was.current & ~up) arm()
    was.current = up
  }, [up])
}

/* WHAT STOOD UNDER HIS FINGER BEFORE THE PRESS, for each press: the control he pressed, and every control within reach of a second tap with the place it
   had. Undo pressed twice, a window changing at the first, took back one step only (a blind read, 25 Dec 26): Undo had not come, it stood there */
const CONTROL = 'button, a, input, select, textarea, label, td, th'
const controlAt = (n: EventTarget | null): Element | null => (n instanceof Element ? n.closest(CONTROL) ?? n : null)
const REACH = [-24, -16, -8, 0, 8, 16, 24]
const pictures = new WeakMap<Press, { pressedOn: Element | null; around: Map<Element, DOMRect> }>()
const look = (e: PointerEvent): void => {
  const p = pressOf(e)
  if (!p?.primary || pictures.has(p)) return
  const around = new Map<Element, DOMRect>()
  pictures.set(p, { pressedOn: controlAt(e.target), around })
  if (typeof document.elementFromPoint !== 'function') return
  for (const dx of REACH) for (const dy of REACH) {
    const c = controlAt(document.elementFromPoint(e.clientX + dx, e.clientY + dy))
    if (c && !around.has(c)) around.set(c, c.getBoundingClientRect())
  }
}
/** the small button this press went down on, where it then stood; null for a wide one, whose far end is another place (D4797) */
export const smallButton = (p: Press): DOMRect | null => { const was = pictures.get(p), on = was?.pressedOn; return on?.matches(CONTROL) ? small(was!.around.get(on)) : null }
/** The picture is taken as each press lands, so before anything it does moves the page, while `on`. (A listener of its own for each who asks: a window of the
 *  grid may stay open under Approvals, and the one that goes must not take the other's with it) */
export function usePicture(on: boolean): void {
  useEffect(() => {
    if (!on) return
    const land = (e: PointerEvent) => look(e)
    document.addEventListener('pointerdown', land, true)
    return () => document.removeEventListener('pointerdown', land, true)
  }, [on])
}
/** The second tap of a double tap presses nothing in what CAME under the finger (D4036, for Approvals; the one rule and code of the question
 *  cards, `eatAnswerTwin`). What stood there before the first press, unmoved, is pressed as ever. A bare stretch with controls in it never stood there: a
 *  browser moves a finger's tap on it to the nearest one, which may be what came (Chromium, 30 Dec 26: a tap on Approvals' bare card changed the period) */
export const eatSecondTap = (): void => {
  const p = pressNow(), was = p && pictures.get(p)
  eatAnswerTwin(e => {
    const c = controlAt(e.target), r = c && was?.around.get(c)
    return !!c && (c.matches(CONTROL) || !c.querySelector(CONTROL)) && (c === was?.pressedOn || (!!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom))
  })
}

/** WHAT HE PRESSED TAKES ITSELF AWAY, and something else stands under the finger: a request's dates bring the grid or a man's window,
 *  "+2 pending in <the other period> ›" brings the link back in its place, "Decide it in Approvals ›" brings the list (29 Dec 26). Nothing of it stood there, so the second tap presses nothing at
 *  that place; one elsewhere is his at once (D262). Call what this gives at the press. Asked again as what came is drawn, for the half second runs from
 *  when he can see it; a press answered in a later turn (after "Discard what you typed?") has only the first.
 *  NOT THE CALENDAR OF "Pick dates…" (chat 666, 30 Dec 26): what he pressed may stand where it stood (the top bar's Undo, a chip, the same day), so
 *  Approvals asks `eatSecondTap` (apprmotion.ts) */
const nothingStood = (): boolean => false
export function useCameUnderFinger(): () => void {
  const [times, drawAgain] = useState(0)
  useLayoutEffect(() => { if (times) eatAnswerTwin(nothingStood) }, [times])
  return () => { eatAnswerTwin(nothingStood); drawAgain(times + 1) }
}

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
  const was = useRef(up)
  /* (heard after the question of the second tap, which is asked on the window) */
  usePicture(up !== '')
  useLayoutEffect(() => {
    const before = new Set(was.current.split(' ').filter(Boolean)), now = new Set(up.split(' ').filter(Boolean))
    was.current = up
    if ([...before].some(x => !now.has(x)) && [...now].some(x => !before.has(x))) eatSecondTap()
  }, [up])
}
