/* ADMIN → USERS: THE SECOND HALF OF A DOUBLE PRESS PRESSES NOTHING ON WHAT CAME UNDER THE FINGER (his design lesson 51), and
   everything else as ever: what stood within its reach before the first press, and stands there still, is pressed. "Add person"
   then "Cancel" beside it, a jump then the jump beside it, a name folded then the name above it: a quick press there was eaten though
   nothing had moved (Astra's read, 29 Dec 26). Every guard on the page goes through `eatSecondPress`, never `eatAnswerTwin` itself
   (stoodthere.test.ts holds it).
   THE SAME RULE AS leavewar/ui/gridguard.ts's (`look`, `stoodThere`, `eatSecondTap`), TO BE MADE ONE WITH IT once both are live
   ([FIRST-ADMIN-WALK-LEADS] (38)). Two things are this page's own:
   - the control pressed first is spared only where its press says so (`same`: a name, a heading, a jump, by what it is, for a row
     that closes is drawn again). "Add person" stays where it was with its form emptied, and its second press answered the receipt
     with a refusal;
   - what is no control is not "what stood there": a press on the page's bare ground must not end the guard. */
import { useEffect } from 'react'
import { eatAnswerTwin } from './AskCard'

const controlAt = (n: EventTarget | null): Element | null => (n instanceof Element ? n.closest('button, a, input, select, textarea, label, summary') : null)
/* (as far as a second press may fall and still be the first's: AskCard.tsx DOUBLE_PX) */
const REACH = [-24, -16, -8, 0, 8, 16, 24]
/* the controls beside the one pressed, each with the place it had */
let beside = new Map<Element, DOMRect>()
const look = (e: PointerEvent): void => {
  if (e.isPrimary === false) return
  beside = new Map()
  if (typeof document.elementFromPoint !== 'function') return
  const pressed = controlAt(e.target)
  for (const dx of REACH) for (const dy of REACH) {
    const c = controlAt(document.elementFromPoint(e.clientX + dx, e.clientY + dy))
    if (c && c !== pressed && !beside.has(c)) beside.set(c, c.getBoundingClientRect())
  }
}
/** Listening for each press while Users is drawn. On the document: the question of the second press is asked on the window, before it, so it
 *  reads the first press's surroundings, never its own. */
export function useStoodThere(on: boolean): void {
  useEffect(() => {
    if (!on) return
    document.addEventListener('pointerdown', look, true)
    return () => { document.removeEventListener('pointerdown', look, true); beside = new Map() }
  }, [on])
}

/* (only these three: the second press may be asked of as a click, not a pointer's press) */
type Press = Pick<MouseEvent, 'target' | 'clientX' | 'clientY'>
const stoodThere = (e: Press): boolean => {
  const c = controlAt(e.target), was = c && beside.get(c)
  return !!was && e.clientX >= was.left && e.clientX <= was.right && e.clientY >= was.top && e.clientY <= was.bottom
}
/** Called by a press that takes a row, a form, a button or the page's place away: its second half presses nothing that came. `same`: is this
 *  the very thing pressed first, drawn again or not? Then it is pressed as ever. */
export const eatSecondPress = (same?: (el: Element) => boolean): void =>
  eatAnswerTwin((e: Press) => stoodThere(e) || (!!same && e.target instanceof Element && same(e.target)))
