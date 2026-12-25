/* A PRESSED CHANGE LANDS IN SIGHT ([DRAFT-COUNT-HANDOVER], 25 Dec 26 — his D99, D107: a press on a change takes the view
   to it and marks it there). The one place that says where the box comes to rest, on Edit Schedule, View-only Sched and
   the Scheduler Board.

   WHAT IT REPAIRS. The changes window stays open over the schedule (D167), and the jump only asked whether the box was
   inside the WEEK: a remark on the second day, wholly behind the window, counted as on screen, so the page scrolled down
   and never across, and the box with its ring came to rest where nobody could see it.

   THE RULE, in the order it is tried:
     1. the box, its ring included, is in sight with nothing over it: nothing moves (his D672's sense, and the 6 Aug 26
        "hold the lateral view");
     2. the week stands still sideways and the page brings the box to the middle, or beside what covers the middle;
     3. the week pans by WHOLE DAYS, the fewest that do it — every day rests where a day arrow lands one (D2295); a day off
        the side goes to the front, as it always has;
     4. a narrow strip above or below the window will do, where no pan does;
     5. the week pans by part of a day (never where it snaps — a phone and a narrow window);
     6. nowhere is clear: the most of the box that can be in sight, the days left resting unless part of a day shows a good
        deal more of it.
   Steps 2 and 3 want ROOM round the box, so it is read with its section about it; step 4 takes any strip that holds it.
   The window itself never moves and never changes size: it is where he put it. */
import * as view from '../state/view'
import { scrollerOf } from './boardland'
import { bringIntoView } from './highlights'
import { scrollToShow } from './onscreen'
import { hsSet, hsSync, panForget, weekScrollMax } from './pan'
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
/** how much more of a box that cannot be cleared must show before a day is left resting part way */
const WORTH = 1 / 5

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const across = (a: Box, b: Box) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
const down = (a: Box, b: Box) => Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))

/** The pure rule above: how far the week pans (`dx`) and the page scrolls (`dy`) for `box` — right and down positive. */
export function placeClear(box: Box, r: Room): { dx: number; dy: number } {
  const v = r.view, h = box.bottom - box.top
  const at = (dx: number, dy: number): Box => ({ left: box.left - dx, right: box.right - dx, top: box.top - dy, bottom: box.bottom - dy })
  const ringed = (b: Box): Box => ({ left: b.left - RING, right: b.right + RING, top: b.top - RING, bottom: b.bottom + RING })
  const inside = (b: Box) => b.left >= v.left - 1 && b.right <= v.right + 1
  const clear = (b: Box) => {
    const q = ringed(b)
    return inside(b) && q.top >= v.top && q.bottom <= v.bottom && !r.covers.some(c => across(q, c) && down(q, c))
  }
  if (clear(box)) return { dx: 0, dy: 0 }

  /* the heights worth trying at a pan: the middle of the schedule, then just above and just below each thing in its way */
  const mid = box.top - (v.top + v.bottom - h) / 2
  const inWay = (dx: number) => r.covers.filter(c => across(ringed(at(dx, 0)), c))
  const heights = (dx: number) => [mid, ...inWay(dx).flatMap(c => [box.bottom + GAP - c.top, box.top - GAP - c.bottom])]
    .map(d => clamp(d, -r.up, r.down))
  const height = (dx: number, roomy: boolean): number | null => {
    const ok = heights(dx).filter(dy => {
      const b = at(dx, dy)
      if (!clear(b)) return false
      const top = Math.max(v.top, ...inWay(dx).filter(c => c.bottom <= b.top).map(c => c.bottom))
      const foot = Math.min(v.bottom, ...inWay(dx).filter(c => c.top >= b.bottom).map(c => c.top))
      return !roomy || foot - top >= (v.bottom - v.top) * ROOMY
    })
    return ok.length ? ok.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a) : null
  }

  const near = (from: number) => (a: number, b: number) => Math.abs(a - from) - Math.abs(b - from)
  const front = r.stops[0]
  const days = inside(box) ? [0, ...[...r.stops].sort(near(0))] : front === undefined ? [] : [front, ...r.stops.slice(1).sort(near(front))]
  for (const roomy of [true, false]) for (const dx of days) {
    const dy = height(dx, roomy)
    if (dy !== null) return { dx, dy }
  }

  const part = r.free
    ? [box.left - GAP - v.left, box.right + GAP - v.right, ...r.covers.flatMap(c => [box.right + GAP - c.left, box.left - GAP - c.right])]
      .map(d => clamp(d, r.free![0], r.free![1])).sort(near(0))
    : []
  for (const dx of part) {
    const dy = height(dx, false)
    if (dy !== null) return { dx, dy }
  }

  let best = { dx: days[0] ?? 0, dy: clamp(mid, -r.up, r.down) }, most = -1
  const flush = (dx: number) => [box.bottom - v.bottom, box.top - v.top, ...inWay(dx).flatMap(c => [box.bottom - c.top, box.top - c.bottom])].map(d => clamp(d, -r.up, r.down))
  for (const [n, dx] of [...days, ...part].entries()) for (const dy of [...heights(dx), ...flush(dx)]) {
    const b = at(dx, dy)
    const seen = across(b, v) * down(b, v) - r.covers.reduce((n, c) => {
      const q = { left: Math.max(c.left, v.left), right: Math.min(c.right, v.right), top: Math.max(c.top, v.top), bottom: Math.min(c.bottom, v.bottom) }
      return n + across(b, q) * down(b, q)
    }, 0)
    if (seen > most + (n < days.length ? 1 : WORTH * across(box, box) * h)) { most = seen; best = { dx, dy } }
  }
  return best
}

const shown = (e: Element | null): e is Element => !!e && e.getBoundingClientRect().height > 0
const scrolls = (e: Element, axis: 'x' | 'y') => {
  const s = getComputedStyle(e)
  return axis === 'x' ? e.scrollWidth > e.clientWidth + 1 && /^(auto|scroll|overlay)$/.test(s.overflowX)
    : e.scrollHeight > e.clientHeight + 1 && /^(auto|scroll|overlay)$/.test(s.overflowY)
}

/* what lies over the schedule on the page that is up: the changes window (on a phone its bar) and the ALL AVAIL window, the
   CREW tab — a phone's AIRCREW tab — and a passing note while it shows (ui/toast.ts only fades one whose time is over) */
function coversOver(surface: Element): Box[] {
  const note = document.getElementById('toastEl')
  return [...document.querySelectorAll('.chgwin, .availwin'), ...surface.querySelectorAll('.ros-rail, .ros-tab'), ...(note && note.style.opacity !== '0' ? [note] : [])]
    .filter(shown).map(e => e.getBoundingClientRect())
}

/** Bring a pressed change's box to rest in sight. `week` is the strip its day stands in, or null on the Scheduler Board. */
export function landChange(el: HTMLElement, week: HTMLElement | null): void {
  const day = week && el.closest('.day')
  if (!shown(el) || (week && !(week.clientWidth > 0))) {
    /* nothing is laid out (jsdom; a hidden page), so nothing can be measured: the browser's own scroll, where there is one */
    if (week) bringIntoView(day || el, el, week.id)
    else if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }
  const board = week ? null : document.getElementById('schedBoard')
  /* on the board, the outermost box that scrolls it up and down: a phone's issues list scrolls inside the board's own */
  let list = board && scrollerOf(el)
  for (let p = list; p; p = scrollerOf(p)) list = p
  const strip = week || (board && [...board.querySelectorAll<HTMLElement>('.sb-main, .sb-board')].find(e => e.contains(el) && scrolls(e, 'x'))) || null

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

  const doc = document.documentElement, box = el.getBoundingClientRect()
  const bar = (board ? board.querySelector('.sb-top') : document.querySelector('.topbar'))?.getBoundingClientRect()
  const foot = week && document.querySelector('.hscroll.on')
  const seen = [strip, list].filter((e): e is HTMLElement => !!e).map(e => e.getBoundingClientRect())
  const room: Room = {
    view: {
      left: Math.max(0, ...seen.map(q => q.left)), right: Math.min(doc.clientWidth, ...seen.map(q => q.right)),
      top: Math.max(0, bar ? bar.bottom : 0, list ? list.getBoundingClientRect().top : 0),
      bottom: Math.min(window.innerHeight, shown(foot) ? foot.getBoundingClientRect().top : Infinity, list ? list.getBoundingClientRect().bottom : Infinity),
    },
    covers: coversOver(board || week!.closest('.page') || doc),
    up: 0, down: 0, stops: [], free: null,
  }
  /* inside the board's desktop layout pinched on a phone a list scrolls in its own units (ui/pinchzoom.ts scaleOf) */
  const tall = week ? 1 : list ? scaleOf(list) : 1, wide = strip ? scaleOf(strip) : 1
  if (week) { room.up = window.scrollY; room.down = Math.max(0, doc.scrollHeight - window.innerHeight - window.scrollY) }
  else if (list) { room.up = list.scrollTop * tall; room.down = Math.max(0, list.scrollHeight - list.clientHeight - list.scrollTop) * tall }
  if (strip) {
    const far = week ? weekScrollMax(week) : strip.scrollWidth - strip.clientWidth
    const lo = -strip.scrollLeft * wide, hi = Math.max(0, far - strip.scrollLeft) * wide
    if (getComputedStyle(strip).scrollSnapType === 'none') room.free = [lo, hi]
    if (week) {
      const start = week.getBoundingClientRect().left + view.weekFrontInset(week)
      const days = [...week.querySelectorAll('.day:not(.peek)')]
      const rest = (d: Element) => clamp(d.getBoundingClientRect().left - start, lo, hi)
      room.stops = [...(day ? [day] : []), ...days.filter(d => d !== day)].map(rest)
    }
  }

  const { dx, dy } = placeClear(box, room)
  /* the week is put there at once and only the page glides, as every jump on it does (highlights.ts bringIntoView); a
     reader who asked for less motion is simply there */
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const behavior = still ? 'instant' : 'smooth'
  if (week && dx) {
    panForget()   // the arrows count from where this lands (pan.ts panForget)
    hsSet(week, week.scrollLeft + dx); hsSync()
  } else if (strip && strip === list) { strip.scrollBy({ left: dx / wide, top: dy / tall, behavior }); return }
  else if (strip && dx) strip.scrollBy({ left: dx / wide, behavior })
  if (dy) (list || window).scrollBy({ top: dy / tall, behavior })
}
