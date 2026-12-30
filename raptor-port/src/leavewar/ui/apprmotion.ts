// D4062. All positions are viewport positions. At the foot of a list the
// browser may move the rows ABOVE a removal, even with no scroll event.
//
// A PRESS IS AS OLD AS HIS FINGER (29 Dec 26). A busy page hears a second tap late, and took it for a new one: "Approve all"
// tapped twice approved every bid. So each guarded thing keeps until when it is guarded, and how many presses had gone down
// as it was drawn, moved or armed. A press counted by then, or begun before the time was over, is refused on that thing
// however late it is heard, and on nothing else: so a press held as another decision brings a new note never takes that
// note's Undo. Which press a click is of is asked of the app's one record (ui/presses.ts). The time runs from the drawing, never from the press: from when he can see it.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ageOf, pressCount, pressOf, type Press } from '../../ui/presses'
import { eatSecondTap, usePicture } from './gridguard'

const GUARD = 600
const ROW = '.appr-line, .appr-aline'
const controls = '.appr-ok, .appr-no, .appr-all'
type Spot = { x: number; y: number; at: number }
type Key = { button: Element; refused: boolean }
type Guard = { until: number; before: number }
type Focus = { column: string; index: number }

function places(page: HTMLElement) {
  const result = new Map<HTMLElement, number>()
  for (const row of page.querySelectorAll<HTMLElement>(ROW)) result.set(row, row.getBoundingClientRect().top)
  return result
}

const guardNow = (): Guard => ({ until: Date.now() + GUARD, before: pressCount() })
const guarded = (e: Event, g: Guard | null | undefined) => !!g && Date.now() - ageOf(e, g.before) < g.until

function stop(e: Event) {
  e.preventDefault()
  e.stopImmediatePropagation()
}

export function useListMotion(page: RefObject<HTMLElement | null>, shown: boolean, period: string, filter: { kind: string }, picking: boolean) {
  const before = useRef<Map<HTMLElement, number> | null>(null)
  const guards = useRef(new WeakMap<Element, Guard>())
  const allRows = useRef<Guard | null>(null)
  const [undone, redrawUndone] = useState(0)
  const focus = useRef<Focus | null>(null)
  const last = useRef<Spot | null>(null)
  const clickMade = useRef(0)   // when he made the click now being heard, on the clock of the day
  const animations = useRef(new Map<HTMLElement, Animation>())
  const previous = useRef({ period, shown, filter, picking })
  usePicture(shown)

  function measure() {
    const el = page.current
    if (shown && el && !el.hidden && !before.current) before.current = places(el)
  }

  function protect(el: Element) { guards.current.set(el, guardNow()) }
  function remember(event: MouseEvent) {
    last.current = event.detail > 0 ? { x: event.clientX, y: event.clientY, at: clickMade.current } : null
  }
  /** The note's Undo: every line is guarded, from the drawing that brings its own back. */
  function undoing(event: MouseEvent) {
    remember(event)
    redrawUndone(n => n + 1)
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
    function start(e: Event) {
      const button = e.target instanceof Element && e.target.closest('button')
      if (!button || !el?.contains(button)) return null
      const row = button.closest(ROW)
      const refused = !button.matches('.appr-all:not(.armed)') && guarded(e, guards.current.get(button)) ||
        !!row && (guarded(e, allRows.current) || guarded(e, guards.current.get(row)))
      return { button, refused }
    }
    function down(e: PointerEvent) {
      const press = pressOf(e)
      if (!press || !start(e)?.refused) return
      refusedDown.add(press)
      stop(e)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Enter' && e.key !== ' ') return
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
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('click', click, true)
    }
  }, [shown, page])

  useLayoutEffect(() => {
    const prev = previous.current
    previous.current = { period, shown, filter, picking }
    const old = before.current
    before.current = null
    const target = focus.current
    focus.current = null
    const el = page.current
    const reset = prev.period !== period || !shown || !prev.shown
    const changed = reset || prev.filter !== filter || prev.picking !== picking
    /* (another choice, and not the lit chip pressed again, which draws the same list) */
    const chosen = filter.kind !== 'range' && JSON.stringify(prev.filter) !== JSON.stringify(filter)
    if (reset) {
      guards.current = new WeakMap()
      allRows.current = null
      last.current = null
    }
    /* THE CALENDAR OF "Pick dates…" HAS GONE, AND EVERY LINE HAS MOVED BY ITS HEIGHT (chat 666, 30 Dec 26; D4036): whatever closed it, a click outside
       it, its last day, its own button, Escape, another period. Every line is guarded from this drawing, as after the note's Undo: a press already down
       when it went (its click still to come, and hit by the browser against the list as it now stands) and one begun in the split second after, wherever
       on the list. No place is asked, and no press is looked for: a guard that asked how near the closing press the next one fell ate "Approve all",
       which had not moved, and let through a tap aimed at the list as it had stood. What did not move, a chip, "Approve all", the top bar, is his at
       once (D262).
       "APPROVE ALL" ALREADY ASKING FOR ITS SECOND TAP IS GUARDED WITH THEM. A phone's page scrolled further than it can be without the calendar comes down
       the screen as it goes, that button with it, and the second tap of a double tap then approved every bid (D4062: a double tap approves nothing). Its
       first tap is never refused (`start`); a chip that comes there only picks its dates, and shows it.
       SO TOO WHERE THE WHOLE LIST HAS JUST COME: the page itself, and, while it is up, another period's or another squadron's (the same night's walk: "+2 in
       JAN - DEC 27 ›", then at once a tap elsewhere on the screen, aimed at the list as it had stood, approved a leave of 27). Whatever brought it: the
       link, View, the squadron's name, Undo.
       AND THE LIST OF New, All OR A MONTH, by a press or a key (his D4798: Feb, then at once where Static's Approve had been, and Blade's leave of 2 Feb
       was approved); All too where the app itself goes to it to show what an Undo brought back. The chips are no lines, so a second month tapped at once is
       his. Dates picked in the calendar: it stands over the lines, and its going has the guard above */
    if (shown && (reset || (prev.picking && !picking) || chosen)) {
      allRows.current = guardNow()
      const all = el?.querySelector('.appr-all')
      if (all) protect(all)
    }
    /* AND WHAT CAME UNDER THE FINGER THAT DID IT IS NOT HIS SECOND TAP'S (the same night). The calendar gone, or other dates chosen, the page may be shorter than
       he had scrolled it, and comes down the screen: "All" stood under a last day tapped twice and took his dates away, and another first day took the place of his
       (not since D4794: while the calendar is up nothing comes, ui/pickhold.ts).
       The app's one rule for that (gridguard.ts): a second tap at that place, within half a second of the drawing, presses only what stood there as the first
       landed; one elsewhere is his at once (D262). (Another period's list has its own: `useCameUnderFinger`, at the link) */
    if (changed && !reset) eatSecondTap()
    if (changed || old) {
      for (const animation of animations.current.values()) animation.cancel()
      animations.current.clear()
    }
    if (!el || !shown) return
    if (!changed && old) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      for (const [row, top] of places(el)) {
        const dy = (old.get(row) ?? top) - top
        if (!dy) continue
        protect(row)
        if (!reduced && row.animate) {
          const animation = row.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
            { duration: 200, easing: 'ease-out' })
          animations.current.set(row, animation)
        }
      }
    }
    if (target && !reset) {
      const buttons = el.querySelectorAll<HTMLElement>(target.column)
      const next = buttons[Math.min(target.index, buttons.length - 1)] ?? el.querySelector<HTMLElement>('[data-testid="appr-all"]')
      if (next) {
        protect(next)
        next.focus({ preventScroll: true })
      }
    }
  })
  useLayoutEffect(() => { if (undone) allRows.current = guardNow() }, [undone])
  return { measure, decided, protect, undoing, pressed: remember }
}
