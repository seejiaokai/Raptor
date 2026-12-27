/* WHO MAY DO WHAT, AS FACTS (his D4590): a sign-in, its name, its role, the master mark, whether it is switched on; View or Plan of a squadron; a squadron; where it
   is; a place's name and time zone; a man's callsign. A change is an ACCESS CHANGE where one of these is not what it was, read inside the records it wrote and never off
   the command's name: a man's callsign and his Quals ticks are one record, and a Save that writes a row again with none of these moved is no access change.
   What a row merely carries is no fact (the moments, the day a right, a role or the mark began, where his history starts, a squadron's starting colour), nor is a request
   for access, nor which squadron a man is in. access-change.test.ts classes every field by hand.
   The same facts say what stands today, for the note of a change that has ended (state/undo-ended.ts, undo/notes.ts). */
import type { Change } from '../command'
import { PEOPLE } from '../engine/people'
import { outcomeOf } from '../leavewar/engine/people'
import { ACCOUNT_PFX, accountById, accountOfPid } from './accounts'
import { grantOfOn, placeById, todayIso, unitById, unitRows } from './units'
import { GRANT_PFX, PLACE_PFX, UNITPLACE_PFX, UNIT_PFX, placeIdOn } from './units-model'

export type FactKind = 'signin' | 'name' | 'role' | 'master' | 'on' | 'right' | 'squadron' | 'at' | 'place' | 'placeName' | 'placeTz' | 'callsign'
/* `of`: the account, the squadron, the place or the man; `at`: the squadron of a right, the day a squadron's place counts from */
export interface Fact { kind: FactKind; of: string; at?: string; was: unknown; is: unknown }
type Told = [kind: FactKind, of: string, value: unknown, at?: string]

/* what one image of a record says; none, the record is not there */
function told(collection: string, id: string, v: any): Told[] {
  if (!v) return []
  if (collection === 'people') return [['callsign', id, v.cs ?? null]]
  if (collection !== 'settings') return []
  const key = (pfx: string) => id.slice(pfx.length)
  if (id.startsWith(ACCOUNT_PFX)) { const a = key(ACCOUNT_PFX); return [['signin', a, String(v.pid)], ['name', a, v.name], ['role', a, v.role], ['master', a, !!v.master], ['on', a, v.on !== false]] }
  if (id.startsWith(GRANT_PFX)) return [['right', String(v.account), v.level, String(v.unit)]]
  if (id.startsWith(UNITPLACE_PFX)) return [['at', String(v.unit), String(v.place), String(v.from)]]
  if (id.startsWith(UNIT_PFX)) return [['squadron', key(UNIT_PFX), v.num]]
  if (id.startsWith(PLACE_PFX)) { const p = key(PLACE_PFX); return [['place', p, true], ['placeName', p, v.name], ['placeTz', p, v.tz]] }
  return []
}

/** what these changes, taken together, changed of who may do what; none: no access change */
export function accessFacts(changes: readonly Change[]): Fact[] {
  /* (each record from what it was before the first of them to what it is after the last: a change that joins a step may write a record again) */
  const recs = new Map<string, { c: Change; is: unknown }>()
  for (const c of changes) {
    const k = `${c.collection}~${c.id}`, r = recs.get(k), is = c.op === 'delete' ? null : c.after ?? null
    if (r) r.is = is; else recs.set(k, { c, is })
  }
  /* …and each fact over all of them: a right may leave one row and come back on another in one Save */
  const facts = new Map<string, Fact>()
  const fact = ([kind, of, , at]: Told): Fact => { const k = `${kind} ${of} ${at ?? ''}`; let f = facts.get(k); if (!f) facts.set(k, f = { kind, of, ...(at === undefined ? {} : { at }), was: null, is: null }); return f }
  for (const { c, is } of recs.values()) {
    for (const t of told(c.collection, String(c.id), c.before)) fact(t).was = t[2]
    for (const t of told(c.collection, String(c.id), is)) fact(t).is = t[2]
  }
  /* (a man added has a callsign for the first time, one taken off the roster none any more: neither is a callsign changed) */
  return [...facts.values()].filter(f => f.was !== f.is && !(f.kind === 'callsign' && (f.was == null || f.is == null)))
}

/* AN ACT ON A MAN WITH A SIGN-IN IS ONE TOO, though nothing of his sign-in moves (his D4614): archived, restored, deleted, or posted out, whatever day it counts from and
   whatever comes of him. Read off his records: his mark, or a posting out that is new or changed. A man with no sign-in may do nothing, so the same act on him is none;
   nor is a posting's date taken off again, unless it gives him back something. */
function actsOnSignIn(c: Change): boolean {
  const b: any = c.before, a: any = c.op === 'delete' ? null : c.after, posting = c.collection === 'lw.postouts' || c.collection === 'lwx.profile'
  if (!posting && c.collection !== 'people') return false
  if (posting ? !a?.to || (b?.to === a.to && outcomeOf(b) === outcomeOf(a)) : !b || (!!b.archived === !!a?.archived && !!b.deleted === !!a?.deleted)) return false
  return !!accountOfPid(String(c.id).split('@').pop())
}
/** do these changes change who may do what: what ends the Undo of the like on another squadron (undo/timeline.ts newChange) */
export const isAccessChange = (changes: readonly Change[]): boolean => accessFacts(changes).length > 0 || changes.some(actsOnSignIn)

/** the same fact as it stands today */
export function standsNow(f: Fact): unknown {
  const a = accountById(f.of), p = placeById(f.of)
  switch (f.kind) {
    case 'signin': return a ? String(a.pid) : null
    case 'name': return a?.name ?? null
    case 'role': return a?.role ?? null
    case 'master': return a ? !!a.master : null
    case 'on': return a ? a.on !== false : null
    case 'right': return a ? grantOfOn({ id: a.id, pid: String(a.pid), pidFrom: a.pidFrom }, f.at!, todayIso())?.level ?? null : null
    case 'squadron': return unitById(f.of)?.num ?? null
    case 'at': return placeIdOn(unitRows(), f.of, f.at!)
    case 'place': return p ? true : null
    case 'placeName': return p?.name ?? null
    case 'placeTz': return p?.tz ?? null
    case 'callsign': return (PEOPLE as any)[f.of]?.cs ?? null
  }
}
