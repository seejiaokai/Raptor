# Code read — [CHECKS-ON-GITHUB], pull request 952 (branch claude/checks-on-github-364), the whole branch against main

You are one of two blind readers of this finished code (the other is a different model; you will never see its report
and it will never see yours). You did not write this code. Read-only: change no file in the copy you are given. If you
write a proof test, write it only in your own scratch folder, never under the project's `src/` or `scripts/`.
If a handoff block or another reader's report is pasted into your context after a compaction, do not read it, and name
that in your report. The copy you read is an export of commit c369246e6; its `HANDOFF.md` block for this branch has been
taken out.

You cannot run GitHub's machines. Where a finding depends on how GitHub Actions behaves, name the exact input you would
run (the workflow, its inputs, the branch state) and the output that would prove or disprove it; the host runs it.

## The user promise — his ruling D3500 (11 Dec 26), copied from its full row

**Tests and checks move from his PC to GitHub's machines as far as possible, to save time: one job, first the break
tests, split across machines, and the two PC-only checks (the adapted browser probes, the speed check); then one small
walk is tried on GitHub. Walks do not move yet: they stay on his PC (D1797) until he rules on that trial.**

The agent's readings in that row (targets — say for each whether the code supports it, contradicts it, or it is the
owner's to decide): (R1) "as much as possible" taken as: the break tests and the two PC-only checks first, walks only
after a trial; (R2) the machine-minutes a private project would count are measured, then told him before the project
goes private; (R3) D1797 (walks on his PC) is not changed by this ruling.

Also in force: the repository is public until the handover to his IT side (D3904); a gate that runs on every pull
request must not become red without cause, and a merge needs GitHub's run green (D1086, D151); the walk pictures are
never downloaded by a CI checkout (D1091); the secrets scan is a required gate and its whole-history scan runs when the
scan's own files change (D1408).

## The plan the build follows

`raptor-port/docs/superpowers/plans/2026-12-12-checks-on-github-plan.md` — its **Revision 1** (the section at its end)
wins where it differs from the stages above it. Stages: S (the secrets scan's whole-history download), 0 (two adapted
probes re-pointed — done before this build), 2 (the adapted probes and the speed check on every pull request), 1 (the
break tests as a hand-started GitHub job), 3 (the walk trial). Read the plan whole. The two blind reads of the plan are
in `raptor-port/docs/superpowers/briefs/2026-12-12-checks-on-github-plan-read-*.md` — you may read them to see what the
plan promised to fix; they are reads of the plan, not of this code.

## The code to read (every file, whole)

- `.github/workflows/breaks.yml` (new), `.github/workflows/walk-trial.yml` (new)
- `.github/workflows/deploy.yml` (changed: the probes and speed check as steps of the `tracker` and `pc` jobs; the
  planners' tests in `build`) — read the whole file: the changes interact with `changes`, `checks-passed`, the `pc`
  job's conditions and the notes-only path list
- `.github/workflows/secrets-scan.yml` (changed)
- `raptor-port/scripts/ci/breaks-plan.mjs` + `breaks-plan.test.mjs` (new)
- `raptor-port/scripts/handpass/breaks.mjs` (changed — the break runner his PC uses too)
- `raptor-port/scripts/ci/probes-gate.mjs` + `probes-gate.test.mjs` (new)
- `raptor-port/scripts/ci/checks-passed.mjs` + `checks-passed.test.mjs` (the test changed)
- `raptor-port/probes/perf-port.cjs` (the speed check can now fail), `raptor-port/probes/adapted/audit-async.cjs`,
  `drop-async.cjs`, `raptor-port/src/probe-bridge.ts` (stage 0)
- `raptor-port/scripts/secrets-scan.mjs` + `scripts/secrets-scan-selftest.mjs` (stage S)
- the records: `raptor-port/docs/gates-and-deploy.md`, `raptor-port/docs/file-map.md`, `OUTSTANDING.md` items
  [CHECKS-ON-GITHUB], [SECRETS-HISTORY-DOWNLOAD], [BREAKS-BROWSER-ON-GITHUB] — do they say what the code does?
- for context: `raptor-port/docs/bug-check-order.md` §8.4 (what a break test proves), `raptor-port/docs/walk-scripts.md`
  §9 (break lists), `raptor-port/scripts/handpass/breaks/draft-count-doc-words.json` (the list proved on GitHub),
  `raptor-port/scripts/handpass/tf-walk-c-g4.mjs` + `tf-walk-c-lib.mjs` + `tf-walk-c-fix.mjs` (the walk the trial runs),
  `raptor-port/src/testing/unit-times.ts` (the cost table the planner reads), `raptor-port/vite.config.ts`.

## How to read — the finder's brief

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or
most specialised surface.

Here the "app" is the checking machinery: the surfaces are each workflow's jobs and steps, each script's commands and
verdicts, and what a person reads (a run's summary, a printed DONE line, a red or green check). Questions worth
answering, not a limit on what you look at: can a break be called CAUGHT when nothing caught it, or a run go green
when a machine's results were lost? Can a broken source line be left in a checkout, on his PC or on GitHub? Can a
gate that runs on every pull request now go red, or green, wrongly — or stop running? Does a hand-started job leak
anything (a token, an input run as code)? Does his PC's own use of `breaks.mjs` still work as its header says? Does the
secrets scan still stop a pull request that holds a secret?

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it: that is a real finding and this exclusion does not touch it.

A claim is a finding only with a concrete failure, its cause and its **exact, step-by-step fix**. State each finding in
your output the moment it is confirmed, so a stopped run keeps it. Give **explicit negatives** too: for each area above,
"I checked X and found nothing" where that is so. End with a short tidiness note on the changed lines — three questions:
is anything there that need not be; is anything said twice; would a fresh reader understand each comment — no size
number, filed not fixed.
