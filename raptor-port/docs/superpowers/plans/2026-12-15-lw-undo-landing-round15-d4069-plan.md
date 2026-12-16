# Round 15 plan, as it stands after his answers of 15 Dec 26 (D4069, D4090–D4094, D4096–D4098)

For [LW-UNDO-LANDING-GAPS], fix round 15. Written by a fresh Fable helper for chat 409. Read-only work: no code changed, no test run.

**This is the plan to build from. The builder need not open the older plans.**

- **Carried forward, restated here:** from `2026-12-14-…-d4036-plan-revised.md` — what leaves the Approvals page (§7), the slide and the guard (§8), the test lists (§9). From `2026-12-15-…-d4061-plan-revised.md` — the two seats and the helper (§1), the permission rule, the bell table, the build order.
- **Replaced by this plan:** the D4061 plan's §2 "The cut" (now the whole refused bid, D4069), its §3 case 4 and both follow-ons (D4093), its step 1g's "subject to Q3" (answered), its §4 open parts, and all of its §6. The D4036 plan's §6 questions are all answered (D4062, D4091–D4096).
- **Revised 15 Dec 26 after two blind reads** (a fresh Opus, 7 findings; Astra, 9 findings). All sixteen are taken; each was checked in the code first. Where they changed the plan it says "(read: Opus n)" or "(read: Astra n)".
- **Who:** Opus hosts, GPT-6.3 Astra builds every step (D4067). A different fresh Fable, a fresh Opus and a separate Astra session read the finished code blind. Rule lines are Astra's (D4037). The app's new words go to a fresh Fable at the build (D2441) — **except the bid window's note**, whose words are Astra's, reviewed by a fresh Astra, for his approval (D4110).
- **"Live" leave** in this plan means: a request on the war that is not refused (pending or acknowledged — as `engine/warrecs.ts` `liveRequestsOn` reads it), or leave read from the Inputs. A war record is never "approved": approved leave lives on the Inputs page. (read: Opus 5)
- Paths are under `raptor-port/src/` unless said. Line numbers were right on 15 Dec 26 on `claude/msq-s1-guard-340`; find the function by name if they have moved.
- **Not a finding (D56):** a problem that lives only in data already stored, where the code is right going forward. The store is demo data. Put this in every reader's brief.

The scene used throughout: Ranger (member) has a refused LL on Tue 10 Feb. Saber and Hex are admins.

---

## 1. The rule, and where it is built

### The rule (D4061 as D4069 narrowed it, D4090, D4097)

1. When leave of a man comes to rest on a day, every refused bid **of that same man** on **that day** whose hours overlap the new leave's hours is removed **whole**. A half day of new leave removes a refused whole day.
2. Each day is judged alone. A refused Mon–Wed leave under a new Tuesday bid loses Tuesday only. Monday and Wednesday stay refused, each with its remark and files.
3. Where the hours do not overlap, both stay: a refused AM and a new PM.
4. Hours are real hours. A leave with set hours 10:00–14:00 overlaps both halves, so it removes a refused AM and a refused PM. (Set hours are typed only on the Inputs page; the bid windows have Whole day, AM and PM.)
5. It happens in the same step, with one tap. No second tap, no confirm, even where the refused bid has a remark or a Document.
6. It happens by every door and whoever places the leave (§1 table).
7. It happens even when the new bid lands **pending** because the war cannot approve it — a Delete posting's date, a locked week, any other reason the approve door gives (D4090; the wider "any reason" is the agent's reading, §6).
8. A request the war **refuses at the door**, so nothing is placed, removes nothing.
9. A medical removes nothing. The refused bid stays whole, with Approve greyed where the two overlap (D1544, built).
10. A course, an overseas duty, an Other, an Attach and an OIL award remove nothing: they are not leave.
11. The new request takes none of the refused bid's remark or files (D4097 Q3).
12. One Undo takes the new leave away and puts the refused bid back whole, remark and files with it. Redo does both again.
13. His bell keeps its "refused" line. Nobody gets a bell line for the removal. The change history records it (§3).

### One helper, two seats

Leave lives in two kinds of record, so there are two seats. Both call one helper, so they can never disagree. The note (§4) asks the same helper.

- **Helper** — new, in `leavewar/engine/warrecs.ts`: `settleRefused(before, list)`, pure.
  - A request in `list` that is newly live (not refused: pending or acknowledged) removes whole every **other** refused request in `list` whose hours overlap it.
  - A request newly **refused** removes whole an older refused request it overlaps, by the same test. This replaces `decideRequest`'s `older` branch (`state/store.ts` ~4551), which compares halves only.
  - It never changes a record it keeps. It never mutates `before`.
  - It returns the new list and the list of what it removed (for the bell, the history and the note).
  - A second pure function, `wouldClear(list, wins)`, answers "which refused requests would leave of these hours remove?" for the note and for the permission gate. It uses the same overlap test.
- **Seat A** — `state/store.ts` `putList` (~3417): every write of a day's request list on the war.
- **Seat B** — `leavewar/inputgate.ts` `apply` (~395), run whether or not `inDoor()`:
  - leave only, never a medical;
  - only for hours his leave covers after the write and did not cover before, per man and date. Work this out from the snapshot's claim keys through `contribsOfInput` / `winsOf`, overnight tails included. A leave whose hours did not change on a day removes nothing on that day;
  - skips a day `notThisWarsDay` reports (a day now another squadron's: the war's door would refuse the Undo's put-back, `sync.ts` `warDayRefusal` ~4000);
  - **never counts the very request the approve door is approving** (read: Astra 5). `sync.ts` `doorApprove` writes the approved leave to the Inputs before it drops the request, and a refused bid can be approved directly (D1544). So the door hands Seat B the ids it is about to drop, and Seat B leaves them alone. Approving a refused bid is an approval: the usual "LL approved" bell line, its own remark and files carried onto the leave as today, no replacement line in "Changes";
  - writes no notice record, no `noteReplacedBid`, nothing into `gateCuts`.
- **Undo and Redo pass neither seat.** `applyLwRecord` (`state/store.ts` ~1589) uses `withList` and restores images. Do not route it through `putList`. What keeps a restore from leaving two answers on the same hours is the check of §5, not the seats.

| Door | Where | Seat |
|---|---|---|
| One-day bid window, drag window, "Pick a range", a half widened to a whole day, a leave re-typed | `ui/BidPicker.tsx` / `ui/SelectSheet.tsx` → `setCell` (~3603), `setCellRange`, `setCells` | A |
| Auto-approve (leave an admin places approved) | `placeApproved` (~4019) | A, at the bid — so it holds when the approval is then refused (rule 7) |
| Move or drag of a bid (a moved refused bid lands pending) | `moveRecords` (~6386) | A |
| Move or drag of approved leave | `sync.ts` `doorMoveApproved` (~1077) | B |
| Leave filed or changed on the Inputs page | the inputs door → `apply` | B, plus the permission gate (step 1b) |
| Approved leave put back to pending or refused | `sync.ts` `doorDecideApproved` → `lwEditLists` | A |
| Approve of a pending bid | `doorApprove` (~727) | B sees the new leave; nothing refused can overlap it by then |
| Approve of a **refused** bid (the one-day window, the whole-leave window, the drag window) | `doorApprove` | None for that bid itself — B is told its id and skips it. An approval, not a replacement |
| Medical, course, overseas duty, Other, Attach, Grant OIL | — | None |
| The day window's cards; a member's approved leave back to pending | Built on no branch (D3027) | Their build passes the same seats |

### What must NOT change

- `src/engine/` (the schedule's rules engine). Nothing there is touched.
- The eight leave buttons' size and place; any button's size (D487).
- D1544's greyed Approve, D3038's skipped leave day in a picked range, D1263 (a member's Undo never puts a **live** bid back on a closed day).
- The existing notice for a **pending** bid replaced by an Inputs filing ("This replaces your LL bid", `inputgate.ts` rule 3, D2957 unbuilt). Only refused bids are new here.
- A change he makes to the refused bid in its own card stays as built (D4061 reading 9).
- The top bar's Undo button and the generic words every other page's Undo uses.
- The slim Approvals bar on the grid. `[LW-SLIMBAR-HIDES-MOVE]` is a separate item.

---

## 2. What is saved

- The `lw.cell` change for `<war>:<person>:<date>`.
- The row `rec:<war>:<recId>` of each removed refused bid is deleted. (No row is rewritten with a half code any more: nothing is cut to a half.)
- The new request's row, or the `inputs` row.
- No new field, no new record kind.
- `docs/data-schema.md` §World 2 and `docs/data-model.md` get the rule sentence; `data-model.md` §11 gets the permission change (step 1b).
- A removed bid's documents are never deleted from the document store: the Undo image needs them.

---

## 3. What each screen shows after a replacement (D4098)

- **The grid:** only the new leave on that day. The grey struck box is gone.
- **His leave list** (the person window, My leave): only the new leave, in its state. No crossed-out line, no "Replaced" line.
- **"Changes"** (the change history): one line for each day a refused bid was replaced. It never reads "deleted", "kind changed" or "bid taken away".
  - The wording reviewed under D4127 is `LL 10 Feb: refused bid replaced by new leave`. When new leave replaces two separate half-day bids, the one line reads `*LL / OL* 10 Feb: refused bids replaced by new leave`.
  - The agent's reading (§6): the door's own line (the new bid placed, the leave moved) stays as today, and the replacement line is added to it.
  - The line never carries the struck-out mark (`fld: 'deleted'` in `state/changelines.ts`), which his person window would draw as a crossed-out entry. (read: Opus 4)
- **His bell:** the old "refused" line stays. The removal sends nothing.
- **The bell lines each door already sends stay exactly as today:** a Move of a bid "bid moved", a Move of approved leave "moved", Auto-approve "added and approved" (D1422), an approval "LL approved". An admin's own deliberate Delete of a refused bid still says "LL bid deleted".
- **The war:** no passing note, no amber "!" for the removal. The bid window's note before he bids is §4.

---

**The refused bid named in the Placed / Refused line (his D4113, 15 Dec 26 — look only).** The bid window's line names the refused bid's leave — "Refused LL · Saber · Mon 5 Jan, 09:15" — so the window says what was refused whether or not the note shows; the words as he approves them on the note's mock-up page; built in step 5 with the note; a browser test names D4113. **Narrowed by his D4114:** every Placed / Decided line in the bid window starts with its leave, and its half where the day holds two — "LL (AM) · Placed Ranger · Mon 5 Jan, 09:15 · Approved Saber · Thu 8 Jan, 08:40"; a refused one "LL · Placed Ranger · … · Refused Saber · …"; the tap list, whose lines already name their leave, left as it is (the agent's reading); a browser test names D4114.

**His answers of 15 Dec 26 evening (look only):** D4118 — the mock-up page as drawn (version 1797329549-ddc9) is approved and is step 5's drawing of record; D4119 — a half-day entry's Placed line shows its half ("LL (PM) · Placed …") even when it is the day's only entry; D4120 — the several-people window shows one line per picked person with a refused bid, his name first ("Ranger · LL · Placed Ranger · … · Refused Saber · …"), none for the others. Browser tests name each.

## 4. The one-line note in the bid window (D4069, D4110)

**Its words and look are not in this plan.** They come from the mock-up Astra drew on the real bid window, reviewed by a fresh Astra session (D4110). **He approved it as drawn (D4118, 15 Dec 26):** the drawing of record is `docs/mock/2026-12-15-lw-refused-note/` (its `README.md` says which pictures to build from). The drawing check runs against it at both sizes (D1494).

What the plan fixes is when the note shows. The builder takes the rule from `wouldClear` (§1), so the note and the write can never disagree.

**Where it stands (his D4184, 15 Dec 26 — look only).** On a line of its own directly above the Duration row (Whole day · AM · PM · Pick a range). No room is kept for it: with no note the window is exactly today's. The window stands on the screen's foot and grows upward (D2030), so when the note appears, goes or changes length the Duration row, the leave buttons and everything below them never move; only what is above it moves. This replaces the two-line room of the first mock-up. **His D4115 (15 Dec 26, look only): the refused bid's remarks and files, read only, on one quiet line under the Placed / Refused line** — its remark in quotes and a paperclip with the count opening its files — and the Remarks box and the Document button below the new bid's, empty, the till-box as on any new bid; what he types or attaches goes with the new bid, before or after the tap (today a refused bid's typed words ride into the new bid from its own box: that box is now the new bid's); a browser test names D4115.

**His D4116 (15 Dec 26, look only): several people picked, the note names only those whose refused bid goes** ("Placing leave replaces Ranger's refused LL"), nothing of the others; a browser test names D4116.

**His D4112 (15 Dec 26): when the same tap also takes a balance below zero, the one combined line (D2994) takes the note's place above the Duration row (7A)** — nothing below it moves; on a day with no refused bid the below-zero line stays above the leave buttons, as today. A browser test names D4184 and measures 0 px for the Duration row and the leave buttons as the note comes and goes.

**Only days the leave can really reach count** (read: Astra 7). Before asking `wouldClear`, drop every day the write itself would skip, by the same per-day checks `setCellRange` / `setCells` use: a day holding leave or a medical the war will not place leave over (D3038), a day not his to change, a day now another squadron's. One store question does both — for example `refusedToClear(cells, portion)` in `state/store.ts` — and both windows ask it. The note must never promise a replacement that will not happen.

**The note shows, before he taps a leave button, when a tap would remove a refused bid:**
- the one-day window on a day holding his refused bid, for the Duration now lit (Whole day, AM or PM);
- the same window after "Pick a range", when any day of the range holds one;
- the whole-leave window ("All n days" or the day tapped) when a re-type or a widened half would land on one;
- the drag window, for any picked day of any picked man (an admin may pick several people);
- the window opened on the refused bid itself — bidding again there replaces it;
- an admin's window for another man, Auto-approve on or off, including where the bid will land pending (D4090).

**No note:**
- a drag or Move on the grid — there is no window (his ruling). It still removes the refused bid;
- a medical — it removes nothing, and is not filed from this window;
- a half that does not clash — refused AM, PM lit;
- a range whose only refused bid sits on a day the range will skip — Tuesday holds approved AM leave and a refused PM; a whole-day range skips Tuesday, so nothing there is replaced;
- CSE, OD, the ⋯ (Other, Attach) and Grant OIL — they remove nothing. The note's words must read as about leave only;
- another man's refused bid — never touched;
- a window with no leave buttons (a member's closed day, a held day);
- the Inputs page's own leave window — the agent's reading: D4069 names the bid window only (§6).

**The note is not a question.** It never asks for a second tap and never changes what the first tap does.

**It follows the window.** It appears and goes as he changes Duration, the range, or "All n days" / the day tapped.

**How it stands with the below-zero line.** Today the amber line above the leave buttons (`note`, `noteAt === 'leave'`, `BidPicker.tsx` ~1023; `SelectSheet.tsx` ~515) shows the below-zero ask after the first tap: "That takes Ranger to −1 LVE. Tap the same leave again to go ahead." The rule for the build:
- The note uses the same place and the same amber line. It is drawn from the window's state, not from the `note` text a press sets.
- When a first tap raises the below-zero ask, **one** amber line says both things (as D2994 rules for the day window). The second tap does everything. Never more than two taps, and the note alone never adds one.
- When a press is refused (`cellProblem`, a held half), the refusal's sentence takes the line. Nothing was placed, so nothing was removed.
- The leave button under his finger must not move when the line changes (D2031). The mock-up shows how the room is kept.
- The combined line's words are the mock-up's. If the approved picture does not show the combined line, the host asks for it before step 5 is built.

---

## 5. Undo (D4093)

**His ruling:** Hex deletes Ranger's refused LL. Ranger then files OL for that day on the Inputs page; it lands approved. Hex presses Undo. The Undo is **refused**. The OL stays alone. A line says who filed leave there since. Ranger's bell and the change history keep the refusal.

After Astra’s wording review (D4127), the line for the example he saw reads "Ranger added leave for Tue 10 Feb after your action — it can’t be undone now."

**Why new code is needed.** With the refused bid already deleted, Ranger's filing changes no war record. So the Undo's existing "someone changed the same thing" check (`undo/timeline.ts` `outOfBandConflict` ~880) sees nothing, and today the refused bid would come back under the OL.

**What to build — one rule, both ways round (the agent's reading widens his case to it, §6).** Work out the complete result of the Undo or Redo for each man and day the step touches. The step is refused whole when, in that result, a refused bid of a man and live leave of the same man would overlap on a day, and they do not overlap now.

- **Way 1 — his case:** the step would put a refused bid back under leave that now stands there.
- **Way 2 — the mirror (read: Opus 2, Astra 1):** the step would put leave back over a refused bid that now stands there. Checked in the code: a restore of an Inputs leave runs only `inputgate.ts` `vetRestore`, and for `engine/dayview.ts` `forbiddenPair` a refused request clashes with nothing, so today the leave would come back beside the refusal.
  - Example: Saber deletes Ranger's approved OL for Tue 10 Feb on the Inputs page (or moves it off Tuesday on the grid). Ranger bids LL for Tuesday; Hex refuses it. Saber presses Undo. Refused: the refused LL stays alone, and the line says Hex refused a bid there since.
  - Reachable by one man too: Ranger files OL on Inputs, deletes it, bids LL, Hex refuses it. Ranger's first Undo is refused ("Hex changed this…") and passed over; his next would restore the OL over the refusal. Refused by this rule.
- An ordinary replacement is untouched: the man's Undo of his own new leave takes it away and restores the refused bid in the same step, so the result holds no overlap.
- **Who the line names (read: Astra 6).** The person whose change brought the leave onto those hours (way 1), or who refused the bid (way 2, its `decidedBy`). Not the request's `placedBy` and not an input's `by`: a moved bid keeps its first placer's name, and approved leave keeps its approver's. Find the command from the change stream, as `timeline.ts` `outOfBandWords` already finds "the newest command that wrote the record and made that change" — here, the newest command that changed that leave's days or hours onto this day. A later edit of its remark only does not count. Where no one can be established, the line reads "Leave was added for Tue 10 Feb after your action — it can’t be undone now."
- For approval of the pending bid, the line reads "Saber approved the bid for Tue 10 Feb after your action — it can’t be undone now." or "The bid was approved for Tue 10 Feb after your action — it can’t be undone now."
- For way 2, the line reads "Hex refused a bid for Tue 10 Feb after your action — it can’t be undone now." or "A bid was refused for Tue 10 Feb after your action — it can’t be undone now."
- It is said once and then passed over on the next press, as a change by someone else is today (a "sticky" refusal in `timeline.ts`). The builder's decision, told to him.
- Where the step is the man's own newest step, nothing changes: his Undo of his own new bid takes the bid away and restores the refused bid in one step (rule 12).
- Where a war bid by someone else stands there (Hex deletes refused A, Ranger bids B, Hex presses Undo), today's check already refuses with "Ranger changed this after your action…". Under D4093 this case says the D4093 line too, so every door reads the same.
- Seam: beside the war's restore check that `state/undo-wire.ts` installs (`setLwRestoreCheck(verifiedWarRestore)` ~1107), asked in `undoConflictOf` / `redoConflictOf` before the generic words. No other page's Undo words change.

**The two follow-ons in the D4061 plan are gone.** A refused bid never comes back beneath leave, so "extending that leave clears nothing" and "sending the AM back to refused leaves two halves" no longer arise.

**Also standing, from the D4061 plan:**
- A member's own Undo that puts back only the refused bid his step removed, and no live bid, passes even if the day has closed since (`verifiedWarRestore` ~768 vouches for it). D1263 stands for a live bid. D1263's rule sentence says "a bid of his", not "a live bid" — his question then was about a pending bid — so this is the agent's reading, told to him (§6 item 11; read: Opus 3).
- Redo of a Move onto a Delete posting's day: the refused bid the Move removed is not counted as a request taken (`state/person-delete.ts` `replaysApproval`). **Only a proven Move is exempt** (read: Astra 8). The same function must go on refusing a real approval of a refused bid — one step that approves his refused morning and sends his approved afternoon back to pending nets nothing, and its Redo is refused today (the `[LW-DELETED-REDO-NETSUM]` branch). Task 1g says how.
- The Undo landing on Approvals picks a restored **pending** request first, then today's fallback (`state/undo-wire.ts` ~153–170). An Undo that restores only a refusal outlines nothing.

---

## 6. Answered, told, and still open

### Answered — each one line

| Round 15's question | His answer | Ruling |
|---|---|---|
| Q1 Any leave landing there, or only a new bid? | Every door, whoever places it | D4097 |
| Q2 A medical over the refusal | The refusal stays whole; Approve greyed where they overlap | D4097 |
| Q3 Does the new request take the remark and file? | No. It starts clean; Undo restores the refused bid with both | D4097 |
| Q3 (his own) Cut the part, or the whole day? | The whole refused bid for that day, at once, with a one-line note first | D4069 |
| Q4 A refused leave of several days | Only the day the new leave lands on | D4069 |
| Q5 The bid lands pending (Delete posting) | It still replaces the refusal at once | D4090 |
| Q6 "Changes" and his leave list | One line in "Changes" a day; his list shows only the new leave | D4098 |
| Q7 A phone month that empties another way | Its button stays, dimmed | D4091 |
| Q8 Back after a new bid; after a move to another period | New bid: "All", outlined, in view. Other period: his month stays, the link shows it | D4092 |
| Q9 Undo of a deleted refusal after leave was filed | The Undo is refused; a line says who | D4093 |
| Q10 Back after changing kind or half | "All", the changed request outlined and in view | D4094 |
| Q11 Approvals opened on an empty period | "Nothing pending in <period>." at once, with the links | D4096 |
| The note's mock-up | Astra draws it, a fresh Astra reviews, no Fable | D4110 |
| The earlier page (note, slide, guard, grid decisions, arming, chip, card) | All as recommended | D4062 |

### To tell him — the builder's decisions and the agent's readings

Each is built as written unless he says otherwise. None needs his answer before the build starts.

1. **D4090, wider.** The ruling's case is a Delete posting. Built for every reason the war cannot approve on landing (a locked week, the others the approve door names). Its row marks this "not yet checked with him". Recommended: confirm as read — the pending bid is real leave on those hours either way.
2. **D4093, wider, both ways round.** His case is an admin's Undo of a delete. Built as one rule: no Undo or Redo leaves a refused bid and leave of the same man on the same hours — neither a refused bid put back under leave that now stands, nor leave put back over a refused bid that now stands (§5). Example of the second: Saber deletes Ranger's approved OL for Tue 10 Feb. Ranger bids LL and Hex refuses it. Saber's Undo is refused with "Hex refused a bid for Tue 10 Feb after your action — it can’t be undone now." The other reading: the leave comes back and clears Hex's refusal, as new leave would. Recommended: refuse — it is what he chose in D4093 and what D148 says of a change by someone else, and an Undo that silently wiped Hex's decision would surprise both admins.
3. **The Undo refusal is said once**, then that step is passed over, as for any change by someone else.
4. **"Changes":** the door's own line stays and the replacement line is added (§3).
5. **No note on the Inputs page's leave window** (§4). Recommended: leave it; D4069 names the bid window, and the Inputs window is a separate design.
6. **A newer refusal over an older refused bid** removes the older one whole, by the same test.
7. **Only hours the leave newly covers** remove a refused bid. Saving an Inputs leave with its dates unchanged removes nothing.
8. **A day now another squadron's** is never cleared in the old squadron's war.
9. **After bidding closes a member can make a refusal leave the grid** by filing leave on the Inputs page and removing it (he was told with Q1). His bell and "Changes" keep it.
10. **An admin's deliberate Delete of a refused bid** keeps its bell line.
11. **His own Undo restores a refused bid his step removed even if the day has closed since; never a live bid (D1263).** The agent's reading of "one Undo restores the bid" beside D1263's "never puts a bid of his back". Recommended: as read — a refused bid is history, not a request on a closed day.
12. **The Undo refusal names whoever made the change that brought the leave there** (or who refused the bid), never just the first placer. Where the app cannot tell, the line names nobody.
13. **Approving a refused bid directly** stays an approval: the usual bell line, its own remark and files kept, no replacement line.
14. **"Approve all", armed, is cancelled when anyone changes a request it covers** — its dates, kind or half — even if the change is then reversed (§7).
15. **On a refused bid's day, what he types or attaches in the window is held until he acts** (task 1f): bid, and it goes on the new bid only; close without bidding, and it is saved onto the refused bid as today.
16. From D4062, already told: 0.6 s; the whole moved line ignored; a double tap on "Approve all" approves nothing; a cancelled "Approve all" starts again; keyboard focus after a keyboard press; no screen-reader words; the note's Undo takes only its own decision.

### Still to ask — none before the build

His answers leave no product case open for steps 1–4. **The note's picture is approved (D4118, 15 Dec 26)**, the combined below-zero line and the drag window with several people both drawn (examples 7, 8a, 8b; Q7).

---

## 7. The Approvals page (D4036, D4062, D4091, D4092, D4094, D4096)

### The design

The list is `linesOfWar(war)`: **pending requests only**, drawn afresh from the records on every change. Nothing about a decided line is remembered. What the page still holds is view state: a refused press's red reason (by line key), the blue outline, the note, the guard's clock, and the rows of the last render.

### What leaves

**`leavewar/ui/ApprovalsPage.tsx`:**
- `rowsRef` as a remembered copy with its `restored` field, and the layout effect that merges into it. **Kept in its place:** a plain last-drawn ref, written in a layout effect, never merged, read by the ring-ask effect ("Decide it in Approvals ›", D1542) and by `apply`.
- The `visit` WeakMap and its four resets.
- The `onCommit` listener's first branch (`followDecision`, the displaced lines, `restoredVisitRows`).
- In `runs`: the `decisionRows` path and the `visitRows` merge. In `rows`: the stale skip. In `apply`: the row patching. In `press`: the toggle back to pending. In `targets`: the `r.lit ||` half.
- In `Line`: the `lit-*` and `stale` classes, `disabled={stale}`, `aria-pressed`, `decideLook(r.lit, …)`, the `s-a` / `s-r` box states, the words "Approved" and "Refused". `word()`'s hidden longer word stays, so no button changes width (D487).

**`leavewar/approvals.ts`:** `followDecision`, `restoredVisitRows`, `visitPieces`, `visitRows`, `decisionRows`, `currentLine`, `DecisionStep`, the `requests` helper, `ApprRow.lit`, the `'stale'` kind of `ApprRow.msg`. `figuresOf` keeps its pending-line work (tests call it: `m4ride.test.ts`, `m5a-readers.test.ts`); its decided-only branches go once `m4ride`'s decided-line test has its replacement.

**Elsewhere:** `sync.ts` `absencesInStep` (fix the description string in `engine/inputs-readers.test.ts` that names it); the export of `lineStale`; the `.appr-line.stale` rule and the decided look in `approvals.css`.

**Still has a job — do not remove:** `linesOfWar`, `pendingCount`, `pendingElsewhere`, `ownDays`, `figuresOf`; `store.ts` `decideRequests`, `decideWhy`, `staleWhy`, `decideRequest`, `leaveRunAt`; the Undo landing in `state/undo-wire.ts` and `lwnav.ts`; `listY` and `apprY`; `prev` / `openApprovals`; the "Pick dates…" click-taker.

### The rules of the page

- **A decision takes its line off at once.** The lines below slide up. A short note at the foot names it, with Undo.
- **The note** (D4062): at the foot of the screen, words left, Undo right. The list always keeps room under its last line, phone and desktop, so the note coming or going moves nothing.
  - Words: "Approved Ranger's LL · Thu 12 Feb" / "Refused …"; a half day adds AM or PM. After "Approve all": "Approved 3 bids"; part success: "Approved 2 of 3 bids". Written from the outcomes `decideRequests` returns, never from what disappeared.
  - It goes at his next tap that does something elsewhere, or after 6 seconds. An ignored tap leaves it and its timer alone.
  - It also goes on a change of period, squadron or signed-in person; when the page goes behind the grid or is left; when the OIL tracker or another window opens over the page. A scroll does not close it.
  - One note at a time. It names the newest decision; its Undo takes only that one.
  - No `role="status"`, no `aria-live` (D3071).
- **A grid decision** is off the list after Back (D4062). A run split by deciding its middle day shows the days still pending as their own lines.
- **Back after his own change on the grid** (D4092, D4094). While the page is behind the grid, collect the requests his own commands touch (the commit listener, his actor only). On Back, resolve them to today's lines, joins and splits included.
  - If any is pending **in this period** — a bid he added, moved, or changed in kind or half: filter "All", outline those lines, bring the first into view after the saved scroll is restored.
  - A bid he moved into **another period**: his month stays picked. The bid is off this list. The "+1 in JAN - DEC 27 ›" link shows where it went.
  - A look alone: dates and place kept.
  - Someone else's arrival changes nothing.
  - Every line is guarded for the split second on Back, by time alone. Nothing slides.
- **"Approve all"** (D1420, D4062): armed, it is cancelled for good at the first change to what it covers, and every time the page goes behind the grid — a look included. The approving tap is refused inside the split second after the arming tap.
  - From the code (`ApprovalsPage.tsx` ~327): `sig` is each line's key and its record ids, and `isArmed` only compares `armed` with `sig`. Two faults follow. A mismatch hides the confirmation but does not clear it, so the same lines coming back re-arm it. And a moved bid keeps its id, so a move changes nothing in `sig` (read: Astra 3): Saber arms for Ranger's Tuesday bid, Hex moves it to Wednesday, Saber's second tap approves Wednesday.
  - The build: `sig` carries, for every covered request, the person, the period, each date, the leave kind and the half. The first mismatch clears `armed` for good, even if the change is then reversed.
- **The phone's month chips** (D4062, D4091). Keep the set of months that emptied while he is on Approvals. Each keeps its chip in place, dimmed.
  - A month enters the set however its last pending request left: his decision, a withdrawal, a deletion by anyone, an Undo.
  - Stays through: a grid decision, a look-only Back, opening "Pick dates…" and cancelling.
  - Clears on: his press of a dates chip (the lit "All" too), a completed "Pick dates…", the switch to "All" on Back, a period or squadron change, leaving Approvals.
  - A request coming back gives the chip its ordinary look.
- **The empty period** (D4096): when the period in view has no pending request and another has, the card says "Nothing pending in JAN - DEC 26." (the period's own name) beside the link to each such period. At once on opening Approvals, and after the period's last decision. The lines for a filter that matches nothing and for nothing pending anywhere stay as built.
- **Red reasons:** a line's red reason is cleared when its dates or contents change. All are worked out again on Back after a trip that changed something. A success note never clears a blocked line's reason.
- **Undo or Redo pressed on Approvals** (D4013): the list starts afresh from the records. The step's request, if now pending, is outlined and in view, its figures as they stand. One left decided is not listed. Approvals still switches to the request's period when that is not in view (D4006) — for a Redo too, though the request is then not listed (told to him).

---

## 8. The slide and the guard

### How they measure

- Each line's place on screen is read **just before a change is written**: in `apply` before `decideRequests`, and in the commit listener for an Undo, a Redo or another person's change. The listener runs before the redraw.
- After the redraw the places are read again. A line whose place differs "moved": it slides from its old place (about 0.2 s) and is guarded for 0.6 s (the grid's own figure, `Matrix.tsx` `guardGrid`).
- Never measured while the page is behind the grid.
- No slide on Back, a change of dates, a period change or a squadron change.
- With reduced motion: no slide, the guard unchanged.
- The buttons look the same during the split second (D4062).

### What the guard covers

- The whole moved line: Approve, Refuse, its dates, its paperclip. Also a moved "Also since you last looked" line's dates.
- The button that takes keyboard focus by itself, moved or not.
- The note's Undo, for the split second after the note appears or changes.
- "Approve all"'s approving tap, after the arming tap.
- Every line when the page comes up from behind the grid, and after a press on the note.
- It is asked at the press's start and at its click. A press begun inside the guard is refused however late it lifts.
- A refused press is stopped whole: it opens nothing, closes nothing, and leaves the note and its timer alone.
- Lines that did not move stay pressable at once.
- A click the browser counts as a double is refused only within 32 px and one second of the press that changed the list. A later deliberate click goes through.

### The cases the tests must hold (each is a test in step 4)

1. Double tap on Approve decides one person, not the next.
2. A long press across the guard (down at 0.4 s, up at 0.9 s) decides nothing.
3. A mouse double-click decides one.
4. A second Enter decides nothing; a held key never decides. Focus moves only after a keyboard press and never scrolls the page; with no line left it goes to "All".
5. Deciding the last line at the foot: the line above does not land under the thumb unguarded.
6. Twins — "10 Feb AM" then "10 Feb PM" slides into its place: the slide and the note's "AM" are the sign.
7. A red reason that makes a line taller guards the lines below.
8. The note's Undo is guarded when it appears.
9. A double tap on the note's Undo: the second tap decides no line.
10. A press begun on one note's Undo and finished after another note replaced it does nothing.
11. Two quick decisions: one note, the newest.
12. The note's Undo takes only its own step (step 3). The note is retired before the Undo is tried. It also leaves when Undo's own state changes (`subscribeUndo`) and the next step is no longer its own.
13. Both Undo buttons: start on the note, finish the top bar first — the note press does nothing. A top-bar press finished after the note's Undo takes one further step, as that button always does. Tested, not changed.
14. A refused Undo: the app's own words once, the note gone.
15. A passing note arriving retires the decision note; the decision note takes a passing note down at once.
16. "Undid: …" never covers the restored line.
17. A refused press: the line stays with its reason, no note, no slide.
18. A command rolled back: no note, no bell line.
19. "Approve all", part success: the blocked line stays with its reason; one Undo restores only what went through.
20. "Approve all" double-tapped approves nothing. Armed, then a request arrives and leaves: one tap approves nothing.
21. "Back ▴" double-tapped decides nothing.

---

## 9. The build, test first

**Guards (read: Opus 6).** A test marked **(guard)** below already passes on today's code and must pass after: it holds a line the change must not cross. Write it first and see it pass; do not bend it to make it fail. Every other named test is written first and seen to fail.

**Saved state and Undo are tested apart (read: Astra 9).** Wherever a task says "reload, Undo, Redo": one test reopens the app and checks what was saved; a separate test runs Undo and Redo in the session that made the change. Undo does not survive a reload, so one test cannot do both.

**For every task:** the builder tests every task. A task marked "Review during the build: no" is done once its tests pass (D4082). Reviews during the build go only where a step is hard to undo or the rest depends on it (D4054). The finished code gets the three blind reads whatever is marked here (D4067).

### Step 0 — the test bed and three checks

- The test bed: `leavewar/m4list.test.tsx` — the Approvals page and the slim bar together, on a clock the tests step. Real-browser cases with the real page and top bar.
- Replacement tests written for every test under "Delete" and "Rewrite" (§9, end) before the old ones go.
- **The lists at the end of §9 are not complete (read: Astra 9; the names below are on Astra's word, not opened by the planner).** Before anything is removed, search the Leave War's unit and browser tests for every one that expects a decided line on Approvals, and add each to the lists. Known to be missing from them: an Undo that restores a pending February bid and a refused March bid; a Redo that shows an approved line with a working second tap; a Redo that shows a document on an approved line in Approvals. For each, keep its checks on the saved leave and its documents, check the decided leave through its own window, and expect only pending requests on Approvals. After step 2's removal run the whole Leave War suite; any test still failing for a decided line is rewritten by the same rule, never deleted without its saved-record half moved.
- Three checks, each answered in a line in the job's notes: can the "Answer OIL" bar stand on the Leave War (if so the note stands above it); where "Discard what you typed?" is anchored for a press on the note; every window that can open over Approvals.
- **Review during the build: no** — tests only; nothing ships from it.

### Step 1 — the landing rule. Changes saved data and a permissions gate.

**This step keeps its security read (D1411):** an extra fresh reader looking only for holes in the gate of 1b, after 1c, before step 2 starts.

**Failing tests first, for the whole step:** the exact permission; a closed-day Undo and Redo; the posting Redo; another squadron's day; remark and Document; the two-admin journeys of §5.

**1a — the helper.** `settleRefused` and `wouldClear` in `engine/warrecs.ts`.
- Tests, `leavewar/engine/warrecs.test.ts` (or the file that holds `listProblem`'s tests). Each proves what the grid would show:
  - refused whole day, new AM → the refused bid gone whole (not a refused PM left);
  - refused AM, new AM → gone; refused AM, new whole day → gone; refused whole day, new whole day → gone;
  - refused AM, new PM → both stay;
  - refused AM and a separate refused PM, new AM → only the AM goes;
  - set hours 10:00–14:00 over a refused AM and a refused PM → both go; 13:00–15:00 over a refused AM → it stays;
  - an overnight tail overlaps the next day's refused bid only in its real hours;
  - a newer refusal over an older one → the older goes whole;
  - kept records keep id, place, remark, files and stamps; `before` is untouched;
  - `listProblem` is null on every result.
- **Review during the build: yes, with 1b** — both seats, the gate and the note stand on it.

**1b — the permission gate.** `state/perms.ts` (the `lw.cell` case, ~1251–1286 and ~5397–5416), with `docs/data-model.md` §11 in the same change (D200).
- On a closed day a member's command may remove a refused request of **his own** only where leave that this same command adds overlaps it on that date. The gate works this out itself from the command's own changes (person, squadron, period, date, real hours), through a probe `sync.ts` installs, using `wouldClear`.
- **The two allowances are judged together, in this order (read: Opus 1, Astra 4).** Today the closed-day rule (`perms.ts` ~5413) passes a list only if `onlyTakesPending` or `onlyChangesWords` holds; a refused record taken fails both. A whole-day OL filed on Inputs over a pending AM and a refused PM changes the day's list twice in one command — the existing rule takes the pending AM (`inputgate.ts` `replaceClashingBids`), Seat B takes the refused PM — so neither check alone passes it, and the filing would roll back, against D1166.
  1. Start from the list before. Take off the refused requests `wouldClear` names for the leave this command adds on that date. Call it the lawful base.
  2. Judge the proposed list **from the lawful base** by today's closed-day rules, unchanged: his own pending bids taken, a whole-day bid narrowed to a half (`narrowed`), words only (`onlyChangesWords`).
  3. Anything else changed → refused, as today.
- His own Undo that puts back only what his step removed, and no live bid, is vouched for (`undo/timeline.ts` `verifiedWarRestore`). D1263 stands for a live bid.
- Tests, `m4sec.test.ts`:
  - a forged command removing a refused bid with no leave added → refused; one removing another man's → refused; one removing a refused bid on a different day from the leave → refused; one that also changes a kept record → refused;
  - a 10:00–14:00 filing over a refused whole day → passes; a filing of several days → passes, day by day;
  - closed day, pending AM plus refused PM: a whole-day OL filed on Inputs → passes, both gone; an AM-only filing → passes, the pending AM gone, the refused PM stays; a PM-only filing → passes, the refused PM gone, the pending AM stays. Each then with his Undo (everything back) and Redo, in the same session;
  - M10 stays green **(guard)**.
- **Review during the build: yes** — a permissions gate; a hole here is silent. One fresh reader on 1a + 1b before 1c. The security read follows 1c.

**1c — the two seats.**
- Seat A in `putList`. `decideRequest`'s `older` branch folds into the helper; its comment "one refused request per half" (~4541) is corrected. Tests, `m4decide.test.ts`, one per door of §1's table, each proving: the grey box gone from that day only, the new leave there, then rollback, reload, Undo (refused bid back with remark and file), Redo.
  - Auto-approve under a Delete posting and on a locked week: the bid lands pending, the refused bid is gone, the window says why (D4090).
  - A press the door refuses (`cellProblem`): nothing written, the refused bid still there **(guard)**.
  - "Pick a range" over a day holding approved leave: that day skipped (D3038), its refused bid untouched **(guard)**; the other days cleared.
- Seat B in `inputgate.ts` `apply`. The comment at rule 3 ("a refused bid is history and is never replaced") is corrected. Tests, `inputgate.test.ts`: leave filed on Inputs over a refused whole day → gone whole; a medical → nothing removed, Approve greyed in the window (D1544) **(guard)**; fresh hours only (a re-save removes nothing); a group leave, each man judged alone; another squadron's day skipped; a pending AM beside a refused PM, an AM leave filed — the pending bid keeps its existing notice, the refused PM stays **(guard)**.
- Approving a refused bid directly (read: Astra 5). Tests, `m4decide.test.ts` and `m4bell.test.ts`, from the one-day window, the whole-leave window and the drag window: Ranger's refused LL with "Wedding" and a file, Saber taps Approve → approved LL carrying "Wedding" and the file; Ranger's bell says the usual approval line; "Changes" has the approval line and no replacement line; Undo → the refused LL back. Beside it, the contrast: Saber places a fresh LL there with Auto-approve on → the refused LL is replaced, the new leave clean, the replacement line written. Bell, "Changes", documents and Undo are checked separately in each.
- **Review during the build: yes** — one fresh reader on the finished 1a–1c, then the security read. Everything after builds on these writes, and saved data is hard to put right.

**1d — approved leave put back.** `sync.ts` `decideApprovedWhy` (~713): the block keeps pending requests and stops counting a refused one (Seat A handles it). Only after 1c.
- Tests: `review-fixes.test.ts` AS4-002 — the pending blocker kept; a refused bid there (seeded) is replaced, not blocking.
- **Review during the build: no** — a two-line change behind 1c's tests.

**1e — bell and history.** `decisionTells` (`store.ts` ~3245–3275) and `state/changelines.ts` (`warLines`, `crossLines`, ~241–323) pick out the replacements **before** matching approvals, moves and kind changes.
- How they know (read: Opus 4): both work from the command's own before and after records, not from anything `putList` returns. So each recognises a replacement from those records, with `wouldClear` on each day: a refused request gone where a new live request, or new Inputs leave written in the same command, covers its hours. Never a side value kept in a module — a command rolled back would leave it behind.
- Today `crossLines` would write "bid taken away — an input covers it" with the struck-out mark, and `warLines` "kind changed" when an admin's OL replaces a refused LL. Neither may appear for a replacement, and the replacement line never carries `fld: 'deleted'`.
- A refused bid approved directly is not a replacement (1c).
- Tests, `m4bell.test.ts`: one per door — the door's line as §3 lists it, no line for the removal; the deliberate Delete still "LL bid deleted".
- Tests, `changelines-lw.test.ts`: one replacement line per day replaced, at both seats, a range of three days giving three; never "deleted", "kind changed" or "bid taken away".
- Tests, the person window and My leave (`m5a-readers.test.ts` or beside it): only the new leave listed.
- The line's words: built with the draft, then a fresh Fable's review before his look.
- **Step 1 is not done until 1e is.**
- **Review during the build: yes** — bell lines and "Changes" lines are saved; a wrong one stays after he leaves the screen (read: Astra 8). One fresh reader on 1e and 1f together. The Fable words review is separate.

**1f — the bid window's words.** `ui/BidPicker.tsx` (`newWords` ~532, `flushWords` ~569, `write` ~612).
- **The fault a narrower fix would leave (read: Astra 2).** Checked in the code: the window saves onto the held bid not only at a leave press (`flushWords`) but when he leaves the Remarks box or presses Enter (`onWords` with `'commit'` → `setRequestWords`), and a file is saved the moment it is picked. `setRequestWords` (`store.ts` ~3685) writes the **whole run** of look-alike neighbouring days. So: Ranger's refused LL Mon–Wed carries "Wedding" and a file; he opens Tuesday, types a new remark, leaves the box, adds a file, and bids OL for Tuesday. Monday and Wednesday would already carry the new remark and file, and Undo would restore Tuesday with them too.
- **The build.** While the window is open on a **refused** held bid, nothing he types or attaches is saved onto it. The window holds it apart (the typed words; the files added and removed in this opening) until his action is known:
  - he taps a leave → the new bid takes only what he typed and the files he added in this opening; the refused bid is removed by Seat A exactly as it stood when the window opened. Nothing typed and nothing added → the new bid starts clean. `newWords` no longer copies the refused bid's box;
  - he closes the window without bidding, or presses Approve, Refuse, Move or Delete → what he held is saved onto the refused bid first, as today (reading 9; the whole run, as today);
  - a file he picked and never used on any record is not left orphaned in the document store — the builder checks `state/docs` for how an unused file is dropped and says so in the job's notes.
- A pending or acknowledged held bid is unchanged: it saves as it does today.
- Tests, `leavewar/ui/round3.test.tsx` R2 rewritten, with a real change of focus and a real file:
  - refused LL Tue with "Wedding" and a file; he taps OL → the OL has no remark and no file; Undo → the refused LL back with both;
  - he types "Wedding, again" and taps OL with the box still focused → the OL carries "Wedding, again" only;
  - refused LL **Mon–Wed** with "Wedding" and a file; he opens Tuesday, types "Dentist", leaves the box, adds a second file, taps OL → Tuesday's OL has "Dentist" and the second file only; Monday and Wednesday still refused with "Wedding" and the first file only; Undo → all three days refused with "Wedding" and the first file only;
  - the same typing and file, then ✕ without bidding → all three days carry "Dentist" and both files, as today **(guard for the close path)**.
- **Review during the build: yes** — it changes what is saved onto a record he did not mean to touch. One fresh reader on 1e and 1f together.

**1g — the posting Redo.** `state/person-delete.ts` `replaysApproval` (~322–398).
- The need: a Move may carry his already approved leave onto a day from a Delete posting's date (D1545). If that day held his refused bid, the Move now removes it. `takenDays` then reads "a request of his taken off that day, approved leave now there" and refuses the Move's Redo as an approval.
- **Exempt only a proven Move (read: Astra 8).** A removed **refused** request is left out of `takenDays` only when the leave now on that day is leave that already existed before the step and was carried there — the same input, the same number of days, its dates shifted — or a bid carried with its own id. Do not simply ignore every removed refused request: a step that approves his refused morning and sends his approved afternoon back to pending must still have its Redo refused (the day-by-day branch, `[LW-DELETED-REDO-NETSUM]`).
- Tests: extend `deleteposting-restore.test.ts` (213–280) and `deletednorow` with the Move over a refused bid (Redo passes). Every existing test there for a real approval — the net-sum case and the morning-approved, afternoon-sent-back case — stays green unchanged **(guard)**.
- **Review during the build: yes** — it loosens a check that stops leave being granted to a man who has left. Read with 1h and step 3.

**1h — the Undo refusal (§5, D4093).**
- Tests, `movestandard.test.ts` FR3 and S32 and `ui/movestandard.test.tsx` "a live morning beside a refused one…", rebuilt as the two-admin journeys: (a) Hex deletes the refused LL, Ranger files OL on Inputs, Hex presses Undo → refused, the line names Ranger, the OL alone on the grid, Ranger's bell line still there; a second press passes over it. (b) the same with a war bid by Ranger → the same line. (c) Ranger's own Undo of his own new bid → the refused bid back, one step. (d) a member's Undo after the day closed → the refused bid back.
- The mirror, way 2 of §5: (e) Saber deletes Ranger's approved OL on Inputs, Ranger bids LL, Hex refuses it, Saber presses Undo → refused, the line names Hex, the refused LL alone. (f) the same where Saber moved the approved OL off Tuesday on the grid. (g) the one-man road: Ranger files OL, deletes it, bids LL, Hex refuses; Ranger's two Undo presses → both refused in turn, the grid unchanged. (h) the Redo twin: Saber files leave for Ranger, undoes it, Ranger bids and Hex refuses, Saber presses Redo → refused.
- Separate halves: (i) approved AM deleted, a PM bid refused since, Undo → passes, both stand (no overlap) **(guard)**.
- Who is named (read: Astra 6): (j) Hex deletes the refused LL; Saber moves Ranger's pending Monday bid onto Tuesday; Hex presses Undo → the line names **Saber**, not Ranger. (k) the same with approved leave moved by Saber → Saber. (l) Ranger files it directly → Ranger. (m) Ranger files, then Saber edits only its remark → still Ranger. (n) a case where no one can be established → the line with no name.
- After each refusal: "Changes" and Ranger's bell still hold the refusal.
- Tests, `undo/timeline.test.ts`: no other Undo's words change **(guard)**.
- **Review during the build: yes, with 1g and step 3** — shared Undo code every page uses.

**Rewrite in step 1, red first:**
- `inputgate.test.ts` "a refused bid is history and is never replaced";
- `m4page.test.tsx` "Auto-approve over a refusal…" and "old refusals restored under a whole bid…";
- `ui/msq-guard-discard-warswitch.test.tsx` "Undo and Redo ring the OL alone…".

**Extend:** `opendates-store`, `hours-by-length`, the `multi-sqn-fixread*` files (another squadron's day), the cross-period landing tests.

**Must stay green:** `ui/offertakeable.test.tsx`, `multi-sqn-fixread17` R1, `demoworld-stored`, `rows.test.ts`, `m4sec` M10.

### Step 2 — the pending-only list

- Failing tests first, `m4list.test.tsx` and `m4page.test.tsx`. Each proves what the list shows:
  - Approve and Refuse each take the line off; counts down.
  - A blocked press stays with its reason.
  - Undo → back, outlined. Redo → gone.
  - "Approve all", whole and part success.
  - A look-only trip → same lines, same place, "Approve all" disarmed.
  - A grid decision, then Back → not listed.
  - Mon–Wed pending, Tuesday decided on the grid → Monday and Wednesday their own lines; refusing Wednesday leaves Monday.
  - February picked; a new bid for Blade on 3 Mar placed on the grid; Back → "All", that bid outlined and in view (D4092).
  - February picked; a bid moved into January 2027; Back → February still picked, the bid gone, the link showing (D4092).
  - February picked; a pending LL changed to OL, and a whole day changed to AM; Back → "All", outlined, in view (D4094).
  - Someone else's new bid during the trip → nothing changes.
  - A red reason follows no moved request; reasons worked out again on Back.
  - Arm, a request arrives and leaves, one tap approves nothing. Arm, move the bid, Back.
  - Arm for Ranger's Tuesday bid; **another admin** moves it to Wednesday while Approvals stays up; step the clock past 0.6 s; one tap → nothing approved, the button back to "Approve all 1". The same where the other admin changes its kind, or its half, and where he moves it and moves it back (read: Astra 3).
  - The outline gone after a trip.
  - Undo landing across New Year, both ways; "an Undo that restores only a refusal outlines nothing".
  - Round 14's journeys 3 to 8, each reaching the grid through another pending request.
- Then the removal of §7.
- **Review during the build: no** — one page's view state; the tests and the walk hold it.

### Step 3 — the Undo door's identity check

- A narrow optional "only this step" passed through `undoPress` and `runUndo` to `globalUndo`, checked right after `newestUndoable()`. A mismatch undoes nothing and blocks nothing.
- Tests first, `undo/timeline.test.ts`: a mismatch; a match behaves as today.
- **Review during the build: yes** — shared Undo code. One fresh reader on 1g, 1h and step 3 together.

### Step 4 — the note, the guard, the slide, the keyboard, the chips, the card

- Failing tests first, unit, on the stepped clock: the guard's rules of §8, one each; the note's words from the outcomes; each way the note leaves; a press bound to its note (touch, mouse, Space); both orders of overlapping Undo presses; a refused Undo.
- The chips (D4091): a month emptied by his decision, by a withdrawal, by another admin's delete, by an Undo — each keeps its chip dimmed; each clearing in §7 clears it; a request returning restores it. **Each is tested with "All" picked and the emptied month not picked** (read: Astra 9): the page already keeps a picked empty month in view, so a picked month alone would pass before the fix.
- The card (D4096): opened on an empty period with requests pending in **two different other periods** → the sentence and both links at once, each with its own count; after the last decision → the same; nothing pending anywhere → today's line **(guard)**.
- `m4page` 84–86 and 840–853: step the clock for a deliberate second tap; a separate double-tap rejection.
- Failing tests first, real browser, by touch at 402 wide, by mouse and by keyboard: cases 1–5, 20 and 21 of §8; Back slides nothing; scroll then decide slides only the lines below; reduced motion.
- `e2e/leavewar.spec.ts` "D1444 … keeps its chip" and "(B) … goes with its last" rewritten to the one rule, with a look-only Back and a cancelled picker.
- **Review during the build: no** — screen behaviour, held by browser tests and the walk.

### Step 5 — the note in the bid window. His picture approved (D4118, 15 Dec 26).

- Approved as drawn (D4118): `docs/mock/2026-12-15-lw-refused-note/` — its "All 13 examples" and "Tall window" pictures and the Q6 and Q7 "A" pictures, at both sizes; the folder's `README.md` names them. With it his D4184–D4116, D4119 and D4120 (§3, §4): the note on its own line above the Duration row, the window growing upward (when the window has reached the screen's top on a phone its contents scroll up inside it, Duration and the leave buttons still not moving — the "Tall window" picture); the Placed / Refused line led by its leave and half, even for a day's only entry; the refused bid's remark and files read only on one quiet line, the new bid's boxes empty; several people: only those whose refused bid goes, one Placed line per such person, his name first. Built after steps 1–4.
- Built to the picture, checked beside it with the drawing check at his iPhone's size and a desktop's (D1494). Browser tests name D4184–D4116, D4119 and D4120.
- `ui/BidPicker.tsx` and `ui/SelectSheet.tsx`: the note drawn from the one store question of §4 (the days the leave can reach, then `wouldClear`) for the window's present days, people and Duration.
- Failing tests first, `leavewar/ui/` (a new `refusednote.test.tsx`), one per case of §4 — each "shows" and each "no note" case — plus, for the days the leave cannot reach (read: Astra 7): a range whose only refused bid is on a skipped day → no note; a day a medical holds so no leave can be placed → no note; a Delete posting's day where the new bid really lands pending → the note shows, and the refused bid is then gone. Plus: the note follows Duration and the range; with below zero, one amber line and two taps at most; a refused press shows the refusal's sentence; the tapped leave button's place is the same before and after the line changes (browser test, both sizes).
- **Review during the build: no** — it reads the helper and writes nothing; the drawing check and the finished-code reads cover it.

### Step 6 — records, reads, walk

- **Records, in the same change:**
  - the Leave War page's lines already carry D4069–D4098; check each against the build;
  - `docs/ui-contracts.md`, `docs/data-schema.md`, `docs/data-model.md` (§11 with 1b);
  - the clash-check spec §24.1 corrected (D201);
  - D1444, D1464, D1439 marked narrowed by D4062; D1467's grey line, D2881, D2921, D1430's decided look on Approvals, D1435, D1506's "lit lines", D4006's Redo reading — each fixed where stated;
  - the three "one refused request per half" comments (`inputgate.ts` rule 3, `store.ts` `decideRequest`, and the third the search finds);
  - `BidPicker.tsx`'s comment on carrying a refused bid's words (~528–531);
  - backlog: the old-refusal item closed; D2957's build stays its own item; who-decided notes at the database step stay filed; `[LW-SLIMBAR-HIDES-MOVE]` stays open.
- **Reads of the finished code:** a different fresh Fable, a fresh Opus, a separate Astra session, each blind (D4067). Every claim a failing test before it is believed. The D56 exclusion in each brief.
- **Acceptance checks:** AM and PM apart; a whole day over two halves; a weekend across months; under New, the dot and count after Undo; the bell — an unread line goes with Undo, a read one says "taken back"; Days, LVE Bal and Lowest Avail on surviving lines; OIL tab, My leave and the person window returning to the same dates and place.
- **The walk** (scenarios by Astra and a fresh Fable, each blind; Sonnet walks, Astra too, D4001):
  - the rule's table (refused whole day or half × new whole day or half) by three doors — the bid window, a Move, the Inputs page — each with Undo, at 360, 402, a narrow desktop and a desktop at 125%, real touch;
  - the note in every case of §4, beside his approved picture;
  - D4090 under a Delete posting and a locked week; D4093's two-admin Undo, both ways round, with the right name in the line; a medical over a refusal;
  - a refused bid approved directly; a refused Mon–Wed leave with a new Tuesday bid typed and attached in the window (Monday and Wednesday unchanged);
  - a member's whole-day leave filed on Inputs on a closed day over a pending AM and a refused PM;
  - "Approve all" armed, then another admin moves the bid;
  - "Changes", his leave list and his bell after a replacement;
  - the Approvals page's cases of §7 and §8;
  - Back after a Move on a phone waits on `[LW-SLIMBAR-HIDES-MOVE]`; say so on the evidence sheet if it is still open.

### Tests to delete (their saved-record half moves first)

Each asserts a decided or grey line on Approvals, or the one-tap change of mind there.
- `m4page.test.tsx`: "D1428 one tap on Refuse turns an approval into a refusal…"; "D1421 a lit line stays where it is until the dates change…"; the five M3 tests (their Undo and Redo sequences move to the windows); "refused here, its bid then deleted on the grid…"; "grid decision stays grey beside a visit approval…"; "a grid split keeps the visit's two surviving approvals live".
- `m4ride.test.ts` "refusing a two-day grid approval keeps both dates and frees both days" (keep: two saved dates, two days freed, balance 20).
- `ui/msq-guard-discard-warswitch.test.tsx` "Approve, Refuse, Approve then two Undos restore the first approval…(D1428)" and the three-decisions journey (478–504), moved to the windows.
- `e2e/leavewar.spec.ts` "a decide button lit never moves an edge… (D1435)" (keep a pending-width measure before and after a slide).
- The decided half of the two Approvals cases in `e2e/decidelook-leavewar.spec.ts`.

### Tests to rewrite, red first

The rule is the resulting state: a request that ends pending is listed and outlined; one that ends decided is not listed.
- `m4page.test.tsx`: "a round trip between periods at the bar ends the old visit" (add a second pending request); "a grid decision inside one run greys only its day" (now the split test); "D2881…", "D2921…", "D1430…" (keep the pending tick and cross on desktop, none on phone, the divider, the sizes); the Pick dates tests R2-1 and R3-1 (check requests, counts and bell lines); "a refused bid moved across New Year…" (Undo: refused, not listed; Redo: pending in January, outlined).
- `ui/msq-guard-discard-warswitch.test.tsx`: "D672 — Undo reveals a request hidden by …"; the one-physical-pixel test (measure the restored line); "a grid approval brought back by Redo keeps the pending figures (D1189, D1192)".
- `e2e/leavewar.spec.ts`: "on a PC the list keeps its own place across 'Back to Approvals'…"; "Undo row on Approvals shows the pending then approved request across periods (D4006)"; "Undo landing in the same Approvals list clears the headings (D672)".
- `scripts/drawcheck/specs/appr-scroll.mjs`: its slim-bar, Back and short-list journeys.

### Must stay green throughout

All of `ui/apprscroll.test.tsx`; the ring cases in `clashwayout.test.tsx`; `ui/litdecide.test.tsx`, `m4bell.test.ts`, `m4decide.test.ts`, `m5a-readers.test.ts`; the period-switch and typed-work cases in `msq-guard-discard-warswitch.test.tsx`; the D1506 case in `leavewar/ui/balances.test.tsx`; the slim bar's ✕ double-tap cases; in `m4page.test.tsx` "★8…", "16…", the header and New tests, "17…", the paperclip, the keyed chips, "14…", R3-2, R2-2 and the day's-list block. Not checked by any planner yet: `undoland.test.ts`, `msq-fix4-approvals-pick.test.tsx` — the builder runs both after step 2.

---

## 10. Reviews during the build, at a glance

| Task | Review during the build | Why |
|---|---|---|
| 0 Test bed | No | Tests only |
| 1a Helper | Yes (with 1b) | Both seats, the gate and the note stand on it |
| 1b Permission gate | Yes, plus the security read after 1c (D1411) | A hole is silent |
| 1c The two seats, and approving a refused bid | Yes | Saved data; the rest builds on it |
| 1d Approved leave put back | No | Small, behind 1c's tests |
| 1e Bell and history | Yes (with 1f) | The lines are saved; a wrong one stays |
| 1f Bid window's words and files | Yes (with 1e) | Saves onto a record he did not mean to touch |
| 1g Posting Redo | Yes (with 1h and 3) | Loosens a check that guards a man who has left |
| 1h Undo refusal, both ways | Yes (with 1g and 3) | Shared Undo code |
| 2 Pending-only list | No | One page's view state |
| 3 Undo identity check | Yes (with 1g and 1h) | Shared Undo code |
| 4 Note, guard, slide, chips, card | No | Browser tests and the walk |
| 5 Bid window's note | No | Reads the helper, writes nothing; drawing check |
| 6 Records, reads, walk | — | The three blind reads and the walk are the check |

Walk: not run — a read-only plan. Rulings: none made here. Files changed: this file only.
