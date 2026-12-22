/* WHAT THE BID WINDOWS HAND THE NOTE'S WORDS (round 15, step 5): the store's answer — which refused bids a leave placed on
   these days would replace (`state/refusednote.ts refusedToClear`: the days the leave can really reach, then `wouldClear`)
   — with what the words need of each: whose it is, the refused leave it is a day of (its run: one bid of several days,
   the store's own `bidRun`, as its "till" date reads it), and whether it holds a remark or files (D4097: none carry
   over). Reads only; the words are `refusedwords.ts`'s. */
import type { Portion } from '../engine'
import { refusedToClear } from '../state/refusednote'
import { bidRun } from '../state/store'
import type { ReplacedBid } from './refusedwords'

/** The refused bids a leave of this Duration — or, once one is tapped, of this code — would replace on these days. */
export function replacedBids(cells: readonly { personId: string; date: string }[], portion: Portion, callsign: (personId: string) => string, code?: string): ReplacedBid[] {
  return refusedToClear(cells, portion, code).map(({ personId, date, rec }) => {
    const run = bidRun(personId, date, rec)
    return { callsign: callsign(personId), date, code: rec.code, runFrom: run[0]!.date, runTo: run.at(-1)!.date, hasRemarks: !!String(rec.remarks ?? '').trim(), files: (rec.docIds ?? []).length }
  })
}
