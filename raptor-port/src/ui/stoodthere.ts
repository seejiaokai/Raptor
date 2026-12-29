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
/* the guard a press DOWN has asked for, set at that press's own let-go (`eatSecondPressAtLetGo`): what it spares, and whose press it is */
let due: ((el: Element) => boolean) | null = null
let pointer = 0
/* …and for that press's own click, which a phone may hand to a button beside the finger (`own`): what it may press */
let mine: ((el: Element) => boolean) | null = null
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
  due = null; mine = null; pointer = e.pointerId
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
/* AT THE LET-GO, NEVER THE CLICK (two blind designs, 29 Dec 26, D4597): a greyed button sends no click, nor does a slide or a long press, and the
   guard that waited for one was never set: on a phone the tap after opened another man's row. Every press that is not taken for a scroll has a
   let-go, and it comes before the click, so a control's own guard still takes this one's place. Only that press's own: a second finger's is not
   it, and the right button's leaves nothing behind */
const pay = (e: PointerEvent): void => {
  if (e.pointerId !== pointer || e.button !== 0) return
  const same = due; due = null
  if (same) eatSecondPress(same)
}
/* ITS OWN CLICK PRESSES NOTHING IT UNCOVERED (29 Dec 26): a phone's browser hands a tap to the nearest button, a few pixels off, and looks for it once
   the panel has gone: one tap on bare ground just under the panel's foot refused the man whose "Refuse" it had covered. So that click is heard on what
   he pressed, and on what stood in sight there unchanged, as with the panel shut; a key's click is his own */
const own = (e: MouseEvent): void => {
  if (!mine || e.detail === 0) return
  const same = mine, c = controlAt(e.target); mine = null
  if (c && !same(c) && !stoodThere(e)) { e.preventDefault(); e.stopPropagation() }
}
/** Listening for each press while Users is on his screen, and only then. On the document: the question of the second press is asked on the window, before it, so it
 *  reads the first press's surroundings, never its own. */
export function useStoodThere(shown: boolean): void {
  useEffect(() => {
    if (!shown) return
    on = true
    document.addEventListener('pointerdown', look, true); document.addEventListener('pointerup', pay, true); document.addEventListener('click', own, true)
    return () => {
      document.removeEventListener('pointerdown', look, true); document.removeEventListener('pointerup', pay, true); document.removeEventListener('click', own, true)
      on = false; due = null; mine = null; pressed = null; tops = []; was = new Map()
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
/** …and by what goes as a press goes DOWN, before it is let go (a press beside the Filter's open panel shuts it): the same, set at that press's
 *  own let-go, and what he pressed beside it is spared, whatever kind of control it is, a name by whose it is. A press the browser takes for a
 *  scroll has none and leaves nothing behind it: the next one down forgets it. What was pressed is taken now, never read at the second press, whose own the
 *  record may be by then */
export const eatSecondPressAtLetGo = (): void => {
  if (!on) return
  const first = pressed, man = manOf(first)
  due = mine = el => !!first?.contains(el) || (!!man && manOf(el) === man)
}
