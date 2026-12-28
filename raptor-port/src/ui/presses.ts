/* EVERY PRESS, AND THE CLICK IT MAKES — one record for the app (chat 648, 29 Dec 26: the Leave War grid's double-tap guard,
   mended once and still letting a second tap through).

   THE CAUSE IT REMOVES. The guard kept ONE press, the newest to go down, and asked it two things: at a close, "which press
   closed this window?", and at a click, "which press made this click?". Both answers are right only while each press's
   three events — its down, its lift, its click — are heard together, the next press after them. A browser does not promise
   that: a finger's click is made of its press only once the page has answered the touch, so on a busy page the SECOND
   press's down (and its lift) are heard BEFORE the first press's click (measured in Chromium, 29 Dec 26: the page busy 0.23
   s and more at the first press, 23 of 23; GitHub's machines, 19 of 160). The one record then held the second press when
   the first one's click closed the window: the second was taken for the closer, and its own click for "no new press".

   WHAT A PRESS IS: one pointer going down, until it is lifted or the browser takes it away (a scroll, a pinch). Each is
   kept with where and when it went down and was lifted (the browser's own stamps, ui/madeat.ts), what it went down on and
   what stood round that, the newest of its own events and when the page heard it, and whether its click is still to come.
   The last KEEP of them.

   HOW A CLICK FINDS ITS OWN PRESS (`pressOf`):
   - BY NAME, where the browser names it: Chromium gives a finger's click its press's own pointer id and kind (measured,
     every run), a new id for each touch. Where one id serves press after press, the oldest that still waits;
   - else IN ORDER: clicks come in the order of their presses, so it is the OLDEST press still waiting for its click, at
     the click's own place (CLICK_PX). Safari's engine calls a finger's click the mouse's (id 1, "mouse": Playwright's
     WebKit, 18 of 18), and a test's click names nothing.
   A press stops waiting:
   - when its click is heard, or a later press's click of its own kind (order);
   - when it is taken away (cancelled: forgotten whole);
   - when a later press is MADE more than CLICK_SLACK after the page last HEARD of it: a click is made as soon as the page
     has answered the lift, so it stands in the page's queue ahead of anything he does after that, and a press heard of
     that long ago with no click (a long press, a drag) will have none;
   - a lifted MOUSE press, at the next press of any kind: a mouse's click comes with its lift, in the same turn of the
     page, or never (a drag that made no click must not take a finger's click made at the same place).

   WHICH PRESS DID WHAT IS HAPPENING NOW (`pressNow`): the one whose event is being heard as it is asked — a close that
   runs inside a click belongs to that click's press, however many newer presses are already down; with none being heard,
   the one heard of last.

   COSTS: four listeners on the window, each a few comparisons over at most KEEP records, at a press's down, lift, cancel
   and click — nothing while a finger or a mouse moves, so nothing on a scroll or a drag (docs/performance.md Part 1).
   Nothing grows: the oldest record leaves as the ninth arrives.

   WHO READS IT: the Leave War grid's guard (leavewar/ui/Matrix.tsx guardGrid), and the question cards' second tap, on an
   answer and on what raised the card (ui/AskCard.tsx eatAnswerTwin, useOffCard). The move mode's own "second click on
   Move" (leavewar/ui/select.ts wireMove) asks the same question of a clock and the newest press; it should ask it here
   ([LW-DOUBLETAP-LEFTOVERS] 8, not built). */
import { madeAt } from './madeat'
import { keysDown } from './sheetfocus'

export interface Press {
  /** its number in the order presses went down */
  readonly n: number
  readonly id: number
  /** 'touch', 'pen' or 'mouse' */
  readonly kind: string
  /** where it went down */
  readonly x: number
  readonly y: number
  /** where it was last heard of: its lift's place once lifted */
  lx: number
  ly: number
  /** what it went down on, then everything that stood round it, the innermost first — as it was at that moment: what was
   *  pressed may leave its window before the window goes (a question answered inside one) */
  readonly path: readonly Element[]
  /** when it went down, and when it was lifted (null while it is down, or where its lift never reached the page: a press
   *  whose target left the page under it), by the browser's stamp */
  readonly down: number
  up: number | null
  /** the newest of its own events — its down, its lift, its click: it says for itself whether it is still being heard */
  ev: Event
  /** when the page heard that event, and how many keys had gone down by then (ui/sheetfocus.ts keysDown) */
  heard: number
  keys: number
  /** its click is still to come */
  waits: boolean
}

const KEEP = 8
/* a click lands where its press was lifted: a finger's within the few px a tap may move, a mouse's exactly */
const CLICK_PX = 32
/* how long after the page last heard of a press its click may still be on its way (above) */
const CLICK_SLACK = 700
let ring: Press[] = []
let count = 0
let last: Press | null = null
/* the event during which `forgetLastPress` was asked: its press did not do what follows in that same turn */
let muted: Event | null = null

const hear = (p: Press, e: Event): void => { p.ev = e; p.heard = performance.now(); p.keys = keysDown(); last = p }
/* the newest press of that pointer still down */
const held = (id: number): Press | null => {
  for (let i = ring.length - 1; i >= 0; i--) if (ring[i]!.id === id && ring[i]!.up === null) return ring[i]!
  return null
}

function down(e: PointerEvent): void {
  const made = madeAt(e)
  for (const q of ring) if (q.waits && (made > q.heard + CLICK_SLACK || (q.kind === 'mouse' && q.up !== null))) q.waits = false
  const p: Press = {
    n: ++count, id: e.pointerId, kind: e.pointerType || 'mouse', x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
    path: e.composedPath().filter(n => n instanceof Element), down: made, up: null, ev: e, heard: 0, keys: 0, waits: e.button === 0,
  }
  hear(p, e)
  ring.push(p)
  if (ring.length > KEEP) ring.shift()
}
function up(e: PointerEvent): void {
  const p = held(e.pointerId)
  if (!p) return
  p.up = madeAt(e); p.lx = e.clientX; p.ly = e.clientY
  hear(p, e)
}
/* a touch the browser took over for a scroll or a pinch was no press on anything: forgotten whole — but only THAT touch */
function cancel(e: PointerEvent): void {
  const p = held(e.pointerId)
  if (!p) return
  ring = ring.filter(q => q !== p)
  if (last === p) last = null
}
function owner(e: MouseEvent): Press | null {
  const { pointerId: id, pointerType: kind } = e as PointerEvent
  const named = typeof id === 'number' && !!kind
  /* a finger's or a pen's own name says whose it is, however long ago the page heard of the press */
  if (named && kind !== 'mouse') {
    const own = ring.filter(q => q.id === id && q.kind === kind)
    return own.find(q => q.waits) ?? own.at(-1) ?? null
  }
  let first: Press | null = null
  for (const q of ring) {
    if (!q.waits || Math.hypot(e.clientX - q.lx, e.clientY - q.ly) > CLICK_PX) continue
    if (named && q.id === id && q.kind === kind) return q
    first ??= q
  }
  return first
}
function click(e: MouseEvent): void {
  /* (a key's click, `detail` 0, is no press's) */
  if (e.detail <= 0) return
  const p = owner(e)
  if (!p) return
  /* (the order is each kind of pointer's own: a mouse's click is heard at once, a finger's may wait behind it) */
  for (const q of ring) if (q.n <= p.n && q.kind === p.kind) q.waits = false
  hear(p, e)
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointerup', up, true)
  window.addEventListener('pointercancel', cancel, true)
  window.addEventListener('click', click, true)
}

/** the press this event is of: its down, its lift, or the click it made — null for a key's click, and for a click no press
 *  here made */
export function pressOf(e: Event): Press | null {
  for (let i = ring.length - 1; i >= 0; i--) if (ring[i]!.ev === e) return ring[i]!
  return null
}
/** is one of its events being heard at this moment? */
export const beingHeard = (p: Press): boolean => p.ev.eventPhase !== 0
/** the press being heard now; with none, the one the page heard of last (null once that one was cancelled) */
export function pressNow(): Press | null {
  for (let i = ring.length - 1; i >= 0; i--) if (beingHeard(ring[i]!) && ring[i]!.ev !== muted) return ring[i]!
  return last
}
/** how many presses have gone down so far: a press numbered at or under it was made before this was asked */
export const pressCount = (): number => count
/** a finger's or a pen's */
export const isFinger = (p: Press): boolean => p.kind === 'touch' || p.kind === 'pen'
/** for the tests alone: module state outlives a page, and one test follows another inside the same moment */
export function resetPresses(): void { ring = []; last = null; muted = null }
/** WHAT GOES NOW GOES BY NO PRESS (a scroll, a resize, a pinch's start took it): neither the press heard of last nor one
 *  being heard at this moment (a pinch's second finger) closed it. The presses themselves stay, for their clicks. */
export function forgetLastPress(): void {
  last = null
  muted = null
  for (const q of ring) if (beingHeard(q)) muted = q.ev
}
/** the presses that went down after `p` and still wait for their click, the oldest first: with `p` the press being heard,
 *  the ones he made before the page got to it — a second tap already down, or down and lifted */
export const pressesSince = (p: Press): Press[] => ring.filter(q => q.n > p.n && q.waits)
/** WHEN A CLICK WAS MADE, asked for a moment that began when `before` presses had gone down (`pressCount()` then): 0 — before
 *  the moment began — for the click of a press already down by then, whenever its lift and its click are heard; for any later
 *  press its LIFT on the browser's stamp, or its down where its lift never reached the page; a click no press here made
 *  says its own time. Never the click's own stamp where it has a press: Safari's engine writes that when the click is heard. */
export function clickMadeAt(e: MouseEvent, before: number): number {
  const p = pressOf(e)
  return p ? (p.n <= before ? 0 : p.up ?? p.down) : madeAt(e)
}
