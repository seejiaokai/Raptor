# Find the cause and design the fix: two faults the PC check found (chat 467, 18 Dec 26)

You are a fresh helper, thinking: high. **Read only**: change no file, start no test, build, walk or browser, run no
`gatelock`, `npm` or step script. Read with `cat`, `grep`, `sed -n`, `git -C <folder> log/show/diff`. Never use
encoded inline Node loaders (`--import=data:` or encoded scripts in NODE_OPTIONS). Put your whole answer in your final
message.

The project folder: `D:/raptor-work/chats/Raptor/sad-elion-d35e66` (branch `claude/pc-places-book-391`). It has a
booking system for checks on the owner's Windows 11 PC, shared by several AI chats at once:
`raptor-port/scripts/gatelock.mjs` (the checks lock: one heavy run at a time; `exec "<who — what>" -- <command>` runs a
heavy command under the lock; Ctrl-C handling in `releaseOnSignal`, the exec path near the end of `main`),
`raptor-port/scripts/pc-places.mjs` and `pc-record.mjs` (places for walks, light jobs, browser tests; ports 4600-4649),
`raptor-port/scripts/pc-browser.mjs` (the preload every walk runs under). The plan as built:
`raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (§E the amendments); the last design round
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-440-rewrite.md` and
`planner-444-fixread-judgement.md`. The behaviour accepted as very rare (not to be "fixed"):
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md`, section "The very-rare list".
Read files by line ranges; never a whole large file.

## Finding 1 (seen 17 Dec 26, step P1)
A walk refused with "Build first" (the build it would serve does not exist) still leaves 1 place and its automatic port
(4600) booked, printing "Cannot confirm shutdown. Leaving the booking to expire." The booking is freed only after 15
minutes, so a heavy check can wait 15 minutes behind a walk that never opened a browser. A failing test already exists:
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pcc460-f1-failing-test.diff` (fails today: 11 of 12
free). Evidence: `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-460-results.md` (P1).

## Finding 2 (seen 17 Dec 26, step K11; not repeated on a second run 18 Dec 26)
A real browser-test pair run through `exec` ("npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts
--workers=4"), interrupted by one ordinary Ctrl-C in its console 12 s after "Running 230 tests using 4 workers". The
lock was released 0.25 s after the Ctrl-C with "gatelock: released (the command exited 1)" and exec exited 130; a queued
light job started 0.1 s later. But the Playwright test runner (its `cli.js`), at least one worker and about 20 headless
browsers kept running for at least 26 more seconds (gone within about 60 s). On the second run the runner was gone
within about 0.3 s of the release.
Evidence (time-stamped; `TIMELINE.txt` is long - filter it, e.g. `node D:/raptor-work/467/condense.mjs <TIMELINE.txt>
200`, which drops other chats' processes): first run `D:/raptor-work/460/pc/run/K11-pair-112816/` (its `CASE-END`
names the survivors; `logs/suite.txt` the console), second run `D:/raptor-work/460/pc/run/K11-pair-030323/`. Contrast:
a direct `npm run test:e2e` (not through exec) Ctrl-C'd in step K13 (`D:/raptor-work/460/pc/run/K13-single-113903/`)
stopped every test process within 0.5 s; the full unit suite through exec in K10 (`K10-unit-112640`) stopped cleanly;
stand-in process trees through exec in K5-K8 (`K5-plain-112433`, `K6-stubborn-112452`, `K7-twice-112511`,
`K8-close-112549`) stopped before the lock went.

## The related question already put to the owner ("A6", seen 17 Dec 26, steps H2, H4, H6)
When the `exec` launcher itself is killed by force (not Ctrl-C), its registered shell ends at once, but the test runner,
workers and browsers keep running; the PC then counts itself free - a light job starts at once and the next heavy check
breaks the lock and starts beside them. Evidence: `pc-check-460-results.md` (H2, H4, H6).

## What to answer
For each finding: (1) the cause, with file and line numbers, proved from the code and the evidence - or "not proved"
with what would prove it; (2) the smallest safe fix design, in words a builder can follow, naming the functions it
touches and what must NOT change; (3) a failing test design that fails today for the reason found and passes after the
fix (for finding 1, say whether the existing diff is right); (4) the risks of the fix, including on GitHub's Linux
runs. Then: can one design also cover A6 (the force-killed launcher), and at what cost - or should A6 stay a question
for the owner (accept as very rare / fix)? Say if you think the design itself is wrong (stop patching, rethink).
End with a table: finding | cause (one line) | fix (one line) | test (one line) | risk.
