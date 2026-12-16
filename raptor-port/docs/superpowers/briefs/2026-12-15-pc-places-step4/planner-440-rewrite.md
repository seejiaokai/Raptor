# [PC-PLACES] step 4 — the planner's one bounded rewrite after Astra's and a fresh Opus's challenges (chat 440, 16 Dec 26)

Saved verbatim from the same Fable planner's second hand-back by script. Inputs: `planner-440-judgement.md`, `plan-read-440-astra.md`, `plan-read-440-opus.md`. This is the work order the builder follows.

Model: Fable 5.2, the same planner. This is the one bounded rewrite. I changed no file and ran no test. I read both challenges whole and checked each claim I act on against the code; where I could not check something, it says so.

Checked in the code this round:
- **Opus D1 is real.** `childAlive` reads the last numeric `child-pid:` line, and `release` with a process number refuses while that number is alive (`gatelock.mjs` 93–97, 214–217). My old piece 2 would leave an ended build's number as the last line for the whole suite.
- **`stopTree` can signal an ended command.** It tests only `p.exitCode === null` (line 442); a command ended by a signal has a null exit code.
- **`claimPort`'s ownership check runs only at the first booking** (`pc-record.mjs` 184–195).
- **The catch branch of `book` goes straight to the uncounted fallback** (`pc-places.mjs` 371–374).
- **The guard refuses a build at once while any other chat's heavy lock is live**, draining included (`push-guard.mjs`, `lockVerdict`).

Not checked: Playwright's exact error name and text for a closed browser (piece 2 relies on it; the PC check confirms it, and a wrong guess fails safe).

## 1. Revised verdict table

| Finding | First verdict | Now | Reason for the change, or why it stands |
|---|---|---|---|
| Astra 1 | ACCEPT | ACCEPT | Both readers agree. |
| Astra 5 | ACCEPT | ACCEPT, reworded | Needs a handover almost a minute late and 14 minutes of failed record writes. The list now says "minutes of failure", not "an instant". |
| Astra 5b | ACCEPT | **FIX (changed)** | Two lines: check the old deadline before renewing. It makes "use needs a confirmation under 14 minutes" hold in one direction only, as plan B5 already promises. |
| Astra 6 | FIX | **ACCEPT (changed)** | Opus D1 is right: registering the build leaves a dead number on the lock for the whole suite, and a reused number then holds the PC for up to two hours with no forced release. That is likelier and worse than the fault. Astra 6 itself fits reading (a): a runner killed in the build's one minute. Old piece 2 is dropped. |
| Astra 8 | ACCEPT | ACCEPT, reworded | Needs a light job running over 15 minutes and 15 minutes of failed writes. The list now says the overlap lasts until the install ends. |
| Astra 2 | FIX | FIX | Unchanged. |
| Astra 4 | ACCEPT | **FIX (changed)** | Both readers are right: a false pass is outside reading (a)'s harm. Narrow fail-safe fix, piece 2. |
| Astra 7 | FIX | FIX, **redesigned** | My two-field fix adopted a port unchecked in the direct-first order. Piece 3 now verifies ownership before any adoption. |
| Astra 3 / Fable 5 | FIX (narrow) | FIX (narrow) | The step must keep its full parsed fields (Astra's point), or the guard's own check throws and lets the command through. |
| Astra 9 / Fable 8 | FIX | FIX, widened | Also covers a thrown lock removal. |
| Fable 1 | HIS TO DECIDE | **B built as the agents' call; only A goes to him (changed)** | B moves toward his ruling. B is rebuilt to match its words. Choice C is dropped: it contradicts D4184. |
| Fable 2 | FIX | FIX | Unchanged. |
| Fable 3 | HIS TO DECIDE | HIS TO DECIDE | Three costs added to the question. |
| Fable 4 | ACCEPT | ACCEPT | Both agree. |
| Fable 6 | ACCEPT | ACCEPT, **once proved** | The host runs the test in piece 7 on a scratch copy first, as it did for the other 15. |
| Missing promised tests | two added | **five added, one PC-check step, two out (changed)** | See piece 7 and §5. |

## 2. The very-rare list for him

None of these can touch the app or its data.

1. **Two chats clear the same dead check in the same split second.** A third chat looking at that instant can see the PC as free and start beside a running check. Harm: one slow or falsely failed run, repeated.
2. **A walk's booking runs out while it is still closing.** This needs two things together: the booking was confirmed almost a minute late, and the PC's shared record could not be written at any minute for 14 minutes in a row. That is a failure lasting minutes, not an unlucky instant. Harm: a heavy check can start during the seconds, or tens of seconds, the browsers take to close.
3. **A long install drops out of the count.** This needs an install or build running for over 15 minutes and the shared record failing every minute of those 15. A heavy check can then start beside it and both run together until the install ends, possibly for minutes. Harm: a slow or falsely failed run, repeated.
4. **A bare browser-test run is killed during its first minute.** If a chat's direct several-file browser run is killed while it is still building, the build carries on for up to a minute with the PC showing as free. Harm: up to a minute of overlap.
5. **A unit file or install refused after the PC slept leaves its place held.** Harm: a heavy check waits up to 14 minutes longer.
6. **Windows refuses a file delete at the moment a walk exits.** The walk's places stay booked for 15 minutes. Harm: other walks may wait.

The "error in a walk's last second still ends OK" item is off the list; it is fixed. Items 2 and 3 fit his "very rare" reading only loosely, and the wording above says so.

## 3. His questions (content; Astra rewords)

**Built regardless, as the agents' call.** A walk or browser test waits while the shared record is busy, however long, saying so each minute, up to the usual two hours. If Windows refuses the record's files outright, it waits up to a minute. Only after a full minute of continuous refusal, or when the record is unreadable in a way waiting cannot cure (a damaged file, or no permission), does it go ahead uncounted with the warning he was told about on 13 Dec.

**Question 1 — should a walk ever start uncounted?**
- **When:** only when the shared record is unusable for over a minute, or damaged. We have seen one 2.65-second refusal in testing. We do not know how often a longer one happens.
- **Example:** Chat A (a walker) starts a 20-minute walk while the record is damaged. It prints a warning and opens its browsers with no booking. Ten minutes later chat B (a builder) starts the full tests on the PC, sees no walk and runs beside it.
- **A — never.** The walk is refused with the reason until a chat repairs the record. Cost: no walk can start on his PC while the record is broken. About an hour more work; four existing test cases change.
- **Not A — keep what is built.** A walk goes ahead uncounted only after a full minute of failure, with the warning.
- **Recommendations differ.** Astra's reviewer recommends A: an invisible walk defeats the booking. I recommend keeping what is built: it matches the simple version he chose on 13 Dec, and A can stop every walk on a fault unrelated to the walk. It is his call.

**Question 2 — may short jobs start while a heavy check is queued behind a walk?**
- **When:** only when a heavy check runs on his PC, not on GitHub, while a walk is already running. With several chats this can happen on an ordinary day. We have no count.
- **Example:** Chat A has 20 minutes left in a walk. Chat B asks for the full tests, about 12 minutes; they wait for the walk. Chat C needs a one-minute build.
- **Today, three things can happen to chat C:**
  - through the usual guarded command, it is refused at once and told to retry after the heavy check;
  - started another way, it waits about 32 minutes;
  - if chat A itself needs that build to finish its walk (a live walk where a chat edits, rebuilds and looks again), all three wait on each other until the heavy check gives up at two hours.
- **A (recommended now) — keep it.** No work. The costs above stay, and it qualifies his rule that short jobs never queue behind a walk, so he should agree to it expressly.
- **B — let short jobs through while a walk still holds the heavy check back.**
  - It needs changes in two places: the booking system and the guard.
  - Up to four short jobs can be let in, and an install is not always short, so the heavy check can wait longer.
  - About 1–2 hours of work in the most delicate part of the booking code, with one read round left.
- Both readers and I recommend A for this release, with a count kept of how often the wait happens.

## 4. Revised work order

Test-first. The stop rule stands. About 6 hours of building (my first estimate was 3½), then the one read round and the PC check.

**Piece 1 — the launcher: one start, one ending, the real-clock interrupt.** File: `raptor-port/scripts/gatelock.mjs`.
1. Module-level `stopping`, `ended`, and the heartbeat's stop.
2. `startProtected(start)`, internal and not exported, for `runOne` and `exec` only:
   - refuse if `stopping`;
   - write "starting" and refuse if that fails;
   - start the command, write its number, and `stopTree` if the number cannot be written.
   - A stand-in child with no number counts as recorded, as today.
3. `runOne` checks `stopping` before opening its log. `runAll` breaks before each gate when `stopping`.
4. `endHold(passed, note)`:
   - runs once;
   - records success only if `passed && !stopping`, a condition inside `endHold` itself so no caller can get it wrong;
   - calls `releaseIfMine` inside `try/catch`;
   - released: `exec` prints today's exact "gatelock: released (the command exited N)" line;
   - refused: `gatelock: not released (the command exited N) — check: node scripts/gatelock.mjs status`;
   - thrown: `gatelock: release could not be confirmed (<reason>) — check status`. The command's own result is kept.
5. `exec` and `run`: after `endHold`, `process.exitCode = stopping ? 130 : code`.
6. The interrupt handler, all inside `try { … } finally { process.exit(130) }`:
   - set `stopping`;
   - `closed` is true at once if the command has no number or has ended; otherwise set it from the command's `close` event;
   - `stopTree`;
   - poll `closed` against `performance.now()` for up to 2 seconds, sleeping 25 ms between looks;
   - not closed: print "did not stop; keeping the lock" and do not release;
   - closed: `endHold(false)`.
7. `stopTree` acts only when `p.exitCode === null && p.signalCode === null`.
8. Header lines 17 and 23: "releases once the command has ended; an interrupt releases only when the command is confirmed stopped".
- **Failing tests to add:**
  - `Blind 2`, `Blind 9`, `READ 2`, as written;
  - new: an interrupted `exec` whose command exits 0 — exit 130, lock gone, no history entry;
  - new: the final lock removal throws (`rmSync` patched to EPERM) — the command's own exit code, no "gatelock: released", the "could not be confirmed" line.
- **Must stay green, unchanged:**
  - P6 F1–F8, P7 G1 and G3;
  - `S12 a killed waiting launcher…`;
  - the `exec` users near lines 123, 183 and 805 of `pc-fixes.test.mjs`;
  - `pc-record.test.ts` "passes the holder to every run child…";
  - the `exec` tests in `gatelock-expect.test.ts` and both in `gatelock-beat.test.ts`.
- **Mid-build check: yes.**

**Piece 2 — a crash during a walk's ending fails the walk.** Files: `raptor-port/scripts/pc-places.mjs` (`crashRoute`), `raptor-port/scripts/handpass/walk-late.mjs` (`finishWalk`).
1. In `crashRoute`, the own-listener test stays first and unchanged.
2. Then one narrow exception. If a live group is already ending, and the error is Playwright's own "closed" error (`name === 'TargetClosedError'`, or its message says the page, context or browser has been closed), print it with "(ignored: the walk was closing its browsers)" and return. Nothing else is excused.
3. Otherwise, before the existing `if (crashing) return`, set `failed = true` on every live group. The rest is as now.
4. `shutdown` already judges `passed` after the closes with `!group.failed`, so no pass is registered.
5. Export `walkCrashed = () => crashing`. `finishWalk` exits with `walkCrashed() ? (final || 1) : final`.
- **How it avoids false fails.** The only close-time error our own closing causes is Playwright rejecting a step that was still waiting on the browser we closed. That one error, only while we are closing, leaves the script's result alone. A thrown check, a timeout or any other error fails the walk. If Playwright names the error differently from my assumption, the outcome is a failed walk to repeat, never a false pass.
- **Failing tests to add:**
  - `Blind 4`, as written;
  - a twin with `Promise.reject(Error('late'))` during `finishWalk(0)`: exit 1, no pass;
  - a twin throwing an error named `TargetClosedError` during `finishWalk(0)`: exit 0, one pass, the error printed.
- **Must stay green, unchanged:** P3 C4, P3 C7 (exit 0 with an unconfirmed close), and all seven P3 C11 tests, including the second error and the own-listener ones.
- **PC-check step to add:** on real Chromium and WebKit, a walk that leaves a waiting step pending at `finishWalk(0)` exits 0, and a walk that throws during the closing exits 1.
- **Mid-build check: yes.** It changes what counts as a passed walk.

**Piece 3 — mixed openings, with the port's ownership checked every time.** Files: `raptor-port/scripts/pc-record.mjs`, `raptor-port/scripts/pc-places.mjs`.
1. `pc-record.mjs`: move `claimPort`'s numbered-port branch into an exported `ownedPort(base, port, t)`; `claimPort` calls it. No behaviour change.
2. `createPC`: add `ownsPort(port)`, calling `ownedPort` with this chat's session and branch. A thrown read counts as "not owned".
3. `bookWalk`, for an existing group, replacing the single `group.port !== port` test, before `enter`:
   - **No port asked** (a direct browser, or a starter wanting the automatic preview): always joins.
   - **Port P asked, group booked on P or has already adopted P:** joins.
   - **Port P asked, group booked on a different number or has adopted a different one:** refused as today, same message.
   - **Port P asked, group booked automatically, nothing adopted:** joins only if `pc.ownsPort(P)`, then remembers P as adopted. Otherwise `group.failed = true` and the refusal is "Check the port reservation for P".
4. The returned `preview`: when the group was booked on a numbered port, return that address without serving, as a child already gets. No second server starts on a port in use.
5. The child route is not changed. A child asking for a numbered port after an adoption is refused; a child asking for the automatic preview gets the owner's own build.
- **Failing tests to add:**
  - `Blind 7`, as written;
  - direct first, then the starter on a port this chat reserved: one booking, two places used;
  - the same with the port reserved by another session: refused with the reservation message;
  - the same with no reservation: refused;
  - numbered first, then a starter with no address, same process: joins, uses the numbered address, and its preview function is never called;
  - numbered group, then a child opening directly: joins;
  - an adopted P, then a different number: refused.
- **Existing test that changes (stop rule, named):** `R5 7 caught refusal invalidates success — wrong port`. Give it `WALK_BROWSERS=2` and require `/port reservation/`. With one place it could pass on an unrelated "no room" refusal, which is Astra's point.
- **Must stay green, unchanged:** `S6 mixed preview group refuses the second address`, `R5 preview an automatic child reuses the owner's separately served port`, `R5 7 a refused child port…`.
- **Mid-build check: yes.** A mistake here means pictures of the wrong build.

**Piece 4 — a walk waits on record trouble.** File: `raptor-port/scripts/pc-places.mjs`, `book`.
1. `counted = job.type !== 'light'`; `temporary = e => e.code === 'EBUSY' || e.code === 'EPERM'`.
2. Busy writer: the fallback for light jobs only. For counted jobs busy rounds do not count toward the abort; the wait is named each minute.
3. Catch branch, counted job, temporary error: remember when the unbroken run of such errors began, on `now()`. For the first minute, `ticket = admission(job) ?? { answer: 'WAIT', problem: 'PC record unavailable: ' + e.message }`, not counted toward the abort. After a minute, the existing fallback.
4. Any round without such an error clears the remembered start.
5. Everything else is as now: light jobs, a damaged record, EACCES.
- **Failing tests to add:**
  - `READ 1`, as written;
  - a walk under sharing errors that clear after two rounds is granted and counted, with no "uncounted" line;
  - the same lasting past a minute on the fake clock ends UNCOUNTED with the warning.
- **Existing test that changes (stop rule, named):** `R5 2 unreadable writer respects known capacity — few places`. Today it expects UNCOUNTED with 3 places at once. Keep the refusal on, advance the clock 61 seconds in its wait hook, and expect one wait, then UNCOUNTED with 3 places. The capacity check it pins is kept; only the minute's wait is new.
- **Must stay green, unchanged:**
  - `direct Chromium launches … fail open on broken storage` (a damaged file, not a sharing error);
  - both `Fix2 11 unavailable reservation` cases (EACCES);
  - `R5 1 … stranded writer cannot trap the build`;
  - the "test cap" and "full walk" cases of R5 2;
  - `Fix2 2`, `Fix4 2`.
- **Mid-build check: no.**

**Piece 5 — an overdue booking is not renewed.** File: `raptor-port/scripts/pc-places.mjs`, `startJob`'s timer. When `lost` is given and `time - confirmed >= EXPIRY - MINUTE`, stop and call `lost()` before trying `touch`. The check after `touch` stays.
- **Failing test to add:** `Blind 5b`, as written.
- **Must stay green, unchanged:** `P2 B5`, `P2 B6`, `Fix4 4 only the owner renews…`. I traced B5: same outcome.
- **Mid-build check: no.** `Blind 5` is not added; it is rare-list item 2.

**Piece 6 — the guard.** File: `.claude/hooks/push-guard.mjs`, `steps()`.
1. `const a = assignment(w)`; `keyed = a && a[0] === 'RAPTOR_GATE_HOLDER'`. Only when `a && !keyed` does it record the variable and `continue`.
2. A keyed step falls through to the one existing `out.push`, with all its fields, and `typedKey` true.
3. In the bash loop, skip a leading `env` word before the `NAME=` test.
4. Delete the false comment near line 471.
- **Failing tests to add:** `READ 4`; from `Blind 3` only `export KEY; npm run build`, `env KEY npm run build` and the two echo negatives.
- **Must stay green, unchanged:** guard lines 95–146.
- **Mid-build check: no.**

**Piece 7 — tests only, and the Fable 6 proof.** No code under test changes. Any of these that fails is a finding for the host, not something to adjust.
1. Fable 6's proof, run by the host on a scratch copy before the build starts:
   - a child process opens a stand-in browser and closes it;
   - removal of its own writer entry is refused (`rmdirSync` patched) until exit;
   - it calls `process.exit(0)`;
   - asserting the place is free straight after must fail today, with "Could not return place" printed and the place free after 16 minutes on the fake clock.
   - The result goes on the repro sheet. The test is not kept in the suite.
2. P4 D1 row 2b (Fable's line).
3. `Fix4 1`: `/shared/i` becomes `/Cannot confirm a heavy run/`.
4. B6: the existing child test repeated at exactly 14 minutes, refused.
5. C12: two groups, both closed, then exit: both returned, two passes.
6. D1's guard column, four cases in `push-guard.test.mjs`: draining with an inherited number; "starting" with a dead launcher; an old lock with a live command; unreadable with an inherited number.
7. PC-check step added to the host's list: a bare full unit run started while an `exec` run is live waits behind it (G1's missing half).
- **Mid-build check: no.**

**Docs with this round (the host):** the two `gates-and-deploy.md` passages; plan part E gains "shutdown starts at the first minute check at or after 14 minutes; an overdue booking is not renewed", "the test runner's own build is not registered (accepted, rare list 4)" and "the heavy run only stops, never registers, a direct build".

## 5. Reader points I reject, and why

- **Astra: restore a separate shutdown deadline for Astra 5.** It needs two independent outside failures, and the fix is a second timer on every walk's driver. I take the two-line half (5b) and list the rest for him.
- **Astra: live-owner protection for light jobs (Astra 8).** Two existing tests (`D4020 one minute touches…`, `Fix4 3 a stopped contended build…`) require a ticket to expire while its process is alive. Telling a working job from a stopped one therefore needs the slow start-time query. The case goes on the list he sees, with its real length stated; that is the "put it to him" Astra offers as the alternative.
- **Astra: keep old piece 2 and add the process group and clean-up.** Opus D1 holds in the code, and the extra work makes the piece bigger while the two-hour block remains. **Opus's marker alternative** changes `childAlive`, which `release`, the guard and admission share, for a fault that fits the rare list. Dropped.
- **Astra: put all three Question 1 choices to him.** B only moves toward his ruling; C is not open under D4184. Only A is a new choice. Astra's recommendation of A is carried into the question beside mine.
- **Astra: three explicit kinds of port request; Opus: a marker from `launchWalk`.** Not needed. A request with no port always joins and reuses a numbered group's address; only a numbered request is checked. Same outcomes, less state.
- **Astra: F7's real combination and E1/E2's timing bound.** F7 needs the owner file made unreadable during a real run, which only an injected fault can do, so it stays simulated. A wall-clock bound flakes on a loaded PC, as Astra's own note says. Both out.
- **My count of 21 mixed scripts** (Opus 19): Astra is right that importing a starter does not prove a script uses both routes. Astra confirmed one real case, the Tracker palette walk. The fix does not depend on the count.
- **Astra's note on who builds:** the host has settled it (D4070); nothing for me.

Changes: none. No file edited, no commit, no test run.
Rulings: none this session.
