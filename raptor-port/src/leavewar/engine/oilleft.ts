/* OIL GIVEN TO SEVERAL PEOPLE, ONE OF THEM DELETED (his D4491; the look-back's R1-3). Everyone else gets theirs, he gets it for the
   picked days before his delete alone, and one short note names who was left out. The words are the ones drawn for him on
   24 Dec 26 (docs/mock/2026-12-24-lookback-questions/, img/q1-a-* and q1-none-*; the plan's §3 holds the two-person ones). */
import { compactSpan } from './compactspan'

/** one person a grant left out: his delete's day and the picked days on or after it, in order */
export interface OilLeftOut { personId: string; callsign: string; from: string; dates: string[] }
/** what a grant that left someone out did: the days it still gave, and to how many people */
export interface OilPartGiven { left: OilLeftOut[]; gaveDates: string[]; gavePeople: string[] }

const day = (iso: string) => compactSpan(iso, iso)
const span = (dates: readonly string[]) => compactSpan(dates[0]!, dates[dates.length - 1]!)
const and = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const oneDate = (left: readonly OilLeftOut[]) => left.every(l => l.from === left[0]!.from)

/** the note under the grid, with Undo */
export function oilPartWords({ left, gaveDates, gavePeople }: OilPartGiven): string {
  const one = left[0]!
  if (left.length === 1) return gavePeople.every(id => id === one.personId)
    ? `OIL granted for ${span(gaveDates)} only. ${one.callsign} was deleted from ${day(one.from)}.`
    : `OIL granted, except to ${one.callsign} on ${span(one.dates)}. ${one.callsign} was deleted from ${day(one.from)}.`
  return `OIL granted, except to ${left.length} deleted people: ${oneDate(left)
    ? `${and(left.map(l => l.callsign))} from ${day(one.from)}`
    : left.map(l => `${l.callsign} from ${day(l.from)}`).join(', ')}`
}
/** nothing left to give: the refusal */
export function oilNoneWords(left: readonly OilLeftOut[]): string {
  const one = left[0]!
  if (left.length === 1) return `Blocked: ${one.callsign} was deleted from ${day(one.from)}. Nothing was saved. Pick only days before ${day(one.from)}.`
  const who = oneDate(left)
    ? `${and(left.map(l => l.callsign))} were deleted from ${day(one.from)}`
    : and(left.map((l, i) => (i ? `${l.callsign} from ${day(l.from)}` : `${l.callsign} was deleted from ${day(l.from)}`)))
  return `Blocked: ${who}. Nothing was saved. Pick only earlier days.`
}
