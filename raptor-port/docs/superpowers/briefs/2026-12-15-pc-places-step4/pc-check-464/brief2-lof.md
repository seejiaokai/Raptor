# Second read: one rewritten test-step script, before it runs (chat 464, 17 Dec 26)

You are reading, not running. Do not run any script, test, npm command or node command. Read files only.

## What this is
The project has a small local job scheduler for one Windows PC (raptor-port/scripts/pc-places.mjs, gatelock.mjs,
pc-record.mjs, pc-browser.mjs; push guard in .claude/hooks/). It shares the PC's CPU "places" between test runs, browser
walks and builds started by several coding chats, and keeps a lock so two heavy test runs never overlap. A planned
acceptance check exercises it on the developer's own PC, using throwaway copies of the repo and throwaway record
folders (never the real ones). The plan: raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md. Each group of steps is driven by a script written
by the previous chat. Nobody but its writer has read the script you are given. The writer made six harness mistakes in
the earlier steps (each caught and re-run; see raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-460-results.md, e.g. a process-list filter that matched
too early, and stopping a batch too soon). Your job is to find the same kind of mistake in this script before it runs.

## Your script (rewritten)
The script was read once, found NOT READY (D:/raptor-work/464/astra-lof.md), and rewritten by another session
(its notes: D:/raptor-work/464/fix-lof.md). The rewrite is D:/raptor-work/464/s/step-lof.mjs and step-z1.mjs; ignore the older copy
named below and read the rewrite. The rewrite has passed a syntax check only; it has never run.
First, for every numbered finding in astra-lof.md, say: FIXED, STILL BROKEN, or FIXED BUT BROKE SOMETHING ELSE, with the
line. Then read the rewrite fresh with the checks below - a large rewrite brings new mistakes of its own (a helper
called with the wrong arguments, an await missing, a variable used before it is set, a path that does not exist on the
PC, a step that can never reach its RESULT line).
raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-460-scripts/step-lof.mjs - it runs steps L1, L2, O1, F1 (R1 is moved to the tail and is NOT run), then Z1.
Plan text it must carry out: section "## 7. Locks, ownership, the older checkout, broken records" (lines 383-452) and Z1 in "## 8. Close" (lines 453-465) of the plan. Also read the plan's "## 0. Common preparation" (lines 46-106)
for the shared rules (one case active at a time, observers, stand-ins, evidence, real paths never touched).
Shared helpers it imports or launches, all in raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-460-scripts/: trial.mjs, walk.mjs, tick.mjs, light.mjs, inconsole.mjs,
runner.ps1, ctrlc.ps1, closewin.ps1, pause-registration.cjs. On the PC these run from D:/raptor-work/460/pc/run/s/
(byte-identical copies); the repo copies are D:/raptor-work/460/pc/{A,B} (this branch, built) and C (main, older code).
The code under check is raptor-port/scripts/ in this folder (only notes differ from copy A).

## Check, step by step, against the plan
For each step the script runs:
1. Does it do what the plan's Action says, in the plan's order, on the right copy (A, B or C) and the right case folder?
2. What does it wait for before the next action - a printed line, a file, a process, a fixed sleep? Can that wait
   pass too early (before the thing it waits for really happened) or hang forever? Is a fixed sleep long enough on a
   loaded PC?
3. What does it stop (process, window, console press)? Could it stop the wrong process, the script itself, its own
   shell, or a process of another chat? Is anything it means to stop started detached so the stop really lands on it?
4. What do its filters match (process lists, log lines, regexes)? Could a filter match too much or too little - e.g.
   catch the runner's own command line, miss a child that outlives its parent, or match a message that the code prints
   with different wording? Compare every expected message with the code's actual text in raptor-port/scripts/.
5. Can the step's EXPECTED observation actually be made from what the script records? Name any expectation in the
   plan that the script never observes or records, or records only after the moment has passed.
6. Does it leave anything running or booked that the next step or the next script will trip over? Does it ever touch
   the real lock or record paths (anything not under the case folder)?
7. Anything that would make a pass look like a pass when the behaviour was wrong (a false pass) - this matters most.

## Write your answer in your final message
Plain text. For each finding: the step, the line(s) of the script, what would go wrong on the PC, how sure you are
(sure / likely / possible), and the smallest change that fixes it. Then a list of plan expectations the script does not
observe. Then one line: READY TO RUN, READY AFTER FIXES, or NOT READY. Do not rewrite the script. Also say how long each step will really take and every point where a person must act. Keep files ASCII.
