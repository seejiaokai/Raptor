// D4062, D4036.
//
// A LINE DECIDES ONLY ONCE IT HAS STOOD STILL (chat 666, 30 Dec 26; D4036, D4794, D4796, D4798). ONE FACT, AND NO LIST OF OCCASIONS. The guard was armed
// by each thing known to move the lines (the calendar gone, another period, a choice, a line slid up), and each round met one the list lacked: the page
// just opened, an Undo bringing a line back, the lit chip sending the list to its top. So nothing is asked of what happened. Each line, and "Approve all",
// is asked the one thing that decides it: HAS IT STOOD WHERE IT NOW STANDS ON THE SCREEN, FOR THE SPLIT SECOND, BEFORE THE PRESS BEGAN, whatever put it there?
// - WHERE IT STANDS is its place on the screen (`look`). A line new to the list has not stood. One found elsewhere on the screen than it stood is asked
//   one thing more, where the page has laid it in what scrolls (the window and, on a PC, the list's own box): laid elsewhere, it has not stood; laid
//   where it was, a scroll carried it, and it has not stood unless the scroll was his own: THE ONE THING THAT MOVES A LINE AND DOES NOT COUNT.
// - WHEN IT IS LOOKED AT: as the page is drawn, every time; at a resize; and as each press and each key lands, before it is judged. So what moved by
//   something nobody told this file of (another part of the app grown, a scroll made in a later turn) is still found by the press it would have
//   deceived, and that press is refused. Never on a scroll (docs/performance.md Part 1): a scroll heard only leaves a note of whose it was.
// - WHOSE A SCROLL IS (`whose`). EVERY SCROLL IS THE PAGE'S UNLESS HE IS SCROLLING: the wheel, a finger the browser has taken for a scroll and its coast,
//   the scroll keys, a mouse held on a scroll bar, and for OWN_MS after each, while the browser goes on saying so. That list is of his hands, not of the
//   app's doings, and what it lacks costs him a split second's wait, never a leave: a scroll by any road not known to be his guards the lines.
//   And his scroll ends where the page looks: what it then finds moved, with no scroll heard since, the page moved. It ends too as a changed list is
//   drawn: a shorter list may be brought down by the browser in a later turn, and that scroll is no coast of his.
// - ANOTHER LIST (another period or squadron, New, All, a month, other dates; the page come back from behind the grid): none of its lines has stood,
//   where they lie or not (his D4796, D4798: "every line").
// - WHAT THE NOTE HAD COVERED (`under`): it goes by its clock, and a finger reaching for its Undo lands on a line's button that stood there unseen. That button has
//   not stood in sight, so it waits the same time; the rest of its line, and a button that stood clear of the note, do not.
// What did not move is his at once (D262): the lines above one he decides, a line after his own scroll or after the lit chip is pressed again, which leaves the list.
//
// A PRESS IS AS OLD AS HIS FINGER (29 Dec 26). A busy page hears a second tap late, and took it for a new one: "Approve all" tapped twice approved every
// bid. So each guarded thing keeps until when it is guarded, and how many presses had gone down as it was drawn, moved or armed. A press counted by then,
// or begun before the time was over, is refused on that thing however late it is heard, and on nothing else: so a press held as another decision brings
// a new note never takes that note's Undo. Which press a click is of is asked of the app's one record (ui/presses.ts). The time runs from when he can
// see it, never from a press: an ignored tap never makes the wait longer.
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'
import { ageOf, pressCount, pressOf, pressesOwed, type Press } from '../../ui/presses'
import { eatSecondTap, usePicture } from './gridguard'

const GUARD = 600
const ROW = '.appr-line, .appr-aline'
/* what is asked where it stands: the lines, and "Approve all", refused only while it asks for its second tap (D4062) */
const STANDS = ROW + ', .appr-all'
const controls = '.appr-ok, .appr-no, .appr-all'
/* how long after the last sign of his own scrolling a scroll heard is still his: a wheel's glide, a finger's coast, each frame of which says so again */
const OWN_MS = 200
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', 'Tab'])
type Spot = { x: number; y: number; at: number }
type Key = { button: Element; refused: boolean }
/* `until` on the time of day, `end` on the page's own clock: over once either says so, for a device may put its clock back, and every line then waited as long */
type Guard = { until: number; end: number; before: number }
type Focus = { column: string; index: number }
/** where it stood on the screen when it was looked at (`left`, `top`), and where the page had laid it in what scrolls (`x`, `y`). `drawn`: a line still
 *  sliding is drawn short of where it stands, and slides on from there */
type Place = { left: number; top: number; drawn: number; x: number; y: number }

const guardNow = (): Guard => ({ until: Date.now() + GUARD, end: performance.now() + GUARD, before: pressCount() })
const guarded = (e: Event, g: Guard | null | undefined) => {
  const age = g ? ageOf(e, g.before) : 0
  return !!g && Date.now() - age < g.until && performance.now() - age < g.end
}
/* (under a pixel is the browser's rounding of a scroll) */
const far = (a: number, b: number) => Math.abs(a - b) >= 1

function stop(e: Event) {
  e.preventDefault()
  e.stopImmediatePropagation()
}

export function useListMotion(page: RefObject<HTMLElement | null>, shown: boolean, period: string, filter: { kind: string }, picking: boolean) {
  const guards = useRef(new WeakMap<Element, Guard>())
  const places = useRef(new WeakMap<Element, Place>())
  /* since the page last looked: has he scrolled (`own`), and when did the page, or anything not known to be him (`page`) */
  const whose = useRef<{ own: boolean; page: Guard | null }>({ own: false, page: null })
  const hand = useRef(0)   // until when a scroll heard is still his
  const slides = useRef(false)
  const focus = useRef<Focus | null>(null)
  const last = useRef<Spot | null>(null)
  const clickMade = useRef(0)   // when he made the click now being heard, on the clock of the day
  const under = useRef<DOMRect | null>(null)   // where the note stood when last looked at
  const animations = useRef(new Map<HTMLElement, Animation>())
  const previous = useRef({ period, shown, filter, picking })
  usePicture(shown)

  function protect(el: Element) { guards.current.set(el, guardNow()) }
  /* how far a line still sliding is from where it is laid */
  function sliding(row: HTMLElement): number {
    if (animations.current.get(row)?.playState !== 'running') return 0
    const m = getComputedStyle(row).transform
    return m && m !== 'none' && typeof DOMMatrixReadOnly === 'function' ? new DOMMatrixReadOnly(m).m42 : 0
  }
  /** WHERE EACH STANDS NOW, held against where it stood when last looked at. `slide`: a decision or another change of the leave has just been drawn,
   *  so the lines it moved slide to their places */
  function look(slide = false) {
    const el = page.current
    if (!shown || !el || el.hidden) return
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
      const left = r.left, top = r.top - sliding(it)
      const now = { left, top, drawn: r.top, x: left + sx, y: top + sy }, was = places.current.get(it)
      places.current.set(it, now)
      if (!was) protect(it)
      else if (far(was.left, left) || far(was.top, top)) {
        /* elsewhere on the screen: laid elsewhere by the page; or laid where it was, and carried by a scroll, his own or not */
        if (far(was.x, now.x) || far(was.y, now.y)) protect(it)
        else if (!his) guards.current.set(it, by ?? guardNow())
      }
      const dy = was && slide && it.matches(ROW) ? was.drawn - top : 0
      if (dy && !reduced && it.animate) {
        animations.current.set(it, it.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }))
      }
    }
  }
  const lookNow = useEffectEvent(() => look())
  /** a change of the leave is about to be drawn: where the lines stand now is where they slide from */
  function measure() { look(); slides.current = true }
  function remember(event: MouseEvent) {
    last.current = event.detail > 0 ? { x: event.clientX, y: event.clientY, at: clickMade.current } : null
  }

  // Remember which column to return the keyboard to before its button leaves the document.
  function decided(button: HTMLElement, event: MouseEvent) {
    remember(event)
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
    const refusedDown = new WeakSet<Press>()
    let key: Key | null = null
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
    function up() { if (bar) { bar = false; more() } }
    function start(e: Event) {
      const button = e.target instanceof Element && e.target.closest('button')
      if (!button || !el?.contains(button)) return null
      const row = button.closest(ROW)
      const refused = !button.matches('.appr-all:not(.armed)') && guarded(e, guards.current.get(button)) || !!row && guarded(e, guards.current.get(row))
      return { button, refused }
    }
    function down(e: PointerEvent) {
      const on = e.target
      /* (a new press ends whatever scroll of his was left open: a browser may send no lift for a scroll bar let go, nor an end for a finger it took) */
      if (e.isPrimary !== false && finger) { finger = false; more() }
      bar = e.pointerType === 'mouse' && on instanceof Element && (on === document.documentElement || on.matches('.appr-scroll'))
      lookNow()
      const press = pressOf(e)
      if (!press || !start(e)?.refused) return
      refusedDown.add(press)
      stop(e)
    }
    function onKey(e: KeyboardEvent) {
      bar = false
      if (SCROLL_KEYS.has(e.key)) more()
      if (e.key !== 'Enter' && e.key !== ' ') return
      lookNow()
      const was = key
      key = start(e)
      if (!key) return
      /* a held key's repeat is no press, and takes nothing from the first: Space acts at its lift */
      if (e.repeat && key.button.matches(controls + ', .appr-undo')) {
        key = was?.button === key.button ? was : { ...key, refused: true }
        return stop(e)
      }
      if (key.refused) stop(e)
    }
    function click(e: MouseEvent) {
      lookNow()
      const p = start(e)
      const keyboard = e.detail === 0 && key !== null
      const press = pressOf(e)
      /* a press begun on the note's Undo ends on that same button or does nothing: the note may go, or be replaced, while it is held */
      const began = keyboard ? key!.button : press?.path.find(n => n.matches('button'))
      const refused = (keyboard ? key!.refused : !!press && refusedDown.has(press)) || (!!began?.matches('.appr-undo') && began !== p?.button)
      if (keyboard) key = null
      if (!p) return
      clickMade.current = Date.now() - ageOf(e, 0)
      const prev = last.current
      const double = e.detail >= 2 && prev && clickMade.current - prev.at <= 1000 &&
        Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= 32
      // Keep the whole click sequence from confirming, even past the arming guard.
      if (double && p.button.matches('.appr-all')) {
        remember(e)
        return stop(e)
      }
      if (p.refused || refused ||
          (double && (p.button.closest(ROW) || p.button.matches('.appr-undo')))) stop(e)
    }
    const resized = () => lookNow()
    const heard: [string, (e: never) => void][] = [['pointerdown', down], ['keydown', onKey], ['click', click], ['scroll', scroll], ['wheel', more],
      ['pointercancel', taken], ['touchend', lifted], ['touchcancel', lifted], ['pointerup', up], ['resize', resized]]
    for (const [type, fn] of heard) window.addEventListener(type, fn as EventListener, { capture: true, passive: type === 'scroll' || type === 'wheel' || type.startsWith('touch') })
    return () => {
      for (const [type, fn] of heard) window.removeEventListener(type, fn as EventListener, true)
      whose.current = { own: false, page: null }
    }
  }, [shown, page])

  useLayoutEffect(() => {
    const prev = previous.current
    previous.current = { period, shown, filter, picking }
    const slide = slides.current
    slides.current = false
    const target = focus.current
    focus.current = null
    const el = page.current
    const reset = prev.period !== period || !shown || !prev.shown
    const changed = reset || prev.filter !== filter || prev.picking !== picking
    if (reset) last.current = null
    /* ANOTHER LIST: none of its lines has stood (D4796, D4798). The lit chip pressed again asks for the list it has: nothing changes */
    if (reset || JSON.stringify(prev.filter) !== JSON.stringify(filter)) places.current = new WeakMap()
    /* AND WHAT CAME UNDER THE FINGER THAT DID IT IS NOT HIS SECOND TAP'S, where it is no line: a chip, "Approve all" not yet asking, the other period's
       link. The calendar gone, the page may be shorter than he had scrolled it, and comes down the screen: "All" stood under a last day tapped twice and
       took his dates away. The app's one rule for that (gridguard.ts): a second tap at that place, within half a second of the drawing, presses only what
       stood there as the first landed; one elsewhere is his at once (D262). (Another period's list has its own: `useCameUnderFinger`, at the link) */
    if (changed && !reset) eatSecondTap()
    if (changed || slide) {
      hand.current = 0
      for (const animation of animations.current.values()) animation.cancel()
      animations.current.clear()
    }
    if (!el || !shown) return
    look(slide && !changed)
    if (target && !reset) {
      const buttons = el.querySelectorAll<HTMLElement>(target.column)
      const next = buttons[Math.min(target.index, buttons.length - 1)] ?? el.querySelector<HTMLElement>('[data-testid="appr-all"]')
      if (next) {
        /* (the keys have just come to it: where it stands or not, it is no older than that) */
        protect(next)
        next.focus({ preventScroll: true })
      }
    }
  })
  return { measure, decided, protect, pressed: remember }
}
