/* EVERY PRESS, AND THE CLICK IT MAKES — the app's one record (chat 648, 29 Dec 26; two designers, blind to each other: the Leave War's double tap still
   got through).

   THE CAUSE IT REMOVES. Whoever guards against a double tap asks two things: which press did this, and which press made this click? Answered by "the newest
   press", both are right only while a press's down, lift and click are heard together. A browser does not promise that: a finger's click is made once the
   page has answered its touch, so on a busy page the SECOND press's down, and its lift, are heard BEFORE the first one's click (measured in Chromium, the
   page busy 0.23 s and more at the first press: 23 of 23; GitHub's machines, 19 of 160). So every press is kept with a number of its own, from its down
   to its click or its cancel, and whoever asks is told that press, never the last one. THE LIMIT: the last 16 presses, and a click heard within 8 s of
   its press's down or lift. Past either a click is no press's, and what was refused of that press is refused no more.

   HOW A CLICK FINDS ITS PRESS (`owner`; the one place that says it). By the browser's own name where it gives a finger's or a pen's: Chromium does, a
   new number for each touch. Safari's engine calls a finger's click the mouse's, number 1 (Playwright's WebKit, 18 of 18), and a made-up click names
   nothing: then, and where the name is one no press had, it is a press at the click's own place, made before it and still waiting for a click: a best
   guess. Of several: the one whose lift the click is stamped with; the one that went down on what is clicked; one lifted before one still down; the
   nearest; and of what is left the OLDEST, for clicks come in the order of their presses, but never one whose lift was heard over 0.6 s before the last
   of them and which went down half a second or more before it (a long press that made none).
   A CLICK SENT ON AS A COPY is its press's own (`samePress`: ui/textedit.ts leaves a schedule box first).
   A PRESS THAT WILL MAKE NO CLICK is never given a later one's: one the app ate as it landed (`ate`), one lifted far from
   where it went down, a mouse's once anything else is pressed (its click comes with its lift, or never), one a later click has passed over.

   A PRESS CAN BE REFUSED BY ITS NUMBER (`refuse`): its lift, its mouse press and its click then reach nothing, whatever is pressed meanwhile, within the
   limit above: a press already down when what it would answer had not yet been seen, or one the app ate as it landed (`ate`). Whoever heard a refused
   press go down hears it end, as a press taken away: a lift that never came left a puck in the air, and a window's drag held.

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
  /** the app ate it as it landed (`ate`): the page never heard it go down */
  eaten?: boolean
}

const KEEP = 16
/* how long an unanswered press may still claim a click: far past any page's delay, so nothing of an hour ago is asked */
const KEEP_MS = 8000
/* a finger may slide this far and still make a click; and a click lies this near its press */
const CLICK_PX = 32
/* two presses waiting together: their lifts were HEARD within this (a page that stood still hears both at once, however far apart they were made)… */
const TOGETHER_MS = 600
/* …or they went down within this, a double tap's two halves, the second heard late by a page busy with the first */
const DOUBLE_MS = 500

let ring: Press[] = []
let count = 0
/* the press whose own event is being heard, until the end of that turn of the page's work */
let now: Press | null = null
let nowOff = 0
let whose = new WeakMap<Event, Press>()

const kindOf = (e: Event): string => (e as PointerEvent).pointerType || 'mouse'
/** a finger's or a pen's */
export const isFinger = (p: Pick<Press, 'kind'>): boolean => p.kind === 'touch' || p.kind === 'pen'
/* is it by the browser's own name that this click is the press's? */
const names = (e: MouseEvent, p: Press): boolean => (e as PointerEvent).pointerId === p.id && (e as PointerEvent).pointerType === p.kind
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
  if (!p.refused?.(e)) return
  e.stopPropagation()
  /* (lifted already, so `cancel` below finds nothing to forget: its click is still to be refused) */
  if (!p.eaten) e.target!.dispatchEvent(new PointerEvent('pointercancel', e))
}
/* a touch the browser took over for a scroll or a pinch was no press on anything: forgotten whole, and only that one */
function cancel(e: PointerEvent): void {
  const p = held(e)
  if (!p) return
  ring = ring.filter(q => q !== p)
  if (now === p) setNow(null)
}
function owner(e: MouseEvent): Press | null {
  const kind = (e as PointerEvent).pointerType, t = performance.now(), on = e.target
  const made = e.timeStamp > 0 && e.timeStamp <= t ? e.timeStamp : null
  const named = (p: Press) => names(e, p), byName = (kind === 'touch' || kind === 'pen') && ring.some(named)
  let of = ring.filter(p => p.click !== 'heard' && t - p.heard <= KEEP_MS && (made === null || made >= p.down)
    && (byName ? named(p) : p.click === 'waits' && away(p, e) <= CLICK_PX))
  const prefer = (is: (p: Press) => boolean) => { const yes = of.length > 1 ? of.filter(is) : []; if (yes.length) of = yes }
  prefer(p => p.click === 'waits')
  prefer(named)
  prefer(p => made !== null && made < t && p.up === made)
  prefer(p => p.path[0] === on)
  prefer(p => on instanceof Element && (p.path.includes(on) || on.contains(p.path[0] ?? null)))
  prefer(p => p.up !== null)
  prefer(p => away(p, e) <= 2)
  prefer(p => p.primary)
  const latest = (at: (p: Press) => number) => Math.max(...of.map(p => p.up === null ? -Infinity : at(p)))
  const heardLast = latest(p => p.heard), madeLast = latest(p => p.down)
  prefer(p => p.up !== null && (heardLast - p.heard <= TOGETHER_MS || madeLast - p.down < DOUBLE_MS))
  return of[0] ?? null
}
function click(e: MouseEvent): void {
  /* (a key's click, `detail` 0, is no press's) */
  const p = whose.get(e) ?? (e.detail > 0 ? owner(e) : null)
  if (p) {
    p.click = 'heard'
    whose.set(e, p)
    /* (a finger's own name says nothing of the others: they may be named out of their order) */
    if (!names(e, p) || !isFinger(p)) for (const q of ring) if (q.n < p.n && q.kind === p.kind && q.up !== null && q.click === 'waits') q.click = 'none'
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
  /* (a finger's the app ate waits for no click, so `owner` passes it over: asked by itself while nothing newer has gone down) */
  const p = owner(e) ?? (last?.eaten && last.click !== 'heard' && away(last, e) <= CLICK_PX ? last : null)
  if (p?.refused?.(e)) { e.stopPropagation(); e.preventDefault() }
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
/** `copy` is `e` sent on by the app: the same press's */
export const samePress = (e: Event, copy: Event): void => { const p = whose.get(e); if (p) whose.set(copy, p) }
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
/** the app ate it as it landed, and its touch: nothing of it is anybody's */
export function ate(p: Press): void {
  p.eaten = true
  if (isFinger(p)) noClick(p)
  refuse(p)
}
/** WHEN A CLICK WAS MADE, asked for a moment that began when `before` presses had gone down (`pressCount()` then): 0, before the moment began, for a press
 *  already down by then; else its LIFT by the browser's stamp, or its down where the lift never reached the page or cannot be trusted: an engine that does
 *  not name a finger's click its own stamps it, and in Playwright's WebKit the lift too, when they are heard. A click no press here made says its own time */
export function clickMadeAt(e: MouseEvent, before: number): number {
  const p = pressOf(e)
  if (!p) return madeAt(e)
  if (p.n <= before) return 0
  return p.up === null || (isFinger(p) && !names(e, p)) ? p.down : p.up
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
