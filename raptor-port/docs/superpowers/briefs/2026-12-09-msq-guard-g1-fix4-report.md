# G1's fourth fix round — a press judged before anything closes: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix4-builder-prompt.md`), items 1–6 over the fourth reads
(`D:/raptor-work/325/reads4/g1d-read-{security,fable,opus}.md`), Fable's note to check in a real browser (item 7), and one more
the coordinator sent during the round (here **item 8**; his message called it "item 7", which the brief already used): the
Required panel at a war switch, and whether a click on another grid day over "Selected days" is held. Built by a fresh
Opus 5.5 on `claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`, from `f229b0944`. Nothing pushed.

## Status

**All eight: READY FOR INDEPENDENT REVIEW.** Every finding reproduced red first; none was a false positive. Item 7 (a check, a
fix only if it reproduced) reproduced in a real browser and is fixed. Item 8's Required-panel test passed first — the
behaviour already stood — and was seen failing with the picker's ask switched off. Item 3's roll-call found one more door of
the same shape on its first run (the switch to the member view), fixed and tested in the same commit.

## What it does now, in plain words

1. **A press that will not go through closes nothing.** The war's "Discard what you typed?" helpers now take the press's own
   "is this still going through" check and judge it before anything is asked and again right after his answer, before
   "Selected days" or the Required panel closes. An admin made a member while the card stood: Discard on a clash line, the
   schedule's "Create the period" or the new-period window's Create now leaves his typing where it was and does nothing.
   And a Create that would be refused anyway — dates over a period already there — is refused at once with its own
   sentence (or, on the schedule, its own note), nothing asked and nothing closed. Before, Discard closed the panel and only
   then was the Create refused. A period made by someone else over the same dates while the card stood: nothing made twice,
   the panel kept.
2. **The Tracker's own question does the same.** "Save them before switching to 149?" standing, his right to 149 taken, his
   "Discard them" now keeps his chart edits (and "Save them" saves nothing) — it acts as Stay. Before, the edits were
   dropped and then the pick stopped. The same on the bell's road (a bell line of 149).
3. **A roll-call** lists every place in the app that uses those helpers, each passing its check or saying in writing why
   it needs none — so a new door cannot be added without one. Its first run found the **switch to the member view** had the
   same fault (his admin taken while the Tracker asked, "Discard them" dropped the edits, then the switch stopped): fixed.
4. **The slim "Back to Approvals" bar** is drawn for an admin only, as the Approvals page is. Before, an admin made a member
   while it stood saw its "N pending" for one more draw.
5. **The Leave War day list, a day with two OIL awards:** "Edit…" on the second award while the first's editor holds two
   typed boxes now asks first, the card under that "Edit…". Keep editing keeps the first as typed; Discard opens the second
   on its own values, nothing saved; one box switches quietly, as before.
6. **The same list's "Move"** on another line, over the award editor's two typed boxes, now asks first, the card under Move.
   Keep editing keeps the list and the editor as typed; Discard closes the list and picks the record up, as Move does today;
   one box as today.
7. **Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z behind the Input window's question sheets** (the OIL question at Save, the medical
   clash, the document ask, the upchit summary) now do nothing while one stands, as behind every question card. Before,
   with the OIL question up, Ctrl+Z took the last letters off the Remarks behind it ("Overseas lea"), the question still up.
8. **The Required panel at the Period picker** (tests only): two boxes — the card at the picker, named by the panel's title;
   Keep editing keeps it as typed; Discard switches; one box switches quietly. Already so; now held by a test.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `74e528915` | `leavewar/ui/sheetask.ts` — `askWarSwitch(o, go)` and `askOtherSheets(o)` take one options object (`{ differs, at, pass, alsoPage, still }`, the three tidiness notes); `still` judged first and again after the answer, before anything closes; false — nothing, no note. `leavewar/state/store.ts createWarProblem` (createWar's own tests, writing nothing; `createWar` calls it first). `leavewar/sync.ts createOilPeriodProblem`. Callers: the clash line (`role === 'admin'`), `WarSheet.tsx` Create (no problem; a problem → `create()` at once), `ui/interactions.ts` "Create the period" (`canEditSched()` and no problem; a problem → its note at once); the Period picker, Approvals and the bell line re-written to the object, no `still` (item 3 says why); the checks inside each `go` kept as the belt | `ui/msq-guard-discard-warswitch.test.tsx` +7 (the security proof's four, Fable's and Opus's overlap proofs, a period made meanwhile); the war-switch roll-call's anchors re-pointed to the new call, smaller (security tidiness 3); `state/edit-rights-readers.test.ts` 34 → 35 for `ui/interactions.ts`, its reason beside it |
| 8 | `a94c3b9f9` | tests only | `msq-guard-discard-warswitch.test.tsx` +4 through the real page (a drag along Required row P) |
| 2 | `8674900f5` | `tracker/role.js` `trackerSwitchAsk` / `trackerSwitchAskAtDoor` take a third `still` and hand it to the question (and judge it after waiting on an earlier question, before drawing their own); `tracker/app/core.js` — right after `uiChoice`, a `still` that no longer holds returns false (Stay) before Save or Discard; `state/pick.ts trackerAtDoor(u, still = () => mayRead(u))`; `state/belltap.ts` hands its own first check (`ownPageMayBe(u)`) | `state/msq-guard-pick-rights.test.tsx` +3 ("Discard them", "Save them", the control); `tracker/msq-bell-recheck-after-ask.test.tsx` +1 (the bell road's twin) |
| 4 | `e0065cd1d` | `leavewar/LeaveWarPage.tsx` — `mode === 'bar' && admin && <SlimBar />` | `msq-guard-discard-warswitch.test.tsx` +2 (a pass-through of the real bar records the role at each draw; the control) |
| 3 | `be0239774` | the roll-call; and its find: `state/store.ts switchFrom` hands the Tracker's question its own `still` (`maySwitchViewHere() && isAdmin() === toMember`); belltap's and the switch's `still` named so the roll reads them | `ui/msq-guard-rollcall.test.ts` +3 (the roll; trackerAtDoor's default; the scan's own check — a planted caller, a lost `still`); `state/msq-guard-pick-rights.test.tsx` +1 (the member-view switch); `edit-rights-readers` `state/store.ts` isAdmin 9 → 10, its reason beside it |
| 5 | `60fe19779` | `leavewar/ui/DayList.tsx` — one helper `askEditorThen(btn, then)` (counts the award editor as the window's own count does, only while drawn; asks at two boxes, the card under the button; then the press) and `openEditor`; "Edit…" goes through it for its own award (fix round 3's item 8, unchanged) and for another award | `ui/msq-guard-discard-lw.test.tsx` +4 through the real grid |
| 6 | `5b2edb063` | `DayList.tsx` — Move through `askEditorThen` (on Discard its words flushed, then `onMove`); `leavewar/ui/SheetActions.tsx` — `MoveChip` hands its press to `onClick` (other callers unchanged) | `msq-guard-discard-lw.test.tsx` +4 |
| 7 | `6882dc02b` | `ui/InputWindow.tsx` — `useNoTextUndoBehind` while the upchit summary, the medical clash, the OIL question or the document ask stands (none holds a box to type in) | `e2e/msq-guard-discard.spec.ts` +3 (real keys, 1536 × 864) |
| — | this report's commit | this report; `docs/file-map.md` | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix4/`.
- **1** (`i1-red.txt`): 7 failed — the three demotions "the panel kept: the press never went through: expected null not to be
  null" (the schedule's one first at the page: a member is moved off Edit Schedule by the app's own standing check, so the
  test now asserts "not taken to the Leave War"); the three overlaps "nothing asked for a Create that will be refused:
  expected <div role="alertdialog" …> to be null"; the period made meanwhile "the panel kept …: expected null not to be null".
- **8** (`i8-first.txt`): passed first; with the picker's ask switched off (`i8-mutation-red.txt`) 3 failed ("it asks:
  expected null not to be null"), the one-box pin passing; the change put back.
- **2** (`i2-red.txt`, `i2-red-bell.txt`): "his chart edits kept: the pick never happened: expected false to be true";
  "not saved: a save never runs for a pick that will not happen: expected false to be true"; the bell's twin "his chart edits
  kept: the entry never happened: expected false to be true". The control passed.
- **4** (`i4-red.txt`): "never drawn while the war reads him a member: expected [ 'member' ] to not include 'member'".
- **3** (`i3-red-switch.txt`): the member-view switch "his chart edits kept: the switch never happened: expected false to be
  true"; the roll-call's own first run (`i3-roll.txt`) reported the two calls with no `still` on them (the switch's, then
  unfixed, and belltap's unnamed one).
- **5, 6** (`i56-red.txt`): 6 failed — "it asks: expected null not to be null", "Keep editing is drawn …", "Discard is drawn …"
  for "Edit…" on the second award and for Move; both one-box pins passed.
- **7** (`i7-e2e.txt`, Chromium at 1536 × 864, port 4392, under the checks lock): 3 failed — Ctrl+Z: Expected "Overseas
  leave", Received "Overseas lea"; Ctrl+Y and Ctrl+Shift+Z: Expected "Overseas lea", Received "Overseas leave" (undone, then
  redone, behind the question). Green (`i7-e2e-green.txt`) on a fresh build; picture `D:/raptor-work/325/walks/g1-fix4/
  item7-Controlz-desktop.png` (the OIL question up, Remarks "Overseas leave").

## The coordinator's readings (said in the code comments and tests, no tag)

1. **Item 5** — "Edit…" on another award over two typed boxes asks, **by analogy with D3452 160 A** (another row opened over a
   half-typed one asks, as D3413 139 A).
2. **Item 6** — **Move is a door** (another line's button that closes the window), not this editor's Cancel, which D3413
   140 A spares — so it asks.

## The builder's readings (none is his rule; none tagged in the code)

1. **Item 1** — a press whose `still` fails after his Discard does nothing and says nothing, the card simply gone, as the
   pick's own rights check is silent (a note saying why is his call). At the new-period window that means a Create pressed
   after another admin made the same period meanwhile does nothing; its next press says why (the refusal sentence, at once).
2. **Item 1** — the Period picker, Approvals' "+N pending in …" and the bell line about the other war pass no `still`: viewing
   any period needs no right, and a change of squadron or person already answers the card Keep editing (item 3's roll-call
   writes each reason). The landing on his own squadron passes none either: his home is always his.
3. **Item 2** — "Save them" is a Stay too when the press no longer stands: his chart edits are not saved for a pick that will
   not happen (the security read's step 2); on the bell's road the check is the bell's own — his pages may still be the
   line's squadron — not the pick's.
4. **Item 2** — after waiting on an earlier question, a press that no longer stands draws no question of its own.
5. **Item 6** — on Discard the leave line's own words are flushed first, then the record is picked up, exactly as Move
   always did.
6. **Item 7** — all four sheets in front of the Input window hold the keys, not only the OIL question (each is a question
   standing in front of the form; none has a box of its own).

## Not changed, noted

- **A click on another grid day over "Selected days" at two boxes** (the coordinator's addition) is already held:
  `ui/msq-guard-discard-lw-grid.test.tsx` "G1-6a (1) — "Selected days", a click on another day" (card from the day, Discard,
  Keep editing, its ✕), and in a real browser `e2e/msq-guard-discard-leavewar.spec.ts` "case 3 — F3: the Selected-days panel
  typed, a click on another day". No test added.
- **The Tracker's own question box** does not hold the undo keys (Fable's same note named it beside the Input window's
  sheets); it was not in this brief and was not checked.
- Fable's "after Discard at Create every other Leave War window closes, not only the one named" and Opus's "Discard at a war
  switch closes every Leave War window" — unchanged, as before this round.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop, two admins*: Hunter (A) on 142's Leave War, JAN – DEC 26, drag two days of a man, AM and remarks typed.
   (a) A clash line of the other period → the card; Saber (B) makes A a member; A presses Discard. Expected: the panel still
   there as typed, nothing moved, no Approvals. (b) "+ New period", 1 Jan – 31 Dec 28, Create → the card; B makes A a member;
   Discard. Expected: nothing made, the panel as typed. (c) "+ New period", 1 Mar – 30 Apr 27 (inside JAN – DEC 27), Create.
   Expected: no card — the sentence "… is already covered by JAN - DEC 27 …" at once, the panel as typed. (d) Edit Schedule
   with the panel kept, a day offering "Create the 2028 period" while a period already covers part of 2028: no card, the note
   "A leave war already covers part of 2028 …", the panel kept. *Phone*: (c).
2. *Desktop, two admins*: A on 142 with Plan of 149, unsaved chart edits on the Tracker, nothing else typed; top bar → 149 →
   "Save them before switching to 149?"; B takes A's Plan of 149; A presses "Discard them". Expected: still 142, the chart
   edits still unsaved on the Tracker. Then the same with "Save them": nothing saved. Then the same from a bell line of 149.
3. *Desktop, two admins*: A, unsaved chart edits, the name badge → "…before switching to the member view?"; B makes A a
   member; "Discard them". Expected: the chart edits kept.
4. *Desktop, two admins*: A on the Leave War's slim "Back to Approvals" bar; B makes A a member. Expected: the bar gone, no
   flash of "N pending".
5. *Desktop and phone*: a day holding two OIL awards (an award, then a second through the OIL tracker on the same day) → the
   day list; "Edit…" on the first, change Reason and Given by; "Edit…" on the second. Expected: the card under that "Edit…";
   Keep editing — the first as typed; again, Discard — the second's editor on its own values, the award unchanged. One box:
   switches quietly.
6. *Desktop and phone*: a day with an OIL award and approved leave → the day list; "Edit…" on the award, two boxes changed;
   "Move" on the leave. Expected: the card under Move; Keep editing — list and editor as typed; Move again, Discard — the list
   closes and the leave is picked up to move. One box: Move at once.
7. *Desktop*: Inputs → a Saturday → "+ Input", Training, one man, 09:00–12:00, a title, type "Overseas leave" in Remarks; Add →
   the OIL question. Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z. Expected: Remarks unchanged, the question up. Back, then Ctrl+Z in Remarks:
   the browser's undo works.
8. *Desktop*: the Leave War, a drag along a Required row, a number and "From … on"; the Period list → JAN – DEC 27. Expected:
   the card at the list, named by the panel's title; Keep editing; again, Discard — JAN – DEC 27. *Phone*: the same.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix4/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (logs `i<N>-green*.txt`) |
| The neighbours by path filter — `src/ui/msq-guard-`, `src/leavewar/`, `src/state/`, `src/tracker/`, the schedule's "Create the period" and OIL-period files, the bell files and every Input window test (`final-neigh.txt`) | 740 files: 11919 passed, 5 expected fail, 20 skipped, 9 to-do, **1 failed** — `msq-guard-drops.test.tsx` D10 (the page door from the member view held over 149) **timed out at 20 s** (21.6 s) under the run's load, as it did in fix round 3 |
| That file alone (`final-rerun.txt`) | PASS — 89 passed, 2 to-do (a timeout under load, not a fault) |
| `npm run lint:changed` (`lint.txt`, the machine quiet) | PASS — "no new finding" |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" (its sizes only report: over, deferred by D29, not this round's) |
| `npm run readings` (`readings.txt`) | exit 0 — "Readings open: 26 (9 not asked)", as before this round; no reading words added |
| Under the checks lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock: `npm run smoke:tracker` (`final-smoke.txt`) | PASS — 472 passed, 0 failed |
| Under the lock, port 4392 (4391 was held by another process): `e2e/msq-guard-discard.spec.ts`, `…-rows.spec.ts`, `…-leavewar.spec.ts` whole (`final-e2e.txt`) | PASS — 83 passed, 11 skipped (the leavewar file runs its phone cases only on the phone project and its desktop cases only on the desktop one), item 7's 3 among them |
| The full unit suite | NOT RUN, as briefed |

## Lesson for the walks (D1297)

The roll-call found a fourth door of the same shape the reads had not named (the member-view switch): a check judged after a
wait is only as good as the places that wait. Filed here for the coordinator to write into the order's §7.11 if he keeps it:
**"A press that waits on a question: take the right away while the question stands, then answer it the destructive way."**
(Not written into the order by the builder.)
