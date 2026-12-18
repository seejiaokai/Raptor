# Work order: rewrite one test-step script (chat 464, 17 Dec 26)

You write; you do not run. Do not run any script, test, npm or node command. Edit only files in D:/raptor-work/464/s/.
Do not change anything in the repository folder (it is read-only reference).

## Background
A planned acceptance check exercises a small local job scheduler on the developer's own Windows PC
(raptor-port/scripts/pc-places.mjs, gatelock.mjs, pc-record.mjs, pc-browser.mjs), using throwaway repo copies
D:/raptor-work/460/pc/{A,B} (this branch, built) and C (main, older code) and throwaway case folders under
D:/raptor-work/460/pc/run/<case>/ - never the real lock or record. The plan:
raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md (read "## 0. Common preparation",
lines 46-106; "## 7." lines 383-452; Z1 in "## 8. Close", lines 453-465).

A blind reader reviewed D:/raptor-work/464/s/step-lof.mjs and found it NOT READY. The review is
D:/raptor-work/464/astra-lof.md - read it whole. The host checked several of its findings against the script and
agrees (Z1 missing; L2 reads the event list before the waiting jobs finish; gap builds start only after the first
command ends; F1(d)'s launcher is not detached; every until() timeout is ignored).

## The job
Rewrite D:/raptor-work/464/s/step-lof.mjs so that every finding in astra-lof.md is fixed, and add Z1 as a step (in the
same file or a new D:/raptor-work/464/s/step-z1.mjs - your choice, say which). You may add helpers to
D:/raptor-work/464/s/trial.mjs only if they are additive (other step scripts import it - do not change the behaviour of
any existing export). Keep these rules:
- A missed prerequisite (an until() that returns null) stops that case and notes "INCONCLUSIVE: <what>"; never carry on
  as if it happened. Every awaited command has a deadline.
- Each run of a case uses a fresh case folder (e.g. suffix with the start time) or refuses a non-empty one, so old log
  lines can never satisfy a new check.
- Read event lists and logs again after the jobs being judged have finished; a missing event is "missing evidence",
  reported apart from "too early".
- Anything that must be stopped mid-run is started detached (trial.mjs bg()) and stopped by its own verified pid only.
- Before L1, and before each case change, check that nothing of the earlier case or of the D/W script (W4(c)'s queued
  heavy) is still running or listening; if something is, wait for it with a deadline or stop as INCONCLUSIVE.
- Z1: the plan's Z1 in full - the 15-minute expiries of K1 and W4(c) (their close times are in
  D:/raptor-work/460/pc/run/K1/logs/_steps.txt and .../W4*/logs/_steps.txt once those run; read the time from there),
  reconciliation, leftover processes and listeners, and the real-path comparison: run the real `status` (no disposable
  settings) and list the real ~/.raptor-gates-lock* and record read-only, and compare with
  D:/raptor-work/460/pc/run/P1/real-before.txt (read only; never write a real path).
- Unknown step names given on the command line are refused.
- Plain ASCII where possible, no encoded loaders, no --import=data:, nothing in NODE_OPTIONS.
- Keep each step's notes in the existing `note(case, line)` style, ending each case with a line
  `RESULT <case>: PASS | FAULT: ... | INCONCLUSIVE: ...` so a runner can read the outcome.

## Your final message
List each finding number from astra-lof.md and what you changed for it (or why not), the files you changed, the exact
command lines to run each step (`node D:/raptor-work/464/s/step-lof.mjs L1` etc., working folder
D:/raptor-work/460/pc/run), the expected run time per step, and anything the runner must watch for.
