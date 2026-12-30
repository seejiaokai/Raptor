/* WHAT IS IN SIGHT, AND WHO SCROLLS IT: the measuring that "Keep editing" (DiscardCard.tsx bringIntoView) and the date calendar's keyboard
   cursor (DateCal.tsx) both go by, so the two can never judge one box differently. The first part came whole from DiscardCard.tsx; its table
   of which form is scrolled by what is still there. */
import { GAP, inPinned, keptClear } from './kbscroll'

export type Scroller = HTMLElement | Window
/** every box that scrolls round `box`, innermost first, up to the window fixed to the screen; then the page, where none is */
export function scrollersOf(box: HTMLElement): Scroller[] {
  const out: Scroller[] = []
  for (let e = box.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight) out.push(e)
    /* (a window fixed to the screen is not moved by the page's scroll: the page is never scrolled for a box in one) */
    if (s.position === 'fixed') return out
  }
  return [...out, window]
}
/* what stays put at the top of a scroller while it scrolls: of the page, whatever is fixed or stuck (the top bar, Admin's own strip of
   jumps on a phone); of a box, what is stuck to its head (a window's title strip, a list's heading rows; never a column stuck to its side) */
function pinnedOf(el: Element, within: HTMLElement | null): HTMLElement | null {
  for (let e: Element | null = el; e && e !== within && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (within ? s.position === 'sticky' && s.top !== 'auto' : s.position === 'fixed' || s.position === 'sticky') return e as HTMLElement
  }
  return null
}
/** THE SIGHT A SCROLLER GIVES: from under everything pinned at its top to its foot. Found by what lies there, never by name: round two's
 *  06A found Admin's strip covering the box when only the top bar was counted. Never counted: the card's own menu (still open under it),
 *  whatever holds the box, and, where the scroller moves the form whole (`whole`), the form itself */
export function sightOf(sc: Scroller, form: HTMLElement, box: HTMLElement, ignore: HTMLElement | null): { top: number; foot: number; whole: boolean } {
  const own = sc instanceof HTMLElement ? sc : null, r = own ? own.getBoundingClientRect() : null
  const head = own && r ? r.top + own.clientTop : 0, high = own ? own.clientHeight : window.innerHeight
  const whole = !own || (own !== form && own.contains(form))
  /* WHAT REACHES THE FOOT IS NOT PINNED AT THE TOP (walk W27, 24 Dec 26): nothing can be brought clear below it. A window's own shade is
     such a thing, fixed over the whole screen and drawn beside the window, not round it: counted, it put every box of the one-day window
     "out of view", and Keep editing pulled the page up 243 pixels */
  const end = own ? head + high : document.documentElement.clientHeight || window.innerHeight
  let bottom = head
  if (typeof document.elementsFromPoint === 'function') {
    /* THE PAGE IS ASKED ACROSS THE FORM'S OWN COLUMNS (25 Dec 26, the look of the redesign): what is pinned beside a form covers none of it.
       Asked across the whole screen, Admin's column of sections, which stays put at the page's side, was taken to lie over the form
       wherever a place fell on it (a window 1229 wide): all down to its foot, 286 of 420, was "out of sight", so a box in plain sight
       was moved (against 142 A) and a name line stood 135 lower than it need. (A form with no width, not drawn: the screen's, as before) */
    const fr = own ? null : form.getBoundingClientRect()
    const across = r ?? (fr && fr.width > 0 ? fr : { left: 0, width: window.innerWidth })
    const xs = [0.2, 0.5, 0.8].map(f => Math.round(across.left + across.width * f))
    for (let y = head + 1; y < head + high / 2; y += 6) {
      let hit = false
      for (const x of xs) for (const el of document.elementsFromPoint(x, y)) {
        if (ignore?.contains(el) || (whole && form.contains(el)) || (own && (el === own || !own.contains(el)))) continue
        const p = pinnedOf(el, own)
        /* (a question card goes with its answer, so it is never something pinned: this one still stands while the page is measured) */
        if (!p || p.contains(box) || ignore?.contains(p) || p.matches('.askcard')) continue
        const pb = p.getBoundingClientRect().bottom
        if (Math.ceil(pb) >= end) continue
        bottom = Math.max(bottom, pb)
        hit = true
      }
      if (!hit && y > bottom) break
    }
  }
  /* WHAT IS STUCK TO A BOX'S FOOT COVERS IT TOO (24 Dec 26): Remarks brought "10 above the foot" stood behind Delete / Cancel / Save. How much
     is asked of kbscroll.ts keptClear, never measured again here: the keyboard's lift goes by the same answer, so the two can never put one
     box in two places. The page keeps its whole foot. (The calendar's cursor alone asks what really lies there, `openFoot` below: it has no keyboard
     to agree with) */
  return { top: bottom, foot: head + high - (own ? keptClear(own).bottom : 0), whole }
}
/* THE CALENDAR'S KEYBOARD CURSOR IS ALWAYS IN SIGHT ([CALENDAR-KEYS-UNSEEN], 30 Dec 26). The calendar moves its cursor with the browser's own
   scroll off, and where the browser does scroll, at Tab, it takes what is behind a stuck row of buttons for in sight. So in a form with little
   room the keys went to a date nobody could see, and Enter took it. A first cure looked downwards only, and one form's own handlers missed a
   cursor that comes from outside the form: a cross, a word pressed. The calendar brings this with it instead, whatever window holds it.
   Only a key ever leads here: a press, a message, a wheel and typing move nothing (his D4741) */
/** all of it in sight already: met by a point just inside its top and just inside its foot, whatever may lie over it */
const seen = (el: HTMLElement): boolean => {
  if (!document.elementFromPoint) return false
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2
  return [r.top + 2, r.bottom - 2].every(y => el.contains(document.elementFromPoint(x, y)))
}
/** stuck to the foot of what scrolls it */
const atFoot = (s: CSSStyleDeclaration): boolean => s.position === 'sticky' && s.bottom !== 'auto' && s.bottom !== ''
/** how low a box really shows, at `x`: from `top` down to the first thing that lies over it, a row stuck to its foot or anything drawn before it. What a box
 *  DECLARES it keeps clear is no answer: the Leave War's Approvals list keeps 96 for its note with Undo, seldom there, and in a very low window that
 *  leaves 24 of 120; in a narrow one the note is two lines deep and covers more (the walk, 30 Dec 26). `told`: the foot where nothing shows at `top`.
 *  What sticks to its HEAD is no foot: a sheet's title stands a little lower than the sheet's top until the sheet has scrolled, so it lies in the way
 *  down, and taken for the foot it left a room of 10: the sheet ran 146 where 9 was asked (both readers, 30 Dec 26). Where the scroll then brings it
 *  over the thing, the next look finds it */
function openFoot(box: HTMLElement, x: number, top: number, told: number): number {
  const end = Math.min(box.getBoundingClientRect().top + box.clientTop + box.clientHeight, window.innerHeight)
  const open = (y: number) => {
    let e = document.elementFromPoint(x, y)
    if (!e || !box.contains(e)) return false
    while (e && e !== box && !atFoot(getComputedStyle(e))) e = e.parentElement
    return e === box
  }
  let y = Math.ceil(top) + 1
  if (!document.elementFromPoint || !open(y)) return Math.min(told, window.innerHeight)
  for (const step of [8, 1]) while (y + step < end && open(y + step)) y += step
  return Math.min(end, y + 1)
}
/** WHAT THE KEYS ARE ON, BROUGHT WHOLE INTO SIGHT by each scroller round it in turn, by the shorter way and no further than it needs. What stands
 *  in a pinned row itself is left alone: no scroll can move it. Where the room is lower than the thing, what is shown is 44 of it, a finger's
 *  height: of a calendar's stop its middle, where a list's chosen row and a date's number are (his D4748), of anything else its top.
 *  THEN IT IS LOOKED AT AGAIN, until a look moves nothing: a scroll changes what lies over the thing as well as where the thing is. A sheet's title
 *  sticks only once the sheet has scrolled a little, so the first look met nothing at the very top and the scroll brought the title over the date
 *  (the walk's 1.5, 30 Dec 26). "In sight" is no end to wait for: a list taller than its room never is. Three looks at most */
export function showCursor(el: HTMLElement): void {
  if (inPinned(el)) return
  for (let look = 0; look < 3 && !seen(el); look++) {
    const was = el.getBoundingClientRect().top
    bringIn(el)
    if (Math.abs(el.getBoundingClientRect().top - was) < .5) return
  }
}
/** one look, and the move it asks for */
function bringIn(el: HTMLElement): void {
  for (const sc of scrollersOf(el)) {
    const s = sightOf(sc, el, el, null), top = s.top
    const r = el.getBoundingClientRect(), foot = Math.max(top, sc instanceof HTMLElement ? openFoot(sc, r.left + r.width / 2, top, s.foot) : Math.min(s.foot, window.innerHeight)), room = foot - top
    let { top: a, bottom: b } = r
    if (b - a > room) {
      const h = Math.min(44, room)
      if (el.closest('.dcal')) a = (a + b - h) / 2
      b = a + h
    }
    /* (where the room is hardly taller than the thing, what is left is shared above and below it) */
    const gap = Math.min(GAP, (room - b + a) / 2)
    const dy = a < top ? a - top - gap : b > foot ? b - foot + gap : 0
    if (dy && sc instanceof HTMLElement) sc.scrollTop += dy
    else if (dy) window.scrollBy({ top: dy, behavior: 'instant' as ScrollBehavior })
  }
}
/** TAB, WHEREVER THE KEYS WERE: heard at the window, so from the window's cross or a word pressed too. The browser moves first, and may scroll; this
 *  puts it right before anything is drawn, where what Tab came to is scrolled by a box that scrolls this calendar as well. With Option held too:
 *  that is how Safari on a Mac goes from button to button (Windows keeps Alt+Tab for itself: the page never hears it) */
export function followTab(cal: HTMLElement): () => void {
  const on = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || e.ctrlKey) return
    requestAnimationFrame(() => {
      const at = document.activeElement, round = new Set(scrollersOf(cal))
      if (at instanceof HTMLElement && at !== document.body && scrollersOf(at).some(s => round.has(s))) showCursor(at)
    })
  }
  window.addEventListener('keydown', on, true)
  return () => window.removeEventListener('keydown', on, true)
}
