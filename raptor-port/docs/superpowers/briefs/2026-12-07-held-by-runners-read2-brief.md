# Round 2 of the blind read of [HELD-BY-RUNNERS] Part A — the brief (chat 304, 7 Dec 26)

**You are reading an exported copy.** Read-only. Do not read any reader's report (the round-1 reports in this folder are
taken out of your copy). Write your report to the file your caller names and return it as your final message.

Round 1's brief, for what was built and what is not a finding: `2026-12-07-held-by-runners-read-brief.md` beside this
file — read it first. Round 1's readers found faults; the builder fixed them in two commits. Read ONLY what those fixes
changed, in this copy's files:

- `raptor-port/scripts/held-by-runners.mjs` — `titleMatcher` (a `${…}` may now be empty); `fromVitest` and
  `fromPlaywright` (a result now carries `skipped` from the runner's own fields; a browser result passes only with outcome
  "expected" or "flaky", expected status "passed" and last try "passed"); `legsOf` (rewritten: reads the matrix's
  `include:` entries whole — quoted names, either field order, trailing comments — and throws on anything else);
  `verdict` (the canary checked by `skipped`; two legs of one name red; a report named `unit-…` or `geometry-…` of no leg
  read is red, not a warning).
- `raptor-port/scripts/held-by-runners.test.mjs` — the tests added for each finding (headed "Astra 1–3", "Fable 1–7",
  "Fable 21", "Opus 2").
- `raptor-port/scripts/ci/checks-passed.mjs` — one comment.
- Records: the D3394, D3306 and D3380 rows in `.claude/decisions-full/how-we-work.md`; the [RULES-PAGES-TIGHTEN] line of
  `.claude/rules/decisions/how-we-work.md`; the rules-diet line in `raptor-port/docs/how-we-work-when-needed.md`; the
  "Docs-only changes skip the gates" passage of `raptor-port/docs/gates-and-deploy.md`; `.gitignore`.

**Ask only:** does any fix break something that worked, leave its fault open, or open a new way for a cited test that
did not run or did not pass to read as held? Does the stricter browser rule misread a real Playwright 1.62 report — a
declared `test.skip` (the canary), a retried case, a case with no result? Do the records now say what D3394 and D3312
said, nothing lost? Each finding: the concrete failure, its cause (file and line), the exact fix. None found: say so.
Under about 600 words.

**Known and filed, not findings:** 14 register rows cite a loop-made title while their claim names one case
([HELD-TEMPLATE-ROWS], to fix with the next sorting step); the How we work page's line is shorter than the three rulings
(the page is at its hard size limit; the rulings are stated in full in `how-we-work-when-needed.md`; a raise is his to
give); his PC's `pc` job; the older "Built, held by tests" lines; round 1's tidiness notes.
