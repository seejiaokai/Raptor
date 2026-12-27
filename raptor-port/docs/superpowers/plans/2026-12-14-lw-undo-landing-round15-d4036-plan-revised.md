# Round 15 plan, D4036 — revised after the two blind checks

Both readers keep the waiting-only list, and so does this plan. I accept almost every finding. The plan below is whole, not a list of changes.

**What I checked this time, and what I did not.**
- Read whole: both reports.
- Checked in the code: `subscribeUndo` exists in `undo/timeline.ts`; D3071's full row (no new screen-reader work); D1420's full row.
- Taken on the readers' citation, not re-read: Astra's `store.ts:6419–6425` (a moved request keeps its id and lands pending); the phone's seven chip columns; the line numbers of the missed tests; Opus's run of five cases in `msq-guard-discard-warswitch.test.tsx`.
- Not checked: whether the "Answer OIL" bar can stand on the Leave War; where "Discard what you typed?" is anchored for a press on the note; which windows can open over Approvals without a click.
- Ran no test. Everything is from reading.

Paths are under `raptor-port/src/` unless said.

## The readers' findings

| Finding | Verdict | What the plan now does |
|---|---|---|
| Astra High 1 — a second Enter decides the person above; "Approve all" can be disabled | Accept | The button that takes keyboard focus is guarded for the split second even if its line did not move. The last decision's focus goes to the "All" chip, which is always enabled. |
| Astra High 2 — a press begun on one note's Undo undoes another decision | Accept | A press on Undo is bound to the note it began on; a replaced, expired or closed note swallows the rest of that press. |
| Astra High 3 — Approve all re-arms when the same lines come back | Accept | From the code: `isArmed` only compares `armed` with `sig`; a mismatch hides the confirmation and does not clear it. The first mismatch now clears it for good. |
| Astra High 4, Opus 1 — the room under the list moving lines when the note leaves | Accept | The room is permanent while Approvals is up, phone and PC. The note coming or going moves nothing. |
| Astra 5, Opus 2 — an ignored tap closes the note; guard covers only the two buttons | Accept | The guard covers the whole moved line (its dates, paperclip and both buttons) and the "Also since you last looked" dates. A swallowed press is stopped before anything else hears it, so it never closes the note or touches its timer. |
| Astra 5, second part — "a double click never decides" clashes with a deliberate later click | Partly | A click the browser counts as a double is refused only when it lands within 32 px of the press that changed the list and within one second of it. A later deliberate click goes through. |
| Astra 6 — the note survives a period, squadron, page or covering-window change | Accept | Explicit clearing, listed in section 5 step 4. |
| Astra 7 — the Undo identity rules | Accept, one part rejected | The note is tied to its own decision; the note is retired before the Undo is tried; the identity is checked again where the Undo actually runs. Rejected: stopping a top-bar Undo press that was begun before the note's Undo finished. A press on the top bar's Undo is a real request for one step everywhere in the app, and I will not change that button for a two-finger case. It is tested so its behaviour is known. |
| Astra 8, Opus 1 point 2 — Approve all's note | Accept | The note is written from the outcomes `decideRequests` returns, never from what disappeared. One success names the person. Several do not; Q2 says so in words and shows the part-success case. A success note never clears a blocked line's red reason. |
| Astra 9 — Back hides a request that still waits | Accept | New question Q9. |
| Astra 10 — "Undid: …" covering the restored line | Accept | One readable note at a time, in both directions; the restored line is brought into view against the space above the note's place. |
| Astra §2 — `figuresOf` is called by tests | Accept | My claim was wrong: `m4ride.test.ts` and `m5a-readers.test.ts` call it, with waiting lines. |
| Astra §4 — Step 0, the regrouping, the missed tests, "same steps" not always possible | Accept | Section 5. |
| Astra — Q9's picture is impossible | Accept | Six months of chips. |
| Astra — the old-refusal block in the windows stays real | Accept | Filed with a failing example. |
| Opus point 1 — guard narrower than the ruling | Accept | Whole line. Nothing is narrowed, so nothing to name to him. |
| Opus point 2 — keep a last-drawn rows ref | Accept | Named in step 2. |
| Opus §3 — "Closed" holds only under Q5 A | Accept | Section 2 says so on every such row. |
| Opus 3 — how places are measured | Accept | Section 3, "How the slide and the guard measure". |
| Opus 4 — missed tests; D1506 test in the wrong file | Accept | Section 5. |
| Opus 5 — moving the focus throws a phone page to the top | Accept | Focus moves only after a keyboard press, never scrolling the page. |
| Opus 6 — Q5 B's cost understated | Accept | Rewritten. |
| Opus 7 — Q4 needs motion (D991) | Accept | A moving demo. |
| Opus 8 — Q6 option (3) breaks "leave never takes a second kind on the same hours" | Accept | (3) is no longer offered as a choice. |
| Opus 9 — the blank card | Accept | New question Q10, in this round's mock-up. |
| Opus 10 — no screen-reader words (D3071); the "Answer OIL" bar; the Discard card | Accept | No `role="status"` or `aria-live` on the note. The other two are step 0 checks. |
| Opus — Q8 is the builder's own | Accept | Decided: built, told to him, not asked. |

---

## 1. What D4036 removes

**The design.** The list is `linesOfWar(war)`: waiting lines only, drawn afresh from the records on every change. Nothing about a decided line is remembered. What the page still holds is view state with no record id to follow: the red reason of a refused press (by line key), the blue outline, the note, the guard's clock, and the rows of the last drawn render.

**Goes — `leavewar/ui/ApprovalsPage.tsx`, `ApprovalsPage`:**
- `rowsRef` as a remembered copy with its `restored` field, and the layout effect that merges drawn rows back into it. **Kept in its place:** a plain last-drawn ref, written in a layout effect and never merged into, read by the ring-ask effect ("Decide it in Approvals ›", D1542) and by `apply`.
- The `visit` WeakMap and its four resets.
- The `onCommit` listener's first branch (`followDecision`, the displaced lines, `restoredVisitRows`).
- In `runs`: the `decisionRows` path and the `visitRows` merge. In `rows`: the stale skip. In `apply`: the row patching. In `press`: the toggle back to pending. In `targets`: the `r.lit ||` half.
- In `Line`: the `lit-*` and `stale` classes, `disabled={stale}`, `aria-pressed`, `decideLook(r.lit, …)`, the `s-a` / `s-r` box states, the words "Approved" and "Refused". `word()`'s hidden longer word stays, so no button changes width (D487).

**Goes — `leavewar/approvals.ts`:** `followDecision`, `restoredVisitRows`, `visitPieces`, `visitRows`, `decisionRows`, `currentLine`, `DecisionStep`, the `requests` helper, `ApprRow.lit`, the `'stale'` kind of `ApprRow.msg`. `figuresOf` keeps its waiting-line work; its decided-only branches go once `m4ride.test.ts`'s decided-line test has its replacement.

**Goes — elsewhere:** `sync.ts` `absencesInStep` (fix the description string in `engine/inputs-readers.test.ts` that names it); the export of `lineStale`; the `.appr-line.stale` rule and the decided look in `approvals.css`.

**Still has a job:** `linesOfWar`, `pendingCount`, `pendingElsewhere`, `ownDays`, `figuresOf`; `store.ts` `decideRequests`, `decideWhy`, `staleWhy`, `decideRequest`, `leaveRunAt` (the bid window uses them); the Undo landing in `state/undo-wire.ts` and `lwnav.ts`; `listY` and `apprY`; `prev` / `openApprovals`; the "Pick dates…" click-taker.

---

## 2. Each known fault and case

Every "closed" below that rests on grey lines being gone holds **only under Q5 A**. Under Q5 B the page must again carry lines across the trip behind the grid, and faults 3, 4, 5 and 7 and cases 1, 4, 5 and 7 are open again.

**Round 14's eight**

| # | Fault | Verdict |
|---|---|---|
| 1 | Old refusal approved over a waiting bid | Changed, still open. Cannot be pressed on Approvals; the day's list and bid window still reach it. Step 1. |
| 2 | Approve all stays armed | Still open, and wider than reported (Astra High 3). Step 2. |
| 3 | Grey approval after Undo across periods | Closed under Q5 A. |
| 4 | Deleting Tuesday disables Wednesday | Closed under Q5 A. The saved Wednesday leave is still checked in the test. |
| 5 | Undo at the slim bar loses decisions | Closed under Q5 A. Both two-trip journeys stay, reaching the grid through another waiting request. |
| 6 | Two halves, wrong order and Placed time | Closed by deletion. Its journey stays as a test of order and outline. |
| 7 | One grey day says three days | Closed under Q5 A. |
| 8 | Undo outline survives a grid decision | Closed; step 2 also clears the outline when the page goes behind the grid. |

**The earlier review's seven:** 1, 4, 5, 7 closed under Q5 A. 2 open (step 2). 3 open (Q7). 6 open (step 1).

**The first two checks' findings:** neighbouring lit lines, a Refuse over days never opened, an old refusal outlined, looks counted as changes, the wrong half outlined, a duplicate line for one leave-day, stale grey figures — all lose their cause. The reason order in the approve refusal stands (step 1). The old refused bid blocking a change to a newer approval in the windows is older than this job and stays real: filed, with a failing example.

---

## 3. The bugs D4036 could bring

### How the slide and the guard measure

- Each line's place on screen is read **just before a change is written**: in `apply` before `decideRequests`, and in the commit listener for an Undo, a Redo or (later) another admin's change. The commit listener runs before the redraw, so the screen is still the old one.
- After the redraw the places are read again. A line whose place differs is "moved": it slides from its old place (about 0.2 s) and is guarded for 0.6 s.
- Never measured while the page is hidden behind the grid.
- No slide on Back, a change of dates, a period change or a squadron change. On Back every line is guarded for the split second by time alone.
- With reduced motion set: no slide, the guard unchanged.
- 0.6 s is the builder's choice, the length the grid's own second-press guard uses (`Matrix.tsx` `guardGrid`). He is told, not asked.

### What the guard covers

- The whole moved line: Approve, Refuse, its dates and its paperclip. Also a moved "Also since you last looked" line's dates.
- The button that takes keyboard focus automatically, moved or not.
- The note's Undo, for the split second after the note appears or changes.
- Approve all's approving tap, for the split second after the arming tap.
- Every line when the page comes up from behind the grid, and after a press on the note.
- It is asked at the press's start and at its click. A press that began inside the guard is refused however late it lifts.
- A refused press is stopped whole: it opens nothing, closes nothing and leaves the note and its timer alone.
- Lines that did not move stay pressable at once (the D262 lesson).

### The bugs, each with steps, what he would see, and the fix

1. **Double tap decides the next person.** Tap Approve on Ranger, tap again 0.3 s later: Blade is approved and told. *Fix:* the guard.
2. **A long press across the guard.** Finger down at 0.4 s, up at 0.9 s. *Fix:* asked at the press's start.
3. **Mouse double-click.** The next line slides under a still pointer. *Fix:* the guard, plus a double refused within 32 px and one second of the deciding press.
4. **A second Enter.** Approve the last of two lines by Enter, press Enter again: the line above is approved. *Fix:* the focused button is guarded; a repeating key never decides. Focus moves only after a keyboard press and never scrolls the page; with no line left it goes to "All".
5. **The foot of the list.** Deciding the last line shortens the page and the line above comes down under the thumb. *Fix:* the permanent room under the list removes most of it; what remains is caught because places are measured before and after.
6. **Twin lines.** Ranger's "10 Feb AM" approved, "10 Feb PM" slides into the same place looking the same; he taps again a second later. The guard cannot stop it. *Fix:* the slide and the note naming "AM". Q4's demo uses this case.
7. **A red reason pushing lines down.** A refused press shows its reason and may make the line taller. *Fix:* it passes through `apply`, so the lines below are measured as moved and guarded.
8. **The note's Undo under the thumb.** A double tap's second tap lands on it. *Fix:* guarded.
9. **Double tap on the note's Undo.** The second tap falls on the line beneath. *Fix:* a press on the note guards every line.
10. **A press begun on Blade's Undo, finished after Ranger's note replaced it.** Ranger is put back. *Fix:* the press is bound to its note.
11. **Two quick decisions.** One note at a time; it names the newest; its Undo takes only that one.
12. **The note's Undo taking an older step.** *Fix:* the note carries its decision's step. That step is passed through the one Undo door and checked inside `globalUndo` right after `newestUndoable()`; a mismatch does nothing and blocks nothing. The note is retired before the Undo is tried. The note also leaves whenever Undo's own state changes (`subscribeUndo`) and the next step is no longer its own.
13. **Both Undo buttons.** Start on the note, finish the top bar first: the note press does nothing. A top-bar press finished after the note's Undo takes one further step, as that button always does — tested, not changed.
14. **A refused Undo.** An OML filed since: the app's own words once, the note gone, no second press possible.
15. **The note left up.** It leaves: at a press that does something outside it; after its time; on a change of period, squadron or signed-in person; when the page goes behind the grid or is left; when the OIL tracker or another window opens over the page. A scroll does not close it.
16. **Two notes at the foot.** The decision note takes any passing note down at once (not a fade); a passing note arriving retires the decision note. Step 0 checks whether the "Answer OIL" bar can stand here; if so the note stands above it.
17. **"Undid: …" over the restored line.** The line is brought into view against the space above the note's place.
18. **A refused press.** The line stays, reason in red, no note, no slide.
19. **A command rolled back.** No success note, no bell line.
20. **Approve all, part success.** The blocked line stays with its reason; the note says what went through; one Undo restores only those.
21. **A refusal that removed an older refused bid.** The note's Undo puts both back.
22. **A line split by a part decision on the grid.** Back shows the days still waiting as their own lines.
23. **Approve all re-armed.** Arm for Ranger; a request arrives and leaves; one tap approves Ranger. *Fix:* the first change cancels the arming for good.
24. **Approve all double-tapped.** *Fix:* the approving tap is ignored inside the split second.
25. **"Back ▴" double-tapped.** Not checked on the running app. *Fix:* the guard on the page coming up.
26. **Phone month chips.** The chip of a month's last request vanishes at the tap and the list jumps a further row. Q8.
27. **A changed request that still waits, hidden on Back.** Q9.
28. **The blank card.** Q10.
29. **New dots, the bell, the figures on moved lines, the OIL tracker.** No change in behaviour; each has an acceptance check in step 5.
30. **Several admins, later.** A line leaves with no tap of his. The measuring runs from the commit listener, so the guard covers it. A note saying who decided is filed for the database step.
31. **Redo across periods.** Still switches Approvals to the request's period though the request is no longer listed. Told to him.

---

## 4. Faults 1 and 6, and Approve all's arming

- **Fault 1 stands** as a store fix: `sync.ts` `approveWhy`, last check after `heldWhy`. Two blind readers.
- **Fault 6: nothing to build.**
- **Arming stands, widened:** cancelled for good at the first change to what it covers (lines, dates or parts); cancelled on leaving for the grid (Q7); the approving tap refused inside the split second.
- **Not carried over from the earlier plan:** `standingRows`, `tripChanges`, the `opened` line, the grey-line figures, Q1–Q4. One piece returns in a small form if he picks Q9 A: the ids of waiting requests changed during a grid trip.

---

## 5. The plan for round 15, test first

**Step 0 — before anything is removed.**
- His answers to Q1–Q10.
- The test bed: `leavewar/m4list.test.tsx` (the page and slim bar together, a clock the tests step), and real-browser cases with the real page and top bar.
- Replacement tests written for every test listed under "delete" and "rewrite" below, before the old ones go.
- Three checks: the "Answer OIL" bar on the Leave War; the Discard card's anchor for a press on the note; every window that can open over Approvals.

**Step 1 — the approve door (needs Q6). Changes what is saved.**
- Tests first in `m4decide.test.ts`: refused LL beside waiting OL, approved through the day's list and through the bid window → refused with the sentence, records unchanged; a medical on the other half is still the reason named.
- Keep working: Approve all with a blocked line; Auto-approve; "All days"; a bid just placed never blocks itself.

**Step 2 — the waiting-only list, current figures and disarming together (needs Q5, Q7, Q9).**
- Tests first:
  - Approve and Refuse each take the line off, with counts down.
  - A blocked press stays with its reason.
  - Undo → back and outlined. Redo → gone.
  - Approve all, whole and part success.
  - Look-only trip → same lines, same place.
  - A grid decision, then Back → not listed.
  - Monday–Wednesday waiting, Tuesday decided on the grid → Monday and Wednesday independent, refusing Wednesday leaves Monday.
  - Round 14's journeys 3, 4, 5, 6, 7, 8, each reaching the grid through another waiting request.
  - Arm, a request arrives and leaves, one tap approves nothing.
  - Arm, move the bid, Back.
  - The outline gone after a trip.
- Then the removal of section 1.

**Step 3 — the Undo door's identity check.** A narrow optional "only this step" passed through `undoPress` and `runUndo` to `globalUndo`. Tests first in `undo/timeline.test.ts`: a mismatch undoes nothing and blocks nothing; a match behaves as today. It is shared Undo code: two blind readers.

**Step 4 — the note, the guard, the slide and the keyboard together (needs Q1–Q4, Q8).**
- Tests first, unit, on the stepped clock:
  - the guard's rules of section 3, one test each;
  - an ignored tap leaves the note and its timer;
  - the note's words from the outcomes;
  - each way the note leaves;
  - a press bound to its note (touch, mouse, Space);
  - both orders of overlapping Undo presses;
  - a refused Undo.
- Tests first, real browser, by touch at 402, by mouse and by keyboard:
  - Approve double-tapped decides one;
  - a long press;
  - separate Enters, held Enter, Space, the last request;
  - "Back ▴" double-tapped decides none;
  - Back slides nothing;
  - scroll then decide slides only the lines below;
  - at the foot of the list, wait out the note, then tap;
  - reduced motion.

**Step 5 — records, reads, walk.**
- Rulings to mark as narrowed by D4036 beyond those its row names, each fixed in the same change: D1467's grey line (if Q5 A), D2881, D2921 and D1430's decided look on Approvals, D1435, D1444 / D1464, D1506's "lit lines", D4006's Redo reading.
- The Leave War page's lines, `raptor-port/docs/ui-contracts.md`, the comments.
- Backlog items: the old-refusal block in the windows; who-decided notes and unsendable Teams messages at the database step.
- Acceptance checks:
  - AM and PM apart; a whole day over two halves; a weekend across months.
  - Under New: the dot and count after Undo, and the last New line leaving.
  - The bell: an unread line goes with Undo, a read one says "taken back", a refused or ignored press sends none.
  - Days, LVE Bal and Lowest Avail on surviving lines, with OIL and two people on one day.
  - OIL tab, My leave and the person window returning to the same dates, dots and place.
- Walk at 360, 402, a narrow desktop and a desktop at 125%, with real touch.

**Delete** (each asserts a decided or grey line, or the one-tap change of mind on the list); its saved-record half moves first:
- `m4page.test.tsx`:
  - "D1428 one tap on Refuse turns an approval into a refusal…";
  - "D1421 a lit line stays where it is until the dates change…";
  - the five M3 tests (their Undo and Redo sequences move to the windows);
  - "refused here, its bid then deleted on the grid…";
  - "grid decision stays grey beside a visit approval…";
  - "a grid split keeps the visit's two surviving approvals live".
- `m4ride.test.ts` "refusing a two-day grid approval keeps both dates and frees both days" (keep: two saved dates, two days freed, balance 20).
- `ui/msq-guard-discard-warswitch.test.tsx` "Approve, Refuse, Approve then two Undos restore the first approval with both buttons working (D1428)" (and the three-decisions journey at its lines 478–504, moved to the windows).
- `e2e/leavewar.spec.ts` "a decide button lit never moves an edge… (D1435)" (keep a waiting-width measure before and after a slide).
- The decided half of the two Approvals cases in `e2e/decidelook-leavewar.spec.ts`.

**Rewrite, red first.** The rule is not "same steps": the resulting state decides the expectation — a request that ends waiting is listed and outlined; one that ends decided is not listed.
- `m4page.test.tsx`: every test listed for rewriting in the first plan, plus:
  - "a round trip between periods at the bar ends the old visit" (it presses a vanished line's dates; add a second waiting request);
  - "a grid decision inside one run greys only its day" (now the split test above);
  - "D2881…", "D2921…" and "D1430…" (keep the waiting tick and cross on desktop, none on phone, the divider, the sizes);
  - the Pick dates tests R2-1 and R3-1 (check requests, counts and bell lines, not "no lit button");
  - "a refused bid moved across New Year…" (Undo: refused, not listed; Redo: waiting in January, outlined).
- `ui/msq-guard-discard-warswitch.test.tsx`: those listed in the first plan, plus:
  - "D672 — Undo reveals a request hidden by …" (March and New);
  - the one-physical-pixel test (measure the restored line);
  - "a grid approval brought back by Redo keeps the pending figures (D1189, D1192)";
  - "Undo and Redo ring the OL alone, even when refusing it displaced a refused LL…".
- `e2e/leavewar.spec.ts`:
  - "on a PC the list keeps its own place across 'Back to Approvals'…";
  - "Undo row on Approvals shows the pending then approved request across periods (D4006)";
  - "Undo landing in the same Approvals list clears the headings (D672)";
  - "D1444 on a phone deciding a month's only request keeps its chip…" (under Q8).
- `scripts/drawcheck/specs/appr-scroll.mjs`: its slim-bar, Back and short-list journeys.

**Must stay green:**
- All of `ui/apprscroll.test.tsx`.
- The ring cases in `clashwayout.test.tsx`.
- `ui/litdecide.test.tsx`, `m4bell.test.ts`, `m4decide.test.ts`.
- `m5a-readers.test.ts`.
- The period-switch and typed-work cases in `msq-guard-discard-warswitch.test.tsx`.
- The D1506 case in `leavewar/ui/balances.test.tsx` ("Approvals: My leave → OIL → ✕ comes back to Approvals…").
- The slim bar's ✕ double-tap cases.
- In `m4page.test.tsx`: "Auto-approve over a refusal…", "★8…", "16…", the header and New tests, "17…", the paperclip, the keyed chips, "14…", R3-2, R2-2, and the day's-list block.
- Still not checked by me: `undoland.test.ts`, `msq-fix4-approvals-pick.test.tsx`.

---

## 6. What he must see before the build

**The count sentence on the Leave War page** ("the tab's count and Approve all count only what is still pending") is right: it is D1421's own, not narrowed. Unsaid but ruled elsewhere: the tab counts every period; Approve all counts the lines shown.

**Decided by the builder, told to him, not asked:**
- The split second is 0.6 s.
- The ignored tap covers the whole line.
- A double tap on Approve all approves nothing.
- Approve all, once cancelled, never comes back armed.
- The highlight after a keyboard press.
- No screen-reader words (D3071).
- The Undo checks.

**Told to him:** a change of mind on the list is now by Undo; the Redo-across-periods reading.

**The scene for every question.** Saber (admin) on Approvals on his phone. Ranger's LL for Thu 12 Feb, Blade's OL for Mon 16 – Wed 18 Feb, Hex's LL for Fri 20 Feb wait. "3 pending". Every picture says whether it is the real app, put together, or a drawing, and a fresh reader checks the page first (D4035).

**Q1 — Where the note stands.**
- Pictures: the list with a mark on Ranger's Approve; after the tap, Ranger gone, Blade in his place, "2 pending", the note; the list scrolled to its end, the last request clear above the note, with the empty room that is now always under the list; the same after Undo, "Undid: …" in the note's place and the restored line clear of it.
- A (recommended): at the foot. B: at the top under "Approvals".

**Q2 — The note's words** (a proposal, for the usual draft and review).
- A (recommended): "Approved Ranger's LL · Thu 12 Feb", Undo. B: "Ranger approved", Undo.
- Also shown, and said plainly: after Approve all the note gives a number and names nobody — "Approved 3 requests"; and with one blocked, the note for the two that went through beside the blocked line still showing its red reason.
- Pictures at 360 wide, including the longest case, a half day.

**Q3 — How long the note stays.**
- A (recommended): until his next tap that does something elsewhere, or six seconds. B: until that tap only. C: four seconds.
- Shown: an ignored second tap leaves the note up.

**Q4 — The slide and the ignored tap. A moving demo, not stills.**
- A short recording, or a page he can tap on his iPhone, showing: the slide; a second tap ignored; a tap a moment later taken; the twins "10 Feb AM" and "10 Feb PM"; an Undo with the lines sliding down as the request returns; the same with reduced motion.
- A (recommended): the buttons look the same during the split second. B: the moved lines' buttons faded for it.

**Q5 — A request decided on the grid, then Back.** He taps Hex's dates, approves Hex on the grid, presses Back.
- A (recommended): Hex is not on the list.
- B, as today: Hex stays, grey, "Already approved by Saber".
- B's true cost: the list would again have to carry lines across the trip to the grid — the kind of fault rounds 10 to 14 kept hitting — and this round would need re-planning. A changes the reading he accepted under D1467.

**Q6 — Approving an old refusal while another request waits on the same hours.** Ranger's refused LL and waiting OL on Tue 10 Feb, in the day's list.
- Today the LL can be approved with the OL still waiting, which breaks "leave never takes a second kind on the same hours". That is the fault; it is not offered as a choice.
- (1) Recommended: that Approve is greyed, as when a medical holds the day.
- (2) Pressable, then refused: "Tue 10 Feb holds another bid at that time — decide it first".

**Q7 — "Approve 3 — tap again", then a look at the grid.**
- (1) Recommended: back to "Approve all 3".
- (2) Still armed after a look only; any real change still cancels it for good.

**Q8 — The month's chip after its last request is decided (phone).**
- Picture: six months holding requests, so the sixth chip stands alone on a second row; he approves that month's only request.
- A (recommended): the chip stays, dimmed, until he picks other dates or another period, or leaves Approvals; a picked chip stays.
- B: it goes at once and the list jumps up a row.

**Q9 — Back after changing a request that still waits.** February is picked. He taps a February request's dates, moves it to March on the grid, presses Back.
- A (recommended): the list shows All, the moved request outlined in blue and in view. A look-only trip keeps February and his place.
- B: February stays picked; the list says "Nothing here for these dates" while the header counts 1.
- Cost of A: the page notes which waiting requests changed during the trip — small, read from the records, but one more thing to test on both sizes.

**Q10 — The card when a period's last request is decided and another period still has some.**
- Picture: the card today — empty, only "+2 pending in JAN – DEC 27 ›".
- A (recommended): a line of words in the empty space (drafted and reviewed in the usual way).
- B: as today.

Walk: not run — a read-only plan.
Rulings: none made here.
Files changed: none.