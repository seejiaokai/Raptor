/* WHICH REFUSED BIDS A LEAVE TAPPED IN A BID WINDOW WOULD REPLACE — the one store question behind the window's one-line
   note (round 15 of [LW-UNDO-LANDING-GAPS], step 5; his D4069, D4090, D4097: his leave clears his whole refused bid on
   each day their hours overlap, by every door, even where a Delete posting leaves the new bid pending; the plan
   `docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md` §4).

   TWO STEPS, EACH THE WRITE'S OWN (the plan's §4, "only days the leave can really reach count" — Astra's read, 7):
   1. the days the leave can really reach — `bidLanding` (state/store.ts), the very body `setCell` writes through, and so
      what `setCellRange`, `setCells` and `placeApproved` ask of each day: a day holding leave or a medical the war takes no
      leave over is skipped (D3038), as is a day not his to change and a day now another squadron's;
   2. on each day reached, `wouldClear` (engine/warrecs.ts) — the helper both seats of the rule settle by — for the hours
      the new leave takes.
   So the note can never promise a replacement the write would not make. It reads; it writes nothing.

   Kept out of store.ts (its only need of it is `bidLanding` and `recordsAt`), and out of the windows, which only ask. */
import { formatCell, LEAVE_TYPES, requestWin, wouldClear, type Portion, type RequestRec } from '../engine'
import { bidLanding, recordsAt } from './store'

export interface RefusedHit { personId: string; date: string; rec: RequestRec }

/** The refused bids a leave placed on these days would replace — one entry a bid a day, in the order of the cells.
 *  `portion`: the window's Duration now lit. `code`: the leave tapped (its cell code, half included), once one is — before
 *  a tap the answer is for ANY of the eight leaves, since the note stands before he picks one. */
export function refusedToClear(cells: readonly { personId: string; date: string }[], portion: Portion, code?: string): RefusedHit[] {
  const codes = code ? [code] : LEAVE_TYPES.map(t => formatCell({ type: t.type, portion }))
  const out: RefusedHit[] = []
  for (const { personId, date } of cells) {
    /* (a day holding no refused bid has nothing to replace: not asked — a drag may hold hundreds of days) */
    if (!recordsAt(personId, date).some(r => r.kind === 'request' && r.state === 'refused')) continue
    const seen = new Set<string>()
    for (const c of codes) {
      const landing = bidLanding(personId, date, c)
      if (!landing) continue
      for (const rec of wouldClear(landing.list, [requestWin(landing.clean)])) {
        if (seen.has(rec.id)) continue
        seen.add(rec.id)
        out.push({ personId, date, rec })
      }
    }
  }
  return out
}
