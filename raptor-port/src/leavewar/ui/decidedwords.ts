/* WHAT APPROVE OR REFUSE DID OVER SEVERAL DAYS, AND WHAT IT LEFT — one sentence for the drag window and for a range picked in
   the one-day window (a range acts as a drag, D335). Moved whole out of SelectSheet.tsx when the walk of 23 Dec 26 (N-05) found
   the one-day window closing on "1 of 3 refused" without a word. */
import type { BidState } from '../engine'
import type { setBidStates, WhyOf } from '../state/store'
import { isWeekWhy, PART_CHANGED } from './blockedwords'
import type { keptByWeek } from './wordskeeper'

/** A RULES' REASON SHOWN BY ITSELF. They carry no last stop, for the sentences they are put into add one; one of two sentences ("Delete the
 *  refused LL (AM) first. Then this LL can be refused", D4510) needs it. */
export const aloneWhy = (why: string): string => (why.includes('. ') && !why.endsWith('.') ? `${why}.` : why)

export type Reasons = (why: readonly string[], by: readonly WhyOf[]) => string

export function decidedWords(res: ReturnType<typeof setBidStates>, bid: BidState, kept: ReturnType<typeof keptByWeek>, reasons: Reasons): string {
  const { decided, skipped, already, why, refused } = res
  /* (a day the damaged week kept names the week, D4273) */
  const named = (w: string) => (kept ? [...new Set(w.split('. ').map(x => (isWeekWhy(x) ? kept.words : x)))].join('. ') : w)
  /* (the sentence below gives the last stop, so a reason that brings its own, "This change could not be saved.", leaves it here) */
  const bare = (w: string) => { const x = named(w); return x.endsWith('.') ? x.slice(0, -1) : x }
  const because = () => reasons([...new Set(why.map(bare))], res.whyBy.map(w => ({ ...w, why: bare(w.why) })))
  /* an already-approved leave is said as such, never counted as a decision (AB7) */
  const was = already ? ` ${already} already approved.` : ''
  /* (what is left without a reason holds no bid to decide: a bid that stayed as it was always brings its own — store.ts stopWhy) */
  /* …the days the rules refused, with their reason — "He posted out on 1 Mar: refuse or delete it" — as Approvals says it
     (the fixes' M5, D1436); and the rest, skipped for having no bid to decide, counted apart (round 2, R2-5: the reason
     stood against every skipped day, an empty one too) */
  /* (a Refuse or a send-back the rules stopped is "not changed" — he asked for no approval: round 3, R3-3) */
  const half = res.part && !!kept
  const ruled = half ? `${PART_CHANGED}${because()}.` : refused ? `${refused} ${bid === 'approved' ? 'not approved' : 'not changed'}: ${because()}.` : ''
  const rest = skipped - refused
  const other = rest > 0 ? `${rest} skipped (no bid, or filed on the Inputs page).` : ''
  return decided === 0
    ? (skipped ? (refused ? [ruled, other].filter(Boolean).join(' ') : 'None of those could be decided — a decision needs a bid, not a leave filed on the Inputs page.') + was : `Nothing to decide —${was}`)
    : [half ? was.trim() : `${decided} decided.${was}`, ruled, other].filter(Boolean).join(' ')
}
