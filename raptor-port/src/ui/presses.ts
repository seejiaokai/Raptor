/* EVERY PRESS, AND THE CLICK IT MAKES — the app's one record (chat 648, 29 Dec 26; two designers, blind to each other: the Leave War's double tap still
   got through).

   THE CAUSE IT REMOVES. Whoever guards against a double tap asks two things: which press did this, and which press made this click? Answered by "the newest
   press", both are right only while a press's down, lift and click are heard together. A browser does not promise that: a finger's click is made once the
   page has answered its touch, so on a busy page the SECOND press's down, and its lift, are heard BEFORE the first one's click (measured in Chromium, the
   page busy 0.23 s and more at the first press: 23 of 23; GitHub's machines, 19 of 160). So every press is kept with a number of its own, from its down
   to its click or its cancel, and whoever asks is told that press, never the last one. THE LIMIT: the last 16 presses, and a click heard within 8 s of
   its press's down or lift. Past either a click is no press's, and what was refused of that press is refused no more.

   HOW A CLICK FINDS ITS PRESS (`owner`; the one place that says it). By the number the browser gives it, where that is a finger's or a pen's, WHATEVER
   KIND THE CLICK CALLS ITSELF: Chromium says touch, his iPhone says mouse, and on both each touch has a number of its own and its click carries it
   (measured on his iPhone, 29 Dec 26, 6 of 6). Then nothing of a click is guessed, and a press that makes no click is given none (the mouse press
   before a click has no number on any browser: that one is still found by its place). Only where a press here has the
   click's very number and kind, a real mouse's, is a finger of that number not meant. Playwright's WebKit calls a finger's click the mouse's, number 1,
   which no finger there has (18 of 18), and a made-up click names nothing: then, and where the number is one no press had, it is a press at the
   click's own place, made before it and still waiting for a click: a best guess, made in THREE STEPS THAT NEVER MIX. (Four mends in a night each chose among the presses first and followed their order among what was left:
   every choice could take out the press in the middle that the order hung on.)
   1. WHOSE IT CAN BE, the oldest first: the named ones where it names any; the one whose lift it is stamped with; the lifted, before one still down.
   2. WHICH OF THOSE ARE STILL OWED A CLICK, by time alone and over ALL of them: the last run, each asked against the NEXT one, lifts heard within
      0.6 s or down within half a second. One before the run is a long press that made none.
   3. WHICH OF THE RUN: those that fit best (went down on what is clicked, or inside or round it; within 2 px of where it lifted or landed; a press
      of its own), and of those the OLDEST, for clicks come in the order of their presses.
   WHAT CANNOT BE KNOWN, and the side it falls on. A press in the run that made no click (held, or slid a little: the browser's own choice), then a
   tap on its place: the tap's click is given to the older press and the tap waits on. A PRESS REFUSED, NEVER A QUESTION ANSWERED UNSEEN: given to
   the newer, an older one's own click would come next and find no press, and nothing would refuse it. The one place the other side is taken: a
   click not heard 0.6 s after its lift, the next press half a second or more on, is the next one's (the long press; presses.test.ts pins it).
   A CLICK SENT ON AS A COPY is its press's own (`samePress`: ui/textedit.ts leaves a schedule box first).
   A PRESS THAT WILL MAKE NO CLICK is never given a later one's: one the app ate as it landed (`ate`), one lifted far from
   where it went down, a mouse's once anything else is pressed (its click comes with its lift, or never), one a later click has passed over.

   A PRESS CAN BE REFUSED BY ITS NUMBER (`refuse`): its lift, its mouse press and its click then reach nothing, whatever is pressed meanwhile, within the
   limit above: a press already down when what it would answer had not yet been seen, or one the app ate as it landed (`ate`). Whoever heard a refused
   press go down hears it end, as a press taken away: a lift that never came left a puck in the air, and a window's drag held.

   COSTS: a few comparisons over at most KEEP records at a press's down, lift, cancel and click; on a move one comparison, and only while a mouse or a pen is down; nothing on a scroll
   (docs/performance.md Part 1). WHO ASKS: the Leave War grid's guard (leavewar/ui/gridguard.ts), the lines of Approvals (leavewar/ui/apprmotion.ts), the question cards (AskCard.tsx), the schedule's text boxes (textedit.ts), the app's one Escape
   list (sheetfocus.ts, which press closed a thing), the windows' own moment (opened.ts: a press begun before he could see a window presses nothing in it). */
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
  /** the page never heard it go down: the app ate it as it landed (`ate`), or kept its down from the page (`unheard`) */
  eaten?: boolean
  /** its click was heard and a guard gave it to nothing (`ignore`) */
  ignored?: boolean
  /** when its click had done its work (`after`) */
  done?: number
  /** its lift never reached the page, and it is down no more (`gone`): asked by `heldBefore` alone */
  over?: boolean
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
/* the press whose click is doing its work */
let doing: Press | null = null
let doingOff = 0
let whose = new WeakMap<Event, Press>()

const kindOf = (e: Event): string => (e as PointerEvent).pointerType || 'mouse'
/** a finger's or a pen's */
export const isFinger = (p: Pick<Press, 'kind'>): boolean => p.kind === 'touch' || p.kind === 'pen'
/* is it by the browser's own name that this click is the press's? Its number and its kind; or a finger's number alone, where no press has both */
const exactly = (e: MouseEvent, p: Press): boolean => (e as PointerEvent).pointerId === p.id && (e as PointerEvent).pointerType === p.kind
const names = (e: MouseEvent, p: Press): boolean => exactly(e, p) || (isFinger(p) && (e as PointerEvent).pointerId === p.id && !ring.some(q => exactly(e, q)))
const away = (p: Press, e: MouseEvent): number => Math.hypot(e.clientX - p.lx, e.clientY - p.ly)
const setNow = (p: Press | null): void => {
  now = p
  window.clearTimeout(nowOff)
  if (p) nowOff = window.setTimeout(() => { now = null }, 0)
}
/* A CLICK HAS DONE ITS WORK, and what it did is drawn: as it leaves the page, heard on the window on the way up; where something stopped it on its way, at the end
   of that turn, or as the next press or click is heard, if a busy page hears one before */
function after(): void {
  if (doing) doing.done = performance.now()
  doing = null
  window.clearTimeout(doingOff)
}
/* the press this lift or cancel ends: the newest of that pointer still down. Primary and all: a browser may give a retired number to a later finger, and
   one that lands while another is down is not a primary one */
const held = (e: PointerEvent): Press | undefined => ring.filter(p => p.up === null && p.id === e.pointerId && p.kind === kindOf(e) && p.primary === (e.isPrimary !== false)).at(-1)

/* A LIFT THE PAGE NEVER HEARD (let go over another window, or in a list the browser draws itself): the press would stand as held for ever. It is over once the mouse
   or the pen moves here with nothing down, once one of its kind goes down afresh (a mouse is one press, and a hand's first finger lands only when none is down), or
   once another window takes the keys. The move is heard only while a mouse or a pen is down */
const gone = (which: (p: Press) => boolean): void => { for (const p of ring) if (p.up === null && which(p)) p.over = true }
const moved = (e: PointerEvent): void => { if (e.buttons === 0 && e.pointerType !== 'touch') { gone(p => p.kind === kindOf(e)); still() } }
const still = (): void => { if (!ring.some(p => p.up === null && !p.over && p.kind !== 'touch')) window.removeEventListener('pointermove', moved, true) }

function down(e: PointerEvent): void {
  after()
  if (e.isPrimary !== false) gone(p => p.kind === kindOf(e))
  for (const q of ring) if (q.kind === 'mouse' && q.up !== null && q.click === 'waits') q.click = 'none'
  const p: Press = {
    n: ++count, id: e.pointerId, kind: kindOf(e), button: e.button, primary: e.isPrimary !== false, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
    path: e.composedPath().filter(n => n instanceof Element), down: madeAt(e), up: null, heard: performance.now(), click: e.button === 0 ? 'waits' : 'none',
  }
  ring = [...ring.slice(1 - KEEP), p]
  whose.set(e, p)
  if (p.kind !== 'touch') window.addEventListener('pointermove', moved, true)
  if (p.primary) setNow(p)
}
function up(e: PointerEvent): void {
  const p = held(e)
  if (!p) return
  const far = away(p, e) > CLICK_PX
  p.up = madeAt(e); p.heard = performance.now(); p.lx = e.clientX; p.ly = e.clientY
  if (far && isFinger(p)) noClick(p)
  whose.set(e, p)
  still()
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
  still()
  if (now === p) setNow(null)
}
function owner(e: MouseEvent): Press | null {
  const t = performance.now(), on = e.target
  const made = e.timeStamp > 0 && e.timeStamp <= t ? e.timeStamp : null
  const named = (p: Press) => names(e, p), byName = ring.some(p => isFinger(p) && named(p))
  /* 1. whose it can be, the oldest first. Each of these is a fact of the click; none is a choice between presses that may both be owed one */
  let of = ring.filter(p => p.click !== 'heard' && t - p.heard <= KEEP_MS && (made === null || made >= p.down)
    && (byName ? named(p) : p.click === 'waits' && away(p, e) <= CLICK_PX))
  const only = (is: (p: Press) => boolean) => { const yes = of.filter(is); if (yes.length) of = yes }
  only(p => p.click === 'waits')
  only(named)
  only(p => made !== null && made < t && p.up === made)
  only(p => p.up !== null)
  /* 2. which of them are still owed a click: the last run, over ALL of them and before any is chosen, so no choice below can break it. (A click
     whose lift never came has no run: all are still down) */
  if (of[0]?.up != null) {
    let i = of.length - 1
    while (i > 0 && (of[i]!.heard - of[i - 1]!.heard <= TOGETHER_MS || of[i]!.down - of[i - 1]!.down < DOUBLE_MS)) i--
    of = of.slice(i)
  }
  /* 3. which of the run: the best fit, and of those the oldest. (At where it lifted or where it landed: a finger slides a little, and which of the
     two a click is given is the browser's own) */
  only(p => p.path[0] === on)
  only(p => on instanceof Element && (p.path.includes(on) || on.contains(p.path[0] ?? null)))
  only(p => Math.min(away(p, e), Math.hypot(e.clientX - p.x, e.clientY - p.y)) <= 2)
  only(p => p.primary)
  return of[0] ?? null
}
function click(e: MouseEvent): void {
  after()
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
  if (p?.refused?.(e)) { p.ignored = true; setNow(null); e.stopPropagation(); e.preventDefault() } else if (p) { doing = p; doingOff = window.setTimeout(after, 0) }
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
  window.addEventListener('click', after)
  window.addEventListener('blur', () => { gone(() => true); still() })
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
/** the presses still on record that went down before `p`, the oldest first */
export const pressesBefore = (p: Press): Press[] => ring.filter(q => q.n < p.n)
/** the presses still on record that went down on `el` or inside it, the oldest first */
export const pressesOn = (el: Element): Press[] => ring.filter(q => q.path.includes(el))
/** the presses that went down after `p` and still wait for their click, the oldest first */
export const pressesSince = (p: Press): Press[] => ring.filter(q => q.n > p.n && q.click === 'waits')
/** HIS EARLIER TAPS THAT DID SOMETHING, the work of each done less than `ms` before `p` went down, or not yet: they went down before it, their click was heard
 *  and no guard refused it (`ignore`). For whoever asks whether `p` is the second tap of one that pressed something else (leavewar/ui/apprmotion.ts) */
export const pressesJustDone = (p: Press, ms: number): Press[] => ring.filter(q => q.n < p.n && !q.ignored && q.done !== undefined && p.down < q.done + ms)
/** a guard gives this click to nothing: its press did nothing. (Not where a window or a list stops the click that closed it: that did something) */
export const ignore = (e: Event): void => { const p = whose.get(e); if (p) p.ignored = true }
/** the presses still owed something, the oldest first: down yet, or lifted and waiting for their click. For whoever must ask them all as something
 *  comes that none of them could have been aimed at, with no press of its own to count from (ui/opened.ts) */
export const pressesOwed = (): Press[] => ring.filter(q => q.up === null || q.click === 'waits')
/** IS SOMETHING HELD DOWN THAT WAS DOWN BEFORE `by`, the press that does what is happening now (none: a key does it, or nobody)? Any mouse button, a finger or a pen
 *  (the right one acts as it is let go too: a menu press takes a person off). Never a press whose click was heard, one on a list of choices (the browser's own takes its lift), or one that is over */
export const heldBefore = (by: Press | null): boolean => ring.some(p => p.up === null && !p.over && p.click !== 'heard' && (!by || p.n < by.n) && p.path[0]?.tagName !== 'SELECT')
/** its down was kept from the page, so nobody is owed its end: refused, it is ended to no one. (Its click is still to come, and is asked as ever:
 *  nothing is said here of whether the browser will make one) */
export const unheard = (p: Press): void => { p.eaten = true }
/** its touch was refused, so the browser makes no click of it */
export const noClick = (p: Press): void => { if (p.click === 'waits') p.click = 'none' }
/** what is left of this press reaches nothing, but where `spare` says so of the event */
export function refuse(p: Press, spare?: (e: MouseEvent) => boolean): void {
  const before = p.refused
  p.refused = e => !!before?.(e) || !spare?.(e)
}
/** the app ate it as it landed, and its touch: nothing of it is anybody's. A PEN'S OLDER PRESSES GO WITH IT, refused and owed no click (his Questions 4 and 5,
 *  30 and 31 Dec 26): a pen that hovers keeps one number and, on a computer, clicks though its down was refused, and a greyed control sends no click, so a tap
 *  on one waits still. The eaten press's click was given to that tap, and where another pointer had gone down before the pen was lifted, nobody was left
 *  to eat it: it suspended a man, and refused a second one. (Owed none as well as refused: or the pen's NEXT press would be taken for the refused one.) Here, for all who eat a press: the Filter, a quick second press, a question card */
export function ate(p: Press): void {
  p.eaten = true
  if (p.kind === 'pen') for (const q of ring) if (q.n < p.n && q.kind === 'pen' && q.id === p.id) { noClick(q); refuse(q) }
  if (isFinger(p)) noClick(p)
  refuse(p)
}
/** WHEN A CLICK WAS MADE, asked for a moment that began when `before` presses had gone down (`pressCount()` then): 0, before the moment began, for a press
 *  already down by then; else its LIFT by the browser's stamp, or its down where the lift never reached the page or cannot be trusted: Safari's engine,
 *  which calls a finger's click a mouse's, stamps it, and in Playwright's WebKit the lift too, when they are heard. A click no press here made says its own time */
export function clickMadeAt(e: MouseEvent, before: number): number {
  const p = pressOf(e)
  if (!p) return madeAt(e)
  if (p.n <= before) return 0
  return p.up === null || (isFinger(p) && !exactly(e, p)) ? p.down : p.up
}
/** HOW LONG AGO HE BEGAN THE PRESS this event is of, for a guard that keeps a clock of its own: from its DOWN, so a press begun too soon is too soon
 *  however long it is held; Infinity for one already down when `before` presses had gone down (`pressCount()` then); a key's, or a click's no press here
 *  made, from its own stamp. An age, so that the page's clock and the time of day are never held against each other */
export function ageOf(e: Event, before: number): number {
  const p = pressOf(e)
  return p && p.n <= before ? Infinity : Math.max(0, performance.now() - (p ? p.down : madeAt(e)))
}
/** for the tests alone: module state outlives a page, and one test follows another inside the same moment */
export function resetPresses(): void { after(); ring = []; still(); whose = new WeakMap(); setNow(null) }
