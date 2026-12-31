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
   changed. A sample point past the window's edge is read at the edge itself: nothing is ever there to look at, and a name at the screen's
   foot that had not moved was not heard (31 Dec 26).
   The Leave War holds the same rule in leavewar/ui/gridguard.ts (`look`, `stoodThere`, `eatSecondTap`), by the first form; the two are to be
   made one, by this one, once both are live ([FIRST-ADMIN-WALK-LEADS] (38)). This page's own: the control pressed first is spared only where
   its press says so (`same`: a name, a heading, a jump, by what it is, for a row that closes is drawn again). "Add person" stays where it was
   with its form emptied, and its second press answered the receipt with a refusal.
   AND BESIDE A QUESTION CARD, on every page (31 Dec 26, [FIRST-ADMIN-WALK-LEADS] (45)): `eatWhatComes`, at the foot, by the same proof. */
import { useEffect } from 'react'
import { eatAnswerTwin } from './AskCard'
import { pressNow } from './presses'

/** whose name this is on the list, or undefined: his row is drawn again as it opens and folds, so a name is known by whose it is */
export const manOf = (el: Element | null): string | undefined => el?.closest('.acc-tap')?.closest<HTMLElement>('.acc-row')?.dataset.person
const controlAt = (n: EventTarget | null): Element | null => (n instanceof Element ? n.closest('button, a, input, select, textarea, label, summary') : null)
/* the sample points: every 8 pixels, as far as a second press may fall and still be the first's (AskCard.tsx DOUBLE_PX) */
const STEP = 8, N = 3
/* beside a question card a run of quick presses may drift: looked at as far as a THIRD press of it may fall (twice DOUBLE_PX). Past that nothing is proved to have
   stood, and only the very control he pressed first is pressed */
const N_CARD = 6
/* is Users on his screen? Off it this page's guard holds back no press: nothing is noted there to prove one by */
let on = false
type Was = { x: number; y: number; w: number; h: number; says: string }
/* round one press: where it was, on what, what was on top at each point, and each thing met there as it was */
interface Look { x: number; y: number; n: number; on: Element | null; tops: (Element | null)[]; was: Map<Element, Was> }
const NOTHING: Look = { x: 0, y: 0, n: N, on: null, tops: [], was: new Map() }
/* the last press on Users */
let last = NOTHING
const thing = (el: Element): Element => controlAt(el) ?? el
const says = (el: Element): string => (el.matches(':disabled') ? 'off ' : 'on ') + (controlAt(el) === el ? el.textContent ?? '' : '')
/* a thing's middle and its own size: held down, a button draws in by 3% about its middle (02-shell.css --press-scale) and has not moved */
const asItIs = (el: Element): Was => {
  const b = el.getBoundingClientRect(), own = el instanceof HTMLElement && el.offsetWidth > 0 ? [el.offsetWidth, el.offsetHeight] : [b.width, b.height]
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: own[0], h: own[1], says: says(el) }
}
const topAt = (x: number, y: number): Element | null =>
  document.elementFromPoint(Math.min(Math.max(x, 0), window.innerWidth - 1), Math.min(Math.max(y, 0), window.innerHeight - 1))
const lookRound = (x: number, y: number, target: EventTarget | null, n = N): Look => {
  const on = target instanceof Element ? thing(target) : null, tops: Look['tops'] = [], was: Look['was'] = new Map(), side = 2 * n + 1
  if (on) was.set(on, asItIs(on))
  if (typeof document.elementFromPoint === 'function') for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const top = topAt(x + i * STEP, y + j * STEP)
    tops[(i + n) * side + j + n] = top
    if (!top) continue
    const d = thing(top)
    if (!was.has(d)) was.set(d, asItIs(d))
  }
  return { x, y, n, on, tops, was }
}
const look = (e: PointerEvent): void => { if (e.isPrimary !== false) last = lookRound(e.clientX, e.clientY, e.target) }
/** Listening for each press while Users is on his screen, and only then. On the document: the question of the second press is asked on the window, before it, so it
 *  reads the first press's surroundings, never its own. */
export function useStoodThere(shown: boolean): void {
  useEffect(() => {
    if (!shown) return
    on = true
    document.addEventListener('pointerdown', look, true)
    return () => {
      document.removeEventListener('pointerdown', look, true)
      on = false; last = NOTHING
    }
  }, [shown])
}

/* (only these three: the second press may be asked of as a click, not a pointer's press) */
type Press = Pick<MouseEvent, 'target' | 'clientX' | 'clientY'>
const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.5
const asItWas = (l: Look, el: Element): boolean => {
  const w = l.was.get(el)
  if (!w || !el.isConnected) return false
  const n = asItIs(el)
  return near(n.x, w.x) && near(n.y, w.y) && near(n.w, w.w) && near(n.h, w.h) && n.says === w.says
}
/* did `c`, which `e` presses, stand at that very place at the look `l`? */
const stoodThere = (l: Look, c: Element, e: Press): boolean => {
  if (!asItWas(l, c)) return false
  const n = l.n, side = 2 * n + 1, i = Math.floor((e.clientX - l.x) / STEP), j = Math.floor((e.clientY - l.y) / STEP)
  if (i < -n || i >= n || j < -n || j >= n) return false
  return [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].every(([a, b]) => {
    const top = l.tops[(a + n) * side + b + n]
    if (!top) return false
    if (c.contains(top) || top.contains(c)) return true
    const d = thing(top)
    return asItWas(l, d) && d.contains(topAt(l.x + a * STEP, l.y + b * STEP))
  })
}
/** Called by a press that takes a row, a form, a button or the page's place away: its second half presses nothing that came. `same`: is this
 *  the very thing pressed first, drawn again or not? Then it is pressed as ever. */
export const eatSecondPress = (same?: (el: Element) => boolean): void =>
  eatAnswerTwin((e: Press) => {
    const c = controlAt(e.target)
    return !on || (!!c && c !== last.on && stoodThere(last, c, e)) || (!!same && e.target instanceof Element && same(e.target))
  })
/** KEEP EDITING BRINGS HIS FORM BACK INTO SIGHT (31 Dec 26, [FIRST-ADMIN-WALK-LEADS] (45)): asked by `backToHisBox` (DiscardCard.tsx), the one way every
 *  card does it, BEFORE anything moves. A press beside the card is Keep editing and presses nothing (his D3225); the page then moved under it, and
 *  the second press of a quick pair suspended or archived a man, a third deleted him. From then on quick presses are ONE RUN: one within 24 pixels and half a
 *  second of the press before it presses nothing that came there, however many there are and however far they have drifted from the first (AskCard.tsx eatAnswerTwin, `landing`). What stood there, unmoved, it presses as ever. AND THE VERY CONTROL HE PRESSED BESIDE THE CARD IS HIS WHEREVER IT STILL LIES UNDER HIS FINGER,
 *  moved a little or not, whatever it now says ("Filter · 1" reads "Filter" once Keep editing has cleared the tick that hid his row, D3492): that press only closed the card, and "a second press on it is an ordinary press ... in an input's
 *  window too, where ... a second press puts the cursor in" (his D3286): a form brought back by 15 pixels left the box he pressed under his finger, and
 *  the second press on it was lost (the plan's check, 31 Dec 26). It is known by being the same one, never by its like: another man's "Suspend" come
 *  there is not it. An answer pressed ON the card has its own rule, a third press his own
 *  (AskCard.tsx eatAnswerTwin); a key has no second half */
export const eatWhatComes = (): void => {
  const p = pressNow()
  if (!p || p.up !== null) return
  const l = lookRound(p.x, p.y, p.path[0] ?? null, N_CARD)
  eatAnswerTwin((e: Press) => {
    if (!(e.target instanceof Element)) return false
    const c = thing(e.target)
    return c === l.on || stoodThere(l, c, e)
  }, true)
}
