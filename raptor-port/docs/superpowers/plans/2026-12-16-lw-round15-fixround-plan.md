# Round 15 fix round — the fresh Fable helper's design and build plan (chat 439, 16 Dec 26)

From the four blind reads' to-fix findings (the evidence sheet `raptor-port/docs/handpass/2026-12-15-lw-round15-landing.md` §The four blind reads); brief `D:/raptor-work/438/fable-fix-plan-brief.md`. Accepted by the host as written, including decision 1 (A2-1's join on equal documents, D1346). Astra built it in sessions S1, S1b, S2, S3. Saved whole from the helper's final message.

Model: Fable 5.2. I changed no project file. I confirmed all seven causes by reading the code, but I did not trial-build any fix, so every "should pass" below is reasoning for Astra to prove red-then-green. The only test I ran was `zz-scratch-astra1/drag.test.tsx` (D4120 fails, the partial-placement case passes).

# Design and build plan — round 15 fix round (for Astra)

## Decisions for the host before Astra starts

1. **A2-1 — the reader's fix flips a pinned test.** Requiring equal documents before two approved leaves join breaks `src/leavewar/reqwords.test.ts` "a leave approved next to one with other papers joins it and keeps both papers" (M3 build spec §7.2: "the extension merge unions the documents too").
   - It is probably also going to change `src/leavewar/m4page.test.tsx` near line 180 (Approve all over Mon, Tue-with-paper, Wed).
   - Neither test is in `held-by-tests.md`.
   - I still recommend the equality fix. The narrower fixes I tried on paper all leave the same PDF arriving another way: the clean bid approved later from Approvals, or the days approved in the reverse order.
   - It matches how remarks and the till choice already work, and how a pending entry is defined (`reqRunKey` includes documents).
   - The seen change: two next-door approved leaves with different documents (or one with, one without) stay two leaves, as they do today with different remarks.
   - D3255's clause "nor when leaves join at an approval" can then no longer arise; nothing is ever dropped. This is worth one plain line to him.
2. **A2-2 — your scope stands.** My recommendation for the question to him: D1362's grey lines should list a refused bid's remark too ("each entry's remark"). After this fix a mixed drag shows a grey line for "Trip" and nothing for "Wedding", which reads as half a list.
3. **A1-2 — I would file it against the database step, not as "test only".** `placeApproved` reports success after its command was rolled back. Today only a forced refusal reaches it; on a shared database a late refusal becomes routine. No fix now.
4. **A1-5, Fable F1, A1-3:** I agree with your dispositions.

## Build order and sessions

| Session | Fixes | Files |
|---|---|---|
| S1 | A2-1, then A2-5 | `leavewar/sync.ts`; `state/person-delete.ts` |
| S2 | A2-2, then A2-7 | `leavewar/ui/SelectSheet.tsx` (both); `leavewar/ui/BidPicker.tsx` (A2-7) |
| S3 | A2-3, A2-4, A2-6 | `leavewar/ui/ApprovalsPage.tsx` (A2-3, A2-4); `leavewar/ui/apprmotion.ts` (A2-4); `state/undo-wire.ts` (A2-6); tests for all three in `leavewar/m4list.test.tsx` |

Rules for every fix:
- Red first: the test fails on today's code at the named assertion, then the fix, then the listed files green.
- Never weaken an existing assertion without naming it to the host.
- Delete each `zz-scratch-*` test once its lasting copy is in.
- Ignore the D4091 test in `press.test.tsx` / `press2.test.tsx`.

---

## A2-1 — the refused bid's PDF arrives through the next-door leave (high)

**Cause (confirmed).** `leavewar/sync.ts doorApprove`: the run grouping compares documents, but the inner `same(x)` used to find the `before` / `after` neighbour does not. The merge then unions `rowDocIds(keep)`, `rowDocIds(r)` and `rowDocIds(after)`. So a clean leave approved beside the day approved alone takes that day's PDF. `doorApprove` is the only place approved leaves join.

**Fix.**
- In `same(x)`, add one condition: the neighbour's documents equal the new row's, order ignored (`[...rowDocIds(x)].sort().join('|') === [...rowDocIds(r)].sort().join('|')`).
- Leave the union line as it is (it becomes a no-op); correct its comment and the "(M3 7.2)" comment above `same`.
- Both neighbours and the bridge are covered because each is compared with `r`. A clean day between two leaves with the PDF joins neither; a day between two leaves with the same documents as itself still bridges.
- D1346 holds: next-door bids "with one remark" that are one run already share documents.

**What it could break.** Every door that ends in `doorApprove`: Approvals line, Approve all, the bid windows' Approve, the drag's Approve, the day's list, Auto-approve (`placeApproved`), and Undo / Redo of those. Move, put-back and Inputs do not join. Expect the two pins named above to change.

**Tests, red first.**
- `src/leavewar/reqwords.test.ts`, describe "approval carries them onto the leave, and back (7.2)":
  - Rewrite the pin as "D4097 D1346: a leave approved next to one with other papers stays its own leave, each keeping its paper" (2 rows, `['doc-1']` and `['doc-2']`).
  - New red: "D4097: a clean day approved beside the day of a refused bid approved alone takes none of its file". Three refused days with a file; approve day 1; `placeApproved` day 2. Day 2's leave has no documents, day 1's keeps the file, day 3 stays refused with it, and one Undo brings day 2's refused bid back with the file.
  - New red: the reverse order (clean day 2 approved first, then the refused day 1 approved) gives the same result.
  - New red: bridge — leaves with the file on days 1 and 3, clean day 2 approved: three leaves, day 2 clean.
  - Guards, green before and after: same documents next door still join into one leave; three no-document days approved one by one are one leave.
- `src/leavewar/ui/refusednote.test.tsx`: the reader's `zz-scratch-astra2/doors.test.tsx` first test, on that file's helpers, titled "D4097 D4115: Auto-approve beside a day approved alone starts without the refused bid's Document".
- Must still pass: `reqwords.test.ts`, `m4page.test.tsx`, `m4list.test.tsx`, `m4decide.test.ts`, `ui/approvewhatienter.test.tsx`, `ui/wholeleave.test.tsx`, `ui/round3.test.tsx`, `ui/nightwalk.test.tsx`, `scenarios-doors.test.ts`, `deleteposting-restore.test.ts`, `ui/bidwords.test.tsx`.
- Any other test that expected a join across different documents: stop and list it for the host; do not edit it silently.

**Review before the next task (D4082): yes.** It changes when approved leaves join, which later fixes and the walk depend on, and it flips a pinned test.

---

## A2-5 — Redo of a lawful Move refused after a Delete posting (medium)

**Cause (confirmed).** `state/person-delete.ts replaysApproval → takenDays`, the D4069 block. For each original filing it cancels dates common to before and after, then asks for one shift. Leave on 20, 21, 23 moved one day to 21, 22, 24: cancelling 21 leaves 20, 23 against 22, 24, which reads as shifts of 2 and 1. Nothing is "carried", the replaced refused bid on the 24th counts as taken, and the Redo is called an approval. A move keeps the leave's approver and time (`doorMoveApproved` slices, never restamps), so the filing key is sound.

**Fix.** Replace only the cancel-then-compare loop body with a small pure helper, exported for test as `_carriedDays(lost, gained)`:
- If the sizes differ, or no day is lost-and-not-gained, return nothing.
- For each candidate shift (a gained day minus the earliest gone day, non-zero):
  - moved = the gone days;
  - then, repeatedly, any lost day that a moved day lands on must have moved too;
  - accept only if every moved day's landing is in `gained`, and the staying days plus the landings equal `gained` exactly.
- Return the landings; `land(d, win)` each.

This accepts everything the old test accepted (proved on paper: with no overlap the closure adds nothing) plus chained moves. It still demands one uniform shift within one original approval. The filing key (`lw`, unit, approver, time, type, hours) and everything after it (`winsOn`, `covered`, the net-sum check, the Undo branch) stay untouched.

**What it could break.** Only Redo of `lw.move` steps that removed a refused bid, for a deleted man or one with a Delete posting pending. The live Move, Approve and Undo are untouched.

**Tests, red first.**
- `src/leavewar/deleteposting-restore.test.ts`:
  - The reader's second `doors.test.tsx` test, titled "D1545 D4069: Redo of a Move of leave with a gap, over a refused bid, is not an approval".
  - New red: a two-day leave 20–21 moved one day onto a refused bid on the 22nd; Undo; post; Redo goes through.
  - Guard (exists; keep unchanged): a real approval on a posting day is still refused on Redo.
- `src/state/person-delete.test.ts`, unit cases of `_carriedDays`:
  - 20, 21, 23 → 21, 22, 24 gives all three;
  - 20–23 with only 22–23 moved +3 gives 25, 26;
  - 20, 23 → 22, 24 gives none;
  - unequal sizes give none.
- Must still pass: `deleteposting-restore.test.ts`, `deletednorow.test.ts`, `state/person-delete.test.ts`, `movestandard.test.ts`, `ui/movestandard.test.tsx`, `m4ride.test.ts`, `m4sec.test.ts`, `multi-sqn-fixread17.test.ts`, `undo/timeline.test.ts`.

**Review before the next task: yes.** It is a safety guard's own logic; a wrong loosening would let a real approval through.

---

## A2-2 — a drag copies another entry's remark onto the new bid on a refused day (high, saved-data half only)

**Cause (confirmed).** `SelectSheet.tsx`: `entries` skips refused bids (`r.state !== 'refused'`). Over refused "Wedding" and pending "Trip" there is one entry, so `prefill` is "Trip" and the box opens with it. `fillWords()` blanks untouched words only when `entries.length > 1`, so `setCells` writes "Trip" on the new bid on the refused day. With no words sent, the store is already right: a new bid over a refused day starts clean and a re-typed bid keeps its own words.

**Fix (in `SelectSheet.tsx` only).**
- `entries`: include refused bids, each marked `refused: true`.
- `prefill`: the live (not refused) entries' shared remark, and only if every entry, refused ones included, has that same remark; otherwise empty. With no live entry it is empty, so a refused bid's remark never reaches the box.
- `listed`: same condition as today, but never a refused entry. Its remark in the drag window is your question, not this build.
- `fillWords`, `keepWords`, `fileDuty`: unchanged. They read `entries.length` and `prefill`, so a mixed drag left untouched sends no words, each kept entry keeps its own, and typed words still go everywhere (D1341).

**What it could break.** The drag window only. A drag over one live entry plus a refused bid with no remark now opens empty with the live entry's grey line; today it opens with the live entry's words. That is your rule 2. Drag fills with Auto-approve on and off, CSE / OD / Other / Attach, and close, Approve, Refuse and Move through `keepWords` all read the same two values.

**Tests, red first** (in `src/leavewar/ui/refusednote.test.tsx`, which already has `refuse` and `drag`).
- Red: the reader's `drag-save.test.tsx` test as it stands, "D1362 D4097: a mixed drag left untouched writes no remark on the new bid; the kept entry keeps its own".
- Red, rewritten from the reader's `drag.test.tsx` second test: "D1362 D4097: over a refused bid and a pending bid with different remarks the box opens empty". Box value empty (hard), and one `sel-remark-line` holding "Trip". No expectation either way about "Wedding".
- Guard, rewritten from the reader's first test: "D4097: a drag over a refused bid alone opens an empty box and a leave tapped starts clean". Keep the Placed / Refused line and the empty box; drop the 'Wedding' text and `bid-refused-docs` expectations (those are your question); add: tap LL, the new bid has no remark and no document.
- New: refused "Trip" beside pending "Trip": box shows "Trip"; LL untouched writes no remark on the refused day's new bid.
- New: typed "Dentist" over the mixed drag, LL: both days say "Dentist" (D1341).
- Must still pass: `ui/dragremarks.test.tsx`, `ui/dragwords.test.tsx`, `ui/selectsheet.test.tsx`, `ui/round3.test.tsx`, `ui/nightwalk.test.tsx`, `ui/refusednote.test.tsx`, `ui/g1-sheet-count-a.test.tsx`, `otherunavail.test.tsx`, `src/ui/msq-guard-discard-lw-grid.test.tsx`, `msq-guard-discard-undo-war.test.tsx`, `msq-guard-discard-warswitch.test.tsx`.

**Review before the next task: no.** One window, no shared code, fully covered by the tests above.

---

## A2-7 — the old below-zero warning stays after Duration changes (medium)

**Cause (confirmed).** Both Duration handlers (`BidPicker.tsx` about line 1011, `SelectSheet.tsx` about line 551) clear the press's line only when it stands above Duration (`noteAt === 'top'`). An ask raised above the leave buttons (`'leave'`) stays, disarmed, while the refused-bid note appears above Duration: two amber lines, one for a choice no longer current. The same stale ask stays today even with no refused bid.

**Fix.** In both handlers: `if (noteAt === 'top' || noteAt === 'leave') setNote('')`.
- No new words: the replacement is the existing refused-bid note.
- A next tap asks afresh with the new Duration's figure, as now (`confirming.current = null` is already there).
- I chose "any leave line", not "only the ask": the Auto-approve switch disarms the ask without clearing it, so tracking the ask alone would miss that path. The same lines are already cleared this way when they stand at `'top'`.

**What it could break.** A result line above the leave buttons ("2 written. 1 skipped…", "kept pending…", a refusal reason such as "The morning is LL…") now goes when Duration is pressed. The Delete confirm (`'sel'`) and decision / posting notes (`'end'`) are untouched. If an existing test pins such a line surviving a Duration press, report it to the host; do not change it.

**Tests, red first** (in `src/leavewar/ui/refusednote.test.tsx`).
- Red: the reader's `duration.test.tsx` test (both routes), "D4112 D2994: changing Duration retires the old below-zero line — one warning, for the current choice".
- New red, each window: no refused bid, AM then CL (ask), Whole day: no warning line stands; CL tapped asks afresh (nothing written); CL again writes.
- Guard: with the combined line above Duration, a Duration press clears it (today's behaviour).
- Must still pass: `ui/refusednote.test.tsx`, `ui/bidding.test.tsx`, `ui/selectsheet.test.tsx`, `ui/doubletap.test.tsx`, `ui/freehalf.test.tsx`, `ui/heldday.test.tsx`, `ui/counters.test.tsx`, `ui/awardclear.test.tsx`, `ui/hoursfix.test.tsx`, `ui/round3.test.tsx`, `msq-warfix-held-window-words.test.tsx`.

**Review before the next task: no.** One line in each of two handlers.

---

## A2-3 — Approve all stays armed after a covered request's remark, document or till changes (high)

**Cause (confirmed).** `ApprovalsPage.tsx`: `coverage` is `[warId, personId, parts]` only. `setRequestWords` changes a whole run's words without changing its record ids, so neither the render check (`armed === sig`) nor `onWarCommit` sees a difference. The reader is right that the line carries all three (`approvals.ts`: `remarks`, `till`, `docIds`).

**Fix.** One line: `coverage` also takes `l.remarks ?? ''`, `l.till ?? null`, `l.docIds`. Both uses go through it. A change and its reversal still cancel: `onWarCommit` runs on every command and disarms on the first, as its own comment says.

**What it could break.** Only when Approve all asks again. The blocked-press reasons already compare the whole line.

**Tests, red first** (in `src/leavewar/m4list.test.tsx`, inside "D4062 decisions on a stepped clock").
- Red: the reader's `press2.test.tsx` "changed attachment after arming" and `press.test.tsx` "changed remark after arming", titled "D1420 D4062: … asks for both presses again".
- New red: till changed by another admin after arming gives the same result.
- New red: remark changed and changed back before the second press: still 2 pending; the press after that approves both.
- Guard: nothing changed, second press after the guard approves both (the existing control).
- Must still pass: `m4list.test.tsx`, `m4page.test.tsx`, `m4decide.test.ts`, `m4bell.test.ts`.

**Review before the next task: no.** One comparison, fully tested.

---

## A2-4 — a slow double-click on Approve all approves everything (high)

**Cause (confirmed).** `apprmotion.ts`: the arming click starts the 600 ms guard but is never remembered (`remember` is called only from `decided` and the note's Undo). The double check in `click` applies only to list rows and the note's Undo. A click the browser counts as the second (detail 2, same place) at 650 ms passes. It matches the walk's G2-04 disposition: a line refuses a detail-2 click and lets a separate detail-1 click through; Approve all should do the same.

**Fix.**
- `apprmotion.ts`:
  - return `remember` from the hook (name it `pressed`);
  - in `click`, the double test also covers `.appr-all`;
  - when a double on `.appr-all` is stopped, remember that click too, so a third and fourth quick click are also stopped.
- `ApprovalsPage.tsx approveAll`: in the arming branch call `motion.pressed(e.nativeEvent)` beside `motion.protect`.
- A keyboard press has detail 0 and remembers nothing, as today.

**What it could break.** Nothing on lines or the note. A double-click on an unarmed Approve all arms it and stops there, which is the wanted result. Both controls must still pass: a fresh detail-1 click after the guard approves; a press begun inside the guard approves nothing.

**Tests, red first** (in `src/leavewar/m4list.test.tsx`, beside "20 a double tap and a hold begun inside 600 ms only arm Approve all").
- Red: the reader's `press.test.tsx` "browser double on Approve all at the same spot within one second", titled "D4062: a click the browser counts as a double never confirms Approve all".
- New red: four clicks at 0, 450, 900, 1350 ms (detail 1 to 4, same place): still 2 pending.
- Guards, the reader's two controls: detail 1 at 650 ms approves both; a press begun at 400 ms and lifted at 900 ms approves none.
- New guard: detail 2 but more than 32 px away after the guard approves (the same rule as lines).
- Must still pass: `m4list.test.tsx`, `m4page.test.tsx`.

**Review before the next task: no.** Small and symmetric with the line rule; the final reads cover it.

---

## A2-6 — Undo on Approvals across New Year opens the refused bid's year (medium)

**Cause (confirmed).** `state/undo-wire.ts requestLanding` takes the first changed cell with any restored request, whatever its state. With a refused 31 Dec and a pending 1 Jan restored, 31 Dec wins. `warDestination` keeps 2026, and `ApprovalsPage` (lines 315–336) finds no pending line among the ids there, so nothing is outlined.

**Fix.** In `requestLanding` only: also keep `pending ??= landing` for the first changed cell whose restored requests include one with `state === 'pending'`; return `pending ?? first` (with all ids, as now), else `removed`. `warDestination` already feeds both the guard (about line 885) and the switch (about line 484) from this one answer, so they stay agreed. Only refusals back: falls to `first` as today, and the page outlines nothing.

**What it could break.** Only Undo / Redo pressed on Approvals: a step restoring a refused and a pending request in one period now carries the pending one's date. The page finds lines by id, so the outline is the same.

**Tests, red first** (in `src/leavewar/m4list.test.tsx`).
- Red: the reader's `save.test.tsx` test (one and group Save) and `landing.test.tsx` test (Move and the Inputs writer), titled "D4006 D4013 D4036: Undo across New Year opens the period of the request that now waits, outlined". Make the period assertion hard, not soft.
- New guard: only a refused bid restored (no pending anywhere): Approvals keeps its tab and nothing is outlined.
- New guard: refused and pending restored in the period in view: no switch, the pending line outlined.
- Must still pass: `m4list.test.tsx`, `m4page.test.tsx`, `undoland.test.ts`, `m4ride.test.ts`, `state/undo-wire.test.ts`, `src/ui/msq-guard-discard-warswitch.test.tsx`, `msq-guard-discard-undo-war.test.tsx`.

**Review before the next task: no.** One preference added in one function.

---

## For the walk and the reads afterwards

Re-walk what the fixes touched:
- Auto-approve beside a day approved alone, both orders, and a bridge.
- The mixed drag, untouched and typed.
- Duration after a below-zero ask, in both windows.
- Approve all after another admin changes a remark or file, and a real mouse double-click on it.
- Undo on Approvals across New Year.
- Redo of a gapped Move after a Delete posting.

Lesson kinds for §7.11, if the host agrees:
- "A join rule checked for one field but not its siblings" (A2-1).
- "A list built for display reused as the source of what gets written" (A2-2).
