// WHEN A LINE OF APPROVALS, OR "Approve all" ASKING FOR ITS SECOND TAP, MAY DECIDE (D4036, D4062, D4794, D4796, D4798, D4799, D4891; the rule whole: docs/ui-contracts.md).
//
// ONE QUESTION, AND NO LIST OF OCCASIONS: has it stood where it stands, asking what it asks, for the split second before the press BEGAN? Looked at as the page is
// drawn, at a resize and as each press and key lands, before it is judged; never on a scroll (docs/performance.md Part 1): one heard only leaves a note of whose it was.
// - WHAT IT ASKS is the mark its own drawing writes on it (`data-what`). Another mark, and it has not stood, wherever it lies.
// - WHERE IT STANDS is its place on the screen. New to the list, or laid elsewhere by the page, it has not stood; nor where a scroll carried it, unless he scrolled:
//   the wheel, a finger the browser took and its coast, the scroll keys, a scroll bar. A road missing from that list costs him one wait, never a leave.
// - WHERE ITS TWO BUTTONS STAND is their place inside the line, which neither a slide nor a scroll changes: one new, or found elsewhere there, waits by itself.
//   (A remembered place changes only as it is found moved, or by his own scroll: a creep under a pixel a step adds up. His PC draws at 125%.)
// - ANOTHER LIST (a period, a squadron, a chip, the page back from behind the grid, the calendar of "Pick dates…" gone): none of its lines has stood, where they lie or not.
// - ONE BY ONE, QUICKLY (D4891): a line that one line's own Approve or Refuse brought UP waits the shorter time, and the tap that decided is a first tap for no longer:
//   `QUICK` from when he BEGAN that tap, as he counts it, never less than the slide. BROUGHT UP IS STRAIGHT UP, AND NOTHING ELSE: the short time is his because what comes
//   under a finger that stays where it is asks the same of the next man, and that is so only while every button keeps its own column of the screen. A line found to one
//   side as well, by a pixel or more and whatever carried it (a PC's scroll bar gone, and a list scrolled sideways to its end goes over with it), waits the whole time,
//   as does a line come down, new to the list or asking something else; so does a button found elsewhere in its line, the button the keys come to in a line that did
//   not rise, and all that "Approve all" leaves.
// - A LINE STILL SLIDING IS NOT WHERE IT WILL STAND, and only its slide knows when it is over (`over`): 0.2 s from when the browser BEGAN it, which a busy page does long
//   after it was asked for. Asked of the slide as each press is judged, and of each line its own; and before a slide is cancelled, when it ended stays with its line
//   (`stopped`): a press made while it moved may be heard long after.
// - WHAT THE NOTE HAD COVERED has not stood in sight: a finger reaching for its Undo as it goes lands on a button that was there unseen.
//
// A PRESS IS AS OLD AS HIS FINGER. Each guarded thing keeps until when, and how many presses had gone down as it was set: a press counted by then, or begun before the
// time was over, is refused on that thing however late it is heard, and on nothing else (ui/presses.ts). An ignored tap makes no wait longer.
// A PRESS BELONGS TO THE DECISION IT BEGAN ON: it ends on that same button, asking what it asked then, or does nothing. Each asking of "Approve all" is another.
// A SECOND TAP WHERE THE FIRST PRESSED SOMETHING ELSE DECIDES NOTHING, with no list of what may have closed (D4795; after one line's own Approve or Refuse for `QUICK`
// from when that tap began, no longer: what came up there has its own wait): a tap, or a mouse's double click, at the spot
// of an earlier tap of his, anywhere in the app, that did something less than the same time ago and had not gone down on this line or button. A mouse's single
// click, a tap elsewhere, one begun after an Enter, Space or Escape that came once the first was lifted (never another key, nor one later), an ignored tap, a scroll
// or a touch that only stopped the page are his. A miss that put something away still holds its spot.
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'
import { madeAt } from '../../ui/madeat'
import { STANDS as layers } from '../../ui/layers'
import { ageOf, ignore, isFinger, onPressEvent, pressCount, pressNow, pressOf, pressesBefore, pressesJustDone, pressesOwed, type Press } from '../../ui/presses'
import { escCount, subscribeEscOrder } from '../../ui/sheetfocus'
import { eatSecondTap, smallButton, usePicture } from './gridguard'

const GUARD = 600, QUICK = 350, SLIDE = 200
/* a slide the browser has still not begun this long after it was asked for holds its line no longer: no line is left refusing for good */
const LATE = 2000
type Slide = { animation: Animation; asked: number }
/* WHEN A SLIDE IS OVER, on the page's own clock: 0.2 s after the browser began it, however late; one not begun holds its line no later than `LATE` from its own asking.
   (0: one that says nothing of itself, held for the 0.2 s from its asking alone: `look`) */
function over({ animation, asked }: Slide): number {
  const began = animation.startTime
  return typeof began === 'number' ? began + SLIDE : animation.pending ? asked + LATE : 0
}
/* until when what a decision brought up waits: he began the press that decided at `began`, and saw what it did at `seen` */
const rested = (began: number, seen: number) => Math.max(began + QUICK, seen + SLIDE)
const ROW = '.appr-line, .appr-aline'
/* what is asked where it stands: the lines, and "Approve all", refused only while it asks for its second tap (D4062) */
const STANDS = ROW + ', .appr-all'
const controls = '.appr-ok, .appr-no, .appr-all'
/* how long after the last sign of his own scrolling a scroll heard is still his: a wheel's glide, a finger's coast, each frame of which says so again */
const OWN_MS = 200
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', 'Tab'])
/* `quick`: it was one line's own Approve or Refuse, and decided it */
type Spot = { x: number; y: number; at: number; quick: boolean }
/* a key's press: the button it went down on, what that asked then, and when */
type Key = { button: Element; refused: boolean; what: string; at: number }
/* a finger's or a mouse's press, as it went down: was it refused, and which question of "Approve all" was it on, if any? */
type Landing = { refused: boolean; question: string; parted: Parted }
/* his last Enter, Space or Escape, which alone part two taps (D4890, reading 5): every press gone down by then, less those still down, for only a finger lifted has made its tap */
type Parted = { by: number; held: Set<Press> }
const PARTS = new Set(['Enter', ' ', 'Escape'])
/* `until` on the time of day, `end` on the page's own clock: over once either says so, for a device may put its clock back, and every line then waited as long */
type Guard = { until: number; end: number; before: number }
type Focus = { column: string; index: number }
/** where it stands on the screen (`left`, `top`), as remembered, and how far what holds it was scrolled when last looked at (`sx`, `sy`). `drawn`: a line still
 *  sliding is drawn short of where it stands, and slides on from there. `what`: its mark then */
type Place = { left: number; top: number; sx: number; sy: number; drawn: number; what: string }

/* what a press on this control would do now, by the mark its own drawing wrote: what its line would decide; of "Approve all", which asking of its question ('': it asks nothing) */
const marked = (b: Element) => b.closest<HTMLElement>(STANDS)?.dataset.what ?? ''

/* the presses that were one line's own Approve or Refuse, and decided it */
const decisions = new WeakSet<Press>()

/* 32 px round where that press went down, or anywhere on the small button it went down on */
const atSpot = (p: Press, q: Press): boolean => {
  const r = smallButton(q)
  return Math.hypot(p.x - q.x, p.y - q.y) <= 32 || (!!r && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom)
}
/* was this press at the spot of one that had just pressed something else? `parted`: the key that came before this press went down, for a tap after such a key is no second one */
const secondOf = (p: Press, on: Element, parted: Parted | undefined, gaps: ReturnType<typeof watchGaps>): boolean => pressesJustDone(p, GUARD).some(q => {
  if (parted && q.n <= parted.by && !parted.held.has(q)) return false
  if (gaps.misses.has(q)) return gaps.closed.has(q) && gaps.misses.get(q) !== on && atSpot(p, q)
  return !q.path.includes(on) && !(decisions.has(q) && p.down >= q.down + QUICK) && atSpot(p, q)
})

/* A click on known background, or one we stopped, cannot act there. But did it put anything away?
   Count departures from the app's Escape list, including an in-place close. A window staying up
   contributes nothing. Also catch a separate surface outside the app, one that never joined,
   and a real hide or close (never one that only fades by its style: such a thing must join the list). Drawing a line, a count, a status or writing hidden again is none of these. */
const bare = '.appr-list, .appr-scroll, .appr-flow, .appr-card, .appr-line'
const surface = [...layers.map(([selector]) => selector), 'dialog', '[popover]', '[aria-modal]', '[role="dialog"]', '[role="menu"]', '[role="listbox"]'].join(',')
function watchGaps() {
  /* A bare click on the very line where it began keeps that line's own exception.
     A refused click or one delivered off the line pressed no line at all. */
  const misses = new WeakMap<Press, Element | null>(), closed = new WeakSet<Press>()
  /* When the browser delivers the loss between events (focusout, a delayed close), give every
     possible owner the benefit of the doubt. A close is the press's in whose turn it came: a thing over the
     page that went only at a finger's late `mousedown`, as the next finger landed, would be the next one's.
     None does (Step 9 point 5 (e) of the plan). */
  let latest: Press | null = null, size = escCount()
  function gone() {
    const by = pressNow()
    if (by) closed.add(by)
    else if (latest) {
      closed.add(latest)
      for (const p of pressesBefore(latest)) closed.add(p)
    }
  }
  const leave = subscribeEscOrder(() => {
    const n = escCount()
    if (n < size) gone()
    size = n
  })
  function notice(rs: MutationRecord[]) {
    for (const r of rs) {
      for (const n of r.removedNodes) {
        if (n instanceof Element && (r.target === document.body || n.matches(surface) || n.querySelector(surface))) return gone()
      }
      if (r.attributeName === 'hidden' && r.oldValue === null) return gone()
      if (r.attributeName === 'open' && r.oldValue !== null && !(r.target as Element).hasAttribute('open')) return gone()
      if (r.attributeName === 'data-what' && r.oldValue !== null && (r.target as Element).matches('.appr-all')) return gone()
    }
  }
  const observer = new MutationObserver(notice)
  observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ['hidden', 'open', 'data-what'], attributeOldValue: true })
  const off = onPressEvent((p, e) => {
    /* Drain the preceding event under its own name, even if the next finger is down before
       this one's click. Between turns the observer reports delayed dismissals. */
    const pending = observer.takeRecords()
    if (pressNow() || e.type !== 'pointerdown') notice(pending)
    if (e.type === 'pointerdown') latest = p
  })
  return { misses, closed, stop: () => { leave(); off(); observer.disconnect() } }
}

const guardNow = (ms = GUARD, now = performance.now()): Guard => ({ until: Date.now() + ms, end: now + ms, before: pressCount() })
const left = (g: Guard | undefined) => (g ? Math.min(g.until - Date.now(), g.end - performance.now()) : 0)
/* (under a pixel is the browser's rounding of a scroll) */
const far = (x: number, y: number) => Math.abs(x) >= 1 || Math.abs(y) >= 1

function stop(e: Event) {
  e.preventDefault()
  e.stopImmediatePropagation()
}

/** `forget`: "Approve all" stops asking, at a press anywhere else (D4416) */
export function useListMotion(page: RefObject<HTMLElement | null>, shown: boolean, period: string, filter: { kind: string }, picking: boolean, forget: () => void) {
  const guards = useRef(new WeakMap<Element, Guard>())
  const places = useRef(new WeakMap<Element, Place>())
  const inside = useRef(new WeakMap<Element, { x: number; y: number }>())   // where each button stands in its line
  /* since the page last looked: has he scrolled (`own`), and when did the page, or anything not known to be him (`page`) */
  const whose = useRef<{ own: boolean; page: Guard | null }>({ own: false, page: null })
  const hand = useRef(0)   // until when a scroll heard is still his
  const slides = useRef(false)
  const pressedAt = useRef(0)   // when he began the press or key whose click is now being heard, on the page's own clock
  const quick = useRef<number | null>(null)   // the next drawing is of one line's own Approve or Refuse, begun then
  const focus = useRef<Focus | null>(null)
  const last = useRef<Spot | null>(null)
  const clickMade = useRef(0)   // when he made the click now being heard, on the clock of the day
  const under = useRef<DOMRect | null>(null)   // where the note stood when last looked at
  const animations = useRef(new Map<Element, Slide>())
  const stopped = useRef(new WeakMap<Element, number>())   // when each line's last slide ended, or was cut short, of those thrown away
  const previous = useRef({ period, shown, filter, picking })
  usePicture(shown)

  /* (of two waits the one with more left holds) */
  function protect(el: Element, g = guardNow()) { if (!(left(guards.current.get(el)) > left(g))) guards.current.set(el, g) }
  /* how far a line still sliding is from where it is laid */
  function sliding(row: HTMLElement): number {
    if (animations.current.get(row)?.animation.playState !== 'running') return 0
    const m = getComputedStyle(row).transform
    return m && m !== 'none' && typeof DOMMatrixReadOnly === 'function' ? new DOMMatrixReadOnly(m).m42 : 0
  }
  /** WHERE EACH STANDS NOW, held against where it stood when last looked at. `slide`: a decision or another change of the leave has just been drawn,
   *  so the lines it moved slide to their places. `began`: it is one line's own Approve or Refuse, begun then. Says which lines it
   *  brought up */
  function look(slide = false, began: number | null = null): Set<Element> {
    const risen = new Set<Element>()
    const el = page.current
    if (!shown || !el || el.hidden) return risen
    const box = el.querySelector('.appr-scroll'), wx = window.scrollX || 0, wy = window.scrollY || 0
    const { own, page: by } = whose.current, his = own && !by
    whose.current = { own: false, page: null }
    const note = el.querySelector('.appr-note'), had = note ? null : under.current
    under.current = note ? note.getBoundingClientRect() : null
    if (had) for (const b of el.querySelectorAll(':is(' + ROW + ') button')) {
      const r = b.getBoundingClientRect()
      if (r.top < had.bottom && r.bottom > had.top && r.left < had.right && r.right > had.left) protect(b)
    }
    const reduced = !slide || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    for (const it of el.querySelectorAll<HTMLElement>(STANDS)) {
      const r = it.getBoundingClientRect(), boxed = !!box && box.contains(it)
      const sx = wx + (boxed ? box.scrollLeft : 0), sy = wy + (boxed ? box.scrollTop : 0)
      const now: Place = { left: r.left, top: r.top - sliding(it), sx, sy, drawn: r.top, what: it.dataset.what ?? '' }, was = places.current.get(it)
      if (!was || was.what !== now.what) protect(it)
      else {
        /* elsewhere on the screen: laid elsewhere by the page; or laid where it was, and carried by a scroll, his own or not */
        const x = now.left - was.left, y = now.top - was.top, rx = sx - was.sx, ry = sy - was.sy, moved = far(x, y), laid = far(x + rx, y + ry)
        if (moved && (laid || !his)) {
          /* (brought up is straight up: one found to one side as well has another of its buttons under his finger, and waits the whole time) */
          if (began !== null && y <= -1 && !far(x, 0)) { risen.add(it); const seen = performance.now(); protect(it, guardNow(rested(began, seen) - seen, seen)) }
          else protect(it, laid ? guardNow() : by ?? guardNow())
        }
        else { now.left = was.left; now.top = was.top; if (his && !laid) { now.left -= rx; now.top -= ry } }
      }
      places.current.set(it, now)
      for (const b of it.querySelectorAll('.appr-ok, .appr-no')) {
        const p = b.getBoundingClientRect(), stood = inside.current.get(b), at = { x: p.left - r.left, y: p.top - r.top }
        if (stood && !far(at.x - stood.x, at.y - stood.y)) continue
        inside.current.set(b, at); protect(b)
      }
      const dy = was && slide && it.matches(ROW) ? was.drawn - now.top : 0
      /* (under a pixel it is slid nowhere: a line that did not move is his at once, D4799, one drawn a creep off its remembered place too) */
      if (far(0, dy) && !reduced && it.animate) {
        /* (never less than a slide from its asking, taken before the browser is asked: that may take a while) */
        const asked = performance.now(), wait = guardNow(SLIDE, asked)
        const animation = it.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: SLIDE, easing: 'ease-out' })
        animations.current.set(it, { animation, asked })
        protect(it, wait)
      }
    }
    return risen
  }
  const lookNow = useEffectEvent(() => look())
  const forgetNow = useEffectEvent(() => forget())
  /** a change of the leave is about to be drawn: where the lines stand now is where they slide from */
  function measure() { look(); slides.current = true }
  function remember(event: MouseEvent, decided = false) {
    last.current = event.detail > 0 ? { x: event.clientX, y: event.clientY, at: clickMade.current, quick: decided } : null
  }

  // Remember which column to return the keyboard to before its button leaves the document.
  function decided(button: HTMLElement, event: MouseEvent) {
    const press = pressOf(event)
    quick.current = button.matches('.appr-ok, .appr-no') ? pressedAt.current : null
    if (quick.current !== null && press) decisions.add(press)
    remember(event, quick.current !== null)
    if (!event.detail && document.activeElement === button) {
      const row = button.closest('.appr-line')
      focus.current = {
        index: row ? [...page.current!.querySelectorAll('.appr-line')].indexOf(row) : 0,
        column: button.matches('.appr-no') ? '.appr-no' : '.appr-ok',
      }
    }
  }

  // The guard runs before even the outside click that closes Pick dates: a
  // click refused here never reaches it, and closes nothing.
  // Remember the start separately: the finger may lift after the guard, or
  // over another note. A new press supersedes one cancelled by scrolling.
  useLayoutEffect(() => {
    const el = page.current
    if (!shown || !el) return
    const landed = new WeakMap<Press, Landing>()
    /* each key's own press: a second key lends the first nothing. An Enter's click comes with it or never; Space acts at its lift */
    let enter: Key | null = null, space: Key | null = null, parted: Parted = { by: 0, held: new Set() }
    const gaps = watchGaps()
    /* HIS OWN SCROLL: a finger the browser took, a mouse on a scroll bar, and for a moment after each (`hand`) */
    let finger = false, bar = false
    const more = () => { hand.current = performance.now() + OWN_MS }
    function scroll(e: Event) {
      if (e.target !== document && !(e.target instanceof Node && el!.contains(e.target))) return
      if (finger || bar || performance.now() <= hand.current) { more(); whose.current.own = true } else whose.current.page = guardNow()
    }
    /* (the app's own word to whoever heard a refused press go down, ui/presses.ts, is no scroll: that press was lifted) */
    function taken(e: PointerEvent) { if (e.pointerType !== 'mouse' && !pressesOwed().some(p => p.id === e.pointerId && p.up !== null)) finger = true }
    function lifted(e: Event) { if (finger && !(e as TouchEvent).touches?.length) { finger = false; more() } }
    function up(e: PointerEvent) {
      if (bar) { bar = false; more() }
      /* (a press on a greyed button makes no click) */
      if (e.target instanceof Element && e.target.closest('button:disabled')) forgetNow()
    }
    /* `keyAt`: a key's click, judged by when that key went down */
    function start(e: Event, keyAt?: number) {
      const button = e.target instanceof Element && e.target.closest('button')
      if (!button || !el?.contains(button)) return null
      const row = button.closest(ROW), press = pressOf(e)
      const at = keyAt ?? press?.down ?? madeAt(e)
      const age = keyAt === undefined ? ageOf(e, 0) : Math.max(0, performance.now() - keyAt)
      const day = Date.now() - age
      const guarded = (target: Element) => {
        const g = guards.current.get(target)
        return !!g && ((!!press && press.n <= g.before) || (at < g.end && day < g.until))
      }
      const slide = row && animations.current.get(row)
      /* (its own wait, its line's, and its line's slide, thrown away since or not: a press begun before that was over) */
      const refused = !button.matches('.appr-all:not(.armed)') && guarded(button) ||
        !!row && (guarded(row) || at < (stopped.current.get(row) ?? 0) || (!!slide && at < over(slide)))
      return { button, refused, what: marked(button), at, day }
    }
    function down(e: PointerEvent) {
      const on = e.target
      /* (a new press ends whatever scroll of his was left open: a browser may send no lift for a scroll bar let go, nor an end for a finger it took) */
      if (e.isPrimary !== false && finger) { finger = false; more() }
      bar = e.pointerType === 'mouse' && on instanceof Element && (on === document.documentElement || on.matches('.appr-scroll'))
      lookNow()
      const press = pressOf(e), at = start(e)
      if (press) landed.set(press, { refused: !!at?.refused, question: at?.button.matches('.appr-all') ? at.what : '', parted })
      if (press && at?.refused) stop(e)
    }
    function onKey(e: KeyboardEvent) {
      bar = false
      if (SCROLL_KEYS.has(e.key)) more()
      if (e.key === 'Escape' && !e.repeat) forgetNow()
      if (!e.repeat) { enter = null; if (PARTS.has(e.key)) parted = { by: pressCount(), held: new Set(pressesOwed().filter(p => p.up === null)) } }
      if (e.key !== 'Enter' && e.key !== ' ') return
      lookNow()
      const was = e.key === ' ' ? space : enter
      let key: Key | null = start(e)
      /* a held key's repeat is no press, and takes nothing from the first */
      if (key && e.repeat && key.button.matches(controls + ', .appr-undo')) {
        key = was?.button === key.button ? was : { ...key, refused: true }
        stop(e)
      } else if (key?.refused) {
        stop(e)
        /* (it makes no click, at which the question of "Approve all" would be taken back; a press too soon on that button itself takes nothing back) */
        if (!e.repeat && !key.button.matches('.appr-all')) forgetNow()
      }
      if (e.key === ' ') space = key
      else enter = key
    }
    /* "Approve all" ASKING FORGETS IT AT A PRESS ANYWHERE ELSE (D4416), an ignored one's too (a key's: `onKey`), once that press has been judged and never as it lands: its words
       going back may lay the chips anew, and the list moves. (A scroll, a touch the browser took, Tab and a held key's repeat are no press) */
    function click(e: MouseEvent) {
      judge(e)
      if (!(e.target instanceof Element && e.target.closest('.appr-all'))) forgetNow()
    }
    function judge(e: MouseEvent) {
      lookNow()
      const key = e.detail === 0 ? enter ?? space : null
      const p = start(e, key?.at), press = pressOf(e), landing = press && landed.get(press)
      if (key && key === enter) enter = null
      else if (key) space = null
      /* a press begun on the note's Undo ends on that same button or does nothing: the note may go, or be replaced, while it is held. So does one begun on a
         decision button and delivered to another; one begun on bare card, which a browser gives to the nearest button, is his. A key is given to no neighbour.
         (With "Pick dates…" up, a click on a line only closes it: ApprovalsPage.tsx) */
      const began = key ? key.button : press?.path.find(n => n.matches('button'))
      const other = !!p?.button.matches(controls) && !(previous.current.picking && p.button.closest(ROW)) && (!!key || !!began?.matches(controls))
      const elsewhere = !!began && began !== p?.button && (other || began.matches('.appr-undo'))
      /* (nor does one begun on a question of "Approve all" answer another, or ask afresh once that one is taken back) */
      const asked = key ? key.what : landing?.question
      const refused = !!(key ?? landing)?.refused || (!!p && !!(key ?? asked) && asked !== p.what) || elsewhere
      const on = e.target instanceof Element ? e.target.closest(ROW) ?? e.target.closest('.appr-all.armed') : null
      const second = !!press && (isFinger(press) || e.detail >= 2)
      const repeat = press && second && on && el!.contains(on) && secondOf(press, on, landing?.parted, gaps)
      const here = press && landing && press.path.includes(el!)
      const background = here && press.path[0]?.matches(bare)
      const reject = () => {
        /* A refusal takes back no close that has already happened. */
        if (here) gaps.misses.set(press, null)
        else ignore(e)
        stop(e)
      }
      if (repeat) return reject()
      if (!p) {
        if (here && e.target instanceof Element && el!.contains(e.target) && e.target.matches(bare)) {
          /* A decision button may have gone between down and click. A press that slid off a live
             button, or came back to one still standing, keeps the ordinary spot rule. */
          const vanished = began?.matches('.appr-ok, .appr-no') && !began.isConnected
          const stood = background && pressesJustDone(press, GUARD).some(q => !gaps.misses.has(q) && q.path[0]?.closest('button')?.isConnected && atSpot(press, q))
          if (refused || vanished || (background && !stood)) gaps.misses.set(press, !refused && on && press.path.includes(on) ? on : null)
        }
        return
      }
      clickMade.current = p.day
      pressedAt.current = p.at
      const prev = last.current
      const double = e.detail >= 2 && prev && clickMade.current - prev.at <= 1000 &&
        Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= 32
      // Keep the whole click sequence from confirming, even past the arming guard.
      if (double && p.button.matches('.appr-all')) {
        remember(e)
        return reject()
      }
      if (p.refused || refused ||
          (double && (p.button.closest(ROW) ? !prev.quick : p.button.matches('.appr-undo')))) reject()
    }
    const resized = () => lookNow()
    const heard: [string, (e: never) => void][] = [['pointerdown', down], ['click', click], ['scroll', scroll], ['wheel', more],
      ['pointercancel', taken], ['touchend', lifted], ['touchcancel', lifted], ['pointerup', up], ['resize', resized]]
    for (const [type, fn] of heard) window.addEventListener(type, fn as EventListener, { capture: true, passive: type === 'scroll' || type === 'wheel' || type.startsWith('touch') })
    window.addEventListener('keydown', onKey, true)
    return () => {
      gaps.stop()
      window.removeEventListener('keydown', onKey, true)
      for (const [type, fn] of heard) window.removeEventListener(type, fn as EventListener, true)
      whose.current = { own: false, page: null }
    }
  }, [shown, page])

  useLayoutEffect(() => {
    const prev = previous.current
    previous.current = { period, shown, filter, picking }
    const slide = slides.current
    slides.current = false
    const began = quick.current
    quick.current = null
    const target = focus.current
    focus.current = null
    const el = page.current
    const reset = prev.period !== period || !shown || !prev.shown
    const changed = reset || prev.filter !== filter || prev.picking !== picking
    if (reset) last.current = null
    /* ANOTHER LIST: none of its lines has stood (D4796, D4798); the calendar gone counts as one, for the page may come back by just as much as it took
       (D4794). The lit chip pressed again asks for the list it has: nothing changes */
    if (reset || JSON.stringify(prev.filter) !== JSON.stringify(filter) || (prev.picking && !picking)) places.current = new WeakMap()
    /* AND WHAT CAME UNDER THE FINGER THAT DID IT IS NOT HIS SECOND TAP'S, where it is no line: a chip, "Approve all" not yet asking, the other period's
       link. The calendar gone, the page may be shorter than he had scrolled it, and comes down the screen: "All" stood under a last day tapped twice and
       took his dates away. The app's one rule for that (gridguard.ts): a second tap at that place, within half a second of the drawing, presses only what
       stood there as the first landed; one elsewhere is his at once (D262). (Another period's list has its own: `useCameUnderFinger`, at the link) */
    if (changed && !reset) eatSecondTap()
    if (changed || slide) {
      hand.current = 0
      /* (read before it is cancelled, for then it says nothing more. One cut short ends now, one over ended then: a time and no new wait, so a press made after it counts. A slide that says nothing of itself, 0, takes nothing from an earlier one) */
      for (const [row, old] of animations.current) {
        const end = Math.min(over(old), performance.now())
        if (end > (stopped.current.get(row) ?? 0)) stopped.current.set(row, end)
        old.animation.cancel()
      }
      animations.current.clear()
    }
    if (!el || !shown) return
    const risen = look(slide && !changed, changed ? null : began)
    if (target && !reset) {
      const buttons = el.querySelectorAll<HTMLElement>(target.column)
      const next = buttons[Math.min(target.index, buttons.length - 1)] ?? el.querySelector<HTMLElement>('[data-testid="appr-all"]')
      if (next) {
        /* (the keys have just come to it: where it stands or not, it is no older than that; its own line slid up under them, it waits as that line does: D4891) */
        const row = next.closest(ROW)
        protect(next, row && risen.has(row) ? guards.current.get(row) : guardNow())
        next.focus({ preventScroll: true })
      }
    }
  })
  return { measure, decided, protect, pressed: (event: MouseEvent) => remember(event) }
}
