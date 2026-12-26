# G1 fifth fix round — the security read (his D1411)

I read an exported copy of `7bdca8e0d`, blind: the brief and the patch only, no handoff block, no other reader's report, nothing outside `rc6` and my scratch folder. No handoff block was pasted into my context.

**My one question:** can this change let anyone do, see or keep something their rights do not allow, or stop someone doing what their rights do allow?

**Short answer:** no rights hole. Every write the changed presses reach is still refused by the Leave War store for someone without the right. I found one place where item 9's promise is not kept: the bell's Plan line. I proved it with a test that fails. I also have one aside, not proved, of the same kind as item 1.

## Finding S1 — a Plan line whose man leaves while the Tracker asks still saves or drops the chart (item 9 not kept for this kind of line). Proved.

- **Where:** `raptor-port/src/ui/topstate.ts` line 254, the `valid` passed to `enterForLine`: `() => stillHis(n) && !lineOpensNothing(n)`. The Plan line's own first check, `planRow` at line 240, is neither in that test nor in `lineOpensNothing` (line 198). For a `sqplan` line, `lineOpensNothing` falls through to `postOf(n)`, which is null, so it answers false.
- **What he sees:**
  1. Hunter has Plan of 149 and is on 142 with an unsaved chart edit.
  2. He presses the bell line "Given Plan of 149" about Osprey. "Save them before switching to 149?" comes up.
  3. While it stands, Osprey leaves 149's Admin → Users (archived, deleted, or his Plan ended).
  4. "Discard them" throws his chart edits away. "Save them" saves them. Only then does the tap run again, find no row and mark the line read. Nothing opens and he is not moved.

  This is the very failure item 9 says it closed: "the chart is now left exactly as it was". It holds for an input's line, but not for this one. His work is lost, or saved without his wanting it, for a tap that did nothing.
- **Proof:** `D:/raptor-work/325/reads6/security-scratch/sec6-plan-line-gone.test.tsx`. It uses the harness of `tracker/msq-bell-recheck-after-ask.test.tsx`, whose relative imports `./app/core.js`, `./storage.js` and `./TrackerPage` become `../tracker/…` when run from `src/__proof__/`.
  - The test checks three things before the answer: the line is live, the question is asked (so `planRow` held at the press), and the question still stands.
  - **Result: 2 of 2 fail.** "nothing entered" passes in both. "the chart change still unsaved and intact" gets false for "Discard them" and for "Save them".
  - The copy was left clean: the proof file was deleted, and `git status` shows nothing.
- **Cause:** item 9 gave each caller a test of the whole pending tap. For bell lines, that test was assembled from `stillHis` and `lineOpensNothing`. The Plan line's own first check sits outside `lineOpensNothing`, as a separate early return at line 240.
- **Fix, step by step:**
  1. In `ui/topstate.ts` `lineOpensNothing` (line 198), after the `isAcctNotice` line, add `if (kindOf(n) === 'sqplan') return !planRow(n)`. This puts the Plan line's rule in the one body that both the before-entering check and `valid` read. `planRow` and `kindOf` are already defined above it, at lines 175 and 196.
  2. Leave line 240 as the belt, or delete it. Line 247 now catches the same case and makes the same marks: read, no toast, because the line is not an input's.
  3. With step 1, the `sayGone` path in `state/belltap.ts` line 107 is true for this case. So after the Stay the tap runs again, and line 240 or 247 marks it read and opens nothing. That matches what the input line does under his D3368.
  4. Add my proof's two cases to `tracker/msq-bell-recheck-after-ask.test.tsx` under the item 9 heading. Add a control as well: the man still listed, "Discard them" enters 149 and opens Admin → Users at his row.
  5. Nothing in the roll-call's `DOOR_CALLERS` line for `openNotice` needs to change, because the call's text is the same.
- **The same shape, not proved:** the SANS-due line, whose `sansLine` opens nothing once the days are filed. If the Tracker can be asked from that tap (`u` is his home), its target can go while the question stands, and `valid` does not read `sansDueOf`. The host should check this along with S1. Folding every kind's "opens nothing" into `lineOpensNothing`, for example `!LINE_KINDS[kind](n, 'entered')` where the kind needs a target, closes the whole group.

## Aside A1 — the award editor's Save writes every box, including ones he never touched (not proved; same kind as item 1, older than this round)

- **Where:** `leavewar/ui/DayList.tsx` line 538: `editAward(rec.id, { note: eWhy, givenBy: eWho, days: n, ... })`.
- Item 1 now re-reads the award when the editor opens after the card. But if another admin changes that award to 2 days *while the editor is already open*, and he then types only a new reason and presses Save, his Save writes back the "1" his days box still shows. That is a wrong OIL figure, with nothing said. Item 1 named this exact harm, only for a different order of events.
- **Host input to run:** a day with two OIL awards. Admin A presses "Edit…" on award 2 and types into Reason only. Then, as admin B, call `editAward(id2, { days: 2 })`. A presses Save. Expected: 2 days. I predict 1.
- **Fix:** send only the boxes changed from `eOpened`, the values the editor opened on: `note` only if `eWhy !== eOpened[0]`, `givenBy` only if `eWho !== eOpened[1]`, and so on. Or refuse the Save with a sentence when the stored award differs from `eOpened`.
- I file this as an aside, not a finding, because it is not in this round's change and I did not run it.

## What I checked and found nothing wrong (explicit negatives)

**1. Move's check after the card leaves out the admin role. That is correct, and a member can move nothing that isn't his.**
- `moveStill` calls `movableRecords`. That reads the war store's role and viewer as they stand now. A bid moves only under `canEditRow(role, viewer, personId)`, meaning admin, or his own row. An approved leave moves only for an admin (`canDecide`).
- So a member's own bid passes. Another man's bid, or any approved leave, fails for a member.
- An admin made a member while the card stands keeps Move on his own bid and loses it on anyone else's.
- A member can never meet the card here: only an admin can open the award editor. So for him `askEditorThen` judges `still()` and moves at once.
- The Move button is drawn from the same rule (`movableIds`), so the check never refuses a button that was correctly offered.
- One exception: `viewer === null` passes `canEditRow`. That is older than this round and needs no sign-in to reach.

**2. The award editor opened after a card: a member can neither open it nor save through it.**
- "Edit…" is drawn only when `role === 'admin'`.
- `awardStill` checks role admin, judged before the card and again after Discard.
- `openFresh` is reached only through `askEditorThen`, and `still()` is judged on both roads: the synchronous one at its head, and the asked one as `go && still()`.
- If he is made a member while the editor is open, the editor stays drawn (`editing_` is not checked against role). But Save reaches `editAward` → `updateLedgerEntry`, which refuses "Only an admin can edit …". Nothing is written. The award's Delete (`clearRecordById`) refuses a non-admin too.

**3. The day list held open while its award editor is drawn.** A held list shows and writes nothing beyond the rights of whoever is looking.
- The hold starts only from an editor that an admin opened, and it is held by cell.
- It ends when the list closes or another cell opens: `openKey` changes, and the effect clears it.
- A war switch clears `open` (Matrix effect on `period.id`). The squadron entry closes the Leave War windows, or keeps the war whole under the typing hold.
- An empty day is not held (`openView.all.length > 0`).
- Every action on the held list is drawn from the current role and viewer and refused again by the store: `clearRecordById`, `ackReplacement`, `changeAbsenceById`, `editAward`.
- After he is made a member, the held list shows him what any member already sees on a day with several entries. It is not new exposure.
- Older observation, not this round's doing: a replaced-bid notice's remarks and document chips are drawn for every viewer (DayList line 409).

**4. The bell's whole-action check, apart from S1.**
- The access request: `bellRequests()` reads his admin account and his bell's squadrons. A request declined while the Tracker asks gives a Stay, and nothing opens.
- The bell's OIL question: `oilStill` checks the same person, the input still there, and its question still his.
- The OIL list's card: the input is still there, with `ownPageMayBe` beside it in `still`.
- The landing's `kept?.opts.still` is read only by `landOwn`, and only as a reason to stop.
- A line is marked read only through `again`, which checks `stillHis` first. A line no longer his only calls `notify()` and marks nothing. `sayGone` needs his right to the squadron (`ownPageMayBe(u)`) as well.
- None of these opens a page or moves a squadron that the earlier checks would refuse.

**5. Item 4's refusals (`WarSheet` `go || createWarProblem`, and `interactions.ts` `refusedNow`).**
- `create()` reaches `createWar`, which judges `createWarProblem` (role admin first), so a refusal writes nothing.
- The only new sentence a person without the right can see is "already covered by …", and every period is every user's to view.

**6. The Period picker and Approvals' "+N pending in …".**
- Their `still` checks only that the period still exists. Switching period needs no right, and `selectWar` ignores an unknown id anyway.

**7. Item 8: the four sheets hold the undo keys.**
- They are listeners on the window itself, removed when the sheet unmounts, each sheet its own, so all four are released afterwards.
- While a sheet stands, the app's own Ctrl+Z (Undo) is blocked too. That is the safe direction.

**8. The roll-call.**
- `ui/msq-guard-rollcall.test.ts`: 73 of 73 passed on this copy.
- The day list's three `still`s are on it, each with the function it calls.

## Tidiness note (filed, not fixed)

1. **Is each changed line needed where it sits?** Mostly. But the Plan line's own first check now lives in two places, the early return at line 240 and (once S1 is fixed) `lineOpensNothing`. One home would stop the next whole-tap test from missing it again.
2. **Is it organised?** `askEditorThen` takes a required `still`, but `adminNow` passes the roll-call's "calls getState" check even if it read some other field of the store. The roll-call checks only *which* function a `still` calls, not what it compares (`=== 'admin'`).
3. **Is it written clearly?** The DayList import line lost a space (`canBidOn,ownPendingOnClosedDay`). And the comment above `askEditorThen` has grown into four stacked rounds of history; the reasoning a reader needs is the last paragraph.
