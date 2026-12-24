/* A PERSON'S OWN PART OF A SHARED INPUT, KNOWN FIRST (D4540; [DRAFT-COUNT-HANDOVER] step 2, reached only with the switch of
   unitswitch.ts on). On a published day, giving one person of a shared input hours of his own is one change, his line.
   Whether a record is such a part is a fact of where it came from: a copy of a record the day went out with, cut for one of its
   people, who has left it. It is not a fact of what the comparison happened to pair it with. So each part is recognised once,
   before anything else pairs either end: the comparison (inputs.ts frozenInputMatch, not changed by this) is run once to see what
   moved, the parts are set aside, and the same comparison is run again on what is left, as if none of them had ever stood in the
   shared input. Whatever became of that input is then its own change: it goes on, is taken off, deleted, or filed again.
   With no part on the day nothing is run again. Pure: it reads the records it is handed and saves nothing. */
import { frozenInputMatch, holds, idsOf, inpId, inpWhatKey, inpWhenKey, peopleOf, placeOf } from './inputs'

export type InputMatch = ReturnType<typeof frozenInputMatch>
type Frozen = Record<string, any>

/** not on the day at all: no record, or parked by a scheduler's Reject */
export const offDay = (r: any): boolean => !r || r.acc === 'r'
const idOf = (r: any) => String(inpId(r))
const onlyOne = (r: any) => String(idsOf(r)[0])
const less = (r: any, parts: any[]) => ({ ...r, people: peopleOf(r).filter((e: any) => !parts.some(x => onlyOne(x) === String(e.p))) })

/* each input of the published day that people were cut from, by its id, with the parts cut from it, lowest id first (never the
   order they stand in the list, so the day counts the same however it is sorted) */
function partsOf(frozen: Frozen, { diffs }: InputMatch): Map<string, any[]> {
  const moved = new Map(diffs.filter(d => d.was).map(d => [d.id, d]))
  const isGone = (id: string) => { const d = moved.get(id)!; return !d.now || d.nowId != null }
  /* he has left it: it stands without him, or no longer stands. One the comparison names nowhere still holds him. */
  const hasLeft = (id: string, p: string) => moved.has(id) && (isGone(id) || !holds(moved.get(id)!.now, p))
  /* A cut never moves the moment its input was placed at (state/inputstamp.ts), and a filing has a moment of its own. A
     record that carries none is a part only where the comparison itself takes it for one (its `cut`), which is left to it. */
  const cutFrom = (id: string, r: any) => r.at != null && Number(r.at) === Number(frozen[id].at)

  const found = new Map<string, any[]>()
  const fresh = diffs.flatMap(d => [...(d.cut || []), ...(d.now && (!d.was || d.nowId != null) ? [d.now] : [])])
    .filter(r => idsOf(r).length === 1).sort((a, b) => idOf(a) < idOf(b) ? -1 : 1)
  for (const r of fresh) {
    const from = Object.keys(frozen).filter(id => !offDay(frozen[id]) && holds(frozen[id], onlyOne(r)) && hasLeft(id, onlyOne(r)) && cutFrom(id, r)).sort()
    const id = from.find(x => frozen[x].type === r.type) ?? from[0]
    if (id != null) found.set(id, [...(found.get(id) || []), r])
  }
  /* NEVER EMPTIED. An input that is gone and whose every person has a copy of it goes on as one of the copies: the one that says
     what it said, else its first person's. So a leave of one person that carries on under a new id is that leave. */
  for (const [id, parts] of found) {
    const was = frozen[id]
    if (!isGone(id) || !idsOf(was).every((p: any) => parts.some(r => onlyOne(r) === String(p)))) continue
    const says = (r: any) => [inpWhenKey(r), inpWhatKey(r), placeOf(r)].join()
    const itself = parts.find(r => says(r) === says(was)) ?? parts.find(r => onlyOne(r) === onlyOne(was))
    if (parts.length > 1) found.set(id, parts.filter(r => r !== itself)); else found.delete(id)
  }
  return found
}

/** the comparison `match` makes, with each person's own part cut out first. An input people were cut from is told against the
    whole record the day went out with, its parts beside it (`cut`), and is named even where nothing else of it changed. */
export function matchByPart(frozen: Frozen, match: (frozen: Frozen) => InputMatch): InputMatch {
  const first = match(frozen), parts = partsOf(frozen, first)
  if (!parts.size) return first
  const rest: Frozen = { ...frozen }
  for (const [id, cut] of parts) {
    rest[id] = less(frozen[id], cut)
    for (const r of cut) rest[idOf(r)] = r     // on both sides, saying the same: nothing can be paired with it
  }
  const { diffs, same, pieces } = match(rest)
  const told = diffs.map(d => parts.has(d.id) ? { ...d, was: frozen[d.id], cut: [...parts.get(d.id)!, ...(d.cut || [])] } : d)
  for (const [id, cut] of parts) {
    if (diffs.some(d => d.id === id)) continue
    /* the others go on as they were: under its own id, or under another that says the same (the live record, for the red box on
       it; where the first comparison gave that one to a third input saying the same too, what they all say) */
    const other = same.find(([was]) => was === id)?.[1], find = (x: string) => first.diffs.find(d => d.now && idOf(d.now) === x)?.now
    told.push({ id, was: frozen[id], now: other == null ? find(id) : find(other) ?? { ...rest[id], iid: other }, cut })
  }
  return { diffs: told, same, pieces: [...(pieces || []), ...[...parts.values()].flat().map(idOf)] }
}
