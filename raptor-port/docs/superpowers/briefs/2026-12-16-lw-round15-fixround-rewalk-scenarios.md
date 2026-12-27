# Round 15 fix-round re-walk: the combined scenario list (Fable F-1 to F-35 with Astra A-1 to A-38)

I read the combine brief, the design brief, both lists in full, and the first walk's list (its head, legend, G1 rows 1–5, G4, the plain-user rounds, the tests-only section and sections (a)–(c)). I changed no project file. I ran nothing except read-only searches in the working copy, to check two sets of disputed words and to find the test titles the designers described.

## Header: counts

| | Rows |
|---|---|
| **Total rows** | **48** (G1 19 · G2 13 · G3 15 · G4 has 1 of its own and shares 11) |
| Merged (both designers in one row) | **35** (G1 16 · G2 10 · G3 9) |
| Fable only | **7** (G1-05, G1-12, G1-19, G2-03, G2-13, G3-06, G3-14) |
| Astra only | **4** (G2-05, G3-01, G3-05, G3-10) |
| Added by the combiner (plain-user rounds neither designer wrote) | **2** (G3-15, G4-01) |
| **DISAGREE** | **1** (G3-04, the words of the Redo refusal) |
| Carried by tests only | **8** (TC-1 to TC-8) |
| **Walker groups** | **G1 = 19**: the grid's bid and drag windows (fixes 1, 3 and 4, and the places with no note) · **G2 = 13**: Approvals (fix 1 by Approvals, fixes 5 and 6, the blocked line, Move from Approvals, per-day splits) · **G3 = 15**: Undo / Redo, postings, New Year, Changes, the bell · **G4 = 12**: Astra, 11 rows shared with G1–G3 plus G4-01 |

All 35 F ids and all 38 A ids are placed. Where a designer's id was split, its parts are named.

**Group sizes are below the ~20–25 aim** because merged rows are heavy. Counted by designers' sub-cases, each Sonnet group holds about 30–40.

**G4 shares its rows with G1–G3,** as the first walk did. Under D4001, Astra walks beside Sonnet and Sonnet's walk signs off. If the host wants G4 to be Astra's alone, move those 11 rows out of G1–G3.

### Legend (goes into every walker's brief)

**People**
- S = Saber (`ad`/`a`, admin).
- R = Ranger (`us`/`us`, member).
- Piston, Blade and Cinch are members from the demo. Fable's "Cutter" is replaced by Cinch, the name in the first walk's legend.

**Sizes**
- B = both · P = WebKit 402×874 · D = Chromium 1440×900.

**Worlds** (all made through the app's own controls)
- **F** = R's refused LL on Tue 10 Feb 2026, with the remark "Wedding" and one readable PDF (R bids, S refuses).
- **F3** = the same for Mon 9 – Wed 11 Feb, placed together and refused together.
- **Paper** = F or F3 with the PDF but **no remark**. Astra's point: different remarks would already keep two leaves apart, so the files must be tested on their own.
- Use two PDFs that look clearly different. Steps that open a file run on D only (WebKit on Windows keeps no file). On P, check the remark and the paperclip count. A paperclip count alone does not prove which PDF survived.
- **Postings (G3):** Mon 20 – Fri 24 Jul 2026.
- **Blocked line (G2):** Piston is posted out with the Delete outcome from Mon 9 Feb 2026.
- **New Year (G3):** two periods, JAN – DEC 26 and JAN – DEC 27. R has a refused LL on Thu 31 Dec 26 and a pending OL on Fri 1 Jan 27 (Fable had a pending LL; OL makes the two lines easier to tell apart).
- The clock is set before the dates and left running. Bidding is open, and weeks are unlocked unless a row says otherwise. Dates are examples: the walker may shift them, keeping the weekdays.

**Every press**
- Picture the moment after the press and the settled state. On P, also within about 100 ms of lifting the finger.
- Prove the control is on screen before pressing it. Never move the page for the walker.

**Every saved change**
- One Undo, one Redo and one reload. At each, check the dates, people, state, remarks, the till choice and the files. Read the saved record once.

**Every replacement**
- Check the grid, Approvals and its count, My leave, the person window, Inputs, the bell and Changes.

**Every action the app refuses**
- Check that nothing else changed: the neighbours, the balance, the count, the bell and the next Undo. RECORD the reason given.

**Every picture**
- Read the words as their reader would. Check side-by-side boxes. Look at what is actually drawn (a ring must visibly surround the right item).

**Every drag**
- At ordinary speed and slowly. On P, add a short hold, a quick drag, and a second drag before the first settles.

**Every question box**
- Double-tap each answer. Try Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while it stands.

**Timing**
- Measure from the press. Log whether the browser counted a double click (`detail`), and the distance and the time.

**Marks**
- **READING**: the expectation rests on the fix plan's reading or the designer's own, not on a ruling's words.
- **RECORD**: picture both sides for him. Never pass or fail.
- **Words:** where the words on screen differ from those quoted, RECORD them exactly. Then judge whether what was ruled is there: who, what, which day.

**Lessons on every row** (Astra's common list): 3, 22, 23b, 25, 28, 30, 33 and 37; 53 wherever anything is saved; 2, 20, 21 and 26 on every drag. The lessons on each row are in addition.

**Not scenarios**
- A problem only in data already stored (D56).
- A scheduler who is not an admin (D785).
- Two live tabs of one browser.
- The web build's sign-in card and Logout (D4182).

---

## G1 — the grid's bid and drag windows (Sonnet walker 1; own port and world) — 19

**G1-01 · F-1 + A-1 · Auto-approve beside a day approved alone (fix 1's own case)**
- Size: B. Files on D; P checks remarks and the bar only.
- Set-up: run it twice, once on F3 with "Wedding + file" (Fable) and once on **Paper**, three days (Astra). S is signed in.
- Steps:
  1. Open Mon and check the "All 3 days" offer. Pick Mon alone and press Approve. Open Mon's PDF.
  2. Open Tue with Auto-approve ON and tap LL, adding nothing. Before the tap, read the note above Duration.
  3. Open Mon, Tue and Wed separately. Then read R's person window, My leave (as R), the Inputs list, Balances and R's bell.
  4. Undo, Redo, reload.
- EXPECTED:
  - Before the tap, the note reads "Placing leave replaces Ranger's refused LL" (D4185, D4116).
  - Tue's new approved LL has an empty Remarks box and the plain "Add" Document button, with no paperclip (D4097, D4115).
  - Mon keeps its remark and its one PDF. Wed is still refused with both.
  - READING (fix plan decision 1, D1346): Mon and Tue are **two leaves**. That means two boxes on the grid, each with its own code, two lines in the person window and My leave, and two rows on Inputs.
  - War bal is unchanged by the approval (D1472).
  - R's bell reads "LL added and approved · Saber" for Tue (D1422), with no removal line (D4098).
  - One Undo brings Tue's refused bid back with its remark and file. Redo and reload give the same as step 2.
- Proves it wrong:
  - (F) A paperclip or "Wedding" on Tue; one joined bar Mon–Tue carrying the file; Undo restoring the bid without its file; Wed changed.
  - (A) Tue gets Mon's PDF; Mon loses it; the two become one leave; Wed changes.
- Lessons: 1, 3, 8, 12, 19, 23, 25, 43, 44, 59, 61.

**G1-02 · F-2 + A-2 + A-3 · the reverse order, and the bridge**
- Size: B · Who: S · Set-up: Paper (and once with "Wedding + file").
- Steps:
  - (a) Auto-approve a clean LL on Tue first, then approve the refused Mon alone from its window (F-2a, A-2). Repeat with Wed approved second (A-2).
  - (b) Approve Mon alone, then Wed alone, then Auto-approve a clean LL on Tue (F-2b, A-3). Open all three days.
  - After each: Undo, Redo, reload.
- EXPECTED:
  - (a) Tue stays clean whichever neighbour is approved afterwards. The refusal approved directly keeps its own file. Two leaves, each one selectable on its own (D4097; READING on "two").
  - (b) Three leaves which, in date order, carry one PDF, none, one PDF. Mon and Wed do not join across Tue (READING, fix plan "bridge").
  - Undo restores Tue's refusal. Redo restores the clean middle leave.
- Proves it wrong:
  - (F) Tue's file count is not 0; Mon and Wed become one leave through Tue.
  - (A) The result depends on which side was approved second; a neighbour loses or doubles its file.
- Lessons: 1, 9, 23, 25, 42, 43, 44, 61; anti-pattern 5.

**G1-03 · F-3 (c–e) + A-7 · fix 1 by the grid's other approving doors**
- Size: B · Who: S.
- Set-up: Mon approved alone with "Wedding + file" (as G1-01 step 1), plus a fresh pending clean LL of R on Tue. Rebuild it for each door.
- Steps, one door each:
  - (c) Tue's bid window: Approve.
  - (d) A drag over Tue, then the drag window's Approve. Repeat with an empty day included (A-7).
  - (e) Give Tue a second entry (an HO or OIL award) so the day's list opens, then press the bid's Approve there.
  - Undo by the top bar.
- EXPECTED:
  - By every door, Tue's leave has no file and no remark of Mon's. Mon keeps its own (D4097, D4115, D1346).
  - The list shows "Approved" on the right entry. An empty day is counted apart if a result line stays (D1466, D1330). The award stays.
  - The neighbour stays selectable on its own (READING).
- Proves it wrong:
  - (F) Any door leaving a paperclip on Tue.
  - (A) A door joins unlike files, changes the award, or reports an empty day as an approved bid.
- Lessons: 1, 9, 12, 23, 25, 43, 57, 59, 61.

**G1-04 · F-4 (a, b, d) + A-4 · joins that must still happen, and what stays apart**
- Size: B · Who: S.
- Steps:
  - (a) Three clean one-day LL bids of R, Mon, Tue and Wed, placed separately and approved one by one (F). Also three matching days with no documents (A).
  - (b) A pending Mon–Tue run with one file and one remark (one entry): approve Mon alone, then Tue alone (F).
  - (b') Three matching days placed together with the same remark, till choice and two PDFs: approve the outside days separately, then the middle (A).
  - (d) Two next-door bids with the same (no) files but different remarks (F).
  - (d') One change at a time: a different remark, then a different till choice, then a different PDF (A).
  - Each: Undo, then reload.
- EXPECTED:
  - (a), (b), (b') make **one leave**: one joined bar, the code shown once, one line in the person window. "All 3 days" opens the joined entry and each file opens once (D1346 "same leave, same remark, same files", D1359, D1339, D3255).
  - (d), (d') keep the leave that differs separate (D1346; READING on the exact comparison).
  - READING (A): the same two files in the opposite order still match. If the viewer cannot reorder files, this is carried by test TC-6.
  - Undo returns the bids as they were. Reload holds.
- Proves it wrong:
  - (F) (a) or (b) showing two or three bars.
  - (A) Matching leaves stay split; different files get combined; a supported join drops a file.
- Lessons: 1, 8, 19, 23, 25, 32, 43, 44.

**G1-05 · F-5 (Fable only) · two neighbours read as separate things everywhere else**
- Size: D · Who: S · Set-up: the end state of G1-01 (Mon with its file, Tue clean, both approved).
- Steps:
  - Tap Mon, then Tue; read what opens and its title.
  - Open the file viewer from Mon's paperclip.
  - Move Tue's leave to Thu, then Undo. Delete Mon, then Undo.
  - Open Edit Schedule's Unavailable for both days, and the Inputs calendar.
- EXPECTED:
  - Each tap opens that day's own one-day window, titled with its one date, not "9–10 Feb" (D1448; READING: they are two entries).
  - The viewer shows Mon's one file only.
  - Move and Delete take only the leave tapped (D262).
  - The schedule and the Inputs calendar show leave on both days.
- Proves it wrong: "All 2 days" offered; the Move or Delete taking both.
- Lessons: 23, 32.

**G1-06 · F-8 + A-13 · the mixed drag, left untouched (fix 3's own case)**
- Size: B · Who: S with Auto-approve OFF (A also runs it as R).
- Set-up: F on Mon (Fable) or Tue (Astra), plus a separate pending LL next door with "Trip".
- Steps:
  1. Drag across both days. Before any press, read the box and the grey dated lines.
  2. Tap LL, touching nothing else.
  3. Open each day separately. Read the grid, Approvals and the person window.
  4. Undo, Redo, reload.
- EXPECTED:
  - Remarks opens **empty**, with one grey read-only line "Trip" with its date (D1362).
  - The note above Duration names R's refused LL (D4185, D4116), with his Placed / Refused line, name first (D4120).
  - After LL, the refused day's new bid has no "Wedding", no "Trip" and no file (D4097, D4115). The pending day keeps "Trip" (D1362).
  - Approvals lists the new bid with no paperclip.
  - Undo restores the refused bid whole.
  - RECORD (both designers): whether the drag window itself shows "Wedding" or its paperclip. This is the open question for him; there is no expectation either way.
- Proves it wrong:
  - (F) "Trip" in the box on opening; "Trip" or "Wedding" on the new bid.
  - (A) The pending day loses its remark; the refused day gets the PDF.
- Lessons: 1, 3, 4, 8, 19, 32, 43, 57.

**G1-07 · F-9 + A-14 + A-16 · typed words, and Auto-approve ON**
- Size: B · Who: S (A-16 also R) · Set-up: as G1-06.
- Steps:
  - (a) Type "Dentist" and tap LL (F). Also attach a second PDF and place OL (A-16).
  - (b) Rebuild. Auto-approve ON, untouched, tap LL (F, A-14). In another copy, change the kind to OL (A-14). Check Inputs and the grid.
  - (c) Rebuild. Auto-approve ON, type "Dentist", tap LL.
  - (d) Only "Dentist"; then words deliberately retyped to match the old "Trip" (A-16).
  - Each: Undo, then reload.
- EXPECTED:
  - (a), (c): both days read "Dentist" (D1341). A newly added file goes with the new placement; the refused bid's file does not. A day outside the drag keeps its own words.
  - (b): the refused day's new approved leave is clean, with no inherited file. The other day keeps "Trip" (D1362, D4097).
    - RECORD (F) whether the two days join. READING (A): their different remarks keep them apart under D1346.
    - READING (A): a retyped entry keeps its own words.
  - (d): READING (A): RECORD apart what happens when the same words shown are retyped. The fix must tell an untouched display from words meant for all days.
  - One Undo returns everything, the refused bid whole.
- Proves it wrong:
  - (F) (b) the refused day reading "Trip"; (a) either day not "Dentist".
  - (A) The old refusal's file follows the placement; typed words reach only one day; a day outside the drag is rewritten.
- Lessons: 1, 3, 12, 14, 19, 23, 25, 32, 42, 43, 57, 61.

**G1-08 · F-10 (a–e) + A-15 · the box's rule across the states**
- Size: B · Who: S (A: R and S).
- Steps: open the drag window, press nothing but ✕, over each state. Then, in (a), (b) and (c), tap LL untouched and read the refused day's new bid.

| State | EXPECTED on opening | EXPECTED after LL untouched |
|---|---|---|
| (a) refused "Wedding" alone (A: plus an empty day) | empty box (D4097) | new days clean |
| (b) refused "Trip" + pending "Trip" | READING (F): box shows "Trip"; READING (A): "Trip" may show as their shared words | refused day's new bid saved with **no** remark; the other day keeps "Trip". RECORD for him (question 3) |
| (c) refused with no remark + pending "Trip" | READING (F): empty box with "Trip" as a grey line, where D1362 would put "Trip" in the box; RECORD both (question 4). Astra: empty box, grey dated "Trip" | refused day's bid blank; the other keeps "Trip" |
| (d) one pending "Trip" alone | "Trip" in the box (D1362) | the entry keeps "Trip" |
| (e) two pending, "Trip" and "Golf" (F) | empty box and two grey lines (D1362) | — |

- Rulings: D1362, D1341, D4097. Shown words that were not typed never count as new words on the refused day (A).
- Proves it wrong:
  - (F) (a), (b) or (c) leaving any other entry's remark on the refused day's new bid.
  - (A) A refusal alone fills the box; a new day inherits a remark; ordinary behaviour over live entries changes.
- Lessons: 1, 8, 32, 43.

**G1-09 · A-19 + F-10 (f) · two people, and two refusals of one man**
- Size: B · Who: S.
- Steps:
  - Drag Piston and R on Tue, where only R has a refused LL. Open it, press ✕ untouched, then place (F-10f, A).
  - Give Cinch a refused OL (PM) and drag all three.
  - Make R's AM and PM separately refused and drag R with Piston.
- EXPECTED:
  - No Remarks box with several people (as built, F).
  - "Placing leave replaces Ranger's refused LL" names only R. His line reads "Ranger · LL · Placed … · Refused …". A half is written "OL (PM)". No refusal line for Piston (D4116, D4119, D4120).
  - A placement across the group carries no one's remark or file to another person.
  - READING (A): picture how R's two refused halves are listed. "One line per person" and naming both halves pull different ways.
- Proves it wrong: the wrong person named; a refusal left out silently; people sharing another man's words or file; a line naming Piston's "refused bid".
- Lessons: 1, 8, 9, 27, 32, 43.

**G1-10 · F-11 (a–d) + A-17 · the mixed drag's other buttons and ways out**
- Size: B · Who: S · Set-up: as G1-06, rebuilt each time.
- Steps:
  - Untouched: (a) Approve; (b) Refuse; (c) Move, landing two days later. For Move, also cancel the proposed landing and reopen the old dates (A).
  - (d) Close by ✕, by Escape and by a tap outside, each untouched. Then each with "Dentist" typed (and a newly picked file, A).
  - A: repeat on Tue–Wed of F3 and look at Mon too.
- EXPECTED:
  - Untouched (a)–(c): each entry kept keeps its own words and files. "Wedding" stays on the refused bid and "Trip" on the pending one (D1362, D1341, D1339). Approving the refused bid directly keeps its own file.
  - Cancelling a Move changes no dates.
  - Untouched close: nothing changes.
  - Typed, then closed, approved, refused or moved: **RECORD** (F: the known question G4 F3 / doubt 4; A: READING, do not pass).
- Proves it wrong:
  - (F) "Trip" on the refused bid, or "Wedding" on the pending one, after any untouched press.
  - (A) A direct approval takes the other bid's file; cancelling changes dates.
- Lessons: 1, 4, 12, 19, 32, 42, 43, 55, 57, 59, 60.

**G1-11 · F-11 (e) + A-18 · the non-leave filings from the mixed drag**
- Size: B · Who: S · Set-up: as G1-06.
- Steps: separately choose CSE, OD, ⋯ → Other and Attach. Do each untouched and with a clearly new remark. Pick AM before Other and PM before Attach (A).
- EXPECTED:
  - These go straight to Inputs. The refusal and the pending bid stay (D1318, D1365, D1380, D4097).
  - CSE and OD take their ordinary whole days. Other and Attach follow Duration.
  - The new filing carries no untouched "Wedding" or "Trip". It must not be "Trip" unless typed (READING, both).
  - Typed words go to the new filing (READING, A).
  - RECORD (F) what remark each filing carries.
- Proves it wrong: a duty becomes a leave approval, clears the refusal, copies an untouched remark, or changes the other bid.
- Lessons: 1, 12, 19, 23, 32, 43, 55, 60, 61.

**G1-12 · F-12 (Fable only) · the drag as a hand makes it, and the page behind**
- Size: P then D · Set-up: G1-06.
- Steps:
  - On R's row: a quick drag; a slow one; right to left; begun on the refused day with a short hold.
  - On D, with the window open, click another day on the grid behind it.
- EXPECTED:
  - The same window by every drag: empty box and the grey "Trip" line.
  - The dragged days wear the cyan selection. On P they stand in view above the window (D1290, D1289).
  - A click behind does what the window's rule says, since the panel leaves the grid working (D641). What lights must match what the window names.
- Proves it wrong: a direction or speed that opens with "Trip" in the box; the window naming days other than those lit.
- Lessons: 2, 4, 5, 20, 28.

**G1-13 · F-13 + A-20 · Duration after a below-zero ask, one-day window with a refused bid (fix 4's own case)**
- Size: B · Who: R.
- Set-up:
  - F: a refused LL whole day, CL 0.5.
  - A: zero CL and a refused LL (PM).
- Steps:
  - (F) Open the day (the note stands above Duration). Pick AM and tap CL, or start on Whole day and reverse, so that one ask stands. Press another Duration. Count the amber lines. Tap CL, then CL again.
  - (A) Pick AM (no clash with the PM refusal, so no note). Tap CL once, change to Whole day, tap CL once, then again.
  - Read the grid, Approvals (as S), My leave and the bell. Undo, Redo, reload.
- EXPECTED:
  - (A) The ask on AM alone reads "That takes Ranger to −0.5 CL. Tap the same leave again to go ahead." (D2031; these are the built words).
  - After the Duration press there is **exactly one** amber line, for the current choice. The plain replacement note is back above Duration. No stale below-zero line stands above the leave buttons (D2994, D4112).
  - The next CL tap asks afresh with the new Duration's figure and writes nothing. When it clashes, it is one combined line in the note's place: "That takes … and replaces … Tap CL again to go ahead." (D4112).
  - The second tap writes the bid, and the refused bid is gone.
- Proves it wrong: two amber lines at once; the first tap after the change writing; the old Duration's figure; a third tap needed.
- Lessons: 1, 3, 8, 16, 17, 26, 27, 47, 51, 62.

**G1-14 · F-14 + A-22 · the same with no refused bid, and nothing moving under the finger**
- Size: B, plus 360 wide on P · Who: R in the one-day window; S in Selected days (A).
- Steps:
  1. On an empty open day with CL 0, pick AM and tap CL; the ask stands above the leave buttons.
  2. Measure Whole day, AM, PM, Pick a range and the eight leave buttons.
  3. Press another Duration (AM → Whole day; PM → AM); measure again.
  4. Press the Duration already lit.
  5. Tap CL, then CL.
- EXPECTED:
  - After step 3 no warning stands (D2994, D2031). It leaves no empty warning space (A).
  - The first tap in step 5 asks afresh with the right amount. The second writes.
  - The Duration button pressed has not moved under the finger (D2030).
  - RECORD (F) by how much the leave buttons move when the line goes. D2031 rules only the ask's arrival.
  - Step 4: RECORD whether the Duration already lit clears the ask (READING, both).
- Proves it wrong: a stale line after step 3; a hidden confirmation still armed; the pressed Duration moving; a write on the first tap; a wrong amount.
- Lessons: 1, 16, 17, 23b, 26, 27, 42, 51.

**G1-15 · F-15 (a–d) + A-21 + A-23 · the drag window, Selected days, the whole leave and Pick a range**
- Size: B · Who: S (A-23: R).
- Steps:
  - (a) Drag three of R's days, one holding a refused LL, with Auto-approve OFF. Tap a leave that takes him below zero, press a Duration, then tap twice.
  - (b) Selected days with Piston and R both at zero CL, where only R has a refused LL (PM). Choose AM, press CL once, then Whole day. Repeat with Auto-approve changed between the warning and Duration (A-21).
  - (c) F3 with zero CL, opened whole ("All 3 days"). Press CL once. Change to "Tue 10" alone, then AM, then back to Whole day (A-23, F-15c).
  - (d) From a one-day window, Pick a range across a refused day: ask, change Duration, tap twice. Finally choose a leave with enough balance (A-23).
- EXPECTED:
  - One amber line at any moment. After a Duration press it is for the current choice only.
  - (b) names only R's refusal and whoever goes below zero, in one line. For whole-day refusals, compare with: "That takes Piston and Ranger to −1 CL each and replaces only Ranger's refused LL. Tap CL again to go ahead." (D4116, D4119, D4120).
  - (c), (d): every change removes the previous confirmation. The ordinary note comes back for exactly what would be replaced ("All 3 days" and "Tue 10" are different selections, D4118). Without a shortage a leave needs one press.
  - Duration, the leave buttons and what is below stay put when the note changes (D4185).
  - Never more than two taps to place (D2994).
- Proves it wrong: two warnings; three taps needed; a line naming Piston's "refused bid"; the group losing someone's balance warning; a note naming dates no longer chosen; text overlapping; a button moving out from under the finger.
- Lessons: 1, 5, 6, 8, 9, 12, 16, 17, 25, 26, 27, 47, 51, 62.

**G1-16 · A-24 + F-15 (its RECORD) · a result line or a refusal reason in the same space**
- Size: B · Who: S and R.
- Set-up, each made separately:
  - (1) a picked range 9–11 Feb with Tue held by an approved OL (AM) and a refused LL (PM);
  - (2) a drag across eligible and held days;
  - (3) a Delete posting that blocks Auto-approve;
  - (4) a day where the half tried is already held.
- Steps: read the first result line. Change Duration. Check the saved days before pressing another leave.
- EXPECTED:
  - A whole-day range skips Tue and keeps both halves. Eligible days are written. PM can reach the refusal while keeping the approved morning (D1552, D4090, D4118).
  - The result or reason is readable before Duration changes. The old line then goes (READING, A).
  - A reason such as "The morning is OL. Pick PM to place the afternoon." cannot stand as the reason for a new PM choice.
  - RECORD (F): this is the fix plan's named side effect, that a result line ("2 written. 1 skipped…", "kept pending…") goes on a Duration press (question 5).
- Proves it wrong: the result vanishing before it can be read; the old result following the new choice; a Duration press writing an entry.
- Lessons: 1, 5, 8, 16, 17, 27, 32, 43.

**G1-17 · F-16 + A-25 · what a Duration press must not clear**
- Size: D (A: B) · Who: S on R's refused day.
- Steps:
  - (a) Raise the ask, flip Auto-approve, then press Duration (F).
  - (b) Press Delete where Delete asks: a day with an OIL award (F), or a block with an award and a leave (A). Read the award named, change Duration, then cancel and reopen.
  - (c) Raise a decision note (Approve on a held day) or a posting refusal over a drag, press Duration, then return from the posting sheet to the leave choices.
- EXPECTED:
  - (a) No stale ask after the press; the next tap asks afresh (fix 4).
  - (b) "Delete — sure?" **stays armed** in its button (F: D1387; the fix leaves the Delete confirm alone). The question names what would go before anything is removed. Changing a leave choice never confirms the deletion (A: D260, D2653). Fable's stricter line is kept.
  - (c) RECORD (F) whether the reason line stays. READING (A): a decision or posting reason is not mistaken for an old below-zero ask and is not dismissed (D1545). The posting sheet shows its own controls and reason.
- Proves it wrong:
  - (F) The Delete confirm disarmed by a Duration press; a stale ask surviving (a).
  - (A) A Duration press wipes the question but leaves its destructive press ready; a valid posting reason dismissed; an award removed.
- Lessons: 1, 12, 16, 19, 32, 51, 55, 57, 59, 60, 62.

**G1-18 · F-28 + A-38a · where no replacement note may show (first walk's G1-23)**
- Size: B · Who: R and S.
- Steps:
  - (a) F made while bidding is open. S then closes that stretch through Open for bidding. R opens the day.
  - (b) A refused LL on a day S then holds with a whole-day medical filed on Inputs (Fable: ATT C). Open it as R and as S. Repeat with approved leave holding the day (A).
  - (c) As S, open Post out from the one-day window and from a one-person drag window. Also open an existing posting from an empty posting-out day. Back out of each without posting.
  - (d) As S and as R, open the Inputs leave window over the refused day, including the closed one.
- EXPECTED:
  - (a) The closed-day window: no leave buttons and no note. The refused bid is shown and his Delete is kept (D1177; plan §4).
  - (b) No leave buttons where the medical holds the day, and no note. The refusal stays. Approve is greyed with its reason on hover; Refuse and Delete stay for the admin (D4097 Q2, D1544, D1225). Pick a range brings the leave choices back where it can and skips held days (D1552).
  - (c) The posting sheet has its own heading, "PO from", "To squadron" and "Post out", with no leave note (plan §4, D2653).
  - (d) RECORD each side for him (F: side A no note, side B a note; A: READING, whether Inputs gives the note). Saving replaces the refused bid either way (D4097).
- Proves it wrong: leave buttons on (a); the medical clearing the refusal; leave promised as a replacement where it cannot be placed; the posting sheet carrying the bid window's note.
- Lessons: 1, 8, 12, 16, 19, 23, 32, 48, 60, 61.

**G1-19 · F-34 · plain-user round (§7.0a): a member's ordinary bid over his own refusal**
- Size: B · Who: R, then S.
- Steps:
  1. As R, open the refused day. Read the note and the quiet line "Refused bid's remarks: “Wedding”" with its paperclip.
  2. Type a new remark, add a file (D), change Duration twice, tap OL. Close.
  3. Read the grid, My leave, the bell and Balances (the Pending tag).
  4. As S, Approvals shows the new bid with only the new file. Approve it, then read R's bell.
  5. As S, Undo once, then again; reload.
  6. Open and close every window used, by each way out.
- EXPECTED:
  - The note is one line above Duration and moves only what is above it (D4185).
  - The new bid carries only what R typed and added now (D4097, D4115). The refused bid's remark is read only (D4115).
  - After the Undos the refused bid is back with "Wedding" and its file.
  - Every surface tells the same story.
  - The drawing check is run again for the note after fix 4.
- Proves it wrong: "Wedding" or the old file on the new bid; two amber lines at any Duration press.
- Lessons: 1, 3, 8, 12, 19, 25, 33.

---

## G2 — Approvals (Sonnet walker 2; own port and world) — 13

**G2-01 · F-3 (a, b) + A-5 · fix 1 by the Approvals line and Approve all**
- Size: B · Who: R then S.
- Set-up: Mon approved alone with its file (Paper, and once with "Wedding + file"). R places a clean LL on Tue alone (A), or S does with Auto-approve OFF.
- Steps:
  - (a) S opens Approvals, reads Tue's line and presses Approve.
  - (b) Rebuild; Approve all (two presses).
  - Undo by the note's Undo, then Redo.
- EXPECTED:
  - Tue first shows as "Pending" without Mon's paperclip.
  - On approval it leaves the list. The note reads "Approved Ranger's LL · Tue 10 Feb" with Undo (D4036, D4062).
  - The note's Undo brings Tue back pending and outlined. Mon still owns the PDF. Redo approves Tue cleanly (D4097, D4115).
- Proves it wrong:
  - (F) Any door leaving a paperclip on Tue.
  - (A) The file arrives on the pending bid or only on approval; the note's Undo changes Mon.
- Lessons: 1, 5, 9, 12, 19, 25, 42, 46, 51, 59, 61.

**G2-02 · F-4 (c) + A-6 · Approve all across files that differ**
- Size: B · Who: S.
- Set-up: three bids on Mon, Tue and Wed with the same words and till choice, where only Tue has a PDF. Add Blade's pending half day and a March request (A). Pick "Feb".
- Steps:
  - Arm Approve all, then confirm with a separate press.
  - Repeat with Mon and Wed each carrying a different PDF (A).
  - Undo by the note; reload.
- EXPECTED:
  - The button counts the requests shown. The note counts the requests approved: "Approved 3 bids" for the three alone, one more with Blade's (F, A: D1420, D4062). March still waits.
  - READING (both): three leaves; Tue alone carries the paperclip; each date keeps its own files (D1346, D4097).
  - One Undo by the note brings back all that was approved.
- Proves it wrong:
  - (F) The file showing on Mon or Wed.
  - (A) The count being days rather than requests; March decided; a file moving to another date.
- Lessons: 1, 9, 17, 25, 27, 39, 43, 44, 51, 61.

**G2-03 · F-17 (Fable only) · Approve all disarmed by an Undo or Redo of a covered change (the single-browser door of fix 5)**
- Size: B · Who: S · Set-up: two pending bids, R's LL Tue "Trip" and Piston's LL Wed.
- Steps:
  1. On the grid, change R's remark to "Trip 2".
  2. Open Approvals and press Approve all once (it turns amber and arms, D1431).
  3. Press the top-bar Undo; the remark goes back to "Trip".
  4. Press Approve all once and read the result; then press again, separately.
  - Rebuild and repeat with a file added, then with the till tick changed.
  - Rebuild: arm, Undo, Redo (changed and put back), then press.
- EXPECTED:
  - After the Undo the first press is cancelled. The next press only arms; nothing is approved until a second separate press (D4062).
  - The list is redrawn from the records with R's line outlined (D4013).
  - Changed and put back: still both presses needed.
- Proves it wrong: one press after the Undo approving both; the count dropping to 0 with one press.
- The case of another admin making the change is carried by TC-1.
- Lessons: 42, 43, 44, 58, 62.

**G2-04 · F-18 + A-29 · a look at the grid, or a change, then Back**
- Size: B · Who: S.
- Set-up: "Feb" picked, with two requests, one of them a several-day LL.
- Steps: arm Approve all. Open that request's dates (grid and slim bar). In fresh copies:
  1. Look only.
  2. Change only the remark.
  3. Add or remove a file (D).
  4. Change the till choice.
  5. Change the remark and change it back.
  6. Change the kind or the half.
  - Each time, Back ▴, read the line, press Approve all once, then again on purpose.
  - Also (F): arm, open the paperclip viewer from a line and close it, then press once.
- EXPECTED:
  - After Back, one press only arms, even after a look alone (D4062). Dates and place are kept.
  - R's line shows the request as now changed, with its paperclip count.
  - A change of kind or half returns to "All" with the changed request outlined (D4094).
  - A further separate press approves the requests shown, with their current files.
  - After the viewer: RECORD (F); READING, it stays armed and the second press approves after 600 ms.
- Proves it wrong: one press after Back approving all; Back bringing back an armed button; the old file approved instead of the current one.
- This proves only the visible journey. TC-1 carries another admin's change while the page stands.
- Lessons: 1, 10, 12, 17, 19, 39, 42, 43, 46, 51, 61, 62.

**G2-05 · A-32 (Astra only) · a long list, a cancelled confirmation and competing Undo presses**
- Size: B, plus D at 125% in neighbouring window heights · Who: S.
- Set-up: enough pending entries to scroll: several months, two on one date, one with a file, one blocked line (the G2-08 posting).
- Steps:
  - At the foot, decide the last and second-last requests. Repeat a press just as an entry moves.
  - Arm Approve all, change the filter, change it back, press once.
  - Decide A then B. Start B's note Undo while another decision or the top-bar Undo completes.
  - Scroll without pressing anything; wait out the note's six seconds.
  - On P: flick to the foot and back, turn the screen sideways, and pinch at the top and halfway down.
- EXPECTED:
  - The note leaves the last line usable and goes after six seconds. Ignored presses and scrolling do not lengthen its life.
  - Only the newest suitable decision can be undone by the note. A stale press cannot take another step.
  - A cancelled Approve all needs both presses again.
  - An emptied phone month stays dimmed in its place until its ruled reset (D4036, D4062, D4091, D1420).
- Proves it wrong: a hidden button taking a decision; the note covering the line it restored; one press undoing two decisions; a confirmation surviving its cancellation.
- Lessons: 5, 6, 9, 13, 15, 17, 24, 27, 31, 34–42, 45–47, 49, 51, 52, 54, 62.

**G2-06 · F-19 + A-26 + A-27 (mouse) · a real mouse on Approve all (fix 6's own case)**
- Size: D, and again in a real window started at 125% · Who: S.
- Set-up: two pending bids, rebuilt for each case. Real mouse events at one spot.
- Steps:
  - (a) A quick double click from rest (~150 ms).
  - (b) Two clicks 650 ms apart that the browser counts as a double (log `detail`). A: repeat at 800 ms.
  - (c) Four clicks at 0, 450, 900 and 1,350 ms.
  - (d) One click, wait 1.5 s, one click (F). Also one click, then a separate click at 650 ms that is not counted as a double (A).
  - (e) One click, then at 650 ms a click more than 32 px away on the same button.
  - (f) Press down 400 ms after arming, lift at 900 ms.
  - (g) Keyboard: Tab to it, Enter; Enter held (repeating); then a second Enter after 1 s.
- EXPECTED:
  - The first click changes "Approve all 2" to the amber "Approve 2 — tap again" (D1431).
  - (a), (b), (c), (f) and the held Enter: still 2 pending, armed, with no note, approval, bell line or Undo step (D4062; fix 6).
  - (d), (e) and the second separate Enter in (g): both approved, the note reads "Approved 2 bids" with Undo (D4036), and the lines slide away. For (e), Astra marks READING.
- Proves it wrong: (a), (b), (c) or (f) leaving 0 pending; (d) not approving, which would mean a dead control.
- If the browser cannot make (b) with its ordinary mouse settings, it is carried by TC-2 (A).
- Lessons: 1, 20, 21, 26, 27, 31, 37, 45, 49, 51, 54.

**G2-07 · F-20 + A-27 (phone) + A-28 · fingers on Approve all, moving lines and the note's Undo**
- Size: P for (a)–(g); B for A-28 · Who: S.
- Steps:
  - (a) Double-tap Approve all. (b) Tap, then tap again ~700 ms later at the same spot. (c) Tap, wait 1.5 s, tap. (d) A hold begun inside 600 ms and lifted after.
  - (e) On a line, press Approve, then at once press the line that slid up under the finger.
  - (f) Double-tap the note's Undo. (g) After Approve all succeeds, tap the note's Undo once.
  - A-28: make R's next-door AM and PM requests plus another person's. Decide AM, then at once press the moving PM line, its dates and its paperclip. Try the note's Undo at once and after 600 ms. Repeat with Enter, a held Enter, a mouse press followed by Enter, and reduced motion.
- EXPECTED:
  - (a), (d): nothing approved (D4062). (c): approved.
  - (b): RECORD (F) what the phone's browser calls it and what happens (question 7).
  - (e) and A-28: the moving line ignores the press for a split second (D4036).
  - (f): one step undone only.
  - (g): both bids return to pending, the first outlined and in view. The month's dimmed chip is live again (D4091).
  - A-28:
    - The note reads "Approved Ranger's LL (AM) · Tue 10 Feb".
    - The note's Undo, guarded at first, does nothing; a fresh Undo restores only AM, outlined and in view (D4013).
    - A held key takes no further decisions.
    - Reduced motion drops the slide and keeps the guard.
- Proves it wrong:
  - (F) (a) approving; (g) returning only one bid; a second line decided by (e).
  - (A) PM also approved; its file opening by accident; focus jumping; Undo reversing a different request.
- Lessons: 2, 5, 9, 15, 20, 21, 30, 34, 35, 36, 41, 45, 49, 51, 54, 62.

**G2-08 · F-24 + A-30 (steps 1–3) · Approvals' blocked line, reached with a Delete posting (first walk's G2-07)**
- Size: B · Who: S.
- Set-up: Piston's two pending LL bids on Tue 10 and Thu 12 Feb, R's on Wed 11 Feb (placed with Auto-approve OFF), and Blade's request below. Then post Piston out with the Delete outcome, PO from Mon 9 Feb: ⋯ → Post out → Delete → Post out → the card's Delete, kept in the future.
- Steps:
  1. On Approvals, press Approve on Piston's Tue line.
  2. Double-tap it.
  3. At once press the line pushed down by the new reason.
  4. Approve R's line.
  5. Read Piston's lines.
- EXPECTED:
  - Piston's line stays, with its red reason "He posts out on 9 Feb: refuse or delete it" (as built). No note and no slide (D1541, D1545, D4036; plan §7).
  - A line pushed down by the taller line is guarded for a split second.
  - R's approval leaves the red reason standing.
  - The man's line reads "posting out 9 Feb · …" as built (D1446).
- Proves it wrong: Piston's leave approved; the reason gone after an unrelated success; a note saying "Approved"; the reason invisible; the next person decided by accident.
- Lessons: 1, 3, 5, 9, 10, 16, 17, 20, 27, 42, 48, 49, 51.

**G2-09 · F-25 + A-30 (steps 4–5) + A-31 · the blocked line's later life, and Approve all with some, none or all possible**
- Size: B · Who: S · Set-up: after G2-08.
- Steps:
  - (a) Approve all over the lines shown (F: Piston's two plus R's). A-31: the blocked Piston LL, R's valid half day and Blade's valid range. Arm, try a quick second press, then confirm on purpose. Use the note's Undo. Repeat with only blocked requests, only one valid request, and all valid after the posting is removed.
  - (b) Refuse Piston's Tue line; Undo by the note.
  - (c) Open Piston's Thu dates, move the bid to Fri (and, A, before the posting date; in another copy change its kind), then Back.
  - (d) On the posting sheet, "Undo post out", Back, then Approve.
  - (e) Reload while a red reason stands.
- EXPECTED:
  - (a) The note reads "Approved 1 of 3 bids" (F) or "Approved 2 of 3 bids" (A) — the built words "Approved n of m bids". Blocked lines stay with their reasons.
    - The note's Undo returns only the approved ones, together (A expected; F RECORD).
    - With none possible: no note and no empty Undo step.
    - All valid: "Approved 3 bids".
    - READING (A): RECORD the words for one valid request approved through Approve all.
  - (b) Refuse works, and the note's Undo returns the line pending (D1541).
  - (c) Back shows "All" with the moved bid outlined (D4062). The red reason does not follow the changed request (plan §7; READING, A, for its exact lifetime).
  - (d) With the posting gone, Approve succeeds and the line leaves.
  - (e) After reload the list is fresh, with no stale reason (D4013).
- Proves it wrong:
  - (F) Piston's approved by Approve all; a red reason on a request it was not raised for.
  - (A) The note counting failed requests; Undo touching the blocked man; hidden requests approved; an approval now lawful still blocked.
- Lessons: 1, 5, 9, 10, 17, 27, 32, 39, 42, 46, 48, 51, 61, 62.

**G2-10 · F-30 + A-35 · Move from Approvals (first walk's G2-19), including across the year**
- Size: D first, then P · Who: S · Set-up: "Feb" picked; R's pending LL Tue 10 Feb; Piston's pending bid.
- Steps:
  - (a) Tap R's dates, press Move in his window, land on Tue 10 Mar, then Back ▴.
  - (b) Rebuild. Move it into the other period, then Back (F). A's way across: an approved entry on 9 Feb and a pending one on 10 Feb for the same man. Enter through the pending request's dates, select both days, choose Move and land the first on 31 Dec, so the second lands on 1 Jan 27 without changing the year chosen. Follow the link.
  - (c) On P, press Move with the slim bar up and try the Move bar. Picture the real Move and Back bars before trying Confirm.
  - (d) After (a), press Approve all once.
- EXPECTED:
  - (a) Back shows "All" with the moved bid outlined and in view (D4062).
  - (b) "Feb" is kept and the bid leaves the list. A link to the other period: "+1 in JAN – DEC 27 ›" on P, with "pending" on D (D4062, D1430, D4092). Following it shows the request.
  - Where a period empties: "Nothing pending in JAN – DEC 26." (D4096; built words).
  - (c) The slim bar over the Move bar is the known open fault [LW-SLIMBAR-HIDES-MOVE]. RECORD with a real tap; never press through it.
  - (d) One press only arms (D4062).
- Proves it wrong: (a) keeping "Feb" with the bid out of sight; (b) no link or a wrong count; the moved request not found; the phone unable to reach Confirm.
- Lessons: 1, 5, 10, 11, 15, 17, 23, 27, 28, 39, 46, 60.

**G2-11 · F-31 + A-36 (steps 1–2) · a decision on one day of a run (first walk's G2-16)**
- Size: B · Who: S · Set-up: R's pending Mon–Wed LL (one entry), plus an unrelated request of Piston (F) or Blade (A).
- Steps:
  1. Enter the grid through the other man's dates.
  2. Open R's Tue, pick "Tue 10" (not "All 3 days") and Approve.
  3. Back.
  4. Refuse the Wed line on Approvals.
  5. The note's Undo. Then Redo from the top bar (A).
  6. The top-bar Undo twice; reload.
- EXPECTED:
  - After Back, Tue is not listed. Mon and Wed are two lines, each with today's Days, LVE Bal and Lowest Avail (D4062, D1461, D1466; plan §7).
  - After step 4 only Mon is listed. The note's Undo returns Wed only, waiting and outlined.
  - The columns stay lined up on both kinds of line (D1437).
  - After the Undos the run is one pending entry again, one line Mon–Wed.
- Proves it wrong: Tue listed; one line "Mon–Wed" while Tue is approved; figures from before the decision; Undo restoring the wrong day.
- Lessons: 1, 5, 9, 10, 12, 17, 23, 25, 32, 42, 43, 46, 60.

**G2-12 · F-32 + A-36 (steps 3–4) · the older journeys (first walk's G2-24)**
- Size: B · Who: S.
- Steps:
  - (a) Approve a pending Mon–Wed run on Approvals. Through another request open the grid, Delete Tue only, Back, reopen Approvals.
  - (b) The same, refusing Tue instead (the lit Refuse in its window).
  - (c) Approve a request, delete it on the grid, Back.
  - (d) Refuse a request, move the refused bid on the grid, Back, enter the grid again, top-bar Undo, Back.
- EXPECTED:
  - (a), (b): Mon and Wed stay approved; Tue is gone or refused. Nothing decided comes back to Approvals (D4036, D4062).
  - (c): not listed.
  - (d): the Undo puts the right refusal back on its old day. Nothing is listed unless it now waits (D4013).
  - RECORD (F) the moved refusal's look. READING (A): RECORD its return and exactly which line is outlined on the repeated trips.
  - With fix 1 in mind: after (a), Mon and Wed are two leaves, each keeping the run's remark and file (READING, D1346).
- Proves it wrong: a decided request back on the list; the Tue delete taking Mon or Wed; a middle-day action changing the whole run.
- Lessons: 1, 5, 9, 10, 12, 17, 23, 32, 42, 43, 46, 60.

**G2-13 · F-33 · plain-user round (§7.0a): an admin's ordinary morning on Approvals**
- Size: B · Who: S.
- Steps:
  1. Open Approvals and use New, All, a month chip and Pick dates….
  2. Approve one, refuse one, use the note's Undo.
  3. Approve all (two presses).
  4. Open a paperclip.
  5. Tap a request's dates → the grid → Back.
  6. Switch period by the link.
  7. Top-bar Undo and Redo.
- EXPECTED:
  - Every control that opens also closes. The tab's count follows each step.
  - The empty card says none wait here and links to the other period (D4096).
  - Other places agree: the grid's fills, R's bell (one line per decision, D1142), My leave, the person window and Inputs (approved leave arrives clean or with its own file only).
- Proves it wrong: any count, fill or bell line disagreeing with the list.
- Lessons: 3, 10, 12, 19, 23b.

---

## G3 — Undo / Redo, postings, New Year, Changes and the bell (Sonnet walker 3; own port and world) — 15

**G3-01 · A-8 (Astra only) · whole leave, Pick a range, Move, Inputs and put-back beside the paper**
- Size: B · Who: S · Set-up: Mon 9 Feb approved with a PDF. Use fresh copies.
- Steps:
  1. Approve a whole clean Tue–Wed LL.
  2. From Tue, Pick a range through Wed and place approved LL.
  3. Move a clean approved LL from Fri to Tue.
  4. File Tue's clean LL on Inputs, for R alone, then for R and Piston together.
  5. Send Tue's war-approved leave back to waiting, then approve it again.
- EXPECTED:
  - Tue never takes Mon's file.
  - The whole leave acts on both its dates. A Move keeps the moved leave's own details. Inputs keeps its own filing and people (D1346, D1461, D1330, D4097).
  - None of these silently joins the entries (READING).
- Proves it wrong: Tue picking up the file by any route; the group gaining a file from R's neighbour; put-back losing the entry's own files.
- Lessons: 1, 12, 23, 42, 43, 61.

**G3-02 · F-6 + A-9 · Redo of a lawful gapped Move after a Delete posting (fix 2's own case)**
- Size: D (P for the Redo and the landing's Confirm) · Who: S, on R.
- Set-up (Astra's construction): approve R's LL for Mon 20 – Thu 23 Jul in one approval, with "Course break" and a PDF. Delete Wed 22 alone, so the approved days are 20, 21 and 23. Make a separate refused OL on Fri 24 Jul with "Wedding" and another PDF. Fable's fallback: a drag-window Approve over 20–23 with 22 empty.
- Steps:
  1. Drag 20–23, press Move and land one day later (21, 22, 24). On P, look at the proposed landing and press Confirm.
  2. Top-bar Undo.
  3. Post R out with the Delete outcome (⋯ → Post out). Do it twice in separate worlds: (a) PO from Wed 22 Jul (F: days before and after); (b) PO from 18 Jul (A).
  4. Top-bar Redo.
  5. Reload, open 24 Jul, Undo once more.
- EXPECTED:
  - Step 1: the leave stands on 21, 22 and 24, with the gap on 23. The refused bid on 24 is gone, with no note (D4097; no note on a Move, D4069's row).
  - Step 4: Redo goes through, with no "Blocked" or refusal toast. The same leave stands on 21, 22 and 24, keeping its approval, remark and PDF. The refusal is replaced again. Rulings: F cites D1545; A cites D1555, READING for Redo.
  - Step 5: Undo brings the leave back to 20, 21 and 23, and the refused bid back on 24 with its remark and file.
- Proves it wrong:
  - (F) A refusal toast on Redo; Redo greyed; the leave left on 20, 21 and 23 with Redo spent.
  - (A) The gap filled; the approval changing hands; the refusal's file travelling with the moved leave.
- Lessons: 1, 3, 23, 32, 42, 43, 48, 58, 61.

**G3-03 · F-7 (a, c) + A-10 · a plain shifted run, backwards, and a Move with no shared day**
- Size: D (A: B) · Who: S, on Blade.
- Steps:
  - (a) Blade's approved LL 20–21 Jul (one filing) and a refused LL on 22. Move it one day (to 21–22), Undo, post Blade out with Delete from 21 Jul (F; repeat from 18 Jul, A), then Redo.
  - (a') Approved 21–22 moved backwards over a refusal on 20 (A).
  - (a'') An ordinary one-day Move that shares no day with where it was (A).
  - (c) (a) again with the posting made first, then the live Move itself, with no Undo or Redo (F).
- EXPECTED:
  - Every lawful Move goes through again on Redo (F: D1545; A: D1555, READING).
  - The number of approved days stays the same. The refusal goes only where the moved leave lands.
  - (c) The live Move goes through.
- Proves it wrong: (a) or (c) refused; keeping one original day making Redo fail; backwards behaving differently; a Move with no shared day stopping working.
- Lessons: 1, 42, 43, 48, 50, 61; anti-pattern 2.

**G3-04 · F-7 (b) + A-12 · a real approval must still be refused — DISAGREE on the words**
- Size: B · Who: S · Set-up: Cinch's pending LL on Fri 24 Jul.
- Steps:
  - Approve it, Undo, post Cinch out with Delete from Wed 22 Jul, then press Redo.
  - Also try Approve on Approvals, and Auto-approve in the window (F).
  - Repeats (A): a direct approval of a refused bid; an approval wholly before the posting (pending Mon 20 Jul); a posting to Overseas Sqn instead of Delete.
- EXPECTED:
  - Redo is refused and the bid stays pending (or refused). Approve and Auto-approve are refused the same way (D1541, D1545, D1555).
  - The approval before the posting date goes through. The Overseas Sqn case goes through.
  - **DISAGREE: the words of the Redo refusal.**
    - Fable: "the reason names the posting", in the words Approvals shows: "He posts out on 22 Jul: refuse or delete it".
    - Astra: "Can't redo that — Cinch posts out on 22 Jul, so leave from that day can't be approved."
    - Both name who, the posting and the day.
- Proves it wrong:
  - (F) Ending with approved leave on a Delete-posting day.
  - (A) A real approval getting past the posting; a blocked approval removing the refusal; an Overseas Sqn posting blocking approval.
- One case is carried by tests only (A): approving a refused AM while sending an approved PM back in the same step. See TC-4. Do not make it up if no press offers it.
- Lessons: 1, 16, 32, 42, 43, 48, 50, 61; anti-pattern 2.

**G3-05 · A-11 (Astra only) · Move part of a leave and leave the rest behind**
- Size: B · Who: S.
- Steps: approve 20–23 Jul together. Move only 22–23 to 25–26, over a refused 26 Jul. Undo, book the Delete posting (from 18 Jul), Redo. Repeat with an OIL award on one of the chosen days.
- EXPECTED:
  - 20–21 stay where they are. The moved part keeps its original approval (READING for Redo).
  - The award stays on its own day. The refused 26 Jul is replaced (D1555, D1461, D260, D4097).
- Proves it wrong: the part left behind moves; the award moves with the leave; the leave gains a day; the partial Move treated as a new approval.
- Lessons: 1, 23, 42, 43, 48, 61.

**G3-06 · F-26 (Fable only) · the posting's refusal at the grid's doors, and what stays allowed**
- Size: B · Who: S.
- Set-up: Piston posted out with Delete as in G2-08 (from Mon 9 Feb), plus an approved LL of his on Wed 4 Feb, before the posting.
- Steps:
  - (a) In the Tue bid window, Approve his pending bid.
  - (b) Auto-approve ON, tap LL on an empty Fri.
  - (c) Drag Tue–Thu, Approve.
  - (d) Move the approved 4 Feb leave onto Wed 11 Feb. (e) Delete it there.
  - (f) Make a refused bid on a posting day, then place a new bid over it with Auto-approve ON.
- EXPECTED:
  - (a)–(c) are refused with the reason naming the posting, and nothing is approved (D1541).
  - (d) The Move goes through, and (e) the Delete too (D1545).
  - (f) The refused bid is cleared even though the new leave stays pending (the Leave War page, D4090, D4097). One Undo restores it.
- Proves it wrong: approved leave made on a posting day by (a)–(c) or (f); (d) refused.
- Lessons: 25, 48, 59.

**G3-07 · F-21 + F-22 (b) + A-33 · Undo on Approvals across New Year, by Inputs, one man and a group (fix 7's own case)**
- Size: B · Who: S · Set-up: the New Year world.
- Steps:
  1. On Inputs, file one leave for R, 31 Dec 26 – 1 Jan 27, and Save. Answer any ordinary document question. Confirm that the refusal and the pending bid are both replaced.
  2. Open the Leave War with JAN – DEC 26 chosen, then Approvals.
  3. Top-bar Undo.
  4. Read the period, the list and the outline. Redo, Undo again, reload.
  5. Repeat with one group Save for R and Piston, where only R holds the refused and pending bids and Piston has a different entry to protect (F-22b, A). Repeat by stretching an existing Inputs leave across the boundary (A).
- EXPECTED:
  - Step 1 replaces both (D4097; D2957 for the pending one).
  - Step 3: Approvals stays in front and switches to JAN – DEC 27. The 1 Jan line is outlined in blue and brought into view with today's figures. The refused 31 Dec bid comes back whole in 2026 but is not listed (D4006, D4013, D4036, D3044).
  - Redo takes the line off again and puts back the saved leave (READING, A, for Redo's period choice).
  - In the group, Piston has no line and every person comes out right.
- Proves it wrong:
  - (F) Approvals left on 2026 with nothing outlined; no line outlined; the refusal listed.
  - (A) An unrelated request lit; the wrong group members restored.
- Lessons: 1, 3, 5, 9, 10, 11, 12, 23, 25, 42, 43, 46, 59, 61.

**G3-08 · F-22 (a) + A-34 (across the year) · New Year by Move**
- Size: D (A: B) · Who: S.
- Steps:
  - (F) R's approved LL on Tue 29 – Wed 30 Dec, moved two days onto 31 Dec (refused) and 1 Jan (pending). Go to Approvals on 2026 and Undo.
  - (A) From the New Year world, move the pending 1 Jan OL onto the refused 31 Dec with the ordinary Move controls.
  - If the period boundary stops the target being picked, **do not force it** (A). RECORD it, and the case is carried by TC-5.
- EXPECTED:
  - As G3-07: the 2027 period opens and the 1 Jan line is outlined (D4006, D4013). The restored waiting request decides the year and the outline (A).
  - Redo of a Move that leaves a waiting request shows where it now is (READING, A).
- Proves it wrong: as G3-07; also the leave left on both the old and new days after Undo (F); a refusal winning over a restored pending bid (A).
- Lessons: 1, 5, 10, 11, 23, 25, 32, 42, 46, 59, 61.

**G3-09 · F-23 + A-34 (the checks) · only a refusal back; both days in the period shown; the phone's chips**
- Size: B · Who: S.
- Steps:
  - (a) Only a refused bid (31 Dec) replaced by a filing; Approvals on 2027; Undo (F). A refused LL deleted; Approvals; Undo, with an unrelated pending request in view, then without one (A).
  - (b) A refused Tue 10 Feb and a pending Wed 11 Feb, both replaced by one filing (F), or the pending Wed OL moved onto the refused Tue LL (A). Approvals on that period, with "Feb" picked on P; Undo.
  - (c) As (b), but with "Mar" picked.
- EXPECTED:
  - (a) Approvals stays in front and nothing is outlined (plan §5; D4013). RECORD (F) which period shows; question 8.
  - (b) No period switch. The 11 Feb line is outlined and in view.
  - (c) The line is outlined and in view and the month chip is right (D4013 "as on opening Approvals"). RECORD which chip is lit.
- Proves it wrong: (b) switching period; (a) outlining something; the page leaving Approvals.
- Lessons: 1, 5, 9, 10, 11, 23, 32, 42, 46, 61.

**G3-10 · A-37 (Astra only) · the year chosen before asking about typed work**
- Size: B · Who: S · Set-up: the G3-07 filing made, JAN – DEC 26 chosen.
- Steps: open Required and change two figures. Open Approvals with the panel still holding them. Press the top-bar Undo.
  1. Choose Keep editing.
  2. Press Undo again, then Discard.
  3. Set up a Redo across periods and repeat.
  4. Repeat with no typed work, with one changed box, and with the restored waiting request in the current period.
- EXPECTED:
  - The Undo across the year first asks "Discard what you typed?".
  - Keep editing keeps both figures, the period and the Undo still available.
  - Discard closes the typed work, opens 2027 and outlines the right pending request. Redo is protected the same way.
  - One changed box follows the ordinary one-box rule. Nothing asks for typed work to be given up where nothing would be lost (D4005, D4006, D4013, D3349, D3613).
- Proves it wrong: the question skipped because the refusal is in 2026; the wrong year after Discard; the step running twice; a key changing the figures behind the question.
- Lessons: 4, 5, 10, 12, 14, 16, 19, 42, 43, 55, 56, 57, 59, 60, 61, 62.

**G3-11 · F-27 + A-38b · the bell's "LL refused" line takes the grid to the day (first walk's G1 F3)**
- Size: B · Who: S refuses R's LL on Tue 10 Feb; a second refusal on another day makes a wrong landing easy to spot (A). Then sign in as R.
- Steps:
  1. From Inputs, open the bell and tap the "LL refused" line.
  2. The same from the Leave War's Balances tab, and from the view-only schedule (A).
  3. With JAN – DEC 26 shown and the grid scrolled to another month (and, A, another period), the same.
  4. Tap the line a second time.
  5. As R, replace the refused bid with a new bid, then tap the old line again.
- EXPECTED:
  - The line names the leave, the day and who decided it.
  - Each tap brings the Leave War's grid forward on that day, the period switching to the day's own. R's cell is ringed in the war's cyan for about six seconds (F: D1142, D1449; A marks the ring READING).
  - No window opens (F; Astra: "a window opening is not required" — Fable's stricter line is kept).
  - On P the day stands in view, clear of the top, the pinned dates and the bottom bars.
  - Step 5: the line stays and opens the day now showing the new leave. The old refusal does not come back to the grid (D4098).
- Proves it wrong: no ring; the ring on a neighbour; the wrong person, day or period; a window opening; the second tap landing elsewhere; the old refusal back on the grid.
- Lessons: 3, 5, 10, 11, 12, 15, 22, 23, 24, 46, 60, 61, 62.

**G3-12 · F-29 (a–e) + A-38c · the Changes window's Leave War lines (first walk's G3-01, G3-02, G3-12, G3-17)**
- Size: D (P: opens and reads only) · Who: S.
- How to reach it: in Edit Schedule, choose the week holding the day (the week of Mon 9 Feb 2026, not the current week). Open the changes clock in the top bar: "Changes" → All changes → Week, and Tue alone ("Changes · Tue 10 Feb"). Try both Item and Who. Check the existing refusal's entry first (A). Return to that week after every change.
- Set-up, made in separate copies on R's row in that week:
  - (a) a one-day replacement by a new bid;
  - (b) a 3-day picked range over three refused days;
  - (c) a Move onto a refused day: a pending Move, an approved Move, and a refused bid moved onto another refusal (A), by Move and by dragging directly on D (A);
  - (d) Inputs filings: one person and a group (A); a whole day; 10:00–14:00 over separate refused AM and PM; 13:00–15:00 beside a refused AM; a filing ending 12:00 beside a refused PM (A); an Inputs filing over a refused half (F);
  - (e) Auto-approve over a refused day;
  - a direct approval of the refusal, for comparison (A).
  - Then, in a separate copy, rename the person who acted (S) on Admin → Users.
- EXPECTED:
  - Exactly **one** line per replaced day. Built form: "Leave War · Ranger · LL <day>: refused bid replaced by new leave" (D4098). Fable quotes the day with its weekday; Astra's example has none. RECORD the date form.
  - Three lines for (b).
  - Two refused halves replaced together give one line: "refused bids replaced by new leave" (A).
  - Hours that do not overlap give no replacement line. A direct approval has its approval line and no replacement line (A).
  - Never "deleted", "kind changed" or "bid taken away", and never struck.
  - The actor's name is as it was at the time (D1589).
  - RECORD the door's own line beside each (plan §6 item 4). RECORD how a half day is written against D1525 ("LL (AM)").
  - If no Leave War line shows: first picture the week chosen and a known change in that same week, to prove the window can show it (A). If it still shows none, **FAIL** against D4098 (F).
- Proves it wrong: no line; two lines for one day; a "deleted" or struck line for a replaced refusal; a day missing; the untouched half reported as replaced.
- Lessons: 1, 4, 9, 10, 12, 16, 23, 25, 32, 33, 42, 43, 61.

**G3-13 · A-38d + F-29 (f) · after bidding closes: an Inputs filing over the refusal, then deleted (first walk's G3-12)**
- Size: B · Who: R and S.
- Steps: make F. S closes bidding. R files LL on Inputs on that closed date, then deletes it. After each action, look at My leave, the grid, the bell and Changes.
- EXPECTED:
  - The Inputs filing lands approved and replaces the refusal. Deleting it leaves the grid empty (D1166, D1177, D4097).
  - The old "LL refused" bell line stays.
  - Changes keeps the refusal and its replacement (D4098). The later deletion has its own line (READING, A).
- Proves it wrong: the refusal coming back because the new leave was deleted; the old refusal vanishing from history; the replacement recorded as a deletion.
- Lessons: 1, 10, 12, 23, 25, 32, 33, 42, 43, 60, 61.

**G3-14 · F-35 (Fable only) · Undo / Redo across the fixes in one chain, then reload**
- Size: D · Who: S.
- Steps:
  1. In one session, do G1-01's approval beside, G1-06's mixed drag and G3-07's filing.
  2. Undo back through all of them, then Redo forward through all, on the grid.
  3. The same chain with Approvals up.
  4. Reload and compare with the earlier pictures.
- EXPECTED:
  - Each step back and forward lands exactly the earlier pictures: files, remarks, states and joins.
  - Approvals outlines only what now waits (D4013). Reload changes nothing.
- Proves it wrong: a file or remark on the wrong entry after a round trip; a leave joined after Redo that was two before.
- Lessons: 42, 62; anti-pattern 5.

**G3-15 · plain-user round (§7.0a), added by the combiner · an admin's ordinary day on the other screens**
- Size: B · Who: S, then R.
- Steps:
  - S posts a man out from the war's ⋯ → Post out, opens the posting sheet again, and reverses it by "Undo post out". Closes each sheet by ✕, Escape and a tap outside.
  - Opens the bell, "Changes" (week and day), Balances, the person window and the schedule's Unavailable for that week.
  - Uses the top-bar Undo and Redo on each page, and switches period through View.
  - R signs in and reads his bell and My leave.
- EXPECTED:
  - Each control opens and closes only its own layer.
  - Every surface tells the same story (the bell, Changes, the grid, My leave and the person window agree).
  - A posting's reversal stays in its own control (D350).
- Lessons: 3, 10, 12, 19, 25.

---

## G4 — Astra walker, its own brief and world (files on joined leaves, Redo after a posting, Undo across New Year, reload) — 12

Astra walks these beside Sonnet's walk; Sonnet's walk signs off (D4001).
- **Files on joined leaves:** G1-01, G1-04, G2-02, G3-01.
- **Redo after a posting:** G3-02, G3-04, G3-05.
- **Undo across New Year:** G3-07, G3-09, G3-10.
- **Reload across the chain:** G3-14.
- Plus **G4-01 · added by the combiner · plain-user round with the saved record read:**
  - Size: B · Who: R then S.
  - Steps:
    - R bids LL with a remark and a file on the day beside an approved leave that carries another file.
    - S approves it on Approvals.
    - Reload, Undo, Redo.
    - At each stage read the saved record once under the app's own keys (walk-scripts §4). Follow it to Inputs, My leave, the person window and the bell.
  - EXPECTED:
    - The two leaves stay two, each with its own file only (D1346 READING, D4097).
    - The saved record matches what every screen shows at each stage. Undo and Redo land the same records exactly.
  - Lessons: 3, 12, 25, 42, 43, 53, 61.

---

## Carried by tests only (two live tabs or a second admin at once; none walked)

The test titles below were found in the working copy, which is uncommitted, and have not been run. The host confirms that each exists and is green.

- **TC-1 · A2-3, another admin changes a covered request** (F-17, A's table). In `m4list.test.tsx`: "D1420 D4062: after %s, Approve all asks for both presses again". Its cases cover a remark, a file, both, the till, and a remark changed and put back. Astra adds: keep the checks for a move, dates, kind, half, another person, and a request outside the filter. READING (A): a change wholly outside the selection shown should not cancel it. Lessons 42, 43, 51, 62.
- **TC-2 · A2-4, precisely timed clicks** (A's table; G2-06's fallback). In `m4list.test.tsx`:
  - "D4062: a click the browser counts as a double never confirms Approve all"
  - "D4062: four clicks 450 ms apart only arm Approve all"
  - "D4062: a fresh click at 650 ms confirms Approve all"
  - "D4062: a second click 33 px away after the guard confirms Approve all"
  - "20 a double tap and a hold begun inside 600 ms only arm Approve all"
  - Lessons 20, 49, 54.
- **TC-3 · A2-6, every way of writing the change** (A's table). In `m4list.test.tsx`: "D4006 D4013 D4036: Undo across New Year opens the period of the request that now waits, outlined (%s)", for one Save, group Save, Move and the Inputs writer. Keep the refusal-only and same-period checks. Lessons 1, 42, 46, 61.
- **TC-4 · A2-5, an approval dressed as an exchange** (A's table; G3-04's test-only case). In `deleteposting-restore.test.ts`: "D4069 — a refused AM really approved in exchange for a PM is no Move". Astra also requires the planned gapped Move, the overlapping two-day Move, different shifts, unequal day counts and a man already deleted. Those are named as requirements, not found as titles. Lessons 43, 48, 61.
- **TC-5 · the exact Move 1 Jan → 31 Dec** (A-34), if the grid cannot pick across the period. Astra names no test. **GAP** unless TC-3's "Move" case covers it.
- **TC-6 · A2-1, the old expectations replaced** (A's table, lesson 44; G1-04's file-order fallback). In `reqwords.test.ts`:
  - "D4097 D1346: a leave approved next to one with other papers stays its own leave, each keeping its paper"
  - "D4097: a clean middle day joins neither neighbour carrying the file"
  - "D1346: matching papers in either order still bridge both neighbours"
  - "D1346: three days without papers approved one by one stay one leave"
  - The host checks that the older tests expecting unlike files to join have truly been replaced.
- **TC-7 · the right taken away while a question waits** (A's table, lesson 58). Astra: keep the existing protection. The exact New Year Undo with the right withdrawn needs its own named proof if the host claims that case. No title named — **GAP**.
- **TC-8 · fix 5 by two devices.** Fable's F-17 note: the "another admin" case is not walkable in one browser. It is carried by TC-1.

---

## (a) Questions for him (merged; one line each, with both designers' ids)

1. Two approved leaves next door now stay two when their files differ, including one with a file and one without (the fix plan, resting on D1346). Fable asks him to confirm. Astra would show him the consequence and not reopen it. — F-q1 (F-1, F-4c) / Astra's note (A-3, A-4) (G1-01, G1-02, G1-04, G2-02).
2. Should the drag window show a refused bid's remark and paperclip? Astra recommends yes, read only, with its dates. — F-q2 (F-8) / A-q1 (A-13, A-15) (G1-06, G1-08).
3. A refused "Trip" beside a pending "Trip": the box shows "Trip", yet the refused day's new bid is saved with no remark. Empty box, or save the word? — F-q3 (F-10b) / A-15 READING (G1-08).
4. A refused bid with no remark beside a pending "Trip": the box opens empty with "Trip" as a grey line, where D1362 puts "Trip" in the box. Which? — F-q4 (F-10c) / A-15 (G1-08).
5. A result line above the leave buttons ("2 written. 1 skipped…") now goes on a Duration press. Acceptable? — F-q5 (F-15) / A-24 READING (G1-16).
6. Words or a file typed beside a refused bid, then ✕ / Approve / Move: is the refused bid editable anywhere? Astra recommends keeping its words and files unless he edits that entry on purpose. — F-q6 (F-11d) / A-q2 (A-17) (G1-10).
7. Does the Inputs leave window show the replacement note? — F-q6 (F-28d) / A-38a READING (G1-18).
8. On a phone, is a deliberate second tap about 0.7 s after the first on Approve all a "double tap" that approves nothing, or the confirming tap? — F-q7 (F-20b) (G2-07).
9. When an Undo on Approvals restores only a refusal that lies in another period, should Approvals stay where it is (as built) or switch? — F-q8 (F-23a) / A-34 (G3-09).
10. How should Changes name two refused halves replaced together? Astra recommends "LL (AM) / OL (PM)" plus the replacement words, after D1525. Fable records the half-day spelling. — A-q3 (A-38c) / F-29 RECORD (G3-12). This is close to the first walk's question 12.

## (b) Questions for the host

- **DISAGREE 1, G3-04, the words of the Redo refusal after a Delete posting.**
  - Fable expects Approvals' reason: "He posts out on 22 Jul: refuse or delete it".
  - Astra expects "Can't redo that — Cinch posts out on 22 Jul, so leave from that day can't be approved."
  - The working copy holds both: Astra's form is the Undo/Redo restore's refusal; Fable's is the live doors' and Approvals' reason.
  - I picked neither.
- **Marks that differ but are not DISAGREEs (both kept):**
  - G1-08 (c): Fable RECORDs it as a question; Astra expects the empty box outright.
  - G1-14: Astra expects no space left when the line goes; Fable RECORDs how far the buttons move.
  - G1-17 (b): Fable's stricter "the Delete confirm stays armed" is kept over Astra's "never wiped while left armed".
  - G1-17 (c): Fable RECORD against Astra READING that the posting reason stays.
  - G3-11: Fable's stricter "no window opens" is kept. Astra marks the ring READING where Fable cites D1142 and D1449.
- **Set-ups I chose:**
  - One date set per group: Feb 2026 as in the first walk's legend, July 2026 for postings, 31 Dec 26 / 1 Jan 27 for New Year.
  - Fable's 2027 February dates are restated as 2026 with the same weekdays.
  - G3-02 uses Astra's gap construction (approve 20–23, delete 22), with Fable's as the fallback.
  - The blocked line uses Fable's man (Piston), so Astra's "blocked Ranger" in A-30 and A-31 becomes Piston, and R's line is the valid one.
  - Fable's "Cutter" is now Cinch.
- **G4 shared, not exclusive** (the first walk's precedent, D4001). Say if it should be exclusive.
- **TC-5 and TC-7 are GAPs.** No test was named or found.
- **Group sizes:** 19, 13 and 15 merged rows, below the 20–25 aim. G2's rows carry the heaviest timing work.

## (c) Lessons table (§7.11, lessons 1–62 and 23b; the legend's lessons apply on every row as well)

| Lesson | Rows, or why it cannot apply |
|---|---|
| 1 states × readings | nearly every row; the state tables G1-08, G1-09, G1-15, G2-11 |
| 2 ordinary-speed gestures | G1-12, G2-07, every drag |
| 3 what tells him | G1-01, G1-06, G1-07, G1-13, G1-19, G2-08, G2-13, G3-02, G3-07, G3-11, G3-15, every press |
| 4 the page behind a window | G1-06, G1-10, G1-12, G3-10, G3-12 |
| 5 moved into sight against what covers it | G1-12, G1-15, G1-16, G2-01, G2-05, G2-07–G2-12, G3-07–G3-11 |
| 6 handed to the phone | G1-15, G2-05 (Astra). Fable judged it cannot apply; both say only his iPhone shows the real phone (look card) |
| 7 steering against the phone's motion | **Both: cannot apply.** No fix hands scrolling to the phone or controls its motion |
| 8 approved drawing | G1-01, G1-04, G1-06, G1-08, G1-09, G1-13, G1-15, G1-16, G1-18, G1-19 (the drawing check re-run after fix 4) |
| 9 lists measured | G1-02, G1-03, G1-09, G1-15, G2-01, G2-02, G2-05, G2-07–G2-09, G2-11, G2-12, G3-07, G3-09, G3-12 |
| 10 hidden and shown | G2-04, G2-08–G2-13, G3-07–G3-13, G3-15 |
| 11 how much fits (the year's ends) | G2-10, G3-07–G3-09, G3-11 |
| 12 every page a window opens from | G1-01, G1-03, G1-07, G1-10, G1-11, G1-15, G1-17–G1-19, G2-01, G2-04, G2-11–G2-13, G3-01, G3-07, G3-10–G3-13, G3-15 |
| 13 a pinch part-way | G2-05 (Astra). Fable: cannot apply, no pinch touched |
| 14 typing boxes | G1-07, G3-10. Both: only partly, as there is no new box and no full keyboard inventory |
| 15 bars over scrolling areas | G2-05, G2-07, G2-10, G3-11 |
| 16 after a refusal, tap away and afresh | G1-13–G1-18, G2-08, G3-04, G3-10, G3-12 |
| 17 show, hide, resize | G1-13–G1-16, G2-02, G2-04, G2-05, G2-08–G2-12 |
| 18 print or download | **Both: cannot apply.** Nothing prints or downloads; the PDFs are opened and read instead |
| 19 windows closed each way | G1-01, G1-04, G1-06, G1-07, G1-10, G1-11, G1-17–G1-19, G2-01, G2-04, G2-13, G3-10, G3-15 |
| 20 a gesture every way a hand makes it | G1-12, G2-06–G2-08, every drag |
| 21 test touch is not his phone | G2-06, G2-07, every drag. Both: only his iPhone shows real double-tap timing |
| 22 what is drawn | G3-11 (the ring), every picture |
| 23 what the ruling says a tap opens | G1-01–G1-05, G1-07, G1-11, G1-18, G2-10–G2-12, G3-01, G3-02, G3-05, G3-07–G3-09, G3-11–G3-13 |
| 23b side-by-side boxes | G1-14, G2-13, every picture |
| 24 the top bar, flicked to the foot | G2-05, G3-11 (Astra). Fable: cannot apply. Both: the real bounce is the iPhone's |
| 25 made in every place | G1-01–G1-04, G1-07, G1-15, G1-19, G2-01, G2-02, G2-11, G3-06–G3-08, G3-12, G3-13, G3-15, every row |
| 26 what was under the fingers stays | G1-13–G1-15, G2-06, every drag |
| 27 neighbours measured | G1-09, G1-13–G1-16, G2-02, G2-05, G2-06, G2-08–G2-10 |
| 28 proved on screen before pressing | G1-12, G2-10, every phone row |
| 29 midnight | **Both: cannot apply.** No fix reads "today"; New Year is about the records' dates. Posting dates are covered by 48 |
| 30 phone tap pictured within 100 ms | G2-07, every phone row |
| 31 a page scrolling inside itself at 125% | G2-05, G2-06 |
| 32 ruled words and open readings | G1-04–G1-11, G1-16–G1-18, G2-09, G2-11, G2-12, G3-02, G3-04, G3-08, G3-09, G3-12, G3-13 |
| 33 words read as their reader | G1-19, G3-12, G3-13, every picture |
| 34–36 pinned parts, focus, a pointer then a key | G2-05, G2-07 (Astra). Fable: cannot apply, no pinned or focus rule changed |
| 37 measures beside his exact words | G2-05, G2-06, every row |
| 38 boxes inside a pinned part | G2-05 (Astra); Fable: cannot apply |
| 39 scroll anchoring under a filter | G2-02, G2-04, G2-05, G2-09, G2-10 |
| 40 a width change with no press | G2-05 (Astra); Fable: cannot apply |
| 41 focus rings at the scroll edges | G2-05, G2-07 (Astra); Fable: cannot apply |
| 42 changed, then put back | G1-02, G1-07, G1-10, G1-14, G2-01, G2-03–G2-05, G2-08, G2-09, G2-11, G2-12, G3-01–G3-05, G3-07–G3-14 |
| 43 every stored part of a protected thing | most G1 rows, G2-02–G2-04, G2-11, G2-12, G3-01–G3-05, G3-07, G3-10, G3-12, G3-13, G4-01 |
| 44 old tests holding the old behaviour | G1-01, G1-02, G1-04, G2-02, G2-03; TC-6. Astra: the test half is the host's review |
| 45 a press that moves nothing | G2-05–G2-07 |
| 46 coming back inside an outline's life | G2-01, G2-04, G2-05, G2-09–G2-12, G3-07–G3-09, G3-11 |
| 47 visible against layout height | G1-13, G1-15, G2-05. Fable: cannot apply |
| 48 the day after each posting | G1-18, G2-08, G2-09, G3-02–G3-06 |
| 49 late starts and overlong timers | G2-05–G2-08 |
| 50 a world never saved | G3-03, G3-04 (Fable). Astra: cannot apply, since every fault needs new records made first |
| 51 separate messages, presses in a row | G1-13–G1-15, G1-17, G2-01, G2-02, G2-04–G2-09. Fable: cannot apply |
| 52 no movement possible, and the scrollbar | G2-05 (Astra); Fable: cannot apply |
| 53 the saved record read before and after | every saved change (legend), G4-01. Fable listed it as not applying |
| 54 a time-bounded look | G2-05–G2-07 |
| 55 double answers and the Undo keys on a question | G1-10, G1-11, G1-17, G3-10, every question box |
| 56 keys reaching a control behind a pop-up | G3-10 (Astra); Fable: cannot apply |
| 57 the same and another row with typed work | G1-03, G1-06, G1-07, G1-10, G1-17, G3-10 |
| 58 the right taken away while a press waits | G2-03, G3-02 (Fable). Astra: one browser cannot show it, so test evidence only — TC-7 (**GAP**) |
| 59 every route that risks a form | G1-01, G1-03, G1-10, G1-17, G2-01, G3-06–G3-08, G3-10 |
| 60 state left over after an unexpected exit | G1-10, G1-11, G1-17, G1-18, G2-10–G2-12, G3-10, G3-11, G3-13 |
| 61 the same protection at every door | most rows; notably G1-03, G2-01, G3-02–G3-05, G3-07, G3-12, G4-01 |
| 62 a waiting press still means its first subject | G1-13, G1-15, G1-17, G2-03–G2-05, G2-07, G2-09, G3-10, G3-11, G3-14 |
| anti-pattern 2 | G3-03, G3-04 |
| anti-pattern 5 (one order only) | G1-02, G3-14 |

**Both designers judged cannot apply: 7, 18 and 29**, with the reasons in the table.

Where they split:
- **Fable excluded but Astra placed:** 6, 13, 15, 24, 34–41, 47, 51, 52 and 56. 14 both called only partly applicable.
- **Astra excluded but Fable placed:** 50 and 58. Astra also gave 44's test half to the host.