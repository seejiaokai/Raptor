# G1's fifth fix round — the presses judged again, the day list kept, the bell's target read: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix5-builder-prompt.md`), items 1–8 over the fifth reads
(`D:/raptor-work/325/reads5/g1e-read-{opus,fable,security}.md`), and **item 9** the coordinator sent during the round from
Astra's read (`D:/raptor-work/325/reads5/g1e-read-astra.md`, its finding 3; its findings 1 and 2 are items 1 and 2). Built by a
fresh Opus 5.5 on `claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`, from `5254ed037`. Nothing pushed.

## Status

**All nine: READY FOR INDEPENDENT REVIEW.** Every finding reproduced red first; none was a false positive. Item 8 (check in a
browser first) reproduced in a real browser and has the sturdier fix. Item 7 is tests only: they passed first and were seen
failing with the switch's check switched off. One of item 2's cases (an award deleted while the card stands) was already
made to pass by item 1's re-read; it was seen failing on `5254ed037`.

## What it does now, in plain words

1. **The Leave War day list, a day with two OIL awards** — "Edit…" on the second while the first's editor holds two typed
   boxes, the card standing, another admin changes the second award to 2 days: Discard now opens the second on 2 days and its
   new reason, and Save keeps his 2 days. Before, it opened on the values of the press (1 day), and Save wrote 1 day back over
   the other admin's change — a wrong OIL figure, nothing said.
2. **The same list's presses are judged again after the card.** "Edit…" on another award (he must still be an admin and the
   award still on the day), "Edit…" again on the award open (still an admin), and Move (the leave still one this person may
   move): if the press no longer stands when he answers Discard, nothing closes — the list and the editor stay as typed. Before,
   Discard dropped the two typed boxes for a Move whose leave had been deleted meanwhile, or opened an admin's editor for a man
   made a member. The roll-call now reads every asking helper of the app (28 more calls, each with its reason), and a "has it"
   cell names the check its `still` makes, so a `still` that checks nothing fails.
3. **Delete on another line, a bid's Delete and "OK, seen"** beside the award editor's two typed boxes: the press goes through,
   and the list stays up with the editor as typed — nothing lost, nothing asked. Before, a press that left the day with one
   entry swapped the whole list for that entry's own window, the typing gone silently. The list stays until he closes it.
4. **A Create refused after Discard says why.** The new-period window: the same dates made by someone else while the card
   stood, Discard — now its sentence "… is already covered by …" shows (nothing made, the panel kept, as before). The schedule's
   "Create the 2028 period": its note "A leave war already covers part of 2028 …". Keep editing says nothing.
5. **The Period picker and Approvals' "+N pending in …"**: a period taken away while the card stands (another admin's Undo of
   his own Create) — Discard now keeps "Selected days" as typed and stays on the period on screen. Before, it closed the panel
   for a switch that did nothing.
6. **A test pattern tightened** (no change he sees): each war switch's test pins its own "does this change the war" check again.
7. **Tests added** (no change he sees): the switch to the member view tested with "Save them", and the way back to the admin
   view with both answers.
8. **Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z behind the four question sheets wherever they open.** Reproduced in a real browser: the
   Input window open on the Inputs list with Remarks typed, a row's "OIL" chip pressed — its question over the page — and
   Ctrl+Z emptied the Remarks behind it. Now each of the four sheets (the OIL question, the medical clash, the document ask, the
   upchit summary) holds the keys itself, so a row's OIL chip, the OIL wait and the medical move are covered with the Input
   window's own.
9. **A bell line, the bell's OIL question or an access request whose target goes while the Tracker asks** "Save them before
   switching to 149?": the chart is now left exactly as it was (a Stay) — not dropped by "Discard them", not saved by "Save
   them". For a bell line about a deleted input he then stays where he is, the line is marked read and "That input is gone"
   shows, as his D3368 says. Before, the chart was dropped or saved first, and only then did the tap find nothing to open.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `9851504b8` | `leavewar/ui/DayList.tsx` — "Edit…"'s deferred step reads the award afresh (`oilOnDay`), none: opens nothing. Checked the same shape elsewhere: the OIL tracker's award switch presses the award's own box again after Discard (reads afresh), Admin's rows re-read through `latest` / `canOpen`, Move hands on ids only | `ui/msq-guard-discard-lw.test.tsx` +1 (RC5-AWARD-REFRESH: opens on 2 days, Save keeps 2) |
| 2 | `baebc027c` | `DayList.tsx` — `askEditorThen(btn, then, still)`, `still` required, judged before the card and after Discard; `adminNow`, `awardStill(id)`, `moveStill(id)`; `ui/msq-guard-rollcall.test.ts` — helpers `askSheet`, `askDiscard`, `askDiscardAt`, `askEditorThen` added, a cell per caller (28), cells "hands on" and "in its then", a "has it" cell names what its `still` calls | `msq-guard-discard-lw.test.tsx` +5; roll-call +1 (a bare `() => true` fails, inline or named; a new press reported) |
| 3 | `32fa1dc7d` | `DayList.tsx` — `onHold` when the award editor is drawn; `leavewar/ui/Matrix.tsx` — `listHeld` by cell, the list kept until closed or another cell opens; the comment "Three presses lose …" corrected | `msq-guard-discard-lw.test.tsx` +5 (leave's Delete, bid's Delete, "OK, seen", a pin for a day still of two, the list's ✕ after) |
| 4 | `ef415f760` | `leavewar/ui/WarSheet.tsx` — `go \|\| createWarProblem(…)` → `create()` says its sentence; `leavewar/ui/sheetask.ts` — `askWarSwitch`'s optional `refused`; `ui/interactions.ts` — its note | `ui/msq-guard-discard-warswitch.test.tsx` +3 |
| 5 | `10b060c15` | `leavewar/ui/Chrome.tsx`, `leavewar/ui/ApprovalsPage.tsx` — `still`: the war still one of the squadron's; the roll-call's two cells "must not" → "has it" | `msq-guard-discard-warswitch.test.tsx` +2 |
| 6 | `8fd66a32e` | tests only — the G1-fix3 item 4 roll's patterns and the `showPeriodOf` pattern pin each call's own `differs` | `msq-guard-discard-warswitch.test.tsx` +1 (a planted `differs: false` fails every cell) |
| 7 | `7e16c3373` | tests only | `state/msq-guard-pick-rights.test.tsx` +4 |
| 9 | `9563d515e` | `state/belltap.ts` — `enterForLine(…, valid)`: the caller's whole pending tap, read without writing, judged with his right in the Tracker's `still`; a bell LINE answered so runs again (D3368's handling); `ui/topstate.ts` (the line: still his and still opening something; the bell's OIL question still his), `state/belltap.ts openBellRequest` (the request still waiting), `ui/OilDayList.tsx` (the card's input still there); `state/guard.ts` `GuardOpts.still`, `state/store.ts landOwn` hands it to the landing's question, `ui/topstate.ts openInputOnPage` sets it | `tracker/msq-bell-recheck-after-ask.test.tsx` +7 and the existing "answered by someone else" test asserting the chart; roll-call anchors re-pointed |
| (Astra) | `c6884dd41` | tests only — Astra's names on items 1 and 2's tests; Move's pickup after Discard held | `msq-guard-discard-lw.test.tsx` +1 |
| 8 | `3dbf155ea` | `ui/OilConfirm.tsx`, `ui/MedClashConfirm.tsx`, `ui/DocConfirm.tsx`, `ui/UpchitConfirm.tsx` — `useNoTextUndoBehind(true)` in each; `ui/InputWindow.tsx` — its own hold for the four dropped | `e2e/msq-guard-discard.spec.ts` +3 (a row's OIL chip, real keys, 1536 × 864) |
| — | this report's commit | this report; `docs/file-map.md` | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix5/`.
- **1** (`i1-red.txt`): "the editor on the award as it stands: expected [ 'Standby', '1' ] to deeply equal [ 'Standby (changed
  meanwhile)', '2' ]".
- **2** (`i2-red.txt`): 4 failed — the made-a-member cases (other award, same award, Move) "expected [ true, null, null ]"
  or "[ false, null, null ] to deeply equal [ true, 'Recovery, typed', … ]", Move with its leave deleted the same; the
  deleted-award case passed after item 1 and failed on `5254ed037`'s list (`i2-red-deleted-on-5254.txt`). Roll-call
  (`i2-roll-red.txt`): 28 calls "not in the roll-call", and the bare-`still` plant not caught.
- **3** (`i3-red.txt`): 3 failed — "the list kept, the editor as typed: expected [ false, null, null ] …"; the pin passed. The
  readers' six proof cases (Opus's two files, Fable's three cases) all pass after (`proofs.txt`).
- **4** (`i4-red.txt`): 2 failed — "the refusal said: expected '' to match /already covered by/"; "its own note: expected [] to
  deeply equal [ … ]"; the Keep editing pin passed.
- **5** (`i5-red2.txt`, the fix taken back): 2 failed — "expected [ 'y2026', false, undefined ] to deeply equal [ 'y2026',
  true, 'Family trip' ]", every premise passing (the period gone, the card standing, the panel as typed).
- **6** (`i6-red.txt`): "leavewar/ui/Chrome.tsx — a mistaken differs fails its cell: expected true to be false".
- **7** (`i7-first.txt` passed; `i7-mutation-red.txt`): with the switch's `still` made `() => true`, 3 failed ("expected
  [ false, false ] to deeply equal [ true, false ]"), the control passing.
- **9** (`i9-red-all.txt`, the item 9 code taken back): 7 failed — "the chart change still unsaved and intact: expected false to
  be true" for the deleted input (both answers), the declined request (both), the OIL question by a pick (both), and the
  existing held-draft OIL test's new assertion; the controls passed.
- **8** (`i8-e2e-first.txt`, Chromium 1536 × 864, port 4393, under the checks lock): 3 failed — Ctrl+Z: Expected "Received
  ''" for "Overseas leave"; Ctrl+Y and Ctrl+Shift+Z: Expected "", Received "Overseas leave" (a redo prepared before the
  question). Green on a fresh build (`i8-e2e-green.txt`, with fix round 4's item 7 cases: 6 passed); pictures
  `D:/raptor-work/325/walks/g1-fix5/item8-*-desktop.png` (the row's OIL question up, Remarks "Overseas leave").

## The coordinator's readings (said in the code comments, no tag)

1. **Item 3** — the coordinator's recommended shape was buildable cleanly, so the list is **kept**, not asked: another line's
   Delete or "OK, seen" goes through and the award editor stays (nothing is lost, so his D3349 has nothing to ask). The
   fallback reading (ask, as Move) was not needed.

## The builder's readings (none is his rule; none tagged in the code)

1. **Item 2, Move** — its `still` is the store's own "may this record move" (`movableRecords`, which reads the role), **not**
   "and role admin" as the brief wrote: with "and role admin" a member's Move of his own bid from the day list would be
   refused. An admin made a member is still caught (the record is no longer one he may move) — tested.
2. **Item 2** — a press whose `still` fails after Discard does nothing and says nothing, the card simply gone, as the war's door
   helpers do (fix round 4's reading 1).
3. **Item 3** — once held, the list stays until he closes it or opens another day, even after the editor is saved or
   cancelled (the brief's "until the list is closed"); a day left holding nothing lets it go.
4. **Item 4** — at the new-period window the sentence also shows after **Keep editing** when the dates are by then taken (the
   brief's expression `go || createWarProblem(…)`): the sentence is true and nothing is made. At the schedule's "Create the
   period", Keep editing says nothing, and a lost right alone stays silent (as the pick's).
5. **Item 9** — only a **bell line** runs again after the target went (so D3368's "That input is gone" and the read mark
   happen); the bell's own OIL tap, its access request and the OIL list's card just stay — run again, the bell's tap with
   nothing left would open the bell's list instead. After a Stay he chose himself, a bell line whose input is gone by then is
   also marked read with "That input is gone".
6. **Item 9** — the landing on his own squadron (reached by the bell's OIL question when the Tracker is held on another
   squadron) now judges the press's own `still`, carried in its options; its own right needs none (his home is his).
7. **Item 8** — the hold went into the four sheet components and the Input window's own hold for them was dropped (the brief's
   sturdier fix); the OIL wait and the medical move are covered by the same components and were not walked one by one.

## Not changed, noted

- **The Calendar's side forms** (Admin → Calendar's holiday / weekday form swapped for another): the roll-call's cell says no
  right is read inside the Calendar window. Whether a holiday line deleted by someone else while its card stands opens a
  form for a line that is gone was **not checked** — outside this brief.
- **Astra's note on fix round 4's item 7 browser test**: it prepares the redo after the question is up, so its Ctrl+Y case
  proves less than it says. Not changed in that test; this round's item 8 test prepares the redo before the question.
- **Item 2's Move landing in jsdom**: after the card, the grid's move machine did not take jsdom's tap, so the test holds the
  pickup (one entry, the award named as staying) and the landing stays with `leavewar/ui/movestandard.test.tsx`.
- The tidiness notes of the reads (the `still` idea said in several long comments; `editorCount` beside the Sheet's own count)
  — filed, not changed.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop and phone, two admins*: a day with two OIL awards (A 1 day "Exercise recovery", B 1 day "Standby") → the day list;
   "Edit…" on A, change Reason and Given by; "Edit…" on B → the card. Meanwhile B (another admin) changes award B to 2 days.
   Discard. Expected: B's editor on 2 days, its new reason; change only Given by, Save → still 2 days.
2. *Desktop, two admins*: the same day, card standing at B's "Edit…"; the other admin makes A a member (or deletes award B).
   Discard. Expected: A's editor as typed, nothing else opened. Then a day with an award and approved leave: "Edit…" on the
   award, two boxes; Move on the leave → the card; the other admin deletes the leave; Discard → the list and editor as typed.
3. *Desktop and phone*: a day with an OIL award and approved leave → the day list; "Edit…" on the award, two boxes changed;
   Delete on the leave. Expected: no card, the leave gone, the list still up with the editor as typed. Again with a pending
   bid's Delete, and with "OK, seen" on a "bid was replaced" line. The list's ✕ then closes it; the day opens its own window.
4. *Desktop, two admins*: "Selected days" typed (two boxes); "+ New period", 1 Jan – 31 Dec 28, Create → the card; the other
   admin makes the same period; Discard. Expected: nothing made, the sentence "… is already covered by …", the panel as typed.
   On Edit Schedule: "Create the 2028 period" → the card; the other admin makes a 2028 period; Discard → the note "A leave war
   already covers part of 2028 …"; with Keep editing instead: nothing said.
5. *Desktop, two admins*: "Selected days" typed; the other admin creates a 2028 period; A picks it in the Period list → the
   card; the other admin undoes his Create; Discard. Expected: still JAN – DEC 26, the panel as typed.
6. *(tests only — nothing to walk)*.
7. *Desktop, two admins*: A in the member view, unsaved chart edits on the Tracker; the name badge → "…before switching back to
   the admin view?"; the other admin makes A a member; "Discard them", then (again) "Save them". Expected: the chart edits
   still unsaved, still the member view.
8. *Desktop*: Inputs → List; a weekend duty with its OIL answered shows "OIL" on its row. "+ Input", type "Overseas leave" in
   Remarks; press the row's "OIL" → its question. Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z. Expected: Remarks unchanged, the question up.
   Close the question: Ctrl+Z in Remarks works again.
9. *Desktop, two admins*: Hunter (Plan of 149) on 142, unsaved chart edits on the Tracker; a bell line about Osprey's 149 input
   → "Save them before switching to 149?"; the other admin deletes that input; "Discard them" (again with "Save them").
   Expected: still 142, the chart edits still unsaved, the line read, "That input is gone". The same with the bell's access
   request for 149 declined meanwhile: still 142, the chart untouched.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix5/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (logs `i<N>-green*.txt`) |
| The neighbours by path filter, under the checks lock — `src/ui/msq-`, `src/leavewar/`, `src/state/`, `src/tracker/`, and the Input window's, the bell's, the OIL / medical / document / upchit sheets', the question cards' files (`final-neigh.txt`) | 828 files: 13771 passed, 5 expected fail, 21 skipped, 9 to-do, **1 failed** — `msq-guard-drops.test.tsx` D10 (the page door from the member view held over 149) **timed out at 20 s** under the run's load, as in fix rounds 3 and 4 |
| That file alone (`final-rerun.txt`) | PASS — 89 passed, 2 to-do (a timeout under load, not a fault; it walks the landing this round changed, and passes) |
| `npm run lint:changed` (`lint.txt`, `lint2.txt`, `lint3.txt`) | first run could not compare (the machine loaded); second: 1 new finding — a JSON copy in item 5's test, changed to `structuredClone` (item 5's tests passed again); third: PASS — "no new finding" (the lines after it in `lint3.txt` are left over from the second run's text, the file overwritten shorter) |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" (its sizes only report: over, deferred by D29, not this round's) |
| `npm run readings` (`readings.txt`) | exit 0 — "Readings open: 26 (9 not asked)", as before this round; no reading words added |
| Under the checks lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock, port 4393 (4391 held by another process): `e2e/msq-guard-discard.spec.ts`, `…-rows.spec.ts`, `…-leavewar.spec.ts` whole, every project (`final-e2e.txt`) | PASS — 86 passed, 11 skipped (the leavewar file runs its phone cases only on the phone project and its desktop cases only on the desktop one), item 8's 3 among them |
| The full unit suite | NOT RUN, as briefed (the coordinator runs it) |

## Lesson for the walks (D1297)

The roll-call of fix round 4 listed five helpers and the very next door was built on a sixth. **"A roll-call of helpers by name
misses the next helper: list what loses work (every asking helper's callers), and make each cell name what its check reads."**
Filed here for the coordinator to write into the order's §7.11 if he keeps it. (Not written into the order by the builder.)
