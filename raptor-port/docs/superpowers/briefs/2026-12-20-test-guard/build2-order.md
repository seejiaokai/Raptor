# Build the test guard's new design (his D4302). You build in this working folder. Commit nothing.

The old design was stopped after two fix rounds each brought new faults. A fresh Fable rethought it; the host checked its measurements and they hold.
**This design gets one build and one round of fixes (his limit). So: build exactly this, small and plain. If a rule here proves wrong, stop and report; do not add a rule, an exception or a word list of your own.**

Read first: the design, whole: `raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/rethink-design.md`. Then D4302 (`grep -h '^| D4302 |' .claude/decisions-full/how-we-work.md`), today's
`raptor-port/scripts/test-guard.mjs` and its tests, the last steps of `.github/workflows/docs-guard.yml`. Fable's prototype, `D:/raptor-work/494/rethink/cand.mjs` (338 lines), is for reference: take what is sound, write it to the project's standard.
Files you may change: the two scripts, `docs-guard.yml` (the guard's own steps, its comment and the cancellation group as fix round 2 left it), and the guard's passages in `raptor-port/docs/file-map.md` and `gates-and-deploy.md`. Stop and report before any other.

## Build
1. **Section 2 of the design, whole, in place of today's matching.** Remove everything section 2 says is lost; leave no unused code. Both settings files (`playwright.config.ts`, `vite.config.ts`) are watched: a test can be switched off there.
2. **The header** says in plain words what the guard asks, what passes freely, and section 4's list of what it cannot see.
3. **The messages** are read by agents and reviewers: each flag says where it is, what it was and what stands there now, short, and never claims that a test was softened, only that something that stood was changed or removed. A reason satisfies the guard; the
   flag and its reason stay in the report (D4302). Say what was compared on both sides, every time.
4. **The trial (D4302).** One plain constant at the top holds the trial: its end date 27 Dec 2026 and its 10 changes. While it stands, every report says the guard only reports, and "Trial: N of 10 changes". N is counted from Git: first-parent commits on the live branch since the
   commit that first brought this script there, that changed, removed or renamed a watched file already present. It must not need file contents (the workflow's checkout is blobless); before the script is live, N is 0. From 27 Dec 2026 or once N reaches 10 the report opens with: the trial is over and needs his decision.
   Deleting the constant ends all of this. The date must be testable without waiting (an environment variable read only by the tests, named in the header).
5. **The workflow reports only:** `continue-on-error: true` on the guard's three steps, with a comment that those three lines leave on his "merge live". The script's exit codes stay honest (0, 1, 2). A flagged or uncheckable run shows a GitHub warning as well as the summary, since the job stays green.
6. Every D4300 in these files becomes D4302. In `gates-and-deploy.md`: during the trial the guard reports only; answer every flag and give the trial count in every closing report before asking for "merge live"; blocking starts only on his separate "merge live"; pull request 826 stays
   report-only until its own merge, when its final readers get the flags and the exception leaves. Then how to clear a flag, in a few lines. Shorten what no longer holds.

## Tests (red first; the whole file under about 60 seconds, at most four at once)
- All 53 runnable cases of the readers (`D:/raptor-work/494/repro1`, `2`, `4`, `5` `.test.mjs`), each with the answer the design gives; the six flagged on purpose say so in their titles. Drop tests of things the design no longer does.
- The design's promise on the project's own files, as section 5 says: a fixed, seeded sample of about 12 real test files, not 60.
- Each rule of section 2 broken in turn makes a test red; list them in your report.
- The trial: before, at and after the date; the count at 0, 9 and 10; a new file not counted; the constant absent.
- A passing example always asserts what was compared on both sides.

## Prove it
The five past softenings (`7943466894`, `2eb9eb49e7`, `4934adaa4b`, `5b4dd9fa22`, `e20a85b387`, each against its parent); `91d72572b8`, `ff4d27a9b8`, `cceea2be5b` must ask, `2e72f23db9` must not; the last 15 merges touching tests (Fable: 15 files in 6 merges); `origin/claude/msq-b1-screens-135`
(80 files) and `origin/claude/draft-count-handover-360` (18), each against its merge-base with `origin/main`. Explain every difference from Fable's numbers. Time each.
Keep each run to about a minute, independent ones side by side, at most four at once. Run `npm run docsize` last.
Report: what you built and its line counts; the tables; each rule broken and the test that went red; anything in the design you found unclear or wrong; what you did not check.
