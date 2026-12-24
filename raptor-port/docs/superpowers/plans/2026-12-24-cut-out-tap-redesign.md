# The tap on a history line about a cut-out person: the redesign (24 Dec 26, chat 569, [CUT-INPUT-AL-MARK])

By a fresh Fable, after the first fix failed (D4340). Built as written, with three departures agreed by the host: the title is matched too and two parts on one day mean plain text (below, "Corrected"), the bound of eight records is dropped, and the history is sorted once a draw (`partReader`). The plan it belongs to: `2026-12-24-shared-input-mark-plan.md`.

REDESIGN

## The true cause

No input says which input it was cut from, and the first fix guessed it from `at`. `at` is one clock reading per command and every copy keeps it, so inputs filed together and the earlier pieces of one leave all carry it (F1). The search also demanded the shape the piece had on the day of the cut: one person (F2), beside a shared input still alive (F4). The cut is already recorded exactly, in the history the tapped line belongs to: one step writes "taken out" under the shared input and the filing of the person's own record under that person, and each line carries its `step`, saved and read back.

## The design

One file, `src/ui/changesjump.ts`. No new stored field. `at` is no longer read there.

**1. A new private function above `jumpOf`** (import `ELOG`, `rowTouches` from `../engine/editlog`):

```ts
/* one person's part of an input, as it stands now: the input while it holds them; else every record that a step which
   put them in or took them out ALSO FILED under them, of the kind it then had, each followed the same way */
function partsNow(iid: string, man: string, seen: Set<string> = new Set()): any[] {
  if (seen.has(iid) || seen.size >= 8) return []
  seen.add(iid)
  const rec: any = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === iid)
  if (rec && holds(rec, man)) return [rec]
  const kindAt = new Map<string, string>()
  for (const r of ELOG.rows) if (r.step && r.iid === iid && (r as any).one && r.sub === man) kindAt.set(r.step, String(r.itype || ''))
  const out: any[] = []
  if (!kindAt.size) return out
  for (const r of ELOG.rows) {
    if (!r.step || !kindAt.has(r.step) || r.sect !== 'abs' || r.sub !== man || (r as any).one || r.fld || r.from || r.to
      || String(r.itype || '') !== kindAt.get(r.step)) continue
    for (const id of r.iids || (r.iid ? [r.iid] : [])) if (id !== iid) for (const x of partsNow(id, man, seen)) if (!out.includes(x)) out.push(x)
  }
  return out
}
```

It never reads a line's words. An input's line with no `one`, no `fld` and no from → to is its filing or its delete (`state/changelines.ts`; the Leave War's "approved" line has the same shape, with `iids`), and a deleted record is not in `INPUTS`. The kind test keeps out the sick leave that did the cutting. No cutting door changes the kind.

**2. In `jumpOf`**, remove `if (!inp) return null` from under the lookup, and replace the whole `if (man && !holds(inp, man)) { … }` block with:

```ts
if (man && !(inp && holds(inp, man))) {
  const row0: any = l.rows[0]
  const parts = partsNow(l.iid, man)
  const stands = (x: any, d: number) => { const D: any = DAYS[d]; return !!D && (!!standsOn(D, x.iid, x) || (!!D.dt && inputsFor(UNIT, D.dt).includes(x) && inputCoversDate(x, D.dt))) }
  const about = [...days.keys()].filter(d => rowTouches(row0, days[d]!))
  for (const d of [di0, ...about]) {
    const own = about.includes(d) ? parts.find(x => stands(x, d)) : null
    if (own) return jumpOf({ ...l, iid: String(own.iid) }, days, days[d]!)
  }
  if (!inp || listedUnavail(inp)) return null
}
if (!inp) return null
```

`about` is the days the line is about, by the window's own test. The inner call takes the unchanged path: it names `iu:<id>~<person>` where the record holds several, and returns the day handed in. Lines not marked `one` behave as before.

Yours to confirm: only the cut-out landing keeps to the line's days. An input's own line still follows the input to any day (the older reading in `jumpOf`).

**3. Words.** Rewrite that block's comment and the sentence in `docs/ui-contracts.md` (about line 12207) to say what the table says. Add `partsNow` to the `changesjump.ts` row of `docs/file-map.md`.

## The cases

"Read" in the middle column means reasoned from the code, not run.

| State now | A tap on "Hex · … · taken out", or an older "· added" | Why |
|---|---|---|
| Hex still in the input: never left, put back, or the cut undone | Hex's row in it | The input holds them; the unchanged path |
| Cut out by a box on their row, or the Leave War remark on their cell | Their own input's row | The step that took them out filed it under them |
| Cut by sick leave in the middle of a shared leave | The part standing on the day looked at; on the sick day itself, a part on another day of the line; never the sick leave | Both parts were filed in that step, of the leave's kind; the sick leave is another kind |
| Own input since shared with someone (F2) | Their row in it, named with them | Followed by its id, whatever its shape |
| Cut out again from that input | The newest input of their own | The same rule, applied from the input they went to |
| The shared input deleted since (F4) | Their own row | The history is asked, not the shared input |
| Taken out through the window; two duties filed in one go; the halves of a leave cut by sick leave (F1) | Plain text | That step filed nothing under them |
| A second input of theirs, same kind and day, filed apart | Plain text, never that input | Another step filed it |
| Own input deleted | Plain text | No row is left |
| Own input moved off every day the line is about | Plain text | Never a day the line does not cover |
| Own input re-dated wider, re-typed, its words changed | Their row, on a day the line is about, the day looked at first | Followed by its id |
| Own leave extended by a later Leave War approval (keeps its id, takes a new `at`) | Their row (read) | The id, not `at` |
| Own leave joined into an earlier neighbour, re-filed by a war move, or its later part cut off by another sick leave | The part that kept the id, on a day of the line; else plain text (read) | The history ties only the step of the cut |
| Shared input on the Ground Programme or under Personal Inputs, no part of their own | The input's one row | Everyone shares it; unchanged |
| Cut out, then the shared input sent to the Ground Programme | Their own row | As the second row |
| Undo of the cut, then Redo | Their row in the shared input, then their own input again | Undo puts them back; Redo restores the record under its id |
| After a reload | The same | Each line's step is saved and read back |
| Another week loaded | The day of that week the line and their part share | The days are the loaded week's |
| Another squadron in view | Plain text; back home it works again | That squadron's day does not hold the input |
| The person deleted or posted out, their past part cut off by it | That part, on a day of the line before the cutoff (read) | The delete's step filed it |
| A line with no step, or its sister line no longer in the list | Plain text | Nothing ties it |
| A line filed under the person's own input: live, or since deleted or joined into another | Its row, or plain text | Unchanged |

## One shared helper: no

`pendlist.ts inputWords` and `frozenInputMatch` 3b ask a different question: is a one-person record, with no twin in a published day's stored copy, a piece or a fresh filing. Their answer feeds the count and the signatures, so it must come from the records alone; the history is capped at 2,000 lines, kept per squadron, and can be cleared. They stay as they are. For another job: a Leave War approval that extends a leave re-stamps `at` (`leavewar/sync.ts`), so a real piece then reads there as a fresh filing.

## What it cannot tell apart, and what it does then

- **Corrected 24 Dec 26, the last code read:** a person's delete is a second and more ordinary route: it cuts them out of every shared input over the day in one step. So the title is matched as well as the kind, and where two parts of theirs still stand on the day the line is plain text, never the first of them. The paragraph below is as first written.
- **Two known limits left in, the closing read, 24 Dec 26 (both rare, neither lands on another person's row; [CUT-OUT-TAP-LIMITS]):** deleted while in two shared duties that nothing tells apart, and one of the two parts deleted or moved off since: the line can open the other part. Cut out of one input twice, added back between: both lines are plain text though both inputs stand.
- **Two records of one kind filed under the person by the step that took them out.** One route, by reading: a morning and an afternoon leave held as two inputs over the same days, one shared, both cut in the middle by one sick leave. The tap takes the first that stands on the day, perhaps the other leave's.
- **Their own input after the cut is followed by its id only.** A new id is not followed: the later part when another sick leave cuts it, a war move's re-file, a leave joined into an earlier neighbour. The tap goes to the part that kept the id, on another day of the line, else plain text, though a row of that leave may stand.
- **No step to read:** a line kept before 11 Dec 26, the sister line trimmed past the cap or filed in the other squadron's history, the history cleared. Plain text.
- **Unchanged, outside this job:** a line about the whole input (not `one`) still goes to the input's first row.

## The tests to write

In `src/ui/sharedinputmark.test.tsx`, beside the first fix's four, which stay. The test world's clock stands still, so every record in a test carries one `at`: those four could not see F1, and tests 5 and 7 are red only because of it.

Fail on `effff5da45`, each run there:
1. Own input since shared with Drifter: lands on `<own>~<Hex>`. Before: no button.
2. Shared input deleted after the cut: lands on the own input. Before: no button.
3. A leave cut in two by sick leave, Monday's half shared, Hex taken out through the window: no button, Monday and week view. Before: Wednesday's half.
4. Two duties filed in one go (`fileStraight`), Monday's shared, Hex taken out: no button. Before: Thursday's duty.
5. Sick leave in the middle of a shared leave, the sick day looked at: Monday's part. Before: the sick leave itself.
6. Own input moved to Friday: no button, Wednesday and week view. Before: Friday.
7. Taken out through the window, then a second duty of Hex's own filed that day: no button. Before: that duty.

Pins, passing before and after: cut out again from the own input once shared; Undo then Redo; a reload (empty `ELOG.rows`, `elogLoad()`); taken out, put back, then cut; the next week; another squadron in view; the shared input on the Ground Programme; cut, then the shared input sent there; the own input re-dated wider, week view; the Leave War remark door.

## What I tried in my copy

- The design is in `D:/raptor-work/569/m2` (patch: `D:/raptor-work/569/fable-proto.patch`), with 22 cases through the real doors in `src/ui/zz-fable-jump.test.tsx`.
- With the design: 22 of 22 pass. The reader's `zz-reader2-taps` passes 5 of 5 (T1 to T3 were red), `sharedinputmark` 39 of 39, `histjump` 69 of 69, `dpfixes` 17 of 17.
- On `effff5da45`: 7 of the 22 fail, the seven above, landing where the list says.
- Not run: `unavmark.test.tsx` (the PC was held by another chat's check; it names `jumpOf` only in a comment), a type build, a browser. Read only: the delete's split, the Leave War's extend, join and move, and its "approved" line.
- Left behind in `D:/raptor-work/569`: the run outputs `fable-*.txt` and `fable2-*.txt`. `almark` was not touched.