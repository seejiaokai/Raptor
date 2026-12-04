# The built rules sorted against their tests — the plan, version 2 (chat 274, 4 Dec 26)

His D3306 ("A", 4 Dec 26), filed as [RULES-PAGES-TIGHTEN]: the whole-page rewording of the rulings pages is stopped
(it saved 0.8% — `raptor-port/docs/superpowers/briefs/2026-12-04-rules-pages-tighten-measure.md`); each built rule
stated on a page is sorted against the tests that name it. Held whole, its line leaves for the "Built, held by tests"
line; needing more tests, they are written and then it leaves; one no test can hold stays. No rule dropped or changed.
**Put to him 4 Dec 26; his answer the same day, "Yes, go ahead" — D3307: the first batch (§4), the Insights rules of
the scheduler's page, end to end, then a report to him before anything larger. The first batch was run on the night
of 4–5 Dec 26 by chat A279 — 10 of the 16 lines leave, 1.44% of the page; its measured result, what stays and why,
and what must come before a second batch are in the backlog item [RULES-PAGES-TIGHTEN]. Where this plan's figures
differ from that item's (§1's estimates, the pilot's "3 or 4 lines held already"), the item's are the measured
ones.**

Version 2 follows the red team of version 1 by Astra and a fresh Opus, each blind to the other (one round each): the
brief and both reports are `raptor-port/docs/superpowers/briefs/2026-12-04-built-rules-sort-plan-redteam-{brief,astra,opus}.md`;
what each found and what was done is §8. Version 1 is in the branch's history (commit b124bfaeb).

## 1. What is being cut, and what a pilot measured

The "Built, stated here: their tests hold only part" sections: 180 lines, 56,915 bytes (41%) of the scheduler's page;
158 lines, 55,087 bytes (50%) of the Leave War's. People & accounts' page has no such section and is not in this job.
Not every line there is wholly built: some carry a part marked not built (the ALL AVAIL flags change, the Leave War's
month-boundary line); that part cannot leave by a test and stays.

**The pilot (4 Dec 26):** two fresh Opus helpers each sorted one sub-section of the scheduler's page claim by claim —
`raptor-port/docs/superpowers/briefs/2026-12-04-built-rules-sort-pilot-insights.md` and `…-pilot-board.md`.

| | Insights (rules of logic) | The Scheduler Board (layout and looks) | Both |
|---|---|---|---|
| Lines | 16 | 16 | 32 |
| Claims they make | 91 | 109 | 200 |
| Claims a test already holds (by reading, not yet proved) | 63 | 62 | 125 |
| Claims no test holds | 28 | 41 | 69 |
| Claims no test could hold | 0 | 6 | 6 |
| Lines held whole today | 3 (the helper said 4) | 0 | 3 |
| Test cases missing | 24 (22 unit, 2 browser) | 31 (12 unit, 19 browser) | 55 |

**How far to trust it:** not far. It is 32 lines of 338, two sub-sections picked by the planner, sorted from the page
lines alone, with "held" judged by reading; one helper was caught generous, and some "held" claims rest on tests that
read the style sheet rather than what the browser draws. Three lines in 32 means the true share held today could be
anywhere from about 2% to 25%. The figures above are an illustration; the first batch (§4) replaces them with measured
ones before anything larger is proposed.

**Found on the way, each still to be checked:** eight places in 32 lines where the page and the app seem to disagree
(the Logic switch's name; "a sim row always shows one spare seat" against a test that a read-only board shows none; a
grey ring the style sheet does not have; "nine panel subtitles" against a list of eight; others), and tests that pass
on the wrong thing (a check that the window "contains Blue", which the colour key alone satisfies).

## 2. What must be true before a line leaves the page

1. **Its claims are listed from the full rows, not from the page line alone.** Every ruling the line cites is opened;
   a list it only points to ("the page's twelve readings stand") is written out claim by claim; later rulings that
   changed it are read. Each claim is one way the app could be wrong.
2. **Each claim is proved held, one at a time:** the named test passes on the untouched app; the app is changed on
   purpose in a scratch copy so that this one claim is false — for a number or an exact word, in both directions (too
   many and too few; the wrong word and no word); that test then fails at the assertion named for the claim, not by a
   crash or another assertion; the change is undone and it passes again. One break a run. For a look, the test must
   read what the browser draws, not the style sheet's text. The scratch copy is an exported folder with no link to the
   repository, its own build and port; nothing of it is ever committed. Each break is written to a log: the claim, the
   change made, the test and assertion, the three results.
3. **A break is evidence, not the whole proof:** both readers get the claim list, the full rows, the tests and the
   break log, and judge whether each break truly falsifies its claim and whether a claim is missing (§3, step 7).
4. **A new test is proved the same way** — it passes the moment it is written, the rule being built already.
5. **What no test can hold stays on the page as a complete instruction** — the place, the condition and what must
   happen ("on his iPhone, with the keys up, the board's bar of buttons stays at the top"), never a fragment ("on his
   iPhone"). A part marked not built stays. Both readers compare the words kept with the original for meaning.
6. **The line is moved whole, never deleted:** to a register of held rules, `raptor-port/docs/held-by-tests.md`, by
   page and sub-section — the line as it stood, and under it each claim with its test file, test title and assertion,
   and the commit it was proved on. The register is searched, never loaded; the page's "Built, held by tests" line
   names it. A chat about to change a screen searches it for that screen, as it searches the look-only rows today.
7. **A ruling's number joins the "Built, held by tests" line only when the last line stating it leaves,** and only a
   ruling of that page's own area; a number of another area or of the general page stays where its own page states
   it, a "From other areas" pointer kept or added. A line whose number another page points to (the Leave War's page
   points to scheduler lines) leaves only with that pointer rewritten to the register.
8. **The numbers already on the two "Built, held by tests" lines are re-proved** the same way in the first batch that
   reaches their sub-section — the pilot found one (D598) with claims no test holds.

## 3. One batch, step by step

A batch is one sub-section of a built section, or part of one — at most about 20 lines (the Leave War's grid has 37
and its bid windows 65: split by screen part).

1. **Before starting — the other chats.** The host lists every remote branch that changes that sub-section's page
   lines, the test files that hold them, or the app files they test, and tells the coordinator which sub-section it
   is taking; lines another branch is changing are left for a later batch.
2. **Sort (a fresh Opus helper):** the claim list from the full rows (§2.1); each claim HELD with its assertion named,
   NOT HELD with the missing case written out, CANNOT with the reason, NOT BUILT; every place the page and the app
   disagree listed, not judged.
3. **The disagreements (the host):** each reproduced. A stale line is corrected from its full row — a reworded rule,
   read by both readers; a fault in the app is filed in the backlog and fixed as a job of its own, with its own bug
   check, at once only if it harms people now; a doubt about what he meant goes to him. No line with an open
   disagreement leaves.
4. **Prove what is held (§2.2).**
5. **The tests pull request (Opus builds — tests only):** the missing cases written, existing weak assertions
   strengthened where that holds the claim more cheaply, each proved (§2.4); one browser test file a sub-section; a
   case flaky after three tries is dropped and its claim stays on the page. The bug check's tier: LOOK at most — no
   app behaviour changes; the new tests are read by the fresh Opus code reader and Astra as any code is. His "merge
   live".
6. **The notes pull request, on the merged tests:** the proofs re-run on `main` as it then stands for every test or
   app file changed since they were first run; the lines moved whole to the register (§2.6), the numbers handled as
   §2.7, the words kept as §2.5. No file under `raptor-port/src` in it (a change there never trims a document, D29).
7. **Two blind reads of the notes pull request — Astra and a fresh Opus, each blind to the other (D3306):** every
   changed statement of the page — a line gone, words kept, a stale line corrected; the claim list against the full
   rows; each break against its claim; any rule now on neither the page nor a proved test. Every finding reproduced
   by the host before it counts; a line in doubt goes back on the page. If Astra cannot run, he is told first and the
   batch waits.
8. **His "merge live"** for the notes pull request, GitHub's run green, the coordinator told before the merge lock.
   Where two batches both changed the "Built, held by tests" line, the later one brings `main` in and rebuilds that
   line number by number from the register, never by joining the two lists.

**The size limits:** not lowered batch by batch to the exact size (the document check's own rule gave that up: a
limit with no room forces the next ruling into a squeeze). After each stage the page's limit is lowered once, to its
new size plus about 1%, in a commit of its own touching no app file, both stored values together, the figure named to
him.

**Keeping a held rule held afterwards** — built in the first batch, a small change to the document check, read as any
code: the check reads the register and fails when a test title it names no longer exists or is skipped. It cannot
know an assertion was weakened; so the rule for every later chat is written into the bug-check checklist: a change
that removes or loosens an assertion the register names either supplies proved cover in the same change or puts the
line back on its page.

## 4. The order — a first batch, then his decision with real figures

- **The first batch: the scheduler's Insights sub-section, end to end** (16 lines, about 5,700 bytes, about 24 missing
  cases by the pilot, nearly all unit tests) — steps 1 to 8, the register and its check, the pilot's eight
  disagreements checked. It measures what the pilot only guessed: the share truly held once proved, the hours a batch
  takes, the time the new tests add to the checks, how many findings the readers bring. Several days, not one.
- **Then a report to him and a revised proposal:** which sub-sections are worth their tests, in what order (rules of
  logic first — more lines freed for each test; layout last — browser tests, slower and likelier to flake), and what
  the whole would cost. Each batch is useful alone; the job can stop after any.
- **What it can come to, as an illustration only:** if the pilot's rates held, about 570 test cases across the two
  pages for about a third of the scheduler's page and four tenths of the Leave War's, a batch at a time over weeks.
  The gain is not only size: each rule that leaves is guarded by a test proved to fail, and the places where the
  pages and the app disagree come to light.

## 5. Who does what

- Fable plans, checks the helpers, runs or checks the breaks, reproduces every finding and decides what leaves.
- Fresh Opus helpers sort; Opus writes the tests (medium risk: no app behaviour changes).
- Astra and a fresh Opus, each blind to the other, read every notes pull request; the usual code readers the tests.
- The coordinator is told at the start of each batch and before each merge.

## 6. Questions for him

1. **Go for the first batch — the Insights rules of the scheduler's page, end to end?** Recommended: yes.
2. **Everything after it is decided on its report.** No answer needed now.

One other route exists and is not proposed: moving the built sections out of what a chat loads at its start, into a
file read by screen when a job touches that screen. It would cut the pages by 40–50% at once with no tests, but it
undoes his "one page" ruling (D1944) and rests on every chat opening the right section — the kind of rule that gets
broken unread. Named so he knows it is there; his to raise.

## 7. What this plan does not do

The two other parts filed with the same item — the look-only lines for work not yet built moved to their job notes
(D3241, D3243), and the chains of changed rulings restated (D3244) — are untouched by it. The "Not built yet" sections
(24,000 bytes of the scheduler's page) leave only by this plan's full sequence once that work is built — the claim
list, the proofs, the two reads, his "merge live" — never by a shortcut.

## 8. The red team of version 1 — what each reader found and what was done

Both read commit b124bfaeb in an exported copy. Both said: not ready for him as written. Their findings agree.

| Finding | Who | Done in version 2 |
|---|---|---|
| One break can falsely show a claim held — the wrong break, a crash, a style-sheet test for a look | Astra 1, Opus 4 | §2.2: baseline, one break a run, both directions, the named assertion, restore; looks from what the browser draws |
| The readers had nothing to judge by | Opus 5 | §2.3, step 7: the break log, the claim list and the full rows go to them |
| Claims taken from the page line miss what a line only points to; a remainder cut to a fragment loses the rule | Astra 2, Opus 11 | §2.1, §2.5 |
| After a line leaves, its test can be weakened unseen; the moved text had no home | Astra 3, Opus 2 | §2.6 the register; §3 the check of test titles and the checklist rule |
| A number is cited on several lines; other areas' numbers cannot sit on the line; numbers already there are unproved | Opus 1, Astra 7 | §2.7, §2.8 |
| Tests and a trimmed page cannot share a change; the exact-size ratchet was given up by the check itself | Opus 3, Astra 5 | §3 steps 5–6: two pull requests; the limits paragraph |
| Proof goes stale when another branch changes the app or the tests; "skip lines an open pull request changes" is too narrow; the shared line clashes | Astra 4, Opus 6, 7 | §3 steps 1, 6, 8 |
| The Leave War's page points at scheduler lines that would leave | Opus 8 | §2.7 |
| The estimate was too exact, counted unbuilt parts, called 37- and 65-line sub-sections "5 to 25", and "about a day" was days | Astra 6, Opus 9 | §1, §3 (batch size), §4: a first batch, then measured figures |
| Browser tests' cost to the checks unmeasured | Opus 10, Astra's questions | §3 step 5 (one file a sub-section; strengthen before adding), §4 (measured in the first batch's report) |
| "Not built yet" leaving "by the same step 5" skipped the safeguards; a corrected stale line fell outside the readers' brief; a fault fix must not ride in this job; the bug-check tier unstated; no fallback if Astra cannot run | Astra 8, Opus 11 | §7, §3 steps 3, 5, 7 |

Not taken: none. Astra's question whether stronger assertions in existing tests are cheaper than new cases is taken
into step 5 and will be answered by the first batch's figures.
