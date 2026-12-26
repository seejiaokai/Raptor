# [DRAFT-COUNT-HANDOVER] step 1, the fix round's four blind reads, word for word (chat 504, 21 Dec 26)

The commit read: 0efc48bbb5 (base 255e898b17). The brief: `D:/raptor-work/504/read-brief.md`. The host's record of them:
`2026-12-21-draft-count-step1-fix-record.md`.

## Astra 1 — the record

Copy: D:/raptor-work/504/read-astra1
Revision: 0efc48bbb5885df048e93c94550acd91d101ff34, base 255e898b17
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, fix round 1 (chat 504, 21 Dec 26)
Last heading: Your copy
Withheld material seen: None. Export preparation time was not supplied.

VERDICT: Further fixes needed before step 2.

F1 — Fixed. Both wave lists agreed with the independent minimum.
F2 — Fixed but broke something else. Repeated placeholders can still put a departure on an untouched cell.
F3 — Fixed but broke something else. An input row without a row id can count three changes instead of one.
F4 — Still broken on a competing tie. The minimum count and independence from hidden ids passed.
F5 — Still broken. Duplicate wording can create a false reorder.
F6 — Fixed but broke something else. A genuine reorder can disappear when both rows are retimed.
F7 — Fixed. Both lists count order and changes independently.
F8 — Still broken. The tests accept incorrect desk and simulator destinations and history keys.

FINDINGS

1. A genuine Ground reorder disappears — 2 instead of 3.

High confidence. Reproduced in both directions, including through the actual move and Auto sort commands.

Earlier day — A at 08:00, B at 08:00, automatic order.
Later day — B at 09:00, A at 09:00, automatic order.

Move B above A, change both starts, then Auto sort. The tied times preserve B above A.

Actual — two time lines, one for each row. The stored comparison also contains the Ground reorder, which the grouping drops.

Required — those two lines and one Ground order line, A,B → B,A. Neither time change explains the reversal because the two starts remained tied.

Cause — units.ts, listOrders. It removes every retimed survivor before checking whether an independent reorder remains. Here that leaves two empty lists, which necessarily agree.

Fix — retain the order change whenever surviving rows reverse their relative positions despite being tied on both days. Suppress only inversions explained by the changed time ordering. Keep the existing manual-order and unaffected-survivor checks. Add this case and its inverse.

The earlier code returned all three lines.

2. Retyping a duplicate note invents a reorder — 2 instead of 1.

High confidence. Reproduced both ways.

Earlier — First (x), Last (y), First (z).
Later — Last (y), First (new id).

Remove the first note and retype the remaining First without changing its wording.

Actual — removal of First at earlier position 2, plus an order line moving Last ahead of First.

Required — removal of First at earlier position 0 alone. Last and the remaining First have kept their relative order. The reverse is one insertion at position 0.

Cause — units.ts, writtenNotes. After preserving surviving ids, it gives a retyped note the first missing identity with matching words. It takes x when z preserves the order.

Fix — keep surviving ids as anchors. Match unmatched equal wording in order around those anchors, maximising matches and then minimising unnecessary reorders. Pair any remaining equal words across the anchors only after that. Keep the original identities separate from the temporary pairing used for comparison.

There is a related address problem. First (x), Last (y) → Last (y), First (t) correctly counts one reorder, but the returned later order contains x, which no longer exists. Return the actual later identities y,t in the after box. I reproduced that too.

3. A repeated placeholder is taken off an untouched cell.

High confidence. Reproduced in both directions on all five list kinds.

Earlier — [ALL, ALL AVAIL, ALL, Ranger].
Later — [Blade, Ranger, ALL, ALL AVAIL].

Actual — two lines, the order and a replacement represented as ALL leaving earlier cell 2 and Blade entering cell 0. Cell 2 contains ALL on both days.

Required — two lines, the order and ALL → Blade at cell 0. The reverse replacement is also at cell 0.

The stored comparison names cells 0, 1 and 3. It does not name cell 2.

Cause — units.ts, people and matchInOrder. The longest ordered pairing can consume one copy of ALL at a different position before the pass that protects untouched cells. Giving unchanged positions a lower-priority score cannot prevent this.

Fix — determine whether the common people require a reorder separately from assigning actual cells to departures and arrivals. Reserve every identical token at the same cell first for the latter assignment. Match remaining identical tokens, then perform moves and replacements. Preserve the earlier-day marker on genuine list departures.

The earlier code correctly returned the single replacement box at cell 0 in this example.

4. An input without row ids is split into a seat and a list — 3 instead of 1.

High confidence in the function result. Limited live exposure because normal creation assigns row ids. This is a fresh hand-made day of the kind the brief explicitly requests.

Earlier — an input's Ground row, Ranger in the name box and Blade underneath.
Later — the same input, Blade in the name box and Pike underneath. Both rows have the same input reference and neither has a row id.

Actual — Blade moves from extras to the name box, Ranger leaves the name box, Pike joins extras. Three lines in either direction.

Required — one replacement, Ranger leaving the earlier name box and Pike entering the later first extra. Blade stays on the same list.

Cause — units.ts, people, using canonical.ts inputRowIds. That helper recognises input rows only when they have row ids. The new restriction on replacements then prevents the remaining two people from pairing.

Fix — in the new grouping, include the positional identity of an id-less input row when the comparison uses positional matching. Honour the existing exclusion for a retained row no longer belonging to its input. Leave the stored comparison unchanged.

The same example with an id passes. The earlier code returned two lines without an id, so the fix worsens this case.

5. Competing placeholders can defeat the earlier-row tie-break.

Medium confidence because the exact ordering of competing ties needs clarification. Reproduced both ways.

Earlier —
A [ALL]
B [ALL AVAIL]
C [ALL AVAIL, ALL]
D []

Later —
A [Ranger]
B [Blade]
C [Pike]
D [ALL, ALL AVAIL]

Actual — five lines. ALL AVAIL moves B → D, ALL moves C → D, Ranger replaces ALL at A, Pike replaces ALL AVAIL at C, and Blade joins B.

An equally short result moves ALL A → D and ALL AVAIL C → D, replaces ALL AVAIL with Blade at B and ALL with Pike at C, and adds Ranger at A. This honours the earliest possible departing row. The reverse comparison chooses this latter pairing.

Cause — units.ts, reserveReplacements. Visiting later rows first influences the result but does not guarantee that preference after a later pairing displaces an earlier one.

Fix — after establishing the maximum number of replacements, settle each tied move in day order, retaining a choice only if the remaining maximum is still achievable. Test the competing case with shuffled ids and reversed comparisons.

The number itself is correct. I found no dependence on the spelling of the ids.

6. Desk and simulator destinations can break without failing the tests.

High confidence. Proved by deliberate breakage in a disposable copy.

For example, use a surviving simulator row whose pilot changes from Ranger to Pike. The required result is one replacement on that simulator's pilot seat, with its simulator item, live destination and stable history key.

I deliberately made every person line targeting a desk or simulator return the item “wrong”, no destination and no history keys. All 120 counting tests still passed.

Cause — units.test.ts, check and the desk/simulator cases. The common comparison checks the number, aspect and boxes. The additional destination checks do not cover those cases. The address table tests the classifier separately, so it cannot catch this break.

Fix — assert complete returned lines for desk holders, extras, simulator seats, passengers and extras, including moves into those places and a row moved before the edit. Check the actual item, ordered destination alternatives and history keys against independently written expectations. Repeat the deliberate break and require those tests to fail.

WHAT I CHECKED AND FOUND SOUND

Stored record

The patch contains exactly two paths, units.ts and units.test.ts. Its reverse application check passed, and both exported file hashes match the patch. I also reconstructed the earlier counting function in a throwaway file and verified its hash against the patch.

No production caller uses the new function. The stored comparison, publication, signature and amendment-counting paths are unchanged by this fix.

Purity and entry coverage

The function changes neither supplied day. The frozen-day checks passed, including a mixed comparison with 90 crew rows and two 360-line wave lists. That comparison returned 126 units in about 18 milliseconds on this run.

I cannot certify that every stored entry is represented. Finding 1 is a counterexample.

Otherwise, the grouping retains ordinary changed values, whole added and removed rows, their children, separate lists sharing a move address and the people affected by structural changes. Positional shifts caused by a list closing up are intentionally represented by the departure or arrival rather than separate changes. An automatic Ground movement genuinely explained by a retiming is intentionally covered by that time line.

I found no valid example producing zero units with a nonempty comparison.

Undo, Redo and reload

I used the application's own commands to remove the first person from an issued three-person meeting. The result followed 0 → 1 → 0 → 1 through the edit, Undo and Redo. A JSON round trip preserved the complete units. Reading them left the schedule, issued record and stored comparison unchanged.

Independent minimum

I wrote a separate exhaustive search covering moves, replacements, repeated placeholders, internal reorders and added or removed rows.

- 76,832 directed crew comparisons with two permutations of the row ids. All counts agreed.
- 233,240 stored crew and structural entries checked against the returned history keys. All covered.
- 7,744 directed wave comparisons using independently enumerated matching subsets. Both in-times and traffic agreed.
- The larger frozen-day comparison also agreed in both directions.

Affected tests, run one file at a time

- Engine units — 120 passed.
- Pending units — 22 passed.
- Canonical comparison — 6 passed.
- Canonical wiring — 4 passed.
- Input count — 66 passed.

Total — 218 passed, zero failed.

To avoid writing through the linked dependencies, I disabled caching and used a temporary configuration retaining the project's setup and ordinary single-file ordering. The first configuration-loading attempt failed before running any tests. The subsequent runs completed successfully.

No browser, installation, full suite or separate type check. All throwaway files were removed. The exported working tree is clean.

PRE-EXISTING LIMITATIONS

- Strict independence from outside state cannot be proved for free-text callsigns. The existing comparison consults the current roster. I reproduced unchanged day arguments changing from zero to one after a callsign change. Stable person ids avoid that example. This fix did not introduce it.
- The existing stored comparison can be asymmetric when two simulator rows are split between kinds. The supplied safeguard explicitly preserves that behaviour.

SPECIFICATION POINTS

The current design incorporates D4308 and D4309. The build plan's older wording about pairing within one item is broader than D4308. I followed the later same-place ruling.

The requirement for equal counts in both directions conflicts with preserving an asymmetric empty stored comparison for the simulator split above. The existing test gives the stored comparison priority.

The Ground wording should explicitly cover rows tied before and after a retiming. The placeholder tie rule should specify whether the earliest possible move must win across competing kinds of placeholder, or whether any deterministic day-order traversal is acceptable.

Rulings: none this session.

Walk: not performed, as required by the read-only brief.

## Astra 2 — every action

Copy: D:/raptor-work/504/read-astra2
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, fix round 1 (chat 504, 21 Dec 26)
Last heading: Your copy
Revision supplied: 0efc48bbb5885df048e93c94550acd91d101ff34
Withheld material seen: None. I read only the title of HANDOFF.md.
Preparation time: Not supplied.

Verdict: Further fixes needed before step 2.

F1–F8

F1 — fixed. The longest ordered match and fewest remaining edits give the requested numbers in both directions.

F2 — still broken. Repeated placeholders can still put a departure on an untouched cell. A replacement can now suffer this too.

F3 — fixed but broke something else. Separate seats and lists count correctly on ordinary days. An input row without a row ID can now count three changes for one replacement.

F4 — still broken. The minimum count works in the cases checked. Equal choices can still select the wrong row.

F5 — still broken. Retyping a repeated note can introduce a false reorder and identify the wrong deletion.

F6 — fixed. Automatic Ground order and manual order behaved as specified.

F7 — fixed. The two wave lists count independently, including a reorder beside changed lines.

F8 — still broken. Address classification is substantially stronger. The tests still allow incorrect destinations and history links through.

Findings, worst first

1. Retyping an identical note invents a second change

High confidence. Reproduced in both directions, including with newly minted note IDs.

Earlier notes:

- a — Check
- b — Brief
- c — Check

Later notes:

- b — Brief
- d — Check

Delete the first Check. Delete and retype the remaining Check in its existing place.

Actual — 2.

- Remove Check from dn:2.2, the last earlier note.
- Reorder [a,b] to [b,a].

Expected — 1.

- Remove Check from dn:2.0, the first earlier note, marked was:true.
- No reorder. Brief still precedes the surviving Check.

Without retyping the second Check, the same deletion correctly gives 1.

Cause — units.ts, writtenNotes, lines 172–176. The first missing note with matching words wins. That pairs the retyped Check with the wrong earlier Check. The subsequent order comparison faithfully counts the resulting artificial crossing.

Fix — preserve surviving identities, then match equal missing and new words in the order of the surviving notes around them. Prefer a matching that preserves the order of all surviving words whenever possible. Only emit an order line when no such matching exists. Keep the actual earlier and later identities available for the order boxes.

Proof — scratch-astra2/zz-edge.test.ts, “note deletion with/without retyping including new real IDs”, and zz-verify.test.ts, “real notes”.

2. A repeated ALL AVAIL still names an untouched cell

High confidence. Reproduced using setSlotVal on all five list types, with the two actions in either order and the comparison reversed.

Earlier list:

[ALL AVAIL, Ranger, ALL AVAIL, Blade]

Later list:

[empty, Blade, ALL AVAIL, Ranger]

Remove the first ALL AVAIL and swap Ranger with Blade.

Actual — 2.

- One order line.
- ALL AVAIL leaves cell 2, marked was:true.

Expected — 2.

- The same order line.
- ALL AVAIL leaves cell 0, marked was:true.

Cell 2 was untouched. The reverse comparison wrongly adds ALL AVAIL there too.

The affected addresses are:

- Programme — a:2.0.0
- Desk extras — d:2.0.0.x0
- Ground extras — g:2.0.x0
- Sim passengers — s:2.amt.0.pax.0
- Sim extras — s:2.oft.0.x0

I also reproduced a newly wrong replacement using the programme's actual placement functions.

[ALL, Ranger, ALL] → [Blade, empty, ALL, Ranger]

The earlier implementation reported ALL → Blade in cell 0. The fix instead reports ALL leaving cell 2 and Blade entering cell 0. Cell 2 still contains ALL.

Cause — units.ts, matchInOrder and people, lines 379–407. Keeping the longest ordered match takes priority over preserving an identical person in an identical cell. The later same-cell pass cannot reclaim a copy already consumed by that match.

Fix — determine which occurrences survive by reserving identical occupied cell-and-person pairs first. Match the remaining occurrences by person. Determine whether the survivors changed order separately, using their original and final positions. Keep ordinary closing-up free of an order charge. Apply the existing day-wide move and replacement pairing to the genuinely unmatched occurrences.

Proof — zz-edge.test.ts, all five “swap and remove via slots” cases. zz-special.test.ts, “drag to append and replace”. zz-scan.test.ts found 54 wrong-cell cases among 2,084 qualifying pairs, including eight where the earlier implementation named the correct replacement cell.

3. Equal moves still depend on unrelated departures

High confidence. Reproduced with four surviving programme rows.

Earlier:

A [Ranger], B [Blade], C [ALL], D [Ranger]

Later:

A [ALL], B [ALL], C [], D []

Actual — 4.

- ALL moves C → B.
- Ranger → ALL on A.
- Blade leaves B.
- Ranger leaves D.

Expected — 4.

- ALL moves C → A.
- Blade → ALL on B.
- Ranger leaves A.
- Ranger leaves D.

The move should use the earliest equally good destination, A. Remove just the change on D and the code does choose A. Reverse the four-row comparison and it chooses A too.

Cause — units.ts, reserveReplacements, lines 326–360, and people, lines 449–460. Reversing the events before constructing the replacement search does not guarantee the required row-order tie-break. An unrelated occurrence can change which person's alternatives the search considers first.

Fix — retain the maximum number of replacements, then settle equally good moves explicitly in earlier departure and later arrival order. For each candidate, accept it only if the remaining matches can still achieve the optimum. A minimum-cost matching with explicit priorities is another way to implement the same rule.

Also reproduced after reordering the destination rows. The earlier day's order can win over the later day's actual arrival order.

Proof — zz-special.test.ts, “tied replacement”, zz-edge.test.ts, “F4 isolation and control”, and zz-verify.test.ts, “earliest live arrival wins after row reorder”.

4. An input row without a row ID splits into a seat and extras

High confidence in the result. Limited reach because ordinary saved days receive row IDs.

Earlier Ground input row, source s, no row ID:

Ranger in the name box, Blade in extra 0.

Later, same source and position:

Blade in the name box, Pike in extra 0.

Actual — 3 in either direction.

- Blade moves from extra 0 to the name box.
- Ranger leaves the name box.
- Pike enters extra 0.

Expected under F3 — 1 replacement with two boxes.

- Ranger leaves g:2.0, marked was:true.
- Pike enters g:2.0.x0.
- Blade stays on the list.

The same pair with a row ID gives the correct single replacement. The earlier implementation gave 2 without an ID. The fix increases that to 3.

Cause — canonical.ts, inputRowIds and placeOf, together with units.ts, people. Only rows with IDs enter the collection of input rows. The previous same-item replacement accidentally joined two of the three remaining events. Removing that pairing exposes the additional error.

Fix — within the new grouping, recognise a surviving input row by its positional Ground key when both days use positional addressing. Keep the existing source and kept-row conditions. Do not change canonicalDiff or the existing published comparison.

This is a failure of the expressly requested no-ID test case. I did not establish a normal saved-day route that leaves these IDs absent. The host should distinguish that limited reach from a live publishing defect.

Proof — zz-matrix.test.ts, “idless input promotion and replacement”, against the identified control in zz-routes.test.ts.

5. The changed tests allow broken sim destinations and history links

High confidence. Confirmed by deliberately breaking a throwaway implementation.

Earlier sim front seat — pilot.
Later sim front seat — Pike.

The correct result is 1 replacement at s:2.amt.0.p, belonging to sr:2.amt.ma.label, jumping to the front seat with the sim label as fallback, with history key s:2.amt.ma.p.

I changed every sim person unit in the temporary implementation to return the wrong item, no jump and no history keys. All 120 tests still passed. A separate assertion checking the complete returned unit failed as intended.

Cause — units.test.ts, check, and “D4166 sim seat replacement and move, passenger out and a different extra in”. The common comparison strips item, jump and keys. The separate assertions cover selected examples but leave this entire sim path unprotected.

Fix — assert complete expected units for sim seat replacements, passenger and extra departures, moves between them and a reordered sim row. Do the same for desk and Ground replacements. Include both directions and verify each deliberately broken path fails its own test.

Proof — zz-mut.ts, zz-mut.test.ts and zz-special.test.ts, “mutant”.

What I checked and found sound

The original tests passed one file at a time. 599 tests passed across 22 files, including all 120 in units.test.ts.

I also ran 6,844 paired field comparisons covering 58 individual edits, combinations on the same and different items, both action orders and reversed comparisons. The field grouping and values passed.

The routes checked were:

- Add, delete and duplicate — board.ts, boardMbtn, addLine, addWave and addWaveFromTpl, through wholeRows. Whole waves, formations, jets, duty blocks, desks, programme, sim and Ground rows retain their own contents. A removed parent absorbs its children.
- Drag, swap, replace, append and clear — drag.ts, applyDrop, view.ts, placeArmed, Shell.tsx and slots.ts, setSlotVal and fillSlot. Ordinary seat moves, two-seat swaps and same-place replacements passed, subject to findings 2–4.
- Retime and reword — textedit.ts, routeFocusOut, board.ts, boardChange, slots.ts, txtSet, and restore.ts, dayKeys. Start and end group together. Flying times and area times group together. Words, stores and marks group separately.
- Cancel, change the reason, red box, Info only, role, standby and Flies — boardMbtn, cxCommit and rollCx. Their stored values stay with the correct words group.
- In-times and traffic — interactions.ts, routeClick, textedit.ts, routeFocusOut, Modals.tsx, airEdit, and reorder.ts, moveInTime and sortInTimes. The supplied examples passed. Moving a wave before or after editing its lines preserved the correct live destination.
- Manual reorder and Sort all — reorder.ts, applyMove, the individual movers and sortDay. Separate sim kinds, formations, aircraft and duty lists sharing an order address stayed separate. Automatic Ground retiming was suppressed correctly. Manual order remained visible.
- Switch plan, load version and template — board.ts, switchDraft, drafts.ts, draftSelect and loadVersionToWorkingCopy, and daytpl.ts, applyDayTpl. A real six-row plan switch counted six changed rooms. Edits before and after switching followed the resulting plan. The existing version and template suites passed.
- Written and section notes — note.ts, mkNote, slots.ts, txtSet, view.ts, toggleNotePub, and writtenNotes. Simple retyping, insertion, removal, swaps, wording and publicity changes passed, subject to finding 1.

Refusals, skips and fallbacks

- Empty comparison returns no units. Identical values, equivalent time formatting and display-only section changes add nothing.
- Invalid times, a brief after take-off, an invalid row move, a cross-day row reorder, a duplicate named person, a placeholder in a flying seat and an unavailable plan, template or version leave the prior count intact in my checks.
- Whole-row additions and removals absorb unmatched occupants. A move with one surviving end retains its person line. A person present only on removed and added rows adds no move.
- Repeated list entries, blanks, closing-up and true reorders retain the stored comparison. The duplicate-address exception is finding 2.
- Missing sim kinds act as empty lists. Missing parents do not invent child reorders. An omitted ID falls back to position, with finding 4 as the exception.
- Unknown changed fields fall back to words. An unrecognised move retains one order line with empty before and after values. I injected future comparison entries to exercise these otherwise unreachable branches.
- No case I ran produced zero units from a nonempty comparison.
- A large hand-made day with 150 programme rows and 500 lines in each wave list returned 154 units in each direction. Both comparisons together took about 54 milliseconds in my final run. I found no search cutoff.

Test files run

Engine — units, canonical, canonical.wire, daydelta, pendunits, drafts, restore, rowids, reorder, sort, signsort, daytpl, accept, rallybox, personid, audit-d-published, audit-d-keyspace, rulesfirst-2-standby and editlog-unit, all .test.ts.

State — inputcount.test.ts.

UI — boardland.test.ts and notepub.test.tsx.

The review covered the stored-day grouping and representative real writing functions. I did not exercise every possible combination through a rendered control. No browser, full suite, build or installation was run. A scratch test configuration kept caches away from the linked dependencies and used the ordinary single-file test ordering.

Pre-existing issues kept separate

- Splitting two surviving sim rows between two kinds gives 0 one way and 1 the other. canonicalDiff already does this, and the existing test explicitly preserves it.
- A no-ID input row that merely promotes its next member already counted an extra move before this patch.
- A list's jump generally points at its first cell or row head, even when another cell changed. That is the existing placeJump convention.

Specification and remaining ambiguities

- F1–F7 agree with the updated design §2. The build plan still says one replacement per item. D4308 of 21 December narrows D4166 of 16 December to one place or list. I followed D4308.
- D4309 of 21 December supplies the mixed reorder rule absent from the older step-1 examples. D4293 of 20 December supplies the separate-list rule. I followed both.
- “Same number both ways” conflicts with the stored-comparison emptiness rule for the split-sim case above. Both cannot be met there without changing the stored comparison.
- “The row's place on the day” needs a precise definition for automatically sorted Ground rows. With stored order 10:00, 08:00, 12:00 and ALL on the first two rows moving to the third, the code chooses 10:00. The displayed first row is 08:00. I reproduced both storage orders with the same displayed order. I recommend using displayed order for the tie, while retaining the actual stored cell addresses.
- Retyped notes use the earlier identity in both sides of an order box. For [a:Check, b:Brief] → [b:Brief, d:Check], the returned later order is [b,a]. The count is correctly 1, but a no longer exists on the later day. The contract should say whether these boxes contain comparison identities or the actual identities on each day.

No existing source or test file was changed. Throwaway reproductions and results are in scratch-astra2. No commit or push.

Rulings: none this session.

## Fable — safety and the design

READ REPORT — [DRAFT-COUNT-HANDOVER] step 1, fix round 1 — fresh blind reader (Fable)

Copy read: D:/raptor-work/504/read-fable (export of 0efc48bbb5885df048e93c94550acd91d101ff34, base 255e898b17).
Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, fix round 1 (chat 504, 21 Dec 26)". Last heading: "Your copy".
Withheld material seen: none. I saw the file names at the copy's root (HANDOFF.md among them) but opened none of them. I opened only: units.ts, units.test.ts, canonical.ts, restore.ts, rowids.ts, order.ts, grouprows.ts, note.ts, parts of reorder.ts and slots.ts, design.md §2 and §7, build-plan.md §"Rules for every step" and §Step 1, and the full rows of D109, D4165, D4166, D4167, D4197, D4199, D4210, D4293, D4308, D4309.
Files changed in the copy: none. My throwaway files (src/engine/zz-*.ts) are removed again; copies and every output are in scratch-fable/. units.test.ts still passes 120 of 120 after I finished.

SHORT ANSWER
I found no fault in the code that gives a wrong number on a day the app can make. All of F1 to F7 are fixed. F8 is fixed in the main, with five places where the tests do not hold what the code does (finding 1). The rest are small edges and cautions for the steps that follow.

F1 TO F8
F1 — fixed. Ran every example in the brief. Also checked 5,897 random pairs of lists up to nine lines against my own separate count: no difference, same number both ways.
F2 — fixed. All five kinds of list, both directions, plus an input's row. One edge left: finding 3.
F3 — fixed. Seat to a different seat, holder to extras, and an input's row as one list all read as the brief says.
F4 — fixed. Checked 30,000 random pairs of small days (four lists and four seats, placeholders and names repeated, blanks) against my own exhaustive fewest-lines count: no difference. Renaming every row id so their sort order flips changed nothing on 5,407 mixed days and those 30,000.
F5 — fixed. Both examples run.
F6 — fixed. One narrow case stays folded into the retime: finding 2, where I advise leaving the code as it is.
F7 — fixed. `[V,R,S]` to `[S,V,R2]` = 2, `[A,B]` to `[B,C]` = 2, `[A,B]` to `[B,A2]` = 2. The order line never costs more than the no-order reading (by reasoning, and by the random run).
F8 — fixed, with gaps. Item, aspect, jump and keys are held: 19 of the 24 deliberate breaks I made in a copy were caught. Five were not (finding 1).

FINDINGS, WORST FIRST

1. Five breaks the tests do not notice (units.test.ts). The code is right in all five; the tests would let a later change undo it. Sure; all run in a broken copy against a copy of the tests (120 of 120 passed each time), except where said.
   a. The weight that makes F1 true. In `matchInOrder`, change `const edit = sameCell ? 0 : positions` to `: 1`. All tests pass. Yet in-time lines `[A,A,A,B,A,A]` to `[A,A,B,A,B,A,B]` then read 3 one way and 2 the other (lines one way: A removed, B added, B added). Asked: 2 both ways (design §2.2a step 6). The real code gives 2 both ways (B added; A to B). Cause: the direct-count test stops at four lines, and the fault needs five or more. Fix: add that pair, and `[A,B,A,B,A,B,A]` to `[B,A,B,B,A,B,B,B,B]` = 4, to the "longest match, fewest edits" table; or raise the direct-count test to seven lines over two words (my 5,897 pairs took a third of a second).
   b. Written notes, an order hidden by the words. In `writtenNotes`, change `changedOrder(a) && changedOrder(b)` to `||`. All tests pass. Days: notes [n "A", m "A2"] to [m "A", n "A"] (swapped, then m retyped). The real code gives 1 (the note that read A2 now reads A), which is right by §2.2b "an order unit is for a different order of words". The broken copy would give 2 (by reading; I did not run this pair on the broken copy). Fix: add this pair as a test, both ways, expecting 1.
   c. Arrivals in the later day's order. Remove the `on.sort(...)` line in `people`. All tests pass. Days: programme rows X [ALL], Y [Ranger], Z [Blade] to rows in the order Z [Blade, ALL], Y [Ranger, ALL], X []. Real code: ALL moves from X to Z's second cell (a:2.0.1, the first row of the later day), and ALL is added on Y. Broken copy: the move goes to Y instead. Same number, 3; different lines. This is F4's "the rows' place on the day" for arrivals, held by no test. Fix: add this day, asserting the boxes.
   d. "Then same position" for wave lines. In `matchInOrder`, drop the `i === j` bonus. All tests pass, though one test's title names it. Only which lines pair can change, never the number. Fix: add a case where it decides the lines, or drop the words from the title.
   e. In `reserveReplacements`, counting people on removed rows in `surplus` (drop `if (p.kept)`). All tests pass. By my reasoning the number stays the same and only which copy is called the move changes ("a move between two surviving rows comes first"). Low. Fix: one test with a placeholder on a removed row, a surviving row and a newcomer in the surviving row's place.

2. A hand order among equal start times is folded into a retime. Ran it; sure of the behaviour, less sure it matters.
   Days, Ground list in its own time order on both: earlier G 08:00, H 09:00 (reads G, H). Later G is 09:00 and H has been put above it (drag H up, then Auto sort — reads H, G). It gives 1: G's time 08:00 to 09:00. Had only the time changed, the list would still read G, H, so the new order is not the retime's; by §2.2b ("an order set by hand still counts 1") it could be read as 2. Cause: `listOrders` drops the ground order whenever every row that changed place was retimed.
   I tried the exact mend in a copy (replay the earlier list with the later starts and drop the order only if that gives the later list). All 120 copied tests passed, but it reads 2 one way and 1 the other, so it breaks "the same number both ways". My advice: leave the code, and say in §2.2b that a retime explains any move of the retimed row. No person loses a change he cannot see on the line for G.

3. A seat that disappears while its row stays. Ran it. Probably cannot happen in the app: I found no control that turns a sim row's two seats into a passenger list.
   Days: a sim row with front and back seats to the same row with a passenger list. The departure box names s:2.amt.0.p as a live cell with no `was`, though that cell is not on the later day. With both seats blank it gives two "order" units on a seat (from [""] to []). The number equals today's (3 and 2). Cause: `people`/`emit` tests whether the row is gone, not whether the cell is. Fix if wanted: mark `was` when the cell's key is absent from the later day's place. Low.

4. For the steps that follow, not a fault here. One unit can hold two boxes with the same address, one marked `was` and one live. Ran: Pike leaves a removed programme row for the first cell of a kept row gives boxes a:2.0.0 (was) and a:2.0.0 (live). Any later screen that paints or looks up by `addr` alone will redo F2's fault on the screen side. Step 2's tests should assert that nothing is painted or jumped to from a `was` box, and that boxes are told apart by address and `was` together.

THERE BEFORE THIS FIX, NOT WORSENED (one line each)
- An input's row leaving the Common Programme for the Ground list (ALL taken off its people) reads as a new Ground order one way (2) and not the other (1); the stored comparison does this, today's count is the same. It caused all 35 direction differences in my 5,407 mixed days.
- An input's people stored in a new order count 1 "order" though the row draws them A to Z and nothing visible changes; today's count is also 1.
- Splitting two sim rows across kinds reads 0 and recombining reads 1 (the tests say so on purpose).
- A list whose only difference is a blank cell counts 1 and is called "order"; today the same.
- A note without an id beside one with an id at the same place reads remove plus add (2); data already stored only.

CHECKED AND FOUND SOUND
- Never an empty list while the stored comparison has an entry: 0 failures in 35,407 random pairs, and by reading each path (notes, lines, people, the dropped ground order always leaves the time unit).
- No crash on days without row ids, with missing lists, or deep-frozen.
- Past misses 1 to 9: boxes, jump and keys follow a row that moved as well as changed (ran a seat replaced on a jet whose jet, line and wave all moved); two lists on one address keep separate items; closing up is not a reorder and a true reorder beside a departure is kept; a move into an added row or out of a removed one counts once beside the row's own line, as today; holder and extras are separate places.
- Speed. On a day far fuller than the app holds (8 waves of 6 lines of 4 jets, 12 programme rows of 120 people, 60 ground rows, 30 desks, 24 sim rows, 30 notes, everything reversed and re-crewed, 2,500 stored differences): stored comparison 33 ms, today's grouping 68 ms, the new function 61 ms each way. One seat changed: 21 ms, nearly all of it the stored comparison. Placeholders shuffled across every row: 38 ms against today's 26. No search is cut short.

THE DESIGN — my main job
- The shape is right. Every number is defined as a fewest-lines count (moves first, then replacements within one place, then the longest ordered match), so a tie can only change which cell or line is named, never the number. I could not make the number depend on a row id, on direction (outside the stored comparison's own one-sided cases) or on which match is met first.
- A person can predict it with one sentence: "the fewest changes that explain the difference, and a move is always a move". Two places where that sentence fails, both by his rulings: a person who arrives from a removed row into a cell someone else left reads 3, not 2 (D109, D4308 "if neither moves elsewhere"); and written notes pair by a hidden id, so two notes whose words are exchanged by retyping read 2 while the same result by dragging reads 1, and a swap plus two edits that leaves one line different reads 3 against one stored difference (ran both). The second is worth one line in §2.2b or a question to him; it over-counts, it never hides a change.
- Where could a person miss a change or sign for one not shown? Only finding 2, and there the line for G's time is still shown.
- It suits the later steps: pure, no state, same answer for "pending" and "new". Cautions: finding 4; each "who" unit's keys are every cell of both places, as today, so "the edits behind it" will list the whole list's history; the function works out the stored comparison again inside, so step 2 should not call both.

WHERE THE SPECIFICATION IS UNCLEAR OR DISAGREES WITH ITSELF
- build-plan.md §Step 1 still says "one out + one in on one item = 1"; design §2.1 and D4308 say per place. The plan line is stale.
- build-plan.md §Step 1 says "§2.4's fourteen worked numbers"; §2.4's first paragraph now has sixteen.
- Design §2.3 gives a box as addr, from, to; §2.2b adds `was`. §2.3 should carry it.
- §2.2b on the Ground list is silent on an earlier day ordered by hand and a later day in time order with a retime (the code reads 2), and on equal start times (finding 2).
- "The same number both ways" cannot hold where the stored comparison is one-sided (sim kinds, the Common Programme); the design should say the stored comparison wins there.
- "The rows' place on the day" (F4, §2.2b) is the stored order, not the order shown (the Ground list shows by time, sections can be re-arranged). It only decides which of two equal lines is named; the design should say which is meant.
- A list that differs only by a blank cell has no name in §2.1; the code calls it "order".

## Opus — security, the rulings, the tests

Copy read: D:/raptor-work/504/read-opus (export of 0efc48bbb5). Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, fix round 1 (chat 504, 21 Dec 26)". Last heading: "Your copy".
Withheld matter seen: nothing opened. The project rules loaded into my session name the branch and its recent commit titles. They give no finding.
No existing file was changed. All my src/engine/zz-* files are deleted. My scripts and outputs are in scratch-opus.
units.test.ts as delivered: 120 passed (run). I did not run a typecheck or build.

F1 TO F8

F1 in-time and traffic lines: FIXED.
F2 people on a list: FIXED, with one hole (finding 2). The number is right; the cell named is wrong in a rare shuffle.
F3 one place only: FIXED.
F4 same placeholder on several rows: FIXED. 12,231 random days matched my own brute force, both ways and with other row ids.
F5 written notes: FIXED for the cases named, with one hole (finding 1).
F6 Ground row retimed past a neighbour: FIXED. One hand-order edge is in finding 3.
F7 new order beside changed lines: FIXED.
F8 tests: FIXED as listed, but with gaps (finding 4). "The same number both ways" does not hold where the stored comparison itself differs by direction (see "Before this fix").

FINDINGS, worst first

1. Two notes with the same words: a spare "order" line, and the wrong note named as removed. Ran it; sure. Low: needs repeated or blank notes, one of them retyped.
Days: notes [x "A", n "B", y "A"] to [n "B", z "A"]. The first A is deleted and the last retyped, so z is a new id.
Gives 2:
- remove, dn:2.2 "A" (was)
- order on dn:2, [x,n] to [n,x]
Asked for 1: remove, dn:2.0 "A" (was). The words left, B then A, are in their old order, and design §2.2b says an order unit is for a different order of words.
The reverse also gives 2 and should give 1 (add, dn:2.0). Two blank notes do the same.
In 30,000 random note days, 263 read more than the fewest. None differed by direction.
Cause: units.ts writtenNotes. `missing.findIndex(...)` gives a retyped note the first lost note with those words, wherever it stood. This is past miss 6, "which match is met first".
Fix:
- Give each note a name: "id …" if its id survives, else "words …".
- Run the two name lists through matchInOrder with the same-cell tie, and take those pairs first.
- Only then pair leftover equal words in order.
I tried this on a copy: the 120 tests pass and 263 falls to 53. What I saw of the 53 were repeated words with surviving notes also reordered.
Add the day above as a test, both ways.

2. A line can still name a cell nobody touched, when a list is reordered and a second ALL is added. Ran it; sure. Low: the number is right, only the cell is wrong.
Days: one programme row, [Blade, ALL, Pike] to [Pike, ALL, Blade, ALL].
Gives 2:
- order
- who, a:2.0.1 '' to ALL
Cell 1 held ALL on both days. Cell 3 is the new one.
Asked for 2: order, and who, a:2.0.3 '' to ALL. In reverse, a:2.0.3 ALL to '' (was), not a:2.0.1.
Design §2.2b: "Survivors match the same name in the same cell first."
Cause: units.ts people(). The longest match pairs cell 1's ALL with cell 3's. The own-cell rescue then looks only at people that match left over, so it cannot undo the pair.
Fix: do what waveLines already does. If the longest match holds fewer than the copies in common, clear `stayed` and `matched`, set `reordered = true`, and let the own-cell pass and then the in-order pass pair everyone.
I tried this on a copy: the 120 tests pass, the brute-force counts are unchanged and this day comes right.

3. A hand order on tied Ground times stops counting when Sort is pressed, though nothing on screen moves. Ran it through the app's own moveGroundRow and sortGround; sure of the numbers. Low, and it needs a decision more than a patch.
Steps and counts:
- Published, automatic order: G 08:00, H 09:00.
- Retime G to 09:00. Screen G, H. Count 1.
- Drag G below H. Screen H, G. Count 2 (when, order).
- Press Sort. Screen still H, G. Count 1 (when).
Also: G and H both at 08:00, G dragged below H, Sort pressed, both retimed to 10:00. Gives 2 whens and no order line.
Asked for (F6): "an order set by hand still counts 1".
Cause: units.ts listOrders. Sort clears `gman` but keeps the dragged order of tied rows. The test then drops the order line whenever the rows not retimed kept their order, without asking whether the new times explain the new order.
Possible fix: order the earlier day's rows by the later day's starts, and drop the order line only if that gives the later order. On a copy this gave 2 after Sort, but 1 in reverse, so it breaks "the same number both ways". The same stored days can also come about with no drag at all.
My advice: keep the code and write the limit into §2.2b.

4. Breaks the tests do not catch. I made 102 broken copies; 70 were caught and 32 were not. I then ran the first 31 uncaught copies on random days against the original.

4a. Change the NUMBER, not caught. Each wants one test:
- matchInOrder: edits weighed as 1, so "same position" beats "fewest lines". [A,B,B,C,A] to [B,B,D,B] must be 3; the break gives 4. The exhaustive test stops at four lines, and this needs five.
- writtenNotes: a surviving note may take a lost note's identity. [n0 B, n1 A] to [n0 A] must be 2; the break gives 1.
- writtenNotes: order judged on the later day's words only, or on either day's. [n0 C, n1 C] to [n1 A, n0 C] must be 1; the breaks give 2.
- writtenNotes: order judged on the earlier day's words only. [n0 A, n1 B] to [n1 B, n0 B] must be 1; the break gives 2.
- writtenNotes: the last lost note taken first instead of the first. Finding 1's test settles it.
- listOrders and unitsOf: an end time, or any Ground field, treated as a retiming (two breaks). Two tied rows swapped in storage with one end time changed must keep the order line.
- unitsOf: the retimed row looked up in the earlier day by its later position. Needs a Ground row removed above a row retimed past a neighbour.
- listOrders: input rows for ALL or ALL AVAIL kept in the Ground list. No test puts such a row in a Ground list.
- listOrders: dropping the Ground order also drops every other list's. Needs a retimed Ground row past its neighbour plus a reordered programme, and must keep the programme's order.
- reserveReplacements: departures from a removed row counted in the surplus. Rows b [ALL,'',ALL], c ['',ALL,Ranger] to b [ALL,Blade,ALL AVAIL], new row a ['',ALL,Blade].
- reserveReplacements: at most one reserved departure per placeholder. Rows a [ALL], b [AA,Blade,ALL], c [Blade], d [AA,Blade], e [AA,Ranger] to, in this order, b [ALL], c ['',AA], d [Ranger,ALL], e ['','',ALL], a [Ranger,ALL] (AA is ALL AVAIL).

4b. Change only a line's cells, place or jump, not caught:
- The same-position tie for lines: [B,C,C,D,C] to [A,B,C,A].
- A traceback that skips before it pairs: one row [ALL,Blade] to [Blade,ALL AVAIL,Blade].
- At most one reserved arrival per placeholder.
- A people-order line placed on, or jumping to, the earlier day's row number (two breaks). Needs a list reordered on a row that also moved.

4c. Uncaught on reasoning, not shown by my random days:
- Keys left doubled on a whole added wave. Its area and each jet's area share one key.
- A row both retimed and turned into ALL AVAIL.

4d. Change only the order in which lines come out: three breaks. If that order matters to a screen, nothing pins it.

4e. Not faults. Seven breaks change nothing I could find, one of them because `e.was ? before : after` in unitsOf can only meet people entries, which have already left the loop. Two more need a field that does not exist yet.

NOT FINDINGS, BUT FOR THE HOST
- D4303: two tests now expect the opposite of before.
  - "Replacements pair across places on one item" expected 1 line and now expects 2 (D4308).
  - "A lost list cell on a surviving row" expected the new row number with no earlier-day mark. It now expects the earlier cell, marked (F2, design §2.2b; no ruling of his is named for it).
  The closing report should say both in plain words.

BEFORE THIS FIX, neither worsened nor newly reached
- An input's Ground row that becomes ALL AVAIL leaves the drawn list, and the stored comparison calls that a move. With rows g, h, k it counts 2 (who, order), as today, though nobody reordered anything.
- The same with only two rows counts 1 one way and 2 the other.
- Splitting two sim rows between kinds counts 0 one way and 1 the other. A test already pins this.

CHECKED AND FOUND SOUND

Security:
- units.ts is a pure function of two days and a day number. It reads no account, squadron, store or roster itself, writes nothing, and a deep-frozen day passes. Nothing calls it.
- Its boxes hold full words, scheduler-only notes and a removed row's whole contents included. It cannot know who is looking. build-plan.md lines 442–443 already make the caller drop scheduler-only notes for people who may not see the working copy. That must stay a test in the step that draws the lines.
- It also trusts the caller to pass two versions of the same squadron's same day. Worth one line in step 2.

Rulings, read in their full rows: D109, D4165, D4166, D4167, D4193, D4195, D4197, D4199, D4210, D4293, D4308 and D4309. F1 to F7 agree with them. The input's own record, the OIL line and the rest are rightly absent.

Existing tests: none skipped or removed, and no check loosened.
- The shared `check` is stricter: an exact list, where one line could once satisfy two expectations.
- The address test now names every item and aspect instead of matching a pattern.
- Every other changed expected value is the earlier-day cell and mark of F2, or the split of F3, and no more.
- Some titles lost "safeguard" or "D278". Only the words changed.

Counts:
- People: 12,231 random days with programme rows, hand-made and input Ground rows, added, removed and reordered rows, blanks and repeated placeholders. 0 wrong, 0 different by direction, 0 depending on ids. Every box named a cell that really held that person.
- Ground: 20,000 automatic days with nothing reordered in storage. 0 false order lines, 0 different by direction.
- Never an empty list beside a stored entry, in any of these.
- A desk's holder and extras stay separate, and an input's row is one list.

Speed: 480 places filled with ties, plus 40 in-time lines, took 12 ms.

WHERE THE SPECIFICATION IS UNCLEAR
1. F6 says "in its own time order on both days". The code asks whether the by-hand flag is off on both days, which is different. A published list set by hand but already in time order, then retimed and sorted, gives 2, and a test pins that. Read literally, F6 asks for 1. Say which is meant.
2. §2.2b's "same name in the same cell first" cannot always hold beside "longest match first". [Blade,ALL] to [ALL,ALL,Blade,ALL] gives 2, naming cells 0 and 1, though cell 1 held ALL before. I think 2 is right. The sentence should say the longest match comes first and the same cell settles ties, and all pairing once the list is reordered.
3. D4309 on a two-line list: dragging RU to the top and retiming it, [V, RU 07:00] to [RU 06:50, V], gives the right number, 2. The lines read "RU 07:00 removed" and "RU 06:50 added", not "new order" and "07:00 to 06:50". §2.2a allows it. He may ask about it when he sees the list.
4. Design §2.1 rule 2 still says rows are "as today". §2.2b now narrows that for the Ground Programme, so a pointer would help.
