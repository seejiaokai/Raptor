/* THE WORDS OF THE BID WINDOWS' NOTE ABOUT A REFUSED BID A LEAVE WOULD REPLACE — the one place they are written (round 15 of
   [LW-UNDO-LANDING-GAPS], step 5). His approved drawing is `docs/mock/2026-12-15-lw-refused-note/` (D4118 — its 13
   examples, its `words.mjs`); a fresh Astra reviews these words after the build (his D4127), so they are kept as drawn:

     "A new bid replaces Ranger's refused LL"                                    a member, Whole day lit
     "An AM bid replaces Ranger's refused LL for the whole day"                  a half over a refused whole day
     "A new bid replaces Ranger's refused LL (PM)"                               a whole day over a refused half (D4119's half)
     "Placing leave replaces Ranger's refused LL"                                an admin's window (D4090: pending or approved)
     "… Its remarks and Document won't carry over."                              where the refused bid holds them (D4097, D4115)
     "A new bid replaces all 3 days of Ranger's refused LL (9–11 Feb)"           "All 3 days" of a refused leave
     "A new bid replaces Ranger's refused LL on Tue 10 Feb only"                 one day of it, or one day of a range (D4069)
     "Placing leave replaces Cinch's refused OL (PM) and Ranger's refused LL"    several people: only those whose bid goes (D4116)
     "That takes Ranger to −1 CL and replaces his refused LL. Tap CL again to go ahead."                       (D4112, D2994)
     "That takes Piston and Ranger to −1 CL each and replaces only Ranger's refused LL. Tap CL again to go ahead."

   The cases the drawing does not show are written to the same pattern and named in the build's report: an admin's half
   ("Placing AM leave …"), a half over the same refused half, some days of a refused leave ("2 days of …"), several bids'
   remarks ("Their …").

   Pure: the windows hand it what the store's question found (`state/refusednote.ts refusedToClear`) with each bid's run
   and what it holds. It reads no store and draws nothing. */
import { codeInWords, parseCell, type Portion } from '../engine'
import { compactSpan } from './bidhelpers'
import { dayLabel } from './dates'
import { balanceLabel, type BelowZero } from './belowzero'
import { figWords } from './figwords'

/** one refused bid on one day that the leave would replace */
export interface ReplacedBid {
  callsign: string
  date: string
  /** the refused bid's cell code, its half in it (`LL`, `*LL`, `LL*`) */
  code: string
  /** the first and last day of the refused leave this day belongs to (its run — one bid of several days) */
  runFrom: string
  runTo: string
  hasRemarks: boolean
  files: number
}

export interface NoteFacts {
  role: 'admin' | 'member'
  /** the Duration now lit */
  portion: Portion
  hits: readonly ReplacedBid[]
  /** how many days the window acts on */
  days: number
  /** how many people the window acts on */
  people: number
}

const list = (parts: readonly string[]): string =>
  parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] ?? ''

const nextDay = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d! + 1)).toISOString().slice(0, 10)
}

/** "Ranger's refused LL (PM) on Tue 10 Feb only" — each person's refused leave of one kind and half, and which of its
 *  days go. `whose`: how the person is named ("Ranger's", or "his" in the combined below-zero line). */
function replacedWords(f: NoteFacts, whose: (callsign: string) => string): string {
  const groups = new Map<string, ReplacedBid[]>()
  for (const h of f.hits) {
    const k = `${h.callsign}|${codeInWords(h.code)}`
    groups.set(k, [...(groups.get(k) ?? []), h])
  }
  const out: string[] = []
  for (const hs of groups.values()) {
    const first = hs[0]!
    const name = `${whose(first.callsign)} refused ${codeInWords(first.code)}`
    const days = [...new Set(hs.map(h => h.date))].sort()
    const wholeOverHalf = f.portion !== 'full' && (parseCell(first.code)?.portion ?? 'full') === 'full'
    if (days.length === 1) {
      /* one day of a longer refused leave, or the one day of a range that holds one (D4069: each day is judged alone) */
      const only = f.days > 1 || first.runFrom !== first.runTo
      out.push(only
        ? `${name} ${wholeOverHalf ? 'for the whole of' : 'on'} ${dayLabel(days[0]!)} only`
        : `${name}${wholeOverHalf ? ' for the whole day' : ''}`)
      continue
    }
    const inARow = days.every((d, i) => i === 0 || nextDay(days[i - 1]!) === d)
    const whole = inARow && hs.every(h => h.runFrom === days[0] && h.runTo === days[days.length - 1])
    const span = inARow ? compactSpan(days[0]!, days[days.length - 1]!) : days.map(d => compactSpan(d, d)).join(', ')
    out.push(`${whole ? 'all ' : ''}${days.length} days of ${name} (${span})`)
  }
  return list(out)
}

/** "Its remarks and Document won't carry over." — only what is really there (the day window's D3040), '' with nothing */
function lossWords(hits: readonly ReplacedBid[]): string {
  const remarks = hits.some(h => h.hasRemarks)
  /* a refused leave of several days is one bid with one set of files: counted once a run */
  const runs = new Map<string, number>()
  for (const h of hits) runs.set(`${h.callsign}|${h.code}|${h.runFrom}|${h.runTo}`, h.files)
  const files = [...runs.values()].reduce((a, b) => a + b, 0)
  const parts = [remarks ? 'remarks' : '', files > 1 ? 'Documents' : files ? 'Document' : ''].filter(Boolean)
  return parts.length ? `${runs.size > 1 ? 'Their' : 'Its'} ${parts.join(' and ')} won't carry over.` : ''
}

/** THE NOTE BEFORE HE TAPS A LEAVE — '' where no refused bid would be replaced. It is never a question (the plan's §4). */
export function refusedNote(f: NoteFacts): string {
  if (!f.hits.length) return ''
  const half = f.portion === 'am' ? 'AM' : f.portion === 'pm' ? 'PM' : ''
  const lead = f.role === 'admin' ? `Placing ${half ? `${half} ` : ''}leave` : half === 'AM' ? 'An AM bid' : half ? 'A PM bid' : 'A new bid'
  const loss = lossWords(f.hits)
  return `${lead} replaces ${replacedWords(f, cs => `${cs}'s`)}${loss ? `. ${loss}` : ''}`
}

/** THE ONE COMBINED LINE when the same tap also takes a balance below zero (his D4112, D2994, D4116): who goes below
 *  zero, what is replaced, and the one more tap — "That takes Ranger to −1 CL and replaces his refused LL. Tap CL again
 *  to go ahead." `code`: the leave tapped. */
export function refusedBelowZero(f: NoteFacts, below: readonly BelowZero[], code: string): string {
  const fig = (b: BelowZero) => `${figWords(b.after)} ${balanceLabel(b.counter)}`
  const same = below.length > 1 && below.every(b => fig(b) === fig(below[0]!))
  const takes = same ? `${list(below.map(b => b.callsign))} to ${fig(below[0]!)} each` : list(below.map(b => `${b.callsign} to ${fig(b)}`))
  /* the one man named is the one whose bid goes: "his", as the drawing's example 7 says it */
  const his = below.length === 1 && f.hits.every(h => h.callsign === below[0]!.callsign)
  const only = !his && new Set(f.hits.map(h => h.callsign)).size < f.people ? 'only ' : ''
  const loss = lossWords(f.hits)
  const leave = parseCell(code)?.type ?? code
  return `That takes ${takes} and replaces ${only}${replacedWords(f, cs => (his ? 'his' : `${cs}'s`))}.${loss ? ` ${loss}` : ''} Tap ${leave} again to go ahead.`
}
