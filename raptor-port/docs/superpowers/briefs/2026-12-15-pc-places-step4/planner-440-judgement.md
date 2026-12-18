# [PC-PLACES] step 4 — a fresh Fable planner judges the two blind reads under his D4184 (chat 440, 16 Dec 26)

Saved verbatim from the helper's hand-back by script (no retyping). Brief: the plan with §E, both reads, the host's reproduction sheet `repro-440.md`, the code and tests, the rulings. Read-only; it ran no test. The host's check of each verdict against D4184's reading (a) is in HANDOFF's block and the report to him.

Model: Fable 5.2 (claude-fable-5-2), fresh planner. I changed no file and ran no test or suite. I read the plan (A–E), both reads, the repro sheet, `pc-places.mjs`, `gatelock.mjs`, `pc-browser.mjs`, the relevant parts of `walk-late.mjs`, `push-guard.mjs`, `pc-record.mjs`, the tests each fix touches, and the nine rulings' full rows. I did not open `D:/raptor-work/394/` (the earlier planner's specs); what was already decided I took from plan parts C and E.

Repo root for every path below: `D:/raptor-work/chats/Raptor/jolly-nobel-5386da/`.

## 1. Verdict table

| Finding | Verdict | Reason |
|---|---|---|
| Astra 1 — a stale breaker hides a live lock | ACCEPT | Needs a killed run plus three chats acting inside the same few microseconds. The repro injects a whole second take inside the first breaker's rename. |
| Astra 5 / 5b — shutdown up to a minute late | ACCEPT | Needs a booking handed over almost a minute late and then every minute's refresh failing for 14 minutes. Harm is a few seconds of overlap. 5b is harmless by itself: a renewal that succeeds means the record still held the booking. |
| Astra 6 — the test runner's own build is unregistered | FIX | A tool timeout that kills a bare several-file browser run in its first minute leaves the build running with the lock reading "gone". The fix is small and comes almost free from the first design cut. |
| Astra 8 — a live install drops out of the count | ACCEPT | Needs a light job alive over 15 minutes with every one of 15 refreshes failing. |
| Astra 2 — Ctrl-C lets the next gate start | FIX | Happens on every real interrupt of `run` before its last gate. The extra gate then runs to its end with the PC held. |
| Astra 4 — a crash during `finishWalk(0)` exits 0 | ACCEPT | The script has already declared its result; the error comes in the last instants of closing. Astra's fix would turn harmless close-time errors into false failed walks (§7). |
| Astra 7 — a walk refuses its own direct browser | FIX | Normal use, and it fails every time. 21 scripts under `scripts/handpass/` use a shared starter and also launch a browser directly; with any numbered preview port the second browser is refused. |
| Astra 3 / Fable 5 — the guard misses `export` / `env` forms | FIX (narrow) | Deliberate forgery only, but plan part E says these forms are refused and for a walk they are not. Six lines. The standalone forms in Astra's test are harmless (§7). |
| Astra 9 / Fable 8 — "released" printed when it was not | FIX | A false message; three lines, inside the second design cut. |
| Fable 1 — a walk goes uncounted after about 4 s of busy record | HIS TO DECIDE | Question 1 below. I recommend the middle choice and think it may be built without waiting (§7). |
| Fable 2 — an interrupted `exec` keeps the lock of a dead command | FIX | On a real interrupt with a real process tree the kill takes over half a second and the timer wins. If Windows then reuses the number, every chat waits up to two hours. |
| Fable 3 — a build waits behind a walk while a heavy run is queued | HIS TO DECIDE | Question 2 below. I recommend keeping it as built. |
| Fable 4 — a refused late light job leaves its ticket | ACCEPT | Needs the PC asleep for over a minute at the exact moment of booking. A one-line fix exists if the host wants it as a rider. |
| Fable 6 — a process's own stuck writer entry blocks its exit release | ACCEPT | Needs Windows refusing a delete twice at the moment of exit. A delay, never an overlap. |
| Fable 7 / Astra §3 — missing promised tests | Two added, the rest accepted | §6. |

## 2. The very-rare list for the owner

Each of these needs an unlucky instant or an outside failure. None can touch the app or its data.

1. **Two chats clear the same dead check at the same instant.** After a heavy check was killed, two chats both tidy up its leftover claim on the PC. If a third chat looks in the same split second, it can see the PC as free and start beside the second chat's check. Harm: one slow or falsely failed run, repeated.
2. **A walk's booking runs out while it is still closing.** If the PC's shared record cannot be written every minute for 14 minutes in a row, and the walk's booking was also confirmed almost a minute late, the walk starts closing its browsers with a second to spare, not a minute. A heavy check could start during those last seconds. Harm: a few seconds of overlap.
3. **A long install drops out of the count.** Same cause: 15 minutes in a row of failed record writes while an install or build is still running. A heavy check can then start beside it. Harm: one slow run.
4. **An error in a walk's last second is printed but the walk still ends "OK".** The walk script has already said it passed and asked to close. If something throws in the instants while the browsers close, the error is printed but the result stays "passed". Harm: an error line to read. The pictures and checks were already finished. This one does not fit "only a slow, failed or repeated run" exactly; the host should check it against that wording.
5. **A unit file or install refused after the PC slept leaves its place held.** If the PC sleeps for over a minute at the exact moment a light job books, the job is refused but its place stays counted for up to 14 minutes. Harm: a heavy check waits up to 14 minutes longer.
6. **Windows refuses a file delete at the moment a walk exits.** The walk's places stay booked for 15 minutes. Harm: other walks may wait up to 15 minutes.

For items 2 and 3 the failure lasts minutes, not "one exact moment", so they fit reading (a) only loosely. They are rarer than the others, not commoner; the host should decide whether that fits.

## 3. His two questions

### Question 1 — when the PC's shared record is busy, should a walk wait or go ahead uncounted?

**When it happens.** A chat starts a walk at a moment when the shared record of who is using the PC cannot be written for about 4 seconds. Windows was once seen refusing a file delete there for 2.65 seconds, so 4 seconds is plausible a few times a month.

**Example.** Chat A (a walker) starts a walk. The record is stuck for 4 seconds. Today the walk prints "Running walk uncounted: PC record busy" and opens its browsers with no booking. Ten minutes later chat B (a builder) starts the full unit tests on your PC. Nothing shows a walk is running, so the tests start beside it. The walk runs slower and a picture may be caught mid-change; the test run may fail falsely.

**The choices.**
- **A — a walk never runs uncounted.** Busy record: it waits. Broken record: it is refused within seconds with the reason. Cost: if the record is ever broken, no walk can start on your PC until a chat repairs it. Build work: about 1 hour; three existing tests change.
- **B (recommended) — a walk waits while the record is only busy; it still goes ahead with a warning if the record is truly broken.** This is how it worked before this build, and the broken-record case is what you were already told under your ruling of 13 Dec. Cost: with a stuck record a walk waits, saying so each minute, for up to two hours. Build work: about half an hour; no existing test changes.
- **C — leave it.** It goes on the rare list. No build work.

### Question 2 — may a build go ahead while a heavy check is queued behind a walk?

**When it happens.** Only when a heavy check runs on your PC and not on GitHub, and a walk is already running: perhaps a few times a week.

**Example.** Chat A (a walker) is 5 minutes into a 25-minute walk. Chat B (a builder) starts the full unit tests on your PC; they wait for the walk. Chat C (another builder) runs a one-minute build. Today chat C's build waits too, showing "waiting for … live heavy process" each minute, until the walk ends and then the unit tests end: about 30 minutes for a one-minute job. Your ruling says short light jobs never queue behind a walk; here one does, one step removed.

**The choices.**
- **A (recommended) — keep it as built.** Once a heavy check is queued, nothing new starts until it has run. Cost: the wait in the example. Build work: none; one line in the report and the shipping steps.
- **B — let builds, single unit files and installs through while a walk is still holding the heavy check back.** The heavy check could not start then anyway, so it is delayed by at most one short job. Cost: about 1–2 hours of work in the most delicate part of the booking code, where the last seven rounds found their timing faults, with only one read round left to check it. Two pinned tests change.

I recommend A now. B can be a small job of its own after go-live if the wait proves a nuisance.

## 4. Design cuts

**Cut 1 — one protected start for every heavy command.** A new exported `startProtected(start, lock, holderPid)` in `gatelock.mjs`: refuse if stopping, write the "starting" line, start, write the number, stop the command if the number cannot be written. `runOne`, `exec` and the test runner's own build all use it.
- Closes: Astra 6 and Astra 2. Removes the sequence written twice today. A future launcher cannot forget the protection.
- Risk: it touches the code the P6 F tests pin; those tests are the net.
- Size: about 30 lines.

**Cut 2 — one ending for a launcher's hold.** A new `endHold(passed, note)`: runs once, stops the heartbeat, releases, and prints "released" only if the release happened, otherwise "not released — check status". The normal end of `exec`, the end of `run` and the interrupt all call it. An interrupted run is never recorded as passed.
- Closes: Astra 9 / Fable 8, and the double-release ordering behind Astra 2.
- Risk: low. Size: about 15 lines.

**Cut 3 — the interrupt confirms by the real clock.** No timer is set before the blocking kill; after it, the handler polls a "closed" flag against `performance.now()` for up to 2 seconds.
- Closes: Fable 2. Size: about 8 lines.

**Considered and declined.**
- A short separate lock around every change of the heavy lock (Astra 1's fix): a new lock around the lock is a new source of the same kind of fault.
- A second shutdown timer (Astra 5), live-owner records for light jobs (Astra 8), a shared crash state (Astra 4): each adds a mechanism to close a fault on the rare list.
- Dropping the test runner's own heavy route (`startHeavy`) so a bare heavy run is refused with the `exec` line: a true cut, but plan R2 names that route, G1 and other tests pin it, and it changes what hookless Astra runs do. Too big for one read round; worth a later job.

## 5. The work order for the builder

Test-first throughout. The readers' tests are verbatim in `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/repro-440-pc-fixes-append.mjs.txt` and `repro-440-guard-append.mjs.txt`. The stop rule stands: any existing test not named below that goes red comes to the planner before it is touched. From reading, I expect none.

**Piece 1 — the launcher: one start, one ending, the real-clock interrupt (cuts 1–3).** File: `raptor-port/scripts/gatelock.mjs`.
1. Add module-level `stopping = false` and `ended = false`, and hold the heartbeat's stop at module level.
2. Add and export `startProtected(start, lock = LOCK, holderPid = process.pid)`:
   - if `stopping`, return `{ refused: 'stopping' }`;
   - if `noteChild({ pid: 'starting' }, lock, holderPid) === false`, return `{ refused: 'unprotected' }`;
   - `const p = start()`; `recorded = noteChild(p, lock, holderPid) !== false`; if not recorded, `stopTree(p)`;
   - return `{ p, recorded }`. A stand-in child with no number still counts as recorded, as today.
3. `runOne`: check `stopping` first and resolve 1 before opening the log file. Then use `startProtected(() => child = spawn(…))`. Keep the "nothing ran" log line and the `unprotected` flag exactly as now.
4. `exec`: the same, keeping both of its error messages.
5. `runAll`: `if (stopping) break` before each gate; `passed = bad === 0 && !stopping`; the `finally` calls `endHold(passed, …)`. On success print nothing new; print only the "not released" line.
6. Add `endHold(passed, note)`: return if `ended`; set it; stop the beat; `ok = releaseIfMine(LOCK, process.pid, passed)`. For `exec`, print exactly today's `gatelock: released (the command exited N)` when `ok`. Otherwise print `gatelock: not released (the command exited N) — the lock is no longer this run's, or its command still shows as running. Check: node scripts/gatelock.mjs status`. The command's own exit code is kept.
7. `releaseOnSignal`'s handler:
   - set `stopping = true`; take `p = child`;
   - `closed` is true at once if `p` has no number or has already ended; otherwise `p.once('close', () => closed = true)`;
   - call `stopTree(p)`;
   - `const until = performance.now() + 2000; while (!closed && performance.now() < until) await sleep(25)`;
   - not closed: today's "did not stop; keeping the lock" line and `process.exit(130)`;
   - closed: `endHold(false, …)`, then `process.exit(130)`.
8. Correct the two "ALWAYS release" header lines (17 and 23) to: releases when the command has ended; an interrupt releases only once the command is confirmed stopped.
- **Failing tests to add:** `Blind 2`, `Blind 9` (with its `blindLauncher` helper) and `READ 2`, all as written. I traced each against this design and they should pass. READ 2's 600 ms kill delay is inside the 2-second wait.
- **Existing tests that must stay green unchanged:** P6 F1, F2, F3, F3b, F3c, F5, F6, F8; P7 G1, G3; `a holder stops beating after its ceiling…`. No test in the files I searched matches "gatelock: released" or "did not stop", so no assertion changes.
- **Mid-build check: yes.** Pieces 2 and 6 depend on it and it rewrites the interrupt path.

**Piece 2 — the test runner's own build is registered.** File: `raptor-port/scripts/pc-places.mjs`. Depends on piece 1.
1. Import `startProtected` from `./gatelock.mjs`.
2. `startHeavy` returns its finish function with the lock attached: `Object.assign(passed => {…}, { lock })`.
3. `runNode(file, args, env, heavy)`: with `heavy`, start through `startProtected(start, heavy.lock, process.pid)`. Refused: reject with "Could not protect the heavy build; nothing ran." Not recorded: resolve 1 once the child closes. Without `heavy`: exactly as now.
4. `build(env, args, heavy)` passes `heavy` to both phases.
5. `setupBrowser`: when it took its own hold, `heavy = { lock: finish.lock }` and call `(deps.build ?? build)(env, [], heavy)`. Inside an outer `exec`, and in `main()`, nothing changes.
- **Failing tests to add:** `Blind 6 register heavy browser build phase 1` and `phase 2`, as written.
- **Existing tests:** every `setupBrowser` test passes its own `build` stand-in and is untouched.
- **Mid-build check: no.** Small, and it only uses piece 1's helper.

**Piece 3 — a direct browser joins its own walk.** File: `raptor-port/scripts/pc-places.mjs`, `bookWalk`.
1. A new group gets `reserved: port`.
2. Replace `if (group.port !== port)` with: when `port !== undefined`, refuse (as now, same message) only if `group.reserved !== undefined && group.reserved !== port`; otherwise set `group.reserved = port`. `group.port` itself is not changed.
- **Failing tests to add:** `Blind 7` as written, plus two the builder writes:
  - the reverse order — `bookWalk(pc)` first, then `launchWalk('http://localhost:4600', …)` — one booking, two places used;
  - the true clash — ports 4600 then 4601 — still refused with "Use one reserved preview port for the group."
- **Existing tests:** none asserts that message. The child path (`childBrowser`'s own port check) is not changed.
- **Mid-build check: no.**

**Piece 4 — a walk waits on a busy record (question 1, choice B).** File: `raptor-port/scripts/pc-places.mjs`, `book`. Build it on his answer B or the host's call (§7). On C, drop the piece. On A, come back to me for the three tests that change.
1. `const counted = job.type !== 'light'`.
2. The busy-writer fallback only for light jobs: `if (ticket.writer && failures >= 3 && !counted) …`.
3. Busy rounds do not count toward the abort for a counted job: `failures = ticket.problem && !(ticket.writer && counted) ? failures + 1 : 0`.
4. Make sure the wait is still named each minute as "PC record busy". The two-hour end stays.
- **Failing test to add:** `READ 1`, as written.
- **Existing tests that stay:** `R5 1 … a stranded writer cannot trap the build` (a light job, still UNCOUNTED); the "few places" case near line 1849 (sharing errors, the catch branch, untouched); `Fix2 2 paused writer bounds…`; `Fix4 2 local opens while writer busy…`.
- **Mid-build check: no.**

**Piece 5 — the guard refuses the key set by `export` or `env`.** File: `.claude/hooks/push-guard.mjs`, `steps()`.
1. Where `assignment(w)` matches and the name is `RAPTOR_GATE_HOLDER`, push a step with `typedKey: true`; do not `continue`.
2. In the bash loop, skip a leading `env` word before testing the `NAME=` words.
3. Delete the false comment at about line 471 ("Counted commands re-read FULL's bookings…").
- **Failing tests to add:** `READ 4` as written. From `Blind 3` keep only `export KEY; npm run build`, `env KEY npm run build` and the two echo negatives. Do not adopt its three standalone cases (§7).
- **Existing tests:** guard lines 95–146 stay green.
- **Mid-build check: no.** The host may drop this piece if the round must shrink; plan lines 21 and 202 already list the forged number as accepted.

**Piece 6 — the two cheap promised tests.** File: `raptor-port/scripts/pc-fixes.test.mjs`.
1. Add Fable's row to the P4 D1 table: `['2b a dead launcher caught at "starting"', …, 'WAIT']`. It should pass today.
2. In `Fix4 1 a surviving shared browser hold cannot queue a build`, change `/shared/i` to `/Cannot confirm a heavy run/`. It should pass today, and plan part D already lists this assertion change.
- **Mid-build check: no.**

**Rough size:** piece 1 about 1½ hours; pieces 2–6 about 2 hours together; then the one read round and the PC check.

## 6. Missing tests and out-of-date instructions

**In this round**
- The D1 "starting with a dead launcher" row and the `/shared/i` assertion (piece 6).
- G4's gap, closed by piece 5.
- `gatelock.mjs` header lines 17 and 23 (piece 1) and the guard's false comment (piece 5).
- The two `gates-and-deploy.md` passages Astra names — the manual checks command that "confirms ownership and registers itself", and the interrupt paragraph that says a release always follows. The host writes these. Lines moved when `main` came in, so find them by content.

**Accepted, with where each is covered**
- B5's 14 min 50 s allowance: it is rare-list item 2. The host amends plan part E to "shutdown starts at the first minute check at or after 14 minutes".
- B6's child refusal at the boundary: the same check is already tested both sides for a local opening.
- C12 with both groups closed: C1 covers the path.
- The crash-during-finish order: rare-list item 4.
- D1's guard column: the guard's main answers are pinned in its own file.
- D3 with a real `exec`, F4 with a real kill, F7's real launcher-to-Vitest route, G1's bare full unit run: all already steps of the PC check.
- E1/E2's 50 ms bound: a timing assertion that would flake on a loaded PC.

**Tidiness notes:** filed, not fixed, except the two comment corrections above and the duplicate start sequence that cut 1 removes.

## 7. What I think the host or the readers got wrong

- **Astra's severities.** Four are marked critical. Under D4184 only Astra 6 of those is worth fixing, and only because it is cheap. Astra 1, 5 and 8 each need an injected interleaving or 14–15 minutes of continuous failure.
- **Astra 4's fix would add a normal-use fault.** Closing browsers commonly makes a script's leftover waiting steps throw. "A crash always wins" would turn those into failed walks. Before `finishWalk` existed, the same scripts exited 0 in this situation. Leave it.
- **Astra 2's stated harm is overstated.** The extra gate runs with the lock correctly kept, so nothing runs beside it. The harm is a wasted run and a PC held longer. Still a fix, because it happens on every interrupt.
- **Astra 3's standalone cases are not faults.** A variable set in one tool call does not survive to the next, in either shell, so a bare assignment alone does nothing. Only the same-command forms matter.
- **Astra 7 is under-ranked.** It is a deterministic failure for every older mixed script with a numbered port, not an edge case.
- **Fable 1 may not need his answer for choice B.** B only restores the behaviour before this build and moves toward his ruling. What stays uncounted (a truly broken record) is what he was already told on 13 Dec. Only choice A, never uncounted, is a new product choice. The host could build B now and put the question as "B is built; do you want A?".
- **Fable 2's two-hour consequence** needs Windows to reuse a process number. The common outcome is only a wrong message and a lock the next heavy run clears. Still worth the eight lines.
- **The repro sheet is right that 15 of 15 fail for the reader's reason.** I agree with its caution that this says nothing about frequency. Blind 1, 5, 5b and 8 are the ones whose set-up cannot arise without injection or a long outside failure.

Changes: none. No file edited, no commit, no test run.
Rulings: none this session.
