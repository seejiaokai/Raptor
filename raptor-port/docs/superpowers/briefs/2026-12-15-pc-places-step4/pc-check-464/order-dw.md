# Work order: rewrite one test-step script (chat 464, 17 Dec 26)

You write; you do not run. Do not run any script, test, npm or node command. Edit only files in D:/raptor-work/464/s/.
Do not change anything in the repository folder (it is read-only reference).

## Background
A planned acceptance check exercises a small local job scheduler on the developer's own Windows PC
(raptor-port/scripts/pc-places.mjs, gatelock.mjs, pc-record.mjs, pc-browser.mjs), using throwaway repo copies
D:/raptor-work/460/pc/{A,B} (this branch, built) and C (main, older code) and throwaway case folders under
D:/raptor-work/460/pc/run/<case>/ - never the real lock or record. The plan:
raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md (read "## 0. Common preparation",
lines 46-106; "## 6." (lines 318-382; W2 moved to the tail - not run)).

A blind reader reviewed D:/raptor-work/464/s/step-dw.mjs and found it NOT READY. The review is
D:/raptor-work/464/astra-dw.md - read it whole. The host checked its main findings against the script and agrees.

## The job
Rewrite D:/raptor-work/464/s/step-dw.mjs so that every finding in astra-dw.md is fixed (steps D1, D1b, D2, W1, W3, W4).
Do NOT edit D:/raptor-work/464/s/trial.mjs (another rewrite is changing it at the same time). If you need new
helpers, put them in a new file D:/raptor-work/464/s/helpers-dw.mjs. Keep these rules:
- A missed prerequisite (an until() that returns null) stops that case and notes "INCONCLUSIVE: <what>"; never carry on
  as if it happened. Every awaited command has a deadline.
- Each run of a case uses a fresh case folder (e.g. suffix with the start time) or refuses a non-empty one, so old log
  lines can never satisfy a new check.
- Read event lists and logs again after the jobs being judged have finished; a missing event is "missing evidence",
  reported apart from "too early".
- Anything that must be stopped mid-run is started detached (trial.mjs bg()) and stopped by its own verified pid only.
- Before the first case, and before each case change, check that nothing of the earlier case is still running or
  listening; if something is, wait for it with a deadline or stop as INCONCLUSIVE.
- W4(c)'s places expire 15 minutes later and are checked by Z1 (another script): record the time in a line `W4C CLOSED AT <ISO time>` in its _steps.txt, and make sure nothing W4 starts is still running when the script ends (the next script starts straight after).
- Unknown step names given on the command line are refused.
- Plain ASCII where possible, no encoded loaders, no --import=data:, nothing in NODE_OPTIONS.
- Keep each step's notes in the existing `note(case, line)` style, ending each case with a line
  `RESULT <case>: PASS | FAULT: ... | INCONCLUSIVE: ...` so a runner can read the outcome.

## Your final message
List each finding number from astra-dw.md and what you changed for it (or why not), the files you changed, the exact
command lines to run each step (`node D:/raptor-work/464/s/step-dw.mjs <step>`, working folder
D:/raptor-work/460/pc/run), the expected run time per step, and anything the runner must watch for.
