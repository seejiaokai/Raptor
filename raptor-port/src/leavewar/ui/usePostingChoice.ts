/* WHICH POSTING THE "POST OUT" FORM STANDS ON — one answer for the one-day window and the drag window (walk W13 of 23 Dec 26,
   P-05: both always opened on Overseas Sqn, so a man saved as Delete or SANS read "archived, account suspended" and one press
   archived him). The form opens on the choice saved on him while that posting has not run, else on Overseas Sqn (D4439).
   Read as the FORM opens, not the window: the window can stand open while the posting is saved on another page. Held from
   then on, never followed live: a SANS posting that runs at midnight under the open form must not turn into Overseas Sqn
   under his finger. A choice he has made himself is kept when he opens the form again. */
import { useState } from 'react'
import type { PostOutcome } from '../engine'
import { postingSame, postingWaiting } from '../state/store'
import { postingWouldRun } from '../sync'

/** WHEN "POST OUT" AND "POST IN" ARE DIM, one answer for both windows (his D4433, D4439): only while the form is exactly a saved
 *  posting, or nothing is picked, or there is no date. A saved posting due and not run stays lit, since a press runs it; one
 *  waiting for another admin does not, the amber line saying why. Asked as the button is drawn and again at the press: the
 *  record may have changed since. */
export function postingDim(personId: string, direction: 'in' | 'out', date: string, outcome: PostOutcome = 'none'): boolean {
  if (!date) return true
  if (direction === 'in') return postingSame(personId, 'in', date)
  return outcome === 'none' || (postingSame(personId, 'out', date, outcome) && !postingWouldRun(personId))
}

export function usePostingChoice(personId: string) {
  const opensOn = () => {
    const o: PostOutcome = postingWaiting(personId) ?? 'overseas'
    return { picked: o, opened: o, savedHere: null as PostOutcome | null }
  }
  const [choice, setChoice] = useState(opensOn)
  return {
    /** the choice he sees lit, before the day has its say (outcomewords.ts `outcomeOffered`) */
    picked: choice.picked,
    /** …and the one the form opened on or last saved: a choice counts as typed work only while it differs from this (D3613) */
    opened: choice.opened,
    /** …and the one this very window has saved while it stayed open, null until it has */
    savedHere: choice.savedHere,
    pick: (o: PostOutcome) => setChoice(c => ({ ...c, picked: o })),
    /** as the form opens */
    open: () => setChoice(c => (c.picked === c.opened ? opensOn() : c)),
    /** as a posting is saved and the window stays */
    saved: () => setChoice(c => ({ ...c, opened: c.picked, savedHere: c.picked })),
  }
}
