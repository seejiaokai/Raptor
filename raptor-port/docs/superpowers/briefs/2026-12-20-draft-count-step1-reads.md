# [DRAFT-COUNT-HANDOVER] step 1 — the four blind reads of 255e898b17 (20 Dec 26, chat 501), word for word

High risk (D4128). What the host made of them: `2026-12-20-draft-count-step1-record.md` beside this file.

## The shared brief

### Read brief — [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501, 20 Dec 26)

You are a fresh, blind reader. You did not write this code. Work only in the exported copy named at the end; it is the
exact commit under read. **Read-only: change no file in it.** Try-outs go in the scratch folder named at the end.
**Withheld on purpose, do not look for them:** every job block in `HANDOFF.md`, the builder's order and report, and the
other readers' reports. If you meet one anyway, stop reading it and say so in your report's first lines.

#### What was built
`raptor-port/src/engine/units.ts` — `aspectOf(addr)` and `unitsOf(base, now, di)` — with `units.test.ts` beside it, and
some `export`s in `canonical.ts`. It groups the stored comparison of two versions of a day into the changes a person
counts. Nothing calls it yet. Later steps make both "N pending" and "N new" count through it, so a wrong number here
becomes a wrong published count. The patch is `step1.patch` at the copy's root.

#### What it must do
Only these are the specification:
- `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/design.md` §2 (2.1–2.4) and §7;
- `build-plan.md` beside it, §"Rules for every step" and §Step 1;
- his rulings they cite (D109, D4165–D4167, D4193, D4195, D4197, D4199, D4210, D4293): the full rows are in
  `.claude/decisions-full/` — search with `grep -h '^| D4166 |' .claude/decisions-full/*.md`.
Not in this step, so not missing: an input's own record and its people, the OIL line, hidden warnings, the printed day
(steps 2 and 2b), any screen, the `UNITS_V2` switch.

#### How to read
First an open read: work out from the specification what must be true, then look for where the code is not. Ask what is
**missing**, not only whether what is there is right. Make days by hand and run them. Only after that, use your own
main job below, and last the list of past misses.
A finding needs: the two days (or the edit), the number and lines it gives, the number and lines the specification asks
for with its place, the cause (file and function), and the exact fix. Say how sure you are and whether you ran it.
**Not a finding:** harm that lives only in data already stored while the code is right for new data (D56); a style
preference; a fault that was there before and this change neither worsens nor newly reaches — list those apart, one line each.
"Nothing found" is a good answer where it is true; say what you tried.

#### Past misses in this area — after your own read
1. A number right while the line's boxes, before/after values or the place it jumps to are wrong.
2. Two lists sharing one address (`mov:<day>.sim`) merged into one.
3. A list that merely closes up behind someone who left, counted as a reorder; or a true reorder beside a departure lost.
4. A person moved into an added row, or out of a removed one: counted twice, or not at all.
5. A desk's holder and its extras, or a ground row's name and its extras, treated as one place.
6. The same placeholder (ALL AVAIL) twice in one list merged.
7. A row moved as well as edited, so a position in one day names a different row in the other.
8. A day whose rows have no ids; a note with no id beside one with an id.
9. No units while the stored comparison still has an entry — a "0" beside a Publish button.
10. A test that passes whatever the code does, or that repeats the code's own logic as its expected value.

#### Your report
Open with: the copy's path, the first and last heading of this brief, anything withheld you saw. Then findings, worst
first, numbered. Then what you checked and found sound, briefly. Then any place the specification itself is unclear or
contradicts itself. Plain text; no edits.

## Each reader's main job

### One main job for each reader (D4128) — appended to the shared brief

#### astra1
**Your main job: the record.** The saved record must not move. Prove from the patch that `canonicalDiff`,
`canonicalUnits`, `canonicalContent` and everything stored are byte-for-byte what they were. Prove `unitsOf` is pure and
changes neither day. Prove that no entry of the stored comparison is ever lost: for any two days, every entry is on at
least one unit's boxes, or say which are not and whether the specification allows it. Then the same day after an edit,
its Undo, its Redo and a save-and-load (a JSON round trip): the units must follow. Run every test in the affected area
(`units`, `pendunits`, `canonical*`, `inputcount`), one file at a time.

#### astra2
**Your main job: every action, by every route.** List every kind of edit a scheduler can make to a day (add, remove,
drag, swap, replace, retime, reword, cancel, red box, reorder, Sort all, switch a plan in). Trace each from the edit to
its units, alone and with one other edit on the same item and on another item, in both orders. Compare each number with
the specification's. List every case the code refuses, skips or falls back on and show it still counts. Run every
test in the affected area, one file at a time, and name file and function.

#### fable
**Your main job: safety and lost work, and the design itself.** Where could this make a person miss a change, or sign
for one he was not shown? You may challenge the design: is this shape the right one for the steps that follow (both
counts, one person's marks, an input's people), or will it have to be undone? Check that it follows his rulings as part of
your open read, opening the full rows where a rule's detail matters.

#### opus
**Your main job: the security read and the rulings.** Could anything here let one person or squadron see or affect
another's data, now or when steps 2 to 5 call it? Check every rule against his rulings' full rows, not the plan's
summary. Check whether any existing test was weakened, skipped or loosened, whether each new test would fail if the code
were wrong (break the code in the scratch folder and see), and whether the tests marked "safeguard" are honestly marked.

## Astra 1: the record

Copy: D:/raptor-work/501/read-astra1 — exported revision 255e898b17, base 7aa70b1b4c.

First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501, 20 Dec 26)

Last heading: Running things

Withheld material seen: None. I did not open the handoff, builder’s order or report, or other readers’ reports.

Verdict: Changes required before Step 2. The saved comparison is intact. The new grouping has one reproduced counting fault and two reproduced faults in the boxes it returns.

FINDINGS

1. One changed in-time or traffic line can count twice.

High confidence. Reproduced for both lists.

Before: [08:10, 08:20]
After: [08:20, 08:20]

Actual — 2 lines:
- Remove 08:10.
- Add 08:20.

Expected — 1 line:
- 08:10 → 08:20.

The reverse edit correctly returns 1. I also tried every single replacement in three-line lists using three different values. For each list type, 36 of 162 edits failed the expected single-change result.

Authority: Design §§2.1, 2.2a and 2.4, D4197 and D4210.

Cause: units.ts, matchInOrder and waveLines, particularly line 84. Where two matches are equally long, the algorithm skips an old line first. It can match the unchanged second line against the new first line, leaving the actual edit split across two gaps.

Exact fix: Keep the longest ordered matches as the first priority. Among equally long matches, minimise the total number of changed, added and removed lines produced by the gaps. Prefer unchanged positions when still tied. Keep the separate pure-reorder check. Add the example and its reverse for both lists.

2. Removing the first of two identical ALL AVAIL entries reports the wrong box.

High confidence. Reproduced through the real schedule writer, Undo, Redo and JSON reload.

Before: [ALL AVAIL, ALL AVAIL]
After: [empty, ALL AVAIL]

Actual — 1 line:
- Second box, ALL AVAIL → empty.

Expected — 1 line:
- First box, ALL AVAIL → empty.

The second box never changed. The reverse addition also reports the wrong box. The saved comparison correctly identifies the first box in both directions.

Authority: Design §§2.1 and 2.3, D109 and D4165.

Cause: units.ts, people, lines 244–249. It removes empty positions before matching identical people. The first old occurrence then matches the surviving second occurrence.

Exact fix: Retain original slot keys during matching. Among maximum-length ordered matches, prefer matching identical tokens at identical keys, then minimise displacement. Keep the existing protection against counting ordinary list closure as a reorder. Test both directions with preserved empty positions in programme, extras and passenger lists.

3. A replacement in different slots loses the departure box and invents its previous occupant.

High confidence. Reproduced through the real schedule writer.

Before: [Ranger, Blade]
After: [empty, Blade, Outlaw]

Actual — 1 replacement line:
- Third box, Ranger → Outlaw.

Expected — 1 replacement line containing both changes:
- First box, Ranger → empty.
- Third box, empty → Outlaw.

Ranger never occupied the third box. The saved comparison contains both correct entries.

Authority: Design §§2.1 and 2.3, D4166.

Cause: units.ts, people’s emit function, lines 282–291. It combines the departure and arrival whenever they belong to the same list, even when their individual slot keys differ.

Exact fix: Combine the two values into one box only when the departure and arrival have the same stable slot key. Otherwise retain both boxes on the single replacement line. Preserve the existing earlier-day handling for removed rows. Update the test that currently expects a departing person from another slot to appear as the arrival slot’s former occupant.

4. The address coverage test accepts an incorrect classification.

High confidence. Verified with a deliberately broken throwaway copy.

Edit: A duty row’s start moves from 07:00 to 07:10 and its remark changes from Hall to HQ.

Correct implementation — 2 lines:
- Times, 07:00 → 07:10.
- Words, Hall → HQ.

Deliberately broken implementation — 1 line containing both changes.

All 61 tests still passed after I deliberately classified duty start and end as words.

Authority: Build plan Step 1, the address coverage requirement, and design §2.2.

Cause: units.test.ts, address coverage assertion at line 476. It accepts any nonempty item and any recognised aspect, without checking that either is the correct one for that address.

Exact fix: Add an independently written expected mapping for every address family and suffix. Check the exact owning item and aspect. Retain the existing unknown-address check. Add the duty example above and verify the deliberate break fails.

SAVED RECORD

Passed.

The patch contains four changed files. The only changes to existing executable code are four export declarations in canonical.ts, exposing placeJump, inputRowIds, peopleOf and entryJump.

Removing precisely those four declarations in memory reproduced the original file’s Git identifier. The difference was exactly 28 bytes. Neither canonicalDiff, canonicalUnits nor canonicalContent changed.

I also reconstructed the original module in a throwaway file and compared its results against the export across 28 day pairs. The content, comparison, existing units and signature digest matched byte for byte.

No publishing, signing, storage or amendment-writing path changed. The new calculation has no production caller.

PURITY AND UNDO

No mutation of either day found. Deep-frozen days worked, repeated calculations agreed, and altering the returned boxes and keys left the days and schedule untouched.

A real flight-remark edit produced 1, Undo produced 0, Redo restored the original line and JSON reload preserved it. The ALL AVAIL fault also survived Redo and reload.

Strict independence from outside state does not hold. The same frozen days comparing free text “EXT SQN” against Ranger produced 1 before renaming Ranger to “EXT SQN” and 0 afterwards. The existing comparison changed identically because dayKeys consults the current roster through whoId. This is inherited behaviour, listed separately below.

STORED-ENTRY COVERAGE

The requested universal guarantee does not hold.

- Ordinary words, times, structural additions and removals, and row-order entries retained their evidence in the cases checked.
- Wave lines deliberately split one stored list entry into individual changes, as §2.2a requires.
- Written notes deliberately replace positional differences with identity-based edits. Inserting a note above two existing notes produced three stored entries but one addition box. Swapping two notes produced two stored entries but one order box. These counts follow §2.1.
- People-list reorders similarly return a list-order box. Closing a list behind someone who left suppresses the shifted positions. These counts also follow §2.1.
- A removed tail cell on a reordered surviving row uses the row’s new position. The supplied tests explicitly require that translation.
- Findings 2 and 3 are different. They lose the actual changed slot or assign it a false previous value.

I checked 3,969 ordered pairs of short people lists, including repeated placeholders and empty positions. None violated the empty-comparison versus empty-unit-list invariant. In 36 cases with one changed people entry and one people unit, the changed address was absent from its boxes.

One malformed-data counterexample exists. Two written notes sharing the same identifier, with only the first reworded, produced one stored entry and zero units. I confirmed the normal identity-assignment routine repairs duplicate identifiers. I have not established a valid new-data route to this state, so I do not count it as a finding.

OTHER CHECKS FOUND SOUND

- Separate sim lists sharing one stored address retained their own order lines.
- Genuine reorders alongside departures were counted separately.
- Moves into added rows and out of removed rows retained the structural change and the move.
- Desk holders and extras, and ordinary ground names and extras, remained distinguishable.
- Identified rows retained their edits after moving.
- Rows without identifiers and mixed identified and unidentified written notes worked in the cases tested.
- Grouped flight times, stores, area times, section-note visibility and whole-wave changes passed their supplied tests.

Existing tests, each run separately:

- Engine units — 61 passed.
- Pending units — 22 passed.
- Canonical comparison — 6 passed.
- Canonical wiring — 4 passed.
- Input counting — 66 passed.
- State units — 22 passed.

Total: 181 passed, zero failed.

The first test launch encountered a closed test runner before executing any tests. I recovered using a scratch configuration retaining the project’s test setup and omitting its file-order selector for these single-file runs. No installation, browser or full suite was used.

PRE-EXISTING OR EXCLUDED

- The roster-dependent interpretation of free-text people is inherited from the existing comparison. The patch neither changes nor newly activates it.
- Duplicate written-note identifiers can defeat the empty-list invariant, but the normal identity-assignment path repairs them.
- The existing comparison’s asymmetric treatment of sim rows transferred between kinds remains unchanged and is explicitly covered by a safeguard test.

SPECIFICATION CLARIFICATIONS

1. Section 2.2a does not settle ties between equally long matches. Finding 1 demonstrates why the choice matters. Prefer the alignment producing the fewest changed lines.
2. Section 2.3 asks for every changed box, while §2.1 deliberately replaces some positional differences with identity-based changes. If complete traceability to every stored entry is required, retain the original entries separately alongside the grouped boxes. Do not increase the human count.
3. Strict purity for arbitrary free-text people conflicts with retaining the existing roster-dependent comparison unchanged. For stable person identifiers, I found no such discrepancy.

All reviewed files remain unchanged. Trial files and results are in the designated scratch folder. No commit or push.

Rulings: none this session.

## Astra 2: every action

Copy: D:/raptor-work/501/read-astra2, exported revision 255e898b17, base 7aa70b1b4c.
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501, 20 Dec 26).
Last heading: Running things.
Withheld material seen: None. The preparation time was not supplied.

Verdict: Changes needed before step 2.

FINDINGS

1. A replacement can name the wrong person and lose the box that was cleared.

High confidence. Reproduced through the actual editing functions, in both orders.

Before — Programme row holding Ranger, Blade.
After — First place empty, second place Piston.

Remove Ranger and replace Blade with Piston. Repeat with the replacement first.

Actual — 2 changes.

- Ranger → Piston, second place.
- Blade → empty, second place.

Expected — 2 changes.

- Ranger → empty, first place.
- Blade → Piston, second place.

The stored comparison and the edit history both have the correct two changes. The new grouping loses them. Reversing the comparison also assigns the wrong replacement.

I reproduced the same fault with sim passengers, sim extras, duty extras and ground extras.

Specification — Design §§2.1(3), 2.3, D4166. Each replacement keeps both names in view and every changed box carries its before and after values.

Cause — units.ts, people(), particularly the replacement pairing at lines 306–307 and emit() at lines 275–295. It pairs the first unmatched departure with the first arrival anywhere in that list. It then writes the replacement against the arrival's address alone.

Fix — After pairing moves, pair unmatched departures and arrivals at identical row-id cell addresses first. Then pair the remaining replacements within each place and finally within the item. Where the two addresses differ, retain both departure and arrival boxes on the one replacement line. Keep the actual cell addresses for history and navigation.

Add regressions for both editing orders and both comparison directions across all five list types.

2. The same two edits can count as either two or three because of the rows' randomly assigned identities.

High confidence in the reproduction. Medium confidence in the intended tie-breaking rule, which needs stating explicitly.

Before — Three programme rows, A holding ALL AVAIL, B holding ALL AVAIL, C empty.

After — A holds Ranger, B is empty, C holds ALL AVAIL.

I moved B's placeholder to C and replaced A's placeholder with Ranger. I repeated it with only A's and B's internal row identities exchanged. Their displayed positions and contents stayed identical.

Actual with the first identities — 3 changes.

- ALL AVAIL moves from A to C.
- ALL AVAIL leaves B.
- Ranger joins A.

Actual with the exchanged identities — 2 changes.

- ALL AVAIL moves from B to C.
- Ranger replaces ALL AVAIL on A.

Expected for the edits made — 2, the second breakdown.

Specification — Design §2.1(3), D109, D4165 and D4166. A move counts once and a replacement counts once.

Cause — units.ts, people(), lines 235 and 296–307. The places are sorted by their internal addresses. The first matching departure wins, even when another equally valid pairing would preserve a replacement. This becomes count-sensitive under the new replacement rule.

Fix — Where identical tokens have several possible moves, preserve the existing preference for moves between surviving rows, then choose the matching that leaves the fewest unmatched additions and removals after replacements. Use stable ordering only to break remaining ties. Test the same visible days with the row identities exchanged.

The two-day comparison alone cannot recover which identical placeholder was actually dragged. I would explicitly adopt the minimum-change interpretation.

3. The address coverage test accepts a wrong classification that changes the count.

High confidence. Reproduced by deliberately breaking a disposable copy.

Before — A duty row starts at 08:00 with an empty remark.
After — It starts at 08:15 and its remark is HQ.

The submitted implementation correctly gives 2 lines, one time and one remark.

I changed only the disposable copy's classification of a duty remark from “what” to “when”. The broken copy gave 1 line combining the time and remark. All 61 submitted tests still passed against that copy.

Specification — Build plan Step 1, address coverage test, and design §2.2, duty row.

Cause — units.test.ts, “every real address has one explicit item and aspect”, particularly line 476. It accepts any nonempty item and any recognised aspect. It does not establish which item and aspect are correct.

Fix — Give each address family and suffix an independently written expected item and aspect. Compare the complete result against that expected answer. Include a duty start and remark together, plus equivalent paired changes for the other row families. Repeat the deliberate break and require the test to fail.

CHECKS THAT HELD

I ran 925 existing tests across 45 files, one file at a time. All passed. My separate headless tests passed their 1,779 counted comparisons, with additional cases recording the actual lines for inspection.

The following routes were checked against the two days they produced.

- Add and remove — board.ts, boardMbtn(), addLine(), addWave(), and units.ts, wholeRows(). A whole programme row, ground row, sim, duty row, duty block, wave, formation, jet or written note counted once. Children and edits inside the added or removed item stayed together. A separate surviving item's edit added one.
- Drag, swap and replace — drag.ts, applyDrop(), and slots.ts, setSlotVal(), fillSlot(). A move counted one, a two-seat swap two, a list swap one and an ordinary replacement one. Replacement plus a time counted two. Moves involving a newly added or removed row retained the structural line and the move. Findings 1 and 2 qualify these results.
- Retime and reword — slots.ts, txtSet(), restore.ts, dayKeys(), and units.ts, aspectOf(). Times grouped by item, words and marks grouped separately. A slipped flight counted one. Area and area time counted two. Four jets' stores on one flying line counted one.
- Cancel, restore, red box and other marks — board.ts, cxCommit(), boardMbtn(), boardChange(), and slots.ts, rollCx(). Cancellation, reasons, names, flags, Info only, night, role, MAIN/SPARE and Flies grouped with their item's words. A separate changed time remained separate.
- Reorder — reorder.ts, applyMove(), moveWave(), moveFormation(), moveAircraft(), moveDutyRow(), moveSimRow(), moveProgRow(), moveGroundRow(), moveNote() and moveInTime(). Surviving rows retained their edits after moving. Separate lists sharing the same stored move address stayed separate.
- Sort all — board.ts, sortAllCommit(), and reorder.ts, sortDay(). Three reordered lists counted three. Adding a remark counted four in either order. Sorting again produced no further difference.
- Plan switch, saved version and template — drafts.ts, draftDup(), draftSelect(), loadVersionToWorkingCopy(), and daytpl.ts, applyDayTpl(). Six changed rooms counted six in either switch direction. Loading the unchanged original cleared the differences. Applying a template counted its newly created and removed items. A published day refused the template.
- Written and section notes — units.ts, writtenNotes(). Distinct identified notes swapped once, a reword counted once and a middle insertion counted once. Rewording and changing visibility on one section note counted once together. All four sections were checked.
- In-times and traffic — units.ts, waveLines(), matchInOrder(). Independent changed lines counted independently. Insertions and removals did not charge unchanged neighbours. Reordering both lists counted two. Adding a whole wave counted one.

I combined edits on the same item and on another item in both orders, including changes to the same aspect, changes to different aspects, structural changes, swaps, moves, sorting and plan switching.

REFUSALS, SKIPS AND FALLBACKS

- An empty stored comparison returned no units. I found no valid nonempty comparison that returned zero in the tested cases.
- Refused cross-container drags, invalid positions, unchanged drops, invalid times, an impossible brief and ALL AVAIL in a flying seat left the comparison empty.
- Equivalent time spellings and person identities, workspace section order and an empty section note's visibility produced zero.
- Rows without identities paired positionally. A seat change and list reorder on those rows counted two.
- An unidentified written note beside an identified note used positional fallback for the unidentified note. Moving it across the identified note produced a removal and addition.
- A list closing up after a departure added no reorder. A genuine reorder alongside a departure counted two. Repeated ALL AVAIL entries within one list retained their multiplicity.
- A desk holder and extras, and an ordinary ground row's name and extras, remained distinct places. Moving between them counted one and swapping counted two.
- A deleted row's old address remained identifiable when a surviving jet moved into its position.
- An unknown field injected into the comparison retained one “what” line. An unrecognised move retained one order line with unavailable before and after lists.
- Signatures, calendar notes, day titles, input documents and LATE marks added no schedule boxes in the submitted boundary tests. The later record-handling steps remain outside this review.

The patch only exports four existing helpers from canonical.ts. The stored comparison itself is unchanged. No production caller of the new counter was found.

TEST FILES RUN

Engine — units.test.ts, canonical.test.ts, canonical.wire.test.ts, pendunits.test.ts, daydelta.test.ts, restore.test.ts, rowids.test.ts, publish.test.ts, signbind.test.ts, signsort.test.ts, order.test.ts, intimes-order.test.ts, drafts.test.ts, slots.test.ts, reorder.test.ts, sort.test.ts, daytpl.test.ts, audit-d-applymove.test.ts, audit-d-keyspace.test.ts, audit-d-published.test.ts, editlog.test.ts, crowdsim.test.ts, crowdself.test.ts, slotrules.test.ts, rallybox.test.ts, accept.test.ts, personid.test.ts, inputs-frozenmatch.wire.test.ts, rulesfirst-2-standby.test.ts and intimes.test.ts.

State — inputcount.test.ts.

UI — boardland.test.ts, notepub.test.tsx, amendbatch.test.tsx, draft-count-fresh.test.tsx, audit-d-sortall-undo.test.tsx, intimesadd.test.tsx, pendlist-unseen.test.ts, draft-count-after-undo.test.tsx, draft-count-fix2.test.tsx, draft-count-fix3.test.tsx, draft-count-fix4.test.tsx, draft-count-memo-shown.test.tsx, draft-count-memo-cost.test.tsx and draft-count-surfaces.test.tsx.

The initial test configuration failed before collecting tests because its file-ordering helper could not load. I used a scratch configuration retaining the project's setup and checks, with caching disabled and the ordinary single-file ordering. No browser, installation or full-suite run.

INHERITED BEHAVIOUR, SEPARATE FROM FINDINGS

- List navigation already points to the first person or row heading, and history searches the whole list. I reproduced a replacement of the second person pointing to the unchanged first person in both counters.
- Adding and then clearing a sim passenger can leave a trailing empty place. Both counters report one reorder because the stored comparison retains that empty place.
- A sim's typed crew wording is recorded in history under its own address while the comparison uses the label address. The existing counter shares this discrepancy.

SPECIFICATION POINTS TO SETTLE

1. Identical placeholders on different rows need a tie-breaking rule. Finding 2 shows why it affects the number.

2. Design §2.2a permits several equally long matches for wave lines. I ran [A, B] → [B, A, C]. It returned three lines, remove A, add A and add C. The reverse returned two, remove B and change C to B. Both follow an equally long match. Specify whether to prefer the alignment producing fewer changes when lengths tie.

3. Written-note identity and the empty-comparison invariant can conflict. Replacing a note with a new identity but identical words counts zero alone. Rewording a neighbouring note at the same time makes that replacement appear as removal plus addition, giving three. Both outcomes follow the current instructions individually. Clarify whether an identity-only replacement should remain invisible alongside another edit.

4. A replacement across two different seats of one flying line currently counts one when neither person moves elsewhere. This follows §2.1's per-item wording. D4166's seat examples could also be read as requiring the same seat. I treated the explicit per-item rule as controlling.

Review limits — I verified the exported result and exercised the editing functions headlessly. I cannot establish the builder's original red-first sequence from the finished export. All disposable files were removed. No existing file was edited, committed or pushed.

Rulings: none this session.

## Fable: safety, lost work, the design

READ REPORT — [DRAFT-COUNT-HANDOVER] step 1, the unit function — fresh blind Fable reader

Copy read: D:/raptor-work/501/read-fable (export of 255e898b17). 
Brief: first heading "# Read brief — [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501, 20 Dec 26)"; last heading "## Running things".
Withheld material seen: none. I did not open HANDOFF.md, the builder's order or report, or any other reader's folder. I did read engine/publish.ts dayPendingItemsIn (code, to judge the shape for step 2).
No existing file changed. My throwaway files: raptor-port/src/engine/zz-*.ts (10 files: kit, four probes, fuzz, oracle, a "fix" copy with its test, a fix probe) and everything under scratch-fable/. I made and then deleted 35 broken copies (zz-m0…m34); scratch-fable/mutants.mjs rebuilds them.
Not run: the build/type-check, anything on screen, the whole suite.

Short verdict: the people counting, row structure, list orders and the when/what table are sound on everything I could throw at them. Four findings, none of which hides a change from a person; two of them make the count too big or the lines false, one is the tests, one is a crash on malformed data.

====================================================================
FINDINGS, worst first
====================================================================

1. In-time / traffic lines: a reorder together with any other change gives an inflated count, false lines, and a number that depends on which way round the two days are compared. (Medium. Ran it.)

   Two days: one wave, in-times before ["VIPER 0700","COBRA 0715","EAGLE 0730"]; after: EAGLE dragged to the top and VIPER retimed → ["EAGLE 0730","VIPER 0705","COBRA 0715"]. (Dragging in-time lines exists: engine/reorder.ts moveInTime.)
   Gives: 4 units, all aspect "line": "VIPER 0700 → (gone)", "COBRA 0715 → (gone)", "(new) → VIPER 0705", "(new) → COBRA 0715". COBRA, which nobody touched, is listed as removed and as added. Compared the other way round the same two lists give 3, one of them "EAGLE 0730 → VIPER 0700" (two unrelated lines shown as old → new).
   More: [A,B,C] → [C,B,A1] gives 4 forwards and 2 backwards. First two swapped and the third retimed gives 3, with the line "EAGLE 0730 → VIPER 0700".
   Asked for: two acts were made (one drag, one retime). D4210 P2 / D4293 T3 say a reorder "alone" counts once per list and each changed line once; design §2.2a step 4 names the order unit only for "the same lines in a different order and nothing else", and step 1 does not say WHICH longest match to take. So the specification gives no single number here — part of this is a gap in the design (see section C, point 2), part is the code.
   Cause (the code's part): units.ts matchInOrder, the walk's tie-break `lengths[i+1][j] >= lengths[i][j+1] → i++`, used by waveLines. Among equally long matchings it takes one that leaves more lines than necessary, and a different one in each direction.
   Measured on every pair of lists of up to four lines over four letters (115,940 pairs): as built the count differs by direction in 37,728 pairs and is higher than the fewest possible in 27,204 (by up to 3).
   Exact fix for the code's part: in waveLines choose, among the longest matchings, the one leaving the fewest lines (a small table: maximise matches, then minimise changed+added+removed), keep the existing gap() zip. I built it as src/engine/zz-fix.ts (function matchFewest): all 61 of the step's own tests pass on it, the count is the same both ways on all 115,940 pairs, and the three examples above give 3, 2, 3. It does NOT cure the false "old → new" pairs — that needs the design rule in section C, point 2.
   Sure: yes. Evidence: scratch-fable/probe1.txt (P1…P1e), probe3.txt (W1–W3), fixprobe.txt.

2. The step's tests let wrong tables and wrong lines through: 20 of 35 deliberately broken copies of units.ts pass all 61 tests. (Medium — "everything after it counts through it". Ran it. This is past miss 10.)

   Broken copies that still pass (scratch-fable/mutant-names.txt and mutant-results.txt):
   - §2.2's table, wrong aspect: a programme row's "sub" as a time; its remark as a time; its start/end as words; a duty row's remark as a time; a duty row's start/end as words; a duty block's label as a time; a sim row's label as a time; a ground row's name as a time; a flying line's mission as a time.
   - The four section notes all given one item (so four notes reworded would count 1).
   - A desk's holder and extras not treated as people at all (aspect "what"); the same for a sim row's people. No test moves or replaces a person on a desk or a sim.
   - No unit for a list that changed only by a blank cell (the "never 0 beside Publish" guard for people — past miss 9 — is not held by any test).
   - An added/removed duty block losing its rows' boxes.
   - On who units: jump emptied; keys emptied; item replaced by 'x'. On add/remove units: keys emptied; jump emptied. On a people-list order unit: jump and keys emptied. On every when/what unit: item replaced by 'x' (the only item check, `result[0].item === result[1].item`, passes when both are wrong).
   (One survivor is harmless: dropping the "same place first" replacement pass changes no count, only which pair is shown.)
   Why: the coverage test (units.test.ts "every real address has one explicit item and aspect…") asserts only that each address maps to SOME item and one of the five aspects — never which. check() compares aspect and boxes only. The seeded test compares only the two directions' lengths.
   Asked for: build-plan §Step 1 — "each asserting the number AND the boxes on the line", a coverage test for §2.2's table; brief's past misses 1 and 10.
   The code itself is right on all of these today — I dumped aspectOf for every address of a full day (scratch-fable/table.txt) and it matches §2.2 row for row. The fault is that nothing holds it there.
   Exact fix: (a) a table test with expectations written by hand from §2.2 — each address of the filled day → its exact item and aspect; (b) one test each for a desk and a sim: holder replaced = 1, holder moved to extras = 1, desk → flying seat = 1; (c) a blank cell added to a list = 1 order unit; (d) whole duty block added/removed through the existing whole() helper; (e) four section notes reworded = 4; (f) item, jump and keys asserted on at least one who, one add, one remove and one people-order unit, and the exact item on a when unit.

3. Written notes: a note deleted and typed again with the same words, or two notes with the same words swapped, count nothing on their own but count as soon as any other note changes. (Low–medium. Ran it.)

   Two days: notes before [n "First", m "Last"]; after [x "First" (deleted and retyped — new hidden id), m "Last2"].
   Gives: 3 — "First removed", "First added", "Last → Last2". The stored comparison holds ONE entry (dn:2.1 Last → Last2). Without the "Last2" edit the same retype gives 0 (the comparison is empty, so unitsOf returns early).
   Same shape: [n "", m "", k "Z"] → the two blank notes swapped and one note added: 2 (the add, plus "order changed") where the record holds 1 and nothing on screen moved.
   Asked for: design §0 — "a change put back (by Undo, by hand, …) leaves no difference and counts nothing (D4163)"; §2.1 rule 2 pairs notes by id so that a swap reads 1, not so that an identical note reads 2. And the count should not exceed what the record holds for the notes.
   Cause: units.ts writtenNotes pairs strictly by hidden id, while canonicalDiff (unchanged, by position and words) decides whether writtenNotes runs at all (`notes` flag in unitsOf).
   Exact fix: in writtenNotes, (a) before emitting, pair a note only in the earlier day with a note only in the later day that has identical words — they are the same note to the reader; (b) emit the order unit only when the surviving notes' WORDS, read in order, differ between the two days (same-words notes are interchangeable, as D278 placeholders already are in people()).
   Sure: yes. Evidence: scratch-fable/probe4.txt (N9–N11), probe2.txt (N8).

4. A null entry in a day's notes makes unitsOf throw. (Low; malformed data only.)
   notes [null, {rid:'m', t:'Last'}] against the normal day → TypeError "Cannot read properties of null (reading 'rid')" at units.ts writtenNotes (`n.rid`). The stored comparison (restore.ts dayKeys → noteText) and ensureRowIds both tolerate it; legacy bare-string notes are fine here too (I ran them). A throw in the counting body would take every count on the screen with it. Fix: `n?.rid` (noteText already copes). If the host rules this out under D56 (stored data only), drop it.

5. The address on a box for a person taken off a LIST is a mix of the two days, and carries no mark saying so. (Low today; a trap for step 5. Ran it.)
   Programme list [bane, slash, pike] → [pike, slash] (bane out, rest reordered): the who unit's box is {addr 'a:2.0.0', from 'bane', to ''} with no `was`. On the live day cell a:2.0.0 holds pike. Likewise a desk's extra removed: box 'd:2.0.0.x1' when the live list has only x0. And a replacement in a list: {addr 'a:2.0.1', from 'bane', to 'rocky'} though bane sat at index 0 and index 1 held slash.
   The builder chose this on purpose (test "a lost list cell on a surviving row uses its new row number without an earlier-day mark"), and design §1 does define a who box as "one person on one place". But the Box type's comment says only a row missing from the live day needs the earlier day, so a later screen that marks or labels by box.addr will point at the wrong puck or at no cell. Fix (either): give a list departure the list's own place address (…​.L, as the order unit does), or set `was` on it; and say in the Unit type that on who units from/to are the person leaving/arriving, not the cell's before/after.

====================================================================
B. WHAT I CHECKED AND FOUND SOUND
====================================================================
- canonical.ts: the patch only adds `export` to placeJump, inputRowIds, peopleOf, entryJump. The stored comparison is untouched.
- §2.2's table: every address of a full day maps as the table says (table.txt).
- Random pairs, 12,000 comparisons (6,000 pairs both ways; one in five with every hidden id stripped): no throw; the unit list is empty exactly when the stored comparison is; every entry of the stored comparison is represented (a field by its box, a row add/remove by a unit with boxes, a person cell by a unit's keys, a note by a note unit). 0 failures. (fuzz.txt)
- People count against a count I wrote separately from §2.1 rule 3 and rule 2 (moves first, then max(left, came) per item, plus one per list truly reordered): 18,938 people-only pairs; 17 differences, all explained by things my own count did not model (the record's "ground order" entry below, and blank cells). (oracle.txt)
- Past misses, each run by hand: lists sharing mov:<day>.sim / formation / aircraft / duty stay apart (builder's test plus fuzz); a list closing up is not a reorder, and a true reorder beside a departure is kept (2); a man moved into an added row or out of a removed one = the row's unit + one move, never three, never one; desk holder → extras = 1 move; a plain ground row's name and extras are two places while an input's row is one list; ALL AVAIL twice in one list; a row moved and edited; days and notes without ids (pair by position, as the record does).
- A jet removed while its pilot moves to the surviving jet at the same address; a line removed with one man moving to a kept seat; a seat → a seat on an added line: all 2 or 3 as they should be, boxes right, `was` set on the removed side.
- Rulings: D109 (move = 1, swap = 2, order of pairing right for "Warden moves, Reaper takes his place" = 2), D4165, D4167, D4197, D4199 S1/S3, D4210 P2 and D4293 T3 for the cases they name, D4193/D4195 (nothing outside the day's printed content can reach the count).

====================================================================
C. WHERE THE SPECIFICATION IS UNCLEAR, OR I CHALLENGE THE DESIGN
====================================================================
1. Replacement pairing across DIFFERENT seats of one item — a reading that goes past his words. Design §2.1 rule 3 pairs "what is left on one item … one-for-one", and the code follows it (test "D4166 replacements pair across places on one item"). Result: Ranger taken off jet 1's front seat and Pike put in jet 2's back seat of the same flying line reads 1 (today 2); a desk's holder leaving and a different person joining its extras reads 1 (today 2). D4166's own words cover one seat or one crowd ("a flying seat, a sim seat, a desk's holder, a ground row's name and a crowd"), and D109 began from one marked puck beside "2 pending" — here it is two marked pucks beside "1". Nothing in the design marks this as a reading. Either put it to him (worked case: the two jets) or pair leftovers per PLACE (seat, or list; an input's row is already one list), which keeps every number in §2.4 and §7. A one-line change in people(): drop the last pair() pass.

2. In-time/traffic: no rule for a reorder beside a change (finding 1). People lists already have the right rule: survivors out of order = the list's order, once; what is left pairs up. Applying the same to lines gives 2 for "EAGLE dragged up, VIPER retimed" (order + VIPER 0700 → 0705) and removes the false pairs. D4210 P2 says "alone", so this is a new reading and should be written into §2.2a (his call if the host thinks it needs one).

3. "Start and end of a row: 1" (§2.4, §7) holds only while the row does not change place. On the time-sorted Ground Programme a plain row retimed past its neighbour reads 2 (times + "order", the record's own mov:ground entry — today 3). Ran it (probe3 G1). For an input's row today's count folds that order entry into the input (publish.ts groundOrderMovedOnlyBy); step 2 must carry that fold over, and the design should say what a plain row reads.

4. Shape for the steps that follow — workable, four cautions:
   - A who unit is four different things under one aspect (move, replacement in one place, replacement across places, lone in/out), told apart only by the number of boxes and blank from/to. Step 2's "the man swapped out to a seat elsewhere" logic and the lines' words will both have to re-derive it; a small `kind` on the unit would be safer.
   - people() is closed and sees only the two days. An input with no row on the day still has people to count and to pair with seats (today's "move between two inputs is one"); step 2 will need a second pairing body beside this one, and two bodies can disagree. Consider letting people() take extra places.
   - All line units of one list share item, aspect, address and keys, so a line cannot find its own history entries, and two identical added lines are indistinguishable.
   - unitsOf recomputes the stored comparison and then walks each day up to four more times (canonicalContent twice in wholeRows, dayKeys twice in people). Fine for pending; for "new" on seven days per person it may matter for D4162 — accept an already-computed comparison as an optional argument.

====================================================================
D. THERE BEFORE THIS CHANGE, NOT WORSENED — one line each
====================================================================
- An input's row gaining or losing ALL / ALL AVAIL enters or leaves the ground list, and the record writes an "order" entry for it in one direction only; the unit repeats it (box ["h"] → ["g","h"]).
- A sim row moved between sim kinds leaves no value entry in the record; the unit shows an order with an empty "before". No mover in the app does this.
- Notes without hidden ids: a swap reads 2; days without ids pair by position (legacy data, D56).
- A blank cell added to a people list counts 1, shown as "order" (as today).
- engine/units.ts now sits beside state/units.ts, which is about something else (a name clash only).

## Opus: security, the rulings, the tests

Copy read: D:/raptor-work/501/read-opus (255e898b17, base 7aa70b1b4c).
Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501, 20 Dec 26)". Last heading: "Running things".
Withheld material: none met. I did not open HANDOFF.md, a builder's order or report, or another reader's report.
No existing file changed. I added only `raptor-port/src/engine/zz-*.ts` and files in `scratch-opus/`. `units.test.ts` as delivered: 61 of 61 pass (run as a copy against an unchanged copy of `units.ts`).

#### FINDINGS, worst first

**1. A wave's line count depends on which of two equally long matches the code picks. The same two versions give different numbers forward and back.** (Ran it. Sure of the numbers. The "right" number rests on the reading below.)
- Case A: in-times `[VL, RU]` → `[RU, VL, HK]` (two lines swapped, one added).
  - The code gives **3**: VL removed, VL added, HK added. The reverse comparison gives **2**.
- Case B: `[A, C, B]` → `[B, C, X]` (middle line untouched, the two outer lines changed).
  - The code gives **4**: A removed, C removed, C added, X added. The reverse gives **2**.
  - The untouched line C is drawn as both removed and added.
- What the specification asks:
  - D4197 counts each *changed* line once, so case B is 2 (A→B, B→X).
  - Design §2.2a steps 1–3 give 2 in both cases once the right longest run is matched. The design does not say which run wins a tie.
- How common: over all pairs of 2- and 3-line lists from five different lines, pure reorders left out (6,000 pairs), 480 count more than necessary and 960 differ forward against back. Dragging a line and then adding or editing one is enough. Traffic uses the same code.
- Cause: `units.ts` `matchInOrder`, called from `waveLines`. On a tie (`lengths[i+1][j] >= lengths[i][j+1]`) it always skips the old line, whatever that does to the gaps.
- Fix: in `waveLines` only, take the longest run that leaves the fewest units (sum over gaps of max(old left, new left)).
  - Working version: `matchLines` in `scratch-opus/fixtry.mjs`. With it all 61 tests pass, and cases A and B read 2 both ways.
  - Keep `matchInOrder` for people. I found no such tie there: by reasoning, a person-list reorder counts the same both ways.
- Add both cases as tests, in both directions. The seeded "same count both ways" test misses this: its line edits never produced such a tie.

**2. The tests leave much of the function unheld. I broke a copy 30 ways, one at a time, and 19 breaks passed all 61 tests.** (Ran it: `scratch-opus/mutate.mjs`, results in `mut.txt`.) The current code is right in these places; nothing guards them for steps 2–5.
- Breaks that give a wrong number. Each was confirmed against a test of mine in `zz-opus3.test.ts` that passes on the real code and fails on the break:
  - A desk's extras treated as a different item from its holder. Holder out and a new extra in should be 1.
  - A sim's passengers, or its rear seat, treated as a different item. Front out and rear in should be 1. Passenger out and extra in should be 1.
  - A man on a removed row and also on an added row counted as a move on top of the two rows (past miss 4, "counted twice"). This is the `x.kept || y.kept` guard.
  - `inputRowIds` ignored altogether. On a row that came from an input, the first person leaves and the next takes the name box: that should be 1 "who" with one box. No test covers it, though the plan calls the input case out.
- Other breaks that also passed, not each tied to a wrong number:
  - `inputRowIds` read from the later day only.
  - The blank-only case (`!changed`) dropped. That is the "units empty while the stored comparison is not" guard of past miss 9.
- Breaks to where a line points and how it finds its history (past miss 1). All of these passed:
  - a person line's `jump` emptied, or pointed at the place he left
  - a person line's `keys` missing the place he left
  - a person line's `item` naming the place he left
  - a list reorder's `keys` emptied
  - a whole added or removed row's `keys` or `jump` emptied
  - an in-time line's `item` changed
- Cause: the `check` helper in `units.test.ts` compares only aspect and boxes. `jump` and `keys` are asserted in four tests, none of them for people or whole rows.
- Fix: add the four number cases above. Then assert `item`, `jump` and `keys` for one seat move, one list replacement, one list reorder, one row added, one row removed and one in-time line.
- Not test gaps in my view: the tie-break break, the two passes that change only pairing preference, and the replacement guard (`x.kept && y.kept` on the same item), where I could not show a different number.

**3. A written note deleted and typed again in the same words counts nothing alone, but adds 2 as soon as any other note changes.** (Ran it. Sure of the numbers. Low to medium.)
- Base notes One, Two. Delete Two and type "Two" again, so it gets a new id: **0**. Also reword One: **3** (One reworded, Two removed, Two added). The stored comparison holds 1 entry and today's count is 1.
- §2.1 rule 1 and D109 ("a move put back is nothing") point to 1. §2.1 rule 2 pairs notes by id, so the code follows the letter but contradicts itself between the two cases.
- Cause: `writtenNotes` runs over every note once one `dn:` entry exists. The stored comparison is by position and never saw the retyped note.
- Fix: after pairing by id, an unpaired old note and an unpaired new note at the same position with the same words count nothing.
  - Tried in `scratch-opus/notefix.mjs`. All 61 tests still pass, and "no units exactly when no stored entry" holds over every list of up to three notes drawn from three ids and two texts.

**4. Four of the five tests marked "safeguard" are not safeguards by the plan's own meaning.** (By reading. Sure. Low.)
- The plan's "Rules for every step" defines a safeguard as a test that already passes today.
- Only "safeguard D4197 D4207 stored comparison keeps one in-time entry…" qualifies. It calls only functions that already existed.
- The other four call `unitsOf`, so they could not pass before this step: the sim-row split, D4192, D4195, and D4193/D4203.
- The three never-count tests (D4192, D4195, D4193/D4203) are also close to past miss 10.
  - They hang invented fields (`sign`, `calendar`, `dayRmk`, `docId`, `mod`) on a day and expect an empty list.
  - `unitsOf` returning `[]` always would pass them. They can fail only if the stored comparison itself starts reading those names.
  - The comment above them half says so.
- Fix: drop "safeguard" from the four, and say in the titles that the three prove only the boundary of the day record. The real proof must come through the doors in step 2.

**5. A comment states the builder's reading as his ruling.** (Sure. Low.)
- `units.ts` in `people()`: "D278: identical placeholders are interchangeable". One test title cites D278 the same way.
- D278's full row says only that ALL / ALL AVAIL may stand on a row twice.
- The behaviour is sensible; the citation is wrong. Reword it as the agent's reading.

#### MAIN JOB: SECURITY AND RULINGS
**Security: nothing found in this step.**
- `unitsOf` and `aspectOf` are pure. They read only the two days handed in, write nothing, and do not check or know who is signed in. The inputs are not changed (a deep-frozen test holds that).
- The three functions newly exported from `canonical.ts` are read-only helpers. Nothing else in that file changed.
- Two things for later steps to carry, not faults here:
  - **Scheduler-only words.** `boxes` hold the full before and after words of scheduler-only notes (`sn:`, `pn:`, `dtn:`, `gn:`), with no mark saying so except the `␟public` tail on a public one. D4195 has View-only Sched keep the note as issued. Any later caller that passes units to the issued face, or to anyone who may not see the working copy, must drop them itself.
  - **No check on the two days.** The function does not check that both days are the same date or the same squadron. Names are folded through whichever roster is loaded (already so in `dayKeys`). Step 3's caller must guarantee both.

**Existing tests:** none weakened, skipped or loosened. The patch touches only the file map, the three exports, and two new files.

**Rulings against the full rows** (D109, D4165, D4166, D4167, D4193, D4195, D4197, D4199, D4210, D4293): the code follows the design's reading of each. Where the design itself parts from a ruling is under "Specification unclear".

#### CHECKED AND SOUND (by hand-made days, both directions)
- Every worked number in §2.4 that belongs to this step, including both lists of one wave reordered = 2 and the zeros of rounds 12 and 13, has a test with the right expected value.
- The `aspectOf` table matches §2.2 for every address, including the split area addresses and both area times as "when".
- Two or more lists sharing one `mov:` address stay apart.
- A list closing up adds nothing. A true reorder beside a departure or a replacement is kept.
- These moves and swaps give the right number:
  - a man into an added row, or out of a removed one
  - holder to extras, and holder swapping with an extra
  - a three-man rotation
- Repeated ALL in one list, and one of two ALLs moved to another row, give the right number.
- Days with no ids at all still count and never go empty.
- A row moved and edited keeps its own times and words.
- "No units exactly when no stored entry" held in every case I tried.

**Already there before this change, neither worse nor newly reached:**
- A sim passenger added and then removed leaves a blank in the list and reads 1 ("order") though nobody changed.
- A row moved to another parent or another sim kind is barely seen by the stored comparison. I found no mover in the app that can do it.

#### SPECIFICATION UNCLEAR OR AGAINST ITSELF (for the host)
- **a. Retiming a ground row past another.** Two ground rows at 08:00 and 10:00, list not arranged by hand. Move the first to 11:00–12:00: the code gives **2** ("when", plus "order" for the ground list). Today gives 3.
  - §2.4 says "start and end of a row 1", and D4165 counts a row's times once. But the list redraws itself in time order and §2.1 rule 2 counts that as a reorder.
  - Nobody reordered anything, and this is an everyday edit. It needs a decision before the switch goes on.
- **b. In-times that slip onto each other's text.** `[0600, 0630, 0700]` → `[0630, 0700, 0730]`: §2.2a step 1 gives **2** (0600 removed, 0730 added). D4197's words ("each line should be counted individually") suggest 3. The seeded lines carry a wave and flight name, so it is less likely there.
- **c. A replacement across two jets.** §2.1 rule 3 pairs one out and one in across the whole flying line, so Ranger out of jet 1's front seat and Pike into jet 4's rear seat is **1**. D4166's full row describes a seat, a desk's holder, a ground row's name, or a crowd, and says each person only added or only taken off counts once, which would be 2. The same question covers a desk's holder out and an extra in. The code follows the design. I did not find this reading put to him, though I did not search every answers file.
- **d. A reorder beside a changed line.** §2.2a step 4 covers a reorder "and nothing else". It does not say what a reorder plus one added or changed line should read, nor which longest run wins a tie. Finding 1's fix settles the tie. The wording should be added.
- **e. What address a departure's box carries.** For a man gone from a list that closed up, the box is the row's new position with his old place in the list (for example `a:2.0.0` from "a" to "" while that place now holds "c"). The design does not say whether that should be marked as an earlier-day address. The stored comparison does mark such holes `was`. A later screen that reads the live value at that address would show the wrong person.
