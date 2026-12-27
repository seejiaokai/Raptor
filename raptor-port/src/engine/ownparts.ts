/* A PERSON'S OWN PART OF A SHARED INPUT, KNOWN FIRST (D4540; [DRAFT-COUNT-HANDOVER] step 2, reached only with the switch of
   unitswitch.ts on). On a published day, giving one person of a shared input hours of his own is one change, his line.
   Whether a record is such a part is a fact of where it came from: a copy of a record the day went out with, cut for one of its
   people, who has left it. It is not a fact of what the comparison happened to pair it with. So each part is recognised once,
   before anything else pairs either end: the comparison (inputs.ts frozenInputMatch, not changed by this) is run once to see what
   moved, the parts are set aside, and the same comparison is run again on what is left, as if none of them had ever stood in the
   shared input. Whatever became of that input is then its own change: it goes on, is taken off, deleted, or filed again.
   WHAT AN INPUT WITH PARTS GOES ON AS, once its own id is gone from the day, is answered here too, by its people (goesOnAs): the
   comparison knows a leave filed again by the FIRST person of each, and he who has a part of his own is set aside from the one
   and may stand in the other, so the number turned on where in the list he stood (26 Dec 26).
   With no part on the day nothing is run again. Pure: it reads the records it is handed and saves nothing. */
import { frozenInputMatch, holds, idsOf, inpId, inpWhatKey, inpWhenKey, isDownchit, peopleOf, placeOf } from './inputs'

export type InputMatch = ReturnType<typeof frozenInputMatch>
type Frozen = Record<string, any>
type Diff = InputMatch['diffs'][number]
/* the parts cut from one input, lowest id first (never the order they stand in the list, so the day counts the same however it
   is sorted); `as`: the record it goes on as under another id, where the parts themselves say it */
interface Parts { cut: any[], as?: any }

/** not on the day at all: no record, or parked by a scheduler's Reject */
export const offDay = (r: any): boolean => !r || r.acc === 'r'
const idOf = (r: any) => String(inpId(r))
const onlyOne = (r: any) => String(idsOf(r)[0])
const less = (r: any, parts: any[]) => ({ ...r, people: peopleOf(r).filter((e: any) => !parts.some(x => onlyOne(x) === String(e.p))) })
/* on the day under an id it did not go out with; gone from the day under the id it went out with */
const isNew = (d: Diff) => !!d.now && (!d.was || d.nowId != null)
const isGone = (d: Diff) => !!d.was && (!d.now || d.nowId != null)
/* what may be one input under two ids: one kind (any two of sick leave, as the comparison has it), standing in one place (asked of
   placeOf: the raw filing mark is worked out afresh for the week on screen) */
const alike = (was: any, r: any) => (was.type === r.type || (isDownchit(was.type) && isDownchit(r.type))) && placeOf(was) === placeOf(r)
/* the changes that tell the one from the other, their people aside (D4165): the times, the words */
const edits = (was: any, r: any) => Number(inpWhenKey(was) !== inpWhenKey(r)) + Number(inpWhatKey(was) !== inpWhatKey(r))

/* each input of the published day that people were cut from, by its id */
function partsOf(frozen: Frozen, { diffs, same }: InputMatch): Map<string, Parts> {
  const moved = new Map(diffs.filter(d => d.was).map(d => [d.id, d])), again = new Map(same)
  /* he has left it: it stands without him, or no longer stands by its id. One the comparison names nowhere still holds him. */
  const hasLeft = (id: string, p: string) => again.has(id) || (moved.has(id) && (isGone(moved.get(id)!) || !holds(moved.get(id)!.now, p)))
  /* A cut never moves the moment its input was placed at (state/inputstamp.ts), and a filing has a moment of its own. A
     record that carries none is a part only where the comparison itself takes it for one (its `cut`), which is left to it. */
  const cutFrom = (id: string, r: any) => r.at != null && Number(r.at) === Number(frozen[id].at)

  const found = new Map<string, Parts>()
  const fresh = diffs.flatMap(d => [...(d.cut || []), ...(isNew(d) ? [d.now] : [])])
    .filter(r => idsOf(r).length === 1).sort((a, b) => idOf(a) < idOf(b) ? -1 : 1)
  for (const r of fresh) {
    const from = Object.keys(frozen).filter(id => !offDay(frozen[id]) && holds(frozen[id], onlyOne(r)) && hasLeft(id, onlyOne(r)) && cutFrom(id, r)).sort()
    const id = from.find(x => frozen[x].type === r.type) ?? from[0]
    if (id != null) found.set(id, { cut: [...(found.get(id)?.cut || []), r] })
  }
  for (const [id, { cut }] of found) {
    const was = frozen[id], d = moved.get(id)
    /* filed again saying the same of the same people, him among them: the comparison itself says so */
    if (!d) { found.set(id, { cut, as: { ...was, iid: again.get(id) } }); continue }
    /* NEVER EMPTIED. An input that is gone and whose every person has a copy of it goes on as one of the copies: the one that
       says most nearly what it said, so that the number is the same whoever stands first, and only of two as near its first
       person's. So a leave of one person that carries on under a new id is that leave (the comparison pairs those itself).
       Where every copy has been made another kind, or stands elsewhere, each is its person's part and none is the input. */
    if (!isGone(d) || !idsOf(was).every((p: any) => cut.some(r => onlyOne(r) === String(p)))) continue
    if (cut.length === 1) { found.delete(id); continue }
    const far = (r: any) => 2 * edits(was, r) + Number(onlyOne(r) !== onlyOne(was))
    const itself = cut.filter(r => alike(was, r)).sort((q, r) => far(q) - far(r))[0]
    if (itself) found.set(id, { cut: cut.filter(r => r !== itself), as: itself })
  }
  return found
}

/* FILED AGAIN: one change beside his part (D4540, reading 3), its own times, words and people (D4165). An input with parts that is
   gone goes on as a record new to the day, of its kind and in its place, that keeps at least as many of the OTHERS as it leaves
   out: those with no part of their own, each counting alike. (One for him alone, or for him and someone new, is another of his.)
   Of several, the one the fewest changes tell from it. A record is one input: one that is nearer to another that is gone, and that
   the comparison would pair with that one (a leave with no parts, by its first person), is left to it. */
function goesOnAs({ diffs }: InputMatch, parts: Map<string, Parts>): Map<string, any> {
  const known = new Set([...parts.values()].flatMap(x => [...x.cut, x.as]))
  const came = diffs.filter(d => isNew(d) && !known.has(d.now)).map(d => d.now)
  const ways = diffs.filter(d => isGone(d) && !parts.get(d.id)?.as).flatMap(({ id, was }) => came.filter(r => alike(was, r)).flatMap(r => {
    const mine = parts.get(id), others: any[] = idsOf(less(was, mine?.cut ?? []))
    const kept = others.filter(p => holds(r, p)).length, out = others.length - kept, put = idsOf(r).filter((p: any) => !holds(was, p)).length
    const may = mine ? kept > 0 && kept >= out : !was.acc && onlyOne(was) === onlyOne(r)
    return may ? [{ id, r, n: edits(was, r) + Math.max(out, put) }] : []
  })).sort((v, w) => v.n - w.n || (v.id + idOf(v.r) < w.id + idOf(w.r) ? -1 : 1))
  const as = new Map<string, any>(), used = new Set<any>()
  for (const { id, r } of ways) if (!as.has(id) && !used.has(r)) { as.set(id, r); used.add(r) }
  return as
}

/** the comparison `match` makes, with each person's own part cut out first. An input people were cut from is told against the
    whole record the day went out with, its parts beside it (`cut`), and is named even where nothing else of it changed. */
export function matchByPart(frozen: Frozen, match: (frozen: Frozen) => InputMatch): InputMatch {
  const first = match(frozen), parts = partsOf(frozen, first)
  if (!parts.size) return first
  const again = goesOnAs(first, parts), stands = new Map(first.diffs.filter(d => d.was && !isGone(d)).map(d => [d.id, d.now]))
  const rest: Frozen = { ...frozen }, told: Diff[] = [], same: InputMatch['same'] = []
  const setAside = (r: any) => { rest[idOf(r)] = r }     // on both sides, saying the same: nothing can be paired with it
  for (const [id, { cut, as }] of parts) {
    cut.forEach(setAside)
    if (stands.has(id)) { rest[id] = less(frozen[id], cut); continue }
    /* gone, or the record it goes on as, which stands where it stood: neither id was filed or taken off (`same`) */
    const now = as ?? again.get(id) ?? null
    delete rest[id]
    if (now) { setAside(now); same.push([id, idOf(now)]) }
    told.push({ id, was: frozen[id], now, ...(now && { nowId: idOf(now) }), cut })
  }
  const second = match(rest)
  for (const d of second.diffs) told.push(parts.has(d.id) ? { ...d, was: frozen[d.id], cut: [...parts.get(d.id)!.cut, ...(d.cut || [])] } : d)
  /* the others go on under its own id as they were */
  for (const [id, { cut }] of parts) if (!told.some(d => d.id === id)) told.push({ id, was: frozen[id], now: stands.get(id), cut })
  return { diffs: told, same: [...same, ...second.same], pieces: [...(second.pieces || []), ...[...parts.values()].flatMap(x => x.cut.map(idOf))] }
}
