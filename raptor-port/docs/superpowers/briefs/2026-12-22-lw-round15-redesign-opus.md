# Round 15's redesign: the fresh Opus's design, word for word (chat 517, 22 Dec 26)

The joined plan wins over it: `../plans/2026-12-22-lw-round15-redesign-plan.md`.

## Design: Escape and what is in front; "was it really saved?"; whose history a line goes in

**Model:** Claude Opus 5.6 (`claude-opus-5-6`), thinking level extra. I did not write this code. I looked for nothing of the other designer's.

**How to read this.** RAN = I ran it on my trial copy. READ = I only read it.
- The trial is in `D:/r517-d2/copy`. Its whole diff is `D:/r517-d2/copy/trial.diff`: 22 app files, +308 / −309 lines, plus tests. Nothing is committed.
- No type-check, build, lint or browser was run.
- Comments marked "TRIAL" are mine. Rewrite them in the build.

---

## 0. What kind of mistake let the same faults come back

The last design gave good rules but no single owner for them.

- **Escape.** It added one more question (`escAbove`) that only one listener, the Sheet's, ever asked. The Legend, Move, the grade list and five small menus kept deciding alone. "In front" was worked out one way for the keys (`turn`, taken once) and another for the eye (`over`, taken at every draw). It also tried to PREDICT whether another listener would answer (`frontWinTakesEscape`). A wrong prediction gave either two closings (row 9) or none (rows 4, 12).
- **Saving.** It made refusals throw for leaves only. A bid's `false` still meant three things: nothing to change, not allowed, refused. A count stood in for "saved". The damaged week was guessed after the take-back, from the days picked.

In both kinds a fact was known in one place, dropped, and worked out again somewhere else.

---

## 1. KIND 1: Escape and what is in front (rows 4, 9, 12, 13, 14)

### 1.1 Cause
Several listeners each decide alone whether they are in front. Each knows only some of the others, and the winner depends on which was added first. There are four orders that do not know each other: the Escape list, the floating windows' order, the sheets' `OPEN` array, and listeners with no order at all. A press falls to two of them or to none.

### 1.2 New shape
**One list, one count, one decision, all in `ui/sheetfocus.ts`.**
- `nextTurn()` is the one count (`++lastJoined`, already used by question sheets). Everything Escape can close takes a number from it.
- `escs` is sorted by that number (`at`).
- **`escFront(e)` is the one place that decides:** the newest entry that is in sight. If something outside the list stands over it, it answers `hold` and nobody in the list acts.
- `escTop` (document, capture, attached once as the file loads) acts on that decision.
- An entry marked `late` (a floating window) is remembered by `escTop`. `escLate` (window, bubble) closes it only if nothing inside it took the press first. So a box inside a floating window keeps its own Escape without anybody predicting it.
- `inSight(box)`: on the page and not inside `[hidden]` or `.page:not(.on)`. **An entry out of sight is passed over, not dropped and not answering.** It answers again when he comes back.

### 1.3 The Legend: it joins the list
"of" warned that the list drops an entry once its box is gone, while the Leave War stays mounted behind other tabs. That warning does not apply: a kept page's box is still connected, only out of sight, and out of sight is now "passed over". "of"'s alternative (window capture with preventDefault) loses the order: with the Legend up and the squadron list opened over it, the Legend would close first. `o2/esc` D5 covers that case and passes on the trial (RAN).

### 1.4 Steps, in build order

**Step 1. `ui/sheetfocus.ts`** (+90 / −47). As the trial:
- `nextTurn`; `EscEntry` gains `at`, `late`, `shown`, `overOlderSheets`, `waits(e)`.
- `inSight`, `escFront`, `escTop`, `escLate`, `typedBoxBehind`.
- `escCloses(box, close, from, more)` inserts by `at`.
- `questionStands`, `winNewerThan(at)`, `keysInWinNewerThan(at)`, `subscribeEscOrder`.
- `escToTop` gives a new number.
- `escListTop` must leave out `late` entries. `ui/InputWindow.tsx` asks it, and is itself inside a floating window. With them counted, "Keep editing" closed the opened day (`ui/batch2` failed, then passed; RAN).
- `escAbove` goes.
- `typedBoxBehind` counts only boxes he TYPES in (text input, textarea, contenteditable). A picker, tick or button owns no Escape. That is row 4.

**Step 2. Floating windows** (`ui/floatwin.ts`, `ui/winorder.ts`, `ui/FloatWindow.tsx`; +13 / −60)
- `FloatWin` drops its own listener. It joins in its layout effect, after `forward(id)`, with `{ id, late: true, waits: () => frontWin() !== id }`. Timing (`bystander`) does not join.
- The `waits` is needed: without it `inputskeys` S01 and S01b fail; with it they pass (RAN).
- `gone(id)` uses the new `setFrontWin`, not `raiseWin`. A window left in front because another closed has not been brought forward, so it must not become newest.
- `TURN`, `winTurn`, `keysInPageBox`, `frontWinTakesEscape` and `keysInWinOver` go.

**Step 3. `leavewar/ui/lwescape.ts`** (new, 9 lines)
- `lwEscCloses(...)` is `escCloses` with two things built in: `shown` (is `#page-leavewar` the page showing, or absent) and `waits: questionStands`.
- `shown` is needed besides `inSight`, because the Legend can be drawn outside the page element. `chrome.test` "ignores Escape while the Leave War section is hidden" failed without it (RAN).

**Step 4. `leavewar/ui/Sheet.tsx`** (+13 / −47)
- `const [turn] = useState(nextTurn)`, then one `useLayoutEffect` with `lwEscCloses(..., { at: turn, overOlderSheets: true, waits: question, or the target is in .sheet-part })`.
- The Tab trap uses `topSheet(turn)` and `keysInWinNewerThan(turn)`.
- **The eye reads the same order:** `winOver = useSyncExternalStore(subscribeEscOrder, () => winNewerThan(turn))`, and `over = (raised || ...) && !winOver`. That is row 14.
- `under` goes. This also answers Fable's doubt that `under` remembers an element once: numbers are compared now, not elements.
- `OPEN` stays, for the Tab trap and the guard list only.

**Step 5. The others join by `lwEscCloses`, each with its own element**
- `Chrome.tsx`: the Legend and the red-days list.
- `select.ts` `wireMove`: box = `wrap`.
- `BalancesPage.tsx` `GradePick`: its own Escape branch goes.
- `ApprovalsPage.tsx`: the date picker.
- `Matrix.tsx`: `.evpeek` and `.qualpop`.
- `FlyRows.tsx`: `.flywork`.
- `BidBits.tsx`: the ⋯ menu.
- `SettingsSheet.tsx`: `.set-palette:not(.closing)`.
- Fix their comments: they still say "caught on the window, before Sheet.tsx".

**Step 6. `BalancesPage.tsx` `FigBox.key`** takes Escape only when something is typed or an error shows. That is row 12.

**Step 7. The check no new listener can slip past:** `leavewar/ui/escape-rollcall.test.ts`, as the trial.
- Test 1: every `'Escape'` literal in `src/leavewar`, `FloatWindow`, `floatwin` and `winorder` is counted against a table giving each file its number and its reason.
- Test 2: nothing in `src/leavewar` calls bare `escCloses(`.
- **Add a third, not in the trial:** the same table for `addEventListener('keydown'` in `src/leavewar`, so a key name kept in a constant cannot pass. Today (READ): FlyEdit 1, GradesSheet 1, gridguard 1, Matrix 2, OpenDatesSheet 1, PersonWindow 1, SelectSheet 1, Sheet 1, apprmotion 1.

Left beside the list, each named in the table: `BalancesPage` 2 (FigBox, phone search), `CreditForm` 1, `EventsSheet` 1, `FlyEdit` 1 (the other chat's file), `GradesSheet` 1, `OpenDatesSheet` 1, `PersonWindow` 1. Each only puts back something typed, or has the keys in it.

### 1.5 What it must not break
All RAN green on the trial:
- Final code: `ui/msq-escape-over-lw` 23, `floatwindow` 31, `inputskeys` 31, `inputsday` 43, `batch2` 73, `windowkeys` 11, `sanscal` 43, `boardkeys` 22, `msq-users-filter` 19, `msq-sqnlist-escape-over-input` 4, `escwindows` 24, `leavewar/ui/personwindow` 52, `scrim` 28, `reqpanel` 38 (3 skipped), `flyrows` 24, `eventshort` 20, `flytype` 35.
- Before my last one or two small edits, so run again: `bell-escape` 50, `msq-guard-discard-float` 37, `-lw` 63, `-lw-grid` 30, `boardescape` 20, `TimingReadout-layers` 6, `sansday` 26, `winbeside` 6; `leavewar/ui/` `balances` 83, `matrix` 37, `settingssheet` 39, `eventslist` 33, `sheet-order` 3, `sheet-timing` 2, `docviewer-sheet` 9, `chrome` 16, `round3` 83, `nonmodal` 19, `doubletap-windows` 33, `bidbubble` 40, `postout-date-delete` 17; `leavewar/m4page` 83.

**Tests whose text changes (D4303: say so in the closing report)**
- `ui/escabove.test.tsx` imports names that go. Rewrite it on the new functions with the same cases and the same answers. "A window the order names but nothing draws" becomes "no entry in the list". **Not written, not run.**
- `flyrows.test` line 261 and `eventshort.test` line 183 pressed Escape on `window` itself. A real key always lands on an element, so the press moves to `document.body`. The expectations are unchanged.

### 1.6 Failing tests to write first
| Row | Readers' tests | On the trial (RAN) |
|---|---|---|
| 4 | `a1/front` "Escape with the keys in the page behind", `a2/test2` "View focus" | pass |
| 9 | `a2/test2` legend and undermanned; `o2/esc` B1, B2, B3, D1, D5; `o2/esc2`; `of/esc`; `of/screen` Legend | pass |
| 12 | `o2/esc` A | passes |
| 13 | `o2/tabs` E, `o2/esc` D3 | pass |
| 14 | `a2/test5`, `o2/esc` C, `o2/esc2` C | pass |

`o2/esc` D2 and the red-days cases in `of/esc` and `of/esc2` fail on their own premise only (no red day is drawn). `a2/test2` "undermanned" covers that case and passes. Not run: `a1/past`, `a2/test3`, `of/past-of`, `of/second`, `o2/past`.

### 1.7 What the next builder could still get wrong
- Adding a listener: the roll-call fails.
- Calling `escCloses` without the Leave War's two conditions: test 2 fails.
- Taking the number in an effect instead of at first draw: a window opened in the same go counts as older. `a2/test5` holds it.
- **Rows 7 and 8 (the builder's):** a new drag must draw a new `SelectSheet` (a new `key`), not only clear its state. A cleared state would keep the old number, so a floating window opened in between would wrongly stand over it.

### 1.8 Left as it is, to be known
- **A box he types in on the page behind, with a floating window in front: Escape closes nothing.** That is the existing rule, pinned by `floatwindow.test` and `inputskeys` F7. On the grid there is no such box (READ). On the Balances page itself there is: an untouched figure box holding the keys, with the Calendar in front, does nothing, as today.
- An older Calendar under the Events list, with a newer OIL list over it: until the OIL list closes, the Events list is drawn under the Calendar. The Escape order is right. Exact layers are not worth the cost.
- `GradesSheet`, `OpenDatesSheet`, `PersonWindow` and `FlyEdit` listen on the window. With something half-typed in one and the squadron list opened over it by the keyboard, the first Escape may put the typed value back instead of closing the list. One thing still closes. I did not run this case.
- **Outside the Leave War:** a floating window newer than a menu, Traffic, day details or a Users row now answers first. D2112 asks for that, but it is a change to declare.

### 1.9 Other shape weighed
Every listener asks `escAbove` first. Smaller today, but it is the last design again: each must remember to ask, and each predicts what another will do. I also weighed a new stack for the whole app: too large for this round, and this list can become it.

---

## 2. KIND 2: "Was it really saved?" (rows 15, 2, 6, the 20-file line, Fable's Q1, `placeApproved` over held bids)

### 2.1 Cause
A writer's "no" is a `false` or a count that the next layer drops, and the layer above then guesses. The reason and the days are known at the moment of refusal and thrown away.

### 2.2 New shape
- **A refusal is an exception that carries its reason. "Saved" is a fact read back from the entries.**
- **The one place that decides is `keep()` in `leavewar/ui/wordskeeper.ts`.** It asks first whether any dragged day must stop the press, writes, then reads every home back.
- **One body says which days a bid's words are saved on:** `bidRun` in `leavewar/state/store.ts`. The writer, the permission question and the "till" date all use it.

### 2.3 One bid run crossing the day a man changes squadron (D4279)
`bidRun` ENDS at the move. All RAN in my `zz-design/crossing.test.ts` (6 of 6): Ranger, a bid 15 to 17 Jul, 149's from the 16th.

| Press | Result |
|---|---|
| Drag the 15th alone | Saves on the 15th. The 16th and 17th keep their old words. |
| Drag all three, close | Nothing changes. The window stays and the note says he is 149's from Thu 16 Jul. |
| Refuse or Approve with a remark | Nothing changes. The same reason. |
| Approve without words | The 15th is decided, as today. |
| Delete with a remark | Every bid goes, as today. |
| One-day window on the 15th | Saves; its "till" date is the 15th. |
| One-day window on the 16th | Refused; no day changes. |

### 2.4 Steps, in build order

**Step 1. `leavewar/state/store.ts`** (+30 / −14)
- `bidRun(personId, date, rec)`, used by `setRequestWords`, `wordsMayGoOn` and `reqdraft.ts` `runEnd`.
- `setRequestWords` throws `CmdRefused` when any `putList` in the run says no. Called alone, the command is rolled back and it still answers `false`. Inside another command, that whole command goes back.
- `wordsMissingOn(rec, patch)` answers `'files'`, `'words'` or `null`.
- `setCell`: the old bid's files go FIRST before the cut at 20, so an old file is never pushed out.
- `placeApproved(cells, code, words, tick = words?.till)`: the tick is its own argument. The loop over held bids skips days that are not this war's; the approval below already says whose they are.

**Step 2. `leavewar/sync.ts` `doorApprove`** (+3 / −2)
- `const tick = chose?.till ?? first.rec.till`, used for both `row.till` and `chosen`. That is row 2's second half.
- **Another chat is changing this file** (other parts of it). Tell them.

**Step 3. `state/store.ts`** (+11 / −13)
- `protectedTouched` returns the protected days touched, not true or false.
- `runInputWrite` hands them to the grey note: `toast(lockedWeekNote(), 'blocked', undefined, { days })`. That is row 6: the refusal names its own days.

**Step 4. `leavewar/ui/blockedwords.ts`** (+8 / −4)
- `hearing(run: heard => ...)`, `blockedDays(heard)`, and an amber note may carry `{ next }`, its own next step.

**Step 5. `leavewar/ui/wordskeeper.ts`** (+56 / −23)
- `wordsHomes` returns each bid by its id, the leaves, and `stop`: the first dragged day that holds a bid and is another squadron's now.
- `keep()`: refuse at a `stop`; write; read each bid back. `'files'` refuses with the 20-file reason; anything else missing throws.
- When a leave refuses, its own amber sentence becomes the reason (Fable's Q1).
- `wordsHaveHome(cells, 'again')` means "could another try save them?". Without `'again'`, a stop counts as "the close will say why", so the Discard question is not asked twice.
- **Better than my trial:** pass `said` into `keep(cells, words, said)` instead of the module variable `HEARD`. `dragwords-guard` only pins that `keep` is not exported, so it allows this (READ, not run).

**Step 6. `leavewar/ui/SelectSheet.tsx`** (+7 / −6)
- `writeFill` passes `carried().till`. That is row 2.
- `canRetry` asks `'again'`.
- `refusalText` takes the week from the refusal's own days, and falls back to the days picked plus the days of the leaves (`wordsDays`).
- **Keep the fallback.** The four doors in `ui/inputedit.tsx` (lines 1114, 1134, 1275, 1422) raise the same grey note without the days. Without the fallback 14 `dragwords-keeper` tests and one `dragblocked` test fail; with it all pass (RAN).
- **`inputedit.tsx` is the other chat's.** Not needed for this build. When they are free, they can hand over the days at those four places too.

### 2.5 The new sentences: what each must tell him
1. **A day that is another squadron's now:** whose he is, from which day, that the remark cannot go on those days, that nothing was saved, and what to drag instead. The trial borrows the approval's sentence and prints: "Blocked: Ranger is 149's from Thu 16 Jul, so this can't go back into 142's Leave War. Nothing was saved. Drag only the days before it."
   - **Two faults in the trial's words, to fix in the build.** "Go back into" is about a leave, not a remark. "The days before it" is wrong when every dragged day is away, or when his days here come AFTER the away days. Say "Drag only the days he is 142's", and leave it out when there are none. Write a test for each of the three shapes.
   - At a close, the note ends "Tap ✕ again to close without saving it."
2. **A bid holds 20 files at most; add fewer.** By D3255 its words go to him first with [DOC-ONE-BUTTON]. If he has not seen them, build the refusal and let the note use its general reason.

### 2.6 Every other caller of a writer I change (READ unless marked)
- `BidPicker` 555 and 600: `false` keeps the words in the box, as now.
- `ClosedNoteSheet` 61 and 91, `DayList` 102 and 108: they ignore the answer, as now. A crossing run is now saved on the home part only, never half refused. A bid seen on an away day changes nothing, still in silence. That is older; for the backlog.
- `setRemarksOn`: its only app caller found is `keep()`. Its count still means "changed".
- `placeApproved` over held bids: the approval goes through, and the away days are left pending (RAN).
- `setBidStates` without words: unchanged (RAN). Refuse without words over an away bid still says "no bid", which is wrong and older; for the backlog.
- Approvals, the grid's frame and the person window group a run by `reqRunKey`, still across the move. They split by themselves once the words differ.

### 2.7 What it must not break
All RAN green on the trial:
- `leavewar/ui/dragwords-keeper` 56, `dragblocked` 86, `dragwords` 50, `dragwords-guard` 4, `blockedwords` 13.
- `leavewar/state/placeapproved` 19, `warpress` 7.
- `leavewar/reqwords` 26, `m4decide` 95, `postout-outcomes` 54, `multi-sqn-fixread13` 31, `14` 13, `15` 7, `16` 12.
- `state/msq-store-input-days` 4, `quarantine-funnel` 9.

**One existing test changes (D4303).** `multi-sqn-fixread16`, "Ranger 149's from 28 Jul": its set-up typed a remark over a day that is 149's and relied on that day being dropped in silence. D4279 now refuses it, so the set-up types over his two leaves only. The expectations are unchanged. Name D4279 in the report.

**One reader's scratch test turns over.** `of/moved` A1 expects "no home, nowhere"; the design gives "refused, and he is told". D4276 and D4279 ask for that, and D3613 forbids a lone remark closing in silence.

### 2.8 Failing tests to write first
| Row | Readers' tests | On the trial (RAN) |
|---|---|---|
| 15 | `f/away-bid-words`, `o1/c`, `of/moved` A2 and A3, `of/screen` | pass |
| 2 | `a1/records` 1, `a2/test1` 1, `o2/words` T1, `of/till` 1 | pass |
| 6 | `a1/edge` 1, `of/week` | pass |
| 20 files | `a1/records` 3, `a2/test1` 2, `o2/words` T2, `of/moved` A4, `of/till` 2 | pass |

Add my `zz-design/crossing.test.ts` to the kept tests. Still to write: Fable's Q1 through the screen (an amber reason from a leave must reach the note), and the three wording shapes in 2.5.

### 2.9 What the next builder could still get wrong
- Adding a new kind of word and not reading it back: `wordsMissingOn` is the one list. Put a line in `dragwords-guard` that every key of `TypedWords` appears in it.
- Reading a count as "saved": `keep()` answers from the entries, and its test over an away bid fails otherwise.
- Putting `notThisWarsDay` into `wordsMayGoOn` alone, which is Fable's first half: the day then counts as "no home", a lone remark closes in silence, and a mixed Refuse still goes through. "of" is right about that.

### 2.10 Other shape weighed
`setRemarksOn` answers `{ changed, refused }` and every layer passes it up. It works, but every layer must keep passing it, and this kind of fault is a layer that did not. An exception cannot be dropped by accident.

---

## 3. SMALL KIND 3: whose history, and a leave that was joined (rows 1, 5)

**The readers' fixes are right in direction. Two corrections.** All in `state/changelines.ts` (+27 / −13). No change to `engine/inputs.ts`.

**Row 1.** The squadron is decided by who THE LINE is about, not by who else is in the input.
- `unitFor(sub)` in `inputLines`: where the line is about the placeholder (ALL AVAIL), use the input's own stamp `u`, else `inputUnitOf`. Otherwise it is the person's, as now.
- Tests, all RAN and passing: `a1/unit` 2, `o2/allavail` 6, `of/history` 3; guards `state/changelines` 23, `state/msq-allavail-oil-history` 4.
- A cheap belt in `engine/editlog.ts` `push`, not in the trial: a line about a placeholder with no squadron given goes to the squadron in view, never to 142 by default.

**Row 5.** A leave that WENT is paired with the one that now holds its days, and its remark, till and document lines are written from that pair.
- `warInputLines` returns `joined`.
- **Pair by half-days, not by days.** Paired by days, a morning moved beside the same leave's afternoon got a false second line (`changelines-lw` failed, then 43 of 43; RAN).
- **Pass the joined leave's old words as `told`,** so a change its own line has already said is not said twice.
- Tests, RAN and passing: `a1/records` 2, `a2/test1` 3. `o1/a` S3 not run.
- This does not give row 16's wording: it pairs only leaves that went.

---

## 4. Small kind 4 (Logout): dropped
Nothing designed. `ui/logout.ts` and `state/guard.ts` are as they were. The import on line 17 stays and needs only its reason in a comment. The readers' "Stay" tests for row 11 will go on failing; that is accepted.

## 5. The builder's own rows
- **3:** my design does not change how. Once Delete takes both halves, `keep()` finds no leave left to write on. The failures left in `a1/edge` (2) and `a1/more` (1) are row 3.
- **7, 8:** use a new `key` for each drag (see 1.7).
- **10:** unchanged by mine.

---

## 6. Over all

**Build order.** Each part can go in separately.
1. Kind 3: small, alone.
2. Kind 2, steps 1 to 6 in order. Steps 3, 4 and 6 belong together.
3. Kind 1, steps 1 to 4 as ONE change: the list, the floating windows and the Sheet cannot be half moved. Then step 5 one file at a time, then 6 and 7.
4. Rows 3, 7, 8, 10.

**Risk**
| Part | Risk | Why |
|---|---|---|
| Kind 1, steps 1 to 4 | High | Every floating window in the app now closes through one list, on every page |
| Kind 1, steps 5 to 7 | Low to medium | One menu at a time, with a roll-call |
| Kind 2 | High | Saved data and what a refused press leaves behind |
| `doorApprove`, 2 lines | Medium | Every approval passes it |
| Kind 3 | Medium | A record of who changed what; no saved leave changes |

**The walk must press real keys**, on a desktop, on each page with a floating window: Inputs, SANS, Edit Schedule, Balances, Approvals, Admin → Users. Then rows 4, 9, 12, 13 and 14 by hand. The tests press keys by script, and the order in which a browser hands out a key is what this design rests on.

**Questions only he can answer.** None holds up the build.
1. When 149's input is handed to a man of 142, only 142's history says so, so 149 never sees it leave. Should both histories say it? **I recommend yes:** an Undo of a step filed in two squadrons already does this.
2. The two sentences in 2.5, for their wording. The 20-file one goes to him first by D3255.

**Not checked**
- Type-check, build, code check (lint, React Doctor), any browser, any phone.
- Readers' tests not run on the trial: `a1/past`, `a1/swap`, `a2/test3`, `a2/test4`, `o1/a`, `o1/b`, `o1/d`, `o1/e`, `o2/past`, `f/logout-stay-nowhere`, `of/hist`, `of/gone`, `of/second`, `of/past-of`. So a man posted out overseas or deleted, and Undo, Redo and reload of these presses, rest on reading.
- Guards not run: `ui/msq-guard-rollcall`, `msq-guard-logout`, the other `msq-guard-*` files, `escabove` (will not compile until rewritten), `leavewar/ui/` `sheet-keyboard`, `sheet-page`, `sheet-holdscroll`, `raisedpop-css`, `dragpress`, `doubletap`, `phonehead`, `refusednote`, `datebox-sheet`, `window`, `msq-s4-reads`; `leavewar/m4list`, `m4bell`; `state/quarantine-filing-pile1`, `weekstash-atomic`; `engine/quarantine`, `editlog`; the SANS settings, group editor and drawer tests. The full suite must run before anything is believed.
- `a1/records`, `a2/test1`, `f/away-bid-words`, `o1/c`, `o2/words`, `of/till` and `of/history` passed on the trial, but some of them before my last small edits.
- Speed: the list tells its watchers at each open, close or press of a window. Only an open Leave War sheet watches it. Not measured.

**What I changed in `D:/r517-d2/copy`**
- 21 app files edited, and `leavewar/ui/lwescape.ts` added.
- Tests added: `leavewar/ui/escape-rollcall.test.ts`, `zz-design/crossing.test.ts`.
- Tests edited: `multi-sqn-fixread16`, `flyrows`, `eventshort`.
- Scratch files at the root of the copy: `trial*.py`, `io_help.py`, `sum.sh`, `say.mjs`, `r*.txt`, `trial.diff`.
- Two other chats' runs held the PC's lock for part of the time. I did not work round it.