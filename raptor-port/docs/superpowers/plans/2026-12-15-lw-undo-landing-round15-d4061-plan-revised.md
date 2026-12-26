# Round 15 plan, D4061 — revised after the two blind checks

Read-only; no file changed, no test run. Paths are under `raptor-port/src/` unless said. Both readers keep the two-seat design; I accept nearly every finding. The plan below is whole.

## The readers' findings

"Checked" = I opened the code this round or last. "On word" = taken from the reader.

| Finding | Verdict | Checked? | What the plan now does |
|---|---|---|---|
| Astra 1 — a new bid inherits the refused bid's remark and Document; typed words can be saved onto the refusal first | Accept | Checked: `ui/BidPicker.tsx` `newWords` carries a refused held bid's box; `flushWords` saves first as its own step | Step 1g; §6 Q3 |
| Astra 2, Opus 2 — step 1d's permission rule too loose | Accept | Checked: `perms.ts` 1251–1286, 5397–5416 | 1d rewritten: the gate works out the exact lawful cut itself |
| Astra 3, Opus 6 — another squadron's day: whole removal goes, half cut does not, Undo then impossible | Accept | Checked: `sync.ts` `warDayRefusal` ~4000 refuses the add-back; `putList` allows removals only | Seat B skips any day `notThisWarsDay` reports. My "harmless" was wrong |
| Astra 4 — a member's Undo fails when the day closes after his new bid | Accept | Checked: `undo/timeline.ts` `verifiedWarRestore` vouches only for steps made on an already-closed day | 1d adds a vouch for his own Undo that restores only refused history |
| Astra 5 — Redo of a Move refused as an approval under a Delete posting | Accept | Checked: `state/person-delete.ts` `replaysApproval` `takenDays` counts the cleared refusal | 1h: a Move's cleared refusal is not a "taken" request |
| Astra 6, Opus 5 — Seat B clears refusals on unchanged days | Accept | Checked: `inputgate.ts` 67, 389–407; reachable through my own case 4 | Seat B cuts only hours newly covered |
| Astra 7 — a newer refusal must cut the older part by part | Accept | Checked: `decideRequest` 4552–4558 drops the older whole | The helper subtracts part by part for refused too |
| Astra 8 — Undo lands on the period of the refusal, not the waiting bid | Accept | Checked: `state/undo-wire.ts` 153–170 | Step 2: landing picks restored waiting requests first |
| Astra 9, Opus 9 — Q9 outlines an unrelated arrival; misses joins; new bids and cross-period moves unstated | Accept | Checked: `approvals.ts` 62–101 (lines group by `reqRunKey`) | Step 2 follows his own trip's commands; §6 Q8 |
| Astra 10, Opus 8 — Q8: my §4 and §6 disagreed | Accept | My own text | One rule in §4; §6 Q7 asks only the open part |
| Astra 11 — a red reason follows a moved request | Accept | Checked: line key is man + first request id; a move keeps the id | Step 2: reasons recalculated |
| Astra 12, Opus 1 — the bell fix silences a deliberate Delete of a refused bid | Accept | Checked: `store.ts` 3245–3275 | 1e: no news only where the same command lands his leave or bid on that half |
| Astra — bell and history table; D2957 unbuilt, the pending bid's notice stays | Accept | Checked: `inputgate.ts` 340–353 | 1e follows the table |
| Astra — `lwEditLists` drops and appends | Accept | Checked last round | Cut in place, before-image untouched |
| Astra — build order: failing cases first | Accept | — | §5 |
| Astra — tests: `round3` R2; `m4page` 84–86 and 840–853 double clicks; FR3 via the two-admin journey | Accept | Checked `m4page` and that `leavewar/ui/round3.test.tsx` exists; R2's body on word | §5 |
| Astra — `[LW-SLIMBAR-HIDES-MOVE]` blocks Q9's phone walk | Accept | On word (its filing is in the commit log) | Step 5 |
| Astra's question — may Undo restore the refusal after the day closes | Partly | — | Yes, but not a question: "one Undo restores the refused bid" is his ruling; told to him |
| Astra's question — keep the deliberate Delete's bell line | Partly | — | Kept as built; told, not asked |
| Opus 3 — history: "kind changed LL → LL*", swallowed clearings, nothing for a cut on Inputs | Accept | Checked: `state/changelines.ts` 241–323 | 1e |
| Opus 4 — `review-fixes.test.ts` AS4-002 breaks; §24.1's text needs correcting | Accept | Test checked; the spec text on word | Rewrite list; step 5 |
| Opus 7 — drop the `approveWhy` backstop (stored data only, D56) | Accept | Astra found no going-forward path either | Dropped |
| Opus 10 — a locked week also leaves the bid pending with the refusal cleared | Accept | Checked: `approveWhy` 605 | §6 Q5 |
| Opus 2, last point — a member can clear an admin's refusal by filing then removing leave | Accept | Follows from D1166 | Told in §6 Q1 |
| Host's note — the day window is built on no branch | Accept | On the host's word | §1 |

## 1. Every door a request lands by

No door clears a refused bid today. Leave lives in two kinds of record, so there are two seats and one helper.

- **Helper** — `engine/warrecs.ts` `settleRefused(before, list)`, pure. A request newly live, or newly refused, subtracts its hours part by part from every other refused request in `list`. Each survivor keeps its id, place, words, papers and stamps; the before-image is never mutated. It returns what it cleared, for the bell and history.
- **Seat A** — `state/store.ts` `putList` (~3417): every write of a day's request list.
- **Seat B** — `inputgate.ts` `apply` (~395), run whether or not `inDoor()`:
  - leave only, never a medical;
  - only hours his leave covers after the write and did not before, per man and date, rebuilt from the snapshot's claim keys through `contribsOfInput` / `winsOf` (overnight tails included);
  - skips a day `notThisWarsDay` reports;
  - writes no notice record, no `noteReplacedBid`, nothing into `gateCuts`.
- Undo and Redo pass neither seat (`applyLwRecord` uses `withList`).

| Door | Where | Seat |
|---|---|---|
| One-day bid window, drag window, Pick a range, half widened, re-type | `BidPicker` / `SelectSheet` → `setCell` / `writeMany` | A |
| Auto-approve | `placeApproved` (~4019) | A at the bid |
| Move of a bid (a moved refused bid lands pending) | `moveRecords` (~6386) | A |
| Move of approved leave | `sync.ts` `doorMoveApproved` (~1077) | B |
| Leave filed or changed on Inputs | inputs door → `apply` | B, plus the gate (1d) |
| Approved leave put back to pending or refused | `doorDecideApproved` → `lwEditLists` | A, once ~713 stops blocking on refused |
| Approve of a refused bid | `doorApprove` | B removes it first; harmless |
| Course, overseas duty, Other, Attach, medical | — | None: not leave |
| Day window's cards; a member's approved leave back to pending | Built on no branch (D3027) | Their build must follow D4061; they will pass the same seats |

## 2. The cut

- **His table holds.** Refused `LL` under a new `*LL` becomes refused `LL*`, the same record. Fully covered, it goes. Set hours cut by real hours: LL 10:00–14:00 touches both halves.
- **Several days:** one record a day, so only clashing days and halves go. A refused Mon–Wed entry with a new Tuesday AM becomes three pieces.
- **Undo / Redo:** one step at either seat. The image restored carries remark and documents; nothing deletes a dropped request's documents.
- **Saved:** the `lw.cell` change for `<war>:<person>:<date>`; row `rec:<war>:<recId>` of the refused bid deleted or put with its half code; the new request's row, or the `inputs` row. No new field. `docs/data-schema.md` and `data-model.md` get the rule sentence.
- **Bell:** his "refused" line stays. The clearing sends nothing. Every other line is as Astra's table has it — "bid moved", "moved", "added and approved", "LL approved". An admin's deliberate Delete of a refused bid still says "LL bid deleted".
- **History:** one new line wherever a refused bid of his leaves or is cut by a landing — every door, cuts included. Never "deleted", "kind changed" or "bid taken away" for it. The words are §6 Q6.

## 3. What D4061 closes, changes, could break

**Closes:** fault 1 and the old approve-door step; Astra's old-refusal block at `sync.ts` ~713; the three "one refused request per half" comments, corrected; bug-list item 21.

**Could break — each has a test in §5**
1. A member's filing, his Undo after the day closes, his Redo on a closed day.
2. The bell and history lines, door by door.
3. A newer refusal over an older one. `listProblem` must be null after every write and every restore, and after save and reload.
4. Two admins: Hex deletes a refusal, another person files leave there, Hex presses Undo. The refusal returns beneath the leave (§6 Q9). Then:
   - extending that leave clears nothing on the old day;
   - sending the approved AM back to refused leaves two halves.
5. Hex deletes refused A, Ranger bids B, Hex presses Undo: refused, naming who; B stays. `undo/timeline.ts` 880–928 is on Astra's word.
6. Redo of a Move onto a Delete posting's day with a refusal there.
7. Another squadron's day, both squadrons loaded, a filing across the move date.
8. A medical alone clears nothing. Medical AM then a PM bid leaves refused AM under the medical, Approve greyed, in the whole-run window too.
9. Pick a range: a leave day skipped (D3038), its refusal untouched. The below-zero question stays.
10. Auto-approve where the approval is refused (Delete posting, locked week): the bid waits, the refusal is cleared, the window says why. A placement that writes nothing clears nothing.
11. Words and Document through the bid window.
12. Undo landing across New Year with a surviving refused half.

## 4. D4062 folded in

- **Q5 A:** a grid decision is off the list after Back. Count waiting runs, including one split by deciding its middle day.
- **Q7:** the arming is cancelled every time the page goes behind the grid.
- **Q8, one rule.** The set of months that emptied while he was on Approvals keeps each chip dimmed.
  - Stays through: a grid decision, a look-only Back, opening Pick dates and cancelling.
  - Clears on: his press of a dates chip (the lit All too, as today's test), a completed Pick dates, Q9's own switch to All, a period or squadron change, leaving Approvals.
  - A request coming back restores the chip's ordinary look.
- **Q9.** While the page is behind the grid, collect the requests his own commands touch (the commit listener, his actor only). On Back, resolve them to today's lines — joins and splits included. If any waits: filter All, outline those lines, bring the first into view after the saved scroll is restored. An unrelated arrival changes nothing. New bids and cross-period moves: §6 Q8.
- **Reasons:** a line's red reason is cleared when its dates or contents change; all are recalculated on Back after a changed trip.
- **Q10 A:** "Nothing pending in JAN - DEC 26." only when that period is empty and another has requests. The filtered-empty and all-empty lines stay.
- **Q1–Q4:** as the D4062 row gives them. Approve all's note uses the outcomes and the numeric wording even when one of several succeeds.

## 5. The plan, whole, test first

Opus builds (D4026, host's note). Step 1 keeps two blind readers and a security read (D1411). Rule lines are Astra's (D4037). The history line's words are drafted by Opus and adjusted by a fresh Fable (D2441).

**Step 0** — as the earlier plan (test bed, its three checks), plus his answers to §6.

**Step 1 — D4061. Changes saved data and the permissions gate.**
- **First, failing tests** for: the exact permission; closed-day Undo and Redo; the posting Redo; the wrong squadron; words and Document; the two-admin journeys.
- **1a + 1d together.**
  - `settleRefused`, with the five-case table, set hours, an overnight tail, in-place order and the newer-refusal subtraction.
  - `perms.ts`: on a closed day a member's command may change a refused request of his only as that helper would for the leave this command itself adds — worked out by the gate from the command's own changes (person, squadron, period, date, real hours), through a probe `sync.ts` installs. The result must equal the proposed list; every other field unchanged.
  - His own Undo that puts back only what his step cleared, and no live bid, is vouched for. D1263 stands for a live bid.
  - `docs/data-model.md` §11 updated.
  - Tests in `m4sec.test.ts`: both of Astra's forged commands and Opus's two refused; 13:00–15:00 over a refused whole day passes; a multi-day filing passes.
- **1b.** Seat A; `decideRequest`'s `older` branch folds into the helper. One test per door in `m4decide.test.ts`, each with rollback, reload, Undo, Redo.
- **1c.** Seat B, with tests for fresh hours only, group leave, the A7 skip, and a pending AM beside a refused PM (the pending bid keeps its notice and note).
- **1f.** `decideApprovedWhy` stops blocking on refused — only after 1b and 1c. Tests: the two-admin journeys.
- **1g.** `BidPicker`: on a refused held bid, a leave press saves nothing onto the refusal first. The new bid takes only what he typed or added in this opening. Words typed then the window closed stay the refusal's (reading 9). Subject to §6 Q3.
- **1h.** `replaysApproval`: a refusal cleared by a Move is not a request taken. Extend `deleteposting-restore.test.ts` 213–280 and `deletednorow`.
- **1e.** `decisionTells` and `changelines.ts` read the helper's own list of what was cleared before matching approvals, moves and kind changes. Tests in `m4bell.test.ts` and `changelines-lw.test.ts`, one per row of Astra's table, plus the deliberate Delete. Step 1 is not done until 1e is.
- **Rewrite, red first:**
  - `inputgate.test.ts` "a refused bid is history and is never replaced";
  - `m4page.test.tsx` "Auto-approve over a refusal…" and "old refusals restored under a whole bid…";
  - `movestandard.test.ts` FR3 and S32, and `ui/movestandard.test.tsx` "a live morning beside a refused one…" — rebuilt through the two-admin restore;
  - `review-fixes.test.ts` AS4-002 — keep the pending blocker, add the refused case's new outcome;
  - `ui/msq-guard-discard-warswitch.test.tsx` "Undo and Redo ring the OL alone…";
  - `leavewar/ui/round3.test.tsx` R2 — "Wedding, again", deliberately typed, still rides.
- **Extend:** `opendates-store`, `hours-by-length`, the A7 files (`multi-sqn-fixread*`), the cross-period landing tests.
- **Must stay green:** `ui/offertakeable.test.tsx`, `multi-sqn-fixread17` R1, `demoworld-stored`, `rows.test.ts`, `m4sec` M10.

**Step 2 — the waiting-only list.** The earlier plan's step, plus:
- Q7's cancel on every grid trip;
- Q9's follow-and-resolve;
- recalculated reasons;
- the Undo landing choosing waiting requests first, keeping today's fallback (tests both ways across New Year);
- "an Undo that restores only a refusal outlines nothing".

**Step 3 — the Undo door's identity check.** Unchanged.

**Step 4 — the note, guard, slide, keyboard.** The earlier plan's, plus:
- Q8's set and Q10's line;
- `m4page` 84–86 and 840–853 stepping the clock for a deliberate second tap, with a separate double-tap rejection;
- the e2e "D1444 … keeps its chip" and "(B) … goes with its last" rewritten to the one rule, with a look-only Back and a cancelled picker.
- The saved-data and attachment halves of every deleted decided-line test are kept.

**Step 5 — records, reads, walk.** The earlier plan's, plus:
- D1444, D1464, D1439 marked as narrowed by D4062;
- §24.1 of the clash-check spec corrected (D201);
- the old-refusal backlog item closed;
- D2957's build kept a separate item;
- the walk: his five cases by three doors, each with Undo, both sizes; Q9's phone walk waits on `[LW-SLIMBAR-HIDES-MOVE]`.

**Changed from my last plan:** 1d rewritten; 1g and 1h new; Seat B narrowed to fresh hours and skipping other squadrons' days; the helper cuts newer refusals part by part; the backstop dropped; Q8 and Q9 restated; the order puts failing cases first.

## 6. What he must still see or be told

The scene for every question: Ranger (member) has a refused LL on Tue 10 Feb; Saber is the admin. Each needs its picture on the real app.

**Questions — genuine product choices**

1. **Does any leave landing on those hours clear the refusal, or only a new bid?** *Changes what is saved.*
   - When: a few times a month. A man refused once bids again, or an admin places or moves leave for him, or leave is filed on the Inputs page after the dates close.
   - Example: Saber drags Ranger's approved LL from Mon 9 onto Tue 10. The refused LL goes; one Undo brings both back.
   - A (recommended): every door. B: a new bid only — the grey box then stays under approved leave.
   - Told with it: on a closed day Ranger can make a refusal leave the grid by filing leave on the Inputs page and then removing it. The bell and history keep it.
2. **A medical over the refusal.** *Changes what is saved.*
   - When: rare. Ranger files ATT C for Tue 10 AM.
   - A (recommended): the refusal stays, Approve greyed (D1544). B: cleared as leave would.
3. **Does the new request take the refused bid's remark and Document?** *Changes what is saved.*
   - When: he opens his refused day and bids again, often with the same reason.
   - Example: the refused LL carries "Wedding" and a file. Ranger opens Tue 10, taps AM, then OL.
   - A (recommended): the new OL starts clean. Only words or a file he adds in that opening go with it; the refused PM keeps "Wedding" and the file.
   - B, as built today: the new OL takes them too.
4. **A refused entry of several days.** *Changes what is saved.*
   - When: a refused week, then a bid for one day of it.
   - Example: refused LL Mon 9 – Wed 11; Ranger bids Tue 10 AM. It becomes three grey pieces — Mon, Tue PM, Wed — each keeping the remark.
   - A (recommended): as shown. B: the whole refused entry goes.
5. **The approval is refused but the bid stays.** *Changes what is saved.*
   - When: rare. Saber, Auto-approve on, places LL for Ranger on Tue 10, which is on a locked week or after a Delete posting.
   - What happens: the LL lands pending, with its reason shown; the refused bid is already cleared.
   - A (recommended): as it falls — the waiting bid has replaced the refusal. B: the refusal stays until the new one is approved.
6. **The change history's line for the clearing.** *Saves a history line.*
   - When: every clearing.
   - A (recommended): one plain line naming the day and half cleared, and no struck line in his person window. B: also a struck line there.
   - The words come to him as drafted (D2611).
7. **The dimmed month chip, when its month empties some other way.**
   - When: Saber is on Approvals on his phone; August's only request is withdrawn by its member, deleted, or undone.
   - A (recommended): the chip stays dimmed just the same. B: only his own decision keeps it.
8. **Back from the grid after placing a new request, or moving one into another period.**
   - Example: February is picked. Saber taps Ranger's dates and on the grid places a bid for Blade in March; or moves Ranger's bid into January 2027.
   - A (recommended): a new bid is treated as a moved one — All, outlined. One moved to another period leaves February as it was, and the "+1 in JAN - DEC 27 ›" link shows it.
   - B: only requests that were already waiting are followed.
9. **Undo of deleting a refusal, after leave was filed there since.** *Changes what is saved.*
   - When: rare; two people.
   - Example: Saber deletes the refused LL; Ranger files OL for Tue 10 on the Inputs page; Saber presses Undo.
   - A (recommended): the refused LL comes back beneath the OL as history, Approve greyed. B: the Undo is refused.

**Decided by the builder, told to him**
- No passing note for a cleared refusal; the existing note for a replaced pending bid stays.
- His Undo restores the refused bid even if the day has closed since. It never puts a live bid back on a closed day (D1263).
- An admin's deliberate Delete of a refused bid keeps its bell line.
- A refused bid left in his old squadron's war for a day now another squadron's is never cleared.
- A newer refusal over an older one cuts it part by part, as a new request does.
- Only hours the leave newly covers clear a refusal.
- The dimmed chip's clearing rule (§4), and a red reason recalculated when its request changes.
- Nobody gets a bell line for the clearing; readings (1) and (8) are built as written.

**Read this round:** both reports whole; the saved plan's host notes; D4061 and D4062 rows and the Leave War page's lines as Astra rewrote them; `ui/BidPicker.tsx` 490–534, 562–578, 612–622, 680–736; `undo/timeline.ts` 760–786; `state/person-delete.ts` 322–398; `sync.ts` 3996–4016; `perms.ts` 2160–2175 and 5395–5418; `approvals.ts` 62–102; `review-fixes.test.ts` AS4-002; `m4page.test.tsx` 82–87 and 840–853. Last round's reading stands as listed there.
**Skipped or on trust:** `undo/timeline.ts` 880–928; `round3` R2's body; §24.1's spec text; `[LW-SLIMBAR-HIDES-MOVE]`; main's D4037 / D4038 on the How we work page (read as loaded, rows not opened); the rest of `ApprovalsPage.tsx`.
**Ran:** file reads and searches only. No test, no build.

Walk: not run — a read-only plan. Rulings: none made here. Files changed: none.
