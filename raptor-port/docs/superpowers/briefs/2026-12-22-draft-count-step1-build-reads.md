# [DRAFT-COUNT-HANDOVER] step 1, the matching as built: the three blind reads, word for word (chat 519, 22 Dec 26)

Commit df4e7e5ffc against f793056dde. Two Astra sessions (GPT-6.3 Astra, high) and a fresh Opus (high), blind to each other (D4341). What the host reproduced and decided: `2026-12-22-draft-count-step1-build-record.md`.

# Astra 1 — the saved record and the number

Copy: D:/raptor-work/519/read-bld-astra1
Commit: df4e7e5ffc88a392ca7203e7b67fd6dad19f1efc
Base: f793056dde
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching as built (chat 519, 22 Dec 26)
Last heading: Your copy

Withheld material: The required chosen design itself contained earlier challenge conclusions and a score summary in §§3–4 and 8. I encountered those passages. I did not open the separate earlier designs, challenges, reports, builder's order or handoff blocks. The export preparation time was not supplied.

VERDICT

The saved record and existing Traffic marks are unchanged. I would return the matching for correction before the next step. I reproduced two functional failures, one test coverage gap and one qualification to the purity claim.

B1 — fixed. The removed note is named in the twin-and-retype case. Exchanging words counts once. Hidden note IDs do not determine the count.

B2 — fixed. The stated example gives two lines, with the untouched ALL cell left alone.

B3 — fixed. Tied rows swapped and retimed give three. Passing a neighbour by retiming gives one. Restoring the original order adds nothing.

B4 — fixed. The replacement search agreed with my independent count, including repeated names and renamed row IDs.

B5 — fixed. Input ownership on either day and the suppression of an invisible extra order line work in the cases checked, including rows without IDs.

B6 — fixed but broke something else. The specified examples pass. Frequencies and spaced flight levels can now create false matches. Comparing a day without row IDs against one with them can also throw.

B7 — fixed. All four kinds are present and agree with the people entering and leaving.

B8 — still broken. The new worked-case table compares whole lines and catches deliberate damage to jumps. A deliberate exchange of two simulator lists' identities escaped every count test.

FINDINGS

1. Traffic can count three changes where there are two.

High confidence in the reproduced behaviour. This also exposes a problem with the chosen design's reliance on the existing clock reader.

Earlier Traffic:
HELO
TOWER 121.500 MHz

Later Traffic:
TOWER 123.450 MHz
TANKER

Actual, 3:
- TOWER 121.500 MHz → TOWER 123.450 MHz
- HELO removed
- TANKER added

Expected under D4313, 2:
- HELO → TOWER 123.450 MHz
- TOWER 121.500 MHz → TANKER

Both lines belong to the retained wave, at tr:2.0, with item wl:2.rW, jump tr:2.0 and key tr:2.rW.

The same failure occurs with JET FL 240 and JET FL 250 in place of the two frequency lines. Both examples fail backwards too. The earlier implementation gives the two expected lines.

Cause: reporting.ts, eachClock and clocklessWords, called by units.ts, waveLines. Both frequencies reduce to “TOWER . MHz”. Both spaced flight levels reduce to “JET FL”. The matching then treats unrelated numbers as changes of clock time.

D4313 says clock times. The chosen design §7 says to use the reporting reader, which also accepts these number fragments. Those instructions give different answers here.

Exact fix: retain the shared clock recogniser, but let its replacement callback see the match position and surrounding text. In clocklessWords alone, preserve an entire decimal frequency and a number following a bounded FL designation. Keep intimeFold, intimeTime and crew-rest interpretation unchanged. Add both examples in both directions, alongside the existing FL240 test.

Ran failing tests in zz-edge.test.ts and zz-freq.test.ts.

2. One day without IDs can stop the count altogether.

High confidence in the failure. Its reach in normal saved days is limited because the app ordinarily gives rows IDs before saving.

Earlier day: one wave without an ID, in-time VL 0600, no formations.
Later day: the same position, wave ID rw, in-time VL 0630, no formations.

Actual: the forward comparison throws before returning any lines. Backwards it returns three.

Expected for the unchanged stored comparison, 3:
- VL 0600 → VL 0630 at it:3.0
- The identified wave added at wl:3.0, with its contents
- The earlier unidentified wave removed at wl:3.0, marked was

The stored comparison contains those three entries in both directions. The earlier implementation returns all three forwards. This is separate from the existing question of whether a change of row identity ought to produce that record.

Cause: units.ts, unitsOf, the wave lookup at line 352. The stored comparison permits positional lookup when the earlier day has no IDs. The new lookup assumes the later wave's ID resolves on both days and splits a null result.

Exact fix: use the stored comparison's positional fallback when resolving a wave on an entirely unidentified day. Resolve by ID first, fall back to the wave position from the entry only under that existing condition, and test both directions for in-times and Traffic. Keep the stored comparison untouched.

Ran failing tests in zz-hand.test.ts and zz-edge.test.ts. Compared against the reconstructed base in zz-record.test.ts.

3. Two order lines can exchange their identities without the tests noticing.

High confidence. This is a test gap. The production implementation gave the correct result.

Earlier day:
- AMT simulator rows ma, mb
- OFT simulator rows oa, ob

Later day:
- AMT mb, ma
- OFT ob, oa

Expected, 2:
- mov:2.sim.amt carrying ma,mb → mb,ma
- mov:2.sim.oft carrying oa,ob → ob,oa

Both have address mov:2.sim, empty jumps and empty keys.

I deliberately exchanged only the two item values in a throwaway copy. The broken result still gave two, assigning the AMT rows to OFT and the OFT rows to AMT.

All 120 units tests, 147 units-match tests and nine units-count tests passed against that broken copy. My direct whole-line assertion failed.

Cause: units.test.ts, check and the test “lists sharing a move address retain their own identity”. It checks aspects and boxes together, then counts distinct item names separately. units-match.test.ts has whole-line assertions but does not cover this simultaneous pair.

Exact fix: add the simultaneous pair and its reverse to the whole-line cases. Apply the same check to simultaneous formation, aircraft and duty-list reorders. Each expected parent must travel with its own before-and-after list.

Ran zz-swap-proof.test.ts and the three zz-mut test copies.

4. The comparison leaves both days untouched but is not strictly pure.

High confidence. No saved-data harm found.

Earlier Traffic: HELO, JET.
Later Traffic: AIRBUS.

Actual and expected, 2:
- HELO → AIRBUS
- JET removed

Both are at tr:3.0. The unexpected effect is that the shared likeness counter increases from zero to two.

Cause: listmatch.ts, pairLines, calls lineup.ts, alike, which increments trCounts.alike. The new listmatch test expressly checks this increase.

The build plan requires pure functions. The chosen design also requires the existing helper to move word for word. Its test instrumentation creates this conflict.

Exact fix: separate the pure likeness calculation from the Traffic diagnostic counting, or observe calls through a test spy. Keep Traffic's existing diagnostic tests effective and add an assertion that unitsOf changes no shared diagnostic state.

Ran the failing counter assertion in zz-hand.test.ts. The frozen-day and saved-record checks passed independently.

WHAT ELSE I CHECKED

Saved record

The patch changes exactly ten files. I verified the exported contents against all ten patch identities again after testing.

- docs/file-map.md
- engine/lineup.ts
- engine/listmatch.ts and listmatch.test.ts
- engine/reporting.ts
- engine/trafficmarks.ts
- engine/units.ts and units.test.ts
- engine/units-match.test.ts
- engine/units-count.test.ts

The comparison, publishing, history, persistence and Undo writers are unchanged. No production caller of the new unitsOf was found.

I reconstructed reporting.ts, trafficmarks.ts and units.ts from the patch. All three matched their base file identities.

The bodies of lcsPairs, alike, pairsScore and likePairs are identical. The latter two gained export declarations. trStep, intimeTime and parseReportingLines are identical. The extracted intimeFold calculation preserved the original results across 5,778 clock spellings, boundary cases and malformed values.

I compared the old and new trStep on 24,336 different ordered list pairs, then compared another amendment returning to the original list, including previously removed lines. No difference.

Record coverage

I found no unexplained dropped entry on ordinary identified days. I cannot certify every pair because of finding 2.

The grouping deliberately does not reproduce every stored address literally:

- A whole added or removed row carries its children's contents.
- A movement or replacement carries the relevant people keys. Closing up a list does not create additional people changes.
- A note removed from the middle can account for several positional differences.
- A wave's single stored list entry can become several lines.
- A Ground order explained by changed start times is suppressed.
- An input's invisible people order is suppressed when another change of that row already accounts for it.

I tested all canonical field families changing together, whole subtrees entering and leaving, mixed-ID notes, and a Ground example with four stored entries correctly becoming one time line. No unexplained zero occurred in these checks.

Undo, Redo and reload

I used the app's in-memory saved store, filed a four-person meeting, published the day and removed Pike.

The new comparison returned zero before the edit, one departure after it, zero after globalUndo and the identical departure after globalRedo. JSON round trips preserved the complete lines. Reading the comparison left the schedule, filing, amendment record and day comparison unchanged.

Independent counting

- 2,048 distinct crew-day pairs, both directions, original and reversed ID naming. All agreed with exhaustive move and replacement choices.
- 24,336 distinct ordered short-list pairs, covering notes, in-times and Traffic, with blanks, repeated words, retiming and formation matching. All agreed with my separate count using the tested vocabulary.
- A 120-row repeated-placeholder case returned the expected 80 moves and 80 replacements both ways.
- The supplied four-word exhaustive check covered 116,281 ordered pairs.
- Reversing jump priorities deliberately caused 37 worked-case tests to fail.

The replacement search has no artificial cutoff. I found no full-day failure in the case exercised.

TEST RESULTS

All 427 requested tests passed. An additional 21 in-time tests passed.

File — principal functions — passed

units.test.ts — unitsOf, aspectOf — 120
units-match.test.ts — unitsOf, whole-line comparisons — 147
units-count.test.ts — unitsOf, countOf, faultIn, trStep — 9
listmatch.test.ts — match, sameLines, pairLines, pairOff, replaced — 8
pendunits.test.ts — canonicalDiff, canonicalUnits — 22
trafficmarks.test.ts — trStep, trMarkAttr, lcsPairs, alike — 45
canonical.test.ts — canonicalContent, digest — 6
canonical.wire.test.ts — canonicalUnits, input-row grouping — 4
state/inputcount.test.ts — dayPendingItems, dayDelta, dayShownPendCount and Undo/Redo — 66
intimes.test.ts — intimeTime, intimeFold, resolveReporting, waveInTime — 21

I ran one file per command, at most two concurrently. The normal test launcher encountered a configuration-loading failure. A throwaway configuration retained the project setup and tests, disabled caching and used the default single-file ordering.

DESIGN AND TEST CHANGES

D4308 narrows D4166 for different places. D4293 narrows D4210 to one order per list. D4313 supersedes the chosen design's earlier four-change answer for the dragged and retimed in-times. The implementation follows those newer rulings.

One sentence at the foot of chosen design §7 still describes a moved and retimed two-line example as removed and added. D4313 and the worked test instead give an order and a changed time where the line is recognisable. Both total two.

The existing tests changed these expectations:

- A differently identified or unidentified note typed over another went from two changes to one.
- Retiming past a neighbour after manual arrangement went from two changes to one, following D109 and rule E.
- Notes' order boxes changed from hidden IDs to words.
- Equal-likeness leftover lines changed from position-first pairing to pairing in order.

The first is the chosen design's interpretation of visible note wording. I found no separate owner ruling explicitly deciding that mixed-ID example.

Pre-existing, separate: simulator rows split between kinds can give a one-sided stored order comparison. The design expressly retains that behaviour.

Rulings: none this session.
Not checked: browser behaviour, the eventual live counts, later-step features, the complete suite, type checking and GitHub's guard trial count. This was a blind, exported-copy review. All throwaway files were moved into the permitted scratch folder. No existing file was changed, committed or pushed.

TIDINESS

The changed matching code separates counting from naming clearly. The largest remaining maintenance risk is the duplicated wave-resolution assumption in unitsOf and the stored comparison, which caused finding 2. The diagnostic counter also makes a supposedly pure calculation harder to reason about. I found no other changed production code that clearly needs removal.

# Astra 2 — every action, by every route

Copy: D:/raptor-work/519/read-bld-astra2
Commit: df4e7e5ffc88a392ca7203e7b67fd6dad19f1efc
Base: f793056dde
Preparation time: Not supplied.
First heading: Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching as built (chat 519, 22 Dec 26)
Last heading: Your copy

Blindness: I did not open the handoff, earlier designs, separate challenges or reports, builder's order or other readers' reports. The required chosen design itself disclosed earlier recommendations and contained an earlier challenge scorecard in §8. I encountered that material while reading the required document and stopped there. I did not pursue those references.

VERDICT

Return for repair. I found one wrong count reachable through ordinary Traffic editing, one failure when comparing days with different coverage of hidden row IDs, and two gaps in the tests demonstrated by deliberately breaking copies of the code.

B1 — FIXED. Duplicate written notes, retyping, exchanging words, and mixed or absent note IDs gave the expected numbers. The removed copy was correctly named.

B2 — FIXED. The specified four-person example gave one replacement and one order line. The unchanged third cell was left alone.

B3 — FIXED. The three Ground cases gave 3, 1 and 0 for the returned order, respectively. The hidden manual-order setting did not change the answer.

B4 — FIXED. Repeated names gave the fewest lines in the cases checked. Renaming hidden IDs did not change the choice of cells. Equal copies were handled consistently.

B5 — FIXED. An input's people were treated as one list, including where the relationship existed on only one day. The input's own other changes suppressed its otherwise unnecessary order line.

B6 — STILL BROKEN. The specified HELO/TANKER, three-line retiming and four-line deletion examples pass. Frequencies and spaced flight levels can still produce a false match. There is also a failure when the earlier wave has no ID and the later wave has one.

B7 — FIXED. All four crew descriptions were present and correct. Deliberately changing a departure into an arrival failed 23 of the matching tests.

B8 — STILL BROKEN. The new worked examples compare whole lines well. Other important tests still pass with wrong destinations or missing history keys. I demonstrated both.

FINDINGS, WORST FIRST

1. Traffic mistakes radio frequencies and spaced flight levels for clock times.

High confidence. Reproduced with failing tests in both directions.

Day A, Wave 1 Traffic

    HELO 123.450 MHz 0900
    JET 124.500 MHz 1000
    ST

Day B, Wave 1 Traffic

    ST
    HELO 125.400 MHz 0900
    JET 125.550 MHz 1000

The scheduler deletes the first two lines and adds two different lines below ST. Neither real clock changes.

Actual — 3

    HELO 123.450 MHz 0900 → HELO 125.400 MHz 0900
    JET 124.500 MHz 1000 → JET 125.550 MHz 1000
    Traffic order changed

Required — 4

    HELO 123.450 MHz 0900 removed
    JET 124.500 MHz 1000 removed
    HELO 125.400 MHz 0900 added
    JET 125.550 MHz 1000 added

All four belong to item wl:2.w, with box and jump tr:2.0 and history key tr:2.w. Removed lines have a null later value. Added lines have a null earlier value. There should be no order line.

The Traffic marks themselves draw the two removals and colour the two additions correctly.

The same defect occurs without the real clocks, and with these lines instead.

    HELO FL 240, JET FL 250, ST
    ST, HELO FL 230, JET FL 220

The joined spelling FL240 works correctly.

Cause: reporting.ts, eachClock and clocklessWords, called by units.ts, waveLines, then listmatch.ts, sameLines.

The clock reader accepts each side of a decimal separately. For example, 123 and 450 can both be read as clock times. Removing them erases the distinguishing frequency. The space after FL causes the same problem for a flight level.

This is newly consequential because the build uses that reader to decide whether two Traffic lines are the same line.

D4313 says to ignore clock times. The chosen design §7 also requires the existing reporting reader. Those requirements expose a limitation in the shared reader. The accepted difference between removal dots and count lines does not explain this case.

Fix: Keep the single clock reader. Give it enough surrounding context to preserve decimal radio frequencies and numbers preceded by the separate word FL when producing clockless wording. Preserve the existing reporting and crew-rest behaviour outside this matching use. Add both examples in both directions, alongside an actual retiming of the same frequency.

Failing evidence: zz-proof.test.ts, frequency, timed and level cases. The actual returned lines and Traffic marks are in proof.json.

2. A newly identified wave can prevent the comparison returning any count.

High confidence in the failure. Limited confidence in its reach through the normal published-day path.

Day A

    Wave at position 0, no hidden ID
    Traffic A

Day B

    Wave at position 0, hidden ID r
    Traffic B

The stored comparison contains three entries in either direction.

    Traffic changed
    Wave added
    Wave removed

Actual forward — no number. The comparison stops with an exception.

Actual backwards — 3.

    Traffic B → A
    Earlier unidentified wave added
    Identified wave removed

Required under the existing stored comparison — 3 in either direction. Forward, the Traffic change should have item wl:2.r, box and jump tr:2.0, key tr:2.r, followed by the whole-wave addition and removal.

I also reproduced the failure for In-time. I made a fresh template with daytpl.ts, tplFromDay, copied it, assigned its row IDs through rowids.ts, ensureRowIds, and changed one line. Both comparisons failed going from the unidentified copy to the identified one.

Cause: units.ts, unitsOf, lines 351–353. It looks up the later wave's ID on the earlier day and immediately splits the returned address. That lookup can return nothing. canonical.ts, canonicalDiff, already has a positional fallback for this situation.

Fix: Resolve the earlier wave using the same fallback as canonicalDiff's toPrev when the earlier day has no row IDs. Use the emitted change's position for the later wave. Traffic does not need formation lookup at all. Test both line types, both directions and the freshly captured template case.

This is a failure of the new comparison's contract on newly made data. I did not establish a failure through a normal published-day edit. The ordinary template application path passed because it assigned the IDs before comparison.

Failing evidence: zz-open.test.ts, zz-proof.test.ts and the two fresh-template cases in zz-route.test.ts.

3. The tests accept a Traffic link that takes the scheduler to the wrong wave.

High confidence. Demonstrated with a deliberate break. The unmodified implementation passed my independent test.

Day A

    Wave w — HELO 0900
    Wave s — ST

Day B

    Wave s — ST
    Wave w — HELO 0910

Required — 2

    Wave order changed
    HELO 0900 → HELO 0910

The second line belongs to wl:2.w. Its box and jump are tr:2.1, and its history key is tr:2.w.

I deliberately changed only the Traffic jump in a copy of units.ts, unitsOf, to use the earlier position.

The broken copy still gave 2 and the correct values and box. Its jump was tr:2.0, pointing at ST. Backwards it pointed at position 1 instead of position 0.

All 276 tests in units.test.ts, units-match.test.ts and units-count.test.ts passed against that broken copy.

Cause: units-match.test.ts, the D4313 moved-wave test, filters the result down to In-time lines. The random wave cases do not cover this two-wave Traffic destination.

Fix: Test the two days above in both directions for Traffic and In-time. Compare the complete order line and complete changed line together, including item, boxes, jump and keys.

Failing evidence: zz-fallback.test.ts, broken wave moved forward and back. The same assertions passed against the original.

4. The tests accept exchanged remark links and the loss of every history key on an added wave.

High confidence. Demonstrated with a second deliberately broken copy. The unmodified implementation passed my independent assertions.

Case A — switch plans.

Day A has six Ground rows, each with Hall in remarks. Day B has the same six rows with Room 0 through Room 5 respectively.

Required — 6. Each row's remark line must point to that same row. For instance, row r0 has item gr:2.r0.prog, box gr:2.0.rmks, Hall → Room 0, jump gr:2.0.rmks and key gr:2.r0.rmks.

I rotated the six jumps by one place. The number and boxes stayed correct. Row 0 pointed to row 1, continuing around to row 5 pointing to row 0.

Case B — add a wave.

Day A has no wave. Day B adds wave w with Traffic A, an empty In-time list and no formations.

Required — 1 whole-wave addition. Its history keys are wl:2.w, it:2.w and tr:2.w.

I deliberately returned an empty key list instead.

All 276 tests passed with both breaks present.

Cause: units.test.ts, check, compares aspect and boxes alone for the six-room example. units-match.test.ts, “D4199 a whole wave added names each history key once”, checks uniqueness. An empty list satisfies that assertion.

Fix: Make check compare complete lines wherever the expected destinations are known. Specify the complete expected key list for the added-wave example, including the shared area and time addresses in its aircraft fixture. Compare complete lines together as a collection.

Failing evidence: zz-proof.test.ts, broken rooms and broken wave. The unchanged implementation passed.

WHAT I CHECKED AND FOUND SOUND

The edit routes

I traced the scheduler's changes through the following paths into the stored comparison and then called unitsOf directly. No existing publishing screen calls the new comparison yet.

- Adding, duplicating and removing rows, changing labels, cancelling, recording reasons and applying red boxes — ui/board.ts, boardMbtn, boardChange and cxCommit. Added and removed parents absorbed their children. Multiple descriptive changes to the same item grouped together.
- Typing and committing text, changing start, end, briefing, rally, take-off and landing times, areas, area times and stores — ui/textedit.ts, routeFocusOut, and engine/slots.ts, txtSet. Time and descriptive changes separated correctly. Shared flight destinations remained attached to the right item.
- Putting someone in, taking them out, replacing them, swapping seats, dragging, moving by selecting a destination, and changing lists — ui/drag.ts, applyDrop, state/view.ts, placeArmed, and engine/slots.ts, fillSlot and setSlotVal. Moves, replacements, arrivals and departures agreed with the expected places.
- Accepting and rejecting an input, changing its people, moving between an input and a seat, changing its time, adding ALL AVAIL and restoring the issued arrangement — slots.ts, acceptInput and unacceptInput, reqdoor.ts, rowPut, rowTake, rowMove, rowLeaveTo and rowMark, and overlay.ts, requestRowFields and asIssuedOrder. Removing the whole input counted once.
- Dragging waves, formations, aircraft, duty rows, both simulator lists, programme rows, Ground rows, notes and In-time lines — reorder.ts, applyMove and its individual move functions. I exercised all ten of these routes through the actual writer, alone, with an edit to the moved item and with another edit elsewhere, in both achievable orders and backwards. The complete expected lines matched in 100 directional comparisons.
- Sorting lists and Sort all — board.ts, sortAllCommit, and reorder.ts, sortDay and its individual sort functions. Three independently reordered lists produced three lines. The two simulator lists remained separate despite sharing mov:2.sim.
- Editing, inserting, deleting and reordering wave lines — ui/Modals.tsx, airEdit, reporting.ts, parseReportingLines, and units.ts, formationsNamed and waveLines. The specified Q6 examples, formation renaming, two formations on one line, repeated formations, unnamed lines, blank lines and clock-only lines passed, subject to findings 1 and 2.
- Switching a plan in, duplicating a plan, loading an issued version and applying a day template — drafts.ts, draftDup, draftSelect and loadVersionToWorkingCopy, and daytpl.ts, applyDayTpl. Returning to the original arrangement removed the pending changes.
- Undo and redo — the input removal returned as one removal after redo and restored its earlier changes after undo.

The common path was restore.ts, dayKeys, canonical.ts, canonicalContent and canonicalDiff, then units.ts, unitsOf.

Refusals, skipped changes and fallbacks

I checked the following outcomes.

- A bad clock, disallowed briefing time, missing row, unsuitable placeholder, duplicate input member, conflicting ALL placeholder, protected input cell and removal of the last protected member did not introduce a change.
- A drag onto itself, across days, across incompatible lists or waves, to an absent position, or with an unknown address was refused. Existing changes remained counted.
- Selecting the current or an absent plan, applying an absent template, applying a template to a protected published day and sorting an already sorted list introduced no additional changes.
- A drag followed by putting the item back gave no order change. An ordinary close-up after a departure gave the departure alone. A genuine reorder alongside a departure remained visible.
- A newly added or removed row accounted for its own unmatched occupants. A move with one end on a surviving row still counted once. A move entirely within removed and added structures did not add another person line.
- An input's invisible people order was suppressed where the input already had its own change. A recorded people-only order still counted. An ordinary desk's holder and extras, and an ordinary Ground row's holder and extras, remained distinct.
- Entirely unidentified days worked positionally in the cases checked. Mixed note IDs worked. Mixed wave IDs have the failure in finding 2.
- An empty crew cell added to an otherwise unchanged list still accounted for the stored difference. Blank wave lines remained distinct from absent lines.
- An unknown field fell back to a descriptive change. An unknown order kind retained one line per stored order, with unknown before and after values. I forced these fallback cases through a scratch comparison.
- I found no returned zero beside a nonempty stored comparison in the successful comparisons. Finding 2 stops before returning a number.

The independent checks included 2,450 directional comparisons covering 35 field cases individually and in pairs, plus 360 directional comparisons over 37 edit cases representing 114 different forward day pairs. Those checks included combinations on the same item and on different items, with the feasible edit orders reversed.

A 120-row day with 300 occupied earlier places and repeated names gave 120 moves and 120 replacements in each direction. The two comparisons together took approximately 29 milliseconds in that run. I found no cutoff.

The supplied tests

All nine requested files passed unmodified, one file per command.

    units.test.ts             120
    units-match.test.ts       147
    units-count.test.ts         9
    listmatch.test.ts           8
    pendunits.test.ts          22
    trafficmarks.test.ts       45
    canonical.test.ts           6
    canonical.wire.test.ts      4
    state/inputcount.test.ts   66
    Total                     427

The functions covered included unitsOf, aspectOf, wholeRows, writtenNotes, people, listOrders, groundReordered, waveLines, formationsNamed, match, pairLines, sameLines, pairOff, replaced, canonicalContent, canonicalUnits, digest, trStep, trafficRows, lcsPairs, alike, dayPendingItems, dayShownPendCount, dayDiscardCount and alCount.

The independent counting tests also exercised source, countOf, faultIn, inOrder and knownAgain.

The random-day tests verified these distinct pair counts within their respective groups.

    People                    1,500
    Ground                    2,998
    Ground without IDs        1,999
    Lines                     1,473
    Timed lines               3,000
    Notes                     1,997
    Everything                1,200

That is 14,167 within-group distinct pairs. I have not treated it as a globally deduplicated total.

The Traffic comparison covered 8,115 different pairs, including 733 reorders and 212 accepted cases with extra named removals. The small-list exhaustive check covered 116,281 pairs over four words.

Differences between the instructions and designs

- D4313 and chosen §7 supersede the earlier four-change answer for dragging ST and retiming VL and RU. The answer is 3. The separate deletion-and-addition example remains 4.
- The final “To tell him” sentence in the chosen design still describes a two-line drag and retiming as a removal and an addition. Where the line is recognised under D4313, the correct two lines are one order and one changed time.
- D4165 narrows the older per-box description under D109. D4308 settles replacement in one place. D4293 and D4309 establish the individual list and order counts. I used the later rulings where the older wording differed.

Changed test expectations

Four changes to existing expectations appear in units.test.ts.

- Swapped written notes now describe the order using their visible words instead of hidden IDs. D4165.
- A differently worded note in the same place with one missing or different ID used to expect removal and addition. It now expects one changed line. D4165 and the chosen matching rules.
- The reordered X, Y, Z example used to pair Y with y first. It now pairs X with y, Y with x and Z with z in order. D3283 and D4309.
- Retiming a Ground row past its neighbour when the earlier arrangement was manual used to expect a time and an order. It now expects the time alone when the visible arrangement follows the times. D109 and D4165.

I found no reason to reverse those changes. Findings 3 and 4 concern missing assertions.

Pre-existing matters

The mixed-ID stored comparison itself already emits overlapping structural and value entries. I have kept that separate from the newly introduced failure to read them.

Rulings: No new owner ruling in this review.

Test guard: I reviewed the changed expectations above. The live guard's flags and trial count were unavailable in this export.

Not checked: No browser walk, full suite, live checkout or publishing integration. The brief excluded those. I exercised the named edit families and paired cases, without claiming every possible combination of interface controls. I did not establish a normal published-day route to finding 2.

No existing file changed. I removed my throwaway files from the source directory and retained the reproductions and evidence in scratch-bld-astra2.

TIDINESS — CHANGED LINES ONLY

- units-match.test.ts, the moved-wave helper said, takes an unused was argument.
- listmatch.ts, match, repeatedly fills the remaining length of both gap arrays for each standing pair. Filling each interval once would be easier to follow and avoid repeated work.
- listmatch.ts, pairLines, relies on two different prefixes both having length five. Naming those prefixes and deriving the lengths would make the conversion easier to maintain.

No other tidiness issue worth holding the work for.

# Opus — security, his rulings, the tests, lost work

COPY: D:/raptor-work/519/read-bld-opus, an export of df4e7e5ffc (base f793056dde). I took the hash from the brief; the copy's own git holds one commit, "copy".
Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching as built". Last heading: "Your copy".
Withheld material: none opened. HANDOFF.md and the Q6 advice and his-words files were not opened. The design page names earlier designs and reads; I did not look for them.

THE EIGHT
B1 fixed.
B2 fixed.
B3 fixed. Each of rule E's three halves is caught when broken.
B4 fixed.
B5 fixed.
B6 fixed for what the brief lists. D4313's first test is narrower than his ruling (finding 1).
B7 fixed.
B8 mostly fixed. Lines are compared whole. I made 111 deliberate breaks: 92 caught, 19 not. Of the 19, three matter (finding 2).

FINDINGS

1. MEDIUM. Two lines with the same words, both retimed, are not known again when another line is moved. The count is 4 where D4313 reads as 3. Ran it: two failing tests, both ways.
 Days (traffic): [TANKER 0900, TANKER 1000, HELO 1100] -> [HELO 1100, TANKER 0910, TANKER 1010]. Same with in-times: [VL 06:00, VL 07:00, RU 08:00] -> [RU 08:00, VL 06:10, VL 07:10].
 Given: 4. Two removed, two added, no order line. Backwards the same.
 Asked: 3. One new order and two times, as in his Q6 case.
 Place:
 - D4313's full row, and scheduler.md line 507: "First match identical wording ignoring all clock times, THEN match in-times by formation if exactly one line per day remains for it."
 - The row's own reading: "exactly one" is asked of the lines left once the same-wording lines are matched. So it belongs to the formation test only.
 - design-v6 §2.2a step 7 says the same: "just one" is attached to formations alone.
 - The chosen design §7 (1) differs. It puts "just once on each day" on the wording test too, and the build follows it.
 The sources differ and the ruling ranks first.
 Consequence: he drags one line and retimes two, and the list says two lines were deleted and two typed. In my 120,000 random draws over five line words, a count using the ruling's reading gave a different number on 6,149.
 Cause: listmatch.ts sameLines applies once() to every test. units-match.test.ts pins the 4 ("two lines with the same words, both moved and retimed: nothing says which is which").
 Fix: ask "once" of the formation test only. For the wording test, give all leftover lines of one wording a single lineup word, as copies of a name already are. The longest run then picks which copy stood, each standing pair is one changed line, and any extra copy is removed or added. Do not simply pair first with first: [VL 1, RU, VL 2] -> [RU, VL 3] would then invent a new order. The pinned test changes 4 -> 3 and needs its D4303 note.
 Sure of the behaviour: certain. Sure it is against his ruling: about 75%. If the host holds to the design page, it is a reading that sets part of D4313 aside and should be told to him.

2. LOW, tests only; the code is right today. Three breaks that matter pass units, units-match, units-count, listmatch and trafficmarks tests.
 a. listmatch.ts pairLines: drop the likeness handed to match(). His D3336 case then names the wrong line. Traffic [HELO, TANKER, TANKER] -> [TANKER LOW, TANKER] says now "HELO removed, TANKER > TANKER LOW", as the marks do. Broken, it says "HELO > TANKER LOW, TANKER removed". The number stays 2. T5 no longer guards this, because D4313 now knows its TANKER by its words. The marks test compares only how many lines are gone and the new words, not which old line went. Add this case, whole, both ways.
 b. reporting.ts eachClock: take out an impossible clock (25:90) as if it were a time. This MOVES A NUMBER on some days, e.g. where 'ALL 25:90' and 'ALL 0900 H' are both lines. Add a D4313 case with 25:90.
 c. units.ts formationsNamed: drop unique(). This MOVES A NUMBER only where two formations share a callsign in different letter case on one day. Contrived; one case would do.

3. LOW, a reading not written down (ran it). "Exactly one line per day remains for it" is asked of the SET of formations a line names. [VL 06:00 WX, VL + RU 07:00 STEP, ST 08:00] -> [ST 08:00, VL 06:10 BRIEF, VL + RU 07:10 WALK] gives 3, although two lines name VL each day. Design §7 (2) says this ("the same formations"); the ruling's "for it" could be read more strictly. I would keep the build and record the reading.

ALL 19 UNCAUGHT BREAKS
I ran these beside the real code on 5,442 and 7,981 more random days.
- Moves a number: 2b, 2c.
- Names another line, same number: 2a; likePairs passing over before it pairs, on a tie.
- Names another equal copy, which is "not promised": the crossing copy taken from the last; crossing copies taken from the bottom.
- No difference seen, 13:
  - placesOf taking the last fitting copy.
  - placesOf's fallback taking the last copies.
  - A likeness tie using likePairs.
  - Likeness asked of equal sides too.
  - The likeness key without its length.
  - A known line's word not kept apart from typed ones.
  - replaced() without its early return.
  - Two "kept" guards in replaced().
  - "kept" in here().
  - gapB filled one place short.
  - An edited move listed before a kept one.
  - likePairs passing over an old line first.
Three lineup tie-breaks (new line passed over first, ties with no edit to come, "added above an old line") are caught only by trafficmarks.test.ts, so that file must stay in any run for this area.

EXISTING TESTS
- units.test.ts is the only existing test file the patch changes, and only in the design's four places:
  - (a) a note with an id beside one without: 2 -> 1. Fits D4165.
  - (b) Ground arranged by hand earlier, then retimed past: 2 -> 1, two variants. Fits D109.
  - (c) the notes' order box holds words. Lines only.
  - (d) X,A,Y,B,Z,C pairs in order, two variants. Lines only; fits D3283.
- Its 120 tests all pass. No skip, only or todo in the five test files. trafficmarks.test.ts is untouched and passes (45).
- The D4313 changes (T2, L5, T5, traffic beside marks) sit in files that are new in this patch, so I cannot see their old values. The new ones match design §7. T2 = 3 is his own case. Letting "gone" exceed the dots is limited to lists with a line known again, as told to him.

CHECKED AND SOUND
- Security: unitsOf is pure. It reads only the two days handed to it, no sign-in, store or squadron, and nothing calls it.
- For later steps, not faults now:
  - It cannot tell whose days it is given, so the caller must pair the same squadron and date.
  - A scheduler-only section note counts, as D4195 asks, but its words sit in the box in full; only the "public" ending on the value says which side was public. Any member's list must check each side before showing words.
- Never 0 beside a stored change: held on every hand day and in the build's random days. I reasoned through the Ground filter: whenever it drops the order entry, a time, source or person line exists.
- Wave lines: my own separate count, trying every copy, agreed on 120,000 random pairs of lists of up to four lines, both ways, on the design's reading.
- The lineup move is word for word apart from its new heading, two added "export"s and one comment pointer. intimeFold behaves as before.
- Rulings read as full rows: D109, D114, D3279, D3283, D3336, D4165-D4167, D4197, D4210, D4293, D4308, D4309, D4313. Only finding 1 departs. D114 is step 2's.
- Speed: an impossible day (8 waves with 40 in-times and 60 traffic lines each, 40 programme rows of 60 people, 150 Ground rows, 60 long notes; 3,384 lines) took 264 ms, against 164 ms for today's count.
- Shape for later: enough for both counts, one person's marks and an input's people. One trap: an order line's item is the list (a:2.a.L, it:2.w) while the row's other lines carry the row (ap:2.a.prog, wl:2.w), so grouping by item will not put them together.

THERE BEFORE, NOT WORSENED
- A sim row going from seats to passengers gives 3, one an "order" line for the empty rear seat (today also 3).
- A Ground row with an id on one day only says its person twice (today also 3); ids are always minted.
- With no ids at all, a row removed at the top reads by position (4, as today).
- The app's clock reader takes "118.1" or "BLOCK 150-200" for times, so such a line counts as retimed. Consistent with "one reader, never a second".

NOT CHECKED
- No typecheck, build, app or full suite.
- No crew count of my own; I read the build's separate count and judged it independent.
- One existing test ("both wave lists agree with a direct count") took 7.7 s here against a 20 s limit. I did not time it before the build; a slow GitHub machine is worth a look.

TIDINESS
- pairLines: "inOrder" and the pairsScore comparison are not needed. likePairs already gives the in-order pairs on a tie, so pairsScore need not be imported there.
- replaced(): the early return and two of the kept checks change nothing. here() need not ask kept.
- file-map.md's listmatch.ts row leaves out sameLines.

My zz- files are removed from src and git shows no file changed. Scripts, failing tests and break results are in D:/raptor-work/519/read-bld-opus/scratch-bld-opus (zz-fail.test.ts is finding 1, zz-l23.test.ts is 2a, mutants.mjs lists every break; results-a, -b and -c.txt hold the outcomes). One repeat run in results-b.txt shows "NO RESULT" for p11 because I cleaned up under it; its full run is in results-c.txt.
