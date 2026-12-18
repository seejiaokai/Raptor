# Fresh, blind Opus — read of the guide change of [CHECKS-ON-GITHUB] fix round 2 — chat 370, 12 Dec 26

A fresh Opus helper read the exported copy of commit 2b6e77f37 (this job's handoff block and reports taken out), blind to Astra's read, the same brief. Saved word for word from its hand-back by script. Its findings 1.1 and 1.2 were checked by the host against the code and taken, with Astra's, in one round.

---

## Blind read: the three working-guide passages in GUIDE-CHANGE.diff ([CHECKS-ON-GITHUB], fix round 2)

### Passage 1: `raptor-port/docs/walk-scripts.md` §9 "Break tests", the two new bullets

Mostly true to the code. These facts check out against the files:
- The guard tests run unbroken first.
- A catch is read from vitest's own report and needs a failed assertion in a test that passed unbroken (`verdictOf` with `passedUnbroken`).
- A `find` not found exactly once, or a file that is gone, is SKIPPED (`hitsOf`).
- Anything not CAUGHT ends the run with exit 1 (`process.exitCode = bad.length || !unbroken.ok ? 1 : 0`).
- On GitHub the work is split across up to eight machines (`parseMachines` 1–8). The inputs `list`, `only` and `machines` exist, and `machines` defaults to 4.
- The summary goes to the run's page (`GITHUB_STEP_SUMMARY`) and is also printed in the `report` job's log.
- The report is red unless every break is CAUGHT and every machine reported (`checkReports`).
- Each machine's results are kept as `breaks-<k>` artifacts.
- Nothing broken leaves a machine: the token is read-only, credentials are not kept, and the "Nothing left changed" step checks the checkout.
- Browser and walk lists are refused (`checkList`). [BREAKS-BROWSER-ON-GITHUB] is filed in `OUTSTANDING.md`.

It matches the finding it was written to fix: how to start the job, how to read the summary, the unbroken run first, and that the stricter verdict applies on his PC too.

**Finding 1.1: "A timeout … is ERROR, never CAUGHT" is too broad.**
- Exact words: "A timeout, a file that did not load or ran no test, or guards already failing unbroken is ERROR, never CAUGHT".
- What the code does (`raptor-port/scripts/ci/breaks-plan.mjs`, `verdictOf`): a whole run cut by its time limit is ERROR. A test that failed only by timing out earns no catch (`isTimeout` is filtered out). But a break where one test timed out and another test's assertion failed is still CAUGHT. So "a timeout … never CAUGHT" is false for that mixed case.
- Smaller point: the unbroken run covers only the guard files of the breaks chosen and runnable (`guardFiles` = tests of `chosen` with `hitsOf === 1`), not the whole list's.
- Corrected wording: "`breaks.mjs` first runs the chosen breaks' guard tests unbroken, and counts a break CAUGHT only from vitest's own report: a failed assertion in a test that passed unbroken. A run cut by its time limit, a test that failed only by timing out, a file that did not load or ran no test, or guards already failing unbroken is ERROR, never CAUGHT; …" (the rest unchanged).

**Finding 1.2: the bullet never names NOT CAUGHT, and never says that ERROR and SKIPPED prove nothing either way.**
- Exact words: "Any break not CAUGHT ends the run red (exit 1)".
- Why it matters: the bullet puts ERROR and SKIPPED together with "not CAUGHT", but only NOT CAUGHT (the tests stayed green) is "that surface has no test, by proof" (`bug-check-order.md` §8.4). Only NOT CAUGHT should go through this section's "A break that stays green has four readings".
- Before this change the old tally reading called some of these runs CAUGHT. They are now ERROR, and nothing in the guide tells a reader what an ERROR means. The obvious misreading is to treat an ERROR, such as a test file that did not load or guards failing unbroken, as a missing test, and write a test for a surface that may already have one.
- The code says the opposite. `breaks.mjs` records "the guard tests fail unbroken, so a failure here would prove nothing", and `verdictOf` records "no proof the break caused it".
- Corrected wording, added after "…is SKIPPED.": "ERROR and SKIPPED prove nothing either way: fix the cause (or re-target the `find`) and run that break again; only NOT CAUGHT — its tests stayed green — is a rule with no test, read by the four readings below. Any break not CAUGHT ends the run red (exit 1), on his PC as on GitHub ([CHECKS-ON-GITHUB], D3500)."

Second bullet: no finding. It is consistent with the comments at the head of `breaks.yml`, and its length is needed.

### Passage 2: `raptor-port/docs/bug-check-order.md` §8, item 4, the added clause

**PASS.**
- "A unit list may run on GitHub's machines instead, split across several" is true.
- It points to `walk-scripts.md` §Break tests for how to start and read the job, which the finding asked for. The verdict details are rightly left to that section rather than repeated.
- I considered whether "may" understates D3500 ("as far as possible"). It does not contradict it: D3973 (in `how-we-work-when-needed.md` §Order of work) leaves the choice of which jobs run where to a proposal still waiting for his approval. So "may" is right for now.

### Passage 3: `raptor-port/docs/shipping-steps.md` §The checks, the new bullet

**PASS.** Each fact checks out:
- The six probes and the speed check are steps "Build (for the probes)" and "Adapted probes and speed check" of the `tracker (smoke)` job in `.github/workflows/deploy.yml`, run by `scripts/ci/probes-gate.mjs`. That script is red unless both tallies read passed, so "either failing turns that job red" is true.
- Both `breaks.yml` and `walk-trial.yml` start only by hand: they are `workflow_dispatch` only.
- "Walks stay on his PC (D1797, D3970)" matches D3970's row, the line in `how-we-work.md` §Checking the running app, and D3973's second trial, which is only a trial.
- The D3500 citation fits the break job (his reading named "one job started by hand"). The walk trial being started by hand is D3970's ("the hand-started walk-trial job stays"), which the bullet also cites.
- It does not contradict `.claude/rules/shipping.md` §The checks, `gates-and-deploy.md` or `guide-full.md`, which say the same.

Two small points, not findings:
- The Tracker job runs only when code changes (`needs.changes.outputs.code == 'true'`). `guide-full.md` says "run whenever code changes"; this bullet leaves that implied.
- The bullet just above, not part of this change, still gives the run as "about 6 minutes (5m53s measured 20 Oct 26)", and `.claude/rules/shipping.md` says "about 6 minutes". The comment in `deploy.yml` puts the Tracker job with the probes at about 8.3 minutes, against a longest leg of 7.7 before. That figure was already stale and is now a little more so. It is worth refreshing in a later notes change, outside this diff.

### What I read

`READ-GUIDE-BRIEF.md` and `GUIDE-CHANGE.diff`, all in `D:\raptor-work\370\gc`; `breaks.mjs`, `breaks-plan.mjs` and `probes-gate.mjs` (its header and `verdict`); `breaks.yml`, the head of `walk-trial.yml`, and the `tracker` and `pc` probe steps of `deploy.yml`; `walk-scripts.md` §9 and `bug-check-order.md` §8 in full; `shipping-steps.md` §The checks; the full rows for D3500, D1797 and D3970; `how-we-work-when-needed.md` §Order of work (the [CHECKS-ON-GITHUB] line); and the related lines in `gates-and-deploy.md`, `guide-full.md`, `raptor-port/CLAUDE.md` and `OUTSTANDING.md`.
