# Fresh Fable review of fix rounds 13-14, and the redesign plan for round 15 — [LW-UNDO-LANDING-GAPS]

How I worked: read-only, no file changed, no test run (running the read-14 tests needs a file written). Every cause below is traced by reading the code as it stands on `claude/msq-s1-guard-340`, plus the fault steps and the failing tests. I did not open any builder's or reader's report. Two details I could not fully trace are marked "not traced".

Paths are under `raptor-port/src/`.

---

## 1. The shared cause

**Approvals keeps a remembered copy of its lines, and tries to keep that copy true by chasing record ids through every change made somewhere else.**

- The copy is `rowsRef` in `leavewar/ui/ApprovalsPage.tsx` (`ApprovalsPage`). Each remembered line holds, per day, the id of the request or of the approved leave as it was when drawn (`DecidePart` in `leavewar/state/store.ts`).
- The records give out new ids all the time: approving turns a request into a leave with a new id; putting back makes a new request id; cutting a day out of a leave leaves pieces; Undo brings old ids back.
- So after any change not made by the list's own buttons, the copy is wrong and has to be repaired. The repair is spread over five places, each added by a fix round, each covering some kinds of change and not others:
  1. `visitRows` and `visitPieces` (`leavewar/approvals.ts`) — compare the copy with the records on each draw, by id, through `lineStale` / `staleWhy` (`leavewar/state/store.ts`).
  2. The `onCommit` listener in `ApprovalsPage` — while the page waits behind the grid it runs `followDecision` (`approvals.ts`) to re-point approved days to new leave ids. It does this only for two command types, `lw.decide` and `lw.placeApproved`. A delete (`lw.edit`), a move, or a re-type is ignored.
  3. The `visit` WeakMap in `ApprovalsPage` — marks which steps were "this page's own decisions", so an Undo or Redo at the slim bar can replay them (`followDecision` with `replayWar`, `restoredVisitRows`). It is wiped by three unrelated things: a period change (the `[periodId]` layout effect), a filter chip (`setFilter`), and the D4013 fresh start itself.
  4. The layout effect that writes the drawn rows back into `rowsRef` — once a lit line has been drawn grey, its lit state is overwritten and nothing can bring it back.
  5. `armed` (Approve all) and `ring` (the outline) — two more pieces of remembered state that the hidden branch of the listener never resets.
- The slim bar is where this bites, because it is the one place the user makes arbitrary changes on the grid while the copy sits hidden, and then expects it back "exactly as he left it" (`lwnav.ts`, the `ApprMode` comment).

D4013 already removed this for Undo and Redo pressed on the page: the list is rebuilt from the records. The same trouble was left standing for Back.

A second, smaller member of the family: `decisionRows` (`approvals.ts`) rebuilds lit lines from a step's before-and-after pictures instead of the records. Fault 6 lives there.

---

## 2. The eight faults

**Fault 1 — an old refusal approved over a newer pending bid. Real. Not the list's fault: a hole in the store's approve rule.**
- Cause: `approveWhy` in `leavewar/sync.ts` checks a locked week, a posting, and leave or a medical holding the time (`heldWhy`). It never checks for another undecided bid on the same hours. `decideWhy` in `store.ts` does make that check, but only for "back to pending" ("…holds another bid at that time — decide it first").
- D4013 correctly shows the restored refused LL lit with working buttons; the Approve press then goes through the door unchecked.
- Fix: `approveWhy` refuses a bid whose hours another undecided bid of his holds, in the words `decideWhy` already uses. Every door that approves asks `approveWhy`, so all are covered at once.

**Fault 2 — Approve all stays armed. Real.**
- Cause: `armed` in `ApprovalsPage` is a text signature of the pending lines' keys and ids, compared for equality (`isArmed`). `openAt` does not disarm, and the listener's hidden branch never calls `setArmed(null)`. Approve on the grid then Undo brings back the same ids, so the signature matches again.
- Fix: disarm whenever the page goes behind the grid.

**Fault 3 — the grey approval after an Undo across periods. Real.**
- Cause: `globalUndo` (`undo/timeline.ts`) commits first, then lands. The listener marks the step as the page's own (`visit.current.set(original, 'page')`); the landing then switches period; the `[periodId]` layout effect runs `visit.current = new WeakMap()` and wipes the mark. The later Redo at the bar is no longer known as the page's own, `followDecision` returns the rows untouched, and `visitRows` greys the line through `staleWhy` ("Already approved by Saber").
- Fix under the redesign: the mark and the replay are deleted; nothing to wipe.

**Fault 4 — deleting Tuesday disables Wednesday. Real.**
- Cause: the delete is `lw.edit`, so the listener returns before `followDecision`. Wednesday's part still carries the old leave id; `staleWhy` finds no leave of that id on Wednesday and says "No longer there". `visitPieces` then joins Tuesday and Wednesday because they share a reason and an id. (That the surviving Wednesday piece has a new id is inferred from the code and the test, not run.)
- Fix under the redesign: lines are read from the records on Back; no ids to follow.

**Fault 5 — Undo at the slim bar loses decisions after a delete or a move. Real.**
- Cause: at the first Back the line is drawn grey, and the layout effect writes that grey row into `rowsRef`, lit state gone. `restoredVisitRows` could restore it, but the listener records displaced lines only for the two decision types; a delete or a move returns early. After the Undo, `visitRows` sees a row that is not lit and keeps it grey with `why || 'No longer there'`.
- Not traced: exactly how the moved line comes to read "Moved to Tue 10 Feb" under Wednesday's date. The mechanism is the same.
- Fix under the redesign: gone with the copy.

**Fault 6 — two halves combined, wrong line first, wrong Placed time. Real, low to medium.**
- Cause: in `decisionRows`, for `lw.placeApproved` one former bid is picked per leave by `before.find(…overlaps…)` — the first in the day's list, not the earliest placed. The line takes that bid's Placed time (10:00, not 08:00), sorts after Wednesday's, and the outline goes to the first lit line in list order (`targets[0]` in `ApprovalsPage`).
- Fix: where one leave replaced several bids on a day, take the earliest Placed time and its placer among them — what the leave itself saves (`placerOf` in `sync.ts`).

**Fault 7 — one grey day says three days. Real, display only.**
- Cause: `visitPieces` copies the whole row, figures included, into each piece; the `rows` memo in `ApprovalsPage` skips re-working figures for a grey line (`if (r.msg?.kind === 'stale') return r`).
- Fix under the redesign: `visitPieces` is deleted; lines read from the records get their figures from `figuresOf`.

**Fault 8 — the Undo outline survives a grid decision. Real, low.**
- Cause: `ring` is kept by the row's key for six seconds; the key does not change; only the page's own presses (`apply`) clear it.
- Fix: clear the outline when the page goes behind the grid. Under the redesign Back sets its own outline on the opened line.

None of the eight is "not a fault". None is a stored-data-only problem.

---

## 3. What else the same cause breaks (not on the list)

All derived by reading; none run. Each should become a test.

1. **Fault 3 without a second period.** Approve Ranger on Approvals. Press Undo there (Ranger back, outlined). Tap a month chip. Tap Ranger's dates, press Redo on the grid, press Back. `setFilter` wiped the same mark the period switch wipes. He would see "Already approved by Saber", both buttons dead.
2. **Approve all armed, then the bid moved.** Two requests pending; tap Approve all once ("Approve 2 — tap again"). Tap a request's dates, move that bid to next week on the grid (a move keeps the bid's id — `staleWhy`'s "Moved to" search relies on it), press Back. The signature is unchanged, so the button still reads "Approve 2 — tap again" and one tap approves leave on dates he never read.
3. **Approve all armed, then only a look.** Arm it, tap dates, look, Back. Still armed, however long he was away. One tap decides many requests. Not a broken rule today, but the same leak; I recommend it disarms.
4. **A middle day moved, not deleted.** Approve Monday to Wednesday on Approvals. Tap its dates, move Tuesday alone to Friday, Back. Same as fault 4: Wednesday reads "No longer there" and cannot be refused, though it is approved on the grid.
5. **An approved leave re-typed on the grid.** Approve Ranger's LL on Approvals. Tap its dates, re-type it to OL in its window, Back. `staleWhy` compares the kind, finds no request, and says "No longer there" — while the leave stands, as OL.
6. **Outside Approvals: fault 1 from the day's list.** Refuse Ranger's LL, place a pending OL on the same day, open the day's list, press Approve on the refused LL. `decideRequestById` goes through the same `approveWhy`; nothing refuses it. Same wrong record, no Undo involved. This is why fault 1's fix belongs in the door.
7. **Grey lines carry figures of a past moment.** Any line turned grey keeps the Days, LVE Bal and Lowest Avail worked out before the change (the `rows` memo). Fault 7 is the visible case; Lowest Avail on a grey line can also be out of date.

---

## 4. The slim bar's Back — his choice

**Would starting afresh on Back remove the mechanism?** Yes. `followDecision`, `restoredVisitRows`, `visitPieces`, the `visit` WeakMap and the listener's whole hidden branch exist only to carry the copy across changes made at the slim bar. With no copy carried across a change, faults 2, 3, 4, 5, 7 and 8 and cases 1–5 above cannot happen.

**There is a better design than "always afresh": afresh only when he changed something.** Call the three choices:

- **A — keep the visit across the slim bar, whatever he did on the grid (today).** The lit lines always survive Back. Cost: this is the design that broke in rounds 10 to 14; every kind of grid change needs its own repair, and the shared database will add other admins' changes on top.
- **B — Back always starts the list afresh.** As after an Undo: the lines decided earlier leave; the line he opened is outlined in blue and brought into view. Cost to him: a look at the grid before each decision — likely his normal way of working — clears the lit lines every time, so a slip on an earlier line can no longer be put right by a second tap (only by Undo or on the grid).
- **C — Back keeps the list exactly as he left it if he changed nothing on the grid; if he changed anything there, the list starts afresh, the line he opened shown as it now stands, outlined in blue and in view. Recommended.** One rule he can say: "the lit lines last until something is changed away from the list." It is the same rule D4013 already gave Undo and Redo. In code it is as simple as B: the copy is either still true because nothing happened, or thrown away. Cost to him: after a change on the grid, the lines decided earlier leave the list, as after an Undo.

**Worked example.** Saber (admin) is on Approvals. He approves Ranger (line lit "Approved") and refuses Blade (lit "Refused"). He taps Hex's dates; the grid opens with the slim bar.

- *He only looks, then presses Back.* A and C: Ranger and Blade still lit, Hex pending — as he left it. B: Ranger's and Blade's lines are gone; Hex pending, outlined in blue.
- *He approves Hex on the grid, then presses Back.* A (today): Ranger and Blade lit; Hex grey, "Already approved by Saber", both buttons dead. B and C: the list starts afresh — Ranger's and Blade's lines gone; Hex shown lit "Approved", outlined in blue, its Refuse working.

**What C needs him to rule (questions, not decisions):**
- **Q-A.** Back from the grid: A, B or C? Recommended C. It changes the reading under D1421 ("the lit lines survive Back") to "…unless he changed something on the grid".
- **Q-B.** After he decides the opened request on the grid, Back shows it (1) lit with its buttons working, as D4013 shows an undone step's request — recommended; or (2) grey, "Already approved by Saber", buttons off, as D1467's reading has it today. With (1) the grey line would appear only when something changes while the list itself is up. Both can be built from the records; (1) matches D1428 (one tap to change his mind).
- **Q-C.** Approve on a refused bid while another bid of his waits on the same hours: refuse it, saying "Tue 10 Feb holds another bid at that time — decide it first" (the words already used for back-to-pending)? Recommended yes. It is a reading of D1428; the words go through the usual Opus-drafts, Fable-reviews step.
- **Q-D.** Approve all, armed, then a tap on a request's dates: disarm even if nothing was changed? Recommended yes.

---

## 5. The redesign plan for round 15 (for Opus), assuming C

Order matters: step 1 is independent and the riskiest (it changes what is saved); step 2 is the removal.

**Step 0 — the test bed.** New file `leavewar/m4back.test.tsx`, with the `Visit` wrapper from the read-14 tests (the page and `SlimBar` mounted together, mode from `lwnav`). The read-14 tests move in; those whose expected screen changes under C are rewritten to the new rule before any code changes (listed per step). Nothing is deleted without its replacement.

**Step 1 — fault 1, the approve door.**
- Change: `leavewar/sync.ts` `approveWhy` — after `postingOutWhy`, refuse when `liveRequestsOn` (the day's other records, the bid's own half) is not empty. Applies only to a refused bid: two undecided bids never share hours.
- Failing tests first: (a) store level, in `leavewar/m4decide.test.ts`: refuse LL, place pending OL on the same day, `decideRequests` LL to approved → outcome `refused` with the sentence; records unchanged; no leave made. (b) the same through `decideRequestById` (the day's list). (c) read-14's "undo clear two overlapping requests" on the page: the line stays "Refused", the reason shows in red.
- Must keep working: D1428 (a refusal with nothing else on its hours still approves in one tap); Approve all with one refused line among good ones (per-line answers in `decideRequests`); D1544's greyed Approve (`bidHeldWhy` untouched); `m4bell.test.ts` (no bell line for a refused press).
- Risk class: saved leave records — the two-reader rule for risky work applies.

**Step 2 — remove the carrying of the visit across a change (faults 2, 3, 4, 5, 7, 8).**
- `leavewar/ui/ApprovalsPage.tsx`, `ApprovalsPage`:
  - Delete the `visit` WeakMap and every reset of it (the `[periodId]` effect, `setFilter`, the ring-ask effect, the marking in `apply`).
  - The `onCommit` listener: page up and an Undo/Redo → as now (D4013), minus the map. Page behind the grid → set one flag, `awayChanged`, for any commit of any type; touch nothing else.
  - `openAt` (from a line): remember what was opened by address, never by id — the man, the line's first and last date, its kind and half (`opened`).
  - One effect on `shown`: going behind the grid → clear `awayChanged`, `setArmed(null)`, `setRing(null)`. Coming back → if `awayChanged`, start afresh: `rowsRef.current = { period: '', rows: [], back: opened }` and a tick, as the D4013 branch does with `restored`.
  - `runs`: where `back` is set, the previous rows are `standingRows(back, period)` (below); outline and bring into view the first line covering the opened days, with the code the D4013 landing effect already has (factor it into one helper; if the filter hides the line, show All, as that effect does).
- `leavewar/approvals.ts`:
  - Delete `followDecision`, `restoredVisitRows`, `visitPieces`; `visitRows` loses its `visitPieces` call.
  - Add `standingRows(opened, warId)`: a pure read. For the opened man, over the opened dates and half: each war-approved leave standing there becomes a lit "Approved" line (its own run of days in the period, parts carrying the leave id); each refused bid a lit "Refused" line (grouped as `linesOfWar(war, true)` groups them); pending bids are left to the fresh list. Overlap is judged by hours (`overlaps`, `requestWin`), so a leave with set hours and a whole day over two halves both work.
- `leavewar/ui/lwnav.ts` and the `SlimBar` comment: reword "exactly as he left it".
- Failing tests first (each presses the real buttons through `Visit`):
  - Look only: approve A, tap B's dates, Back → A lit, B pending; a second tap on A's "Approved" sends it back to pending (D1421 kept).
  - Change then Back: approve A and refuse B; tap C's dates; approve C on the grid; Back → only C on the list of those three, lit "Approved", outlined; its Refuse works.
  - Fault 2: arm Approve all, tap dates, approve on the grid, Undo, Back → "Approve all 2"; one tap approves nothing. Also the look-only case (Q-D) and case 2 (the moved bid).
  - Fault 3 (read-14 "cross period Undo then slim bar redo") — expectation unchanged: "Approved" lit, Refuse works. Plus case 1 (the month chip).
  - Fault 4: Monday and Wednesday each a lit "Approved" line, no Tuesday line; Refuse on Wednesday refuses Wednesday only. (Read-14 expected a grey Tuesday line; under C nothing stands there, so no line.)
  - Fault 5: approve Tuesday, tap dates, delete it and Undo on the grid, Back → "Approved" lit. Refuse Tuesday, tap dates, move it and Undo, Back → "Refused" lit.
  - Fault 7: after Tuesday is refused on the grid, three lines each "1 day": Approved, Refused (lit, working — or grey by Q-B), Approved.
  - Fault 8: after Back the only outline is on the opened line.
  - Cases 4 and 5 from section 3.
- Existing tests that assert the old carry-across and must be rewritten red-first, not dropped: in `leavewar/m4page.test.tsx` the ones titled "grid approval replayed, refusing Tuesday keeps Wednesday working", "refuse all selected days on the grid, replay and reopen them", "grid decision stays grey beside a visit approval through Undo and Redo", "Redo at the bar after Undo on the page keeps just the retyped approval", "two halves replayed at the bar leave no stale line in either direction", "a grid split keeps the visit's two surviving approvals live", "successive decisions replayed at the bar do not lose a neighbouring approval", "approved here, put back to a bid on the grid: ONE line…", "refused here, its bid then deleted on the grid…"; the four slim-bar cases in `e2e/leavewar.spec.ts`; `leavewar/m4ride.test.ts` where it imports the deleted functions.
- Must keep working: every D4013 test of rounds 13-14 (Undo/Redo on the page); D4006 (`ui/msq-guard-discard-warswitch.test.tsx`); D1506 — the OIL tracker opened over Approvals does not put the page behind the grid, so it must not count as "away" (`leavewar/ui/oiltracker.test.tsx`); the "New" dots and "since you last looked" (untouched: `prev`); "17 the slim bar says the page's count"; the grey line for a change arriving while the list is up (`visitRows` with `lineStale` stays for that); round 12's kept fixes named in the backlog item.

**Step 3 — fault 6.**
- Change: `approvals.ts` `decisionRows`, the `lw.placeApproved` branch — collect every former bid the leave replaced on that day and use the earliest Placed time and placer.
- Failing test first: read-14's "two halves choose the earlier placement when retyped" (Tuesday first at 08:00 and outlined; Wednesday 09:00).
- Must keep: "Approve all marks the older request even if later on the calendar", "adding a fresh approved day beside a bid does not make the fresh day a target", the phone "whole day replaces two halves" test.

**Step 4 — the records, in the same change.** `raptor-port/docs/ui-contracts.md` (the Undo landing line and the slim bar); the Leave War page's lines for D1421 and D1467 and the new rulings from Q-A to Q-D (a Fable helper writes those lines — leave and saved data); the header comment of `ApprovalsPage.tsx`; the backlog item. Then the walk at both sizes, scenarios by Astra and a fresh Fable.

**If he chooses B (always afresh):** the same plan, without the `awayChanged` flag — Back always takes the fresh path. The "look only" test flips to "lit lines gone". Simpler by one flag.

**If he chooses A (keep the visit whatever happens):** do not patch the five repair places again. Replace them with one function that re-reads every remembered line from the records by address (man, day, half) on every commit and on Back; keep "was lit" apart from "now reads grey" so a grey moment never erases it; delete the `visit` map, `followDecision` and `restoredVisitRows` all the same. Faults 2 and 8 and steps 1 and 3 are unchanged. I expect this to need more rounds: joined, split and re-typed leaves each need a rule for which remembered line they belong to, and other admins' changes arrive at the database step.

---

## 6. Risks of the redesign

- **Bell lines.** No command changes except step 1 refusing one; a refused press sends nothing. Check `m4bell.test.ts` and that an Undo's "what is true now" line is unaffected.
- **Phone layout.** `LeaveWarPage.tsx` gives back the window's old scroll on Back (`apprY`); on a fresh list that place is wrong — the outlined line must win. On a phone a month chip stays while a decided line of that month stands (D1444's reading); a fresh list drops those chips, so the chip row can change height on Back. Nothing is under his finger at that moment, but walk it at 360 and 402 wide.
- **PC list.** `listY` is restored in the `fits` effect; same point — skip it on a fresh list.
- **Approve all.** Disarming on every trip to the grid is new behaviour (Q-D). Under a month filter, an opened line outside the filter switches to All, as the Undo landing does — he may not expect the filter to drop on Back.
- **Half-day and set-hours lines.** `standingRows` must match by hours, not AM/PM labels, or a leave across noon or a whole day over two halves picks the wrong entry. `figuresOf` needs the leave's id on each approved part to take that leave out of Lowest Avail; without it the figure is counted twice.
- **Another period.** If he switches period at the slim bar, the opened line belongs to the period left: nothing to outline, list afresh for the new period (as today). D4006 is on the page-up path and untouched, but the listener is rewritten — its tests must stay green.
- **OIL and balance figures.** Lit lines read from the records show figures as they stand now (D4013 already says so). OIL-taken lines read the tracker's balance through the same `figuresOf`; no change expected, but a walk step should compare a line's LVE Bal and OIL with the person window.
- **A several-day leave.** One opened line can come back as two or three lines (fault 4's case). Buttons on each act on that piece alone — check Refuse on a piece never touches its neighbours.
- **The store door (step 1).** Auto-approve and the bid windows ask the same rule. They act on undecided bids, so they should never meet the new refusal — prove it with a test, since this door writes leave records.
- **The shared database later.** Another admin's change while the list is up still takes the grey-line path. That path is now small, but it is the place to look again at the database step.
- **Multi-squadron.** The visit is keyed by squadron and period (`periodId`); a squadron picked at the slim bar must start the list afresh and drop `opened`.

---

Files read: `leavewar/ui/ApprovalsPage.tsx`, `leavewar/approvals.ts`, `leavewar/ui/lwnav.ts`, `leavewar/LeaveWarPage.tsx` (part), `leavewar/state/store.ts` (`staleWhy`, `lineStale`, `leaveRunAt`, `decideWhy`, `decideRequests`, `decideRequest`, `setBidStates`, `decideRequestById`), `leavewar/sync.ts` (`approveWhy`, `heldWhy`, `doorApprove`, `absencesInStep`), `state/undo-wire.ts` (`requestLanding`, `warDestination`, `snapView`), `undo/timeline.ts` (`globalUndo`, `globalRedo`), the faults sheet, the read-14 tests, the full rows of D4013, D1421, D1428, D1467, D4006, the Leave War rules and architecture pages, and the backlog item. The rounds 12-14 diff was used only for its file list; I read the code as it stands instead.