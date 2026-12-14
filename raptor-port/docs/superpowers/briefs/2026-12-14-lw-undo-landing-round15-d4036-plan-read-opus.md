# Blind check of the round 15 plan (D4036) — Opus

I worked read-only and changed no file. I read the brief, the plan (`PLAN-15-D4036.md`), the full rows of D4036, D4013, D4006, D1421, D1428, D1467, D1506, D1544, D1430, D1423, D3071, D850 and D262, and the rulings pages' Approvals lines (leave-war.md lines 159, 285, 319–321, 352–353; design.md lines 87–88). In the code I read whole `ApprovalsPage.tsx`, `approvals.ts`, `lwnav.ts`, `gridguard.ts` and `LeaveWarPage.tsx` `Body`. I read by function `store.ts` (`staleWhy`, `lineStale`, `decideWhy`, `decideRequests`, `decideRequest`, `restoreBlocker`), `undo-wire.ts` (`requestLanding`, `warDestination`, `snapView`, `undoPress`), `timeline.ts` (`newestUndoable`, `sayBlocked`, `globalUndo`, `undoMark`), `topstate.ts` (`globalUndoEngine`, `runUndo`), `toast.ts` (`placeToast`), `Matrix.tsx` (`guardGrid`), `SecDefaultSnackbar.tsx` and `EventsSheet.tsx`'s Undo. I scanned the test files for every test that asserts a decided or grey line.

I ran one test file, filtered to four tests (below). In this copy the packages folder is present, so tests do run. Everything else is from reading. Not checked: the running app, the e2e specs (only read), `undoland.test.ts` beyond its Approvals case, whether a decision produces any later commit that makes an undo step of its own, and whether the "Answer OIL" bar can stand at the foot of the screen on the Leave War.

**The overall answer.** The design is sound. It follows D4036 and the three rulings it narrows. It removes nothing that still has a job, and it closes the known faults it says it closes. The gaps are in how the guard, the slide and the note are specified, in one question's stated cost, and in the test lists.

---

## 1. Does it follow D4036, D1421, D1428, D4013?

Yes, in substance:
- **D4036.** Decided lines leave the list, the lines below slide, moved lines ignore a tap for a split second, and a note with Undo puts the request back to waiting. The note's look, words and timing go to him as Q1–Q4, as D4036's row requires.
- **D1421.** "The tab's count and Approve all count only what is still pending" is kept.
- **D1428.** The day's list and the bid window keep their one tap.
- **D4013.** The landing is kept, and outlines only a line that now waits.

Three small points:
- **The guard covers less than the ruling.** D4036 says "a tap on a **line** that has just moved up is ignored". The plan guards only Approve and Refuse (§3 bug 1; Step 4 wires `press`, `approveAll`, the note's Undo and the page coming up). A moved line's dates link (it opens the grid with the slim bar) and its paperclip are not guarded. Fix: guard the whole moved line, or name the narrowing to him.
- **Approve all's note does not name who.** "Approved 3 requests" drops the "who" in D4036's "names who and what". This is the agent's reading. Q2 does show it, but Q2 should say so in so many words.
- **Additions, all derived and all disclosed.** The guard on every line when the screen's place moved (bug 5), the guard when the page comes up (bug 25), "a double click never decides" (bug 3), the guard on the note's Undo (bug 9), and the dimmed chip (Q9). None clashes with a ruling.

## 2. What it removes

Everything listed for deletion exists only to keep decided or grey lines true. I checked who else uses each piece:
- `followDecision`, `restoredVisitRows`, `visitPieces`, `visitRows`, `decisionRows`, `currentLine`: used only by `ApprovalsPage.tsx` and `approvals.ts` (and `m4ride.test.ts` for `decisionRows`).
- `absencesInStep`: used by `approvals.ts` only. `src/engine/inputs-readers.test.ts` (line 111) names it in a description string. The test still passes, but the string goes stale; fix the words in the same change.
- `lineStale`: used by `approvals.ts` and `ApprovalsPage.tsx`, plus an old handpass break file that is already stale.
- `ApprRow.lit`: nothing outside these files reads it.

Two corrections:
- §1 says "no other file calls `figuresOf`". `m4ride.test.ts` and `m5a-readers.test.ts` do. Both pass pending lines, so dropping the refused branch is safe. Only the claim is wrong.
- The ring-ask effect ("Decide it in Approvals ›", D1542) still needs the rows of the last drawn render. Step 2 deletes `rowsRef` "as a remembered copy". The builder must keep a plain last-drawn ref, written in a layout effect and never merged into. §1 says this, but Step 2's removal should name it, or the effect loses its rows.

## 3. The known faults and cases

As written, the plan closes what it says it closes:
- **Round 14:** faults 3, 4, 5 (both journeys), 6 and 8 close. Fault 7 closes under Q5 A.
- **Still open, with steps:** faults 1 and 2 (steps 1 and 3).
- **The earlier review's cases:** 1, 4 and 5 close. Cases 2, 3 and 6 stay with steps 1 and 3, and Q7.
- **Both checks' findings:** I agree they become moot (`followDecision`'s neighbours, the Refuse taking days never opened, looks counted as changes, which days Back owns).

One correction, about Q5. The §2 table marks faults 3, 4 and 5, and the review's 1, 4 and 5, "Closed" with no condition. That holds only under Q5 A. Under Q5 B, the grey line for a decision made on the grid has to survive the trip behind the grid. The page is hidden then and redraws from the records on every store change (`useVersion()` at the head of `ApprovalsPage`). So B needs a remembered copy of lines across Back again — the same machinery whose following of changing records broke faults 3, 4 and 5. See finding 6 below.

## 4. What it misses or breaks, by severity

**1 — Medium-high. The room under the list, if it exists only while the note is up, moves the list under his thumb when the note leaves, with no guard.**
- Steps: on his iPhone, scroll Approvals to the very bottom. Approve the last-but-one line. The note comes up, and the list gets "room at its foot the height of the note" (§3 bug 16). Six seconds later, or at his next tap elsewhere, the note goes and the room goes with it.
- What he sees: the page is shorter, so the window's scroll is trimmed and every line comes down by the note's height. If his thumb is heading for the line that now sits under it, he decides the wrong person.
- Cause: the guard is "tied to the list changing" (bug 31). The note leaving is not a list change. The same happens in the PC's scroll box (`.appr-scroll`).
- Fix: make the room permanent while Approvals is up (phone and PC), or start the guard whenever the room changes. Add a walk step: at the foot of the list, wait out the note, then tap.

**2 — Medium. A tap the guard ignores still closes the note — exactly in the double-tap case the guard exists for.**
- Steps: phone. Tap Approve on Ranger, then tap the same spot 0.3 s later.
- What he sees: the second tap is rightly ignored on Blade's Approve. But bug 14's rule ("the note leaves at his next tap anywhere outside it") closes Ranger's note on that same tap. He sees Ranger gone, Blade waiting, and no note naming what happened. The note's Undo is gone; only the top bar's Undo remains.
- Fix: a press the guard swallows never counts as a tap outside the note. Better still: only a press that does something closes it. Also state that a scroll's touch (a press-down the browser then cancels) does not close it — a press-down listener would. Add both as tests in Step 5.

**3 — Medium. The slide and the guard measure places in a way the plan leaves open, and the obvious ways go wrong.**
- (a) **On Back.** While the slim bar is up the page is `hidden` (`ApprovalsPage` `hidden={!shown}`), yet it redraws on every change. A layout effect that saves each line's place after every render saves zero boxes then. On Back ▴ every line "moved", and every line slides in from the top of the screen. The same happens on a period or squadron change.
- (b) **After a scroll.** If places are kept as screen positions from the previous render, then scrolling between two decisions makes every line look moved. Every line slides by the scroll amount, and every line is guarded. That eats deliberate taps on lines above the decided one, which is what bug 7 (the D262 lesson) promises not to do.
- Fix: read each line's screen place just before the change is written (in `apply`, before `decideRequests`, and in the commit listener for an Undo, Redo or another admin's change). Compare with the places right after the redraw. Never measure while hidden. Do not slide on Back, a filter change, or a period or squadron change. Add these as real-browser cases in Step 6: Back ▴ (nothing slides), and scroll then decide (only the lines below slide).

**4 — Medium. The test lists miss live tests that will fail.** The plan read `msq-guard-discard-warswitch.test.tsx` "by title and search only". Each of these asserts a lit "Approved" or "Refused" line, or the one-tap change of mind:
- `ui/msq-guard-discard-warswitch.test.tsx`:
  - "D672 — Undo reveals a request hidden by %s" (its Redo expects "Approved")
  - "a grid approval brought back by Redo keeps the pending figures (D1189, D1192)"
  - "Undo and Redo ring the OL alone, even when refusing it displaced a refused LL on the same day" (Redo expects "Refused")
  - "Approve, Refuse, Approve then two Undos restore the first approval with both buttons working (D1428)" — this guards the very one tap D4036 removes from the list; delete it and move its saved-record half.
  - I ran these filtered: 5 cases, all pass today, so they are live.
- `e2e/leavewar.spec.ts`:
  - "a decide button lit never moves an edge: 'Approved' and 'Refused' stand where the buttons stood (D1435)" — delete it, or keep only "Approve" and "Refuse" at their widths.
  - "D1444 on a phone deciding a month's only request keeps its chip…" — it expects "Approved" and a still line; rewrite under Q9.
  - "Undo landing in the same Approvals list clears the headings (D672)" — listed "not checked", but its Redo expects "Approved"; rewrite.
- `scripts/drawcheck/specs/appr-scroll.mjs` measures a "lit-button" (lit "Approved") — listed "not checked"; it breaks.
- **Cited in the wrong file:** the D1506 case is in `leavewar/ui/balances.test.tsx` ("Approvals: My leave → OIL → ✕ comes back to Approvals, the visit kept"), not `ui/oiltracker.test.tsx`. It stays green.

**5 — Medium-low. Moving the focus can throw a phone page to the top.**
- Bug 4 moves focus to "the same button of the line that took the place … 'Approve all' if none".
- Steps: phone, scrolled down. Decide the list's only line, or the last line with the "Approve all" fallback.
- What he sees: `focus()` without `preventScroll` scrolls the window up to the chips, where Approve all sits — a jump he did not ask for.
- Fix: move the focus only when the press came from the keyboard (a click with `detail` 0), always with `preventScroll`. Also say where the focus goes after a keyboard press on the note's Undo. The Events window's own Undo puts it back on the restored line's button (`EventsSheet.tsx` `undo`); do the same here.

**6 — Medium (fairness of a question). Q5 understates B's cost.** Q5 says B "keeps the part of the old design that showed '3 days' on a one-day grey line". In fact B brings back the remembered copy across Back (section 3 above), and with it the family of faults 3, 4 and 5 that he was told D4036 ends. Fix: Q5 B should say "brings back the kind of fault rounds 10–14 kept hitting". The recommendation, A, stands.

**7 — Low-medium. Q4 judges motion from still pictures.** D991 says smooth motion is part of quality and a new design is judged by it. Three stills cannot show a 0.2 s slide or the feel of an ignored tap. Fix: Q4 carries a short moving demo — a few-second recording, or a page he can tap on his iPhone. It should also show what an Undo does: the lines slide down as the request comes back, which no question shows today.

**8 — Low-medium. Q6's option (3) offers a state the war's rules otherwise forbid.** Approving the old refused LL with the OL still waiting leaves approved leave and a waiting bid of another kind on the same hours. Leave-war.md line 285 says "Leave never takes a second kind on the same hours" [D3037, D2932]. Q6 should say (3) leaves such a state; (3) is not a fair equal choice.

**9 — Low. A blank card is now the normal end of a list.** When a period's last request is decided and another period still has some, the card shows only "+2 pending in JAN – DEC 27 ›" (bug 32; `body` shows neither empty message when `total > 0 && rows.length === 0`). It exists today, but D4036 makes it common. Rather than filing it, put it in this round's mock-up as one more picture or question, so the build does not ship a state he has not seen.

**10 — Low. A few things the plan should say outright.**
- **No new screen-reader words.** Per D3071, the note should carry no `role="status"` or `aria-live` words; the keyboard is untouched.
- **Overlap with the "Answer OIL" bar.** `toast.ts` `placeToast` knows the "Answer OIL" bar at the foot (D783) but will not know the new note. Check whether that bar can stand on the Leave War; if it can, place the note above it.
- **The note's Undo while a typed form is open over Approvals.** It goes through `undoPress`, so "Discard what you typed?" can come up. I did not check where that card is anchored for a press made on the note.

**Cases the brief named that the plan handles soundly (I found nothing more):**
- The note after two quick decisions: one note at a time, and its Undo takes only the newest decision.
- The note's Undo against the top bar's Undo: `undoMark()` must match, both go through the one Undo door, so it is one step each and never the wrong one, including after a refused Undo that `sayBlocked` passes over.
- The note's Undo after someone else changed the request: `restoreBlocker`'s own words.
- Approve all with a blocked line; a press the war refuses (the line stays, built from the records); a command the commit rolled back (the note counts what left); a split by a part decision (only the grid can make one).
- The New dots (same record, same placed time); the bell lines (an Undo takes back an unread line); balances and Lowest Avail on moved lines (`figuresOf` runs fresh); the OIL tracker over Approvals; the "Undid: …" note cleared as the decision note arrives.

## 5. Build order and test-first list

- The order is sound: the store fix first, with two readers; then removal, arming, the guard, the note, the slide; records last.
- Two additions:
  - Step 2 must keep a last-drawn rows ref for the ring-ask effect (point 2 above).
  - Steps 4 and 6 need the real-browser cases from findings 1–3: no slide or guard artefact on Back, scroll then decide, the note leaving at the foot of the list, and an ignored tap not closing the note.
- Add the eight missed tests from finding 4 to the delete and rewrite lists.

## 6. The questions for him

- Q1, Q2, Q3, Q4, Q7 and Q9 are real product choices, put fairly, with sound recommendations. Add to Q2 that Approve all's note names no person. Add a moving demo to Q4.
- Q5: real, but B's cost is understated (finding 6).
- Q6: real (it changes what is saved), but option (3) breaks a standing rule (finding 8).
- Q8: arguably the builder's own fix, since the two-tap arming exists "so the second tap never approves a number he did not read". Asking is harmless.
- Missing: the blank card (finding 9), and whether the guard covers the whole line or only its buttons (point 1).

**Rulings:** none made here.
