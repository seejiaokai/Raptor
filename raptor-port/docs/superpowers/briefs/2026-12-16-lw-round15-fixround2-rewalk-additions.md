<!-- Saved whole from chat 450's combiner helper (a fresh Opus), 16 Dec 26: the rows to ADD to 2026-12-16-lw-round15-fixround-rewalk-scenarios.md for round 15's second fix round. Designers: a fresh Fable (D:/raptor-work/450/design-fable.md) and GPT-6.3 Astra (D:/raptor-work/450/design-astra.md), blind to each other (D2443, D4056). The host has not yet sized the walk. Withhold from any blind reader's copy. -->

# Round 15 fix round 2: rows to ADD to the combined re-walk list (Fable N-1 to N-21 with Astra N-1 to N-25)

I read the following whole: the design brief, both designers' lists, and the fix-round-2 plan's sections on R1, R3 and R4 and its closing lessons. From the existing list I read the head, legend, G1-01 to G1-08, G3-01 to G3-04, G3-07 to G3-10, G3-14, G3-15, G4, the tests-only section and (a)–(c). I checked the lesson headings 1–62 and 23b, and the full text of 10–12 and 34–62, in `raptor-port/docs/bug-check-order.md` §7.11. I changed no project file and ran only read-only searches.

## Header: counts

| | Rows |
|---|---|
| **Total new rows** | **30**: G1 18 (G1-20 to G1-37) · G2 1 (G2-14) · G3 11 (G3-16 to G3-26) · G4 has no rows of its own and shares 17 (G4-13 is unused) |
| Merged (both designers in one row) | **22** (G1 14 · G3 8) |
| Fable only | **5** (G1-30, G1-31, G1-34, G3-25, G3-26) |
| Astra only | **3** (G1-24, G2-14, G3-22) |
| **DISAGREE** | **0** between the designers. The nearest is G3-19: Astra's expected words against the build's "nearest shift". The host's answer 2 makes those cases RECORD, with both shown side by side. |
| Tests only, added | **4** (TC-9 to TC-12) |
| Existing row superseded | **G1-07 (d)**: its RECORD on retyped words gives way to G1-27 (c), (d) (the host's answer 4) |

Every Fable id (N-1 to N-21) and every Astra id (N-1 to N-25) is placed. Where an id was split, its parts are named on each row.

**Size estimate per walker** (sub-cases count each separate world or ending):
- **Walker 1 (G1): 18 rows, about 125 sub-cases.** That is too heavy for one walker. I recommend a split:
  - G1a: G1-20 to G1-29, about 70.
  - G1b: G1-30 to G1-37, about 55. G1-35 and G1-36 (about 18) shrink to one NOT REACHABLE line if the 10-minute search finds no route.
- **Walker 2 (G2): 1 row, about 5.** I recommend walker 2 also takes the New Year rows G3-21 to G3-24 (about 22). Astra placed its own N-21 and N-22 in G2, and that would balance the load. This is the host's call; the user's group map puts New Year in G3, so they stay there below.
- **Walker 3 (G3): 11 rows, about 70.** About 40 of them are the Move and bell rows G3-16 to G3-20. If the New Year rows move to walker 2, walker 3 keeps about 48.
- **G4 (Astra): 17 shared rows, about 100.** That is heavy. The host may trim G4 to the 14 rows Astra asked for.

---

## Additions to the legend (go into every walker's brief with the existing legend)

**Worlds**
- **M** (Astra), in Feb 2026, for R:
  - Mon 9: an unrelated entry with "Keep".
  - Tue 10: a refused LL with "Trip" and PDF A (R bids, S refuses).
  - Wed 11: a pending OL with "Trip" and no document.
  - Thu 12: a whole-day OML filed through Inputs.
  - Fri 13: empty.
  - S has Auto-approve OFF. Drag Tue–Thu; the box opens holding "Trip".
  - **M1** is the state after LL is tapped with the box untouched.
- **Part-A** (Fable), in Feb 2026, for R:
  - Mon 9: a pending LL with "Trip".
  - Tue 10: a refused LL with "Trip".
  - Wed 11: a whole-day ATT C that S files for R on Inputs.
  - Thu 12: empty.
  - Drag Mon–Wed; the box opens holding "Trip".
- **In G1 rows, "the refused day"** is Tue 10 in both worlds. **"The pending day"** is Wed 11 in M and Mon 9 in Part-A. **"The medical"** is Thu 12 in M and Wed 11 in Part-A.
- Merged G1 rows run on M. G1-20 (R1's own case) runs on both worlds. Rows from one designer use that designer's world.
- **Part-B** (Fable): as Part-A, but the refused Tue carries "Wedding" and one PDF. The box opens empty, with "Trip" as a grey line.
- **Part-C** (Fable): one pending LL Mon–Tue with "Trip" as one entry, Wed the medical, Thu empty.
- **Part-M** (Fable): S opens bidding to end on Tue 10 Feb. R has a refused LL "Trip" on Tue and a pending LL "Trip" on Mon. R drags Mon–Thu, so Wed and Thu are closed to him.
- **Move world** (G3), both designers:
  - R's approved LL in July 2026, placed as one leave with "Course break" and a PDF, on the days each row names.
  - Unrelated leave is kept outside the selection.
  - Before each Move, R opens his bell once, so read and unread lines can be told apart.
- **Y** (Astra; New Year):
  - The periods JAN – DEC 26 and JAN – DEC 27.
  - R has a refused LL on Thu 31 Dec 26 with "Wedding" and PDF A, and a pending OL on Fri 1 Jan 27 with "Journey" and PDF B.
  - There is one unrelated pending request in 2026 (Astra) and one in 2027 (Fable), unless a row says none.

**Words, sign-ins and routes**
- **Bell words**: the form the bell's tests hold is "Your leave · Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul · Saber". The brief's quote has no "·" before LL. RECORD the exact words, including the dash.
- **Sign-ins and Undo**: S's Undo list clears when S signs out (D148). So R's bell is read in rebuilt worlds (Astra):
  - one where S moves;
  - one where S moves and then Undoes;
  - one where S moves, Undoes and Redoes.
  - In each, R then signs in and reads.
  - The case where R reads the line and S then Undoes cannot be walked in one browser; it is TC-11.
  - A fault only in the sign-in card or Logout is not a finding (D4182, D4183).
- **The refused Remarks save (R3, G1-35 and G1-36)**:
  - The walker spends at most 10 minutes looking for an on-screen route through the app's own controls. Never the ?savefail switch, a second tab or edited storage.
  - If there is none, mark the row NOT REACHABLE. It is then carried by the named test "D1307: the could not be saved line survives the Duration press that blurred the box" and its guard (TC-9).
  - The companion rows where saving works (G1-37) are walked either way. They never stand in for the refusal.

**Evidence**
- Picture the first press's result **while the window is still up**, then the next action, then the settled result (Astra).
- Where there are two genuine saved changes, step back through both and forward through both. Finish the Undo / Redo sequence before reloading (Astra).
- **Desktop size**: the existing legend says 1440×900, and this round's brief and Astra say 1536×864. See host question 1.
- **New lesson marks**:
  - **A**: a value worked out afresh on every draw, used as the record of how a window opened; checked only up to the first write, never across a window that stays open.
  - **B**: a before-and-after pairing tested only where the two do not overlap.

---

## G1 additions: the grid's bid and drag windows (Sonnet walker 1)

**G1-20 · Fable N-1 + Astra N-1 · R1's own case: the untouched box through a partial write, then each way out**
- Size: B (files on D) · Who: S with Auto-approve OFF; Astra repeats it as R on his own row.
- Set-up: M and Part-A, rebuilt for every way out.
- Steps:
  1. Drag the three days (M: Tue–Thu; Part-A: Mon–Wed). Picture the box ("Trip"), the grey dated line and the note above Duration.
  2. Tap LL, touching nothing else. Picture the result line and the box while the window is still up.
  3. Leave by one way:
     - (a) ✕;
     - (b) Escape;
     - (c) a tap on a grid day outside the drag;
     - (d) a tap on empty page outside the grid; where that leaves the window up, finish with ✕ (Astra);
     - (e) on P, a tap on the dimmed area or the window's own closing gesture (Fable).
  4. Open the refused day alone, then the pending day alone. Read Approvals, R's person window, My leave (as R), Changes and the saved record.
  5. One Undo. Redo. Reload.
- EXPECTED:
  - Step 2 (M1): the window stays open.
    - The line reads "2 written. 1 skipped: already holding leave or a medical." (Astra; Fable: RECORD the words).
    - The refused day is a new pending LL with no remark and no file. The pending day keeps "Trip". The medical is untouched.
    - The replacement note no longer warns of a refusal still waiting to be replaced (Astra).
  - RECORD (both): the box still shows "Trip" beside the grey line. This belongs to his open D1362 / D4115 question (the first list's question 3). Never pass or fail it. Its presence does not allow "Trip" onto the refused day.
  - Step 4, by every way out:
    - The refused day's new pending LL has an empty Remarks box, no paperclip and its ordinary till.
    - The pending day still reads "Trip".
    - The medical's remarks on Inputs are unchanged, with no new "changed by" stamp. M's Mon ("Keep") is untouched (D4097, D1341, D1362).
  - Changes shows one step for the fill and no later remarks step.
  - Step 5: one Undo brings the refused LL back whole: "Trip", PDF A in M, the Placed / Refused line, grey and struck on the grid. It also puts the pending day back as it was (an OL in M) (D4097). Redo and reload give M1 again.
- Proves it wrong:
  - "Trip" on the refused day's new bid after any way out.
  - A first Undo that only removes "Trip", or a second Undo needed to get the refusal back.
  - The two days reading as one run on Approvals where the fill left them two (same leave, same words).
  - A second line in Changes.
- Pictured: the open window before and after the press; the refused day's window after each way out; the original refused bid's words and document after Undo; Approvals; Changes; after Undo, Redo and reload.
- Rulings: D4097, D4069, D1341, D1362, D1346, D642, D4098.
- Lessons: 1, 3, 4, 12, 19, 32, 42, 43, 53, 59, 60, 61; A.

**G1-21 · Fable N-2 (a, b, f, g) + Astra N-3 · Approve, Refuse and Delete from the window that stayed open**
- Size: B · Who: S.
- Set-up: reach M1 (Part-A for Fable's parts), rebuilt for each case.
- Steps:
  - (a) Approve. Read the decision line and the skipped-day count before closing any window left.
  - (b) Refuse, read the same way.
  - (c) (a) and (b) again with the pending day already approved (Astra).
  - (d) Delete's first press only, then ✕ (Fable).
  - (e) Delete twice (Fable).
- EXPECTED:
  - (a) Only eligible requests are decided; the medical is not a decision. The refused day's new LL is approved with no remark and no PDF A. The pending day is approved with "Trip". They are two leaves: two boxes on the grid, two lines in My leave, two rows on Inputs (D1346, differing remarks; READING on "two").
  - (b) The refused day's new bid is refused with no remark and no PDF A; the pending day keeps "Trip". One Undo returns the new bid to clean pending. The next Undo returns the original refused "Trip" bid whole (with PDF A in M).
  - (c) An already-approved day is described separately where it applies.
  - (d) Nothing is written. Delete is not left armed on reopening.
  - (e) The bids go. One Undo brings them back with only their own words.
  - Every case: no approved leave's Inputs entry holds a "Trip" it did not hold before.
- Proves it wrong: one joined leave after (a); the new refusal reading "Trip"; the two refusals looking alike because the old remark came back; the first Undo restoring the wrong refusal.
- Pictured: the decision line; both days; Approvals; Inputs; both Undo positions. For Refuse, picture the new clean refusal so it can be told from the original with PDF A.
- Rulings: D4097, D1341, D1346, D1339, D1544.
- Lessons: 1, 9, 12, 23, 42, 43, 51, 55, 59, 60, 61; A.

**G1-22 · Fable N-2 (c) + Astra N-4 · Move from the window that stayed open, with Cancel**
- Size: B · Who: S.
- Set-up: reach M1, rebuilt for each case.
- Steps:
  - (a) Press Move, then cancel the landing; reopen (both).
  - (b) Try an occupied landing first (Astra).
  - (c) Land the two written days elsewhere: two days later (Fable), or Mon 16 – Tue 17 Feb (Astra). Confirm the proposed landing on P.
  - Undo the Move, then Undo the fill. Redo both.
- EXPECTED:
  - (a), (b) Cancel and the refused landing leave M1 intact and add no change.
  - (c) Both days land with their own words, separately: the refused day's clean LL has none, and the pending day keeps "Trip". The medical stays where it was. No file of the original refusal travels.
  - Undoing the Move gives M1; undoing the fill gives M. Redo restores both.
- Proves it wrong: entering Move writes "Trip"; cancelling adds a change; "Trip" follows the refused day's bid to its landing; the medical travels.
- Pictured: what the Move banner says will stay; both previews; both destination days; the two Undo positions.
- Rulings: D4097, D1341, D1339, D4069.
- Lessons: 1, 4, 12, 16, 23, 42, 43, 51, 55, 59, 60, 61; A.

**G1-23 · Fable N-2 (d, e) + Astra N-5 · Post out and Post in from the window that stayed open**
- Size: B · Who: S.
- Set-up: reach M1, rebuilt for each case.
- Steps:
  - (a) ⋯ → Post out to Overseas Sqn, from a valid date after the selected days (Astra); an outcome that keeps him (Fable).
  - (b) ⋯ → Post in, with a valid earlier date.
  - (c) A posting the app refuses (Astra).
  - (d) Post out, choose Delete, then cancel its confirmation (Astra).
- EXPECTED:
  - The posting sheet names the right person and date.
  - The untouched "Trip" never reaches the refused day, whether the posting succeeds, is refused or is cancelled. No remark is written anywhere.
  - A refusal keeps its explanation.
  - A successful posting has its ordinary effect only. Its own way back stays separate from the top-bar Undo (D350).
- Proves it wrong: a posting writes a leave remark (two lines in Changes); a refused or cancelled posting quietly changes a bid.
- Pictured: the posting sheet; the answer or refusal; both days reopened; the posting dates; the first leave Undo available. Reload the successful cases.
- Rulings: D350, D1341, D4097, D1541, D3613.
- Lessons: 1, 4, 12, 16, 19, 23, 42, 43, 48, 55, 56, 57, 59, 60, 61, 62; A.

**G1-24 · Astra N-6 (Astra only) · a new drag replaces the window without closing it**
- Size: B · Who: S.
- Set-up: reach M1. Do not press ✕.
- Steps:
  - (a) Drag Fri 13 – Sat 14 on R's row.
  - (b) Drag on Piston's row, after giving his selection "Golf".
  - (c) Drag the original dates in reverse.
  - (d) In a twin, type "Dentist" in M1, then make the new drag.
  - The member's own quick second drag is G1-31 (c).
- EXPECTED:
  - A different selection opens from its own entries. An empty selection starts empty. Piston's shows only his own words.
  - In the untouched runs, the refused day stays clean and the pending day keeps "Trip".
  - (d) "Dentist" is kept on R's eligible entries of the typed run.
  - No warning, confirmation or file choice crosses to the new selection.
  - RECORD (c) if it keeps the original window.
- Proves it wrong: the first window's words become the second person's; the second drag causes a hidden remarks save.
- Pictured: both selections and headers; the first frame of the second window; both people's reopened days; the Undo chain.
- Rulings: D642, D1289, D1290, D1339, D1341, D3613, D4097.
- Lessons: 1, 4, 5, 14, 32, 42, 43, 57, 59, 60, 61; A.

**G1-25 · Fable N-3 (a–d) + Astra N-7 · a second and third leave press in the window that stayed open**
- Size: B · Who: S; Astra also runs it as R, separately.
- Set-up: reach M1 (Part-A for Fable's parts), rebuilt for each case.
- Steps:
  - (a) OL. Read the new partial result, then press LL again (Astra's third press).
  - (b) The lit LL again (Fable).
  - (c) A leave that takes R below zero: first tap, then second tap (Fable).
  - (d) AM, then LL (Fable); AM before the second press (Astra).
  - (e) Choose a below-zero leave, cancel it by changing Duration, then press OL (Astra).
- EXPECTED:
  - Every successful press keeps the refused day clean: its bid changes kind or half and still has no remark.
  - The pending day on a change of kind: Astra expects its "Trip" to survive. Fable RECORDs what it does, because D3037's "starts clean" is the day window's rule and is not built here. Picture it; see host question 5.
  - (b) Nothing is written and no "Trip" appears. RECORD whether the window closes.
  - (c) The first tap writes nothing and shows one amber line. The second tap writes, with no remark.
  - (e) The below-zero question saves nothing until confirmed. Once Duration changes, the question is gone and OL acts as a fresh press.
  - The medical stays. Each successful press takes one Undo, in reverse order, with no extra remarks step, back to the refused bid whole with its Placed / Refused line. Redo, reload.
- Proves it wrong: only the second or third press treating "Trip" as typed; a warning press saving it; the first below-zero tap writing; an Undo that restores the refusal without its Placed / Refused line.
- Pictured: each result with the same box; the half-day entries one by one; the saved days after every step.
- Rulings: D4097, D1341, D1362, D4069, D4112, D2994.
- Lessons: 1, 16, 17, 25, 27, 42, 43, 51, 60, 61, 62; A.

**G1-26 · Fable N-3 (e–i) + Astra N-8 · CSE, OD, Other, Attach and an OIL award after the first press**
- Size: B · Who: S; Astra also runs it as R.
- Set-up: reach M1, rebuilt for each case.
- Steps:
  - (a) CSE.
  - (b) OD.
  - (c) ⋯ → Other with PM picked.
  - (d) ⋯ → Attach, with a half selected where it is offered.
  - (e) Grant OIL (Fable).
  - (f) CSE, and separately OD, with "Training" typed after M1 (Astra).
- EXPECTED:
  - CSE and OD are filed directly on Inputs for their eligible whole days, with no extra leave decision.
  - No filing carries the untouched "Trip" or PDF A. This is what the plan's change to the filing's words protects.
  - The bids stay; check each one separately.
  - Other and Attach respect Duration.
  - (e) The award's reason is its own.
  - (f) "Training" goes with the filing.
  - Undo the filing before undoing the fill. One Undo per press brings back the refused bid whole.
- Proves it wrong: a filing takes the shown "Trip"; the second action rewrites the clean bid on the refused day.
- Pictured: Inputs rows with their dates and words; the war entries under them; any skipped-day reason; both Undo positions; reload.
- Rulings: D4097, D1341, D1318, D1339, D1362, D1365, D2994.
- Lessons: 1, 12, 19, 23, 25, 32, 42, 43, 51, 59, 60, 61, 62; A.

**G1-27 · Fable N-4 + Astra N-9 · what counts as typed across the window that stayed open**
- Size: B · Who: S.
- Set-up: M (Part-A for Fable's cases), rebuilt each time.
- Endings: every case ends with ✕. Astra also repeats each ending with Refuse. The deliberately changed cases (a) and (b) also end with Approve and with Move.

| Case | What happens in Remarks | EXPECTED |
|---|---|---|
| (a) Fable | Type "Dentist", then tap LL (partial) | Both days read "Dentist" (D1341: typed words go everywhere). The medical keeps its own words, and its Inputs entry is unchanged |
| (b) Fable + Astra | Tap LL untouched, then type "Dentist" | Both days read "Dentist". Ending with Approve gives one leave over both days with "Dentist" (D1346) |
| (c) Fable + Astra | Tap LL untouched, type an "x" (Fable) or "Dentist" (Astra), then put the box back to "Trip" | The refused day stays clean and the pending day keeps "Trip". Words that read as the window opened count as not typed (D3613, "differs from how it opened"; the host's answer this round; question (a)2) |
| (d) Fable | Tap LL untouched, select all, clear, type "Trip" afresh | As (c) |
| (e) Fable + Astra | Tap LL untouched, then clear the box to empty (Astra: type something, then empty it) | Nothing changes. The pending day keeps "Trip" and the refused day stays empty. The empty box erases no remark already there |
| (f) Astra | Add spaces around "Trip" | Same as untouched, after trimming (READING, the plan) |
| (g) Fable | Before any press, clear the box, then tap LL | The refused day's new bid has no remark. RECORD the pending day's |
| (h) Astra | In a drag that opened **empty** because its entries differed (G1-30, row 3 or 5), type "Trip" | The newly typed "Trip" reaches both eligible entries |

- Also: RECORD how many Undo presses each case takes to bring the refusal back. After them, the refused bid is whole in every case. Show each Undo and Redo, and tell a real remarks change from an unchanged selection.
- Superseded: the first list's G1-07 (d) RECORD on retyped words is replaced by (c) and (d) here.
- Proves it wrong:
  - "Dentist" on one day only, or on the medical.
  - "Trip" on the refused day in (c), (d) or (e).
  - The pending day's "Trip" wiped by (e).
  - The same text treated alike whatever the window opened with (h).
  - Real typing lost.
- Pictured: the box just before each action; both days' windows; Inputs; after Undo, Redo and reload.
- Rulings: D1341, D1339, D1346, D1362, D3613, D4097.
- Lessons: 1, 14, 16, 32, 42, 43, 57, 61; A.

**G1-28 · Fable N-5 (a, b, e) + Astra N-11 · a file added without new words**
- Size: B; files are identified on D by opening the viewer · Who: S.
- Set-up: M, plus PDF B, which looks clearly different from A. Rebuilt for each case.
- Steps:
  - (a) Reach M1. Add B by the Document button, close the viewer, then ✕.
  - (b) Add B first, then tap LL, then ✕.
  - (c) (a) with the till unticked as well (Astra).
  - (d) (a) with the pending day already approved on the war (Astra).
  - (e) (a) with Auto-approve ON (Fable).
  - (f) Add B after M1, then Approve (Astra).
- EXPECTED:
  - B reaches every eligible selected bid or war-approved leave, adding one to each paperclip count. B is not on the medical. Mon ("Keep") is unchanged.
  - The refused day holds B alone and no remark. The pending day keeps "Trip" and its own papers, plus B once.
  - (e) The refused day's approved leave on Inputs carries B and no remark.
  - PDF A comes back with the original refusal only when the fill is undone.
- Proves it wrong:
  - B causes "Trip" to be saved.
  - A is carried over; B is doubled; B lands on the medical.
  - An approved entry loses its own paper.
  - The refused bid's old state is not back after Undo.
- Pictured: the Document count before and after; each reopened entry; the viewer's contents; each Undo position; reload.
- Rulings: D3249, D4097, D1341, D1346, D1307.
- Lessons: 1, 12, 19, 23, 25, 42, 43, 59, 60, 61; A.

**G1-29 · Fable N-5 (c, d) + Astra N-10 · the till turned without new words**
- Size: B · Who: S, then R (Astra).
- Set-up: M, rebuilt for each case.
- Steps:
  - (a) Untick "till" before the partial LL, then ✕ (both).
  - (b) Untick after M1, then ✕; repeat ending with Refuse (Astra).
  - (c) Tap LL, untick, tick again, ✕ (Fable).
  - (d) Start with an entry whose till is already off. Turn the drag's tick off and back on, then inspect both entries (Astra).
- EXPECTED:
  - (a), (b) The refused day's new bid has the till unticked and no remark: struck through at the tick, and absent from the printed remark. The pending day's till follows the choice and its words stay. The till choice travels separately from the words.
  - (c) RECORD what a tick turned and turned back does.
  - (d) RECORD whether putting the tick back to how it opened restores an entry that was already off, or leaves that entry's own choice alone (host question 6).
  - A separate genuine tick change is undone before the fill is undone. Undo returns the refused bid with its own state.
- Proves it wrong: turning the tick copies "Trip"; a date turns into typed text.
- Pictured: the tick at each stage; both reopened windows; Inputs after approval; after Undo, Redo and reload.
- Rulings: D953, D1341, D1362, D3613, D4097, D3249.
- Lessons: 1, 16, 25, 32, 42, 43, 53, 61; A.

**G1-30 · Fable N-6 (Fable only) · the box's states across a window that stays open**
- Size: B · Who: S.
- Steps: open the drag and tap LL untouched. Wed's medical makes it a partial write each time. Then ✕ and read every day. Drag the same days again and picture how the window now opens.

| World | Opens with | EXPECTED after the partial LL and ✕ |
|---|---|---|
| Part-A (refused "Trip" + pending "Trip") | "Trip" in the box | The refused day's new bid is empty; Mon keeps "Trip" |
| Part-B (refused "Wedding" + PDF, pending "Trip") | Empty box, grey "Trip" | Tue empty, with no file; Mon keeps "Trip" |
| Refused "Wedding" alone, Mon empty | Empty box | The new bids on Mon and Tue are both empty |
| Part-C (one entry Mon–Tue "Trip", Thu empty; drag Mon–Thu) | "Trip" | Thu's new LL: RECORD. READING (the plan): one entry stretched keeps its words, so Thu reads "Trip" though the medical stands between. Mon–Tue keep "Trip" |
| Two pending, "Trip" on Mon and "Golf" on Tue; drag Mon–Thu | Empty box, two grey lines | Thu's new bid is empty; Mon and Tue keep their own words |

- EXPECTED on the second opening: the box follows G1-08's rule for the entries as they now stand. RECORD each.
- Proves it wrong: any word on a new bid that nobody typed, apart from the stretched single entry; an entry losing its own words.
- Pictured: every opening; every day's window afterwards.
- Rulings: D1362, D1341, D4097.
- Lessons: 1, 8, 32, 43; A.

**G1-31 · Fable N-7 (Fable only) · the member's own partial fill: some days closed to him**
- Size: B, phone first (members are on phones) · Who: R; S reads.
- Set-up: Part-M. Astra's runs as R of G1-20, G1-25, G1-26 and G1-29 stay in those rows.
- Steps:
  1. As R, drag Mon–Thu on his own row. Picture the box, the replacement note and which days are dimmed or locked.
  2. Tap LL untouched. Picture the result line and RECORD its words.
  3. Each in a fresh world, leave or carry on by one way:
     - (a) ✕;
     - (b) a tap on the grid;
     - (c) a new drag on his row before the first settles, on P at ordinary speed and quickly;
     - (d) OL;
     - (e) Move;
     - (f) CSE;
     - (g) go to Balances by the tab row with the window still up;
     - (h) open the bell with the window up;
     - (i) open My leave.
  4. Read Tue as R and as S, then Approvals as S.
  5. S's Undo is not R's: check with R's own top-bar Undo, Redo and a reload.
- EXPECTED:
  - Only his open days are written; the rest are counted as skipped. The window stays up with its line.
  - By every way out, Tue's new bid has no "Trip" (D4097) and Mon's is unchanged.
  - His bell and Changes keep the refusal (D4061).
  - (g)–(i) No "Discard what you typed?" card appears, because nothing was typed (D3613). Nothing is written.
  - R's one Undo brings his refused bid back whole.
- Proves it wrong: "Trip" on Tue's new bid; a closed day written; a Discard question over untouched words; Undo greyed for R.
- Pictured: the open window at each stage on P; Tue's window as R and as S; Approvals; after Undo, Redo and reload.
- Rulings: D4097, D1177, D1341, D3613.
- Lessons: 1, 2, 3, 12, 20, 25, 28, 30, 43, 59, 60, 61; A.

**G1-32 · Fable N-8 + Astra N-25 · other reasons a press writes only some days: an Inputs leave, Auto-approve, a Delete posting (G4 also walks Astra's chain, case e)**
- Size: D with one case repeated on P (Fable); B for (e) (Astra) · Who: S; R reads his bell.
- Set-up: the refused "Trip" day and the pending "Trip" day. Each case uses its own reason for the day left unwritten:
  - (a) The unwritten day holds approved leave filed on Inputs (Fable).
  - (b) Auto-approve ON, with the medical; RECORD the "kept pending" line (Fable).
  - (c) Auto-approve ON, on Piston's row, with a Delete posting from Wed. The days from Wed are "kept pending — He posts out…" (Fable).
  - (d) Auto-approve ON over Part-A itself (Fable).
  - (e) Astra's chain:
    1. Build M, with the pending day already an approved LL holding "Trip". Book R's future Delete posting from Tue 10 Feb.
    2. Drag Tue–Thu with Auto-approve on, and tap LL untouched.
    3. While the window is still open, read the explanation. Then, in separate copies: ✕; Refuse; add PDF B, then ✕.
    4. Follow the new Tue through Approvals, the person window and Inputs, reading the saved result after each action.
    5. Undo back to the original refusal, Redo forward, reload. In the finished copy, read R's bell.
- Steps for (a)–(d): tap LL untouched, then ✕. Repeat once ending with Approve.
- EXPECTED:
  - Every result line is readable before anything else is pressed.
  - The refused day's new leave or bid has no "Trip" and no old PDF. Where it is approved, its Inputs entry has no remark, and R's bell reads "LL added and approved · Saber" with no "changed" line.
  - (a) Nothing is written on the leave filed through Inputs (D1177's reading: its words change on that page).
  - (c), (e) The days kept pending have no "Trip".
  - (e) in full:
    - Tue's new LL replaces the refusal at once and stays pending, because the posting prevents approval. The explanation includes "kept pending" and the posting date.
    - The pending day keeps its approval and "Trip". Thu keeps its medical.
    - The file-only copy adds B without the untouched words.
    - In the untouched-close copy, one Undo restores Tue's refusal with A.
    - The posting stays its own action. No stray approval, deletion or replacement line appears in R's bell.
- Proves it wrong:
  - "Trip" on the approved leave's Inputs entry, or a remark written on the leave filed through Inputs.
  - A leave after the Delete posting approved.
  - The kept-pending days carrying old words.
  - The written part disappearing.
  - The posting reason and the skipped-day line overwriting one another.
- Pictured: the result line and the posting reason together; each day reopened; the pending line; Inputs; Changes; the bell; the saved records at every Undo and Redo position.
- Rulings: D4097, D4098, D4090, D1422, D1545, D1177, D1341, D3249, D3613.
- Lessons: 1, 3, 5, 9, 12, 16, 19, 23, 25, 32, 42, 43, 48, 51, 53, 59, 60, 61; A.

**G1-33 · Fable N-9 + Astra N-2 · Undo, Redo, the keys and a reload with the window still open**
- Size: B (keys on D) · Who: S.
- Set-up: reach M1, window still up. Each case in a fresh world.
- Steps:
  - (a) Top-bar Undo (both).
  - (b) Ctrl+Z.
  - (c) Undo, then Redo without reopening the window (both).
  - (d) Reload the page with the window up.
  - (e) Type "Dentist", then top-bar Undo.
  - (f) Switch period by View with the window up.
  - (g) Go to another page of the app and come back.
  - (h) (a) and (c) with Auto-approve ON and the pending day already an approved LL with "Trip" (Astra).
- EXPECTED:
  - (a), (b) The fill is undone in one step and the refused bid is back whole. The window closes (READING, the plan: an applied Undo closes it). Nothing new is written. No discard question appears for untouched opening words. **Redo is still lit.**
  - (c), (h) Redo gives the clean partial fill again, pending or approved as fits, and the pending day keeps its words. No old selection, warning, draft or window holding words comes back. Check Inputs in the approved case.
  - (d) After the reload, nothing beyond step 2's write is saved.
  - (e) RECORD whether "Discard what you typed?" comes first, and what is saved after the Undo. "Dentist" must not land on the restored refused bid without that being pictured for him.
  - (f), (g) Untouched: no write and no question.
- Proves it wrong:
  - Redo greyed after an Undo pressed with the window up (the closing wrote a new step).
  - The close caused by Undo writing "Trip" or a remarks change, or using another step.
  - The refused bid restored and then overwritten.
- Pictured: the top bar's Undo and Redo before and after; the window just before Undo and the first frame after each press; the refused day reopened after Redo; Changes; Inputs in the approved case.
- Rulings: D4097, D148, D3613, D4005, D672, D1307.
- Lessons: 1, 4, 42, 43, 46, 55, 59, 60, 61, 62; A.

**G1-34 · Fable N-10 (Fable only) · the same kind of fault in the windows next door**
- Size: B · Who: S, and R for (c).
- Steps:
  - (a) Open the one-day window on Mon (pending "Trip"). Pick a range Mon–Wed across the refused Tue ("Wedding" + PDF) and the medical Wed. Tap OL. The window stays with "… not written: …". Then ✕. Repeat ending with Approve, and again with a second leave press.
  - (b) A whole leave Mon–Wed, pending "Trip", opened by a tap with "All 3 days" picked. S files a medical over Wed on Inputs with the war window shut. Reopen. Tap OL (partial), then ✕; separately, Delete (partial), then ✕.
  - (c) R's one-day window on his own pending "Trip" day. Pick a range across a closed day. Tap OL, then ✕.
- EXPECTED:
  - No day gains words that were not typed on this visit. The refused day's new bid has no "Wedding" and no file (D4097).
  - A day left unwritten keeps everything.
  - The words the window opened with stay on their own entry only. RECORD what the box shows after the partial write.
  - One Undo restores.
- Proves it wrong: the window's opening words on another day's new bid; the refused bid's file on the new bid; a second Changes line at the close.
- Pictured: the window after the partial press; each day's window after ✕; after Undo, Redo and reload.
- Rulings: D4097, D1341, D3038, D1466.
- Lessons: 1, 12, 25, 43, 61; A.

**G1-35 · Fable N-11 + Astra N-19 · R3's own case: the "could not be saved" line and the Duration press that blurs the box**
- Size: B · Who: S on R's approved LL; R where the route allows.
- **Route first:** spend at most 10 minutes looking for an on-screen route, through the app's own controls only (never the ?savefail switch, a second tab or edited storage), that makes saving an approved leave's Remarks refused.
  - If none is found, mark the row **NOT REACHABLE**. It is carried by the named test "D1307: the could not be saved line survives the Duration press that blurred the box" (LL and LL*) and its guard (TC-9).
  - The successful-save twin (G1-37) never passes this row.
- Set-up, if reached: an approved one-day LL of R's on Tue 10 Feb. Repeat on an approved half-day LL (Astra) and once on "LL*" as the plan's test names it (host question 3).
- Steps:
  1. Open the one-day window. Type "Dentist" in Remarks. Do not press Enter and do not leave the box.
  2. With the caret still in the box, press AM. On P the keyboard is up: prove AM is on screen first, and picture within about 100 ms of the lift and once settled.
  3. Read the line. Press PM, Whole day, and the Duration already lit.
  4. Tap a leave button.
  5. Type again, then tap the window's blank area. Tap back into the box and read what it holds.
  6. Repeat steps 1–3, leaving the box first by Tab, and then by Enter (Astra).
- EXPECTED:
  - Step 2: "That could not be saved — change it on the Inputs page." stands above the leave buttons, readable after the press that blurred the box (D1307; a refusal is always said, D850). RECORD the exact words and dash.
  - Step 3: the line is still there after each Duration press, and it is the only line. A Duration choice does not itself place leave or use an Undo (Astra).
  - The pressed Duration button and the leave buttons have not moved (D2030). Measure their boxes before and after.
  - Step 4: the line is replaced by that press's own line (a below-zero ask, a held-day reason, or nothing if the press simply acts). There are never two lines.
  - Step 5: RECORD what the box shows after a refusal (the typed words, or the saved ones). The leave's remark on Inputs is unchanged throughout, with no new stamp.
  - Step 6: RECORD the line after Tab and after Enter.
- Proves it wrong:
  - No line after step 2, with the words silently unsaved.
  - The line flashing and vanishing within the same press, or gone after a Duration press.
  - Two lines at once.
  - The pressed Duration or the leave buttons moving.
  - A Duration press silently saving a refused edit.
- Pictured: P at about 100 ms and settled; D; the typed text before leaving the box; the reopened saved entry; the Inputs entry.
- Rulings: D1307, D2030, D4112, D850.
- Lessons: 1, 3, 5, 6, 14, 16, 27, 28, 30, 33, 35, 36, 47, 51, 54, 60; A.

**G1-36 · Fable N-12 + Astra N-20 (the refusal part) · the refusal line beside the window's other lines (same route rule as G1-35)**
- Size: B · Who: S.
- Set-up: as G1-35. R has zero CL, so a CL tap asks. Astra's part uses R's approved LL (PM).
- Steps:
  - (a) Tap CL once, so the below-zero ask stands. Type in Remarks. Press AM (Fable).
  - (b) Raise the refusal line, then tap CL once, then twice (Fable).
  - (c) Raise it, then flip Auto-approve (Fable).
  - (d) Raise it, then Pick a range and pick one (Fable).
  - (e) Raise it, then press Delete once, then ✕ (Fable).
  - (f) Type, then close directly by ✕; again by Escape; again by a tap outside. The refused save happens as the window closes (Fable).
  - (g) Raise the line by the till tick instead of typing (Fable).
  - (h) Raise it by removing or adding a file, on D (Fable).
  - (i) On the approved LL (PM): raise the line, pick PM, then press a leave while the held PM is selected. Pick AM and press CL with a zero balance. Change Duration once more (Astra).
  - (j) The member's own one-day leave filed through Inputs, which has no leave buttons, where its window offers editable Remarks (Astra).
- EXPECTED:
  - (a) After the AM press there is exactly one line: the "could not be saved" sentence. The old below-zero ask is gone (D4112) and is not left armed: the next CL tap asks afresh and writes nothing.
  - (b) The first CL tap replaces the sentence with the ask. The second tap writes.
  - (c)–(e) RECORD which line stands after each. Never two lines. Never a blank where a refusal was not yet readable.
  - (f) RECORD what tells him the words were not saved once the window is gone (question (a)3).
  - (g), (h) The sentence shows as it does for typed words.
  - (i) The press on the held half replaces the line with "The afternoon is LL. Pick AM to place the morning." The below-zero press on the free half gives its own figure and "Tap the same leave again to go ahead." Changing Duration retires that warning and disarms it; the next CL press asks afresh. No old save refusal comes back. Whole day is greyed where required.
  - (j) RECORD whether the sentence shows, and where.
- Proves it wrong: a stale ask surviving beside the sentence; a first tap that writes because an old ask stayed armed; an older refusal hiding a newer warning; the refusal never shown.
- Pictured: each line in the same window; where the line stands after each press; the leave buttons measured before and after.
- Rulings: D4112, D2994, D2030, D1307, D1543, D1552, D850.
- Lessons: 1, 3, 5, 8, 14, 16, 17, 19, 27, 36, 47, 51, 60, 61, 62; A.

**G1-37 · Fable N-13 + Astra N-19 / N-20 (their successful-save twins) · where saving works: no line, and D4112's companions unchanged (walked whatever G1-35 finds)**
- Size: B · Who: S and R.
- Steps:
  - (a) On an ordinary approved leave where saving is allowed, type "Dentist" and press AM, then PM (Fable).
  - (b) The same as R on his own approved leave, in the window D1354 gives him (Fable).
  - (c) The same on a pending bid's window (Fable).
  - (d) Run the first list's G1-13 once more on this build, without rewriting it here (Fable).
  - (e) Astra's N-20 sequence with an ordinary successful save: on the approved LL (PM), pick PM, press a leave on the held PM, pick AM and press CL with a zero balance, change Duration once more (Astra).
- EXPECTED:
  - The words are saved by the blur ("Dentist" on Inputs), and no line appears.
  - On the pending bid, the words ride with the bid as before.
  - The Duration press does what it did before on that leave: RECORD it.
  - G1-13's "exactly one amber line" still holds.
  - (e) "Dentist" is on Inputs with no false refusal, and one Undo reverses that edit. The lines are as in G1-36 (i), without the refusal.
- Proves it wrong: a "could not be saved" line on a save that worked; words lost on the Duration press; a below-zero line surviving a Duration change.
- Pictured: the window after each press; Inputs; after Undo, Redo and reload.
- Rulings: D1307, D1354, D4112, D1543, D1552.
- Lessons: 1, 16, 25, 42, 44, 51, 60.

---

## G2 addition: Approvals (Sonnet walker 2)

**G2-14 · Astra N-12 (Astra only) · the request list and the approved leaves agree after a partial fill**
- Size: B · Who: S.
- Set-up: M1. Keep the till choices equal throughout.
- Steps:
  1. Close the window and open Approvals. Compare the refused day's new request and the pending day's before approving either.
  2. Approve both together.
  3. Repeat after giving both days the same new remark in the window that stayed open.
  4. In another copy, make the remarks identical but give only one day a document, through that day's own window.
- EXPECTED:
  - Different remarks mean two requests and, after approval, two leaves.
  - Identical remarks and papers on side-by-side matching bids mean one run and one approved leave.
  - A difference in papers alone keeps the two apart (READING under D1346).
  - The number approved is the number of requests shown.
  - Undo brings back the same runs and papers, outlined where they now wait. Redo and reload give the same separation or joining.
- Proves it wrong: Approvals counts one run while Inputs silently combines unlike records; two identical matching days cannot become one leave.
- Pictured: Approvals before and after; the note's count; headings against figures; the grid bars; the person window; Inputs rows.
- Rulings: D1346, D1341, D4097, D4013, D4036.
- Lessons: 1, 5, 9, 10, 12, 23, 32, 42, 43, 44, 46, 53, 61; A.
- See also G1-20 and G1-21: there, the two days reading as one run on Approvals proves the fix wrong (Fable).

---

## G3 additions: Undo / Redo, Move bell lines, postings, New Year (Sonnet walker 3)

**G3-16 · Fable N-14 + Astra N-13 + Astra N-14 · R2's own case: a two-day leave moved one day onto its own old day, forward and back**
- Size: B · Who: S moves. R reads his bell in rebuilt worlds (see the legend's sign-in note).
- Set-up: the Move world.
- Steps:
  1. Approved LL Mon 20 – Tue 21, Wed 22 empty. S opens the leave ("All 2 days"), presses Move and lands one day later. On P, picture the proposed landing before confirming. Repeat by dragging the two days and using the drag window's Move (Astra).
  2. As R: open the bell and read the newest Leave War line. Picture it, then tap it from another month (Astra).
  3. In separate worlds: S moves and Undoes, then R reads; S moves, Undoes and Redoes, then R reads. Reload after the Redo.
  4. Approved Tue 21 – Wed 22, moved **back** one day (both).
  5. Step 4 again, with an earlier, separately approved LL on Fri 17 outside the selection (Astra).
  6. Steps 1–3 again, with a refused LL of R's on Wed 22 ("Wedding" + PDF) in the way (Fable).
  7. Step 4 again, with R's refused OL (a remark and a PDF) on Mon 20 (Astra).
  8. R reads the line, then S Undoes (Fable): NOT REACHABLE in one browser, because S's Undo clears when S signs out (D148). It is carried by TC-11.
- EXPECTED:
  - Step 2: one line, "Your leave · Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul · Saber". No "deleted" line, and no line naming only one day (D1142, one line a run). RECORD the exact words.
  - The tap takes the grid to where the leave now stands (Tue 21), ringed in the war's cyan (D1449), clear of the pinned headings and the phone's lower bars (Astra).
  - Step 3: an unread line goes with Undo, and the grid shows 20–21 again. After Redo the same right line comes back once, the grid shows 21–22, and nothing changes on reload.
  - Step 4: "Your leave · Tue 21 – Wed 22 Jul · LL moved to Mon 20 – Tue 21 Jul · Saber" (the host's nearest-shift words). The tap lands on Mon 20.
  - Step 5: Fri 17 is not named in the line.
  - Steps 6 and 7: the same lines.
    - No extra line for the replaced refusal, and no separate deletion or approval of it (D4097's reading; D4098).
    - His earlier "LL refused" line stays in the bell.
    - One Undo brings the refusal back with its remark and file. Redo repeats the clean one-day shift.
  - The Changes line for the Move does not contradict the bell.
  - Step 8, if a route is ever found: a line he had read stays struck through with "taken back · Saber" (D1216, D1699).
- Proves it wrong:
  - "Mon 20 Jul · LL moved to Wed 22 Jul".
  - Any "deleted", or two lines for one run.
  - Wed 22 told as moving two days; Fri 17 included; the destination starting on Tue.
  - A different line after Redo than after the Move.
  - A removal line for the refused bid.
- Pictured: both ends of the bar; R's bell on P and D at each stage; the grid after the tap; the refusal's documents after Undo; Changes; reload.
- Rulings: D1142, D1216, D1699, D1449, D4097, D4098, D4069.
- Lessons: 1, 3, 5, 10, 11, 12, 22, 23, 32, 33, 42, 43, 46, 61; B.

**G3-17 · Fable N-15 + Astra N-15 · the gapped leave, and overlaps of every size**
- Size: B. Fable's cases (b)–(h) on D; (a) also on P · Who: S moves; R reads.
- Set-up: the Move world. Build the gapped leave as G3-02 does: approve 20–23 together, then remove Wed 22 alone.

| Case | Before | Move | EXPECTED bell lines (each "Your leave · … · Saber") |
|---|---|---|---|
| (a) both | 20, 21, 23 | +1, destination clear | "Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul" and "Thu 23 Jul · LL moved to Fri 24 Jul" |
| (a') Astra | 20, 21, 23, with a refusal on Fri 24 | +1 | The same two lines. The refusal comes back whole on Undo and is replaced again on Redo |
| (b) Fable | 20, 21, 23 | +2 | "Mon 20 – Tue 21 Jul · LL moved to Wed 22 – Thu 23 Jul" and "Thu 23 Jul · LL moved to Sat 25 Jul" |
| (c) Fable | 20–22 | +1 | One line, 20–22 to 21–23 |
| (d) Fable | 20–22 | +2 | One line, 20–22 to 22–24 |
| (e) Fable | 20–22 | −1, and −2 | One line each, backwards |
| (f) Fable | 20, 22 | +2 | "Mon 20 Jul · LL moved to Wed 22 Jul" and "Wed 22 Jul · LL moved to Fri 24 Jul". READING (Fable): the same shift for both, never "Mon 20 moved to Fri 24". RECORD if the line reads otherwise: the final days fit two different moves, as in question (a)1 |
| (g) Fable | 20–21 | +7 | One line, with no shared day, as before the fix |
| (h) Fable | one day, 20 | +1 | "Mon 20 Jul · LL moved to Tue 21 Jul", as before |
| (i) Astra | 21, 22, 24 | −1 | "Tue 21 – Wed 22 Jul · LL moved to Mon 20 – Tue 21 Jul" and "Fri 24 Jul · LL moved to Thu 23 Jul" |

- Steps: make each Move, then read R's bell in a rebuilt world. Undo and Redo on (a), (a'), (b), (f) and (i); reload on (a). Tap each line: it selects its own destination.
- EXPECTED:
  - Never "deleted"; never a day the leave was not on; each run one line; no line fills the gap.
  - RECORD the order of two lines.
- Proves it wrong:
  - Any "deleted"; a wrong weekday or date.
  - The short run disappearing, or both runs joined through the gap.
  - (g) or (h) changed from before the fix.
- Pictured: the gap on the grid; both lines together; each landing; Inputs; after Undo, Redo and reload where named.
- Rulings: D1142, D1216, D4069, D4097, D4098.
- Lessons: 1, 5, 10, 11, 12, 23, 25, 33, 42, 43, 46, 51, 61; anti-pattern 5; B.

**G3-18 · Fable N-16 (a, b, c, f, g) + Astra N-17 · halves, two kinds, a pending bid, two men**
- Size: B (Fable: D) · Who: S moves; the members read their bells.
- Cases, each followed by the bell:
  - (a) Fable: R's approved LL (AM) on Mon 20 and LL (PM) on Tue 21, placed separately. Drag both; Move +1.
  - (b) Fable: an approved LL (AM) on 20 and 21 as one leave; Move +1.
  - (c) Astra: approved LL (AM) on 20–21 and LL (PM) on 21–22 as separate entries. Drag 20–22; Move one day.
  - (d) Astra: (c) with the afternoon entries still pending.
  - (e) Astra: (c) with OL (PM) instead.
  - (f) Astra: (c) with a refused PM on the last morning's destination, its morning free.
  - (g) Fable: an approved LL on 20–21 and an approved OL on 22–23. Drag all four; Move +1.
  - (h) Fable: drag R's and Blade's rows, each holding approved 20–21; Move +1.
  - (i) Fable: an approved LL on 20–21 and a pending LL bid on 22. Drag all; Move +1.
- EXPECTED:
  - (a) Two lines: "Mon 20 Jul · LL (AM) moved to Tue 21 Jul" and "Tue 21 Jul · LL (PM) moved to Wed 22 Jul". Halves are written after the code (D1525). Neither is "deleted".
  - (b) One line, with "LL (AM)".
  - (c) Separate lines naming their halves: "Mon 20 – Tue 21 Jul · LL (AM) moved to Tue 21 – Wed 22 Jul" and "Tue 21 – Wed 22 Jul · LL (PM) moved to Wed 22 – Thu 23 Jul".
  - (d) The pending afternoon says "bid moved to" and stays pending.
  - (e) OL is named OL.
  - (f) The refused PM, which does not overlap, stays.
  - (g) One LL line (20–21 to 21–22) and one OL line (22–23 to 23–24). No "OL deleted" on the 22nd.
  - (h) Each man's bell has his own line only.
  - (i) The leave's line is as in G3-16. The bid's line is "… LL bid moved to …" (as built). The bid's days are not told as leave "deleted".
  - No half is claimed by two lines, or silently counted as a whole day.
- Proves it wrong:
  - A half told as the other half or as a whole day; one half's destination borrowed by the other.
  - A kind told under the other kind's code.
  - The pending bid reported as approved.
  - Another man's leave in a bell; the unrelated refusal disappearing; "deleted" anywhere.
- Pictured: each half on the shared days; destination previews; every bell; Approvals; Inputs; the grid after each Move; after Undo, Redo and reload.
- Rulings: D1142, D1525, D1216, D4069, D4097, D4119.
- Lessons: 1, 9, 23, 25, 32, 33, 42, 43, 51, 61; B.

**G3-19 · Fable N-16 (d, e) + Astra N-16 · moving part of a leave, and final days more than one move could make (RECORD where they could)**
- Size: B · Who: S moves; R reads.
- Cases:
  - (a) Fable: an approved LL on 20–22. Open Wed 22 alone (the day tapped, not "All 3 days") and Move it to Thu 23.
  - (b) Fable: the same leave. Open Mon 20 alone and Move it to Thu 23. He ends with Tue 21 – Thu 23.
  - (c) Astra: two separate LL entries on Mon 20 and Tue 21, told apart by their remarks and papers. Using that day's own controls, move **Mon alone** onto Wed 22, leaving Tue in place.
  - (d) Astra: the reverse. Wed alone moves to Mon over an unchanged Tue.
- EXPECTED:
  - (a) Pass or fail: "Wed 22 Jul · LL moved to Thu 23 Jul". 20–21 are not named.
  - (b) **RECORD, never pass or fail** (question (a)1). The line may read "Mon 20 Jul … moved to Thu 23 Jul" or "Mon 20 – Wed 22 Jul … moved to Tue 21 – Thu 23 Jul". The build picks the nearest shift.
  - (c) **RECORD**, picturing both expectations side by side:
    - Astra expects "Mon 20 Jul · LL moved to Wed 22 Jul" and calls it wrong if "the nearest possible shift invents a two-day Move when only one day travelled".
    - The build picks the nearest shift, which would read "Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul" (the host's answer 2).
  - (d) **RECORD** the same way. Astra expects "Wed 22 Jul · LL moved to Mon 20 Jul".
  - Pass or fail in every case: Tue's words, file and approval stay its own; no "deleted"; no day named that R never held.
  - Compare directly with G3-16, which ends on the same dates.
- Pictured: the selected source before the Move; the stationary entry's own words and file; both bell results side by side; after Undo, Redo and reload.
- Rulings: D1142, D1346, D1216.
- Lessons: 1, 23, 25, 32, 33, 42, 43, 44, 53, 61; B.

**G3-20 · Fable N-17 + Astra N-18 · the posting guard behaves as before (the helper it shares with the bell)**
- Size: B (Fable: D) · Who: S.
- These cases add to G3-02 to G3-04 and do not repeat them.
- Steps:
  - (a) Fable: Piston's approved leave on 20 and 22. Move +2 (to 22 and 24). Undo. Post Piston out with the Delete outcome from Thu 23 Jul. Redo.
  - (b) Fable: approved 20, 21, 23. Move +2. Undo. Delete posting from 22 Jul. Redo.
  - (c) Fable: with the posting already made, the live Moves of (a) and (b).
  - (d) Fable: after (a), read Piston's bell.
  - (e) Fable: run G3-04's real approval once on this build.
  - (f) Astra: an approved LL (AM) on 20–21 and a refused whole-day OL with papers on 22. Move forward one day. Undo. Book R's Delete posting from 22. Redo.
  - (g) Astra: (f) with a refused PM instead of the whole-day OL, and an unrelated pending PM on another posting day. Try approving that waiting PM.
  - (h) Astra: repeat the comparison with an Overseas Sqn posting.
- EXPECTED:
  - (a)–(c) Every Move and every Redo goes through, with no "Blocked" or refusal toast. The count of approved days is unchanged (D1545, D1541).
  - (d) The bell's lines are as in G3-17 (f).
  - (e) G3-04's real approval is still refused.
  - (f) Redo of the genuine Move succeeds and carries only the mornings. The whole-day refusal is replaced where the morning overlaps. The successful Move's bell still names the whole AM run.
  - (g) A separate refused PM stays. A real approval from the Delete posting date is refused, with the reason naming the posting date. RECORD the words; the first list's G3-04 DISAGREE on those words still stands.
  - (h) Overseas Sqn does not block that approval.
- Proves it wrong:
  - A lawful Move or Redo refused.
  - A real approval passing as a Move.
  - The guard answering differently live and on Redo.
  - Replacing a refusal changing the hours counted.
- Pictured: the posting date and outcome; the preview; the destination halves; the actual refusal reason; the top bar; any toast; the pending count; the bells; reload.
- Rulings: D1545, D1541, D1555, D4069, D4097, D1142. Redo after a live Move rests on D1555 (READING, Astra).
- Lessons: 1, 16, 23, 32, 42, 43, 44, 48, 53, 61; B.

**G3-21 · Fable N-18 (steps 1–5) + Fable N-19 (d) + Astra N-21 + Astra N-22 (the plain Redo from 2026) · R4's own case: Redo with Approvals up, across New Year**
- Size: B, with the month chips on P · Who: S.
- Set-up: Y.
- Steps:
  1. On Inputs, file one leave for R over 31 Dec 26 – 1 Jan 27 and Save. This is G3-07's step, and it replaces both bids.
  2. Leave War → Approvals, with JAN – DEC 26 chosen. Top-bar Undo. Check that Approvals switches to 2027 with the OL restored and outlined (G3-07).
  3. Top-bar **Redo** without leaving Approvals. Read the period in View, the list, the outline, the tab count and, on P, the chips.
  4. Step 3 again with Jan picked on P (Astra).
  5. Step 3 again with another unrelated waiting request in 2027 (both), and again with none (Fable N-19 (d), Astra).
  6. Undo again. Go to JAN – DEC 26 yourself, by View (Fable) or by the other-period link (Astra), without making a new saved change. Then Redo.
  7. Reload. Press Redo once more; it should be spent.
  - The single Delete route is tests-only (TC-10). The other walked doors are G3-24.
- EXPECTED, pass or fail (these rest on rulings and on what the build plainly shows):
  - Approvals stays in front.
  - The 1 Jan OL leaves the list. The refused 31 Dec bid is never listed.
  - Nothing is outlined that the step did not leave waiting.
  - The total count falls by one.
  - With no other 2027 request, the card says at once that none wait there (Astra: "Nothing pending in JAN – DEC 27."; RECORD the exact words) and links to the period where requests wait (D4062, D4094). No blank list.
  - On P, January's chip stays in its place; if the OL was its last request, the chip is dimmed and still in place (D4091).
  - Step 7: after the reload, the saved leave stands on both days and the bids are gone. Redo is spent.
- EXPECTED, READING (the agent's reading of D4006 for Redo, not yet told to him; the host's answer 5): **RECORD with pictures for him**.
  - Steps 3–5: Approvals stays on **JAN – DEC 27**, the period of the request that waited.
  - Step 6: Approvals goes from 2026 to JAN – DEC 27.
  - The walker notes which period shows, as a fact. The host checks that fact against the plan; no pass or fail is given to him.
- Proves it wrong:
  - For him: Approvals on JAN – DEC 26, the refused bid's period, after step 3.
  - Pass or fail: a line outlined that the step did not touch; the page leaving Approvals; the refused bid listed; an empty card with no line and no link.
- Pictured: the period name, the list, the count, the card and the chips just before and after each Redo, at both sizes; both saved days; after the further Undo, Redo and reload.
- Rulings: D4006 (READING), D4013, D4036, D672, D4091, D4062, D4094, D4096.
- Lessons: 1, 5, 9, 10, 11, 17, 27, 32, 39, 42, 43, 46, 53, 61.

**G3-22 · Astra N-22 (the typed-work part; Astra only) · Redo from the refusal's year, with typed work to protect**
- Size: B · Who: S.
- Set-up: Y after its Undo, on 2026, with two changed Required figures held in a form over Approvals. This is G3-10's set-up, used here for Redo.
- Steps:
  1. Press Redo. Choose Keep editing.
  2. Press Redo again. Choose Discard.
  3. Repeat with the same form over 2027.
  4. At the question, double-tap each answer and try the Undo keys.
  - If the form cannot stay over Approvals in this build: mark NOT REACHABLE, and the host names a test (host question 7).
- EXPECTED:
  - "Discard what you typed?" comes first wherever the two changes would be lost (D4005; pass or fail).
  - Keep editing keeps the figures and the same Redo. Discard runs the Redo once, without the removed request.
  - From 2026, Redo chooses 2027 before deciding whether it would lose typed work. Already on 2027, no question comes only for switching periods.
  - READING (D4006 Redo, for him): the period chosen. RECORD it with pictures.
- Proves it wrong:
  - The question skipped because 31 Dec is in view.
  - A question asked for a year change nothing needed.
  - An answer doing a different step.
- Pictured: both years before the press; both figures behind the question; both answers; the resulting list; the saved days.
- Rulings: D4005, D4006 (READING), D4013, D3613, D672.
- Lessons: 4, 5, 10, 12, 14, 19, 32, 42, 43, 55, 56, 57, 58 (the right taken away needs a second admin: TC-7), 59, 60, 61, 62.

**G3-23 · Fable N-19 (a, b, c, e) + Astra N-24 · the guards round R4: only a refusal, the mirror, both pending, one period, Balances up**
- Size: B · Who: S. Each case is file, Approvals, Undo, Redo, as in G3-21.
- Cases:
  - (a) Both: only the refused 31 Dec bid is replaced (a one-day filing) or removed. Undo.
    - Fable: Redo with Approvals on 2026, and again on 2027.
    - Astra: show 2027 on purpose, then Redo, with another waiting request in sight.
  - (b) Both: the mirror. A **pending** OL on 31 Dec 26 and a **refused** LL on 1 Jan 27, replaced by one Inputs Save. Undo, show 2027 (Astra), Redo.
  - (c) Fable: both pending, an LL on 31 Dec and an OL on 1 Jan.
  - (d) Fable: both bids inside one period (refused Tue 10 Feb, pending Wed 11 Feb), with "Mar" picked on P.
  - (e) Astra: the mixed case of (b) with Balances up instead of Approvals.
- EXPECTED:
  - (a) As today, the plan's guard: Approvals stays in front and nothing is outlined. RECORD the period shown; the first list's question 9 stands.
  - (b) READING (D4006 Redo; RECORD for him): Redo lands in **JAN – DEC 26**, the period of the request that waited, not 2027. Pass or fail: no unrelated row is outlined.
  - (c) RECORD which period shows (READING: the first that waited). Either way, both lines are gone from their lists, and the other period's link ("+N pending in … ›") counts right.
  - (d) No period switch. RECORD the chip lit (D4013, "as on opening").
  - (e) Balances keeps its own view. The saved records change the same way whichever tab is showing.
- Proves it wrong:
  - For him: (b) landing in 2027.
  - Pass or fail: (d) switching period; the tab count disagreeing with the lists; a pending landing invented where none existed.
  - Astra: the app always choosing the later year, or always the earlier one.
- Pictured: both arrangements before their Save; View, the list, the card and the chips before and after each Redo; the unrelated request; Balances' place; after Undo and reload.
- Rulings: D4006 (READING), D4013, D4036, D4062, D4094, D4091, D672.
- Lessons: 1, 5, 10, 11, 12, 32, 42, 43, 46, 53, 61; anti-pattern 5.

**G3-24 · Astra N-23 + Fable N-18 (step 6) · the same Redo through the other doors**
- Size: B · Who: S.
- Steps (each: Save, Approvals, Undo, then the plain Redo of G3-21):
  - (a) One group Inputs Save covering R and Piston (Astra).
  - (b) Stretching a leave already filed on Inputs across the boundary (Astra).
  - (c) One Delete removing both bids across the two periods (Fable step 6, Astra). **Tests only (TC-10), by the host's answer 3.** The grid draws one period and Pick a range stays inside it. The walker pictures the boundary that stops the combined selection, and never uses two separate Deletes as a stand-in.
- EXPECTED:
  - (a), (b) READING (D4006 Redo; RECORD for him): each genuine single step that removes the two requests chooses 2027 on Redo, even with another person in the same Save.
  - Pass or fail: Piston's own work stays right. Undo returns the two original entries with their own words and papers. Redo removes them again.
- Proves it wrong: Piston's entry changed; the originals coming back without their own words or papers; a different step done.
- Pictured: each selection before Save; the period boundary for (c); the period on Redo; both people's records; the repeated Undo.
- Rulings: D4006 (READING), D4013, D4036, D4097, D672.
- Lessons: 1, 5, 10, 11, 23, 32, 42, 43, 46, 53, 59, 61.

**G3-25 · Fable N-20 (Fable only) · all four fixes in one session, back and forward, in two orders**
- Size: D · Who: S, then R. The drag steps may go to walker 1.
- Steps:
  1. G1-20's partial fill, closed by ✕.
  2. G3-16's Move over the refused bid.
  3. G1-35's refused Remarks save with a Duration press. Leave it out if G1-35 found it NOT REACHABLE.
  4. G3-21's filing.
  5. Undo back through all of it, then Redo forward through all: once on the grid, and once with Approvals up.
  6. Reload and compare with the earlier pictures.
  7. Then, as R, read the bell top to bottom. R signs in only after S has finished, because S's Undo clears at sign-out (legend).
  8. Rebuild and do steps 4, 2, 1, 3 in that order.
- EXPECTED:
  - Each step back and forward lands exactly the earlier pictures: remarks, files, tills and states.
  - The refused save of step 3 added no Undo step.
  - R's bell holds one right line per decision. "Taken back" appears only where he had read a line, which can be checked only where reachable (TC-11).
  - Approvals outlines only what now waits.
- Proves it wrong: a remark on the wrong entry after a round trip; a bell line naming a day the leave never held; an extra or missing Undo step.
- Pictured: each stage both ways; the bell; after the reload.
- Rulings: D4097, D1142, D4013, D148.
- Lessons: 42, 43, 53, 62; anti-pattern 5.

**G3-26 · Fable N-21 (Fable only) · plain-user round (§7.0a): a leave shifted by a day on an ordinary morning**
- Size: S on D, R on P · Who: S, then R.
- Steps:
  1. R asks to shift his approved Mon–Tue leave to Tue–Wed.
  2. S finds it from R's person window, opens it and moves it "All 2 days" by one day.
  3. S glances at Manning, Approvals and Balances.
  4. R opens the app on his phone, sees the bell's dot, reads the line and taps it.
  5. R opens the moved leave, checks its remark and file, and opens My leave.
- EXPECTED:
  - The bell line names both old days and both new days.
  - The tap lands on the leave, ringed.
  - The leave kept its remark, file and approval. War bal is unchanged.
  - My leave shows one leave, Tue–Wed. Approvals shows nothing new.
- Proves it wrong: R cannot tell from his phone where his leave now is; My leave or the grid disagrees with the bell.
- Pictured: every screen named, at each person's own size.
- Rulings: D1142, D1557, D1472.
- Lessons: 3, 12, 23, 33.

---

## G4: Astra walker (shares rows; no row of its own, so G4-13 is unused)

Astra walks these beside Sonnet; Sonnet's walk signs off (D4001).
- Astra's own choices: G1-20, G1-27, G1-28, G1-29, G1-32 (Astra's chain, case e), G3-16, G3-17, G3-18, G3-19, G3-20, G3-21, G3-22, G3-23, G3-24.
- Fable's suggestions, added: G1-21, G1-22, G1-23.
- In all, 17 rows of about 100 sub-cases. The host may trim G4 to Astra's 14.

## Carried by tests only: additions (titles come from the plan and the designers and have not been run; the host confirms each exists and is green)

- **TC-9 · R3's refused save, if G1-35 and G1-36 are NOT REACHABLE.**
  - "D1307: the could not be saved line survives the Duration press that blurred the box" (LL and LL*).
  - Its new guard: with the sentence standing, a leave press replaces it with that press's own line. The title is as the build names it.
  - Must stay green, unchanged: "D4112 D2994: changing Duration retires the old below-zero line" and its two companions, in both windows.
  - Lessons 16, 36, 51, 54.
- **TC-10 · R4 by one Delete across the two periods** (no on-screen control; the host's answer 3).
  - "D4006 D4013: Redo across New Year stays in the period of the request that waited" (the Delete route).
  - Its guard: Redo of a step that removed only a refused bid behaves as today.
  - Sits beside TC-3. Lessons 1, 42, 46, 61.
- **TC-11 · a Move line R had read, then taken back by S's Undo, and Redo after it** (Fable host question 8, Astra host question 4). One browser cannot do it, because S's Undo clears at sign-out (D148). No title is named: **GAP** unless the host names one.
- **TC-12 · an applied Undo with the drag window open writes nothing on its way out** (Fable host question 9). The walk covers it in G1-33 (a). Fable asks for a test too, because a write there would silently use up Redo. No title is named: **GAP**.

---

## (a) Questions for him (merged; one line each, with both designers' ids)

1. **Moved leave whose final days fit more than one move.** The build picks the nearest shift; the host gives the recommendation. (Fable q1 on N-16 (e); Astra host q2 on N-16. Rows G3-19 (b)–(d), related G3-17 (f).)
   - Example 1: Saber moves only the Monday of Ranger's approved Mon 20 – Wed 22 Jul leave to Thu 23, so Ranger ends with Tue 21 – Thu 23. His bell could say "Mon 20 Jul · LL moved to Thu 23 Jul", which is what Saber did, or "Mon 20 – Wed 22 Jul · LL moved to Tue 21 – Thu 23 Jul", the nearest shift the build picks.
   - Example 2: Ranger has two separate one-day leaves, Mon 20 and Tue 21, and Saber moves only Monday's to Wed 22. The bell could say "Mon 20 Jul · LL moved to Wed 22 Jul" or "Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul".
   - Both readings leave him the same days. Fable asks which line he wants. Astra asks whether the Move should tell which days actually travelled, rather than always the nearest shift.
2. **Retyped words.** In the several-days window, words that read exactly as the box opened count as not typed, even if he cleared the box and typed the same word again. So he cannot copy "Trip" onto a new day by retyping it; he must type something different. Acceptable? This replaces what the first list's G1-07 (d) recorded. (Fable q2; Astra's N-9 case "type, then put back Trip" expects the same. Row G1-27 (c), (d).)
3. **A refused save as the window closes.** When saving an approved leave's Remarks is refused as the window closes (✕, Escape, a tap outside), the window that would show "That could not be saved…" is gone. Should something still tell him? Ask only if G1-35's 10-minute search finds a route; otherwise it waits with TC-9. (Fable q3. Row G1-36 (f).)
4. **To tell him, with the pictures, rather than a new choice.** A Redo pressed with Approvals up now lands in the period of the request that waited, here 2027 rather than the refused bid's 2026. This is the agent's reading of D4006 for Redo, and he has not been told it yet. (Fable host q6; Astra's READING marks on N-21 to N-24. Rows G3-21 to G3-24.)
5. **Not new.** After a partial write, the drag window's box still shows "Trip" beside its grey line. That picture goes with the first list's question 3 (D1362 / D4115), not as a new question. (Astra (a); Fable N-1 RECORD; the plan. Row G1-20.)

## (b) Questions left for the host

1. **Desktop size.** The existing legend says Chromium 1440×900. This round's brief and Astra say 1536×864, his PC's width per §7.11 lesson 11. Pick one for both lists.
2. **Which world for R1.** Part-A is Fable's reading of the fault's world, and M is Astra's. Check both against the plan's test "closing after a partial fill must not copy Trip" (the plan's lasting title: "D4097 D1341: Close after a partial fill writes nothing he did not type — one Undo brings the refused bid back"). If its world differs, swap it in. I run merged G1 rows on M and G1-20 on both (Fable host q4).
3. **"LL*".** Which leave is "LL*" in the plan's test of R3: a half day, or a leave filed on Inputs? G1-35 should walk it by name (Fable host q2).
4. **The bell's form.** The brief writes "… Jul LL moved to …" and the tests write "… Jul · LL moved to …". The walkers RECORD the exact words (Fable host q7).
5. **The pending day on a change of kind (G1-25).** Astra expects its "Trip" to survive; Fable RECORDs it. I kept both. This is not a DISAGREE, because Fable set no expectation. Say if it should be pass or fail.
6. **Till turned off and back on** over an entry that was already off (G1-29 (d)). Which result is meant? (Astra host q5.)
7. **The Required form over Approvals in this build (G3-22).** Can it stay open there? If not, name the test for a guarded Redo across periods (Astra host q6).
8. **TC-7 (lesson 58)** is still a GAP from the first list. It needs a named proof if the host claims protection when the right to act is taken away while the question waits (Astra host q7). TC-11 and TC-12 are new GAPs.
9. **How I applied answer 5 (D4006's Redo reading).** Only the period Redo lands in is RECORD for him. The checks that do not rest on that reading stay pass or fail: the refused bid never listed, nothing unrelated outlined, Approvals stays in front, the count, the empty-period card and the chips. Confirm, or make whole rows RECORD.
10. **G3-17 (f)**: Fable reads one gapped leave moved +2 (20, 22 → 22, 24) as "the same shift for both". The nearest-shift rule could read it otherwise. I kept Fable's READING and added "RECORD if otherwise". Say if it belongs with question (a)1.
11. **Group balance.** I recommend splitting G1 into two walkers (G1a: G1-20 to G1-29; G1b: G1-30 to G1-37). I also recommend handing the New Year rows G3-21 to G3-24 to walker 2, where Astra placed its N-21 and N-22.
12. **G1-07 (d)** in the existing list needs a "superseded by G1-27 (c), (d)" mark written in when the lists are joined (the host's answer 4).
13. **Lesson labels.** Fable's short names for lessons 51, 53 and 57 differ from the §7.11 headings, so the table below uses the headings. The placements still fit, except the "never-saved store" half of 53, which cannot apply here for lesson 50's reason.

## (c) Lessons table (§7.11, lessons 1–62 and 23b, plus the two new ones; the legend's common lessons apply on every row as well)

| Lesson | New rows, or why it cannot apply |
|---|---|
| **A** a value worked out afresh on every draw, used as the record of how a window opened; checked only up to the first write | G1-20 to G1-36 and G2-14. G1-34 holds its sibling windows (one-day, whole leave, the member's own), G1-33 the window closed by Undo, G1-30 the box's states. Lesson 40 is its nearest relative |
| **B** a before-and-after pairing tested only where the two do not overlap | G3-16 to G3-20. G3-17's table covers overlap by 1, by 2, gapped, backward and none. G3-19 covers the same final days made by different moves |
| 1 a reading in one state only | every new row except G3-25 and G3-26; the state tables G1-27, G1-30, G3-17 |
| 2 a gesture at one speed | G1-31 (c); every drag (legend) |
| 3 feedback never looked for | G1-20, G1-31, G1-32, G1-35, G1-36, G3-16, G3-26; every press |
| 4 a press on the page behind an open window | G1-20, G1-22, G1-23, G1-24, G1-33, G3-22 |
| 5 a box brought into sight, never checked against what stands over it | G1-24, G1-32, G1-35, G1-36, G2-14, G3-16, G3-17, G3-21, G3-22, G3-23, G3-24 |
| 6 something only the real phone draws | G1-35 (both: the keyboard closing under the Duration press), G1-24 and G1-36 (Astra). Only his iPhone shows the real thing |
| 7 a mechanism tuned to a model of the phone | **Both: cannot apply.** No fix steers against the phone's own movement |
| 8 an approved drawing reshaped | G1-30 (Fable), G1-36 (Astra). Astra's table also keeps the drawing check on G1-20, G2-14 and the New Year rows |
| 9 a list's alignment judged by eye | G1-21, G1-32, G2-14, G3-18, G3-21 (Astra). Fable: cannot apply, because no list's columns change |
| 10 a way back walked only straight | G2-14, G3-16, G3-17, G3-21, G3-22, G3-23, G3-24 |
| 11 a reading from how much fits, at the usual sizes only; the year's two ends | G3-16, G3-17, G3-21, G3-23, G3-24. Astra adds a zoomed-out desktop and 2560 as extras |
| 12 a window opened from one page only | G1-20, G1-21, G1-22, G1-23, G1-26, G1-28, G1-31, G1-32, G1-34, G2-14, G3-16, G3-17, G3-22, G3-23, G3-26 |
| 13 a pinch at the top of a list only | **Both: cannot apply.** No pinch changes; the first list's G2-05 holds it |
| 14 boxes left off the keyboard walk | G1-24, G1-27, G1-35, G1-36, G3-22 |
| 15 a pinned bar judged by where it sits | **Cannot apply** (Fable; Astra places no row): no bar over a scrolling area changes. The first list's G2-05, G2-07, G2-10 and G3-11 hold it |
| 16 a warning cleared only by a change of value | G1-22, G1-23, G1-25, G1-27, G1-29, G1-32, G1-35, G1-36, G1-37, G3-20 |
| 17 a control that changes width, checked at rest | G1-25, G1-36, G3-21 |
| 18 print or download | **Both: cannot apply.** Nothing prints or downloads; the PDFs are opened and read instead |
| 19 a window over a window, never closed | G1-20, G1-23, G1-26, G1-28, G1-32, G1-36, G3-22 |
| 20 a gesture once, slowly, pictured at rest | G1-31 (c); every drag (legend) |
| 21 a test browser's touch taken for his phone | every drag (legend). Fable: no new gesture. Only his iPhone shows real touch timing |
| 22 judged shown by being there | G3-16 (the ring after the bell tap); every picture |
| 23 a tap's window taken from the build's own reading | G1-21, G1-22, G1-23, G1-26, G1-28, G1-32, G2-14, G3-16, G3-17, G3-18, G3-19, G3-20, G3-24, G3-26 |
| 23b a fault in the picture, looked past | every picture (legend) |
| 24 never flicked to the foot on a phone | G3-16 to G3-19 (Astra: around the bell landings). Fable: cannot apply. The real bounce is the iPhone's |
| 25 walked only where the demo already had it | G1-25, G1-26, G1-28, G1-29, G1-31, G1-32, G1-34, G1-37, G3-17, G3-18, G3-19; every row |
| 26 a gesture checked by the number it moved | every drag (legend). Fable: no new gesture |
| 27 a control's place never measured across the change beside it | G1-25, G1-35, G1-36, G3-21 |
| 28 a press made by a script that scrolls first | G1-31, G1-35; every phone row |
| 29 a page left open while the day turns | **Both: cannot apply.** No fix reads "today"; New Year here is about the records' dates |
| 30 a tint left by a press | G1-31, G1-35; every phone press |
| 31 a page fitted to the screen at 125% | **Both: cannot apply.** No page's inner scrolling changes; the first list's G2-05 and G2-06 hold it |
| 32 a builder's reading of a ruled word | G1-20, G1-24, G1-26, G1-27, G1-29, G1-30, G1-32, G2-14, G3-16, G3-18, G3-19, G3-20, G3-21, G3-22, G3-23, G3-24 |
| 33 words never read for who they speak to | G1-35, G3-16, G3-17, G3-18, G3-19, G3-26; every picture |
| 34 a pinned part inside the root's scroll-padding | **Both: cannot apply.** No pinned part changes |
| 35 a scrolling rule tested with keys put by hand | G1-35 (Astra: the keys where the app's own Duration press leaves them). Fable: cannot apply |
| 36 a focus test in a browser that gives none | G1-35, G1-36 (Astra: the box blurred by a real pointer press, then the next real key, Tab or Enter; jsdom does not do this). Fable: cannot apply |
| 37 a measure recorded as built against the ruling's words | every measured row (legend); G1-35's button boxes against D2030 |
| 38 a cure never tried on a box inside the pinned part | **Both: cannot apply.** No pinned boxes |
| 39 the browser's scroll anchoring | G3-21 (both) |
| 40 "is it on his screen" asked once, at a draw | **Both: cannot apply.** No width-dependent state changes. Lesson A is its mirror (a value worked out on every draw) |
| 41 room for a focus ring at the scroll edge | **Both: cannot apply** |
| 42 a change put back unseen | G1-20 to G1-29, G1-32, G1-33, G1-37, G2-14, G3-16 to G3-25 |
| 43 one stored field left out | G1-20 to G1-34, G2-14, G3-16 to G3-25 (remarks, files, till, kind, half, approval, who placed and decided) |
| 44 older tests pinned the hole | G1-37, G2-14, G3-19, G3-20. The test half is the host's review (TC-9, TC-10 and the plan's re-pointed tests) |
| 45 a hold's input that moves nothing | **Both: cannot apply.** No hold or timer rule changes |
| 46 a part drawn fresh each time a page reappears | G1-33, G2-14, G3-16, G3-17, G3-21, G3-23, G3-24 |
| 47 measured against the visible screen in one measure only | G1-35, G1-36 |
| 48 a count as of today checked only before a posting | G1-23, G1-32, G3-20 |
| 49 rest decided by clocks | **Both: cannot apply.** No clock-decided rule |
| 50 a guard tested only on a store already written to | **Both: cannot apply.** Every fault in this round needs records written first, so a never-saved store cannot show it |
| 51 a note kept for "the run" shared by every run; a second press straight after | G1-21, G1-22, G1-25, G1-26, G1-32, G1-35, G1-36, G1-37, G3-17, G3-18 |
| 52 a "press that moves nothing" stub | **Both: cannot apply** |
| 53 a count over the record of changes read through the store before and after each command | G1-20, G1-29, G1-32, G2-14, G3-19, G3-20, G3-21, G3-23, G3-24, G3-25; every saved change. Its never-saved half cannot apply, for lesson 50's reason |
| 54 a browser test that waits with no time bound | G1-35 (Astra: the look at a line that might vanish is bounded at about 100 ms). Fable: cannot apply, because no timer changed. TC-9 |
| 55 a question card answered by one clean press only | G1-21, G1-22, G1-23, G1-33, G3-22; every question box |
| 56 a door reached by the keys behind a pop-up | G1-23, G3-22 (Astra). Fable: only G1-33's Ctrl+Z, placed under 55 |
| 57 a control that opens a form, pressed once only | G1-23, G1-24, G1-27, G3-22 |
| 58 the right taken away while a press waits | Not walkable in one browser: a second admin is needed. Astra names it on G3-22. Carried by the first list's TC-7 (**GAP**) |
| 59 a roll-call by name, not by search | G1-20 to G1-24, G1-26, G1-28, G1-31, G1-32, G1-33, G3-22, G3-24 |
| 60 a thing kept after its window had gone | G1-20 to G1-26, G1-28, G1-31, G1-32, G1-33, G1-35, G1-36, G1-37, G3-22 |
| 61 a safeguard each press had to ask for | G1-20 to G1-29, G1-31 to G1-34, G1-36, G2-14, G3-16 to G3-24 |
| 62 a press run again that looked afresh | G1-23, G1-25, G1-26, G1-33, G1-36, G3-22, G3-25 |
| anti-pattern 5 (one order only) | G3-17, G3-23, G3-25 |

**Both designers judged these cannot apply:** 7, 13, 18, 29, 31, 34, 38, 40, 41, 45, 49, 50, 52.

**Where they split:**
- Astra placed, Fable excluded: 9, 24, 35, 36, 54, 56.
- 15, 21 and 26: Fable excluded them, and Astra named them only in a grouped table line, the legend's drags or not at all. No row cites them, as shown above.

**Not findings** (both briefs): a harm only in data already stored, with the code right going forward (D56); a scheduler who is not an admin (D785); a harm only in the web build's sign-in, Logout, a second tab of one browser or the browser's storage (D4182, D4183).