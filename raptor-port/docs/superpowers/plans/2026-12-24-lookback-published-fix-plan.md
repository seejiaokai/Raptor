# The published record's look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B2 of `../briefs/2026-12-22-look-back-fix-briefs.md`: six of its ten faults.
A plan alone: **no fix starts without his word.** High risk (the published record): FULL check.

**Read against** `claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked). Find functions by name.
**In this job, in order:** R2-1 (High), R2-6, R2-5, R2-10, R2-3, R2-4.
**Not in it:** R2-7, R2-8, R2-9 and R2-11, which wait on the draft count's finished work (pull request 965).

**Two redesigns run beside it, neither finished;** nothing here is built on what either may decide: the draft count
(`claude/draft-count-handover-360`, "the count") and the change history and Undo on the joined branch (chat 564, "the history").

| Fault | Could it move under the count? | Under the history? |
|---|---|---|
| R2-1 | The cure stands; its line of code may move | No |
| R2-6, R2-5 | A little: how a line's place is named | **Yes**: they read history lines |
| R2-10 | Its file is much rewritten there | **Yes**: it needs each line's step |
| R2-3 | Its file is much rewritten there | A little: new lines and their Undo |
| R2-4 | **Yes**: the count replaces this very step | Who and when only |

## 1. R2-1: a cut-out man's input changes under the old four signatures
**What happens.** An overseas duty for Hex and three others is on a published day. The scheduler changes Hex's remark alone, so Hex gets
an input of his own. The four sign again. The remark is changed once more: the names stay, and the amendment goes out with words nobody signed.
**Wider than reported (run on overseas duty, leave, CSE and Attach).** The names wrongly stay for his remark and start time on all four
kinds, and for the "till" tick and title on the three that have them to change. Worse: they stay when his own overseas duty or leave is
**deleted**, and when his overseas duty is **rejected**. A man signed as away goes out as free. They fall rightly when its kind
changes, when an overseas duty goes to the Ground Programme, and when a CSE or Attach is deleted or rejected.
**Cause.** `engine/inputs.ts frozenInputMatch` step 3b knows the new input as a piece of the old one and takes it off the list, so that a
cut reads as one change. It keeps only the piece's id. `engine/publish.ts inputAxes` then writes the old input's entry from the old input
alone, so what the names are bound to (`currentBindNow`, through `pendingKey`) never holds a word of the piece.
**Rulings:** D103 (any change on a published day clears the names; put back, they return), D178, D98, D189, D736, D1393. The one
change that leaves names is an OIL answer (D2868, D2869, D2895).
**Fix, two parts.**
- **(a) The signatures.** Step 3b hands the piece's record to its old input's entry, beside the id. `inputAxes` adds to that entry's "as it
  stands" side each piece's `inpDetailKey` and where it stands (`placeOf`), sorted. The issued side, the count (one item) and the id list's
  two other readers (`pendingInputIds`, `inpAlAttr`) stay.
- **(b) The words** (`ui/pendlist.ts inputWords`). The line says "Hex · OD → his own now — all day" whatever changed, even of a rejected
  input. It should name what differs from the issued copy (remark, title, times, cancelled, information only), and "taken off" for a
  rejected one. **New words: drawn and shown first (D1625)**, Opus drafting, a different fresh Opus reviewing (D4345). With (a) alone he
  sees the names fall; the line does not yet say why.
**Every other field, checked in the code.** `inpDetailKey` holds the person, kind, times, remark with its "till", title, an Attach's "to",
cancel and reason, information only, and a SANS availability's offers. Left out on purpose: the dates (D189), the filing and the OIL answer
(entries of their own), the LATE mark (D2617), documents, the upchit mark. The red box travels with the ground row. The piece is the only hole found.
**Doors that make a piece:** the Unavailable row's boxes on the week and the board (`ui/inputedit.tsx ownPartSave`), a remark on one man's
Leave War cell, sick leave cutting across an input (`leavewar/inputgate.ts`), a delete or posting out (`state/person-delete.ts`).
**Doors that change it after:** those, the input's window, Delete, Reject, → Ground, → Unavail. All end in the same two functions: one
cure. [COMBINED-INPUT-ROWS] (D2777, not built) removes the first door only.
**Tests.** R2-1 moves to a new `engine/cutinputsign.test.ts`, unweakened; its check of the line's words goes red until (b), so it is split out
and lands with (b). Add, for each kind: every change above; each typed back or undone brings the names back; Redo drops them;
two men cut out, one changed; the piece moved off the day; reload; the count still one; a Leave War remark and a sick leave as the maker.
**On its own? Yes, and first.** `main` has the same fault in the same two functions. No live branch changes `engine/inputs.ts`; the count
changes other lines of `engine/publish.ts`. (a) waits for his word alone: a small branch off `main`, reaching the joined branch with its next
merge of `main`. **When the count lands, run these tests again:** its design splits `inpDetailKey` in two and must carry the piece along.

## 2. R2-6: next week's edit is credited on this week's line
**What happens.** Saber changes the programme note on a published Wednesday. Hunter edits next Wednesday's. "To go out" on the first
Wednesday then names Hunter. Where someone deletes a note next week, this week's line names nobody ("earlier").
**Cause.** Notes have no lasting id, so their address is the same every week. `pendlist.ts lastEdit` matches the address, never the date.
The hidden-warning lookup in `pendItemWords` has the same gap (by reading). `editlog.ts elogRemap`, which renumbers notes after a delete,
renumbers other weeks' lines too.
**Rulings:** D99, D100, D166, D338.
**Fix.** One question, "is this line of the loaded day's own date", already written as `editlog.ts onLoadedDay`: export it, and ask it in
`lastEdit`, the hidden-warning lookup and `elogRemap`. A line with no date still passes. A Quals change (`qualsLine`) is dated the day it was
made and keeps no date test, on purpose. The bubble and the gold dots already ask it.
**He will see** the right name. No new words, no drawing.
**Tests.** R2-6 moves to a new `ui/pendwho.test.ts`. Add: the four scheduler notes and the day note; a note deleted next week; a warning hidden
on both weeks; week there and back; reload.
**Needs from the history** only that a line keeps its date. **The count** mends `elogRemap` as well: keep one of the two at the merge.

## 3. R2-5: one admin's addition is credited to another
**What happens.** Saber adds Vandal to a published meeting; Hunter adds Hex later. Both lines in "To go out" say Hunter. The same happens
on SODB, and a change Hunter made and undid still takes Saber's line (both run).
**Cause.** `pendlist.ts editRowOf` takes the newest history line that names the input. A line about one man already says whom it is about
(`sub`, with `one`), and nobody asks. `lastEdit` likewise takes the newest line at the place, whoever it moved.
**Rulings:** D99, D100, D166, D734, D736.
**Fix.** For an item about one man, the newest line about **him** on that input; for a man cut out, his own input's lines too; for the
input's own item, the newest line that is not one man's coming or going. On ordinary places (SODB, a desk), the newest line there that names
the man. A line whose step was undone is skipped. If nothing fits, fall back as today, and to "earlier" before a guess.
**He will see** the right name. No drawing.
**Tests.** R2-5 joins `ui/pendwho.test.ts`. Add: Saber's remark and Hunter's addition on one meeting; two admins filling SODB; a man off and on
again; a change undone by the other admin; a man handed over; a cut-out man.
**Needs from the history, and to check again once it is in:** a line about a man put in or taken out still says whose it is, that it is one man's,
which input and which days; and an undone step can still be told.

## 4. R2-10: two actions 900 ms apart read as one invented move
**What happens.** Hex is put on a programme item and taken off within a second. "All changes" shows "moved from BRIEF to BRIEF".
**Cause.** `ui/changesmodel.ts linesOf` joins two neighbouring lines by one person within 1.5 seconds. It never asks whether they came from
one action, or whether the places differ.
**Rulings:** D109, D169, D338, D345.
**Fix, in the list only** (`linesFor`). Join two lines only when they carry the same step and different places. Lines with no step (older ones)
keep the time rule. The day's **counts** keep today's joining: they first net several actions together, and a man moved twice must still
count one (D109).
**He will see** two true lines for one false one. No drawing. This also closes [HIST-JUMP-SEEN] (2), "place 2 → place 2".
**Tests.** R2-10 moves to a new `ui/changesmove.test.ts`. Add: a real drag is still one move (seat to seat, a swap, onto and off an input's row,
across days); three quick actions; after reload; the day's counts the same as before.
**Needs from the history** the step on every line, a drag's two lines sharing one, and no step used twice. Check all three once it is in.

## 5. R2-3: the red box, Info only and a new order leave no history line
**What happens.** An admin turns a programme row to Info only, red-boxes a jet or moves a row up. The day is pending, but the history
never says who. A ground row that came from an input is right today for its marks.
**Cause.** `ui/board.ts boardMbtn` marks the row changed with no before and after (`lflag`, `pflag`, `pinfo`, `drflag`, `srflag`, `grflag`,
`grinfo`), and such a line is not kept. The arrows, a row drag (`ui/rowdrag.ts`) and a section's Auto sort write none; Sort all writes its one.
**Rulings:** D99, D100, D166, D169, D170, D345. **The words are already his, do not put them to him again:** D4135 and D4078, rows that live
only on the count's branch: "VL BFM · #2 · red box off → on", "Ground · SODB · information only no → yes", "AM · order changed",
"Ground · Auto sorted". A plain reorder of notes gets no line (D4203, there too).
**Fix.** One small writer for a mark and one for an order, called at those doors once the change has happened, inside its command, so the edit
and its line are saved and undone together. No line where nothing moved. The lines carry **no address** unless its readers are taught
them: the bubble and the gold dots find lines by address and would read "off → on" as the row's name.
**It is one job with [DRAFT-COUNT-PREEXISTING] (2) and (4)**, filed on the count's branch. Build it once, here, after the count has landed:
both rewrite `ui/board.ts`. Read that branch's notes for these lines first (`design-v2/build-plan.md`, steps 1a and 1b).
"To go out" gains who and when for these changes only if the count's lines carry a place by then.
**He will see** new lines in words he approved: no new drawing, checked beside his.
**Tests.** R2-3 moves to a new `ui/marklines.test.tsx`. Add: each of the seven marks on and off; every mover, by arrow and by drag; an Auto
sort that moves nothing; Sort all still one line; Undo, Redo; an input's own row still one line; no bubble on the row's name.

## 6. R2-4: a move out of a shared meeting loses where he went
**What happens.** The scheduler drags Nomad from a published Team meeting to SODB. "To go out" says "Nomad · Team meeting → taken out" and
the tap leads to the meeting. From SODB to the meeting it says "added" and loses where he came from (both run).
**Cause.** `engine/canonical.ts` pairs the move rightly. `engine/publish.ts dayPendingItemsIn` gives every change touching the input's row to
the input, then writes a bare "off" or "on" for the man. A move between two inputs is kept; this one is not.
**Rulings:** D109, D114, D734, D736, D99.
**Fix.** Where the man's pair has its other end on a place that is not this input's row, list the pair itself, as any move is listed. Still
one. The words are the window's own ("Nomad: TEAM MEETING · extras → SODB") and the tap leads to where he is now. The publish box counts it
as a change, no longer an input change. Who and when must look at both ends, his place's line and the input's, and take the newer.
**Drawing:** no new words, but a line changes: one before-and-after picture goes with R2-1 (b)'s page, for his eye, not as a question.
**Tests.** R2-4 moves to a new `engine/pendmeetingmove.test.ts`. Add: into the meeting; to a desk, a sim, a jet; a remark changed too (two
items); one man off SODB and another onto the meeting (two, never joined); two men moved; two admins, one at each end; Undo, Redo, reload.
**It may move.** The count replaces this step with one that has its own "move", so R2-4 is built last, on the count's finished work. Hand
its test to the count's chat now: it may be cured there.

## 7. Order of building

| Step | What | Files | May start |
|---|---|---|---|
| 0 | Run the saved tests on the base of the day; read the functions again | none | on his word |
| 1 | R2-1 (a) | `engine/inputs.ts`, `engine/publish.ts` | with 0, alone, off `main` |
| 2 | Pictures and words: R2-1 (b), R2-4 | none | any time |
| 3 | R2-1 (b) | `ui/pendlist.ts` | after 2 and his look |
| 4 | R2-6, then R2-5 | `ui/pendlist.ts`, `engine/editlog.ts` | once the history is in and the joined branch checked |
| 5 | R2-10 | `ui/changesmodel.ts` | with 4; settle it with the count's chat first |
| 6 | R2-3 | `ui/board.ts`, `ui/rowdrag.ts`, a writer in `state/changelines.ts` | after the count is live |
| 7 | R2-4 | `engine/publish.ts`, `ui/pendlist.ts` | after the count is live |

A reader looks after step 1 (D4054, D4082: what a signature covers); the others are marked "no", their tests are enough.
**Shared with live branches** (against `main`, 24 Dec): the count holds `engine/publish.ts`, `engine/editlog.ts`, `state/changelines.ts`,
`ui/changesmodel.ts`, `ui/board.ts`; `intime-n1-n2` and `intime-title-560` hold `ui/board.ts`; the history will write
`state/changelines.ts` and `engine/editlog.ts`. None holds `engine/inputs.ts` or `ui/pendlist.ts`. Message each holder first (D302).

## 8. The check: FULL
- **Roll-call:** every place that shows "N pending", the four sign-off boxes, the publish box, "To go out" with its names and taps, "All changes",
  the bubble, the gold dots; every door that cuts a man out of an input or changes it after; every door of a mark or an order.
- **Walk scenarios,** by Astra and a fresh Opus, each blind (D4345). Among them: cut Hex out, sign, then change, delete or reject his input from
  the week, the board, the Inputs page and the Leave War; put it back; publish and read the issued day; two admins on one meeting; two weeks'
  notes; the meeting to SODB and back; marks and arrows; Undo, Redo, reload, an older version loaded; the plain-user round.
- **First estimate:** 30 to 40 steps a device, about 45 minutes a walker, so to Claude's cloud (D4424). R2-1 (a) alone: 12 to 15 steps, about
  15 minutes. Firm sizes after the roll-call.
- **Reads (D4341):** on the joined branch seven first and last, four between. R2-1 (a) alone off `main`: two Astras and an Opus. Astra's
  allowance is out until 27 Dec 26; until then a fresh, blind Opus or Fable sits in, nothing owed (D3464).
- **Contracts:** `docs/engine-rules.md` (what a signature covers), `docs/ui-contracts.md` ("To go out", "All changes"),
  `docs/feature-impact.md` (the new history doors); `docs/data-schema.md` only if a line gains a field.

## 9. One question for him
**Should the signature fix go live on its own, ahead of the rest?** Real life: Hex's overseas duty was cut out of a shared one, the four have
signed the amendment, and someone then deletes it. Today the amendment still goes out under those four names, with Hex no longer away.
**Recommended: yes**, a small job off `main`. The rest waits on two unfinished jobs; this waits on nothing. Its cost is one small check of its own.
**What waits on it:** step 1 alone. Step 3's words come to him as a picture later.

## 10. Seen on the way, not in this job
- [DRAFT-COUNT-PREEXISTING], on the count's branch: (1), marked urgent there, a second tab offering a wrong "Publish AL1"; (3) a SANS tick's
  Undo; (5) a drag across days whose Undo leaves the man on both; (6) a member offered in SKED CK.
- A cut-out overseas duty then moved to the Ground Programme reads "2 pending". Low; a count question.
- An overseas duty rejected, then put back with → Unavail, stands as it did, but the names must be given again (run): `filingKey` reads
  "never filed" and "under Unavailable" as two things. It errs on the safe side; leave it.

## 11. What stands behind this plan
- **Seen failing:** all six saved tests on `758755568b` (run 51366419760).
- **Tried on a throwaway copy, kept in no branch:** the cures of R2-1, R2-4, R2-5, R2-6 and R2-10 as written above (`elogRemap`'s for the day
  notes alone). Their saved tests pass, R2-1's with trial words, and so do 8 neighbouring test files (284 tests). A probe of the other
  four, before and after, moved only the lines meant. R2-1 had 36 cases of change and 20 of taking it back: the names fell for each real
  change and came back when it was typed back or undone, but for the one case in §10.
- **Not tried:** R2-3 at all; R2-1 reached from the Leave War or by sick leave; the hidden-warning lookup; R2-4's who and when with an admin
  at each end (the trial named only the first half); anything on a screen. The whole test suite was not run.
- **From reading alone:** the lists of doors, and that no other field escapes the signatures.
- **Not challenged yet.** Two fresh, blind readers read an important plan before building (D4340).
