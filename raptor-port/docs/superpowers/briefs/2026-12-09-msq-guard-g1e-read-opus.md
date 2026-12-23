# G1 fourth fix round: blind Opus code read

I read an exported copy of `5254ed037` (branch `claude/msq-s1-guard-6ae5e1`), blind. I read no other reader's report and no handoff block, and none was pasted into my context. I opened nothing under `D:/raptor-work/325/` outside `rc5` and my scratch folder. I changed nothing in the copy. I ran two proof tests from `reads5/opus-scratch`: each was copied into `rc5/raptor-port/src/__proof__/`, run as one file, then deleted. The folder now holds only another reader's file (`sec5-held-war.test.tsx`), which I left alone. I also ran `src/ui/msq-guard-rollcall.test.ts` unchanged, and all 72 tests passed.

## Findings, most important first

### F1 (MEDIUM, proved): "Edit…" on another award opens its editor on the values the award had when he pressed, not what it holds after the card. Saving then writes the old OIL days back.
- **Where:** `raptor-port/src/leavewar/ui/DayList.tsx`, about lines 181–195 (`askEditorThen`, `openEditor`, `editPress`). `editPress(btn, id, rec)` hands `() => openEditor(id, rec)` to `askEditorThen`. The `rec` was captured at the press. It is used after "Discard what you typed?" is answered, which can be any time later.
- **Setup:** A day holds two OIL awards: award A at 1 day, "Exercise recovery", and award B at 1 day, "Standby". An admin opens the day list, presses Edit… on A and types into two of its boxes.
- **Action:** He presses Edit… on B, and the card stands. Meanwhile another admin changes B to 2 days, "Standby (changed meanwhile)". The day list's own read-out above the editor shows the new value. He then presses Discard.
- **Expected:** B's editor opens on the award as it now stands: "Standby (changed meanwhile)", 2 days.
- **Seen:** B's editor opens on "Standby", 1 day.
  - Proof: `D:/raptor-work/325/reads5/opus-scratch/opus5-daylist-stale.test.tsx`. It fails with `expected [ 'Standby', '1' ] to deeply equal [ 'Standby (changed meanwhile)', '2' ]`.
- **Harm:** If he then edits only the reason and presses Save, `editAward(rec.id, { note, givenBy, days: 1 })` runs. That is `updateLedgerEntry`, which compares against the current record, so it writes `amount: 1` and silently undoes the other admin's OIL change from 2 days back to 1. This is a wrong OIL write. The changed-box count is also measured against stale opening values, so the window's later questions miscount.
- **Cause:** This round turned a synchronous `openEditor` into a step taken after the card is answered. The step uses the press's copy of the record. Admin → Users and Admin → Squadrons already avoid exactly this. Their deferred opens read the page as it stands through `latest` / `canOpen` (UsersPanel.tsx `toggle`, `openGive`; SquadronsPanel.tsx `swapTo`). The G1-5 Fable check F1 says "never the record this press closed over".
- **Fix:**
  1. In `DayList.tsx`, change `editPress` so the deferred branch re-reads the award when it runs:
     `askEditorThen(btn, editing === id ? () => setEditing(null) : () => { const now = oilOnDay(personId, date).find(r => r.id === id && r.award); if (now) openEditor(id, now) })`
     `oilOnDay` is already imported from `../state/store`.
  2. Also see F2: if the award is gone, the Discard should not have dropped A's typing. Give `askEditorThen` a `still` (F2) so the card's answer is judged before anything is dropped.
  3. Add the proof above to `ui/msq-guard-discard-lw.test.tsx` under the item 5 describe, with its premise asserts before the Discard press. Then add a second test: B deleted while the card stands, Discard. Expected: A's editor still as typed, nothing opened.

### F2 (MEDIUM): the day list's new helper `askEditorThen` takes no `still`, and the round's roll-call cannot see it. It is the one new door this round added outside the roll-call, and it has the very fault the round set out to remove.
- **Where:** `DayList.tsx` `askEditorThen` (about line 183) and its two deferred steps: `openEditor` for another award, and `flushOf(id); onMove(...)` for Move. Also `ui/msq-guard-rollcall.test.ts`, where `STILL_HELPERS` lists only `askWarSwitch`, `askOtherSheets`, `trackerSwitchAskAtDoor`, `trackerSwitchAsk` and `trackerAtDoor`.
- **Failures:**
  - Move pressed over the award editor's two typed boxes. While the card stands, the leave stops being movable: another admin deletes it, or the admin is made a member (the Move chips are drawn from `movableRecords` and the decide rights). Discard still runs `onMove`. The list closes and the editor's typing is dropped, then move mode starts for a record the drop will refuse.
  - "Edit…" on an award deleted while the card stands. A's typing is dropped and nothing opens.
  - "Edit…" after he is made a member while the card stands. The award editor opens for a member. The store refuses its Save ("Only an admin can edit …"), so no OIL is written, but a member is shown an admin's editor.
- **Cause:** The structural fix went into `askWarSwitch` and `askOtherSheets` only. The day list asks through `askSheet` / `askDiscard`, which take no `still`, and the roll-call scans only the five helper names. The roll-call's promise that "a new door cannot be added without one" therefore does not cover this round's own new door.
- **Fix:**
  1. Give `askEditorThen` a third parameter `still: () => boolean`. Judge it before asking (false: return), and again in `.then(go => { if (go && still()) then() })`.
  2. For "Edit…" on another award, the `still` is `role === 'admin'` as the store reads it (`getState().role === 'admin'`), and the award is still on the day (`oilOnDay(personId, date).some(r => r.id === id)`).
  3. For Move, the `still` is `movableRecords([{ personId, date }]).some(m => m.id === id)`.
  4. For "Edit…" pressed again on the open award (folding it), no `still` is needed. It only closes the editor.
  5. Add `askSheet` to the roll-call's `STILL_HELPERS` and give each caller a cell: DayList `askEditorThen`, Sheet.tsx ✕ and grid press, EventSheet "‹". Or add `askEditorThen` itself. Then add a test that plants an `askEditorThen(` call with no `still` and sees it reported.

### F3 (MEDIUM, proved; reading named): Delete, and "OK, seen", on another line of the day list close the whole list and drop the award editor's two typed boxes, with no question. This is the same shape as Move, which this round made ask.
- **Where:** `DayList.tsx`. The leave's Delete (`dl-remove-<id>`, about line 262), a bid's Delete (`dl-clear-<id>`), and "OK, seen" (`dl-seen-<id>`) all run `act(...)` directly. Combined with `Matrix.tsx` about line 3723, `listOpen = … openView.mark !== '' …`: once the press leaves the day with one record, `listOpen` turns false and `DayListSheet` unmounts.
- **Setup:** Saturday 3 Jan 26 holds an OIL award and an approved LL. An admin opens the day list, presses Edit… on the award and types the Reason and Given by.
- **Action:** He presses Delete on the LL line.
- **Seen:** No card, no list (`{"asked":false,"listUp":false,"kept":null}`). The award editor's two typed boxes are gone silently.
  - Proof: `D:/raptor-work/325/reads5/opus-scratch/opus5-daylist-delete.test.tsx`. Its Delete test fails. Its Refuse test passes: a refused leave stays listed, so the list stays.
- **Rulings:** The new comment says "Three presses lose the editor's typing", which is not so. By the round's own reading for Move ("another line's button that closes the window" is a door, not this editor's Cancel), Delete and "OK, seen" are doors too. His D3349 says two boxes are never lost silently. This is a reading for him in the same way as items 5 and 6. Whether the person ought to keep editing after he deletes the leave beside the award is his to rule.
- **Fix:** Recommended, because it is structural and never asks where nothing is lost: keep the list mounted while its award editor is drawn.
  1. Give `DayListSheet` an `onHolding?: (on: boolean) => void` prop. Call it from an effect with `editing !== null && oilRecs.some(r => r.id === editing)`.
  2. In Matrix, keep a `listHeld` state keyed by `openKey`, and use `listOpen = (…as today…) || (listHeld === openKey)`. Clear it in `close()`.
  3. The list then stays up after the Delete, the editor as typed, and the list shows one line.

  Alternative: route `dl-remove-`, `dl-clear-` and `dl-seen-` through `askEditorThen`, but only where the press would leave the day with one record or none. Asking at every Delete would ask where nothing is lost (brief question 3).

  Either way, add the proof as a test with a one-box pin.

### F4 (LOW): a Create refused after Discard says nothing.
- **Where:**
  - `raptor-port/src/leavewar/ui/WarSheet.tsx`, about line 78: `void asked.then(go => { if (go) create() })`.
  - `raptor-port/src/ui/interactions.ts`, about line 1938: the `askWarSwitch` `still` false after the card returns silently (sheetask.ts `if (!ok || !stands(still)) return`).
- **Setup:** The new-period window's Create, with dates for all of 2028, over "Selected days" holding two typed boxes. The card stands. Meanwhile a 2028 period is made elsewhere.
- **Action:** He presses Discard.
- **Seen:** Nothing happens: nothing is made and the panel is kept, which is correct. But no sentence is shown. Before this round the same case said "… is already covered by …". The schedule's "Create the period" is the same: no "A leave war already covers part of 2028" note. A Create that does nothing and gives no reason reads as broken. This is the window's own rule in its comment: "A refusal has to SAY why, or the button reads as broken."
- **Fix:**
  1. WarSheet: `void asked.then(go => { if (go || createWarProblem(name, start, end)) create() })`. `create()` writes nothing on a refusal and sets its sentence.
  2. interactions.ts: give `askWarSwitch` an optional `refused?: () => void`, called when `still` fails after his answer. Pass `() => { const p = createOilPeriodProblem(yr); if (p) refused(p) }`.
  3. Keep the clash line silent (a lost right, as the pick).
  4. Assert the sentence or note in item 1's "made meanwhile" test.

### F5 (LOW, not proved; host to judge): the Period picker's and Approvals' "must not" cells assume the war picked cannot vanish while the card stands.
- **Where:** `Chrome.tsx` line 232 and `ApprovalsPage.tsx` line 471 call `selectWar(id)`, which ignores an unknown id (`store.ts` `selectWar`: "Unknown ids are ignored"). `askWarSwitch` closes "Selected days" before `go`.
- **The case:** No delete of a war exists. But an Undo of another admin's own Create while the card stands removes the war. Discard would then close the panel for a switch that does nothing.
- **Fix:** If wanted, `still: () => getState().wars.some(w => w.period.id === to)` on both cells. Otherwise the roll-call's reason for these cells should name it.

## Each claim checked
1. **A press that will not go through closes nothing.** `askWarSwitch` and `askOtherSheets` judge `still` first and again right after his answer, before `closeAsADoor`. `askDiscardAt` / `askDiscard` close nothing themselves (ui/guard.ts `setDiscardAsk`, ui/discard.ts). The clash line's, "Create the period"'s and WarSheet's `still` are right.
   - `createWarProblem` gives the same refusals in the same order as the old `createWar`. The overlap test on `{start,end}` equals the old test on `makeWar(...).period`, because `overlapping` reads only start and end.
   - A refusal at the press is said at once: WarSheet calls `create()` and shows the sentence; the schedule shows its toast. Nothing is asked.
   - The one gap is F4: silence after his Discard.
2. **The Tracker's question.** In `core.js`, `still` is judged after `uiChoice` and before `cancelGestures`, Save or Discard: false returns false, which is a Stay. In `role.js`, `trackerSwitchAskAtDoor` hands it on, and its wait branch judges it before drawing. "Save them" as a Stay loses nothing, since the edits stay unsaved and kept. That is a defensible choice, though nothing tells him it was not saved (tidiness Q2).
   - The bell's `ownPageMayBe(u)` matches its own first check. The pick's default `mayRead(u)` matches `pickFrom` and `afterAsk`.
3. **The roll-call.** It is correct for the five helpers, and the test passes. Its scope misses `askSheet` (F2). Also, a "has it" cell only needs the word `still` on the line, so `still: () => true` would pass. The switch to the member view: `still = maySwitchViewHere() && isAdmin() === toMember` mirrors `afterSwitchAsk`'s first line, both ways.
4. **The slim bar.** `LeaveWarPage.tsx` is the one renderer of `SlimBar` (grep). It is now drawn under `admin`, read from the war's store the same way as the Approvals page.
5. **Day list, the second award's "Edit…".** It asks at two boxes, the card under it. Keep editing keeps both as typed. One box switches quietly. The values are stale: F1.
6. **Day list, Move.** Asks at two boxes, card under Move. Discard runs `flushOf(id)`, which saves only the moved line's own words (as Move always did, and they would save on blur anyway), then `onMove`. The award editor's words are never saved, and the store string is unchanged in the test. There is no `still`: F2.
7. **The undo keys behind the four sheets.** `useNoTextUndoBehind(!!(upConf || medConf || oilConf || docConf))` is called with the other hooks, before any early return. Each card adds its own listeners, so releasing one never releases another's. None of the four sheets holds a text box (grep for input, textarea, contenteditable: none). The keys are released when the last of the four closes (effect cleanup).
8. **The Required panel.** Tests only. They assert their premises.

## Explicit negatives (checked, nothing found)
- **Old call shape.** No caller of `askWarSwitch` or `askOtherSheets` is left on the old positional shape, in `src/` or `e2e/` (grep).
- **Callers that check after closing.** I read every other caller of the ask helpers for a check that runs after the closing: the page door, `ownFirst`, belltap, `ringAsks` in topstate, logout, UsersPanel (four), SquadronsPanel (two), DaysWindow, FloatWindow, trackerdiscard, OilTracker, Sheet ✕ and grid press, EventSheet "‹". The page doors close only at the actual change. Users and Squadrons re-judge through `latest` / `canOpen` before opening. Logout's Discard-then-Stay is ruled (D3442 reading 11). The ✕ and tap-outside paths close by rule. None runs a rights or validity check after its own closing, other than the "Not saved" refusal (D2594).
- **Asking where the rule says not to.** I found none. Item 5 and 6 at one box: quiet. WarSheet's own count stays left out (Create is its Save). No Cancel, Save, search box or "Done" newly asks.
- **Wrong squadron or wrong OIL from the new `still`s.** The Tracker's Save-as-Stay writes nothing. The day list's Discard saves nothing of the award. A member's Save is refused by `updateLedgerEntry`. The one wrong write is F1's stale values.
- **`edit-rights-readers` counts.** They rise by exactly the one `canEditSched` call (interactions.ts `still`) and the one `isAdmin` call (store.ts `still`), each with its reason.

## The tests
- **Fail before the fix (by reading; I could not revert in the copy):**
  - Items 1, 2, 3 and 5–6 would fail before the fix. Before, Discard closed the panel or dropped `sylDirty`, or no card was raised, so the card premise or the "kept" assert fails.
  - Item 4's spy on `SlimBar` would record a draw with role `member` before the fix.
  - Each test asserts its premise before the press.
- **No older test was loosened.** The warswitch roll-call `holds` patterns and the `showPeriodOf` pattern were re-pointed only for the new options-object shape, each still pinning the same call.
- **Gaps:**
  - Item 6's Discard test does not assert that the leave is actually picked up (move mode); it checks only that the card and list are gone.
  - Item 7 has a desktop-only browser test, for the OIL question only. Nothing checks the medical clash, document or upchit sheets, that the keys work again once the question goes, or a phone.
  - Item 7's test waits a fixed 200 ms. D87 prefers waiting on a condition. Here it waits on a non-event, so it is acceptable.
  - No test covers F1, F2 or F3.

## Tidiness note (filed, not fixed)
1. **Is anything said twice?** Yes. The `still` idea is stated in four long comments (sheetask.ts, pick.ts, role.js, core.js), each naming the reads that found it. One paragraph in sheetask.ts with pointers would do. The two copies of `asSaber` in `msq-guard-discard-warswitch.test.tsx` and the one in `msq-guard-pick-rights.test.tsx` could be one helper in the test kit.
2. **Is any name or shape unclear?** `still` false is silent at every helper. For a validity refusal (Create) that silence hides the reason (F4). A `{ still, refused }` pair would say it once. The core.js Save-as-Stay is not visible to the person.
3. **Does a check prove less than it says?** The roll-call's "has it" cell accepts any `still` on the line, and the helper list misses `askSheet` (F2). The interactions comment says "The checks inside stay, as the belt", but `if (!canEditSched()) return` inside `go` can never fail there now, since `go` runs synchronously after `still`.
