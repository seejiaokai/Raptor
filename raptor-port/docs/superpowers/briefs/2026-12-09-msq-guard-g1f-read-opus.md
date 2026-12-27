# G1 fifth fix round — blind code read (fresh Opus)

I read an exported copy of `7bdca8e0d`, blind (D:/raptor-work/325/rc6). I opened nothing outside rc6 and my scratch folder. No handoff block was pasted into my context. I changed nothing in rc6: each proof was copied into `src/__proof__/`, run on its own and deleted. Scratch copies are in D:/raptor-work/325/reads6/opus-scratch/. Time-boxed to about 30 minutes, so the reading is focused, not exhaustive.

## Findings

### F1 (medium, proven: the test fails before any fix) — item 9 misses the Plan line. A Plan line whose man loses his row while the Tracker asks still has its chart saved or dropped for a tap that opens nothing
- **Place:** `raptor-port/src/ui/topstate.ts:254`. The `valid` handed to `enterForLine` is `() => stillHis(n) && !lineOpensNothing(n)`.
- **Cause:** openNotice has two first checks that stop a tap before it enters a squadron. One is line 247, `lineOpensNothing(n)`. The other is line 240, `kindOf(n) === 'sqplan' && !planRow(n)`: a Plan line about a man with no row on that squadron's Admin → Users today (archived, deleted, a placeholder). `valid` copies only the first. `lineOpensNothing` does not cover the Plan line, because `planLine` still returns `'admin'` in `LINE_KINDS` while the man is live.
- **Failure:** Hunter is on 142 with an unsaved chart edit on the Tracker. He taps a Plan line about Osprey's row on 149, and "Save them before switching to 149?" comes up. Meanwhile Osprey is archived on 149. He answers "Discard them": his chart edits are dropped, he stays on 142 and nothing opens. If he answers "Save them", the chart is saved, with the same result. Then the tap runs again (`again`) and stops at line 240, marking the line read. This is exactly the harm item 9 claims to have closed: "a target gone while the Tracker asks leaves the chart untouched".
- **Proof:** `opus-scratch/opus6-sqplan.test.tsx`. It uses the harness of `tracker/msq-bell-recheck-after-ask.test.tsx` and adds three tests: two cases and one control. Both cases FAIL on `C.sylDirty`, which comes back false where it should stay true. Both cases do stay on `['u142','viewsched']`. The control passes: with no archive, Discard enters 149 Admin and the edits are dropped. Osprey's archive is landed as data (`PEOPLE[osp9].archived = true`, then notify), the way another admin's change arrives.
- **Fix, step by step:**
  1. In `topstate.ts`, add a helper next to `lineOpensNothing`: `const opensNothingNow = (n: Notice) => (kindOf(n) === 'sqplan' && !planRow(n)) || lineOpensNothing(n)`.
  2. Change line 254's `valid` to `() => stillHis(n) && !opensNothingNow(n)`. Nothing else changes: when `valid` is false, `sayGone` runs `again`. Line 240 then marks the line read and says nothing (its ruled path, D1691). Lines 240 and 247 stay as they are.
  3. Update the roll-call row for this line in `ui/msq-guard-rollcall.test.ts` (DOOR_CALLERS).
  4. Add my proof's two cases to `tracker/msq-bell-recheck-after-ask.test.tsx` beside RC5-BELL-GONE. Each must fail before step 2 and pass after it.

### F2 (low, proven) — the day list's hold outlives the list: a day that emptied and then got one entry reopens as the list
- **Place:** `raptor-port/src/leavewar/ui/Matrix.tsx:314-315` and `:3732`. `listHeld` is cleared only when `openKey` changes.
- **Cause:** `listKept` lets go once the day is empty (`openView.all.length > 0`), so the list unmounts and the empty day's own window is drawn. But `listHeld` still equals `openKey`. When the day gets an entry again, `listKept` turns true and the list replaces whatever window is open in the same cell.
- **Failure (proven):** Drifter's day holds an award and approved leave. In the list, the admin opens the award's editor and types two boxes. He presses Delete on the leave; the list is kept, as item 3 intends. He then presses Delete on the award itself, and the day is empty: the list goes and the bid window opens. A leave then lands on the day (another admin's approval, or his own placing from that bid window), and the bid window is swapped for the day list. By the rule this item states, a day of one entry opens its own window, never the list. Proof: `opus-scratch/opus6-listheld.test.tsx`, which shows the bid window between and `daylist-sheet` after. This is low because no award editor is involved by then. It is still the "list held over an emptied day" shape the brief asks about, and the swap replaces a window he may be typing in.
- **Fix, step by step:**
  1. In `Matrix.tsx`, after `listOpen`, add `useEffect(() => { if (!listOpen) setListHeld(null) }, [listOpen])`. Or, in `DayListSheet`, add an unmount clean-up that calls a new `onRelease` prop.
  2. Add a test: the same steps as my proof, with the bid window expected after the leave lands and no `daylist-sheet`.

### F3 (low, a claim that differs from the code) — the new-period window speaks after Keep editing
- **Place:** `raptor-port/src/leavewar/ui/WarSheet.tsx:82`, `void asked.then(go => { if (go || createWarProblem(name, start, end)) create() })`.
- **Cause:** `askOtherSheets` returns false both for Keep editing and for a press that no longer stands, so the code cannot tell them apart. Its own comment says it also speaks after Keep editing. But item 4 of the brief says "Keep editing says nothing", and the schedule's road (`interactions.ts`, through `askWarSwitch`'s `refused`, which runs only after an "ok") does say nothing. So the two Creates differ, and Keep editing changes the window (the refusal sentence appears). Nothing is lost or written.
- **Fix:**
  1. Give `askOtherSheets` the same optional `refused` as `askWarSwitch`, called only where `go && !stands(still)`.
  2. In WarSheet, pass `refused: () => create()` and go back to `if (go) create()`.
  3. Add a pin for Keep editing on the new-period window: no `war-problem` shown, nothing made.
  - Or, if speaking after Keep editing is wanted, change the brief's claim and pin it. That is his call, a reading, and must not be left as a silent difference.

## Explicit negatives — checked and found nothing
- **Item 1 (`openFresh`):** after Discard, the editor reads the award from `oilOnDay` at the moment it opens, and `eOpened` is taken from the same fresh record, so the box count is measured against the new values. If the award is gone, nothing opens. The award is never written from a value read before the card.
- **Item 2, the three `still`s:**
  - "Edit…" again uses `adminNow`. Another award's "Edit…" uses `adminNow` plus the award still on the day.
  - Move uses `movableRecords` without a separate admin test, so a member's Move of his own bid is not refused. This is as the brief intends.
  - Each `still` is judged before the card and again after `go`, before `then` runs. A false `still` closes nothing.
- **Item 3:** `onHold` fires only while the editor is drawn; another line's Delete or "OK, seen" goes through and the editor stays as typed. The hold ends on ✕ or on a change of cell. The only leak is F2.
- **Item 5:** both the Period picker and "+N pending" now pass `still: () => getState().wars.some(...)`, reading the Leave War store's `getState` (the same one their `differs` and the clash line already use). `askWarSwitch` calls `refused` only after an "ok", so Keep editing stays silent on that road.
- **Item 8:** all four sheets call `useNoTextUndoBehind(true)`, and each is mounted only while it is shown: the four Input window places, InputsPage's `oilConf &&`, OilWait's early `return null`, and MedMoveConfirm. The hook adds its own window listeners and removes them on unmount, so a nested hold cannot release another's early. None of the four holds a text box (no input or textarea in them or in DateCal), so no undo of their own is lost. The Input window's own question (`escAsk`) still holds its keys.
- **Item 9, the other roads:**
  - `openBellRequest`'s `valid` (the request still waiting) and `bellTap`'s `oilStill` (the input still there and its OIL question still his) go into the Tracker's `still`. When they turn false the door is 'bell'/'card', so `sayGone` is false and there is no second run.
  - `openInputOnPage` now hands `still: goes` to the landing's Tracker question, and its old check in `waited` stays as a belt. `GuardOpts.still` is read only by `landOwn`. I found no other reader that could take it for something else.
- `askWarSwitch` split (`!ok` → nothing; `!stands` → `refused?.()`): the behaviour is the same as before for every caller without `refused`.

## Tests
- I ran only my two proofs; I did not re-run the builder's tests. (The new tests' premises are asserted before each press, which I read; RC5-BELL-GONE asserts the question still stands after the deletion.)
- The roll-call widening's "has it" check (the `calls`/`name` lookup) finds a named `still` by the nearest `const <name> =` above the call. `adminNow` is defined after `askEditorThen` but before `editPress`'s call, so the lookup resolves.
- I saw no older test loosened. The ROLL patterns were tightened (item 6), and the `showPeriodOf` pattern now pins `differs: true`.
- Out of scope, not a finding: an award editor left open with no card while another admin changes the same award still saves all three fields over his change. This happens without any card; it is ordinary concurrency, not G1.

## Tidiness note (filed, not fixed)
1. **Is anything repeated?** "This line opens nothing" is now stated in three places in `topstate.ts` (lines 240, 247 and the `valid` at 254). F1 is the price of that; one predicate used in all three would stop them drifting apart.
2. **Is anything carried in an odd way?** The `listHeld` cell key in Matrix is set by a child effect through `onHold` and cleared by a parent effect keyed on `openKey`. Having its life tied to the list's own mount would be simpler (F2).
3. **Is anything spelled oddly?** `DayList.tsx`'s import line reads `getState, canBidOn,ownPendingOnClosedDay`, with a missing space. Cosmetic.
