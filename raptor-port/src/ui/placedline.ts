/* WHO PLACED AN ENTRY, AND WHEN — the one small-print line (the build plan
   docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.8; owner D629, 7 Oct 26: "Can u also show who placed
   that input at what time and day? A small one.").

   The record carries the four facts (state/inputstamp.ts writes them at every door that makes or changes an input):
   `by` / `at` — who filed it and when; `modBy` / `modAt` — its last change. This turns them into the line, ONE body for
   every place an entry is listed or opened (the SANS calendar's opened day first; the Inputs calendar's opened day, the
   List, the editor's foot and the document viewer take the same line with step 5; a Medical card did until owner D960,
   17 Oct 26, and carries none now — it says the period instead) — never the month's
   own cells, which have no room (D629's reading 1).

     Placed by Saber · 7 Oct 26, 14:32
     Placed by Saber for Wisp · 7 Oct 26, 14:32                         the filer is not the person it is for
     Placed by Saber · 7 Oct 26, 14:32 · changed by Ranger · 8 Oct 26, 09:10
     Placed by Saber for 4 people · 7 Oct 26, 14:32                     it holds several people

   A record that never recorded who placed it shows NO line (D56: what was saved before the stamps existed is demo
   data — it is not guessed at). A change the app made by itself (a posting that ran on its date) has a time and no
   name. The day and time are the reader's own clock's — the moment is stored once, as a moment.

   SINCE THE ONE-RULE BUILD (owner D756, 11 Oct 26 — "an input is stored as ONE record with the list of its people"; the
   plan docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.5 "By Saber") the four facts are the INPUT's: one filer
   (`by` — D724, D729, D720), one moment, one last change. Who it is for is read from its people (engine/inputs.ts
   idsOf) — a record stored before that build, with its one `person`, reads as the one-person input it is. */
import { idsOf, namedOf, placeholderOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const two = (n: number) => String(n).padStart(2, '0')
/** a stored moment as "7 Oct 26, 14:32"; '' for anything that is not one */
export function stampText(ms: unknown): string {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return ''
  const d = new Date(ms)
  return `${d.getDate()} ${MON[d.getMonth()]} ${two(d.getFullYear() % 100)}, ${two(d.getHours())}:${two(d.getMinutes())}`
}
/* a callsign, never a code: someone since taken off the roster is still on record underneath (D290) and keeps his
   name; an id nothing knows is said in words */
const nameOf = (id: unknown, people: Record<string, any>): string => {
  const p = id == null ? null : people[String(id)]
  return p && p.cs ? String(p.cs) : 'someone no longer listed'
}

/* the filer, or the last to change it, may be of another squadron than the people the screen lists (a master admin filing for 149): his name is looked for in the
   whole roster, whichever squadron's people the screen handed */
const byName = (id: unknown, people: Record<string, any>): string => nameOf(id, people[String(id)] ? people : PEOPLE)

export function placedLine(r: any, people: Record<string, any> = PEOPLE): string {
  if (!r || r.by == null || r.by === '') return ''
  const when = stampText(r.at)
  if (!when) return ''
  /* for whom: nothing where its one person filed it himself; his name where someone else did; how many where it holds
     several — the names are the card's to say (D721), and the filer may be one of them (D724) */
  const ids = idsOf(r)
  /* the PEOPLE are counted and a placeholder is said beside them — ALL AVAIL is nobody to count (D702; the wording of
     the month's bar and of ui/inputedit.tsx howMany: "for 2 people and ALL AVAIL", "for Ranger and ALL AVAIL") */
  const named = namedOf(r), ph = placeholderOf(r)
  const many = [named.length === 1 ? nameOf(named[0].p, people) : named.length ? `${named.length} people` : '', ph ? nameOf(ph.p, people) : ''].filter(Boolean).join(' and ')
  const forWhom = ids.length > 1 ? ` for ${many}`
    : ids.length === 1 && String(ids[0]) !== String(r.by) ? ` for ${nameOf(ids[0], people)}` : ''
  let out = `Placed by ${byName(r.by, people)}${forWhom} · ${when}`
  const changed = stampText(r.modAt)
  /* a record as it was filed says its last change is the filing itself — one fact, said once */
  if (changed && (r.modAt !== r.at || (r.modBy != null && String(r.modBy) !== String(r.by)))) {
    out += r.modBy != null && r.modBy !== '' ? ` · changed by ${byName(r.modBy, people)} · ${changed}` : ` · changed ${changed}`
  }
  return out
}

/** THE SHORT LINE OF AN OPENED DAY (owner D701, 9 Oct 26 — he chose drawing B of the shorter input: "Grit · 12 Jul,
 *  14:42"; D699: it shares the remark's row, so its width is what decides whether a card is two rows or three). Made
 *  FROM the full line — never written a second time — so every form of it shortens alike: "Placed by" goes, and so
 *  does the year of any moment in `year`, the year of the day that is open (a moment in another year keeps its own).
 *  The full line stays the small print's `title`, for a pointer and a screen reader; the List, the editor's foot and the
 *  document viewer keep the full line (D629); a Medical card carries none (D960). */
export function placedShort(line: string, year: number): string {
  if (!line) return ''
  return line.replace(/^Placed by /, '').replace(new RegExp(`(\\d{1,2} [A-Z][a-z]{2}) ${two(year % 100)}(?=, \\d\\d:\\d\\d)`, 'g'), '$1')
}

/** WHO FILED AN INPUT — the one answer for the line below and for the input card's "By Saber" (D720, D723, D724;
 *  ui/inputcard-model.ts): the record's `by`, one person in it or several — never whoever put a person in later (his
 *  name is on that person's own entry). `rows` is the input's record, as the list of one the screens carry. `null` for
 *  an input that never recorded one (D56) — judged as the line is: a filer with no readable moment is no filer. */
export function filerOf(rows: readonly any[]): unknown {
  const r = (rows || []).find(x => x && x.by != null && x.by !== '' && stampText(x.at))
  return r ? r.by : null
}
/** a callsign for the small print — the line's own rule for a name (someone taken off every list is said in words) */
export const filerName = (id: unknown, people: Record<string, any> = PEOPLE): string => nameOf(id, people)

/** THE LINE OF AN ENTRY AS THE SCREENS CARRY IT — a list of one record (owner D655, D629 — "Placed by Saber for 4
 *  people · 7 Oct 26, 14:32"): who filed the input, for how many, and when — the record's own `by`, `at`, `modBy` and
 *  `modAt`, said by the ordinary line above. An input is one record since the one-rule build (D756), so there is
 *  nothing to gather across records any more. */
export function placedLineOf(rows: readonly any[], people: Record<string, any> = PEOPLE): string {
  const r = (rows || []).find(Boolean)
  return r ? placedLine(r, people) : ''
}
