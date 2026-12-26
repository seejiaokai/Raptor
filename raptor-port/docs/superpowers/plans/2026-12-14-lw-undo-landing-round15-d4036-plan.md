# Round 15 plan, D4036

**How I worked, and what I did not do.** Read-only; no file changed. Paths are under `raptor-port/src/`.

- **Read whole:** `leavewar/ui/ApprovalsPage.tsx`, `leavewar/approvals.ts`, `leavewar/ui/lwnav.ts`, `leavewar/LeaveWarPage.tsx`, `leavewar/ui/gridguard.ts`, the earlier plan, the Fable review, both blind checks, round 14's faults sheet (`D:/raptor-work/396/copy15/FAULTS-14.md`), and the full rows of D4036, D1421, D1428, D1467, D1506, D1544, D4013, D4006, D4026, D4029, D4035.
- **Not read whole, against your instruction:** `leavewar/state/store.ts` and `leavewar/sync.ts` (about 780,000 characters together). I read the functions named below in full. `state/undo-wire.ts`, `undo/timeline.ts`, `ui/topstate.ts`, `ui/toast.ts` and `leavewar/ui/Matrix.tsx` were read by section.
- **Tests:** `leavewar/m4page.test.tsx` read to line 952; the other test files by title and search only.
- **No test was run.** This copy has no installed packages (`raptor-port/node_modules` is absent); my one attempt did not start. Every claim below is from reading.
- **Look-only rows:** none exist for `[LW-UNDO-LANDING-GAPS]`. The Approvals look-only rows found (D3252, D3251, D3156, D3126) are about the file window and do not touch this.

**The design in one paragraph.** The list is `linesOfWar(war)` (pending lines only), drawn afresh from the records on every change. Nothing about a decided line is remembered. Four small pieces of view state remain, none holding a record id that must be followed: the red reason of a refused press (by line key), the blue outline, the note, and the tap guard's clock.

---

## 1. What D4036 removes

**Goes — `leavewar/ui/ApprovalsPage.tsx`, in `ApprovalsPage`:**
- `rowsRef` as a remembered copy, with its `restored` field, and the layout effect that writes the drawn rows back into it.
- The `visit` WeakMap and all four resets: the `[periodId]` layout effect, `setFilter`, the ring-ask effect, and the marking in `apply`.
- The `onCommit` listener's first branch (`followDecision`, the `displaced` lines, `restoredVisitRows`). The second branch shrinks to: on an Undo or Redo while the page is up, disarm Approve all, clear the outline, clear the red reasons, drop the note.
- In `runs`: the `decisionRows(cur.restored, …)` path and the `visitRows` merge.
- In `rows`: the `if (r.msg?.kind === 'stale') return r` skip.
- In `apply`: the patching of rows with new ids and `lit`. In `press`: the toggle `r.lit === to ? 'pending' : to`.
- In `targets`: the `r.lit ||` half.
- In `Line`: the `lit-approved` / `lit-refused` / `stale` classes, `disabled={stale}`, `aria-pressed`, `decideLook(r.lit, …)`, the `s-a` / `s-r` box states, and the "Approved" / "Refused" words.
- Keep `word()`'s hidden longer word, so no button changes width (D487).

**Goes — `leavewar/approvals.ts`:** `followDecision`, `restoredVisitRows`, `visitPieces`, `visitRows`, `decisionRows`, `currentLine`, the `DecisionStep` type, the `requests` helper, `ApprRow.lit`, and the `'stale'` kind of `ApprRow.msg`. In `figuresOf`, the `p.state === 'refused'` branch and the `p.iid ??` read go dead; no other file calls `figuresOf`.

**Goes — elsewhere:**
- `leavewar/sync.ts` `absencesInStep`: only `approvals.ts` uses it.
- The export of `lineStale` in `store.ts`: only those two files use it.
- `leavewar/ui/approvals.css`: the `.appr-line.stale` rule and the decided look on Approvals lines.

**Still has a job:**
- `linesOfWar`, `pendingCount`, `pendingElsewhere`, `ownDays`, `figuresOf` (pending lines) — unchanged.
- `store.ts` `decideRequests`, `decideWhy`, `staleWhy`, `decideRequest`, `leaveRunAt` — whole. The bid window (`ui/BidPicker.tsx`) decides approved and refused parts through them, and `staleWhy` is the store's guard against a press on a changed record.
- `state/undo-wire.ts` `requestLanding`, `warDestination`, `snapView`, and `lwnav.ts` `askApprStep` / `apprStepAsked` / `clearApprStep` — the Undo landing (D4013, D4006). The page's landing effect stays, ringing only a line that holds one of the step's request ids.
- The ring-ask effect ("Decide it in Approvals ›", D1542) — it reads the rows of the last drawn render, never merged back.
- `listY`, and `apprY` in `LeaveWarPage.tsx` `Body` — the scroll place across Back.
- `prev` / `openApprovals` — the New dots.
- The "Pick dates…" click-taker.
- A new small map of red reasons by line key, replacing what `visitRows` carried for a refused press.

---

## 2. Each known fault and case

**Round 14's eight**

| # | Fault | Under D4036 | Why |
|---|---|---|---|
| 1 | Old refusal approved over a newer pending bid | **Changed, still open** | A refused bid is never on the list, so it cannot be pressed on Approvals. The day's list and the bid window still reach it: `decideRequestById` → `doorApprove` → `approveWhy`, which never checks for another waiting bid. Step 1 stands. |
| 2 | Approve all stays armed | **Still open** | `armed` is separate from the lines. Step 3 stands. |
| 3 | Grey approval after Undo across periods | **Closed** | No `visit` map to wipe, no grey line. After the Redo on the grid and Back, Ranger is simply not on the list. |
| 4 | Deleting Tuesday disables Wednesday | **Closed** | An approved Mon–Wed leave is not on the list; nothing carries an id to go stale. |
| 5 | Undo at the slim bar loses decisions | **Closed** | (a) Tuesday restored as approved is not on the list, which is right. (b) Tuesday refused again is not on the list; Wednesday's pending line leaves with the Undo. Both two-trip journeys stay as tests with those expectations. |
| 6 | Two halves: wrong line first, wrong Placed time | **Closed by deletion** | It lived in `decisionRows`. After the Undo the lines are plain pending lines, each with its own Placed time, oldest first, the outline on the first. After the Redo nothing is on the list. |
| 7 | One grey day says three days | **Closed if Q5 is A** | No grey lines. Under Q5 B it stays open. |
| 8 | Undo outline survives a grid decision | **Closed, with a belt** | The outlined line leaves the list. Step 3 still clears `ring` when the page goes behind the grid, so an Undo there within six seconds cannot re-light it. |

**The review's seven extra cases**
- 1 (month chip wipes the mark), 4 (middle day moved), 5 (approved leave re-typed): **closed**, same reason as 3 and 4.
- 2 (armed, then the bid moved): **still open.** A move keeps the bid's id, and the signature holds only keys and ids. Step 3 adds the dates to the signature and disarms on leaving for the grid.
- 3 (armed, look only): **still open** — Q7.
- 6 (fault 1 from the day's list): **still open** — step 1.
- 7 (grey lines keep old figures): **closed if Q5 is A.**

**Both checks' findings**
- *`followDecision` protects neighbouring lit lines (Astra High 1, Opus F1)*: **moot.** No lit lines to protect. The tests that guarded it change (section 5); their saved-record truths move to store tests.
- *Refuse takes days never opened (High 2, F2a)*: **moot on the list.** No approved line carries a Refuse.
- *Old refusal outlined; new approval cannot be changed (High 3, F2b)*: outline part **closed** (only a waiting line holding the step's own request id is outlined). The `decideApprovedWhy` block is **unchanged in the windows**, older than this job — file it.
- *Looks counted as changes (Medium 5, F4)*: **moot.** Nothing asks "did something change".
- *Outline on the wrong half (Medium 6)*, *`opened` set by the wrong doors (F6)*, *which days Back's buttons own (Q3, Q4)*: **moot.** Back outlines nothing and owns nothing.
- *Back restores the old scroll over a new destination (Medium 7, F9)*: **changed.** There is no destination; the old place is given back as today, the browser trimming it if the list got shorter.
- *Flash of the old copy on Back; ring ask dropped (F7)*: **closed.** The hidden page already re-draws on every store change (`useVersion()` at the head of `ApprovalsPage`).
- *Reason order in the approve refusal (Medium 9)*, *greying in the windows (F9, Q-F)*: **stand** — step 1, Q6.
- *Two lines for one leave-day (F8)*: **moot.**
- *Earlier plan's finding 20* (a moved refused bid becomes pending and keeps its id): Astra's trace, **not checked by me**; the design does not depend on it.

---

## 3. The bugs D4036 could bring

Each: the steps, what he would see without the fix, and the fix in the plan. All are from reading; none was run.

**The tap and the slide**

1. **Double tap decides the next person.** Saber taps Approve on Ranger; a second tap lands 0.3 s later on the same spot. Ranger's line has left and Blade's stands there: Blade is approved too, and Blade's bell line is sent. *Fix:* the guard. For 0.6 s after the list changes, a press on Approve or Refuse of a line whose place changed is ignored. 0.6 s is the length the grid's own second-press guard uses (`Matrix.tsx` `guardGrid`), whose comment records a touch click arriving about 440 ms after the close.
2. **A press that began during the guard and lifts after it.** Finger down at 0.4 s on Blade's Approve, lifted at 0.9 s: the click arrives after the guard ended and decides Blade. *Fix:* the guard is asked at the press's start (pointer down, or key down) as well as at the click. This mirrors the "from the lift" lesson in the "Pick dates…" click-taker.
3. **Mouse double-click on a PC.** The pointer does not move; the next line slides under it; the second click decides it. Windows' double-click time is up to 0.5 s. *Fix:* a click the browser counts as a double (`detail >= 2`) never decides, whatever the time, plus the 0.6 s.
4. **Keyboard.** (a) Enter held on Approve repeats. If focus is moved to the next line, the whole list is approved. (b) If focus is not moved, it falls to the page and the next Tab starts from the top. *Fix:* focus goes to the same button of the line that took the place (the line above if it was last, "Approve all" if none); a repeating key never decides; the guard's time applies to keys too.
5. **At the foot of the list the line above comes down.** On a phone scrolled to the very bottom, Saber decides the last line. The page gets shorter, the window's scroll is trimmed, and the line above arrives under his thumb. *Fix:* when the screen's own place moved with the change, every line is guarded, not only those below. Walk at 360 and 402.
6. **Twin lines.** Ranger has LL on Tuesday morning and Tuesday afternoon, two lines placed together. Saber approves "10 Feb AM"; "10 Feb PM" slides into the same place, looking almost the same. He thinks the tap did nothing and taps again after a second: PM is approved. The guard cannot stop this. *Fix:* the slide (he sees movement) and the note naming "AM". Q4's pictures use this case, so he judges it himself. Walk it.
7. **The grid's rule against time-only guards (D262).** A time alone once dropped a deliberate quick click on another day. *Fix:* lines that did not move (those above the one decided) are not guarded.
8. **The slide.** Without it the lines jump. *Fix:* each line that moved is animated from its old place over about 0.2 s, by the browser's own animation as `ui/toast.ts` already does; no ghost of the decided line is kept. With reduced motion set there is no slide and the guard stays. In unit tests there is no animation; the guard is tested by a clock the tests can step.

**The note**

9. **The note's Undo under the thumb.** The note appears at the foot. If the decided line was low on the screen, a double tap's second tap lands on the note's Undo and the decision is silently taken back. *Fix:* the note's Undo ignores presses for the same 0.6 s after the note appears or changes.
10. **Double tap on the note's Undo.** The first tap undoes and the note leaves; the second falls on the line under where the note stood and decides it. *Fix:* a press on the note starts the guard for every line.
11. **Which decision it undoes after two quick decisions.** Approve Ranger, then Blade. *Design:* one note at a time; Blade's replaces Ranger's and names Blade; its Undo takes Blade only. Ranger is then next on the top bar's Undo.
12. **The note's Undo taking an older step.** If the note outlived its decision, its Undo would take whatever the top bar's Undo would take next. Worse: after a refused Undo the timeline marks the step blocked and the next press takes the step before it (`sayBlocked` in `undo/timeline.ts`). *Fix:* the note remembers `undoMark()` as it stood right after its decision. Its Undo runs only while `undoMark()` still equals it, through the one Undo door (`globalUndoEngine().undo()` in `ui/topstate.ts`, as the Events window's Undo does). The note leaves on any commit that moves the mark, and after one press whatever the answer. Where the decision made no undo step, the note shows without an Undo.
13. **Top bar's Undo and the note's Undo together.** Whichever lands first takes the decision; the commit drops the note; the other press, if on the note, does nothing. One step each, never the same decision twice — an undone step is not offered again by `newestUndoable`.
14. **A note left up while he goes elsewhere.** *Fix:* the note leaves at his next tap anywhere outside it (a tab, the period link, a chip, the bell, a line's dates) and after its time. A scroll makes no tap and does not drop it. It lives inside the page, so leaving Approvals, a member view or a sign-out takes it with the page.
15. **The note's Undo after something else changed the request.** Saber refuses Ranger's LL; an OML is then filed on that day (at the database step, by Ranger). The Undo is refused in the app's own words (`store.ts` `restoreBlocker`: "Can't undo that — Ranger's OML now holds 12 Feb, and a bid can't go over it"), or by D148's "someone has since changed it". *Fix:* same door, same words, note gone.
16. **The note covering a line on a phone.** At the foot it sits over the last line in view. *Fix:* the list gets room at its foot the height of the note, so the last line can be scrolled clear. Walk on his iPhone's size, where the browser's own bar stands at the foot.
17. **Two notes at the foot.** The app's passing note ("Undid: …") is drawn at the same place. *Fix:* the decision note takes any passing note down as it arrives (as `ui/SecDefaultSnackbar.tsx` does with `clearToast()`). The "Undid" note only arrives after the decision note has left.

**Presses that do not go through**

18. **A refused press must not leave the list.** Approve on a man whose Delete posting refuses the day. *Fix by construction:* the list is read from the records, never moved ahead of them. Outcome `refused` → the line stays, its reason in red, no note, no slide, no guard. Outcome `stale` (only possible once other admins write) → the reason as a passing note, since the line is going anyway.
19. **A command the commit rolls back.** `decideRequests` then answers every line "Couldn't decide that — the week is locked, or something else refused it". *Fix:* the note counts what really left — the lines whose requests no longer wait after the command — never the presses.
20. **A refusal that takes other records with it.** `decideRequest` removes an older refused bid on the same half when a new refusal is made. On the list this shows nothing; the note's Undo puts both back, being a plain Undo. Test it.
21. **A line split by a part decision.** Only the grid can decide part of a run. On Back the list shows the days still waiting as their own lines (`linesOfWar` starts a new line after a gap). A line whose first day was decided gets a new key, so its red reason and outline are dropped — acceptable, they were about the old line.

**Around the list**

22. **Phone month chips.** `monthOnPage` keeps a chip "while any line of its month stands on the page" (the reading under D1444 / D1464). With decided lines gone, the chip of a month's last request vanishes at the tap; where that empties a row of chips, the list jumps a further 42 px. *Fix (Q9):* a chip that stood during this choice of dates stays, dimmed, until he picks other dates, changes period or leaves Approvals.
23. **Approve all double-tapped.** Today a quick double tap arms and fires at once: every request shown is approved without "tap again" being read. Older than D4036, same family. *Fix (Q8):* the approving tap is ignored within 0.6 s of the arming tap.
24. **Approve all with a blocked line.** The good lines leave; the blocked one stays with its reason and is guarded while the rest slide; the note says how many were approved; one Undo brings all back.
25. **"Back ▴" double-tapped.** The slim bar's Back is at the foot right; on a phone a line's buttons are at the right. The second tap can decide a line. `guardGrid` swallows only clicks on the grid (`.mx`); I found no test of this. **Not checked on the running app.** *Fix:* the guard also starts whenever the page comes up from behind the grid.
26. **What Back keeps.** Kept: the dates picked, the New dots and the "since you last looked" moment (`prev` is set once per visit), the scroll place. Dropped when the page goes behind the grid: the armed Approve all, the outline, the red reasons (they may no longer be true), the note.
27. **New dots.** A request put back by Undo is the same record with the same Placed time, so it wears its dot again if it was new. Under "New", when the last new line is decided, the "Also since you last looked" lines move up; they have no buttons where the thumb is.
28. **The bell.** Nothing changes in what is sent. One improvement: a change of mind is now an Undo, which takes back the member's unread line and leaves "taken back" on a read one (`m4bell.test.ts`, "an unread line goes with the Undo…"); a second tap used to send a second line. At the database step a Teams message cannot be recalled, so bug 1's guard matters more — file a note for that step.
29. **Figures on the lines that move up.** `figuresOf` is run for every line on every store change, so LVE Bal and Lowest Avail are as they stand now. After a refusal other lines can change their figure as they slide (a refusal frees the day). Correct, but new to see together — a walk step compares a moved line's figures with the person window.
30. **OIL tracker over Approvals (D1506).** The page stays up under it. The tap that opens it drops the note. "Its lit lines" leaves that rule's wording. An OIL request approved on the list changes the tracker's balance as before.
31. **Several admins, at the database step.** Another admin's decision makes a line leave under Saber's thumb with no tap of his own. The guard is tied to the list changing, not to his press, so it covers this. Not built now and worth filing: a note saying who decided it; the armed Approve all already disarms on any change.
32. **A period finished while another still has requests.** The card is blank — no words, only "+2 pending in JAN – DEC 27 ›". The two empty messages in `body` cover "nothing anywhere" and "nothing for these dates", not this. It exists today, but D4036 makes it the normal end of a list. File it; any new words are his to see first.
33. **Redo across periods.** D4006's Redo reading was the agent's, never told to him. Under D4036 a Redo of a decision in the other period switches Approvals there and shows a list without the request. The plan keeps the switch as built; tell him plainly in the report.

---

## 4. Faults 1 and 6, and Approve all's arming

- **Fault 1 — stands whole as a store fix.** `sync.ts` `approveWhy`, as its last check after `heldWhy`: refuse when another undecided bid of his holds the same hours (the bid itself excluded, the opposite half allowed), in `decideWhy`'s words "…holds another bid at that time — decide it first". Whether `bidHeldWhy` also greys the windows' Approve is Q6. It changes what is saved: two blind readers.
- **Fault 6 — nothing left to build.** Its code is deleted. Keep the journey as a test.
- **Arming — stands.** One effect on `shown`: going behind the grid runs `setArmed(null)` and `setRing(null)`. Add the lines' dates to the signature `sig`. Q7 asks him about the look-only case.
- **Not carried over:** `standingRows`, `tripChanges`, the `opened` line, the "did a bid or leave change" test, the scroll and outline on a changed return, the grey-line figures, and Q1–Q4 of the earlier plan.

---

## 5. The plan for round 15, test first

New test file `leavewar/m4list.test.tsx`: the page and the slim bar mounted together (the `Visit` wrapper of `m4page.test.tsx`), with a clock the tests can step for the guard.

**Step 1 — the approve door (needs Q6).**
- Change: `sync.ts` `approveWhy`, and `bidHeldWhy` if Q6 is (1).
- Tests first, in `leavewar/m4decide.test.ts`:
  - refused LL beside pending OL, approved through `decideRequestById` and through `decideRequests` → refused with the sentence, records unchanged;
  - a refused whole-day LL, a pending AM bid and a medical on PM → the answer still names the medical.
- Keep working: Approve all with one blocked line beside a good one; Auto-approve; "All days"; a bid just placed never blocks itself; D1544's greyed Approve.

**Step 2 — the list shows only what waits (needs Q5).**
- Tests first, pressing the real buttons:
  - Approve → the line is gone, the leave stands, the header and tab counts are one lower. Refuse the same.
  - A blocked Approve → the line stays with its reason, records unchanged, then Refuse takes it off.
  - Top-bar Undo → the line is back in its place, outlined. Redo → gone, nothing outlined, nothing grey.
  - Approve all: all gone; with one blocked line it alone stays; one Undo brings all back.
  - Slim bar, look only → the same lines, the same place.
  - Slim bar, decided on the grid, Back → not on the list.
  - Round 14's journeys 3, 4, 5 (both, two trips each), 7 and 8, and the review's cases 1, 4 and 5, with section 2's expectations.
  - A refusal that removed an older refusal, undone → both back.
  - Round 14's fault 6 journey → after Undo, Tuesday morning (08:00) first and outlined, Wednesday (09:00), Tuesday afternoon (10:00).
- Then the removal of section 1.

**Step 3 — leaving for the grid (needs Q7).**
- Change: the `shown` effect; `sig` with dates; the red reasons cleared.
- Tests first: round 14's "A4 Undo of a grid decision must disarm Approve all…"; armed then the bid moved; armed then a look only; the outline gone after a trip.

**Step 4 — the guard (needs Q4, Q8).**
- A small pure helper (a new `leavewar/ui/tapguard.ts`) and its wiring in `press`, `approveAll`, the note's Undo and the page coming up.
- Tests first, on the stepped clock:
  - a moved line pressed at 0.1 s is ignored, at 0.7 s is taken;
  - an unmoved line above is taken at 0.1 s;
  - a press begun at 0.5 s and clicked at 0.9 s is ignored;
  - a double click and a repeating key are ignored;
  - the page coming up starts it.
- Real browser, new cases in `e2e/doubletap-more-leavewar.spec.ts`: Approve double-tapped by touch at 402 decides one request; double-clicked by mouse on a PC decides one; "Back ▴" double-tapped decides none.

**Step 5 — the note (needs Q1–Q3).**
- Change: a small bar drawn by the page, modelled on `ui/SecDefaultSnackbar.tsx`.
- Tests first:
  - it names who and what;
  - its Undo puts the request back, outlined, and the note leaves;
  - a second decision replaces it;
  - top-bar Undo drops it;
  - a tap elsewhere and its time drop it;
  - a refused press raises none;
  - Approve all says the number;
  - a refused Undo says the app's words, and a second press is impossible;
  - approve Ranger, approve Blade, top-bar Undo → no note, and nothing can undo Ranger from a note.

**Step 6 — the slide.** A layout effect in the page. Real-browser test: the lines below end one row higher, the animation is over within a quarter second, none with reduced motion. Unit test: nothing throws where the browser has no animation.

**Step 7 — chips, focus, the line's look (needs Q9).** `monthOnPage`; the focus rule; `Line`'s clean-up; the CSS.

**Step 8 — records, reads, walk.**
- Rulings marked as narrowed by D4036 beyond those its row names, each fixed in the same change (D201): D1467's grey-line reading (if Q5 A), D2881, D2921 and D1430's decided look on Approvals, D1435, D1444 / D1464's chip, D1506's "lit lines", D4006's Redo reading.
- The Leave War page's lines, `raptor-port/docs/ui-contracts.md`, the header comments of `ApprovalsPage.tsx` and `lwnav.ts`.
- New backlog items: bugs 28, 31 and 32, and the old-refusal block in the windows.
- Walk at 360, 402, a narrow desktop and a desktop at 125%, with a real touch.

**Existing tests to delete, because they assert a decided or grey line on the list** (`leavewar/m4page.test.tsx` unless said):
- "D1428 one tap on Refuse turns an approval into a refusal, and one on Approve turns it back"
- "D2881 the decided one wears the ring and the other turns grey…"
- "D1421 a lit line stays where it is until the dates change; then it leaves the list"
- the five under "Undo and Redo after a one-tap change of mind (M3)"
- "refused here, its bid then deleted on the grid: the light goes and the line says so"
- "D1467 D1421 — grid decision stays grey beside a visit approval through Undo and Redo"
- "D1421 D1467 — a grid split keeps the visit's two surviving approvals live"
- "D1421 D1467 — a grid decision inside one run greys only its day…" (both)
- `leavewar/m4ride.test.ts` "D4013, D1192 — refusing a two-day grid approval keeps both dates and frees both days" (it calls `decisionRows`; its saved-record half moves to `m4decide.test.ts`)
- the decided half of the two Approvals cases in `e2e/decidelook-leavewar.spec.ts` ("1536 wide: Approvals — the decided one ringed…", "390 wide: Approvals on a phone…"); the waiting look and the one-line half-day date stay.

**To rewrite, red first, same steps, new expectation** (Undo → waiting and outlined; Redo or a decision → not on the list):
- In `m4page.test.tsx`:
  - "AM to whole day, Redo shows and refuses the full day"
  - "two half bids become one whole approval with one decision"
  - "the next decision clears the Undo outline"
  - "grid approval replayed, refusing Tuesday keeps Wednesday working"
  - "Approve all with a middle attachment, split after replay" (both)
  - "Redo shows the new document on the approved leave"
  - "Back keeps the restored approval working, Redo" (both)
  - "LL retyped OL, Redo shows and refuses OL"
  - the three "replaced by … costs …"
  - "February filter keeps the weekend and Monday in one request"
  - the three "join in order … split, rejoin and open both papers"
  - "different remarks keep neighbouring approvals and their papers separate"
  - "refuse all selected days on the grid, replay and reopen them"
  - "Undo after the grid makes it … restores the visit's own approval on Back" (both)
  - "old refusals restored under a whole bid are history, only the bid is outlined" (its Redo half)
  - "Redo at the bar after Undo on the page keeps just the retyped approval"
  - "two halves replayed at the bar leave no stale line in either direction"
  - "a retyped PM leaves the other approved half alone"
  - "replay of a bridge decides only its date…"
  - "successive decisions replayed at the bar do not lose a neighbouring approval"
  - "Back before undoing grid … still allows the original approval on return" (both)
  - "a blocked approval leaves the Undo outline until a decision succeeds"
  - "a clash outline survives a successful decision"
  - "a renamed person keeps the request, archived" (both)
  - "a refused bid moved across New Year follows its period in both directions"
  - "Undo of clearing bids reveals both the pending and the refused request"
  - "★1 Approve → Undo → Redo…"
  - "D2921 on a phone the line's buttons carry no tick or cross…" (keep the waiting half)
  - "D1430 a decided line's box…" (keep the divider and the button-width half)
  - "A4 Approve all: the first tap only arms it…" (a clock step, if Q8 is A)
- In `ui/msq-guard-discard-warswitch.test.tsx` (read by title and search only, not line by line):
  - "D4006, D1421 — Redo lights the second distinct line restored by Undo"
  - "Undo splits adjacent grid requests restored in different states"
  - "D4013 — … Undo drops Ranger and reveals Blade pending, Redo reveals a usable refusal" (both sizes)
  - "a changed decision shows the current balance on both sides"
  - "Redo of two grid refusals frees both days"
  - "D4006 — grid path, the OL alone after Undo and Redo"
  - "a grid refusal brought back to Approvals frees the day"
  - "… shows current Days, LVE Bal and Lowest Avail here and after a return from 2027" (both)
  - "Undo shows the refused 12th with only the 13th pending"
  - "Approve pressed on the 13th changes the 13th line only"
  - "a tap on the 12th line never decides the 13th"
  - "Redo splitting a joined bid keeps each date independent"
  - "Auto-approve of existing bids restores a usable approval"
  - "Undo shows the first grid refusal with both days free"
  - "Approve all reveals changed requests outside the first month"
  - "D4006 a decision returns to its request on Approvals, pending on Undo and approved on Redo"
  - "D4006 Redo of Approve all brings back every changed line and rings the first"
- In `e2e/leavewar.spec.ts`:
  - "on a PC the list keeps its own place across 'Back to Approvals', the decided line still lit"
  - "Undo row on Approvals shows the pending then approved request across periods (D4006)"

**Must stay green, unchanged:**
- `m4page.test.tsx`:
  - "Auto-approve over a refusal leaves that history untouched"
  - "changing dates ends the visit even for a decision replayed at the bar" and "a round trip between periods at the bar ends the old visit" (their expectations already match; not run)
  - "approved here, put back to a bid on the grid: ONE line…"
  - "★8 two lines that join while drawn are ONE line"
  - "16 …", both D1430 header tests, "New 0 wears no dot…", "17 the slim bar says the page's count"
  - "D1178 a request with a document wears the paperclip"
  - "the month chips are keyed"
  - "14 Pick dates…", R2-1, R3-1, R3-2, R2-2
  - everything under "the day's list…"
- All of `ui/apprscroll.test.tsx`, including "the list keeps its own place across Back to Approvals…".
- The ring cases in `leavewar/clashwayout.test.tsx`.
- `ui/litdecide.test.tsx` (the windows keep the decided look).
- `leavewar/m4bell.test.ts`, `leavewar/m4decide.test.ts`.
- The period-switch and typed-work cases in `ui/msq-guard-discard-warswitch.test.tsx` ("Required P leaves Approvals in its period…", "Discard in the OIL tracker over Approvals…", "asks before a period switch…", "a January bid switches the period…").
- The D1506 cases in `ui/oiltracker.test.tsx`.
- The slim bar's ✕ cases in `ui/doubletap-more.test.tsx` and `e2e/doubletap-more-leavewar.spec.ts`.
- **Not checked:** `leavewar/undoland.test.ts`, `leavewar/msq-fix4-approvals-pick.test.tsx`, `scripts/drawcheck/specs/appr-scroll.mjs`, and "Undo landing in the same Approvals list clears the headings (D672)" in `e2e/leavewar.spec.ts`.

---

## 6. What he must see before the build

**The Leave War page's count sentence.** "The tab's count and Approve all count only what is still pending" is right. It is D1421's own sentence, which D4036 did not narrow, and with only waiting lines on the list it is true by itself. It leaves two things unsaid, both already ruled elsewhere: the tab counts every period (D1208, D1219), and Approve all counts only the lines shown under the dates picked. A line the rules refused still waits, so it is counted in both.

**One scene for every question.** Saber (admin) is on Approvals on his phone. Three requests wait, oldest first: Ranger's LL for Thu 12 Feb, Blade's OL for Mon 16 – Wed 18 Feb, Hex's LL for Fri 20 Feb. The header says "3 pending". Each picture says on it whether it is the real app, put together from real screenshots, or a drawing, and a fresh reader checks the page before he sees it (D4035). Phone pictures at his iPhone's size; desktop where a question differs there.

**Q1 — Where the note stands.** Happens at every decision.
- Picture 1: the list, a mark on Ranger's Approve.
- Picture 2, after the tap: Ranger's line gone, Blade's where Ranger's was, "2 pending", and the note.
- A (recommended): at the foot of the screen, where the app's "Undid: …" note shows, words on the left, Undo on the right. A third picture shows the list scrolled to its end, the last line clear above the note.
- B: at the top, under "Approvals".
- Why A: Undo is by his thumb; at the top it would sit beside the top bar's own Undo. The cost of A — it lies over the foot of the list — is met by room left under the last line.

**Q2 — The note's words.** My proposal, to go through the usual draft and review.
- A (recommended): "Approved Ranger's LL · Thu 12 Feb", then Undo. A refusal: "Refused Blade's OL · Mon 16 – Wed 18 Feb". Approve all: "Approved 3 requests".
- B: "Ranger approved", then Undo.
- Pictures: each wording on the real foot of the screen at 360 wide (the narrowest), and A's longest case, a half day — "Approved Ranger's LL · Tue 10 Feb AM".
- Why A: with a morning and an afternoon request of the same man next to each other, only A tells him which one he just decided.

**Q3 — How long the note stays.**
- Picture 1: the note up after approving Ranger.
- Picture 2: Saber taps the Feb chip — the note is gone.
- Picture 3: the top bar's Undo still brings Ranger back, outlined in blue.
- A (recommended): until his next tap anywhere else, or six seconds — the time the blue outline lasts.
- B: until his next tap, however long that is.
- C: four seconds.
- Either way the top bar's Undo still works afterwards.

**Q4 — The slide and the ignored tap.** Three pictures in a row: before the tap, halfway (Blade's and Hex's lines partway up), after. Then:
- Picture 4: a second tap on the same spot within the split second — "this tap is ignored", Blade still waiting.
- Picture 5: a tap a moment later — Blade approved, the note now naming Blade.
- A second strip with the twins: Ranger's "10 Feb AM" and "10 Feb PM" next to each other, AM approved, PM sliding into its place. This is where a slip is most likely, so he should see it.
- The split second is 0.6 of a second, the time the grid already uses after a window closes.
- A (recommended): the buttons look the same during it; the slide is the sign.
- B: the buttons of the lines that moved are faded for that moment.
- Why A: B makes the whole list flicker at every decision.

**Q5 — A request decided somewhere else.**
- Picture 1: Saber taps Hex's dates. Picture 2: the grid with the slim bar. Picture 3: he approves Hex there. Then he presses Back.
- A (recommended): Hex is not on the list — "2 pending", Ranger and Blade only.
- B, as today: Hex's line stays, grey, "Already approved by Saber", both buttons off.
- A is what "the list shows only what still waits" says. It changes the reading he accepted under D1467 on 28 Oct, so it is his to confirm. B keeps the part of the old design that showed "3 days" on a one-day grey line.

**Q6 — Approving an old refusal while another request waits on the same hours** (was Q5; now only in the day's list and the bid window).
- Picture 1: Ranger's refused LL and his waiting OL on Tue 10 Feb, in the day's list. Picture 2: Saber presses Approve on the refused LL.
- (1) Recommended: that Approve is greyed, as it is when a medical holds the day; where pressed it says "Tue 10 Feb holds another bid at that time — decide it first".
- (2) Pressable, then refused with those words.
- (3) As today: the LL is approved with the OL still waiting on the same hours.

**Q7 — "Approve 3 — tap again", then a look at the grid** (was Q6).
- Picture 1: one tap on Approve all — amber, "Approve 3 — tap again". Picture 2: he taps Ranger's dates, looks. Picture 3: Back.
- (1) Recommended: the button is back to "Approve all 3".
- (2) Still "Approve 3 — tap again"; one tap approves all three.

**Q8 — Approve all, double-tapped.**
- Picture 1: "Approve all 3". Two quick taps.
- A (recommended): the second quick tap is ignored; the button reads "Approve 3 — tap again" and waits.
- B, as today: both taps count and all three are approved before he could read "tap again".

**Q9 — On a phone, the month's chip after its last request is decided.**
- Picture 1: chips New · All · Feb · Mar, Mar alone on a second row, with one March request. He approves it.
- A (recommended): Mar stays, dimmed, until he picks other dates or leaves Approvals; nothing jumps.
- B: Mar goes at once, the row of chips closes and the whole list jumps up by that row as well as the line.

**Told to him in the report, not asked:**
- A change of mind on the list is now by Undo, and the visit's decisions no longer show on the list — the cost he accepted.
- After a keyboard press the highlight moves to the line that took the place.
- A Redo of a decision in the other period still switches Approvals to that period, though the request is no longer listed there.
- When a period's last request is decided while another period still has some, the card is empty with only the link to the other period — filed.
- At the database step, another admin's decision will make a line leave by itself; the ignored tap covers it; a note saying who decided is filed.

Walk: not run — a read-only plan.
Rulings: none made here; D1467, D2881, D2921, D1430, D1435, D1444 / D1464, D1506 and D4006's Redo reading are named above as touched by D4036 and need their marks when it is built.
Files changed: none.