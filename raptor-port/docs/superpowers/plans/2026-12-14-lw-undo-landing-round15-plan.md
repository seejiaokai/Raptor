# Round 15 plan, revised

Read-only as before: no file changed, no test run. I read both reports separately and checked each main claim in the code myself. Paths are under `raptor-port/src/`.

**What I got wrong in the first plan, confirmed in the code:**
- `followDecision` is not only a slim-bar repair. The listener's branch `if (!restoring || !shown)` in `ApprovalsPage` also runs for the list's own Approve and Refuse while the page is up, and re-points the neighbouring lit lines. Deleting it whole would grey Wednesday after "Approve all, then Refuse Tuesday" with no trip to the grid.
- `doorApprove` (`leavewar/sync.ts`) extends an approved leave already standing next door. So "the leave's own run of days" can hand one Refuse button days he never opened.
- `decideApprovedWhy` (`sync.ts`) refuses to change an approval while any request, an old refusal included, sits on its hours. So a lit line's buttons cannot be promised to work in every case.
- `NOT_STEPS` (`undo/timeline.ts`) lists saved "seen" marks — the bell, My leave, "OK, seen". "Any commit" would count those looks as changes.

**The design after revision, in one paragraph.** Choice C stands: Back keeps the list as he left it unless a bid or a leave was changed while he was on the grid. When one was, the list starts afresh, built while the page is still hidden so nothing flashes. The lit lines it shows are no longer "whatever stands on the opened dates". They are what stands now on exactly the days and hours the trip changed (by a button, a move, a delete, an Undo or a Redo), read from the records, each line covering only those days. The record changes say which days; the records say what stands there; no id is followed. The list's own neighbour-following while the page is up stays.

## (a) Every finding from both reports

| # | Finding (who) | Checked in | Verdict | What changed in the plan |
|---|---|---|---|---|
| 1 | Deleting `followDecision` breaks the list's own neighbouring lines (Astra High 1, Opus F1) | `ApprovalsPage` listener; `doorApprove`; `cutDates` | Accepted | Keep `followDecision` for decisions made while the page is up, without its replay argument. Delete only the replay, `restoredVisitRows` and the `visit` map. |
| 2 | Refuse can take days he never opened; a joined leave returns whole (Astra High 2, Opus F2a) | `doorApprove` extends the neighbour and keeps its id | Accepted | Returned lines are cut to the days the trip changed. Never the leave's whole run. |
| 3 | An old refusal surfaces as lit, and can take the outline (Astra High 3, Opus F2b) | my `standingRows` read every refused bid on the dates | Accepted | A refused bid shows lit only if the trip changed that very bid. |
| 4 | The new approval's Refuse is blocked by old refusal history (Astra High 3, second half) | `decideApprovedWhy` | True, but older than this job and the same on today's page. Not built in round 15 | Filed as found-not-fixed; the plan no longer says every lit button works. The press says why in red, as now. |
| 5 | Fault 5 as reported stays open; my test changed the steps (Astra High 4, Opus §2, F3) | traced both journeys against my first design | Accepted | Back shows what the trip changed, not only the opened line. Both original two-trip journeys kept as tests. |
| 6 | "Any commit" counts looks (Astra Medium 5, Opus F4) | `NOT_STEPS` in `timeline.ts` | Accepted | Only a commit that changes a bid or a war-approved leave ends the visit (Q2). |
| 7 | Q-B option (2) brings fault 3's screen back (Opus F5; Astra: Q-B changes a settled ruling) | D1467's row; the listener | Accepted | Q3 says so plainly, and names D1467 as the ruling it would change. |
| 8 | The fresh start in an effect flashes the old copy; the layout effect could overwrite the new state; the "Decide it in Approvals ›" ask could be dropped (Opus F7, Astra Medium 7) | the `rowsRef` layout effect, the ring effect | Accepted | The reset is done in the listener when the change arrives, the page still hidden. |
| 9 | The outline can pick the wrong half or an unrelated leave (Astra Medium 6) | first plan: "first line covering the days" | Accepted | Outline order: a pending line still holding an opened bid; else a lit line on the opened days and hours; else the first changed line. Overlap by real hours. |
| 10 | `opened` set by the wrong doors, never cleared (Opus F6) | `openAt`, `Matrix.tsx` `onGo` | Accepted | Set only in `openDates`; cleared every time the page goes behind the grid, and on a period or squadron change. |
| 11 | Back restores the old scroll over the new place; sideways scroll on a narrow PC (Astra Medium 7, Opus F9) | `LeaveWarPage.tsx` `Body`, the `fits` effect | Accepted | One owner of the fresh return; both old-place restores skipped on it; tested at 360, 402 and desktop, not only walked. |
| 12 | Grey lines keep old figures; `visitPieces` also serves the page-up path (Astra Medium 8, Opus §1, case 7) | the `rows` memo; `decideRequest` removes older refusals | Accepted | `visitPieces` stays. A grey line's Days are counted from its own days; LVE Bal as it stands now; Lowest Avail blank (the agent's reading, named to him in the report). |
| 13 | The new approve refusal placed first hides the named holder (Astra Medium 9) | `approveWhy` ends in `heldWhy` | Accepted | The new check goes last, after `heldWhy`. |
| 14 | The new refusal is not greyed in the windows (Opus F9, Q-F) | `bidHeldWhy` | Accepted as his choice | Folded into Q5. |
| 15 | Step 3 can make two lines for one leave-day (Opus F8) | `decisionRows`, `linesOfWar` run keys | Accepted | One bid per leave-day stays the line's anchor; only the Placed time and placer take the earliest. |
| 16 | Test list wrong: "refusing Tuesday keeps Wednesday working" guards page-up behaviour; "Approve all with a middle attachment" and the three "join in order" tests missing; two more need rewriting; `m4ride.test.ts` imports none of the deleted helpers (both) | `m4page.test.tsx` titles | Accepted | Lists corrected in (b). |
| 17 | My extra case 5 (approved LL re-typed OL) may not be a possible journey (Astra) | not re-traced | Accepted | Test journey is now: put back to pending, then Auto-approve OL. |
| 18 | Approve all and the outline need their own clearing, apart from the remembered lines (Astra §1) | — | Already in the plan | Kept as its own step, before the big one. |
| 19 | Missing questions: which days Back's buttons own; Undo and Redo at the bar (both) | — | Accepted | Q3 and Q4. |
| 20 | Astra's trace of fault 5(b): a moved refused bid becomes pending and keeps its id | not checked by me | Taken as likely, not relied on | The new design does not depend on it. |

Nothing in either report was shown wrong. Finding 4 is the one I do not take into round 15, for the reason given.

## (b) The revised steps, each test first

New test file `leavewar/m4back.test.tsx`, with the page and the slim bar mounted together. All the read-14 tests move in **with their original steps**; an expectation changes only where a question below changes it.

**Step 1 — the approve door (fault 1).**
- Change: `sync.ts` `approveWhy` — as its last check, after `heldWhy`: refuse when another undecided bid of his holds the same hours (the bid itself excluded, the opposite half allowed). Words as `decideWhy` already has them. If Q5 says so, `bidHeldWhy` greys Approve for the same reason.
- Tests first: `m4decide.test.ts` — refused LL beside pending OL, approve LL through `decideRequests` and through `decideRequestById`: refused with the sentence, records unchanged. A refused whole-day LL, a pending AM bid and a medical on PM: the answer still names the medical. Read-14 "undo clear two overlapping requests".
- Prove untouched: Approve all with one blocked line beside a good one (only the good one changes, one Undo, no bell line for the blocked press); Auto-approve; the day's list; the bid window; "All days"; a bid just placed never blocks itself; "LL retyped OL".
- Readers: two, blind — it changes what is saved.

**Step 2 — fault 6.**
- Change: `approvals.ts` `decisionRows`, the `lw.placeApproved` branch — keep one bid per leave-day; give the line the earliest Placed time and its placer among the bids that leave replaced that day.
- Test first: read-14 "two halves choose the earlier placement when retyped".
- Keep green: "two half bids become one whole approval with one decision"; the phone "whole day replaces two halves"; "Approve all marks the older request…"; "adding a fresh approved day beside a bid…".

**Step 3 — Approve all and the outline (faults 2, 8).**
- Change: `ApprovalsPage` — one effect on `shown`: going behind the grid runs `setArmed(null)` and `setRing(null)`, whatever happens next (Q6).
- Tests first: read-14 "Undo of a grid decision must disarm Approve all"; armed, then the bid moved on the grid; armed, look only; read-14 "remove Undo outline after grid decision and Back", now expecting the old outline gone and a new one that lasts its own six seconds.

**Step 4 — the reader of what stands (`standingRows`), alone, before the page uses it.**
- New pure function in `approvals.ts`: given the days and hours the trip changed, and the bid ids it changed, return lit rows from the records:
  - a war-approved leave standing on a changed day and hour → an "Approved" part for that day only, carrying the leave's present id;
  - a refused bid → a "Refused" part only if the trip changed that bid;
  - parts join into one line only for days in a row, one man, one leave record, one kind and half; cut at the period's end;
  - pending bids are left to the fresh list.
- A second pure function, `tripChanges(changes)`: from one commit's record changes, the days whose bids changed (as `requestLanding` in `state/undo-wire.ts` compares them) and the days of a war-approved leave that were added, removed or changed kind or half.
- Tests first: AM and PM held by different leaves; two leaves on one day; a whole day replacing two halves and the reverse; a 10:00–14:00 leave (overlap by its real hours); a leave across 31 December; Monday and Wednesday approved, Tuesday approved between them → a one-day Tuesday line, and its Refuse leaves Monday and Wednesday approved (the Back twin of "replay of a bridge decides only its date"); an old refused LL beside a newly approved OL → the LL does not appear.

**Step 5 — Back, and the removal.**
- `ApprovalsPage` listener, three cases:
  - page up, the list's own or any decision, not an Undo/Redo → `followDecision(rows, step)` as now, without the replay argument;
  - page up, Undo or Redo → D4013's fresh start, as now, minus the `visit` map;
  - page behind the grid → if the commit changed a bid or a war-approved leave (Q2), add its days to the trip's set and reset the copy there and then (`rowsRef` empty, marked as a return), with a tick. Everything else is ignored.
- `runs`: on a marked return, previous rows are `standingRows(trip set, period)`.
- `openDates` alone remembers the opened line (its bid ids, days and hours). It is dropped whenever the page goes behind the grid by another door, and on a period or squadron change, together with the trip's set.
- Coming back on a marked return: draw the fresh rows; if the filter hides the outlined line, show All; skip the old scroll place on a phone (`LeaveWarPage.tsx` `Body`) and on a PC (`listY`), set the box's sideways scroll to its left; outline and bring into view; with nothing to outline, the list shows from its top. A look-only return keeps both old places.
- Delete: `restoredVisitRows`, the `visit` WeakMap and its resets, the replay half of `followDecision`. Keep: `visitRows`, `visitPieces`, `followDecision`'s page-up half.
- Grey-line figures (finding 12) in the `rows` memo.
- Tests first:
  - look only: approve A, tap B's dates, open My leave or the bell and "Mark all read", Back → A still lit, a second tap sends it back to pending;
  - change then Back: approve A, refuse B, tap C's dates, approve C on the grid, Back → A's and B's lines gone, C lit and outlined, Refuse on C works;
  - fault 3 as reported, and the month-chip version;
  - fault 4 as reported → Monday and Wednesday each lit, no Tuesday line, Refuse on Wednesday refuses Wednesday only;
  - fault 5, both original two-trip journeys → "Approved" Tuesday lit; "Refused" Tuesday lit, nothing on Wednesday;
  - fault 7 → three one-day lines;
  - read-14 "Approve all then Undo, Redo at bar, Undo on grid" → two approvals, then two pending;
  - a period switched away and back at the bar after a change → no old line outlined;
  - a person window's leave line used as the way to the grid, then a change, then Back → the earlier opened line is not outlined;
  - "Decide it in Approvals ›" pressed from the slim bar after a change → that request is ringed;
  - scroll: far down a long list at 360, 402 and desktop, change, Back → the outlined line, its name and dates in view.
- Keep green, unchanged (`m4page.test.tsx`): "grid approval replayed, refusing Tuesday keeps Wednesday working"; "Approve all with a middle attachment, split after replay" (both); the three "join in order … split, rejoin and open both papers"; "replay of a bridge decides only its date"; "Redo at the bar after Undo on the page keeps just the retyped approval"; "two halves replayed at the bar leave no stale line"; "a round trip between periods at the bar ends the old visit"; "changing dates ends the visit…"; every D4013 test; D4006's tests in `ui/msq-guard-discard-warswitch.test.tsx`; the OIL tracker over Approvals (D1506); `e2e/leavewar.spec.ts` "on a PC the list keeps its own place across 'Back to Approvals', the decided line still lit" — the real-browser proof that a look ends nothing.
- Rewrite, red first, only if Q3 is answered (1): "a grid decision inside one run greys only its day" (both); the refused case of "Back before undoing grid … still allows the original approval on return"; "grid decision stays grey beside a visit approval through Undo and Redo"; "a grid split keeps the visit's two surviving approvals live"; "approved here, put back to a bid on the grid: ONE line…"; "refused here, its bid then deleted on the grid…".

**Step 6 — records, reads, walk.** `ui-contracts.md`, the Leave War page's lines for D1421 and D1467 and the new rulings (a fresh Fable writes them — leave and saved data), the comments in `ApprovalsPage.tsx` and `lwnav.ts`, the backlog item, and a new backlog item for finding 4. Walk at 360 and 402 phones, a narrow desktop and a desktop at 125%.

**If he answers Q1 with B:** step 5 loses the "did a bid or leave change" test; every Back takes the fresh path. **With A:** as the first plan said — one re-read of every remembered line by day and hours; expect more rounds.

## (c) Questions for him

The same starting scene for all: Saber (admin) is on Approvals. He has approved Ranger (lit "Approved") and refused Blade (lit "Refused"). He taps Hex's dates; the grid opens with the slim "Back to Approvals" bar.

**Q1 — What does Back do to the list?** Happens many times a visit: he checks the grid before deciding.
- A, as today: Ranger and Blade always stay lit, whatever he did on the grid. This is the part that broke in rounds 10 to 14.
- B: Back always starts the list afresh. Even after only a look, Ranger's and Blade's lines are gone.
- C, recommended: if he changed nothing, the list is exactly as he left it. If he changed something on the grid, the list starts afresh as after an Undo: Ranger's and Blade's lines leave, and what he changed is shown as it now stands, outlined in blue.
- Changes the reading under D1421 that the lit lines always survive Back.

**Q2 — (only if C) What counts as "changed something"?**
- Example: with the slim bar up he types a Required figure for March, reads the bell and presses "Mark all read", then Back.
- (1) Recommended: only a change to a bid or to a leave — placed, approved, refused, moved, deleted, or an Undo or Redo of one. Here Ranger and Blade stay lit.
- (2) Any saved change on the grid. Here the Required figure ends the visit and their lines leave.
- Either way, reading the bell or My leave never counts, and an Undo followed by a Redo counts as a change.

**Q3 — After a change, how does Back show what he changed?**
- Example 1: he approves Hex on the grid, presses Back.
  - (1) Recommended: Hex's line is lit "Approved", outlined in blue, Refuse working — one tap changes his mind (D1428).
  - (2) As D1467 has it today: Hex's line is grey, "Already approved by Saber", both buttons off.
- Example 2: he had approved Hex on Approvals, taps Hex's dates, presses Undo then Redo on the grid, then Back.
  - (1) Hex lit "Approved", buttons working.
  - (2) Hex grey, "Already approved by Saber", buttons dead — the very screen reported as fault 3. Avoiding that under (2) needs the app to remember which decisions were "his own from the list", the fragile part this round removes.
- (1) changes D1467's reading for a decision made on the grid during the visit. One limit either way: where an old refused bid of his still sits on the same hours, the press is refused with its reason, as it is today.

**Q4 — Which days does a returned line cover?**
- Example: Ranger already has approved LL on Monday and Wednesday. Tuesday's LL is pending. Saber taps Tuesday's dates, approves it on the grid (the three days become one leave), presses Back.
- (1) Recommended: the line reads "Tue 10 Feb", lit. Refuse puts back Tuesday only. The whole leave is still changed from the grid's "All 3 days".
- (2) The line reads "Mon 9 – Wed 11 Feb". One tap on Refuse puts back all three days, two of which he never opened.

**Q5 — Approving an old refusal while another bid waits on the same hours.**
- Example: Ranger's LL on Tuesday was refused. He then bid OL for the same day, pending. Saber presses Approve on the refused LL.
- (1) Recommended: refused, in red: "Tue 10 Feb holds another bid at that time — decide it first". In the day's list and the bid window that Approve is greyed, as it is when a medical holds the day (D1544).
- (2) The same refusal on the press, but the windows' Approve stays pressable.
- (3) As today: LL becomes approved with the OL still pending on the same hours (fault 1).

**Q6 — "Approve 2 — tap again", then a look at the grid.**
- Example: two requests pending. Saber taps Approve all once (amber, "Approve 2 — tap again"), taps a request's dates, only looks, presses Back.
- (1) Recommended: the button is back to "Approve all 2"; he taps twice again.
- (2) Still "Approve 2 — tap again"; one tap approves both.

Not put to him, told in the report: the grey line's figures (finding 12); the old-refusal block (finding 4), filed.

---

# Rule wording read — D4026

One read, each line adjusted where needed. I wrote none of these lines.

## (i) Each line

**A — the full row.** Adjust. His words give four steps and say "blind" for steps 2 and 4 only; "rounds 13-14", "blind" for Fable's review, "round 15" and the end date are the agent's. Adjusted rule cell:

> **For the rest of the Leave War Undo landing job ([LW-UNDO-LANDING-GAPS]): a fresh Fable helper reviews and writes the redesign plan; Astra and a fresh Opus check the plan blind; this chat builds it on Opus; Astra and a different fresh Fable helper read the finished code blind.** The agent's readings: Fable's review is of fix rounds 13-14 and is blind; "it" is fix round 15, and Opus builds any later fix round of this job too, each read the same way; every seat he did not name follows the standing rules — rule lines and words by D3473, the walk's scenarios by Astra and a fresh Fable (D2443), the walk by Sonnet with Astra beside it (D4001), a product choice the plan raises put to him with pictures before the build (D754, D853); it is a one-off, ending when the job merges live. For this job only it sets aside D2233 (a fault come back is Fable's to fix) and D3941 (Fable keeps high-risk work): Opus builds. Replaces D4025: round 14's Astra-only seats are done, and its Fable review on a fault come back is step one here.

("Restates D4025 in full" is changed to "Replaces" — see (ii): it does not carry all of it.)

**C — the two narrowing marks.** Keep both.

**D — the lines.**
- `how-we-work.md` line 42: keep (the citation only).
- `how-we-work.md` line 53: keep (the citation only).
- `how-we-work.md` line 55: adjust — "each blind" covered the plan's writing and the build, which he did not say. 502 characters:

> - Of that section: Fable reviews what it has not yet read of that build, first how the kinds of sign-in work together — who may edit, who only view, whether each is guarded [D2259]; three one-offs hold for their own job only, each opened there first — Talon's rehearsal 2, the amendment look's check, and the Leave War Undo landing from round 15: a fresh Fable writes the plan, Astra and a fresh Opus check it blind, Opus builds, Astra and another fresh Fable read the code blind [D3422, D3070, D4026].

- `how-we-work-when-needed.md` line 87: keep.
- `how-we-work-when-needed.md` line 94: adjust — mark the readings:

> - One-off, the Leave War Undo landing ([LW-UNDO-LANDING-GAPS]) from fix round 15: a fresh Fable helper reviews and writes the redesign plan; Astra and a fresh Opus check the plan blind; the chat builds it on Opus; Astra and a different fresh Fable helper read the finished code blind. The agent's readings: Fable's review is of rounds 13-14, blind; every other seat follows the standing rules — rule lines and words by D3473, the walk's scenarios by Astra and a fresh Fable, the walk by Sonnet with Astra beside it, a product choice the plan raises put to him with pictures before the build; it ends when the job merges live. For this job only D2233 and D3941 are set aside: Opus builds [D4026].

- `OUTSTANDING.md` line 459: adjust lightly:

> **His D4026 (14 Dec 26, chat 396, replaces D4025) — who does the rest of this job, from round 15:** a fresh Fable helper reviews and writes the redesign plan; Astra and a fresh Opus check the plan blind; chat 396 builds it on Opus; Astra and a different fresh Fable helper read the finished code blind. The agent's readings: the review is of rounds 13-14, blind; every other seat follows the standing rules (rule lines by D3473; scenarios by Astra and a fresh Fable; the walk by Sonnet with Astra); it ends when the job merges live.

## (ii) The replaced pair — does D4026 carry what D4025 still required?

Carried or spent: Astra's every-seat rule for rounds 13-14 (done); the Fable review once a round-14 fault came back (now step one); chat 395 past 98% weekly (spent with D4024); the one-off's end at merge live.

**Lost — three things:**
1. **His instruction to look further.** D4025, in his words: the fix "will also try to find out things to fix and not just isolated to these issues. Think further if this fix might cause more issues." D4026 does not ask round 15's builder or readers to look beyond the listed faults or to think through what the fix could break. The job is not done, so this still applies. Suggested addition to the row, marked as the agent's reading: "his D4025 instruction — look beyond the listed faults, and think through what the fix could break — holds for round 15's plan, build and reads."
2. **What happens if a fault comes back again.** D4277 and D4025 both said: a fault the round meant to close, come back, gets a fresh Fable review, blind, before the next fix. D4026 sets D2233 aside and names no step for a fault round 15 meant to close coming back. Until he says, the row should state the reading it rests on (for example: a fresh Fable reviews before the next fix, as before, Opus then building it) or put it to him.
3. **Rounds 13-14's own re-walk.** D4025's scope included their re-walk and records. Round 15 replaces that code, so the walk now belongs to round 15; the row should say so in a few words, so no one reads a walk as still owed for round 14.

Because of 1 and 2, "Restates D4025 in full" is not true as written; the adjusted row above says "Replaces", and the fresh reader's check of this pair should pass only once 1 and 2 are added or put to him.