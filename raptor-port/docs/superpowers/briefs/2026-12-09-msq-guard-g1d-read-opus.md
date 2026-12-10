# G1 third fix round: blind Opus code read

I read an exported copy of `f229b0944` (D:/raptor-work/325/rc4), blind. I opened nothing outside rc4 and my scratch folder. No handoff block or other reader's report was in my context.

I read the whole patch (`G1-DIFF.patch`) and the files it touches, at the hunks and around them: `leavewar/ui/sheetask.ts`, `state/guard.ts`, `state/pick.ts`, `leavewar/ui/WarSheet.tsx`, `leavewar/ui/DayList.tsx`, `leavewar/ui/Chrome.tsx` (StageBar), `leavewar/sync.ts` (openWarAt), `leavewar/LeaveWarPage.tsx`, `leavewar/ui/ApprovalsPage.tsx`, `ui/interactions.ts` (the "Create the period" route), `ui/AskCard.tsx`, `ui/DiscardCard.tsx`, `ui/discard.ts`, `ui/InputWindow.tsx` (its own question), `ui/guard.ts` (`closeNamedForm`, `closeAsADoor`, `pageLostIds`, the installed ask), `state/belltap.ts` (`enterForLine`), `leavewar/ui/OilTracker.tsx` (its click-away, for comparison), and the Matrix's war-change effects. I also read the full rows of D3349, D3364, D3413, D3436, D3442, D3446, D3492, D2825, D2594, D2627, D1626, D2176, D642 and D641, and the People & accounts lines.

I ran four proof tests, one file at a time, each copied into `src/__proof__/`, run, then deleted; rc4 is left clean. Three are new failures; the fourth proves a fault that was already there.

---

## Findings (most important first)

### F1 — Discard closes "Selected days" before the app checks whether the press can still go through. When Create is then refused, the typing is lost and nothing happens (HIGH: typed work lost for a press that never took effect)

**Where:**
- `leavewar/ui/WarSheet.tsx`, about lines 64–68 (`createPress`) with `leavewar/ui/sheetask.ts` lines 67–79 (`askOtherSheets`)
- `ui/interactions.ts`, about lines 1928–1941 (the schedule's "Create the period" → `askWarSwitch(true, mkp, pass => { if (!canEditSched()) return; const made = createOilPeriodFor(yr) … }, {}, true)`) with `sheetask.ts` lines 51–59 (`askWarSwitch`)
- The same shape also hits `leavewar/ui/Chrome.tsx` line 338, the clash line's new role re-check after the wait (item 2).

**What a person sees, proved:**
1. **New-period window (item 4).**
   - Setup: Hunter on 142's Leave War, JAN – DEC 26. "Selected days" is open with AM picked and "Family trip" typed. The new-period window is open on 1 Jun 27 – 31 May 28, which overlaps JAN – DEC 27.
   - Action: press **Create**. "Discard what you typed? — Selected days" appears. Press **Discard**.
   - Result: the panel closes and its typing is gone. Then the window says "1 Jun 27 – 31 May 28 is already covered by JAN - DEC 27 … A day can only belong to one leave war." Nothing is created and the war on screen does not change.
   - Before this round, the same refused Create left the panel exactly as typed.
   - Proof: `D:/raptor-work/325/reads4/opus-scratch/proof-create-overlap.test.tsx` (fails: `PROOF asked: true | created: false | war: y2026 | … panel still open: false`).
2. **The schedule's "Create the 2028 period" (item 4).**
   - Setup: the same panel, kept open across the page change. A war already covers part of 2028 (JUL 28 – JUN 29).
   - Action: press the offer. The card asks about "Selected days". Press **Discard**.
   - Result: the panel is gone, `createOilPeriodFor` returns "overlap" (the toast), no period is made, and he stays on the schedule.
   - Proof: `D:/raptor-work/325/reads4/opus-scratch/proof-offer-overlap.test.tsx` (fails: `wars before/after: 3 3 | page: editsched | panel still open: false`).
3. **Same mechanism, by reading (not run):**
   - The `!canEditSched()` re-check in the schedule offer's `go` and the `role !== 'admin'` re-check in `goClashWar` (item 2) both run **after** `askWarSwitch` has already closed the Leave War windows.
   - So a right lost while the card stands means the panel is discarded for a press that then does nothing.
   - This is the exact failure item 1 was built to stop for the pick ("a pick he may no longer make must … close nothing and drop nothing").

**Why it happens:** `askWarSwitch` and `askOtherSheets` close the windows inside their own `.then`, before `go` / `create` runs. Every check that can still stop the press (overlap, rights) runs after the close. The overlap can also be known before asking at all; then no form is at risk and no card should appear.

**Fix, step by step:**
1. In `leavewar/state/store.ts`, add a dry run beside `createWar`. For example, `export function createWarProblem(name, start, end): Exclude<CreateWarResult,'created'> | null` with exactly `createWar`'s checks (role, unnamed, backwards, overlap) and no write. Have `createWar` call it first, so the checks live in one body.
2. In `sheetask.ts`, give `askWarSwitch` an optional `still?: () => boolean` and give `askOtherSheets` the same. In each `.then`, after `ok`/`go` is true and **before** `closeAsADoor(...)`, return without closing anything and without calling `go` when `still && !still()`. For `askOtherSheets`, resolve `false` in that case.
3. In `WarSheet.tsx` `createPress`:
   - First, `if (createWarProblem(name, start, end)) { create(); return }`. That shows the sentence, asks nothing and closes nothing.
   - Then call `askOtherSheets(own, btn, () => !createWarProblem(name, start, end))`.
   - If the answer comes back false after Discard because `still` failed, call `create()` so the refusal sentence shows, with the panel untouched.
4. In `ui/interactions.ts` "Create the period":
   - Before `askWarSwitch`, if `clashingWar(\`${yr}-01-01\`, \`${yr}-12-31\`)` is set, give the overlap toast at once and ask nothing.
   - Pass `still: () => canEditSched() && !clashingWar(...)` to `askWarSwitch`.
5. In `Chrome.tsx` `goClash`, pass `still: () => getState().role === 'admin'` to `askWarSwitch`. The check inside `goClashWar` can stay as a belt.
6. Tests to add, red first: the two proof files above become tests that expect the panel kept and no card asked for the overlap. Add one more: Hunter made a member while the clash card stands, Discard → panel still open (`remarks()?.value === 'Family trip'`).

### F2 — The day list: pressing **another** award's "Edit…" drops two changed boxes of the open award's editor with nothing asked (MEDIUM: a missing call site on the window item 8 touched)

**Where:** `leavewar/ui/DayList.tsx` lines 169–179 (`editPress`). The `editing !== id` branch opens the other editor at once. The code comment itself says: "Another award's "Edit…" opens that award's editor at once, as before."

**What a person sees, proved:**
- Setup: a day holding two OIL awards. The store itself sends him here: `setDayAward` refuses with "This day holds 2 OIL awards — change them from the day's list". He opens award 1's editor and types Reason "Recovery" and Given by "CO" (two boxes).
- Action: press award 2's **Edit…**.
- Result: no card. Award 1's editor is gone with what he typed, and award 2's editor opens.
- Proof: `D:/raptor-work/325/reads4/opus-scratch/proof-daylist-other-award.test.tsx` (fails: `PROOF card: false | award 1 editor still holds: null | award 2 editor open: true`).

**Against the rulings:**
- D3349 / D3364: two boxes are never lost silently.
- D3413 139 A: another row opened over a half-typed one asks.
- D3446: "another form … taking a half-typed one's place asks first … it carries D3349 and D3413 to presses no answer named".
- The OIL tracker's own editor already asks when another award is tapped (`OilTracker.tsx`, G1-6a). The day list's twin of that editor does not.
- If he would rather keep this quiet, it is his call. As built it is the builder's choice, with no ruling behind it.

**Fix, step by step:**
1. In `editPress`, before the `setEditing(id)` path, when `editing !== null && editing !== id`:
   - compute `const count = { boxes: changedBoxes([eWhy, eWho, eDays, eHalf], eOpened) }` and `const panel = btn.closest<HTMLElement>('.bidsheet')`;
   - if `panel && sheetCountAsks(count)`, call `void askSheet(panel, btn, count).then(go => { if (go) openEditor(id, rec) })` and return.
2. Move today's opening lines (`setEditing(id); setEWhy…; setEOpened(...)`) into an `openEditor(id, rec)` helper used by both paths.
3. Tests, red first:
   - two awards on one day, two boxes typed in the first, the second's Edit… → card under that Edit…, named as the day list ("<callsign>, Sat 3 Jan");
   - Keep editing → the first editor as typed;
   - Discard → the second editor open on its own values, nothing saved (`stored()` unchanged);
   - a pin that with one box it switches quietly.

### F3 — The day list: **Move** on another line closes the list, dropping two changed boxes of the award editor with nothing asked (MEDIUM-LOW; this fault was there before this round, on the same window; whether a Move should ask is a reading for him)

**Where:** `leavewar/ui/DayList.tsx` line 191 (`moveBtn` → `onMove`). The list's `onMove` in `leavewar/ui/Matrix.tsx` about lines 4420–4425 calls `close()`.

**What a person sees, proved:**
- Setup: a day with an OIL award and approved leave. The award's editor is open with two boxes changed.
- Action: press **Move** on the leave line.
- Result: no card. The day list closes and the editor's typing is gone.
- Proof: `D:/raptor-work/325/reads4/opus-scratch/proof-daylist-move.test.tsx` (fails: `card: false | day list still open: false | editor holds: null`).

**Why it is only reading-dependent:** Move is an act on another record, not a way out. But it closes the window, and D3364 121 A makes a press that closes a sheet ask. The fix follows the same pattern as F2.

**Fix:**
1. In `moveBtn`'s onClick, count the open editor as in F2.
2. If it asks, `askSheet(panel, chip, count).then(go => { if (go) { flushOf(id); onMove({ personId, date, id }) } })`; else go as today.
3. Do not apply this until he confirms the reading. File it with [MSQ-PICK-GUARD] if he prefers.

---

## Explicit negatives — I checked these and found nothing

- **Item 1 (pick rights):**
  - `mayRead` is now checked first in `pickFrom`, again in `afterAsk`, and before and inside `closeThenPick`. `pickWillAsk` includes it.
  - The pick can no longer stop a pick that would have gone through. The check already guarded every entry at `closeThenPick` before this round; it now only stops earlier, before the card, the Tracker's question and the closing.
  - The bell's door (`state/belltap.ts enterForLine`) needs no copy. After the card it re-runs from step 1, and `ownPageMayBe` returns 'no' before the Tracker is asked.
- **Item 2:**
  - `LeaveWarPage.tsx`: `admin && <ApprovalsPage …>` reads the Leave War store's role, the same one Chrome's switch-off effect reads.
  - The control test still puts an admin on Approvals.
  - Nothing else paints Approvals' page for a member. The slim bar is still drawn in mode 'bar' until Chrome's effect runs; that is harmless.
- **Item 3:**
  - `askWarSwitch(…, alsoPage)` asks once, about `['lwsheet', ...pageLostIds()]`. `pageLostIds()` is the same set the page door's `'page'` selects (`form.page`), so the page door, carrying `a.named`, asks nothing more.
  - Keep editing closes nothing and the line stays unread.
  - The Leave War windows are closed only where the card named them. With only a page form at risk, the panel at one box goes with the war switch, as before.
  - The other callers (Period picker, clash line, Approvals) pass `['lwsheet']`, so `a.named` always includes it there. No change for them.
- **Item 4 roll-call:**
  - I grepped every `selectWar(`. Chrome 3, sync 2, Approvals 1, WarSheet 1, undo-wire 1 match the test's roll.
  - `showPeriodOf` has one caller.
  - `focusDay` never changes the war.
  - No other writer of `currentId` runs on a press (`loadWars` has no caller; `lw.current` applies only through Undo or sync).
- **Item 4 — creating twice:**
  - A second press of Create or the offer while the card stands is a press off the card, which is eaten whole.
  - With nothing at risk it runs synchronously, as before.
  - I found no road to a second `createWar`.
- **Item 4 — the panel's identity:** `askOtherSheets` excludes its own window by the panel element. The Sheet's `key` is the `.bidsheet` panel and `count` returns the same `countRef.current` object, so `warSheetKeyOf` matches. `closeWarAll(…, keep)` leaves only that panel.
- **Items 5 and 6:**
  - `useNoTextUndoBehind` is a layout effect. AskCard turns it on with `true` and it is removed on unmount. In the Input window it follows `escAsk && !swap`; `escAsk` is reset when the record changes, at `close`, at `save`, and when G1's card stands.
  - I found no AskCard holding a text box of its own (BidPicker, SelectSheet, InputsCal, InputWindow cards hold buttons only), so no typing inside a card is blocked.
  - The only `alertdialog` question cards are AskCard and the Input window's own question.
  - `resetAnswerTwin` ends the eater. Test files without `guardTeardown` end it by their afterEach `pointerdown` (any press ends it).
- **Item 8:** the one-box path folds quietly. The card hangs from the Edit… pressed. Save never asks. The day list's ✕, Escape and tap outside still ask through the window's count.
- **One box, Cancel, Save, self-saving boxes, search boxes, "Done":**
  - No new ask at any of these.
  - The new-period window's own count is left out at Create, which is its Save.
- **OIL and the wrong squadron:**
  - Nothing in this round writes OIL. The day-list card, Keep editing and Discard only fold the editor. `editAward` is reached only by Save.
  - No new road enters another squadron.

---

## Readings to put to him — not findings

- **Item 8, "Edit…" pressed again, asks:** the editor has no Cancel of its own, so this "Edit…" is also its only quiet way to fold. If he counts it as the editor's Cancel, D3413 140 A ("never at Cancel") says it should not ask. The builder's analogy is D3492 160 A, a row's own name pressed again. As built, with two boxes changed there is no quiet way left to drop the edit. It is marked THE COORDINATOR'S READING in the code and the test; it is his call.
- **Discard at a war switch closes every Leave War window** (`closeWarAll` through the `lwsheet` row's close). That includes non-blocking windows the war switch itself keeps: the Matrix's war-change effects clear only the picked days, the day sheets and the event sheet, not, for example, the Person window. This was there before this round (G1-fix2 item 7); item 4's `askOtherSheets` repeats it. I found no typed work lost by it. I note it against "Discard closes only what the step closes".

## Not checked — for the walk

- The schedule's "Create the period" button lives in the week's own markup. If the app's store-change redraw replaces that markup while the card stands, `at` (`mkp`) leaves the page and AskCard puts the card at the top of its window, not under the button (`AskCard.tsx`: `at && at.isConnected ? at : null`). jsdom cannot show this. A walk should press the offer with two boxes in "Selected days" on a desktop and on his iPhone, and look at where the card stands.
- Whether an iPhone shake-to-undo is refused (item 6's own unseen note) is still the walk's to see.

## The tests (question 4)

- **Item 1:** the new test asserts its premises (149 no longer readable, the card still up, chart edits unsaved) before Discard. Before the fix, `pickFrom` reached `trackerAtDoor`, so `C.dlg` was set and the test would fail. Its control test keeps today's question.
- **Item 2:** the MutationObserver test and the `apprMode` record catch both halves (Chrome's check and LeaveWarPage's belt).
- **Items 3 and 4:** every test asserts its premises first (on Admin, the panel kept across the page change, two boxes). Before the fix the cards were two, or none (Create), so these would fail.
- **The item 4 roll-call** reads the source by regex. A moved call fails it, which is what it is for.
- **Item 5:** the leak pin needs the afterEach `resetAnswerTwin`. The pair runs in order in one file; a shuffled order would weaken it but not make it pass wrongly.
- **Item 6:** the plain AskCard test asserts the card stands first, and that the keys are free after unmount.
- **Item 8:** the three tests assert their premises (award set, approved leave beside it, the editor open).
- **Re-pointed tests:**
  - `g1-sheet-count-b.test.tsx` (Edit… again) is re-pointed on the coordinator's reading (analogy to D3492 160 A), not on a ruling of his. It is named as such in the test, but it rests on that reading (above).
  - `msq-guard-rollcall.test.ts`: two rows re-pointed with their reason named (the "make a period" door now carries the war switch's answer). The kind is unchanged.
  - `edit-rights-readers.test.ts`: the count for `ui/interactions.ts` went from 33 to 34, the one new `canEditSched()` after the wait, named.
  - I found no test loosened.
- **Missing:** no test covers F1's overlap or lost-rights road, F2, or F3. My proof files above are those tests, red today.

## Tidiness note (filed, not fixed — three questions of the changed lines)

1. **Is anything said twice?**
   - `askWarSwitch` and `askOtherSheets` each build a card and do their own close inside `.then`. They are two helpers for one job ("close the war's windows, then do the press"), and that is where F1 lives.
   - A single helper taking `(risk set, at, still, go)` would give one place to check that the press still goes through before anything closes.
2. **Does every changed line earn its comment?** Several new comments are 6–8 lines for one or two lines of code (`DayList.tsx` editPress, `interactions.ts` "Create the period", `WarSheet.tsx` createPress), and they repeat the same reading names. The comment over `editPress` also states the very behaviour that is F2 ("Another award's Edit… opens … as before") as if it were settled.
3. **Do names say what they do?** `askWarSwitch(differs, at, go, pass, alsoPage)` now takes two positional booleans. In the "Create the period" call (`askWarSwitch(true, mkp, …, {}, true)`) they read as bare `true`s. An options object (`{ differs, alsoPage, still }`) would read better at the calls.
