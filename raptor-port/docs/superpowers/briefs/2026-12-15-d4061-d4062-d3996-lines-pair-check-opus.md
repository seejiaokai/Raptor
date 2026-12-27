Fresh read of commit 200684a76 (diffed against 9cf7f611b): the D4061/D4062 Leave War lines, the D1464/D1444/D1439 marks, and the D3996 line under D4037. I changed no file.

**What I read:**
- The diffs of the Leave War page and its full rows, and of the How we work page and its full rows. I used `git diff 9cf7f611b 200684a76`, including a word diff, because a plain `git show` of a merge only gives the combined view.
- The full rows of D4061, D4062, D1467, D1420, D1421, D1464, D1444, D1439, D4036, D3996, D4037, D4038, D3470, D3421 and D2393, plus D3473 in the archive, all with shell grep.
- The plan's §6 (Q1–Q10 and the builder's decisions).
- The questions-page brief and the fresh Fable's check of the page.
- The questions page's own source, `D:/raptor-work/399/page/index.html`. It carries the check's fixes, but I cannot confirm it is byte for byte the published version he answered (1797263017-92d5).
- The D4061 lines brief (what he was told about Undo and the bell).
- Astra's work order and its answer (`raptor-port/docs/superpowers/briefs/2026-12-15-d4061-d4062-lines-astra*.md`).
- Leave War page lines 79, 91, 118, 161, 225, 258, 259, 273, 287, 321–327, 329 and 354. On How we work, every line on rule lines, Fable or Astra.

**What I skipped:**
- The published Artifact itself.
- The D4061 re-plan and its read.
- The D3470/D3421/D2393 pairs (not asked).
- `DECISIONS.md`'s map.
- Running `docsize`.
- The rest of both pages beyond the grep hits above.

## 1. D4062 against the rulings it narrows

**D1467 — nothing lost.** Line 161 still carries every whole-leave reading: the joined bar, re-type on All with D2897's second step, Delete and Move, the cyan mark, calendar days, no Pick a range, the 360-wide chips. Only the grey "Already approved" line is replaced, as Q5 A says. The mark fits.

**D1420 — nothing lost.** Line 324 keeps the M4 build and "the twelve readings stand". The twelfth (Approve all disarms when the list changes) is kept and widened by Q7. The mark fits. One small point: the line says "now also after a look at the grid", and "now" will read oddly later. Fix: "...when the list changes or after a look at the grid".

**D1464 (and D1444/D1439 through it) — one requirement weakened.**
- D1464 says the dimmed chip goes when he "picks **another filter** or leaves Approvals". New is a filter chip on that same row.
- Line 327 and the three new marks say "other dates or another period". Picking New may not count as "other dates", so whether the dimmed chip goes on New is now unclear. D4062 (Q8) only changed how long the chip outlasts its line, not what ends it.
- Fix, in line 327, in D4062's rule sentence and in the D1464/D1444/D1439 marks: "until he picks another filter, other dates or another period, or leaves Approvals".

**D1444/D1439 — otherwise kept.** Lines 326 and 327 keep the link on the title line, its own line where there is no room, months holding pending requests only, chips keeping their size, and Pick dates… and Approve all keeping their row.

## 2. D4037 against D3996

The page line now reads: "Every chat batches the rule lines a job or round needs close together. Astra writes them in one run, never one run per line (the agent's reading) [D3996, D4037]". The row is marked NARROWED, which is right. Two problems:

**(a) Lost: when a batched line is due, and that the ruling stands at once.**
- D3996's reading said the ruling stands the moment it is recorded (D13). Only the line's Fable read waited, "at the latest the chat's next push of records or its handoff".
- Now the writing itself waits for Astra's batched run, and D4037 makes the rule sentence Astra's too. Neither the new mark nor the page line says what stands in the row meanwhile, or by when the batch must run. Read against record-decisions ("the moment he states it…"), a builder could either hold the record back or skip the batch.
- Fix: add to the D3996 mark and to page line 59: "…; Opus records the row at once with his words (D13), and the batch's Astra run comes at the latest at the chat's next push of records or its handoff (the agent's reading)".

**(b) Carrying batching over to Astra is only the agent's reading.**
- His "make sure all chats are batching it" was about Fable reads at about 94,000 tokens each. D4037 does not say whether Astra runs batch.
- By D90/D201, a case the newer ruling does not clearly cover goes to him as a question.
- Fix: keep the line marked as a reading, which it is, and file the one-line question in the parked list.
- Cosmetic: this line and the mark use a curly apostrophe in "agent’s". Every other reading on both pages uses a straight one; make it straight.

## 3. D4061 and D4062: new lines against his words

**D4061, page line 79 and its rule sentence — the rule itself is faithful.** "By itself, in the same step", "only the part that clashes", "one Undo brings it back" and "the bell line stays" were all told to him (lines brief). "Where nothing clashes both stay" matches his table. Two problems:

- **Finding 3a — dropping the marked readings creates clashes on the page.** The old line carried the agent's readings, marked as such: any door, whoever places it, no amber line or second tap, a medical clearing nothing. Without them, line 79 now reads against three other lines:
  - line 273 (D3037): an amber line before the second tap where a remark or Document would be lost;
  - line 287: a second leave kind on the same hours replaces only on a second tap;
  - line 118: the bell rings for "a bid replaced by a clashing input". Reading (5) says no new bell line.
  
  The readings are still unchecked with him. Astra itself flagged reading 4 as open. Fix: append to line 79, "(the agent's readings, not yet checked with him: by any door, whoever places it; one tap, no amber line or second tap, beside lines 273 and 287; no new bell line; a medical clears nothing)". Better still, put readings 2, 4 and 5 to him as questions.
- **Small:** D4061's second cell (what he was told) leaves out that he was told "in the same step; one Undo brings it back", which the lines brief records. Fix: add those words after "the new request clears his refused one by itself".

**D4062, page line 91 and its rule sentence — three meaning problems and one clarity fix.**

- **Finding 3b — builder decisions stated as his rule.**
  - Line 91: "A double tap on 'Approve all' approves nothing. Once cancelled, it starts again at the first tap."
  - Line 322: "a tap anywhere on a line", and "Its Undo puts only the requests decided by that step back to pending".
  - All four are from the plan's "decided by the builder, told to him, not asked". The row puts them outside its bold rule sentence ("Also told on the page and taken"), so the page now says more than the row's rule.
  - Line 322 also keeps only half of the Undo decision. It drops "if something else has changed since, it does nothing rather than undo the wrong thing".
  - "Once cancelled" is ambiguous; the page told him "once Approve all has stopped asking for its second tap (because something it would approve changed)".
  - Fix: either drop these from the page (they stay in the row and the plan, held by the build's tests), or mark them, e.g. on line 91: "(the builder's choices, told to him on the questions page: a double tap on 'Approve all' approves nothing; once it stops asking for its second tap, the next tap is a first tap again)". On line 322, likewise mark "anywhere on a line" and give the Undo decision whole: "…back to pending, and does nothing if something else has changed since".
- **Finding 3c — look-only wording on the page.** Line 322's "or gives the count for 'Approve all'" is the note's words (Q2 A: "Approved 3 bids"). D3241/D3243 keep a word or a count off the pages. Fix: drop the clause; the row's Q2 A carries it.
- **Finding 3d — the row's rule sentence is weaker than his Q9 answer.**
  - It says "A moved bid still pending is outlined in All". That loses "Back shows All" and "in view". It reads as if he must pick All himself.
  - Q9 A: "the list shows All, the moved request outlined in blue and in view".
  - Fix: "After Back, a moved bid still pending shows outlined and in view, All picked."
- **Finding 3e — row and page disagree on Q10's scope.**
  - The row says "An empty period's card says so if another has bids pending", which covers a period that opens empty.
  - Page line 91 says only "when he decides a period's last request…".
  - Q10 was asked as the moment he decides the last one; its "today" picture was a period opened empty.
  - Fix: make both say what he was asked: "When he decides a period's last pending request while another period still has some, the card says so in a line". Leave the opened-empty case as an open point (or the agent's reading) in the row.
- **Clarity:** "the first period's card" should read "that period's card".
- **Open point (Astra raised it too):** Q9 is worded for a moved request. A pending request changed in another way (re-typed, half changed) is neither "a look alone" nor "moved". Note it in the row as open.

**Line 161** is faithful (Q5). **Line 327** is faithful apart from the filter point in section 1.

## 4. Lines that now contradict another

- **Line 79 against lines 273, 287 and 118** — see finding 3a.
- **Line 322 (D4036: on Approvals a decided line leaves at once) against four lines that still describe decided lines on Approvals.** These came in with D4036, not this commit, but they are on the page unmarked:
  - **325:** "a decided line's kind box".
  - **329:** "lit… a lit 'Approved' never moves its edge under the finger; the ring as above".
  - **354:** "on Approvals its lit lines".
  - **259:** "Wherever the war decides, the decided one must read plainly as picked". On Approvals there is no longer a decided one to show.
  
  The commit holds these for round 15's Step 5. D201 says to correct each in the same change or mark it with a pointer. Fix: add to each "— on Approvals, until round 15 of [LW-UNDO-LANDING-GAPS] is built (D4036)", using Astra's table of words for the later rewrite: drop the kind box; drop the lit colours, the lit "Approved" and the ring; "its dots, the dates picked and its place in the list"; "In the bid windows, the day's list and the picked-days sheet…".
- **Line 287** cites D4062 though it governs leave kinds, not Approvals. Harmless, but noise. Fix: drop D4062 there.
- I found no other contradiction among lines 91, 161, 322, 323, 324, 326 and 327, or between line 59 and the D4037 line on How we work.

**Severity:**
- **Meaning:** 3a, 3b, 3d, 3e and 2a.
- **Requirement weakened:** the filter point (section 1).
- **Needs his call:** 2b, and readings 2, 4 and 5 of D4061.
- **Small or cosmetic:** the rest.
