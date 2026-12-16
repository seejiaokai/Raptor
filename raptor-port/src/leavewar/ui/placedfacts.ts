/* WHO PLACED AN ENTRY AND WHO DECIDED IT — what the day's records say, read for the bid windows' "Placed · Decided" line
   (ui/PlacedLine.tsx, which has the whole story) and the day's list (ui/DayList.tsx). Kept out of PlacedLine.tsx so that
   file exports only components (React Doctor's only-export-components, D1534). */
import { recordsAt, getState } from '../state/store'
import { leaveInputsAt, rosterCallsign } from '../sync'
import { AM, PM, parseCell, warHolding, type Contrib, type RequestRec } from '../engine'
import type { MergedWar } from '../state/merge'

const csOf = (id: unknown): string => {
  if (id == null || id === '') return ''
  const s = String(id)
  return getState().people.find(p => p.id === s)?.callsign || rosterCallsign(s) || ''
}

/* `leave` — WHICH LEAVE THE LINE IS ABOUT (his D4113, D4114, D4119 — round 15, step 5): its kind, its half where it is half
   a day (even when it is the day's only entry), and its state as the grid's box draws it — the bid window's line starts
   with it; the day's list, whose lines already start with their leave, does not draw it (the agent's reading of D4114).
   `refused` — the refused bid itself, for its remark and files on the quiet line under it (D4115). */
export interface PlacedFacts {
  key: string
  leave?: { code: string; half: 'am' | 'pm' | null; fill: 'a' | 'w' | 'r' }
  refused?: RequestRec
  placed?: { who: string; at: number }
  decided?: { what: 'Approved' | 'Refused'; who: string; at?: number }
}

/** what the day's entries say of who placed and decided them — nothing where nothing is known */
export function placedFacts(personId: string, date: string): PlacedFacts[] {
  const out: PlacedFacts[] = []
  for (const r of recordsAt(personId, date)) {
    if (r.kind !== 'request') continue
    const q = r as RequestRec
    const cell = parseCell(q.code)
    const f: PlacedFacts = {
      key: q.id,
      ...(cell ? { leave: { code: cell.type, half: cell.portion === 'full' ? null : cell.portion, fill: q.state === 'refused' ? 'r' as const : 'w' as const } } : {}),
      ...(q.state === 'refused' ? { refused: q } : {}),
    }
    if (typeof q.placedAt === 'number') f.placed = { who: csOf(q.placedBy), at: q.placedAt }
    if (q.state === 'refused' && q.decidedBy) f.decided = { what: 'Refused', who: csOf(q.decidedBy), ...(typeof q.decidedAt === 'number' ? { at: q.decidedAt } : {}) }
    if (f.placed || f.decided) out.push(f)
  }
  /* an approved leave's kind and half on THIS day, as the war's view of the day reads its input (a leave of several days,
     or one cut by a medical, takes a different part of each) */
  const view = (warHolding(getState().wars, date) as MergedWar | undefined)?.views?.[personId]?.[date]
  const half = (c: Contrib): 'am' | 'pm' | null => (c.win[0] === AM[0] && c.win[1] === AM[1] ? 'am' : c.win[0] === PM[0] && c.win[1] === PM[1] ? 'pm' : null)
  for (const row of leaveInputsAt(personId, date)) {
    if (!row || !row.lw) continue
    const c = (view?.all as Contrib[] | undefined)?.find(x => x.kind === 'absence' && String(x.id) === String(row.iid))
    const f: PlacedFacts = { key: String(row.iid), ...(c ? { leave: { code: c.code, half: half(c), fill: 'a' as const } } : {}) }
    if (typeof row.lwAt === 'number') f.placed = { who: csOf(row.lwBy), at: row.lwAt }
    if (row.by != null) f.decided = { what: 'Approved', who: csOf(row.by), ...(typeof row.at === 'number' ? { at: row.at } : {}) }
    if (f.placed || f.decided) out.push(f)
  }
  return out
}
