/* WHAT A LINE OF THE CHANGE HISTORY WAS ABOUT, AND WHERE IT LEADS NOW (round 15's history redesign, 23 Dec 26).

   A line about an absence is about a MAN'S DAYS (`sub`, and the runs engine/editlog.ts lineRuns reads). One line may name days
   that several inputs hold (two separate leaves re-worded in one press), and an input a line once named may since have been
   handed to somebody else or moved to other days. Seven readers each opened "the line's input" by its first id, so Friday's
   line opened Tuesday's leave, and Ranger's old remark was headed Hunter once the leave was his. The two questions are
   different and have an answer each, here, for every reader:

   · `lineInputOn` — WHERE IT LEADS: the input that is there now, holds the line's man and covers the day looked at. Often there
     is none (the leave was deleted, sent back to a bid, moved on, handed over), and none is a right answer: the line is
     read, not pressed. It never settles for another input the line happens to name, nor for one on another day.
   · `lineItem` — WHOSE AND WHAT IT WAS, for the item it stands under and that item's title: the line's own record where the
     input is no longer that man's, whatever has become of the input since. */
import { holds, inpById, inputSpanIso } from './inputs'
import { PEOPLE } from './people'
import { lineReaches, lineRuns, type LineDays } from './editlog'

export type LineOf = LineDays & { iid?: string; iids?: readonly string[]; sub?: string; one?: unknown }
/** every input the line names, the first day's first */
export const lineIds = (r: LineOf): string[] => [...new Set([...(r.iid ? [r.iid] : []), ...(r.iids ?? [])])]
/** does the line name this input at all (by any of its ids)? */
export const lineNames = (r: LineOf, iid: string): boolean => r.iid === iid || (r.iids ?? []).includes(iid)
/** is the line about ONE man's part, not about everyone in the input: he was put in or taken out (`one`), or it is about his
 *  days across several inputs. On an input shared by several, such a line is on his row alone. */
export const lineIsOneMans = (r: LineOf): boolean => !!r.one || lineIds(r).length > 1
/* is this input still the line's man's? A man put in or taken out (`one`) is a line about the INPUT, which it stays; and a man
   the roster does not have is not asked for */
const isHis = (r: LineOf, x: any): boolean => !!r.one || !r.sub || !(PEOPLE as any)[r.sub] || holds(x, r.sub)

export function lineInputOn(r: LineOf, iso?: string | null): any | null {
  const his = lineIds(r).map(id => inpById(id) as any).filter(x => x && isHis(r, x))
  const covers = (x: any, a: string, b: string) => { const sp = inputSpanIso(x); return !!sp && sp[0] <= b && a <= sp[1] }
  if (iso && lineReaches(r, iso)) return his.find(x => covers(x, iso, iso)) ?? null
  /* no day asked, or a day the line LEFT: it leads to the days it says it reached; a line of one input, to where that is now */
  const to = lineRuns(r).now
  return his.find(x => to.some(([a, b]) => covers(x, a, b))) ?? (lineIds(r).length === 1 ? his[0] : null) ?? null
}
/** the item a line stands under on a day: its id (an input's, or that input's while it was this man's), and the input as it is
 *  now where it is still what the line was about — null, the line's own record (`sub`, `itype`, `iname`) names it */
export function lineItem(r: LineOf, iso?: string | null): { id: string; inp: any | null } {
  const ids = lineIds(r), here = lineInputOn(r, iso)
  if (here) return { id: String(here.iid), inp: here }
  const own: any = ids.length === 1 ? inpById(ids[0]) : null
  if (!own) return { id: ids[0] ?? '', inp: null }
  return isHis(r, own) ? { id: ids[0]!, inp: own } : { id: `${ids[0]}~${r.sub}`, inp: null }
}
