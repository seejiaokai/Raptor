/* A PRESSED CHANGE LANDS IN SIGHT ([DRAFT-COUNT-HANDOVER], 25 Dec 26 — his D99, D107: a press on a change takes the view
   to it and marks it there). The one place that says where the box comes to rest, on Edit Schedule, View-only Sched and
   the Scheduler Board.

   WHAT IT REPAIRS. The changes window stays open over the schedule (D167), and the jump only asked whether the box was
   inside the WEEK: a remark on the second day, wholly behind the window, counted as on screen, so the page scrolled down
   and never across, and the box with its ring came to rest where nobody could see it.

   THE RULE. What comes in sight is the box WHOLE, its ring included — and where none of the six steps shows it whole,
   its START by the same six: the first 240 pixels of it, the ring's leading corner and the words' beginning.
     1. it is in sight with nothing over it: nothing moves (his D672's sense, and the 6 Aug 26 "hold the lateral view");
     2. the week stands still sideways and the page brings it to the middle, or beside what covers the middle;
     3. the week pans by WHOLE DAYS, the fewest that do it — every day rests where a day arrow lands one (D2295); a day off
        the side goes to the front, as it always has;
     4. a narrow strip above or below the window will do, where no pan does;
     5. the week pans by part of a day (never where it snaps — a phone and a narrow window);
     6. no air to be had: a place that only just holds it and its ring, then one that holds the box alone, an edge of its
        ring lost.
   Not even its start can be clear: it rests where it would with no window at all — the middle, its day resting — unless
   another place shows a good deal more of the whole box: more of it to read, or no less to read and more in sight.
   Steps 2 and 3 want ROOM round the box, so it is read with its section about it; step 4 takes any strip that holds it.
   The window itself never moves and never changes size: it is where he put it.

   WHY ITS START (26 Dec 26 — the walk of the first build, a fresh designer's redesign). A line as wide as the board runs
   under the window whatever is done, so "whole and clear" had no answer for it, and what stood in for one counted the
   box's bare pixels in sight: a wave's In-time line went flush under the bar, its ring's top cut and its wave's title out
   of sight, to show 488 more pixels of 37,711 (1.3%). What a reader needs of a box he cannot have whole is where it
   begins. And nothing is moved for a few pixels: the last step asks for a fifth of the box, its ring counted — of the WHOLE
   box, for with its start under the window its far end is what he reads (the second walk: a day note went under the top bar
   for a sliver of its start, 23% of it in sight where main leaves 58%).

   THE LANDING LOOKS (26 Dec 26, the last redesign: a walk, then a read, had each found presses out of sight). Those
   faults were one fault. The move was worked out ONCE, from this file's own idea of the page — which box scrolls, what
   bounds the sight, what lies over it, that nothing is moving — and nothing looked at where the box came to rest; each
   thing that idea had wrong put a change out of sight, and each cure added a line to it. So the rule is asked again once
   the page stands still, of the page as it then is, and the box goes on if that shows more of it. There the page itself is
   asked too, point by point, what is drawn over the box, so a panel or a bar no list here names is found all the same. It
   ends when nothing better is to be had, or the moment he takes the page himself.
   Looking harder before the move cannot stand in for it: while a glide runs a browser's script reads a place the screen
   has already left, and "stay here" leaves it up to 209 pixels further on (measured in Chromium, 26 Dec 26). */
import * as view from '../state/view'
import { bringIntoView } from './highlights'
import { scrollToShow } from './onscreen'
import { hsSet, hsSync, panForget, panHold, weekScrollMax } from './pan'
import { scaleOf } from './pinchzoom'

export interface Box { left: number; top: number; right: number; bottom: number }
export interface Room {
  /** what of the screen shows the schedule: between the bars at its top and its foot */
  view: Box
  /** what lies over it: the changes window, the CREW tab, a passing note */
  covers: Box[]
  /** how far the page can still scroll up and down */
  up: number; down: number
  /** the pans that rest a whole day at the front, as distances from here (right is positive); the box's own day's first */
  stops: number[]
  /** how far it may pan by part of a day — null where it may not */
  free: [number, number] | null
}

/** the ring round the box (03-week.css .chgflash) */
const RING = 3
/** the air left between the box and what it was moved clear of, its ring included */
const GAP = 8
/** "room round the box": this much of the schedule's height, free above and below it together */
const ROOMY = 1 / 3
/** the start of a box that cannot be shown whole: this much of its width, from where its words begin */
const START = 240
/** how much more of a place that cannot be cleared must show, as a share of it, before it is moved for that */
const WORTH = 1 / 5
/** a line is read, not only seen, where this much of its height shows */
const READ = 3 / 4
/** a page rests on the screen's pixels, not on the arithmetic's: this much is forgiven at an edge */
const SLACK = 0.5

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const across = (a: Box, b: Box) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
const down = (a: Box, b: Box) => Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
/* written out side by side: on a real page a box is the browser's own measure, and a spread copies nothing of one */
const moved = (b: Box, dx: number, dy: number): Box => ({ left: b.left - dx, right: b.right - dx, top: b.top - dy, bottom: b.bottom - dy })
const ringed = (b: Box): Box => ({ left: b.left - RING, right: b.right + RING, top: b.top - RING, bottom: b.bottom + RING })
const startOf = (b: Box): Box => ({ left: b.left, top: b.top, bottom: b.bottom, right: Math.min(b.right, b.left + START) })

/* the question for one box: at this place, is it in sight with nothing over it — its ring too, unless `bare`? The ring's two
   sides are asked for only where some pan has room for them: on a phone a box may run from edge to edge of its day */
function clearOf(box: Box, r: Room): (b: Box, bare?: boolean) => boolean {
  const v = r.view, f = r.free, q = ringed(box)
  const within = (b: Box, by: number) => b.left >= v.left - by && b.right <= v.right + by
  const pans = [0, ...r.stops, ...(f ? [q.left - v.left, q.right - v.right].map(d => clamp(d, f[0], f[1])) : [])]
  const sides = pans.some(dx => within(moved(q, dx, 0), SLACK))
  return (b, bare = false) => {
    const p = bare ? b : ringed(b)
    return (sides && !bare ? within(p, SLACK) : within(b, 1)) && p.top >= v.top - SLACK && p.bottom <= v.bottom + SLACK
      && !r.covers.some(c => across(p, c) > SLACK && down(p, c) > SLACK)
  }
}

/* how much of a place shows, in square pixels: what of it is on the screen's schedule, less what lies over that */
function bareOf(q: Box, r: Room): number {
  const v = r.view
  return r.covers.reduce((n, c) => {
    const o = { left: Math.max(c.left, v.left), right: Math.min(c.right, v.right), top: Math.max(c.top, v.top), bottom: Math.min(c.bottom, v.bottom) }
    return n - across(q, o) * down(q, o)
  }, across(q, v) * down(q, v))
}

/** What of `box` is in sight with nothing over it, where it stands: 4 the whole and its ring · 3 the whole · 2 its start and
 *  the ring's · 1 its start · else, not even that, half the share of it that shows. */
export function inSight(box: Box, r: Room): number {
  const whole = clearOf(box, r), start = startOf(box), begins = clearOf(start, r), q = ringed(box)
  return whole(box) ? 4 : whole(box, true) ? 3 : begins(start) ? 2 : begins(start, true) ? 1
    : Math.max(0, bareOf(q, r)) / ((q.right - q.left) * (q.bottom - q.top)) / 2
}

/** The pure rule above: how far the week pans (`dx`) and the page scrolls (`dy`) for `box` — right and down positive. */
export function placeClear(box: Box, r: Room): { dx: number; dy: number } {
  const start = startOf(box)
  return settle(box, r, true) ?? (start.right < box.right ? settle(start, r, true) : null) ?? settle(box, r, false)!
}

/* for one box: steps 1 to 6 (`clearOnly` — null where none of them shows it clear), or the last step */
function settle(box: Box, r: Room, clearOnly: boolean): { dx: number; dy: number } | null {
  const v = r.view, h = box.bottom - box.top, clear = clearOf(box, r)
  const at = (dx: number, dy: number) => moved(box, dx, dy)
  /* the heights worth trying at a pan: the middle of the schedule, then just above and just below each thing in its way */
  const mid = box.top - (v.top + v.bottom - h) / 2
  const inWay = (dx: number) => r.covers.filter(c => across(ringed(at(dx, 0)), c))
  const heights = (dx: number) => [mid, ...inWay(dx).flatMap(c => [box.bottom + GAP - c.top, box.top - GAP - c.bottom])]
    .map(d => clamp(d, -r.up, r.down))
  /* …and with no air at all: an edge — the ring's own, or the bare box's — against the schedule's top and foot and against
     each thing in its way */
  const edge = (dx: number, q = ringed(box)) => [q.bottom - v.bottom, q.top - v.top, ...inWay(dx).flatMap(c => [q.bottom - c.top, q.top - c.bottom])]
    .map(d => clamp(d, -r.up, r.down))
  const near = (from: number) => (a: number, b: number) => Math.abs(a - from) - Math.abs(b - from)
  const front = r.stops[0]
  const days = box.left >= v.left - 1 && box.right <= v.right + 1 ? [0, ...[...r.stops].sort(near(0))]
    : front === undefined ? [] : [front, ...r.stops.slice(1).sort(near(front))]
  /* the pans by part of a day: `q` beside each side of the schedule and each thing over it, `air` between them */
  const beside = (q: Box, air: number) => r.free
    ? [q.left - air - v.left, q.right + air - v.right, ...r.covers.flatMap(c => [q.right + air - c.left, q.left - air - c.right])]
      .map(d => clamp(d, r.free![0], r.free![1])).sort(near(0))
    : []
  const part = beside(box, GAP)

  if (clearOnly) {
    if (clear(box)) return { dx: 0, dy: 0 }
    const height = (dx: number, roomy: boolean, tries = heights(dx), bare = false): number | null => {
      const ok = tries.filter(dy => {
        const b = at(dx, dy)
        if (!clear(b, bare)) return false
        const top = Math.max(v.top, ...inWay(dx).filter(c => c.bottom <= b.top).map(c => c.bottom))
        const foot = Math.min(v.bottom, ...inWay(dx).filter(c => c.top >= b.bottom).map(c => c.top))
        return !roomy || foot - top >= (v.bottom - v.top) * ROOMY
      })
      return ok.length ? ok.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a) : null
    }
    for (const roomy of [true, false]) for (const dx of roomy ? days : [...days, ...part]) {
      const dy = height(dx, roomy)
      if (dy !== null) return { dx, dy }
    }
    /* step 6, no air to be had, across or down: a place that only just holds it and its ring; then the box alone, an edge of
       its ring under what it stands against — the box is still read whole */
    for (const bare of [false, true]) for (const dx of [...days, ...part, ...beside(bare ? box : ringed(box), 0)]) {
      const dy = height(dx, false, [...heights(dx), ...edge(dx), ...(bare ? edge(dx, box) : [])], bare)
      if (dy !== null) return { dx, dy }
    }
    return null
  }

  /* nowhere is clear. What is in sight of it: as much of its width as can be READ, most of its height showing; and where that
     is no less, the bare area of it, its ring counted. A line cut along its middle is seen, not read */
  const w = box.right - box.left, much = WORTH * w, worth = WORTH * (w + 2 * RING) * (h + 2 * RING)
  const seen = (dx: number, dy: number) => {
    const b = at(dx, dy), row = { ...b, left: Math.max(b.left, v.left), right: Math.min(b.right, v.right) }
    return {
      read: down(b, v) < h * READ ? 0 : r.covers.reduce((n, c) => n - (down(b, c) > h * (1 - READ) ? across(row, c) : 0), across(b, v)),
      area: bareOf(ringed(b), r),
    }
  }
  let best = { dx: days[0] ?? 0, dy: clamp(mid, -r.up, r.down) }, most = seen(best.dx, best.dy)
  for (const dx of [...days, ...part]) for (const dy of [...heights(dx), ...edge(dx)]) {
    const n = seen(dx, dy)
    if (n.read > most.read + much || (n.read >= most.read && n.area > most.area + worth)) { most = n; best = { dx, dy } }
  }
  return best
}

const shown = (e: Element | null): e is Element => !!e && e.getBoundingClientRect().height > 0
const scrolls = (e: Element, axis: 'x' | 'y') => {
  const s = getComputedStyle(e)
  return axis === 'x' ? e.scrollWidth > e.clientWidth + 1 && /^(auto|scroll|overlay)$/.test(s.overflowX)
    : e.scrollHeight > e.clientHeight + 1 && /^(auto|scroll|overlay)$/.test(s.overflowY)
}

/* WHAT OF THE SCREEN CAN SHOW THE CHANGE, one way: the screen, cut by the box that scrolls it that way (`from`) and by
   whatever holds that box. Nothing INSIDE that box bounds it, for it moves with the change: in a phone's Desktop layout the
   board's list slides sideways with the whole board, and measured by where the list stood, its right edge at 82 of 402, a
   change was sent to a place off the screen's left (the read of 26 Dec 26) */
function reach(from: Element | null, axis: 'x' | 'y'): [number, number] {
  let lo = 0, hi = axis === 'x' ? document.documentElement.clientWidth : window.innerHeight
  for (let p = from; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p), q = p.getBoundingClientRect()
    if ((axis === 'x' ? s.overflowX : s.overflowY) !== 'visible') {
      lo = Math.max(lo, axis === 'x' ? q.left : q.top)
      hi = Math.min(hi, axis === 'x' ? q.right : q.bottom)
    }
    if (s.position === 'fixed') break
  }
  return [lo, hi]
}

/* the thing `e` is part of that is held to the screen, fixed or stuck, where the schedule moves */
function heldBy(e: Element | null, el: HTMLElement): Element | null {
  let held: Element | null = null
  for (let p = e; p && !p.contains(el); p = p.parentElement) if (/^(fixed|sticky)$/.test(getComputedStyle(p).position)) held = p
  return held
}
/* what is known to lie over the schedule on the page that is up: the changes window (on a phone its bar) and the ALL AVAIL
   window, the CREW tab — a phone's AIRCREW tab, with the drawer it is the edge of — the week's own side arrows, and a passing
   note while it shows (ui/toast.ts only fades one whose time is over). What this list lacks, the page tells (`drawnOver`) */
function coversOver(surface: Element, el: HTMLElement, onWeek: boolean): Element[] {
  const note = document.getElementById('toastEl')
  const tabs = [...surface.querySelectorAll('.ros-rail, .ros-tab')].flatMap(e => [e, heldBy(e, el) ?? e])
  return [...document.querySelectorAll('.chgwin, .availwin' + (onWeek ? ', .week-nav' : '')), ...tabs, ...(note && note.style.opacity !== '0' ? [note] : [])]
}
/* where one of them stands — a note where it is going to: it slides its last pixels into place (ui/toast.ts) */
function placeOf(e: Element): Box {
  const q = e.getBoundingClientRect(), slid = e.id === 'toastEl' ? q.top - (e as HTMLElement).offsetTop : 0
  return moved(q, 0, slid)
}

/** the page as it stands for one change: its box, the room it has, what lies over that, and what scrolls it each way */
interface Look { box: Box; room: Room; over: Element[]; list: HTMLElement | null; strip: HTMLElement | null; tall: number; wide: number }

function lookAt(el: HTMLElement, week: HTMLElement | null, found: Element[]): Look {
  const board = week ? null : document.getElementById('schedBoard')
  /* on the board, the outermost box that scrolls it each way, the board itself among them: a phone's issues list scrolls
     inside the board's own, and in a phone's Desktop layout it is the board that scrolls sideways. Found by what scrolls,
     never by name: the first build named two boxes, neither the one that did, and a remark stayed off the side */
  const outer = (axis: 'x' | 'y') => {
    let out: HTMLElement | null = null
    for (let p = el.parentElement; board && p && board.contains(p); p = p.parentElement) if (scrolls(p, axis)) out = p
    return out
  }
  const list = outer('y'), strip = week || outer('x')

  /* a box that scrolls inside the day (a wave wider than a phone) shows it first */
  for (let p = el.parentElement; p && p !== week && p !== list && p !== strip && p !== board; p = p.parentElement) {
    const x = scrolls(p, 'x'), y = scrolls(p, 'y')
    if (!x && !y) continue
    const b = el.getBoundingClientRect(), q = p.getBoundingClientRect()
    p.scrollBy({
      left: x ? scrollToShow({ top: b.left, bottom: b.right }, q.left, q.right) : 0,
      top: y ? scrollToShow(b, q.top, q.bottom) : 0, behavior: 'instant',
    })
  }

  const doc = document.documentElement
  const bar = (board ? board.querySelector('.sb-top') : document.querySelector('.topbar'))?.getBoundingClientRect()
  const foot = week && document.querySelector('.hscroll.on')
  const [left, right] = reach(strip || list, 'x'), [top, bottom] = reach(week ? null : list || strip, 'y')
  const over = [...coversOver(board || week!.closest('.page') || doc, el, !!week), ...found].filter(shown)
  const room: Room = {
    view: { left, right, top: Math.max(top, bar ? bar.bottom : 0), bottom: Math.min(bottom, shown(foot) ? foot.getBoundingClientRect().top : Infinity) },
    covers: over.map(placeOf), up: 0, down: 0, stops: [], free: null,
  }
  /* inside the board's desktop layout pinched on a phone a list scrolls in its own units (ui/pinchzoom.ts scaleOf) */
  const tall = !week && list ? scaleOf(list) : 1, wide = strip ? scaleOf(strip) : 1
  if (week) { room.up = window.scrollY; room.down = Math.max(0, doc.scrollHeight - window.innerHeight - window.scrollY) }
  else if (list) { room.up = list.scrollTop * tall; room.down = Math.max(0, list.scrollHeight - list.clientHeight - list.scrollTop) * tall }
  if (strip) {
    const far = week ? weekScrollMax(week) : strip.scrollWidth - strip.clientWidth
    const lo = -strip.scrollLeft * wide, hi = Math.max(0, far - strip.scrollLeft) * wide
    if (getComputedStyle(strip).scrollSnapType === 'none') room.free = [lo, hi]
    if (week) {
      const day = el.closest('.day'), start = week.getBoundingClientRect().left + view.weekFrontInset(week)
      const days = [...week.querySelectorAll('.day:not(.peek)')]
      const rest = (d: Element) => clamp(d.getBoundingClientRect().left - start, lo, hi)
      room.stops = [...(day ? [day] : []), ...days.filter(d => d !== day)].map(rest)
    }
  }
  return { box: moved(el.getBoundingClientRect(), 0, 0), room, over, list, strip, tall, wide }
}

/* WHAT THE PAGE ITSELF DRAWS OVER THE CHANGE where it stands, that nothing above has named — a window of another job left
   open, a bar risen at the foot, a panel not built yet. The page is asked at points 12 apart over the box and its ring (over
   its start, where the whole is not clear), and what answers is a cover if it is held to the screen. The History bubble is
   pinned to the change itself and goes where it goes */
function drawnOver(el: HTMLElement, { box, room, over }: Look): Element | null {
  if (typeof document.elementFromPoint !== 'function') return null
  const v = room.view, q = ringed(inSight(box, room) > 2 ? box : startOf(box)), inset = 1 + SLACK, known = new Set(over)
  const x0 = Math.max(q.left, v.left) + inset, y0 = Math.max(q.top, v.top) + inset
  const w = Math.min(q.right, v.right) - inset - x0, h = Math.min(q.bottom, v.bottom) - inset - y0
  if (!(w > 0 && h > 0)) return null
  const nx = Math.ceil(w / 12), ny = Math.ceil(h / 12)
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const held = heldBy(document.elementFromPoint(x0 + w * i / nx, y0 + h * j / ny), el)
    if (held && shown(held) && !known.has(held) && !held.classList.contains('histbub')) return held
  }
  return null
}

/** the looks one press may take, the first among them: a page that will not settle under it is let be */
const LOOKS = 4
/** the page stands still once the box has not moved for this many frames; one that never does is looked at all the same */
const STILL = 8, LONGEST = 150
const HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown']
/* the landing under way, one at a time: another press ends it, and so does his own hand on the page */
let leave = () => {}
function onceStill(el: HTMLElement, look: () => void): void {
  let last = '', same = 0, n = 0, frame = 0
  const end = () => { cancelAnimationFrame(frame); for (const h of HANDS) window.removeEventListener(h, end, true); leave = () => {} }
  const step = () => {
    const b = el.getBoundingClientRect(), at = b.left + ' ' + b.top
    same = at === last ? same + 1 : 0; last = at
    if (same < STILL && ++n < LONGEST) frame = requestAnimationFrame(step)
    else { end(); look() }
  }
  for (const h of HANDS) window.addEventListener(h, end, { capture: true, passive: true })
  leave = end
  frame = requestAnimationFrame(step)
}

/** Bring a pressed change's box to rest in sight. `week` is the strip its day stands in, or null on the Scheduler Board.
 *  `again` is told of each later move, so the brief mark can be made afresh: the first would be gone before the box is there. */
export function landChange(el: HTMLElement, week: HTMLElement | null, again?: () => void): void {
  leave()
  if (!shown(el) || (week && !(week.clientWidth > 0))) {
    /* nothing is laid out (jsdom; a hidden page), so nothing can be measured: the browser's own scroll, where there is one */
    if (week) bringIntoView(el.closest('.day') || el, el, week.id)
    else if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }
  /* a phone's crew list pulled out lies over two thirds of the schedule and nothing can come clear of it: it goes back to its
     tab, as the changes window goes to its bar, so the change can be seen (D167 (2)) */
  document.body.classList.remove('ros-open')
  /* the week is put in its place at once (below); where a day arrow's glide still runs it is ended first, on its day */
  let pan = week && hsSet(week, panHold(week.scrollLeft)) ? week.scrollLeft : null
  const found: Element[] = []
  let looks = 0
  const look = () => {
    if (!shown(el)) return   // redrawn or put away since: there is nothing left to bring
    if (week && pan !== null) hsSet(week, pan)
    let at = lookAt(el, week, found), to = placeClear(at.box, at.room)
    /* where it is to stay: is anything drawn over it that the list does not know? */
    for (let c; (looks || !(to.dx || to.dy)) && (c = drawnOver(el, at));) {
      found.push(c); at = lookAt(el, week, found); to = placeClear(at.box, at.room)
    }
    /* a later look moves it only to show more of it — a good deal more, where no place shows even its start */
    if (looks++) {
      if (inSight(moved(at.box, to.dx, to.dy), at.room) <= inSight(at.box, at.room) + WORTH / 2) return
      again?.()
    }

    /* the week is put there at once and only the page glides, as every jump on it does (highlights.ts bringIntoView); a
       reader who asked for less motion is simply there. Each is sent TO a place, never by a distance, and one with nowhere
       to go is told to stay: the last press's glide would carry the change on */
    const { dx, dy } = to, { list, strip, tall, wide } = at
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const how = (d: number): ScrollBehavior => calm || !d ? 'instant' : 'smooth'
    if (week) {
      if (dx) {
        panForget()   // the arrows count from where this lands (pan.ts panForget)
        hsSet(week, week.scrollLeft + dx); hsSync(); pan = week.scrollLeft
      }
      window.scrollTo({ top: window.scrollY + dy, behavior: how(dy) })
    } else if (list && list === strip) {
      list.scrollTo({ left: list.scrollLeft + dx / wide, top: list.scrollTop + dy / tall, behavior: how(dx || dy) })
    } else {
      list?.scrollTo({ top: list.scrollTop + dy / tall, behavior: how(dy) })
      strip?.scrollTo({ left: strip.scrollLeft + dx / wide, behavior: how(dx) })
    }
    if (looks < LOOKS) onceStill(el, look)
  }
  look()
}
