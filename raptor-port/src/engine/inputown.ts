/* THE WRITES TO WHO IS IN AN INPUT ([ALL-AVAIL-AS-MEMBER] step 2 (a), 12 Oct 26 — owner D756: "an input is stored as ONE
   record with the list of its people"; D759 reading 4: "a change to one man's part alone gives him an input of his own";
   the plan docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.1, §4.6).

   A WRITER'S FILE (engine/inputs-readers.test.ts): every body here is handed the RECORD — never a per-person line — and
   is called inside a command (the inputs door, state/store.ts runInputWrite), which is what saves it, checks its shape
   (inputs.ts shapeProblem) and makes it one Undo step. Nothing here asks who may: the doors do (ui/inputedit.tsx
   commitInput, ui/reqdoor.ts), through state/perms.ts.

   THE OLD SHAPE IS WRITTEN FORWARD, NEVER BACK (D759, D56): a record stored before this build carries one `person`. It
   reads as a one-person input for ever (inputs.ts peopleOf) and is rewritten with `people` the first time one of these
   bodies changes who is in it — `person`, the group fields and `leftAt` go, and what `leftAt` said about its one
   person rides his entry's `h`; the one it was first filed for is marked on his entry (`first`, his D4665, 28 Dec 26).

   `hand` AND `h` — the holding stamps a scheduler's OIL switch is read against (engine/oilev.ts
   pruneHandedOverDecisions; ui/oilmode.ts stamps a switch with the input's `hand` when it is made). `hand` counts every
   time a person is PUT IN after the filing; his entry's `h` is its value when he was put in. So a switch made about a
   man who left and was put back (`pa` < his `h`) reads as nothing, and nobody's switch moves when someone ELSE joins or
   leaves.
   …AND `leftAt` — THE HOLDING AT WHICH THE INPUT LEFT A PERSON (step 3, 12 Oct 26; the stamp the one-person hand-over has
   written since [DB-READINESS] phase 6 (a)). A man taken OUT has no entry left to carry an `h`, and where the input
   also holds ALL AVAIL he may now stand BEHIND it: a switch made about him while he was in it was then read against
   the placeholder's holding and lived on, or came back after the app had voided it — and the same people reached in
   two orders earned differently (found by the re-expressed OIL tests). So leaving is a holding of its own: `hand`
   moves on and `leftAt[him]` says where; a switch about him made before that reads as nothing, one made after it —
   about him as a man of the crowd — stands. Put back in, his entry's `h` says the same and the stamp is dropped. */
import { INPUTS, idsOf, entryOf, firstOf, holds, onlyNamed } from './inputs'
import { newId } from './newid'
import { noteRowCut, noteRowSwap } from './rowinput'
import { HOOKS } from './hooks'

/* who put a person in, and when — handed in by the door (state/inputstamp.ts reads the running command) */
export type PutStamp = { by?: string; at?: number; mod?: string }

/** The record, carrying its people. A record already in the new shape is left exactly as it is. */
export function toPeople(r: any): any {
  if (!r || Array.isArray(r.people)) return r
  const e: any = { p: r.person }
  if (r.by != null) e.by = r.by
  if (r.at != null) e.at = r.at
  /* a decision about him made before the request last left him is void (the old shape's `leftAt`) */
  const left = r.leftAt && r.person != null ? r.leftAt[String(r.person)] : null
  if (left != null) e.h = Number(left)
  /* he is the one it was first filed for, where the record says nobody was in it before him (inputs.ts firstOf): read before
     the fields that say so go */
  if (firstOf(r) != null) e.first = true
  r.people = r.person != null && r.person !== '' ? [e] : []
  delete r.person; delete r.grp; delete r.grpBy; delete r.leftAt
  return r
}
/** WHOM IT IS FIRST FILED FOR, ALONE (his D4665, 28 Dec 26) — called by the doors that FILE an input, once it holds everyone it
    is filed for: its one named person, with nobody and no ALL AVAIL or ALL beside him, is marked, and nobody else ever is.
    Never called again on the record: adding, taking out and handing over change who is in it, not who was first. */
export function markFirst(r: any): void {
  if (!r || !Array.isArray(r.people)) return
  const only = onlyNamed(r)
  r.people = r.people.map((e: any) => {
    const { first: _was, ...rest } = e
    return only != null && String(e.p) === String(only) ? { ...rest, first: true } : rest
  })
}
/* he has left: the holding moves on, and says where (above) */
const left = (r: any, p: any): void => {
  r.hand = Number(r.hand || 0) + 1
  r.leftAt = { ...(r.leftAt || {}), [String(p)]: r.hand }
}
/* he is back in: his entry's `h` carries it now */
const back = (r: any, p: any): void => {
  if (!r.leftAt || !(String(p) in r.leftAt)) return
  const { [String(p)]: _gone, ...rest } = r.leftAt
  if (Object.keys(rest).length) r.leftAt = rest; else delete r.leftAt
}
const entry = (r: any, p: any, st?: PutStamp): any => {
  const e: any = { p }
  if (st && st.by != null) e.by = st.by
  if (st && st.at != null) e.at = st.at
  if (st && st.mod != null) e.mod = st.mod
  e.h = Number(r.hand || 0)
  return e
}
/** Put a person (or a placeholder) IN — appended, the last to join. Someone already in it is not put in twice. */
export function putPerson(r: any, p: any, st?: PutStamp): boolean {
  if (!r || p == null || p === '') return false
  toPeople(r)
  if (holds(r, p)) return false
  r.hand = Number(r.hand || 0) + 1
  /* a NEW list, never a push onto the one it had: a record that still shared its list with another (below, pieceOf)
     would have put him in both */
  r.people = [...r.people, entry(r, p, st)]
  back(r, p)
  return true
}
/** Take a person OUT. The record keeps everyone else, in their order. (Taking the last one out is refused by the
 *  doors — an input with nobody is refused at the write, inputs.ts shapeProblem.) */
export function takePerson(r: any, p: any): boolean {
  if (!r || !holds(r, p)) return false
  toPeople(r)
  r.people = r.people.filter((e: any) => !(e && String(e.p) === String(p)))
  left(r, p)
  return true
}
/** One person REPLACED by another, in his place in the list: a hand-over of a one-person input, the Unavailable row's
 *  swap. The newcomer is put in under a new holding, so nothing decided about the man replaced — or about the
 *  newcomer in an earlier holding of his — carries over. */
export function swapPerson(r: any, from: any, to: any, st?: PutStamp): boolean {
  if (!r || to == null || to === '' || !holds(r, from) || holds(r, to)) return false
  toPeople(r)
  r.hand = Number(r.hand || 0) + 1
  r.people = r.people.map((e: any) => (e && String(e.p) === String(from) ? entry(r, to, st) : e))
  r.leftAt = { ...(r.leftAt || {}), [String(from)]: r.hand }
  back(r, to)
  noteRowSwap(r.iid, from, to)   // the newcomer's row is the row he took (rowinput.ts — the remembered order of a cut-out's rows)
  return true
}

/** A PIECE OF A RECORD IS A RECORD OF ITS OWN (the one-rule job's check, 12 Oct 26 — the Opus trial read, claim 2,
 *  reproduced red in leavewar/trialread.test.ts). A leave cut in two by a medical, un-approved, deleted or moved in
 *  the middle on the Leave War, and the tail or a kept segment of a split medical entry, were each made as `{ ...row }`:
 *  every piece then held the SAME list of people, and a person put into one piece was in all of them — leave on dates
 *  nobody chose, saved. So a piece takes its own copy of everything the writers here change in place: the list, each
 *  entry, the OIL answer, the holding stamps. Every other field is a plain value and is copied as it was. */
export function pieceOf(row: any): any {
  const out: any = { ...row }
  if (Array.isArray(row.people)) out.people = row.people.map((e: any) => (e && typeof e === 'object' ? { ...e } : e))
  if (row.oil && typeof row.oil === 'object') out.oil = { ...row.oil }
  if (row.leftAt && typeof row.leftAt === 'object') out.leftAt = { ...row.leftAt }
  return out
}

/** ONE MAN'S OWN INPUT. Where he is the only one in it, the input itself. Where it holds others too: a NEW record —
 *  a new id, every field of the input copied, his own entry its one person, `by` and `at` the input's — put straight
 *  beside the input in the list, with him taken out of the original. The caller then changes what it was handed: his
 *  dates, his times, his remark, his absence (the plan §4.6 — a time typed on his own Unavailable row, sick leave
 *  cutting his part of a shared leave, a posting's trim of his dates). Null where he is not in it.
 *
 *  WHERE IT IS PUT — HIS ROW STAYS WHERE IT STOOD (the shared-row walk, 25 Nov 26, walker A's A7(e); red first in
 *  ui/sharedrow-walkfinds.test.tsx). The Unavailable list is a row a man, the records in the list's order and each
 *  record's people in theirs (inputs.ts facesOf). The new record was always put AFTER the input, so the FIRST man of a
 *  shared leave dropped below the others the moment his row repainted, and the next man's row slid up into his place —
 *  under a name being dragged onto his puck, which then replaced the OTHER man. Nothing on the board re-orders itself
 *  (owner, 10 Aug 26; D735). So: the first man's own input goes BEFORE the input, anyone else's after it — the last
 *  man's row stays as well, and that much a reload keeps — and EVERY cut-out is remembered with the order the rows
 *  stood in, for the list to draw it there: a man from the middle, whom no place in the list can keep between the
 *  others, and a man cut out again from an input that is itself drawn among another's rows (rowinput.ts noteRowCut,
 *  unavailFaces — the code reads' first finding, all three readers, 25 Nov 26). */
export function ownInputOf(input: any, person: any): any {
  if (!input || !holds(input, person)) return null
  if (idsOf(input).length === 1) return input
  toPeople(input)
  const his = entryOf(input, person)
  /* his place among the people the list draws a row for (facesOf: everyone named, a placeholder too) */
  const drawn: any[] = input.people.filter((e: any) => e && e.p != null && e.p !== '')
  const k = drawn.findIndex((e: any) => String(e.p) === String(person))
  const own: any = JSON.parse(JSON.stringify(input))
  own.iid = newId('i')
  delete own.ord
  own.people = [JSON.parse(JSON.stringify(his))]
  takePerson(input, person)
  const at = (INPUTS as any[]).indexOf(input)
  if (at >= 0) (INPUTS as any[]).splice(k === 0 ? at : at + 1, 0, own); else (INPUTS as any[]).push(own)
  noteRowCut(input.iid, own.iid, drawn.map((e: any) => e.p))
  HOOKS.became(input.iid, own.iid)
  return own
}
