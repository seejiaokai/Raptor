# G1's third fix round — the third blind reads' findings and the second walk's find: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix3-builder-prompt.md`), items 1–7 over the third reads
(`2026-12-09-msq-guard-g1c-read-{opus,fable,security,astra-partial}.md`), and item 8, which the coordinator added during the
round from the second walk (R1, the frozen build of `557d43164`). Built by a fresh Opus 5.5 on `claude/msq-s1-guard-6ae5e1`,
in `D:/raptor-work/chats/guard-323`, from `8cb835ef4`. Nothing pushed.

## Status

**All eight: READY FOR INDEPENDENT REVIEW.** Every item reproduced red first; no claim was a false positive. Item 6 was a lead
(Opus L1) and proved real in a real browser with real keys. Item 7 is comments only. Item 5's tests hold behaviour that
already stood, so their red is shown by switching each feature off (below).

## What it does now, in plain words

1. **A squadron pick his rights no longer allow** (his Plan of 149 taken while "Discard what you typed?" stood) now stops
   before the Tracker is asked: no "Save them before switching to 149?", and his unsaved chart edits stay. Before, the
   Tracker asked about a squadron he could no longer read, and its "Discard them" dropped his chart edits for a pick that
   never happened.
2. **A clash line answered Discard after he lost admin** puts nothing on screen: the press is judged again after the card's
   wait. Before, a member was put on Approvals for a moment (switched off again one draw later). The Approvals page is now
   also drawn for an admin only.
3. **A bell line about the other leave period, tapped from another page** with "Selected days" (kept across the page
   change) and a form of that page both at two boxes, asks **once**: one card naming both ("Selected days · Add a person").
   Keep editing keeps both, the line unread; Discard closes both and shows the other period. Before, two cards came, and
   the first Discard had already closed "Selected days" when the second was answered Keep editing.
4. **A new leave period created over "Selected days" with two boxes** asks first, at Create: Keep editing — nothing created,
   everything as typed; Discard — the panel closed, then the period made and shown. Before, the panel went with nothing
   asked. The same on the schedule's "Create the period" (one card with the page's forms) and on Approvals' "+N pending
   in …" (checked first: "Selected days" does stay up under the Approvals page, so that button needed it too). One box:
   as before, nothing asked.
5. **Fix round 2's double-tap rule and undo-key block** are now held by unit tests, and the double-tap rule's half second is
   ended between tests, so one test can no longer swallow the next test's first press.
6. **The Input window's own question** ("This input has unsaved changes. Close it and lose them?") now holds Ctrl+Z, Ctrl+Y
   and Ctrl+Shift+Z while it stands, as "Discard what you typed?" does — and so does every other question card. Before,
   Ctrl+Z behind it put the Remarks back to what they were, the question still up.
7. **Comments** brought up to date (no behaviour change).
8. **The Leave War day list's "Edit…" pressed again** on the OIL award already open, with two boxes typed, asks first, the
   card under that "Edit…": Keep editing keeps the editor as typed; Discard folds it, nothing saved; one box folds quietly
   as before. Before, it folded and dropped the typing with nothing asked.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `b67ad7f5b` | `state/pick.ts` `mayRead` — asked first in `pickFrom` (after the squadron-in-view check), in `afterAsk`'s first line, in `closeThenPick` before and after any wait; `pickWillAsk` asks it too (the ☰ menu is not closed for a question never asked) | `state/msq-guard-pick-rights.test.tsx` +2 (the security proof taken in, and its control) |
| 2 | `ef61cc42b` | `leavewar/ui/Chrome.tsx` `goClashWar` returns first unless the war's state reads him admin; the belt: `leavewar/LeaveWarPage.tsx` draws `ApprovalsPage` for an admin only | `ui/msq-guard-discard-warswitch.test.tsx` +2 (the security proof, and its control) |
| 3 | `25a4f921e` | `ui/guard.ts` `pageLostIds()`; `leavewar/ui/sheetask.ts` `askWarSwitch(…, alsoPage)` names the page's lost forms on the same card and carries `a.named` so the page door asks nothing more; it closes the Leave War windows only where the card named them; `leavewar/sync.ts openWarAt` passes `!there` | `msq-guard-discard-warswitch.test.tsx` +6 (both proofs taken in; two pins) |
| 8 | `996f4be21` | `leavewar/ui/DayList.tsx` `editPress` — "Edit…" on the award already open asks at two boxes (`askSheet`, the card under that "Edit…") | `ui/msq-guard-discard-lw.test.tsx` +3 through the real grid; `leavewar/ui/g1-sheet-count-b.test.tsx`'s survey-row-9 line re-pointed, its reason beside it |
| 4 | `ebd7a0e16` | `leavewar/ui/WarSheet.tsx` `createPress` → `sheetask.ts askOtherSheets` (the other Leave War windows at two boxes, the war sheet's own count left out); `state/guard.ts closeWarAll(commit, keep)`; `ui/interactions.ts` "Create the period" through `askWarSwitch(true, …, alsoPage)` before anything is made; `leavewar/ui/ApprovalsPage.tsx` "+N pending in …" through `askWarSwitch` | `msq-guard-discard-warswitch.test.tsx` +13: the new-period window (5), the schedule's offer (3), Approvals (2), the roll-call of every `selectWar(` (3) |
| 4 | `af5916f43` | follow-up: the page door's census and its G1-3 roll name "Create the period" by its new words; row 12 'must not' → 'carries' (found by item 5's neighbour run) | `ui/msq-guard-rollcall.test.ts` |
| 4 | `2317d8975` | follow-up: the edit-rights inventory counts the second `canEditSched()` (the right judged again after the wait) — 34, its reason beside it (found by the round's last neighbour run) | `state/edit-rights-readers.test.ts` |
| 5 | `1661f4385` | `ui/AskCard.tsx` `resetAnswerTwin()`; called by `test-support/msq-guard-testkit.ts guardTeardown` and `msq-guard-discard-oil.test.tsx`'s `afterEach` | new `ui/msq-guard-answer-twin.test.tsx` (item 13: 8; item 14: 4; the leak: a pair) |
| 6 | `852465663` | the item-14 block moved from `ui/DiscardCard.tsx` into `ui/AskCard.tsx` as `useNoTextUndoBehind`: every `AskCard` holds the keys while drawn; `ui/InputWindow.tsx` calls it while its own card stands | `e2e/msq-guard-discard.spec.ts` +4 (real keys); `msq-guard-answer-twin.test.tsx` +1 (a plain question card) |
| 7 | `525058f87` | comments only: `leavewar/ui/CreditForm.tsx` head; the iPhone shake line (now in `ui/AskCard.tsx`); `state/guard.ts`'s `parts` | — |
| — | this report's commit | this report; `docs/file-map.md` | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix3/` (`i<N>-red*.txt`, `i<N>-green*.txt`).
- **1** (`i1-red.txt`): "the Tracker asks nothing about a squadron he can no longer read: expected 'You have unsaved chart edits on “2026…' to be null".
- **2** (`i2-red.txt`): "Approvals never put up for a member: expected [ 'off', 'off', 'page', 'off' ] to not include 'page'".
- **3** (`i3-red.txt`): 3 failed — "both forms on the one card: expected 'Selected days' to be …" (from Admin and from Inputs) and "one press, one question: expected <div role="alertdialog"…> to be null" (the second card after Discard). The Keep-editing-on-the-first-card case and the two pins passed on the old code, as they should.
- **8** (`i8-red.txt`): 2 failed — "it asks: expected null not to be null"; the one-box pin passed. Reproduced only once the day held an award beside approved leave (the walk's day); an award beside an earned credit opened the one-day window in this world.
- **4** (`i4-red.txt`): 6 failed — "it asks: expected null not to be null" at the new-period window's Create, "Keep editing is drawn …", "Discard is drawn …", and the schedule's offer "expected null to be 'Selected days'"; the pins passed. Approvals' (`i4-red-approvals.txt`, run on the old `ApprovalsPage.tsx`): "expected null to be 'Selected days'".
- **5**: the leak pair (`i5-red.txt`, before the reset): "not eaten by the test before: expected +0 to be 1". Items 13 and 14's cases hold behaviour that already stood, so each was seen failing with its feature switched off (`i5-mutate.mjs` → `i5-red-mutations.txt`): item 13 off — 2 failed ("the twin eaten: expected 1 to be +0"); item 14 off — 3 failed ("Ctrl+Z: expected false to be true").
- **6** (`i6-red.txt`, Chromium at 1536 × 864, port 4392, under the lock): 3 failed — Ctrl+Z: "Expected: "Overseas leave" Received: "Local leave""; Ctrl+Y and Ctrl+Shift+Z: "Expected: "Local leave" Received: "Overseas leave"" (the keys undid, then redid, the Remarks behind the question). The pin passed. The unit case (`i6-unit-red.txt`, on `AskCard.tsx` without the hook): "expected [ false, false, false ] to deeply equal [ true, true, true ]". Pictures: `D:/raptor-work/325/walks/g1-fix3/item6-*.png`.

## Item 4: what was checked first

- **Approvals' "+N pending in …"** (`ApprovalsPage.tsx`, the brief's "check first"): with "Selected days" at two boxes, pressing the
  Approvals tab asks nothing and **the panel stays up** under the Approvals page. So the button would have dropped it
  silently; it asks now, as the Period picker does.
- **The roll-call** (`msq-guard-discard-warswitch.test.tsx`): every `selectWar(` outside the tests, eight calls in five files —
  Chrome.tsx (3: the Period picker, the clash's two), sync.ts (2: `openWarAt`, `showPeriodOf`), ApprovalsPage.tsx (1),
  WarSheet.tsx (1) **has it**, each ask checked to stand in its file; `state/undo-wire.ts` (1) **must not** — an Undo or Redo
  of a war's step has already asked through the Undo's own ask (G1-4, the panel's `goesAt: 'restore'`). `showPeriodOf`'s one
  caller is checked to sit inside its ask.

## The coordinator's readings (put to him)

1. **Item 8** — "Edit…" pressed again on the award already open asks at two boxes, the card under it, **by analogy with an
   Admin row's own name pressed again (D3452 160 A)**. Marked so in `DayList.tsx`'s comment and its tests (no READING tag, as
   briefed).

## The builder's readings (none is his rule; none tagged in the code, as briefed)

1. **Item 1** — a pick his rights no longer allow stays silent at every step, as the last step's check already was (a note
   saying why is his call — Opus F6 of round 2). The ☰ menu, after Discard, stays open for such a pick (no Tracker question
   follows), as after any Discard.
2. **Item 2** — after Discard, a clash line whose press no longer has an admin behind it does nothing at all: "Selected days"
   has already been closed by his Discard, the war is not switched.
3. **Item 3** — the one card names the forms in the order every card names them (ui/guard.ts `GUARD_ORDER`): "Selected
   days · Add a person". Fable's proof guessed the other order; the app's one order rule was kept.
4. **Item 3** — where only the page's form asks (the panel at one box), the card names the page's form alone, and on
   Discard the panel goes with the war switch as one box always did.
5. **Item 4** — Keep editing at Create creates nothing (Opus's way, as briefed — Fable's way would have made the period and
   stayed on the war in view). On the schedule's "Create the period", Keep editing creates nothing either. His right to
   create is judged again after the wait (the store's `createWar` refuses a non-admin; the schedule's offer checks
   `canEditSched()` again).
6. **Item 4** — Approvals' "+N pending in …" asks only where the period it names differs from the one on screen.
7. **Item 6** — every question drawn with the app's question card (the Delete questions, "Take yourself out?", the input
   swap's "Unsaved changes" among them) now holds the three keys while it stands, not only the Input window's own: the
   brief's "every question card". The Tracker's own question (its own dialog) is not one of these and is unchanged.
8. **Item 8** — "Edit…" of another award, pressed while one award's editor is open with two boxes, still switches editors
   with nothing asked, as before (not in the brief; filed below).

## Found, not fixed (not in the brief)

- **Astra's second claim** (its partial notes, not reproduced by the coordinator, not in this brief): a holiday sheet read in
  survives a change of year now, but switching the Calendar from Holidays to Month on the layout with tabs drops it, and
  Holidays then starts empty, nothing asked. Not looked at.
- **The day list's "Edit…" of another award** while one award's editor holds two boxes switches the editor and drops the
  typing, nothing asked (read in `DayList.tsx`, not run). Rare: a day must hold two awards.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop, two admins*: Hunter (A) on 142 with Plan of 149 — Tracker, change a chart (unsaved); Admin → Users, "Add a
   person", callsign and initials; top bar → 149 → the card. Saber (B) takes A's Plan of 149. A presses Discard. Expected: no
   Tracker question, still 142, the Tracker's chart edits still unsaved there. (Control: with the Plan kept, Discard → the
   Tracker asks "…switching to 149?".)
2. *Desktop, two admins*: Leave War JAN – DEC 26, drag two days of a man, AM and remarks typed; press a clash line of the other
   period whose way out is a bid → the card. B makes A a member. A presses Discard. Expected: never Approvals, no flash of it.
3. *Desktop and phone*: Leave War, "Selected days" at two boxes (AM and remarks); go to Admin, "Add a person" callsign and
   initials; tap a bell line about leave in JAN – DEC 27. Expected: ONE card reading "Selected days · Add a person"; Keep
   editing — still Admin, both as typed, the line unread; tap it again, Discard — the Leave War on JAN – DEC 27, both gone,
   the line read. Then the same from Inputs with "Default window" changed in two boxes.
4. *Desktop*: "Selected days" at two boxes; Period list → "+ New period", pick dates, Create. Expected: the card at Create;
   Keep editing — nothing made (the Period list unchanged), panel and window as typed; Create, Discard — the panel gone, the
   new period on screen. One box: made at once. Then Edit Schedule with the panel kept, a day offering "Create the 2028
   period": the card at that button, the same answers. Then Approvals with the panel up and "+N pending in JAN – DEC 27":
   the card at it. *Phone*: the "+ New period" road.
5. Nothing to walk (tests only).
6. *Desktop*: Edit Schedule, an LL label → the Input window; click Remarks, select all, type "Overseas leave"; its ✕ → "Close
   it and lose them?"; Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z. Expected: the Remarks unchanged, the question up. Keep editing, Ctrl+Z in
   Remarks: the browser's undo works. *His iPhone*: with a card standing over typed boxes, shake to undo — say what happens
   (unseen so far; item 7's comment says so).
7. Nothing to walk (comments).
8. *Desktop and phone*: Leave War, a day holding an OIL award and approved leave → the day list; "Edit…" on the award; change
   Reason and Given by; "Edit…" again. Expected: the card under that "Edit…"; Keep editing — the editor as typed; "Edit…"
   again, Discard — the editor folds, the award unchanged. One box changed: "Edit…" again folds it, nothing asked.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix3/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (logs `i<N>-green*.txt`) |
| The guard's unit files whole and the Leave War's and the state's by path filter (`src/ui/msq-guard-`, `src/leavewar/`, `src/state/`), with the question-card, Input window and "Create the period" files (`final-neigh.txt`) | 653 files: 10241 passed, 5 expected fail, 20 skipped, 9 to-do, **2 failed** — (a) the edit-rights inventory (item 4's second check: fixed in `2317d8975`); (b) `msq-guard-drops.test.tsx` D10 "the page door … from the member view held over 149" **timed out at 20 s** (22.1 s) under the load of the run beside it |
| The two failing files alone, after the fix (`final-rerun.txt`) | PASS — 2 files, 93 passed, 2 to-do (D10 passes alone: a timeout under load, not a fault) |
| Under the checks lock: `npm run build` (`tsc -b && vite build`) | PASS (`final-build.txt`) |
| Under the lock, port 4392 (free; 4391 was busy): `e2e/msq-guard-discard.spec.ts` and `…-rows.spec.ts` whole (`final-e2e.txt`) | PASS — 69 passed (fix round 2's 65 with G1-4 (e) re-pointed since, and item 6's 4) |
| `npm run readings` (`readings.txt`) | exit 0 — "Readings open: 26 (9 not asked)"; its warnings are rows D2298–D2303, older than this round; this round adds no reading words the check reads |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for"; its sizes only report (HANDOFF.md and OUTSTANDING.md over, deferred by D29, not this round's) |
| `npm run lint:changed` | PASS — "no new finding" (`lint2.txt`); its first run, beside the neighbour run, could not compare (its linter timed out under the load — `lint.txt`) and was run again when the machine was quiet |
| The full unit suite | NOT RUN, as briefed |

## Lesson for the walks (D1297)

Item 8 was found by the second walk, not by the unit tests or the reads: a control that opens a form, pressed again while
the form is open, folds it. Filed here for the coordinator to write into the order's §7.11 if he keeps it: **"A control that
opens a form in place: press it again with two boxes typed."** (Not written into the order by the builder.)
