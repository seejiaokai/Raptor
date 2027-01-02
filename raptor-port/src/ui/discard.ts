/* "DISCARD WHAT YOU TYPED?" — THE ONE HELPER (G1-2: his D3349, D3613, D3413; the KR plan §16.2; the G1-2 brief's Fable check
   F12). askDiscard({ forms, at }) → a promise, true for Discard. The caller hands over the forms at risk (each with its name
   for the card's second line, and how to tell it is still open) and the control pressed; the helper counts nothing,
   closes nothing and knows no door — so a door, a form's own ✕ (G1-6), an Undo (G1-4) or another row opened in its place
   (G1-5) each asks with one call. The card itself is ui/DiscardCard.tsx, drawn from the state kept here.

   ONE CARD AT A TIME: a second call answers the first "Keep editing" and drops it (a second door pressed by the keys while
   the card stands replaces it — the plan's F17, as §5 step 4's question is replaced). WHILE IT STANDS it is read again on
   every change of the store (DiscardCard): the person signed in changed, none of its forms still open, or the squadron in
   view moved under it (his midnight move, a squadron removed) → answered "Keep editing" and dropped, nothing given back. A
   sign-out or sign-in closes it too, with every other window (ui/pops.ts POPS_RESET). A plain module — no component.

   NEVER WHILE SOMETHING IS HELD DOWN ON THE PAGE (his D4980, 1 Jan 27; READING D4980: wherever the app asks it, and any key, another press or the end of a save alike): a mouse's button, a finger or a pen down as it is asked (by a key, another press, a save
   waited for; ui/holds.ts says what is) → no card, and the caller is answered as by Keep editing, so nothing closes and nothing is lost; he lets go and presses again. Else what is held went on
   acting behind the card, and each way of taking it from what held it left something half done: a calendar note moved at a later click, a person taken out of a note */
import { UNIT } from '../engine/unitview'
import { me } from '../state/perms'
import { notify } from '../state/store'
import { POPS_RESET } from './pops'
import { anyHeld } from './holds'

/** a form the card asks about: its name on the second line, whether it is still open, and where it stands on the page
 *  (for "Keep editing" — the caret's box and bringing it into view) */
export type DiscardForm = { name: string; open: () => boolean; el: () => HTMLElement | null }
export type DiscardAsk = { forms: readonly DiscardForm[]; at: HTMLElement | null }
/** `at` may be made ready only once the card is coming (a row brought into view for it): refused, the page does not move */
type DiscardAsked = Omit<DiscardAsk, 'at'> & { at: HTMLElement | null | (() => HTMLElement | null) }
/** `his`: he answered it himself. A question taken away unanswered (its menu gone, his right, a second question) is answered `false` too, and no page may move for that */
export type DiscardStanding = DiscardAsk & { answer: (go: boolean, his?: boolean) => void; his: boolean; done: Promise<boolean>; who: string | null; unit: string }

let STANDING: DiscardStanding | null = null
/** the card standing now, or null */
export const discardStanding = (): DiscardStanding | null => STANDING
/** does it hang from something inside `box`? A menu asks before it closes at a press outside itself: it would take the question with it unanswered, and the next
 *  press would be an ordinary one (D4942). The card eats such a press, but the bell's list hears a mouse's click on the window itself, and a second finger's press
 *  the card leaves to the page (D3288) */
export const discardIn = (box: Element | null): boolean => !!STANDING?.at && !!box?.contains(STANDING.at)

export function askDiscard(q: DiscardAsked): Promise<boolean> {
  if (anyHeld()) return Promise.resolve(false)
  STANDING?.answer(false)
  const at = typeof q.at === 'function' ? q.at() : q.at
  let resolve: (go: boolean) => void = () => {}
  const done = new Promise<boolean>(r => { resolve = r })
  const mine: DiscardStanding = {
    forms: q.forms, at, who: me(), unit: UNIT, done, his: false,
    answer: (go, his = false) => {
      if (STANDING !== mine) return
      mine.his = his
      STANDING = null
      notify()
      resolve(go)
    },
  }
  STANDING = mine
  notify()
  return done
}
/** the standing card no longer stands for what it asked: the person, the squadron in view, or every form gone */
export function discardStale(): boolean {
  const s = STANDING
  return !!s && (s.who !== me() || s.unit !== UNIT || !s.forms.some(f => { try { return f.open() } catch { return false } }))
}
POPS_RESET.push({ name: 'DISCARD', reset: () => { STANDING?.answer(false) } })
