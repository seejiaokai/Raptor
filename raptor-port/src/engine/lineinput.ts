/* WHAT A LINE OF THE CHANGE HISTORY WAS ABOUT, AND WHERE IT LEADS NOW (round 15's history redesign, 23 Dec 26).

   A line about an absence is about a MAN'S DAYS (`sub`, and the runs engine/editlog.ts lineRuns reads). One line may name days
   that several inputs hold (two separate leaves re-worded in one press), and an input a line once named may since have been
   handed to somebody else or moved to other days. Seven readers each opened "the line's input" by its first id, so Friday's
   line opened Tuesday's leave, and Ranger's old remark was headed Hunter once the leave was his. The two questions are
   different and have an answer each, here, for every reader:

   · `lineInputOn`, and `lineGoes` for a tap — WHERE IT LEADS: the input that is there now, holds the line's man and covers the day
     looked at, by the one question of one day (`lineInputAt`), or, asked of no day of the line's, where it follows its input. Often there
     is none (the leave was deleted, sent back to a bid, moved on, handed over), and none is a right answer: the line is
     read, not pressed. It never settles for another input the line happens to name, nor for one on another day.
   A line about an input as a WHOLE (`all`: it held several people, or ALL AVAIL) is about the input and not about the man it is
   filed under: it goes with the input while that stands on the day asked, whoever has joined or left since.
   · `lineItem` — WHOSE AND WHAT IT WAS, for the item it stands under and that item's title: the line's own record where the
     input is no longer that man's, whatever has become of the input since. */
import { holds, idsOf, inpById, inputHere, inputOnDay, inputSpanIso, inputTouches } from './inputs'
import { PEOPLE } from './people'
import { DAY_RE, homeChangesOf } from './roster'
import { lineReaches, lineRuns, rowTouches, type LineDays } from './editlog'

export type LineOf = LineDays & { iid?: string; iids?: readonly string[]; sub?: string; one?: unknown; all?: unknown; u?: string }
/** every input the line names, the first day's first */
export const lineIds = (r: LineOf): string[] => [...new Set([...(r.iid ? [r.iid] : []), ...(r.iids ?? [])])]
/** does the line name this input at all (by any of its ids)? */
export const lineNames = (r: LineOf, iid: string): boolean => r.iid === iid || (r.iids ?? []).includes(iid)
/** is the line about ONE man's part, not about everyone in the input: he was put in or taken out (`one`), or it is about his
 *  days across several inputs. On an input shared by several, such a line is on his row alone. */
export const lineIsOneMans = (r: LineOf): boolean => !r.all && (!!r.one || lineIds(r).length > 1)
/* ONE QUESTION, OF ONE DAY, ASKED OF TODAY (24 Dec 26; D2243, D4432, D2194): is this day a day of an input the line names, that is the
   line's squadron's NOW and still the line's man's (`lineInputAt`)? Nothing is asked of the past. Which day is asked, for a tap (`lineGoes`):

     a day picked that the line reached, or its input is on | that day alone: it lands there, or is no button
     the week, or a day picked that the line left           | each of the line's OWN days in the week, those it reached first: the first yes
     …and none of those says yes                            | it follows its input, to the first day of the week that is its squadron's of it

   A LINE KEPT FOR ANOTHER SQUADRON'S DAY OPENS NOTHING there: it never follows (`lineKeptForAnother`). */
const covers = (x: any, a: string, b: string): boolean => { const sp = inputSpanIso(x); return !!sp && sp[0] <= b && a <= sp[1] }
/* is this day of it another squadron's now (a day it is not on, or none asked: has the line's squadron no day of it at all)? */
const notTheirs = (r: LineOf, x: any, iso?: string | null): boolean => !!r.u && (iso && covers(x, iso, iso) ? !inputHere(x, iso, r.u) : !inputTouches(x, r.u))
/* …and is it still the line's man's? A man put in or taken out (`one`), and a change to the whole of it (`all`), are lines about the
   INPUT, which they stay; and a man the roster does not have is not asked for */
const isHis = (r: LineOf, x: any, iso?: string | null): boolean => !notTheirs(r, x, iso) && (!!r.one || !!r.all || !r.sub || !(PEOPLE as any)[r.sub] || holds(x, r.sub))
const namedBy = (r: LineOf): any[] => lineIds(r).map(id => inpById(id) as any).filter(Boolean)
const onIt = (r: LineOf, iso: string): boolean => namedBy(r).some(x => covers(x, iso, iso))

/* THE ONE QUESTION: the input the line names that is on this day, its squadron's there now and still its man's; or none */
const lineInputAt = (r: LineOf, iso: string): any | null => namedBy(r).find(x => covers(x, iso, iso) && isHis(r, x, iso)) ?? null
/* IS THE LINE KEPT FOR ANOTHER SQUADRON'S DAY: is a day it REACHED another squadron's now, by the people in this input, whether or
   not the input is still on that day (or a dead line came to life as its input left the day)? Asked where the answer can change: on
   the first day of each run, and on each day in it where one of those people changes squadron. (The roster answers for a real day alone) */
function lineKeptForAnother(r: LineOf, x: any): boolean {
  if (!r.u) return false
  return lineRuns(r).now.some(([a, b]) => DAY_RE.test(a) && DAY_RE.test(b) && [a, ...idsOf(x).flatMap((p: any) => homeChangesOf(p, a, b))].some(d => !inputOnDay(x, r.u, d)))
}
/* where a line leads when no day of its own answers: to the days it says it reached; a line of one input, to where that is now */
function lineFollows(r: LineOf): any | null {
  const his = namedBy(r).filter(x => isHis(r, x, null) && !lineKeptForAnother(r, x)), to = lineRuns(r).now
  return his.find(x => to.some(([a, b]) => covers(x, a, b))) ?? (lineIds(r).length === 1 ? his[0] : null) ?? null
}
/** WHERE IT LEADS FROM ONE DAY, for the heading it stands under (lineItem) and every reader of one day: the day's own answer where
 *  the line reached the day or an input it names is on it; from a day it left, or with none asked, where it follows its input */
export function lineInputOn(r: LineOf, iso?: string | null): any | null {
  return iso && (lineReaches(r, iso) || onIt(r, iso)) ? lineInputAt(r, iso) : lineFollows(r)
}
/** THE TAP: the input a line leads to and the day of the week on screen it lands on (`day` null: the input is on no day of this
 *  week that is the line's squadron's), or null, no button. `pick`: the day looked at; none, or one off `days`, is the week */
export function lineGoes(r: LineOf, days: readonly string[], pick?: string | null): { inp: any; day: string | null } | null {
  const at = (d: string) => { const x = lineInputAt(r, d); return x ? { inp: x, day: d } : null }
  if (pick && days.includes(pick) && (lineReaches(r, pick) || onIt(r, pick))) return at(pick)
  for (const d of [...days.filter(d => lineReaches(r, d)), ...days.filter(d => !lineReaches(r, d) && rowTouches(r, d))]) { const go = at(d); if (go) return go }
  const x = lineFollows(r)
  return x ? { inp: x, day: days.find(d => (r.u ? inputHere(x, d, r.u) : covers(x, d, d))) ?? null } : null
}
/** the item a line stands under on a day: its id (an input's, or that input's while it was this man's), and the input as it is
 *  now where it is still what the line was about — null, the line's own record (`sub`, `itype`, `iname`) names it */
export function lineItem(r: LineOf, iso?: string | null): { id: string; inp: any | null } {
  const ids = lineIds(r), here = lineInputOn(r, iso)
  if (here) return { id: String(here.iid), inp: here }
  const own: any = ids.length === 1 ? inpById(ids[0]) : null
  if (!own) return { id: ids[0] ?? '', inp: null }
  if (notTheirs(r, own, iso)) return { id: ids[0]!, inp: null }
  return isHis(r, own, iso) ? { id: ids[0]!, inp: own } : { id: `${ids[0]}~${r.sub}`, inp: null }
}
