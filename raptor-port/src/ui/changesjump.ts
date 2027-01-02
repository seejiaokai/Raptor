/* WHERE A TAP ON A LINE OF THE CHANGES WINDOW TAKES THE SCHEDULE — moved whole, word for word, out of ui/ChangesWindow.tsx
   (3 Nov 26 — React Doctor's only-export-components: the window's file hands out its parts alone, so it can be swapped in
   place while the app is being built). The window asks it for every line (may it go, and where); the tests ask it too. */
import { DAYS } from '../engine/data'
import { INPUTS, inpById, inpId, inputCoversDate, idsOf, holds, listedUnavail, inputsFor } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { lineGoes, lineIds } from '../engine/lineinput'
import { posKey } from '../engine/rowids'
import { standsOn } from '../engine/overlay'
import { ELOG, rowTouches, type ELogRow } from '../engine/editlog'
import type { CLine } from './changesmodel'

/* WHERE ONE PERSON'S PART OF AN INPUT IS NOW: the input itself while it holds them; else every record that a step which put
   them in or took them out ALSO FILED under them, of the kind and title the input then had, each followed the same way by its id.
   Read off the change history, the one place a cut is recorded: one step writes "taken out" under the shared input and the
   filing of the person's own under that person. NEVER by the moment of filing (`at`), which inputs filed together, and the
   earlier pieces of one leave, all carry — the first fix guessed by it and landed on another input of theirs.
   No line's words are read: a line about an input with no `one`, no mark (`fld`) and no from → to is its filing or its
   delete (state/changelines.ts; the Leave War's "approved" line too, with its `iids`), and a deleted record is not in
   INPUTS. The kind keeps out the sick leave that did the cutting, the title another input of the kind cut in the same step. A line with no step ties nothing: no part. */
function partsNow(iid: string, man: string, filings: Filings, seen: Set<string> = new Set()): any[] {
  if (seen.has(iid)) return []
  seen.add(iid)
  const rec: any = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === iid)
  if (rec && holds(rec, man)) return [rec]
  const out = new Set<any>()
  for (const [step, was] of filings.moved.get(two(iid, man)) || []) for (const r of filings.filed.get(two(step, man)) || []) {
    if (what(r) !== was) continue
    for (const id of lineIds(r)) if (id !== iid) for (const x of partsNow(id, man, filings, seen)) out.add(x)
  }
  return [...out]
}
/* THE HISTORY SORTED ONCE FOR IT, not walked for every line. `moved`: an input and a person → each step that put them in or
   took them out, with the kind and title the input had then. `filed`: a step and a person → the lines of what it filed (or deleted)
   under them. */
type Filings = { moved: Map<string, Map<string, string>>; filed: Map<string, ELogRow[]> }
const two = (a: string, b: string) => `${a}␟${b}`
/* what the input was then: its kind and its title (the waiting list ties a person's part to the step that made it by the same — ui/pendlist.ts partGone) */
export const what = (r: ELogRow) => two(String(r.itype || ''), String(r.iname || ''))
function sortFilings(): Filings {
  const v: Filings = { moved: new Map(), filed: new Map() }
  for (const r of ELOG.rows) {
    if (!r.step || !r.sub) continue
    if ((r as any).one) {
      if (!r.iid) continue
      const k = two(r.iid, r.sub), m = v.moved.get(k) || new Map<string, string>()
      v.moved.set(k, m.set(r.step, what(r)))
    } else if (r.sect === 'abs' && !r.fld && !r.from && !r.to) {
      const k = two(r.step, r.sub), l = v.filed.get(k)
      if (l) l.push(r); else v.filed.set(k, [r])
    }
  }
  return v
}
/* WHAT ONE DRAW OF THE WINDOW HAS READ (docs/performance.md Part 1): it asks jumpOf of every line, up to 2,000 of them, so
   it hands each the same reader — the history sorted once, and a person's part of one input found once, however many lines
   are about it. Made afresh for each draw and never kept, so it cannot answer for a schedule since changed. Nothing is
   read until a line about a person no longer in its input asks. */
export type PartReader = (iid: string, man: string) => any[]
export function partReader(): PartReader {
  let filings: Filings | null = null
  const found = new Map<string, any[]>()
  return (iid, man) => {
    const k = two(iid, man); let v = found.get(k)
    if (!v) found.set(k, v = partsNow(iid, man, filings ??= sortFilings()))
    return v
  }
}

/* where a tap on a line takes the schedule, and on which day of the loaded week — null when it has nowhere to go */
export function jumpOf(l: CLine, days: string[], pick: string | null, partsOf: PartReader = partReader()): { keys: string[]; di: number } | null {
  const inWeek = (d: string | null | undefined) => d != null && days.includes(d)
  if (l.iid) {
    const row: any = l.rows && l.rows[0] ? l.rows[0] : l   // the history's own row: its man, its squadron, its days
    /* A LINE ABOUT ONE MAN (the history files it under him — `one`, `sub`) WHO IS NO LONGER IN IT ([CUT-INPUT-AL-MARK], 24 Dec 26 —
       Fable's redesign, the first fix having failed). Cut out of a shared input — a box typed on their own row, sick leave — a person
       stands in an input of their own, and the line "Hex · … · taken out" is filed under the one they left: the tap fell back to its
       first row, someone whose row neither changed nor wears a mark (his D4498). It goes to where that person's part is now (partsNow,
       above), whatever was done to it since and whether or not the shared input still stands — but only on a day the LINE is about, by
       the window's own test (rowTouches), the day looked at first, and only where the part is on the schedule in view that day
       (inputsFor of UNIT). With no part standing there, under Unavailable no row is theirs and the line is no button; on the programme
       or under Personal Inputs the shared input is one row for everyone, and the line still goes to it. (A line about an input the
       person IS in still follows it, below.) */
    const man = row.one ? String(row.sub || '') : ''
    let part: { inp: any; day: string } | null = null
    if (man) {
      const named: any[] = lineIds(row).map(id => inpById(id)).filter(Boolean)
      if (!named.some(x => holds(x, man))) {
        const parts = partsOf(l.iid, man)
        /* (on the programme too: his row stays in the week of the squadron he has left until its scheduler takes it off, and opens nothing there, D2243) */
        const stands = (x: any, d: number) => { const D: any = DAYS[d]; return !!(D && D.dt) && inputsFor(UNIT, D.dt, [x]).length > 0 && inputCoversDate(x, D.dt) }
        const about = new Set([...days.keys()].filter(d => rowTouches(row, days[d]!)))
        for (const d of [pick ? days.indexOf(pick) : -1, ...about]) {
          /* two of theirs on the day, both filed by the step (deleted while in two shared duties): nothing says which, so none */
          const on = about.has(d) ? parts.filter(x => stands(x, d)) : []
          if (on.length === 1) { part = { inp: on[0], day: days[d]! }; break }
        }
        if (!part && named.every(x => listedUnavail(x))) return null
      }
    }
    /* WHERE THE LINE LEADS, AND THE DAY IT LANDS ON (engine/lineinput.ts lineGoes — one answer, the input and the day together, never
       chosen here): one line may name days several inputs hold, and read by its first id alone Friday's line opened Tuesday's
       leave, and Ranger's old line the leave he had since handed to Hunter. None there now: the line is listed, not a button */
    const go = part ?? lineGoes(row, days, pick)
    if (!go) return null
    const inp: any = go.inp, iid = String(inpId(inp))
    const keys: string[] = []
    /* an accepted request: its row on the programme first (Astra DP-08), then its row under Unavailable. Its STANDING row
       only — a dead kept row (a version's row on a day the request no longer covers, D363) carries its id but is not its
       row, and a line never goes there ([DB-READINESS] phase 6 (c), the FULL check: Astra's scenario design §3 C) */
    /* …and a line about ONE man (the history files it under him — `one`, `sub`) goes to HIS place on that row first, the
       row's name box after it: the tap on "Tally · Range brief · added" lit the first man on the row (the one-rule job's
       walk, share C, C11 — 12 Oct 26) */
    DAYS.forEach((d: any, di: number) => { const g = standsOn(d, iid, inp); const ri = g ? (d.ground || []).indexOf(g) : -1; if (ri < 0) return
      const n = man && g.who !== man ? (g.more || []).indexOf(man) : -1
      if (n >= 0) keys.push(`g:${di}.${ri}.x${n}`)
      keys.push(`g:${di}.${ri}`) })
    /* THE DAY IT GOES TO IS THE DAY THAT ANSWERED: its row is drawn there now, under Unavailable or Personal Inputs. A programme row adds two
       days: the day looked at, where that row stands, and, the input on no day of this week that is the squadron's, the first day
       its row stands on. Drawn on no day of this week, the line is listed, not a button (Fable's final read, F5) */
    const rowOn = (i: number) => i >= 0 && i < days.length && !!standsOn((DAYS as any)[i], iid, inp)
    const pi = part ? days.indexOf(part.day) : pick ? days.indexOf(pick) : -1   // (his own part: the day it was found on)
    const di = rowOn(pi) ? pi : go.day ? days.indexOf(go.day) : days.findIndex((_, i) => rowOn(i))
    if (di < 0 || !(DAYS as any)[di]) return null
    /* one man's row of an input that holds several is named with him (engine/keys.ts iuParts) — the line's own man */
    /* (HIS NAME IS ON THE LINE'S ROW — the window's own line carries no `sub` (ui/changesmodel.ts CLine); the change
       history files a line about one man put in or taken out under him, and a line about the input under its first to
       join (state/changelines.ts). Read off the line alone, the tap went to the bare `iu:<iid>` and fell back to the
       FIRST row of an absence filed for several — the one-rule job's walk, share J, J2, 12 Oct 26.) */
    { const sub = String((l as any).sub || row.sub || ''); if (sub && idsOf(inp).length > 1 && holds(inp, sub)) keys.push(`iu:${iid}~${sub}`) }
    keys.push(`iu:${iid}`)
    return { keys, di }
  }
  if (!l.key || !inWeek(l.date)) return null
  const pk = posKey(l.key, DAYS)
  return { keys: [String(pk == null ? l.key : pk)], di: days.indexOf(l.date!) }
}
