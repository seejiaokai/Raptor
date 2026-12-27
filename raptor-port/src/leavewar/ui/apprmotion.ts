// D4062. All positions are viewport positions. At the foot of a list the
// browser may move the rows ABOVE a removal, even with no scroll event.
import { useLayoutEffect, useRef, type RefObject } from 'react'

const GUARD = 600
const ROW = '.appr-line, .appr-aline'
const controls = '.appr-ok, .appr-no, .appr-all'
type Spot = { x: number; y: number; at: number }
type Press = { button: Element; refused: boolean }
type Focus = { column: string; index: number }

function places(page: HTMLElement) {
  const result = new Map<HTMLElement, number>()
  for (const row of page.querySelectorAll<HTMLElement>(ROW)) result.set(row, row.getBoundingClientRect().top)
  return result
}

function stop(e: Event) {
  e.preventDefault()
  e.stopImmediatePropagation()
}

export function useListMotion(page: RefObject<HTMLElement | null>, shown: boolean, period: string, filter: object, picking: boolean) {
  const before = useRef<Map<HTMLElement, number> | null>(null)
  const until = useRef(new WeakMap<Element, number>())
  const allRows = useRef(0)
  const focus = useRef<Focus | null>(null)
  const last = useRef<Spot | null>(null)
  const animations = useRef(new Map<HTMLElement, Animation>())
  const previous = useRef({ period, shown, filter, picking })

  function measure() {
    const el = page.current
    if (shown && el && !el.hidden && !before.current) before.current = places(el)
  }

  function protect(el: Element) { until.current.set(el, Date.now() + GUARD) }
  function remember(event: MouseEvent) {
    last.current = event.detail > 0 ? { x: event.clientX, y: event.clientY, at: Date.now() } : null
  }
  function guardRows(undo?: MouseEvent) {
    if (undo) remember(undo)
    allRows.current = Date.now() + GUARD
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

  // The guard runs before even the outside press that closes Pick dates.
  // Remember the start separately: the finger may lift after the guard, or
  // over another note. A new press supersedes one cancelled by scrolling.
  useLayoutEffect(() => {
    const el = page.current
    if (!shown || !el) return
    const pointers = new Map<number, Press>()
    let lastPointer = 0
    let key: Press | null = null
    function start(e: Event) {
      const button = e.target instanceof Element && e.target.closest('button')
      if (!button || !el?.contains(button)) return null
      const row = button.closest(ROW)
      const now = Date.now()
      const refused = !button.matches('.appr-all:not(.armed)') && now < (until.current.get(button) ?? 0) ||
        !!row && now < Math.max(allRows.current, until.current.get(row) ?? 0)
      return { button, refused }
    }
    function down(e: PointerEvent) {
      const p = start(e)
      lastPointer = e.pointerId
      pointers.delete(e.pointerId)
      if (!p) return
      pointers.set(e.pointerId, p)
      if (p.refused) stop(e)
    }
    function cancel(e: PointerEvent) { pointers.delete(e.pointerId) }
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Enter' && e.key !== ' ') return
      key = start(e)
      if (!key) return
      if (e.repeat && key.button.matches(controls + ', .appr-undo')) key.refused = true
      if (key.refused) stop(e)
    }
    function click(e: MouseEvent) {
      const p = start(e)
      // Some browsers send a MouseEvent at lift, with no pointerId. A
      // simultaneous keyboard activation must not spend that pointer.
      const id = (e as PointerEvent).pointerId ?? lastPointer
      const keyboard = e.detail === 0 && key !== null
      const from = keyboard ? key : pointers.get(id)
      if (keyboard) key = null
      else pointers.delete(id)
      if (!p) return
      // Only the note can be replaced under a held press. Pick dates has
      // its own document listener for the lift that follows its closing.
      const stale = from?.button.matches('.appr-undo') && from.button !== p.button
      const prev = last.current
      const double = e.detail >= 2 && prev && Date.now() - prev.at <= 1000 &&
        Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= 32
      // Keep the whole click sequence from confirming, even past the arming guard.
      if (double && p.button.matches('.appr-all')) {
        remember(e)
        return stop(e)
      }
      if (p.refused || from?.refused || stale ||
          (double && (p.button.closest(ROW) || p.button.matches('.appr-undo')))) stop(e)
    }
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('pointercancel', cancel, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('pointercancel', cancel, true)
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
    if (reset) {
      until.current = new WeakMap()
      allRows.current = 0
      last.current = null
      if (shown && !prev.shown) guardRows()
    }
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
  return { measure, decided, protect, guardRows, pressed: remember }
}
