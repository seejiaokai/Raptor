/* SINCE WHEN HE COULD SEE EACH WINDOW, AND THE ONE RULE ASKED OF EVERY PRESS (his D4790, 29 Dec 26; chat 666's redesign, 30 Dec 26, after the plan's read).

   THE CAUSE IT REMOVES. Every guard against a tap he did not mean was armed by the press that CHANGED something: a close arms the grid's
   (leavewar/ui/gridguard.ts), an answer the cards' (AskCard.tsx eatAnswerTwin), a window in another's place, a note, a list sliding up each their own. Each
   knows only its own cause, a place (24 or 32 px round the press before) and a time of its own, so whatever came under the finger by a road nobody had
   armed was pressed: on a phone a day tapped in one man's row and at once a day in another's, the first day's window came up under the second tap and
   Auto-approve went off. What none of them recorded is the one fact that decides it, on the side of the thing pressed: SINCE WHEN COULD HE SEE IT?
   A press is aimed at what he sees. So each window that stands over the page is given the moment he could first see it, and every press is asked, by
   its own number: did you BEGIN half a second or more after that?

   THE RULE. A finger's or a pen's press may press a thing only if it began CAME_MS or more after he could first see every window that thing stands in.
   - "BEGAN" is the press's own down, by the browser's stamp (ui/presses.ts), never when the page heard it: a tap made at 0.3 s and heard at 0.9 s is
     too soon; one held from 0.49 s to 0.9 s is too soon; one already down, or lifted and waiting for its click, as the window came is too soon (by its
     number as well as its time, so two clocks are never held against each other).
   - "COULD FIRST SEE" is two frames after the commit that made the window, once the frame that draws it is over: until then every press is too soon,
     and the half second is fixed from it. Nothing a press does moves it: an ignored tap never makes it longer.
   - THE PRESS IS REFUSED BY ITS NUMBER (presses.ts `refuse`), and only where it falls in a window too new for it: its lift, the mouse press a browser
     makes of it and its click then reach nothing there, so nothing is pressed, no box takes the keys, and nothing behind the window is reached. Where
     it falls beside the window it does what it does today (D4790 reading 2). A press that BEGINS in such a window is refused whole, wherever its
     click falls (the window may have gone by then), and its down is kept from the page, so no drag, hold or "a press outside closes me" begins with
     it. NO OTHER PRESS IS TOUCHED: nothing here listens for "the next press", stops a touch, or ends at another pointer; a swipe scrolls the window as
     ever (touch events are never stopped here), and whoever heard a press go down still hears it end.
   - NEVER a key's click, a click no press made, nor a mouse's: one line, REACHES below.
   - NOT YET THE NUMBER PAD NOR THE DESKTOP'S FIGURE BOX: READING D4790, open, one line, UNASKED below.

   WHO KNOWS WHAT IS UP: THE APP'S ONE LIST (ui/sheetfocus.ts). Everything that stands over a page joins it, and the tests' checker fails a window
   that does not (testing/escape-checker.ts), so the moment is noted THERE, once, as a thing joins: a window written tomorrow is covered with nothing
   said. What counts as opened:
   - A FRESH VISIT, or ONE WINDOW DRAWN IN ANOTHER'S PLACE: it joins.
   - THE SAME WINDOW SHOWING ANOTHER (an event and its presets, the OIL tracker and its settings): its name changes where it stands, and the Leave
     War's one wrapper says so (leavewar/ui/Sheet.tsx `openedAgain`).
   - A KEPT WINDOW SHOWN AGAIN: its page comes back (`sightChanged`, called where a page is shown and hidden).
   - NEVER A REDRAW, and never the same thing drawn again as another element while it stays up, where it says by a name that it is the same one (`same`):
     the number pad is made anew for each day, its keys where they stood.
   WHICH OF THEM ARE WINDOWS: all the app's table names (ui/layers.ts STANDS) but those NOT_A_WINDOW lists, each with its reason; and the two bars of
   the Leave War that no Escape closes, which say it themselves (`useCame`). A thing added to the table later is a window until somebody says why not.
   So the app's own that can come up over the Leave War are covered there too, by joining: the Input window with what it raises (its OIL question: the
   first press on a question in front does what it landed on, D3287 and D3292, but not in the half second it has just come), the Changes and the ALL
   AVAIL windows. The Manning note is in no table: it is a note, and its "Show ›" has a guard of its own (leavewar/ui/gridguard.ts guardShow).
   WHAT IT CANNOT COVER: a click heard past the press record's own limit (8 s, 16 presses). And a refused press is still heard by whoever listens on the
   WINDOW itself, for the pinch must count every finger (leavewar/ui/select.ts): so a question card already up behind a window just come takes it for a
   press off itself and closes (AskCard.tsx useOffCard; no presses are known that bring the two together).

   WHERE IT HOLDS: over the Leave War, his ruling's own page (HOLDS, one line). COSTS: a few comparisons at a press's down, lift and click while a
   window is up, a frame asked for once as a window comes; nothing on a move, a scroll, a drag or a redraw (docs/performance.md Part 1). */
import { useLayoutEffect } from 'react'
import { STANDS } from './layers'
import { isFinger, pressCount, pressNow, pressOf, pressesOwed, refuse, unheard, type Press } from './presses'

/** his "about half a second" (D4790) */
export const CAME_MS = 500
/* THE NUMBER PAD AND THE DESKTOP'S FIGURE BOX ARE LEFT EXACTLY AS THEY WERE, by the name they join under: READING D4790, open since 30 Dec 26. That every
   window waits is itself READING D4790, and a pad is not like the others: it takes a RUN of presses, and its first digit starts the figure
   afresh (FlyEdit.tsx `fresh`), so with the half second a quick 1 is ignored, the 2 after it is taken, and 2 is saved where he typed 12. Without it the
   second of two quick taps on the grid can type a digit on a pad just come. The answer to READING D4790 changes this line alone: emptied, a pad waits as any
   window does, and is one pad from day to day (`left`, below) */
const UNASKED: ReadonlySet<string> = new Set(['figure'])

/* WHOSE PRESSES ARE ASKED: a finger's and a pen's. READING D4790, open: a mouse's click too, so that on a PC a day clicked and LL clicked within half
   a second does nothing? Then this is `() => true`, and nothing else changes */
const REACHES = (p: Press): boolean => isFinger(p)

/* WHERE THE RULE HOLDS: while the Leave War is the page on screen (its section stays mounted behind another tab). The other pages are
   left as they were ([LW-DOUBLETAP-LEFTOVERS] 16); every page would be `() => true`. (No such section at all: a test that draws the grid alone) */
const HOLDS = (): boolean => { const p = document.getElementById('page-leavewar'); return p ? p.classList.contains('on') : !!document.querySelector('.mx-wrap') }

/** WHAT STANDS OVER A PAGE AND IS NO WINDOW, each with why (keyed as ui/layers.ts STANDS names it; opened.test.ts holds the two together). His words
 *  are of a window; D641's reading 2 already tells a small menu or picker from one. These are left as they were: the first tap in one counts at once */
export const NOT_A_WINDOW: Readonly<Record<string, string>> = {
  '.askcard.ac-over': 'a question card: answered by its own rule, the press that raised it made again (D3225, D3286)',
  '.askcard': 'a question card: the same',
  '.bell-list:not(.bl-preview)': 'the top bar\'s own list: the top bar stays pressable (D1984)',
  '.sb-moremenu.drawer-sqlist': 'a menu', '.sb-moremenu.sqm-panel': 'a menu', '.sb-moremenu.onpage': 'a menu', '.sb-moremenu': 'a menu',
  '.schedule-moremenu': 'a menu', '.drawer.open': 'the page menu', '.wavemenu': 'a menu', '.sc-hl-menu': 'a menu', '.lgmenu': 'a menu', '.bp-gm': 'a menu',
  '.dcal-layer:not(.dcal-patch)': 'a date picker: its own patch takes the second half of the tap that opened it (ui/DateBox.tsx)',
  '.ic-pickwrap': 'a picker', '.med-cal': 'a picker', '.inrange-pop': 'a picker', '.od-fpanel': 'a picker', '.tylegend-pop': 'a key to the colours, nothing in it to press',
  '.sheet-part': 'a note at a window\'s foot, with a guard of its own where it moves what stands (leavewar/ui/gridguard.ts)',
  '.flywork': 'a figure\'s working: nothing in it to press', '.qualpop': 'a name\'s quals box: nothing in it to press',
}
/* the Leave War's two bars that no Escape closes, and the desktop figure box's strip, drawn beside its box */
const UNLISTED = ['.mv-banner', '.appr-slim'], STRIP = '.flyedit-strip'
/** every window D4790 reaches */
export const WINDOWS = [...STANDS.map(r => r[0]).filter(s => !(s in NOT_A_WINDOW)), ...UNLISTED, STRIP].join(',')
/* a window that is its own shade, all over the screen: what joins the list is the box inside it, and a tap on the dark round the box is a press in it too */
const SHADED = '.airpop, .modal'

interface Opening {
  /** the window itself, as it stood when this was last asked */
  node: Element
  /** how many presses had gone down as it came: one numbered at or under it was already down */
  before: number
  /** when he could first see it: Infinity until the page has drawn a frame */
  seen: number
  /** could it be seen when last asked (`sightChanged`)? */
  sight: boolean
  frame: number
}
/* what is up now, each with its own moment; and each window's, by its element */
const up = new Set<Opening>()
const byNode = new WeakMap<Element, Opening>()
/* CAN IT BE SEEN NOW? The app's one answer (sheetfocus.ts inSight, handed in as that file loads: it asks this one, never the other way) */
let inSight: (el: Element) => boolean = el => el.isConnected
export const sightIs = (fn: (el: Element) => boolean): void => { inSight = fn }

const windowOf = (b: Element | null): Element | null =>
  !b ? null : b.matches(WINDOWS) ? b : b.parentElement?.matches(SHADED) && b.parentElement.matches(WINDOWS) ? b.parentElement : null
const early = (p: Press, o: Opening): boolean => p.n <= o.before || p.down < o.seen + CAME_MS
const frameNow = (fn: () => void): number => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : (fn(), 0))

/* IS THIS PLACE IN A WINDOW TOO NEW FOR THE PRESS? Every window round it is asked: a question drawn inside a window just opened is no older than it */
function tooNew(p: Press, at: EventTarget | null): boolean {
  if (!up.size || !(at instanceof Element) || !HOLDS()) return false
  for (let w = at.closest(WINDOWS); w; w = w.parentElement?.closest(WINDOWS) ?? null) {
    const o = byNode.get(w) ?? (w.matches(STRIP) && w.previousElementSibling ? byNode.get(w.previousElementSibling) : undefined)
    if (o && up.has(o) && early(p, o)) return true
  }
  return false
}
/* each press is told once: from here on it presses nothing in a window too new for it, whatever else has refused or spared it (two refusals of one
   press add up: presses.ts) */
const told = new WeakSet<Press>()
function ask(p: Press): void {
  if (told.has(p) || !REACHES(p)) return
  told.add(p)
  refuse(p, e => !tooNew(p, e.target))
}
/* HE CAN SEE IT FROM THE NEXT FRAME. Until then every press is too soon, and one still owed its lift or its click is asked now: on a busy page the
   second tap's down, and its lift, are heard before the click that brings the window (presses.ts), and a window may come by a key, a save's answer
   or a timer, with no press of its own to count from */
function stamp(o: Opening): void {
  o.before = pressCount(); o.seen = Infinity; o.sight = inSight(o.node)
  look(o)
  for (const p of pressesOwed()) ask(p)
}
function look(o: Opening): void {
  unlook(o)   // (an old frame never starts another opening's time)
  /* (the frame AFTER the one that draws it: a frame's own callback runs before that frame is laid out and painted, which on a slow phone is the
     long part, so the first only says the drawing has begun) */
  o.frame = frameNow(() => { o.frame = frameNow(() => { o.frame = 0; o.seen = performance.now() }) })
}
/* A WINDOW THAT HAS GONE WAITS FOR NO FRAME: a frame asked for holds the window, and the whole page round it, until it comes */
function unlook(o: Opening): void {
  if (o.frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(o.frame)
  o.frame = 0
}

/* the thing that has just left, where it said it may be drawn again as the same one (`same`): until the turn ends, or for as long as the press that
   took it away is being heard. A press outside the number pad puts the pad away as it lands, and its click on another Required cell brings the pad
   back: one pad to the eye, its keys where they stood */
let left: { same: string; o: Opening; by: Press | null } | null = null

/** A THING HAS JOINED THE APP'S ONE LIST (sheetfocus.ts escCloses, nobody else; a bar that no Escape closes: `useCame`). Where it is a window, the
 *  moment is noted; what comes back is called as it leaves. `same`: it is the one that just left under that name, drawn again */
export function joined(box: () => Element | null, same?: string): () => void {
  for (const o of up) if (!o.node.isConnected) { up.delete(o); unlook(o) }
  const node = same && UNASKED.has(same) ? null : windowOf(box())
  if (!node) return () => {}
  const had = same && left && left.same === same && (!left.by || left.by === pressNow()) ? left.o : null
  if (had) left = null
  const o: Opening = had ?? { node, before: 0, seen: Infinity, sight: true, frame: 0 }
  o.node = node
  byNode.set(node, o)
  up.add(o)
  if (!had) stamp(o)
  else if (o.seen === Infinity) look(o)   // (it left before he could see it, and its frame with it)
  return () => {
    if (!up.delete(o)) return
    unlook(o)
    if (!same) return
    const mine = left = { same, o, by: pressNow() }
    if (!mine.by) queueMicrotask(() => { if (left === mine) left = null })
  }
}
/** THE SAME WINDOW NOW SHOWS ANOTHER, where it stands: it has only just come (leavewar/ui/Sheet.tsx, as its name changes) */
export function openedAgain(node: Element | null): void {
  const o = node ? byNode.get(node) : undefined
  if (o && up.has(o)) stamp(o)
}
/** A PAGE HAS BEEN SHOWN OR HIDDEN: a window kept up behind it that can now be seen has only just come. Called where that happens
 *  (leavewar/LeaveWarPage.tsx); one that was in sight all along keeps its time */
export function sightChanged(): void {
  for (const o of up) { const now = inSight(o.node); if (now && !o.sight) stamp(o); else o.sight = now }
}
/** a window that joins no list says it is up itself: `on` false, null or undefined while it is not, any other value while it is, a new one a new
 *  opening (the Leave War's move banners and its "Back to Approvals" bar) */
export function useCame(box: () => Element | null, on: unknown): void {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on its coming and going only: `box` finds the caller's own element
  useLayoutEffect(() => (on == null || on === false ? undefined : joined(box)), [on])
}

/* HEARD AFTER THE RECORD OF PRESSES HAS NUMBERED THE PRESS (this file imports that one, so its listener is hung first), on the window, on the way
   down: before every listener of the page. Nothing is done while no window is new enough to matter to this press */
function down(e: PointerEvent): void {
  const p = pressOf(e)
  if (!p || !up.size || !REACHES(p)) return
  let any = false
  for (const o of up) if (early(p, o)) { any = true; break }
  if (!any) return
  if (!tooNew(p, e.target)) { ask(p); return }
  /* IT BEGINS ON WHAT HE HAS NOT YET SEEN FOR HALF A SECOND: nothing of it is anybody's, wherever it ends. Its down goes no further (no drag of the
     title, no row picked up, no older thing closed by "a press outside me"), so nobody is owed its end. Its touch is left alone: a swipe scrolls */
  told.add(p); refuse(p); unheard(p)
  e.stopPropagation()
}
if (typeof window !== 'undefined') window.addEventListener('pointerdown', down, true)
