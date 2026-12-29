/* ADMIN → USERS: THE SECOND HALF OF A DOUBLE PRESS PRESSES NOTHING ON WHAT CAME UNDER THE FINGER (his design lesson 51), and what
   stood at that very place before the first press, and stands there still, is pressed as ever: "Cancel" beside "Add person", the
   jump beside a jump, the name above a name just folded. A quick press there was eaten though nothing had moved (Astra's read, 29 Dec
   26). Every guard on the page goes through `eatSecondPress`, never `eatAnswerTwin` itself (stoodthere.test.ts holds it).
   PROOF AT THE PLACE, ELSE NOTHING IS PRESSED (a Fable's redesign, 29 Dec 26, after a first form that asked only whether the place lay
   in the control's old box: a name that had lain behind the Filter's panel opened as the panel went). A press eaten costs him one more;
   a press let through can refuse a person. So the second press is heard only where
   1. its control was met beside the first press and is as it was: on the page, in the same place, saying the same; and
   2. at each of the four sample points round the second press there was, on top, before the first: the control itself, the ground it stands
      in, or a neighbour that is as it was and is on top there still.
   What that leaves, eaten though it stood: a control showing less than 8 pixels, and a place within 8 pixels of something that went or
   changed, or of the window's edge.
   The Leave War holds the same rule in leavewar/ui/gridguard.ts (`look`, `stoodThere`, `eatSecondTap`), by the first form; the two are to be
   made one, by this one, once both are live ([FIRST-ADMIN-WALK-LEADS] (38)). This page's own: the control pressed first is spared only where
   its press says so (`same`: a name, a heading, a jump, by what it is, for a row that closes is drawn again). "Add person" stays where it was
   with its form emptied, and its second press answered the receipt with a refusal. */
import { useEffect } from 'react'
import { eatAnswerTwin } from './AskCard'

/** whose name this is on the list, or undefined: his row is drawn again as it opens and folds, so a name is known by whose it is */
export const manOf = (el: Element | null): string | undefined => el?.closest('.acc-tap')?.closest<HTMLElement>('.acc-row')?.dataset.person
const controlAt = (n: EventTarget | null): Element | null => (n instanceof Element ? n.closest('button, a, input, select, textarea, label, summary') : null)
/* the sample points: every 8 pixels, as far as a second press may fall and still be the first's (AskCard.tsx DOUBLE_PX) */
const STEP = 8, N = 3, SIDE = 2 * N + 1
/* is Users on his screen? Off it this page's guard holds back no press: nothing is noted there to prove one by */
let on = false
/* the last press: where it was, on which control, what was on top at each point, and each thing met there as it was */
let at = { x: 0, y: 0 }
let pressed: Element | null = null
let tops: (Element | null)[] = []
type Was = { x: number; y: number; w: number; h: number; says: string }
let was = new Map<Element, Was>()
const thing = (el: Element): Element => controlAt(el) ?? el
const says = (el: Element): string => (el.matches(':disabled') ? 'off ' : 'on ') + (controlAt(el) === el ? el.textContent ?? '' : '')
/* a thing's middle and its own size: held down, a button draws in by 3% about its middle (02-shell.css --press-scale) and has not moved */
const asItIs = (el: Element): Was => {
  const b = el.getBoundingClientRect(), own = el instanceof HTMLElement && el.offsetWidth > 0 ? [el.offsetWidth, el.offsetHeight] : [b.width, b.height]
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: own[0], h: own[1], says: says(el) }
}
const look = (e: PointerEvent): void => {
  if (e.isPrimary === false) return
  at = { x: e.clientX, y: e.clientY }; pressed = controlAt(e.target); tops = []; was = new Map()
  if (typeof document.elementFromPoint !== 'function') return
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const top = document.elementFromPoint(at.x + i * STEP, at.y + j * STEP)
    tops[(i + N) * SIDE + j + N] = top
    if (!top) continue
    const d = thing(top)
    if (!was.has(d)) was.set(d, asItIs(d))
  }
}
/** Listening for each press while Users is on his screen, and only then. On the document: the question of the second press is asked on the window, before it, so it
 *  reads the first press's surroundings, never its own. */
export function useStoodThere(shown: boolean): void {
  useEffect(() => {
    if (!shown) return
    on = true
    document.addEventListener('pointerdown', look, true)
    return () => {
      document.removeEventListener('pointerdown', look, true)
      on = false; pressed = null; tops = []; was = new Map()
    }
  }, [shown])
}

/* (only these three: the second press may be asked of as a click, not a pointer's press) */
type Press = Pick<MouseEvent, 'target' | 'clientX' | 'clientY'>
const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.5
const asItWas = (el: Element): boolean => {
  const w = was.get(el)
  if (!w || !el.isConnected) return false
  const n = asItIs(el)
  return near(n.x, w.x) && near(n.y, w.y) && near(n.w, w.w) && near(n.h, w.h) && n.says === w.says
}
const stoodThere = (e: Press): boolean => {
  const c = controlAt(e.target)
  if (!c || c === pressed || !asItWas(c)) return false
  const i = Math.floor((e.clientX - at.x) / STEP), j = Math.floor((e.clientY - at.y) / STEP)
  if (i < -N || i >= N || j < -N || j >= N) return false
  return [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].every(([a, b]) => {
    const top = tops[(a + N) * SIDE + b + N]
    if (!top) return false
    if (c.contains(top) || top.contains(c)) return true
    const d = thing(top)
    return asItWas(d) && d.contains(document.elementFromPoint(at.x + a * STEP, at.y + b * STEP))
  })
}
/** Called by a press that takes a row, a form, a button or the page's place away: its second half presses nothing that came. `same`: is this
 *  the very thing pressed first, drawn again or not? Then it is pressed as ever. */
export const eatSecondPress = (same?: (el: Element) => boolean): void =>
  eatAnswerTwin((e: Press) => !on || stoodThere(e) || (!!same && e.target instanceof Element && same(e.target)))
/** Asked at the let-go of a press that did nothing but shut a panel (his D4810, the Filter's; that press is eaten whole, so nothing above has noted it): its
 *  second half presses nothing the panel covered. `box`: the panel's place. A press on a control beside it is on what he saw there all along, a name the
 *  panel half covered too, and is heard as ever; a greyed control takes no press, and a phone hands that tap to the button beside it, so it is not heard,
 *  nor is one on bare ground */
export const eatSecondPressOver = (box: DOMRect): void => eatAnswerTwin((e: Press) => {
  const c = controlAt(e.target), x = e.clientX, y = e.clientY
  return !!c && !c.matches(':disabled') && (x < box.left || x >= box.right || y < box.top || y >= box.bottom)
})
