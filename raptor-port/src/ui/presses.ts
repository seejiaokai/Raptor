/* EVERY PRESS, AND THE CLICK IT MAKES — the app's one record (chat 648, 29 Dec 26; two designers, blind to each other: the Leave War's double tap still
   got through).

   THE CAUSE IT REMOVES. Whoever guards against a double tap asks two things: which press did this, and which press made this click? Answered by "the newest
   press", both are right only while a press's down, lift and click are heard together. A browser does not promise that: a finger's click is made once the
   page has answered its touch, so on a busy page the SECOND press's down, and its lift, are heard BEFORE the first one's click (measured in Chromium, the
   page busy 0.23 s and more at the first press: 23 of 23; GitHub's machines, 19 of 160). So every press is kept with a number of its own, from its down
   to its click, its cancel or its age, and whoever asks is told that press, never the last one.

   HOW A CLICK FINDS ITS PRESS (`owner`; the one place that says it). By the browser's own name where it gives a finger's or a pen's: Chromium does, a
   new number for each touch. Safari's engine calls a finger's click the mouse's, number 1 (Playwright's WebKit, 18 of 18), and a made-up click names
   nothing: then it is a press at the click's own place, made before it and still waiting for a click. Of several: the one whose lift the click is
   stamped with; the one that went down on what is clicked; one lifted before one still down; the nearest; and of what is left the OLDEST, for clicks
   come in the order of their presses, but never one lifted over 0.6 s before the last of them (a long press that made none).
   A PRESS THAT WILL MAKE NO CLICK is never given a later one's: one the app ate (`noClick`, said by whoever refused its touch), one lifted far from
   where it went down, a mouse's once anything else is pressed (its click comes with its lift, or never), one a later click has passed over.

   A PRESS CAN BE REFUSED BY ITS NUMBER (`refuse`): its lift, its mouse press and its click then reach nothing, whenever they come and whatever is pressed
   meanwhile, for a press already down when what it would answer had not yet been seen.

   COSTS: a few comparisons over at most KEEP records at a press's down, lift, cancel and click; nothing on a move, a scroll or a drag
   (docs/performance.md Part 1). WHO ASKS: the Leave War grid's guard (leavewar/ui/gridguard.ts), the question cards (AskCard.tsx), the app's one Escape
   list (sheetfocus.ts, which press closed a thing). */
import { madeAt } from './madeat'

export interface Press {
  /** its number: what went down before what, by a count and never a clock */
  readonly n: number
  readonly id: number
  /** 'touch', 'pen' or 'mouse' */
  readonly kind: string
  readonly button: number
  /** a press of its own; false: one more finger of the same touch */
  readonly primary: boolean
  /** where it went down */
  readonly x: number
  readonly y: number
  /** where it was lifted; until then, where it went down */
  lx: number
  ly: number
  /** what it went down on, then all that stood round it, the innermost first, as it was then: what is pressed may leave its window before the window goes */
  readonly path: readonly Element[]
  /** when it went down and when it was lifted (null while it is down, or where the lift never reached the page), by the browser's stamp */
  readonly down: number
  up: number | null
  /** when the page last heard its down or its lift */
  heard: number
  /** its click: still to come, never to come, or heard */
  click: 'waits' | 'none' | 'heard'
  /** refused (`refuse`): is this event of it? */
  refused?: (e: MouseEvent) => boolean
}

const KEEP = 16
/* how long an unanswered press may still claim a click: far past any page's delay, so nothing of an hour ago is asked */
const KEEP_MS = 8000
/* a finger may slide this far and still make a click; and a click lies this near its press */
const CLICK_PX = 32
/* two presses waiting together were lifted within this: a double tap's, however late the page hears them */
const TOGETHER_MS = 600

let ring: Press[] = []
let count = 0
/* the press whose own event is being heard, until the end of that turn of the page's work */
let now: Press | null = null
let nowOff = 0
let whose = new WeakMap<Event, Press>()

const kindOf = (e: Event): string => (e as PointerEvent).pointerType || 'mouse'
/** a finger's or a pen's */
export const isFinger = (p: Pick<Press, 'kind'>): boolean => p.kind === 'touch' || p.kind === 'pen'
const away = (p: Press, e: MouseEvent): number => Math.hypot(e.clientX - p.lx, e.clientY - p.ly)
const setNow = (p: Press | null): void => {
  now = p
  window.clearTimeout(nowOff)
  if (p) nowOff = window.setTimeout(() => { now = null }, 0)
}
/* the press this lift or cancel ends: the newest of that pointer still down. Primary and all: a browser may give a retired number to a later finger, and
   one that lands while another is down is not a primary one */
const held = (e: PointerEvent): Press | undefined => ring.filter(p => p.up === null && p.id === e.pointerId && p.kind === kindOf(e) && p.primary === (e.isPrimary !== false)).at(-1)

function down(e: PointerEvent): void {
  for (const q of ring) if (q.kind === 'mouse' && q.up !== null && q.click === 'waits') q.click = 'none'
  const p: Press = {
    n: ++count, id: e.pointerId, kind: kindOf(e), button: e.button, primary: e.isPrimary !== false, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
    path: e.composedPath().filter(n => n instanceof Element), down: madeAt(e), up: null, heard: performance.now(), click: e.button === 0 ? 'waits' : 'none',
  }
  ring = [...ring.slice(1 - KEEP), p]
  whose.set(e, p)
  if (p.primary) setNow(p)
}
function up(e: PointerEvent): void {
  const p = held(e)
  if (!p) return
  const far = away(p, e) > CLICK_PX
  p.up = madeAt(e); p.heard = performance.now(); p.lx = e.clientX; p.ly = e.clientY
  if (far && isFinger(p)) noClick(p)
  whose.set(e, p)
  if (p.primary) setNow(p)
  if (p.refused?.(e)) e.stopPropagation()
}
/* a touch the browser took over for a scroll or a pinch was no press on anything: forgotten whole, and only that one */
function cancel(e: PointerEvent): void {
  const p = held(e)
  if (!p) return
  ring = ring.filter(q => q !== p)
  if (now === p) setNow(null)
}
function owner(e: MouseEvent): Press | null {
  const id = (e as PointerEvent).pointerId, kind = (e as PointerEvent).pointerType, t = performance.now(), on = e.target
  const made = e.timeStamp > 0 && e.timeStamp <= t ? e.timeStamp : null
  const named = (p: Press) => p.id === id && p.kind === kind
  let of = ring.filter(p => p.click !== 'heard' && t - p.heard <= KEEP_MS && (made === null || made >= p.down)
    && (kind === 'touch' || kind === 'pen' ? named(p) : p.click === 'waits' && away(p, e) <= CLICK_PX))
  const prefer = (is: (p: Press) => boolean) => { const yes = of.length > 1 ? of.filter(is) : []; if (yes.length) of = yes }
  prefer(p => p.click === 'waits')
  prefer(named)
  prefer(p => made !== null && made < t && p.up === made)
  prefer(p => p.path[0] === on)
  prefer(p => on instanceof Element && (p.path.includes(on) || on.contains(p.path[0] ?? null)))
  prefer(p => p.up !== null)
  prefer(p => away(p, e) <= 2)
  prefer(p => p.primary)
  const last = Math.max(...of.map(p => p.up ?? -Infinity))
  prefer(p => p.up !== null && last - p.up <= TOGETHER_MS)
  return of[0] ?? null
}
function click(e: MouseEvent): void {
  /* (a key's click, `detail` 0, is no press's) */
  const p = e.detail > 0 ? owner(e) : null
  if (p) {
    p.click = 'heard'
    whose.set(e, p)
    /* (a finger's own name says nothing of the others: they may be named out of their order) */
    if ((e as PointerEvent).pointerType !== p.kind || !isFinger(p)) for (const q of ring) if (q.n < p.n && q.kind === p.kind && q.up !== null && q.click === 'waits') q.click = 'none'
  }
  /* (a click whose lift never came names no press for what it does: a question's times run from the lift) */
  setNow(p?.primary && p.up !== null ? p : null)
  if (p?.refused?.(e)) { setNow(null); e.stopPropagation(); e.preventDefault() }
}
/* the mouse press and release a browser makes of a tap, just before its click: refused with it, so a box come under the finger takes no keys. A mouse's own
   are its own */
function mouse(e: MouseEvent): void {
  if (!ring.some(p => p.refused && p.click !== 'heard')) return
  const last = ring.at(-1)
  if (last?.kind === 'mouse' && last.click !== 'heard' && !last.refused) return
  if (owner(e)?.refused?.(e)) { e.stopPropagation(); e.preventDefault() }
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointerup', up, true)
  window.addEventListener('pointercancel', cancel, true)
  window.addEventListener('mousedown', mouse, true)
  window.addEventListener('mouseup', mouse, true)
  window.addEventListener('click', click, true)
}

/** the press this event is of: its down, its lift, or the click it made; null for a key's click, and for a click no press here made */
export const pressOf = (e: Event): Press | null => whose.get(e) ?? null
/** THE PRESS THAT DID WHAT IS HAPPENING NOW: the one whose own event is being heard, to the end of that turn. A key ends it (AskCard.tsx hears it, where the key listeners' register has it); what a timer or a save's answer
 *  brings has none */
export const pressNow = (): Press | null => now
/** what goes now goes by no press (a scroll, a resize, a pinch's start took it). The presses themselves stay, for their clicks */
export const forgetLastPress = (): void => setNow(null)
/** how many presses have gone down so far: one numbered at or under it had gone down before this was asked */
export const pressCount = (): number => count
/** the presses that went down after `p` and still wait for their click, the oldest first */
export const pressesSince = (p: Press): Press[] => ring.filter(q => q.n > p.n && q.click === 'waits')
/** its touch was refused, so the browser makes no click of it */
export const noClick = (p: Press): void => { if (p.click === 'waits') p.click = 'none' }
/** what is left of this press reaches nothing, but where `spare` says so of the event */
export function refuse(p: Press, spare?: (e: MouseEvent) => boolean): void {
  const before = p.refused
  p.refused = e => !!before?.(e) || !spare?.(e)
}
/** WHEN A CLICK WAS MADE, asked for a moment that began when `before` presses had gone down (`pressCount()` then): 0, before the moment began, for a press
 *  already down by then; else its LIFT by the browser's stamp, or its down where the lift never reached the page or cannot be trusted: an engine that does
 *  not name a finger's click its own stamps it, and in Playwright's WebKit the lift too, when they are heard. A click no press here made says its own time */
export function clickMadeAt(e: MouseEvent, before: number): number {
  const p = pressOf(e)
  if (!p) return madeAt(e)
  if (p.n <= before) return 0
  return p.up === null || (isFinger(p) && (e as PointerEvent).pointerType !== p.kind) ? p.down : p.up
}
/** HOW LONG AGO HE BEGAN THE PRESS this event is of, for a guard that keeps a clock of its own: from its DOWN, so a press begun too soon is too soon
 *  however long it is held; Infinity for one already down when `before` presses had gone down (`pressCount()` then); a key's, or a click's no press here
 *  made, from its own stamp. An age, so that the page's clock and the time of day are never held against each other */
export function ageOf(e: Event, before: number): number {
  const p = pressOf(e)
  return p && p.n <= before ? Infinity : Math.max(0, performance.now() - (p ? p.down : madeAt(e)))
}
/** for the tests alone: module state outlives a page, and one test follows another inside the same moment */
export function resetPresses(): void { ring = []; whose = new WeakMap(); setNow(null) }
