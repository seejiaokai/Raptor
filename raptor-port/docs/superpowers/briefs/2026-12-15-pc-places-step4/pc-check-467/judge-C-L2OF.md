# Chat 467 - the PC check judged, group C (L2, O1, F1): a fresh Opus (high), read only (18 Dec 26). Brief: judge-brief.md

# Judge C — L2, O1, F1 (chat 467). Read only; no file written; only condense.mjs, grep, sed, cat, cut, ls, wc run.

**Overall: all 15 attempts MATCH the plan's EXPECTED.** No case DIFFERS, and no behaviour fault is suspected. Every CASE-END reads "clean". There are wording findings, listed at the end and kept separate from behaviour. The steps the plan left out on purpose (L2's thirteen builds, of which one was sent; F1(d)'s forced release after 3 min) are not counted as missing.

## L2-bash-115438: MATCHES
- **One owner from a's first tick to b's last.** lock.jsonl shows `checks-lock` without a break from 11:54:41.156 to 11:55:41.360. watch.jsonl has no `.released-` or `.taking-` name between "a START" (41.286) and "b END" (11:55:41.359). Between a END (11.289) and b START (11.345) the gap was 56 ms. All 30 status samples carry `started 1797508481134`.
- **Nothing started before b ended.** The light history shows the unit file started at 1797508541840 (11:55:41.840) and the build at 542030. The walk was GRANTED at 11:55:42.205 and OPEN at 44.030. The second heavy started at 11:55:53.570.
- **Each waiter names the holder.** The walk, unit file and gap build each printed `WAIT — … waiting for pcB — two checks (live heavy process, last beat 0 min ago)`.
- **Second exec's waiting line.** It printed the expected line exactly.
- **The long dash** came through Git Bash intact in the owner name.
- Deciding lines:
  - `chain.txt 11:55:41.377Z out gatelock: released (the command exited 0)`
  - `second.txt 11:54:53.388Z out gatelock: waiting — held by pcB — two checks (last sign of life 0 min ago)`
  - `walk.txt 11:55:42.205Z err GRANTED 1 places, port 4600`
- RECORD: the second heavy started 60 s after its first try (53.388 → 53.570 one minute later). That is its 30-second re-check cadence: the lights drained at about 46.2 and it started about 7 s after that.

## L2-ps-115604: MATCHES
- Run through PowerShell. One lock from 11:56:07.454 to 11:57:07.640. All 30 status samples carry `started 1797508567432`. The a→b gap was 53 ms. The long dash survived.
- Deciding line: `chain.txt 11:57:07.646Z out gatelock: released (the command exited 0)`

## L2-fail-115716: MATCHES
- "mustnotrun" never started: events.log holds only the "failed" START and END. The command exited 7. No heavy-history file exists.
- Deciding lines:
  - `fail.txt 11:57:26.961Z out gatelock: released (the command exited 7)`
  - `fail.txt 11:57:26.973Z EXIT 7`

## L2-real-115735: MATCHES
- There was no wait line. Only one `.taking-` appeared, so no second lock was taken. Light stayed at 0 in every status sample, and the record holds no light history, so the build ran inside the heavy run, uncounted. The command exited 0.
- Deciding lines:
  - `status-plus-5.txt 11:57:43.010Z out places: 0 held, 12 free, 2 held back · light: 0/4 · browser tests: 0/8`
  - `real.txt 11:57:45.835Z out gatelock: released (the command exited 0)`

## O1-a-115801: MATCHES
- **Walk, unit file and install waited** for the whole 2-minute hold.
  - Wait lines came at the start and then each minute: walk at 11:58:04.179, 11:59:04.628 and 12:00:05.256; install and unit file at the same rhythm.
  - At the 2-minute mark (12:00:08.550) the walk, unit file and install processes (33636, 17500, 41136) were still alive and none had been let through.
  - None of the three stopped on "unreadable owner"; grep finds no "unreadable" or "Cannot verify" in O1 or L2.
- **The build continued and was counted.** It printed `Cannot confirm a heavy run by main — old hand hold. Continuing the build.` and appears in the light history (`"kind":"build","started":1797508684334`). Status at 11:58:04.372 showed `light:["build"]`.
- **The new exec waited** until after the old hold ended.
- **Release by the new checkout was refused** with exit 1.
- **Beat, then release by the old checkout,** let every waiter go: the walk was GRANTED at 12:00:09.364, and install and unit file exited 0 at 12:00:10.3.
- The old owner file has no `manual-id:` line, which confirms the plan-text slip already noted in Fable's §3.
- Deciding lines:
  - `new-release.txt 12:00:08.987Z out gatelock: not released — held by main — old hand hold in another session. Use --force only if its work has ended.` (exit 1)
  - `old-release.txt 12:00:09.221Z out gatelock: released`
- RECORD: the new exec started only at 12:00:33.86. That is 24.6 s after the lock was freed and 20.7 s after the walk closed, because a waiting heavy re-checks every 30 s (gatelock.mjs 347 and 390).

## O1-b-120045: MATCHES
- All four kinds waited, the build too. Each named `main — old exec (live heavy process, last beat 0 min ago)` at about 12:00:48.9–49.5.
- None was let in before the old run released at 12:01:13.275. The walk was GRANTED at 12:01:14.225.
- Deciding line: `build.txt 12:00:48.931Z err WAIT — build waiting for main — old exec (live heavy process, last beat 0 min ago)`

## O1-c-120127: MATCHES (the accepted overlap)
- The old checkout's heavy started inside the walk's open window, as the plan accepts (D4020). The walk was not failed: it exited 0, and its lateness entry reads `late:false`.
- New status, RECORD: `held by main — old heavy … (0 min) — finish time unknown` / `places: 1 held, 11 free …` / `1 — pcc460-A (trial-A) walk walk.mjs · port 4600`.
- Deciding lines:
  - `TIMELINE 12:01:31.478Z walk5 OPEN`
  - `12:01:31.778Z oldheavy START`
  - `12:02:06.731Z walk5 CLOSED`

## O1-d-120215: MATCHES
- The old checkout's build was counted in the new light count: status showed `light: 1/4` and `light work now: 1 — build (pcc460-C)`.
- The new heavy took the lock with "waiting: drain" and printed `Waiting for browsers and light jobs to finish.`
- It started at 12:02:24.059, after the old build's light entry ended at 1797508943650 (12:02:23.650).
- Old messages, RECORD: the old build printed nothing about the scheduler.
- Deciding lines:
  - `new-heavy.txt 12:02:22.976Z out Waiting for browsers and light jobs to finish.`
  - `TIMELINE 12:02:24.059Z new-heavy START`

## F1-a-120234 (the record path is a file): MATCHES
- **Status** gave `Cannot read PC bookings: ENOTDIR … mkdir '…\record\writer.lock…'`. The JSON form says `"free":null`; it never shows a count.
- **The build** warned (`Running build uncounted: ENOTDIR…` at 12:02:37.814 and again at 41.554, from two different processes) and exited 0.
- **The heavy** held the folder for about 65 ms (12:02:42.897 to 42.962), during which it never started. It then renamed the folder aside and exited 1. No START and no heavy history.
- **The walk** ran uncounted at once: the warning came 0.78 s after REQUEST, then OPEN, and exit 0.
- Deciding line: `heavy.txt 12:02:42.966Z err ENOTDIR: not a directory, mkdir '…\record\writer.lock.10448-…'` then `EXIT 1`.

## F1-b1-120257 (broken JSON) and F1-b2-120320 (wrong shape): both MATCH
- Status printed `Cannot read PC bookings: Unexpected token 'b'…` and `…: Invalid place record` respectively, with `free:null` in the JSON form.
- The walk ran uncounted at once, about 1.27 s after REQUEST.
- The build warned twice and exited 0.
- The heavy exited 1 with no START, and the lock was renamed aside within about 120 ms.
- places.json was left as damaged, not overwritten.
- Deciding lines:
  - `b1 heavy.txt 12:03:12.787Z err Unexpected token 'b', "{"tickets": [ broken" is not valid JSON` then `EXIT 1`
  - `b2 heavy.txt 12:03:35.992Z err Invalid place record` then `EXIT 1`

## F1-c-120344 (lock folder with no owner file, 11 s old): MATCHES
- **The build** read the owner file 12 times from 57.903 to 58.402 (about 500 ms), then went on. It was counted in the light history and exited 0.
- **The walk** failed at 12:04:05.729, about 3.2 s after REQUEST, with the expected sentence; exit 1.
- **The unit file** failed at 12:04:10.071 after 4 re-reads, with the expected sentence; exit 1.
- **The install** failed at 12:04:13.796 with the expected sentence; exit 1.
- **Release** removed the empty folder: `empty.txt 12:04:13.919Z out gatelock: released`, and the folder listing afterwards has no checks-lock.
- Deciding line: `unit.txt 12:04:10.071Z err Error: Cannot verify unreadable heavy owner. Check the heavy owner and retry.`

## F1-d-120422 (a live "starting" hold, launcher killed): MATCHES
- The saved owner file ends `child-pid: starting`.
- **The build waited** while the 25-second command ran and after it: the command ended at 12:04:50.402, and the build was still waiting until the harness stopped it at 56.654.
- **Plain release and early --force were both refused** with exit 1.
- **Status after the command ended** still read held, `child-pid: starting (1 min)`.
- Deciding lines:
  - `plain.txt 12:04:28.290Z out gatelock: not released — still running — trial-A — starting`
  - `early.txt 12:04:28.367Z out gatelock: not released — still running — trial-A — starting` (this one is `release --force`)
- The lock is left in the case folder, as LEAN intends.

## F1-e-120505 (dead holder and child numbers): MATCHES
- The walk went at once: REQUEST 12:05:09.729, GRANTED 09.865, after `Heavy hold is gone. Ignoring it.` printed three times.
- The next exec broke the dead lock (renamed `.broken-63196-…`) and ran.
- Deciding line: `next.txt 12:05:13.812Z out gatelock: broke a lock whose run ended without releasing it — pcB — dead`

## F1-f-120525 (owner file held open; a window inside the lock folder): MATCHES, RECORD items listed
- **During the 10-second file hold** (LOCKED 28.250, UNLOCKED 38.268):
  - the build read the owner file 12 times, went on and was counted;
  - the walk failed at 12:05:32.091 and the unit file at 32.733, each with `Cannot verify unreadable heavy owner…`, exit 1, while a live heavy ("holder") was really running.
  - The plan makes these RECORD only, but the host may want to note them: a 10-second sharing lock fails walks and unit files in about 3.2 s.
- **The holder's own release:** `holder.txt 12:06:12.920Z err gatelock: release could not be confirmed (EBUSY … rename …checks-lock -> …released-46016-…) — check status`, then `EXIT 0`. The owner file was whole after it (owner-after-holder.txt).
- **Plain release from the case** (the window still inside the lock folder): `plain.txt 12:06:13.134Z err EBUSY: resource busy or locked, rename …`, then `EXIT 1`. The owner file was still whole (owner-after-release.txt). No lock was ever left without its owner file.
- **The next exec cleared it:** `next.txt 12:06:13.438Z out gatelock: broke a lock whose run ended without releasing it — pcB — holder`.

## Messages (A-S01's five points, by message type)
Unless noted, every message below was right on behaviour, its exit code agreed with what the files showed, and its advice was doable.

| Message | Started / waits / stopped / failed | Advice doable? | Exit, and the independent observation |
|---|---|---|---|
| `gatelock: waiting — held by X (last sign of life N min ago)` | waits | yes | process alive; lock owned by X |
| `WAIT — <kind> waiting for X [(live heavy process, last beat N min ago)]` | waits; repeats each minute | yes | ticks show no start |
| `gatelock: released (the command exited N)` | stopped | yes | exit N; lock renamed `.released-` |
| `gatelock: not released — held by X in another session. Use --force only if its work has ended.` | refused | yes | exit 1; lock whole |
| `gatelock: not released — still running — X` | refused | partly (see wording 6) | exit 1 |
| `Cannot confirm a heavy run by X. Continuing the build.` | continues | yes | counted |
| `Cannot read PC bookings: …` | warns | none needed | exit 0 |
| `Running <kind> uncounted: …` | continues | none needed | runs |
| `Heavy hold is gone. Ignoring it.` | continues | yes | granted at once |
| `gatelock: broke a lock whose run ended without releasing it — X` | breaks, then starts | yes | `.broken-` rename |
| `Cannot verify unreadable heavy owner. Check the heavy owner and retry.` | failed | weak (see wording 3) | exit 1 |
| `gatelock: release could not be confirmed (…) — check status` | release failed | yes | exit 0; lock whole |
| `Waiting for browsers and light jobs to finish.` | waits | yes | — |

## Wording findings (behaviour right, message weak). None is a fault.
1. **Repeated warnings for one event.**
   - "Cannot confirm a heavy run by main — old hand hold. Continuing the build." printed twice, 14 ms apart (O1-a build.txt 11:58:04.320 and .334). The heavy-lock check runs twice per booking (pc-places.mjs 228-245, called at 264 and 289).
   - "Heavy hold is gone. Ignoring it." printed three times (F1-e; gatelock.mjs 85).
   - "Cannot read heavy owner. ENOENT/EBUSY …" printed 12 times in about 500 ms for one build, which never then says it is continuing (F1-c, F1-f).
   - "Running build uncounted" printed twice for one build (F1-a, F1-b).
2. **Misleading unit-file failure.** Before the real reason, the test runner prints `No test files found, exiting with code 1 / filter: src/engine/keys.test.ts`, then a code excerpt with a stack (F1-c unit.txt 12:04:10.048; F1-f). A person would think the test path is wrong.
3. **The walk's failure looks like a crash.** It shows `InvalidBooking [Error] … at file:///…pc-places.mjs:927:13 { code: 'INVALID_BOOKING' } Node.js v24.21.0` (F1-c, F1-f). Its advice "Check the heavy owner and retry" names neither the lock folder nor `status` or `release`, although `release` was the fix in F1-c.
4. **The heavy's refusal on a damaged record is only the raw system error** (F1-a, b1, b2): no "gatelock:" prefix, no "nothing ran", no advice. The main catch prints just the error text (gatelock.mjs 551). The ENOTDIR text does not say that "record" is a file instead of a folder.
5. **Status wording.**
   - With a damaged record it prints the error, then a bare `free` (meaning the checks lock), with exit 0. A person could read that as "the PC is free".
   - A busy owner file is shown as `(no owner.txt)` while a real heavy runs (F1-f, 12:05:28.675; gatelock.mjs 56-60 turns any read error into that).
   - The held line repeats the owner file's raw lines, `child-pid: starting · child-pid: 61608 (0 min)`, so "(0 min)" reads as the child's age (gatelock.mjs 586). A 31-second hold shows "(1 min)".
6. **`release --force` refused early** gives the same words as a plain release, `still running — …`, even after the launcher was killed. It says neither why force was refused nor when it would work (gatelock.mjs 226).
7. **A waiting heavy says "waiting" once, then nothing.** In O1-a it was silent for 2 min 30 s (11:58:03.814 → 12:00:34.032), while the light jobs repeat their line each minute. The same idea also has two wordings: "last sign of life" and "live heavy process, last beat".
8. **F1-f holder:** exit 0 with "release could not be confirmed". The exit code is the command's own, so only the text tells the person the lock was left behind.
9. **Old messages, RECORD:** the new status relays the old hand hold's own line, "taken by hand: refresh it with `gatelock.mjs beat`…", which the new code no longer allows (O1-a).

## Summary
| Case | Verdict | Reason |
|---|---|---|
| L2-bash | MATCHES | one lock 11:54:41→11:55:41, `started` the same 30 times; all waiters after b END |
| L2-ps | MATCHES | the same through PowerShell; long dash intact |
| L2-fail | MATCHES | exit 7, b never ran, no heavy history |
| L2-real | MATCHES | no wait, no second lock, light 0/4, exit 0 |
| O1-a | MATCHES | waits each minute past 2 min; build counted; refusal "in another session", exit 1 |
| O1-b | MATCHES | all four waited, the build too |
| O1-c | MATCHES | accepted overlap; walk exit 0, not late |
| O1-d | MATCHES | old build in the light count; heavy started after it |
| F1-a | MATCHES | bookings error shown; build and walk uncounted; heavy exit 1, no lock left |
| F1-b1 | MATCHES | the same with broken JSON |
| F1-b2 | MATCHES | the same with "Invalid place record" |
| F1-c | MATCHES | build on after ~0.5 s; walk, unit, install failed after ~3.2 s; release removed the folder |
| F1-d | MATCHES | `starting` kept; build waited after the timer; release and early --force refused |
| F1-e | MATCHES | "Heavy hold is gone"; walk at once; next exec broke the lock |
| F1-f | MATCHES (RECORD) | "could not be confirmed", lock whole; plain release EBUSY exit 1; next exec cleared it; walk and unit failed during the 10-s file hold |
