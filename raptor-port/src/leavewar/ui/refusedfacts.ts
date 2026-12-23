/* WHAT THE BID WINDOWS HAND THE NOTE'S WORDS (round 15, step 5): the store's answer — which refused bids a leave placed on
   these days would replace (`state/refusednote.ts refusedToClear`: the days the leave can really reach, then `wouldClear`)
   — with what the words need of each: whose it is, the refused leave it is a day of (its run: one bid of several days,
   the store's own `reqRunKey`, as its "till" date reads it), and whether it holds a remark or files (D4097: none carry
   over). Reads only; the words are `refusedwords.ts`'s. */
import { addDays, type Portion, type RequestRec } from '../engine'
import { refusedToClear } from '../state/refusednote'
import { recordsAt, reqRunKey } from '../state/store'
import type { ReplacedBid } from './refusedwords'

/** the first and last day of the refused leave this day's bid belongs to */
function runOf(personId: string, date: string, rec: RequestRec): { from: string; to: string } {
  const k = reqRunKey(rec)
  const twin = (d: string) => recordsAt(personId, d).some(r => r.kind === 'request' && reqRunKey(r as RequestRec) === k)
  let from = date, to = date
  for (let d = addDays(date, -1); twin(d); d = addDays(d, -1)) from = d
  for (let d = addDays(date, 1); twin(d); d = addDays(d, 1)) to = d
  return { from, to }
}

/** The refused bids a leave of this Duration — or, once one is tapped, of this code — would replace on these days. */
export function replacedBids(cells: readonly { personId: string; date: string }[], portion: Portion, callsign: (personId: string) => string, code?: string): ReplacedBid[] {
  return refusedToClear(cells, portion, code).map(({ personId, date, rec }) => {
    const run = runOf(personId, date, rec)
    return { callsign: callsign(personId), date, code: rec.code, runFrom: run.from, runTo: run.to, hasRemarks: !!String(rec.remarks ?? '').trim(), files: (rec.docIds ?? []).length }
  })
}
