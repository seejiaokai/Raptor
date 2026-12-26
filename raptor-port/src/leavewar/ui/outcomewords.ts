/* THE POSTING'S ONE LINE — what the chosen outcome does on the date (OutcomeChips.tsx's head comment says the row and its
   rulings), moved here so that file exports only its component (React's quick reload keeps a component's state only in a
   file of components). */
import type { Person, PostOutcome } from '../engine'
import { PEOPLE, sansAheadFrom, sansOn } from '../../engine/people'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* "14 Oct" — the approved line's own date voice */
const dayMon = (iso: string): string => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}` : '')
/* THE ONE LINE — what the chosen outcome does on the date (D300's words, the approved picture); '' with no date */
export function outcomeLine(outcome: PostOutcome, poDate: string, hasAccount: boolean): string {
  const day = dayMon(poDate)
  if (!day) return ''
  switch (outcome) {
    /* "archived", no longer "archived on Quals": Quals lost its archive to Admin → Users (D310, [ONE-DOOR]) */
    case 'overseas': return `On ${day}: archived${hasAccount ? ', account suspended' : ''}.`
    /* his D1105 (21 Oct 26 — "Perhaps it should show auto delete", then "A"): the Delete says the app does it by itself
       on the date; the button stays "Delete" (D298) — [PO-AUTO-DELETE-WORDS] */
    case 'delete': return `On ${day} the app deletes him automatically${hasAccount ? ', with his account' : ''}. Days he flew keep his puck.`
    case 'sans': return `On ${day}: becomes SANS.`
    default: return `On ${day}: off the manpower, nothing else.`
  }
}
/** No SANS choice for him on a posting from this day: ground crew (D1709), or a man SANS on that day already (his D2163) —
 *  by a tick, or by a posting that has run, asked of the day by the app's own dated questions. A day that is SANS only by a
 *  posting NOT YET RUN keeps the choice: the posting being made replaces that one, so without it a waiting SANS posting
 *  moved a day later was saved as one of no kind, and he never became SANS.
 *  `stored` is what the posting on him now IS: one that is SANS keeps its chip, or his sheet would show none lit. */
export const noSansFrom = (p: Pick<Person, 'id' | 'pers'> | null | undefined, day: string, stored?: PostOutcome | null): boolean =>
  !!p && (!!p.pers || (stored !== 'sans' && sansOn(p.id, day) && !sansAheadFrom(PEOPLE[p.id], day)))
/** What a new posting IS, of what was picked: a SANS no longer offered — the date moved, he was ticked SANS on Quals with the
 *  window open, or his SANS posting ran at midnight — is NO choice: no chip lit, no line, "Post out" dim until he chooses, and
 *  never on to Overseas Sqn, which would archive him (his D4439). It is his pick again the moment it is offered again.
 *  Worked out on every drawing, so the lit chip, the line, the warnings and the save can never tell two stories. */
export const outcomeOffered = (picked: PostOutcome, noSans: boolean): PostOutcome => (picked === 'sans' && noSans ? 'none' : picked)
