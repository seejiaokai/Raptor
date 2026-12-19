# Chat 464 - a fresh Fable (extra thinking) rethinks the PC check harness after two failed read rounds (17 Dec 26)

FRESH DESIGN HELPER - REPORT ON THE PC-CHECK HARNESS
Thinking: extra (as set). Read only: I ran nothing and changed nothing, so every statement about run-time behaviour below is from reading and is untested.

Short names used below
PLAN  = D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md
RES   = same folder, pc-check-460-results.md
OLD   = D:/raptor-work/460/pc/run/s/      (the scripts that ran P0-H6)
RW    = D:/raptor-work/464/s/             (Astra's rewrites)
CODE  = D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/scripts/
TESTS = CODE/pc-fixes.test.mjs, and raptor-port/src/testing/gatelock-*.test.ts, pc-*.test.ts
R     = D:/raptor-work/460/pc/run

What I read: PLAN sections 0 and 5-8; RES; every file in OLD; the three first reads, the three fix notes and the three second reads in D:/raptor-work/464/; gatelock.mjs and pc-record.mjs whole; the relevant parts of pc-places.mjs and pc-browser.mjs; all test titles in TESTS and the bodies I cite; saved evidence of P0, G1-occ, H1, H3. I read the rewrites only at the points I cite.

=====================================================================
1. WHY THE PATCH LOOP IS NOT CONVERGING
=====================================================================

The numbers. Originals: 448 lines, 65 findings. Rewrites: 3,985 lines by line count (step-k 547 + helpers-k 756, step-dw 549 + helpers-dw 745, step-lof 996 + step-z1 392). Second read: of the 65, 42 fixed, 9 "fixed but broke something else", 14 still broken, and 47 new findings (K 23, D/W 11, L/O/F 13).

I sorted the 47 new findings by cause:
- 22 (47%) are judging logic: a verdict, a timing anchor, a sample treated as proof, or a deadline that fails a correct run. K: F G H I J K L M O Q R S. DW: 3 7 8 9 10. LOF: A B C I M.
- 8 (17%) are observation or clean-up living inside the acting script's control flow, so a thrown error or a failed press skips it. K: B D N P U W. DW: 11. LOF: D.
- 8 (17%) are three private harness layers that do not agree with each other. K: E. DW: 2. LOF: E F G H J L. Two of these are blocking: W4c versus Z1, and D1's seeded history rows.
- 3 are new, never-run machinery. K-A: the console launch re-written without "-ExecutionPolicy Bypass" (RW/helpers-k.mjs:609; the proven line is OLD/trial.mjs:131). DW-1: a diagnostics channel that does not exist under that name (RW/helpers-dw.mjs:9, 604) - the definite blocker. LOF-K: Node permission flags on the real-path status (RW/step-z1.mjs:60).
- 6 others: a sampled process family that loses orphans by construction (K-C, DW-5), an experiment differing from the plan (K-T, DW-4, DW-6), no enforced one-case-at-a-time (K-V).

Verdict on your suspicion.
(a) "The scripts judge everything automatically" - right, and it explains about half. Every PASS / FAULT / INCONCLUSIVE branch is something a reader must prove correct for every timing, and the fixes added more branches.
(b) "Many cases per script" - true of the originals, but the rewrites already run one case at a time in fresh folders. The bundling that hurts now is different: three separate helper layers (756, 745 and about 1,000 lines) with three evidence formats, so the closing step cannot read what the earlier ones wrote.

Three causes the suspicion does not name, and I think they matter more:
(c) Nothing has ever been executed. The builder and both readers were told to run nothing; the rewrites passed a syntax check only. P0-H6 worked because the scripts were 25-60 lines and each was run, seen and corrected. Reading finds faults at a roughly constant rate per line; multiplying the lines by nine, unrun, cannot converge. The missing step is a harness self-test on stand-in timers (the same kind of proof P0 did for the press helpers).
(d) The readiness bar is unbounded. The reader's brief asks for "anything that would make a pass look like a pass" and for every plan expectation not observed, against an evidence standard no script can meet (PLAN lines 97-103: a screenshot of each terminal at the deciding moment, complete process families, five message observations per command). Every read therefore ends with a "not observed" list and NOT READY.
(e) Precision beyond need. The plan's expectations are orders of events with wide margins (a job admitted during a 45-second run; ticks going on after the lock is free). The rewrites chased millisecond ordering between sampled sources, which is where the false-fault and inconclusive paths came from (K-G, K-J, K-M, K-Q, DW-3, LOF-C).

One trap all three versions and the plan share, which neither read caught. The plan's owner watcher (PLAN line 81, owner.txt read every 50 ms) and the rewrites' 50 ms owner sampling open a file inside the lock folder many times a second. The release is a rename of that folder with no retry (CODE/gatelock.mjs:248-249; failure text at :522). On Windows a folder cannot be renamed while a file inside it is open - the plan uses exactly that on purpose in F1(f) (PLAN lines 435-449). So the watcher itself can occasionally produce "release could not be confirmed", which the script would then report as a fault. I have not run this; the design below simply never opens anything inside the lock folder or the bookings record from the recorder.

=====================================================================
2. THE DESIGN
=====================================================================

Seven choices, and which second-read findings each removes.

C1. Scripts act and record; they never judge the scheduler. No PASS/FAULT text is computed. The host judges afterwards from raw, time-stamped evidence against the plan's EXPECTED text. A wrong judgement can then be corrected offline from the kept evidence, with no second PC run. The only decision a script makes is about itself: did my own preconditions happen (a "gate"), and is anything of mine still running.
   Removes K: F G H I J M Q R S. DW: 3 9 10. LOF: A B C I M.

C2. One always-on recorder per case, a separate process, started before the first action and stopped after the last. The acting script cannot freeze it or skip it.
   Removes K: D N P U. DW: first-read 4. LOF: first-read 5. Also the original frozen-watcher fault (OLD/trial.mjs:141-143 runs the press helper synchronously).

C3. The process record is "everything born on the PC since the case began", unfiltered, with the creation time Windows gives. No name filter, no family reconstruction. An orphan whose parent died between samples is still listed, because parentage is not needed to see it.
   Removes K: C O. DW: 5. LOF: E. Also DW-1: "no uncounted browser was launched" is read from this record, so the diagnostics-channel device is not built.

C4. One shared library, one evidence format, one small script per case or variant, a fresh folder per attempt, one run-wide "ACTIVE" marker.
   Removes K: E V W. DW: 2. LOF: F G H J L.

C5. Every wait has a deadline; every case has a watchdog; clean-up always runs and stops only what the script started, by verified process number plus creation time. Anything else left alive ends the case DIRTY, keeps the ACTIVE marker and stops the run for the host - which is what the plan wants for a surviving worker (PLAN lines 237-239).
   Removes K: B. DW: 11. LOF: D.

C6. Only Windows plumbing already proven in P0-H6. OLD/trial.mjs is imported unchanged for launching: env() 18-31, run() 43-65, inConsole() 124-140, bg() 147-156, ps1() 141-144, kill() 121. No new channels, no permission flags, no held handles, no screenshots.
   Removes K: A T. DW: 1. LOF: K.

C7. The recorder never opens a file inside the lock folder or the bookings record. It lists and watches the parent folder (names only) and reads bookings through the scheduler's own "status --json" every 2 s, as PLAN line 80 already prescribes. Exact times come from stamps the processes write themselves: the tick files, events.log, the record's history files (started/ended per booking), and the lock's own rename - the released folder is renamed to "<lock>.released-<pid>-<ms>" (gatelock.mjs:248), so a folder watch on the parent catches the launcher's own millisecond for the release.

Is reusing trial.mjs safer than the rewrites? Yes for launching, no for observing. Launching: byte-identical reuse of code that ran through fourteen steps on this PC, including the delicate console route. Observing: do not use until() (116-120, returns null silently), census() (84-92, matches its own observer and misses children with no path in their command line), exitOf() (145, first unanchored match - it would match "CHILD EXIT 1" in a walk's log) or lastTick() (107-114, 0 for a missing file). A line that run() splits across two chunks (48-55) can only make a gate miss, which is the safe direction, so trial.mjs needs no edit at all. From the rewrites keep the ideas and corrections, not the code: fresh attempt folders, anchored matches, and the plan corrections listed in section 4.6.

Where automation is not worth it (do not build it; say so on the sheet):
- K5's Git Bash repeat: a scripted console event is not the route a key press takes in a Git Bash window, so automating it proves nothing. Either he presses once or it is dropped (proposal 2 below).
- K14: stopping a background task by its id is the host chat's own action. The script waits and records; the host pastes one printed command and later stops it.
- K8's exit code and any Windows prompt: the window's wrapper dies with the window (P0 saw this: R/p0-proof/logs/close.txt has no EXIT line). Record "not observable".
- K7's "no second competing shutdown": observable are two deliveries, one exit 130, one release, nothing left. The single-shutdown guarantee itself is gatelock.mjs:529.
- K12 after the press, K13, L1(d), O1's old messages and status, F1(f)'s lines: RECORD-only in the plan; just record.
- Terminal screenshots: replaced by full transcripts with arrival times, as in P1-H6. State the substitution once on the sheet.
- The five message observations: the host fills them per message type from the logs.
- Z1's "real paths identical": a host judgement, not a byte compare (see Z1).

Honest limits of this design: lock-gone time is exact only if the folder watch reports the rename (fallback: a 25 ms name poll, so about +/-30 ms); processes are sampled about once a second, so one living under a second can be missed (survivors cannot); status is every 2 s. Host judging costs time and can err, but the evidence stays.

=====================================================================
3. WHICH REMAINING STEPS NEED THE LIVE PC - AND A PROPOSED LEAN LIST
=====================================================================

Key fact: every interrupt in the unit tests is the launcher sending itself the signal (pc-fixes.test.mjs:3237, 3621, 3651: process.emit('SIGINT')); a killed waiting launcher is child.kill() (:811). No test delivers a real console Ctrl-C, Ctrl-Break or window close, which on Windows reaches every program on the console at once. The child-sharing tests use real child processes but fake browsers (:2938-2942).

Genuinely need the live PC:
- K5, K6, K7, K7-break, K8, K9: real console events.
- K10, K11: real suites plus a real Ctrl-C - the clean counterpart to the surviving-worker question found in H2/H4/H6 (RES lines 34-36, 44-49).
- K12: a bare full run waiting behind a live exec (new code).
- K14: how the app itself stops a background check - the way chats really stop runs.
- K2, K3: cheap; real press while waiting and while draining.
- D1, W1, L1 a-c, L2: four of the six checks the owner's ruling names (PLAN line 36). L1 a-c and L2 are also held by tests 'P7 G2' (:3490) and 'P7 G3' (:3505), but they are named and cheap.
- O1: the older checkout is old code; this branch's tests cannot hold it.
- F1(f): real Windows sharing and rename refusals (the test at :3673 simulates the refusal).
- W4 a and c: real browsers in a child process.
- Z1.

Already observed - do not repeat as new work: the four guard replies under a held lock (PLAN line 327) ran in chat 460: R/G1-occ/logs/_steps.txt shows build and unit file refused, status and exec allowed. D1 repeats them once during the run with the same proven function (four calls, about 1 s).

PROPOSALS - scope cuts are the owner's call. Put as one choice: lean list (recommended) or full list. The same scripts serve both; lean just skips variants.
1. K4 (window close during a drain): drop. Same path as K3 - no signal handler exists until the lock is taken and drained (gatelock.mjs:631-632) - and K8 covers window close. Saves about 2 min.
2. K5 in Git Bash: drop. No chat presses Ctrl-C in a Git Bash window (chats stop runs by killing them, which K14 covers), and a scripted press cannot reproduce it. Removes the only press by his own hand.
3. K1's reading at 14 minutes: drop; keep the close, the status straight after (place and port held) and Z1's reading (freed at the first check past 15 minutes). X3 already saw "held at 14, freed at 15" for three endings (RES lines 18-21). Saves a background sleeper.
4. D2: to the tail. Pure booking logic with no Windows-specific behaviour; held by 'S1 extra open...' (:552), 'Simple 4' (:1469), 'P2 B6' (:2678). Saves about 2 min.
5. W3: keep (a) without the extra sn-cover launch (B1 already proved that route is counted; ':128' holds "never starts beside twelve"); (b) and (c) to the tail (':731', ':834', ':2472', ':1864'). Saves about 3 min.
6. L2's thirteen probing builds: replace with one build plus the continuous lock record. The record shows directly whether the lock ever left between the two commands, with less load.
7. F1(d)'s forced release after three minutes: leave to its tests (gatelock-expect.test.ts:167, :194; 'P6 F4' at :57); keep the rest of (d). Saves about 3 min of idle waiting.
Together: about 12-14 minutes less PC time, and no press by the owner.

Plan-text slips to note on the sheet (not faults):
- L1(b): the plan expects exit 1 for both (PLAN line 391); the code exits 0 for a release with no lock (gatelock.mjs:611) and 1 for beat (:615).
- PLAN line 38 says piece C is checked in F1(e); it is F1(f).
- W3(c): "started as one of the four ends" cannot also show the minute reminder (PLAN lines 365-369); follow the original scenario and start the fifth at once.
- O1's "manual-id" line: the second reader reports copy C writes none (read2-lof.md line 268; I did not check C myself).

=====================================================================
4. WORK ORDER FOR THE BUILDER
=====================================================================

4.1 Where and what
Build in D:/raptor-work/464/s2/; the host copies it to R/s2/ and runs from R. Import "../s/trial.mjs" unchanged (a byte-identical copy sits in 464/s/). Plain .mjs and .ps1 files only; PowerShell always "-NoProfile -ExecutionPolicy Bypass -File" as trial.mjs:142; no encoded loader and no --import=data: anywhere. Never type the long dash in a match - write "." in its place (e.g. /WAIT . build waiting for pcB . two checks/). Strip colour codes (node:util stripVTControlCharacters) before matching log text. Target about 1,200 lines in all.

Files:
- case.mjs (about 170 lines): the skeleton, 4.2.
- recorder.mjs (about 80) and census.ps1 (about 35): 4.3.
- timeline.mjs (about 70): merges one case's evidence into TIMELINE.txt. Formatting only.
- cleanup.mjs (about 30): host-run. Prints a dead case's registry and suspects; kills by verified number plus creation time (registered roots with their trees; with --suspects each listed suspect alone); removes ACTIVE if it names that case.
- block.mjs (about 15): runs a list of invocations one after another, stops at the first non-zero exit.
- ctrlc2.ps1: copy of OLD/ctrlc.ps1 with one marked edit - a second GenerateConsoleCtrlEvent 200 ms after the first, inside the same attach. closewin2.ps1: copy of OLD/closewin.ps1 with one marked edit - climb at most 2 parents, not 5.
- selftest.mjs (about 60): 4.5.
- One file per case, 20-45 lines each: k1, k2, k3, k5, k9, k10, k12, k13, k14, d1, d1b, d2, w1, w3, w4, l1, l2, o1, f1, z1. Only if proposal 3 is declined: expiry.mjs (about 25 lines) - a detached sleeper that takes one status reading at last-refresh + 14:00 and one at + 15:20, registered as an allowed survivor.

4.2 The case skeleton (case.mjs)
Export runCase(name, variant, {watchdogSec, post10}, async k => {...}). The wrapper does everything around the body, so a case file cannot forget a step:
 1. Attempt folder R/<name>-<variant>-<HHMMSS>, created non-recursively; refuse if it exists.
 2. mkdir R/ACTIVE (atomic). If it exists: print its contents, exit 4, start nothing.
 3. Pre-check: any listener on 4173 or 4300-4649 -> exit 4, list it. Any live process born since R/SESSION-BASELINE (written by the first case) whose command line names raptor-work\460\pc or ms-playwright, other than this script and a registered sleeper -> exit 4, list it.
 4. Start the recorder detached; gate rec/READY within 15 s, else exit 3.
 5. Run the body under a watchdog.
 6. Always (finally): wait for registered handles up to the case's settle time; stop what is still alive by verified identity (a console: closewin2 first, then taskkill /T /F on its conhost; others: taskkill /T /F on the root); wait 10 s if post10, else 3 s, with the recorder still sampling; write rec/STOP and wait for rec/END; list survivors = processes born in the case and still alive, minus this script, the recorder and "keep" entries. A survivor is a suspect if its command line names the run root, or ms-playwright, or it descends (by recorded parent numbers) from anything in the registry. Run timeline.mjs. Remove ACTIVE only if there are no suspects and no listeners.
 7. Print one line and exit: "CASE-END <attempt> clean" (0), "DIRTY: <suspects>" (2, ACTIVE kept), "INVALID: gate <name> | settle | watchdog | error | recorder" (3), refused (4).
 Runner rule: 0 -> next. 3 -> read why, rerun once in a fresh folder; a second 3 puts that case on the by-hand / not-run list. 2 -> stop; the host looks (this is the surviving-worker evidence), runs cleanup.mjs, then goes on. 4 -> fix the cause.

The body's tools (thin wrappers over trial.mjs that also append {tag, pid, created, kind} to rec/registry.jsonl so cleanup.mjs works even if the script itself dies):
- k.run, k.node, k.walk, k.heavy, k.light, k.npm, k.gl(copy, tag, gatelockArgs, extraEnv), k.bg, k.console -> the trial.mjs handle. k.console throws if no CHILD line within 30 s.
- k.gate(name, fn, ms): polls every 150 ms; on success writes "GATE ok <name> | <the matched text>"; on deadline throws (-> INVALID). Gates read only harness logs (k.log(tag)), events.log (k.events()), tick files and the last line of rec/status.jsonl (k.lastStatus()). Rule: a gate never polls owner.txt.
- k.ownerCopy(label): ONE read of owner.txt at a quiet named moment, saved as owner-<label>.txt with t0/t1.
- k.status(label, copy='A'): plain and --json through trial.status(). k.mark(label): a line the timeline expands with "alive now, born in this case".
- k.act(label, fn): writes "ACT> label" before and "ACT< label <result>" after.
- k.press(con, 'c' | 'break' | 'cc' | 'close'): asynchronous (execFile, not execFileSync). First verifies the target number still has the creation time registered; then ctrlc.ps1 / ctrlc.ps1 break / ctrlc2.ps1 on con.child, or closewin2.ps1 on con.wrapper. The delivery time the host uses is the wrapper's own "WRAPPER saw Ctrl-C" line (OLD/inconsole.mjs:7), not the helper's return.
- k.killOnly(pid, mustMatch): verified single-process kill, for cases whose subject is a kill.
- k.settle(handles, ms), k.pause(ms). k.exitLine(tag): anchored /^\d{4}-\S+Z EXIT (-?\d+)/m.
- Fixed aftermath after every interrupted exec, with no branching: k.status('after'); k.gl('A','release-probe',['release']); and again after clean-up. The host reads these only if "did not stop; keeping the lock" was printed (gatelock.mjs:540). This replaces the conditional recovery branch (K first-read 21; K-N).

4.3 The recorder (recorder.mjs <caseDir> <copyDir> <maxSeconds>)
Writes into <case>/rec/:
- lock.jsonl: every 25 ms, the names in the case folder that contain "lock" (readdir of the PARENT only); on change one line {tPrev, t, names}.
- watch.jsonl: fs.watch on the case folder (not recursive): {t, type, name}. Catches "checks-lock.released-<pid>-<ms>", ".broken-...", ".taking-...".
- status.jsonl: every 2 s, never overlapping: "node scripts/gatelock.mjs status --json" in <copyDir> with the case's env -> {t0, t1, code, out, err}.
- census.jsonl and listen.jsonl: from census.ps1, one long-lived PowerShell loop of about 1 s: Get-CimInstance Win32_Process, keep rows created at or after the case start; write BORN {t, pid, ppid, name, createdMs, cmd} at first sight, GONE {t, pid} when gone, TICK {t, n} every loop; skip rows whose parent is the recorder (its own status calls). Listeners on 4173 and 4300-4649, a line on change. It stops when rec/STOP exists.
- tail.jsonl: every 100 ms, new bytes of logs/*.txt with arrival time (gives times to console output that has none of its own).
- gaps.jsonl: self-reported, whenever its own 25 ms loop was late by more than 250 ms.
- self.json (its numbers), READY (after the first census loop and first status), END. It ends itself at maxSeconds.
It opens nothing inside checks-lock/ or record/.

timeline.mjs prints, time-sorted, one line each: GATE / ACT / MARK lines; events.log lines; per tick file its first tick, last tick, count and largest gap; lock name changes and watch renames; status lines only when the JSON changed (held, owner, breakable, free, tests, light kinds, tickets as numbers+port+last); process BORN / GONE that are not harness (parent is not the case script or recorder); listener changes; log lines matching /WAIT|GRANTED|gatelock:|Heavy hold|Cannot|Retry|uncounted|WRAPPER|EXIT/; then survivors, recorder gaps and the CASE-END line.

4.4 The cases
"A", "B", "C" are the copies. Tags are the names stand-ins write in events.log. Each entry: DO (actions, with gates in brackets and their deadlines), JUDGE (what the host reads, against which plan lines), then the watchdog. LEAN = skipped if the lean list is chosen.

K1 - k1.mjs (PLAN 299). DO: console A: node --import ./scripts/pc-browser.mjs walk.mjs P hang 1, WALK_PORT=auto, WALK_BROWSERS=1. [events "hang HANG", 120 s]. status('before'). press close. [conhost gone, 20 s]. pause 4 s; mark; status('after-close'). post10. JUDGE: what the driver printed; place and automatic port still held after the close; WebKit processes alive or not (RECORD - if alive the case ends DIRTY by design; the host notes it and runs cleanup --suspects). Expiry is read in Z1. Watchdog 240 s.

K2 - k2.mjs (300). DO: heavy A "first" 45 s [events "first START", 20]. console B: exec "pcB - waiting" -- tick waiting 10 0. [console log /gatelock: waiting . held by trial-A . first/, 15]. ownerCopy('before'). press c. [exitLine, 20]. ownerCopy('after'); status. settle first 70 s. JUDGE: the waiter's exit code and text (RECORD; the native 3221225786 is expected, as in P0); no "waiting START" anywhere; owner before = after; first's ticks have no gap across the press; first exits 0 with its released line; exactly one heavy-history line. Watchdog 180.

K3 / K4 - k3.mjs press|close (301-302; K4 LEAN). DO: walk A "walk" D finish 35, WALK_BROWSERS=1 [events "walk OPEN first-D", 90]. console B: exec "pcB - draining" -- tick draining 15 0 [console log /Waiting for browsers and light jobs to finish/, 20]. ownerCopy('at-drain'). press c or close. [exitLine or conhost gone, 20]. ownerCopy('abandoned'); status('abandoned'). settle walk 60. Then one after another, each awaited: walk A "walk2" D finish 2 (150 s); npm A "build" run build (120); heavy A "next" 3 s (60). JUDGE: abandoned owner has a holder-pid whose process is GONE in the census, plus "waiting: drain"; status JSON breakable "gone"; plain status wording RECORD; no "draining START" ever; walk exit 0; walk2 and build print "Heavy hold is gone. Ignoring it." and are admitted within seconds (times in their logs); next prints "gatelock: broke a lock whose run ended without releasing it" naming pcB - draining. Watchdog 360.

K5 K6 K7 K7b K8 - k5.mjs plain|stubborn|twice|break|close (303-306). DO: console A: exec "trial-A - <v> active" -- tick active 45 0 --tree 2 (+ --stubborn). [events START for active, active-child0, active-child1, 20]. [each of the three tick files has 10 or more lines, 10]. pause 0.5 s; ownerCopy('registered') must contain a numeric child-pid line, else INVALID. light B "queued" 3 [its log /WAIT . unit file waiting for trial-A/, 15]. press c | c | cc | break | close. [exitLine 60; for close: conhost gone 30]. aftermath. settle queued 60. JUDGE (PLAN 291-295): delivery time; last tick of each of the three files earlier than the lock-gone time (rename name, else poll window - state the margin); exit 130 (K8: not observable); heavy-history empty; "queued LIGHT START" later than the last tick and the lock-gone time; what the interrupt printed (RECORD); release-probe says "no lock to release"; no survivors. Stubborn: which "SIGINT ignored" lines appear is RECORD - a process can be force-stopped before it logs one (this is K-J's false fault, now only a note). Twice: two WRAPPER lines about 200 ms apart, one exit. Watchdog 180.
   LEAN-skipped Git Bash mode, only if the full list is chosen: k5.mjs bash writes the env as an export file, prints one line for him to paste into Git Bash, waits up to 3 min for the ticks, queues the light job, prints "PRESS NOW", waits for the ticks to stop, then the same aftermath.

K9 - k9.mjs (307). DO: console A: node --require <OLD>/pause-registration.cjs scripts/gatelock.mjs exec "trial-A - starting" -- tick starting 25 0. [console log /TRIAL: numeric registration paused/, 20]. [events "starting START" and 5 tick lines, 5]. ownerCopy('at-pause'). npm B "build" run build [its log /WAIT . build waiting for trial-A . starting/, 10]. press c. [exitLine, 40]. status. settle build 120. JUDGE: at-pause owner ends "child-pid: starting"; the press falls inside the 15 s after the pause line's arrival time (tail.jsonl) - if not, rerun; the tick stops at the press; the lock goes only after the pause ends; the build's wait lines, and its "started" in record/light-history.jsonl is later than lock-gone; exit 130; no heavy history. Windows' ordering: RECORD. Watchdog 200.

K10 / K11 - k10.mjs unit|pair (308-309). DO: console A: exec "trial-A - K10" -- "npm.cmd test", or exec "trial-A - K11" -- "npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4". Unit: [console log shows the test runner's banner, 60]; pause 1 s; ownerCopy('registered') must be numeric; wait until 60 s after that. Pair: [console log /Running \d+ tests? using \d+ workers?/, 300 - never in the build minute]; pause 10 s. 5 s before the press: light B "queued" 3 [its WAIT line, 15]. mark('before press'). press c. [exitLine, 60]. mark('exit'); aftermath; settle queued 60; pause 10; mark('+10'). post10. JUDGE: exit 130; lock-gone time; processes born in the case and alive at 'exit' and at '+10' - none expected (test workers, headless shells, preview); listeners silent; "queued LIGHT START" after lock-gone; no heavy history. Any survivor is the surviving-worker question for the host, not fixed on the spot. Watchdog 240 / 480.

K12 - k12.mjs (310). DO: heavy B "hold" 40 [events "hold START", 20]. console A: cmd.exe /d /c "npx.cmd vitest run". [console log /gatelock: waiting . held by pcB . hold/, 60]. settle hold 60. [k.lastStatus() held with owner ending "unit suite", 60 - the waiter retries every 30 s, gatelock.mjs:347, 390]. mark('bare admitted'); pause 60; mark('before press'). press c; if no exitLine in 10 s, press c again (the "Terminate batch job" prompt); [exitLine, 30]. status now and after 10 s; marks. post10. JUDGE: the bare run's waiting line is earlier than hold's release, which is earlier than the bare run owning the lock; no test worker BORN before hold's release. After the press: breakable, live workers, exit code - all RECORD. Watchdog 420.

K13 - k13.mjs (311). DO: console A: cmd.exe /d /c "npm.cmd run test:e2e -- e2e/geometry.spec.ts --workers=4". [console log /Running \d+ tests? using/, 300]. pause 3; status('running'). press c (second press after 10 s if needed). [exitLine, 40]. status at +0, +5, +15, +30 s. post10. JUDGE, RECORD-only: "tests" never above 8 in any status sample; the first sample after the press without the browser-test ticket gives "places back N s after the press" at 2 s resolution, or "left to expire". Watchdog 480.

K14 - k14.mjs (312; the host's hands). DO: prints, for the host to paste as its own background Bash task: cd to copy A, then the four disposable settings typed as a prefix (RAPTOR_GATE_LOCK, RAPTOR_PC_RECORD, RAPTOR_GATE_HISTORY, CLAUDE_CODE_HOST_SESSION_ID=trial-A, TRIAL_CASE) and: node scripts/gatelock.mjs exec "trial-A - background" -- node <OLD>/tick.mjs bgtick 120 0 --tree 1. [events "bgtick START", 180]. ownerCopy -> register the holder-pid for clean-up. Prints "HOST: stop that background task by its id now". [no new tick for 3 s, 180]. mark('host stopped'); status. heavy A "next" 2 (60). JUDGE: last ticks against the stop; status breakable "gone"; next prints the "broke a lock" line; no survivors. Whether the guard said anything about the typed prefix: RECORD. No wrapper process (removes K-T). Watchdog 600.

D1 - d1.mjs (320-340). DO: write two lines {"kind":"pcc-heavy","ms":60000} to the case's heavy-history.jsonl. walk A "walk" D finish 60 count=2 gap=30, WALK_BROWSERS=2 [events "walk OPEN first-D", 90]. light B "old-light" 18 [events "old-light LIGHT START", 15]. npm B "old-build" run build. 5 s later: run B "heavy": exec "pcB - stand-in heavy" --kind pcc-heavy -- tick heavy 60 0 [its log /Waiting for browsers and light jobs to finish/, 30]. ownerCopy('at-drain'); status('drain'); status --for-walk 1. Start walk A "new-walk" D finish 2, npm A "new-build" run build, npm A "new-unit" test -- src/engine/keys.test.ts [each log has its /WAIT . ... waiting for pcB . stand-in heavy/ line, 40]. [events "walk OPEN more1-D", 60]. [events "heavy START", 180]. ownerCopy('at-run'); status('run'); --for-walk 1 again; the four guard requests of OLD/step-g1s1.mjs lines 4-9 and 27-28, called unchanged; then git rev-parse HEAD, node --version, npx.cmd tsc --noEmit -p tsconfig.app.json (120 s each); status('after-noplace'); light A "late-light" 3 [its WAIT line, 20] - a fresh arrival during the run (DW-4). settle all 240. post10. JUDGE, the five stages: both old jobs running; heavy draining with holder-pid and "waiting: drain"; the walk's second browser opens during the drain; heavy START later than the walk's last CLOSED, "old-light LIGHT END" and old-build's "ended" in light-history; every new job's admission (new-walk GRANTED/OPEN, light-history "started" for new-build and new-unit, "late-light LIGHT START") later than the heavy's release. Status wording as PLAN 333-334; an "overdue" estimate is correct here because the estimate counts from when the lock was taken - RECORD. Guard: build and unit file refused, status and exec allowed. No new booking between 'run' and 'after-noplace' besides the waiters. Order of waiters: RECORD. Watchdog 480.

D1b - d1b.mjs (328, the narrower original scenario; say so on the sheet). DO: walk A D finish 15 [OPEN]. light B "light" 40 [LIGHT START]. heavy B "heavy" 12 [drain line, 30]. status('both'). [events "walk CLOSED", 60]; status('light-only'). walk A "new-walk" D finish 2 [its WAIT line, 40]. settle 180. JUDGE: walk CLOSED, then LIGHT END, then heavy START; the light-only status still shows the heavy waiting; new-walk admitted after the release. Watchdog 260.

D2 - d2.mjs second|reuse (342-347; LEAN -> tail). DO: walk A, D second 12 with WALK_BROWSERS removed, or D reuse 12 with WALK_BROWSERS=1 [OPEN first-D, 90]. pause 4. heavy B 5 s [drain line, 30]; if events already show the second request, INVALID. settle 120; status. JUDGE: second - "Retry the whole walk with a higher WALK_BROWSERS or split the group." about 1 s after "REQUEST second", exit 1, no pass in record/history.jsonl, heavy START after the walk ended. Reuse - CLOSED first-D, then OPEN replacement, exit 0, heavy START after CLOSED replacement. Watchdog 240.

W1 - w1.mjs (349-356). DO: started back to back: walk A "A5" D finish 90 count=5 WALK_BROWSERS=5, and walk B "B5" P the same. [both logs /GRANTED 5 places, port \d+/, 60]. At +10 s status. At +15 s walk A "A3" D finish 20 count=3 WALK_BROWSERS=3 [its log /WAIT . walk .* waiting for a free place/, 30]. At +20 s npm B "build" run build; status at +22 and +30. settle 300; status. post10. JUDGE: two different ports in 4600-4649; "places: 10 held, 2 free, 2 held back" with two separate number lines; A3 has no ticket in any status sample before its GRANTED, prints a wait line each minute, and is granted only after all five CLOSED of one group; the build has no wait line and shows light 1/4; never more than 12 held; the host opens three pictures (each walk's own port is also in its OPEN lines); the "(session)" field: RECORD. Watchdog 480.

W3 - w3.mjs a|b13|b0|c (363-370; LEAN: a only, without the sn-cover launch). a: walk A "w12" D finish 45 WALK_BROWSERS=12 [GRANTED 12 and OPEN, 90]; status; walk B "small" P finish 5 [wait line, 30]; npm B build and npm B unit file together; (full list: the sn-cover launch exactly as OLD/step-b1.mjs lines 50-52); settle 240. b13 / b0: walk A D finish 2 with WALK_BROWSERS=13 or 0 (60 s). c: walk A D finish 100 [OPEN]; four lights B of 75, 80, 85, 90 s [four LIGHT START, 20]; status; npm B "fifth" unit file at once [wait line, 30]; settle 200. JUDGE: a - 12 held, 0 free, 2 held back; small waits then goes; build and unit file ran beside it (light-history "started" inside the big walk's time). b - "WALK_BROWSERS must be 1-12" (the code has an en dash, pc-places.mjs:874), non-zero exit, no ticket, and no browser process BORN in the census. c - four at once; the fifth names the holders, reminds at one minute, is admitted after the first LIGHT END. Watchdogs 360 / 120 / 330.

W4 - w4.mjs a|b|c|d (372-381). DO: walk A "owner": D child 12 child=<finish|throw|hang|finish> childsecs=<6; 1 for c>, WALK_BROWSERS=2 - for d remove WALK_BROWSERS from the PARENT (first-read DW 15; walk.mjs's childnopeak is the wrong lever). [events "owner OPEN first-D", 90]. a, b, d: after 4 s heavy B 3 s [drain line, 30]. a: [events "owner-child OPEN", 60]; fetch http://localhost:<port>/ and save it with a copy of A/dist/index.html. c: no heavy at all (it would wake 15 minutes later inside another case - DW first-read 16; X1/X3 already showed a queued heavy starting after expiry); [events "owner-child HANG", 90]; status; take the child number from events / owner CHILD (\d+) /; killOnly(child, must match "walk.mjs P hang"); [child gone, 10]. settle 120; status; a: fetch again (should be refused). post10. JUDGE: one booking of 2 places and one port in every status sample; the child's OPEN is not held behind the draining heavy. a - one passed history line, served script names equal A's, preview gone. b - child's browser closed, "CHILD EXIT 1", owner exit 1, no pass; the owner's lines RECORD. Limit: the stand-in parent fails itself when the child fails, so read the scheduler's own lines, not only the exit. c - "Cannot confirm shutdown. Leaving the booking to expire."; places still held; WebKit alive or not: RECORD; expiry in Z1. d - parent holds 1 place; child refused with "Retry with WALK_BROWSERS set to the combined peak and one preview." Watchdog 260.

L1 - l1.mjs abc|d (385-393). abc, one after another with 30 s deadlines, raw output and exit kept: gl A take "trial-A - hand"; names in the case folder; status; gl A release; gl A beat; then with RAPTOR_GATE_LOCK=<case>/.raptor-merge-lock: take "trial-A - merge", beat, [walk B D finish 2 and npm B build under the normal env], status, release, status. d: heavy B "standin" 100 [events "standin START", 30]; ownerCopy -> holder; npm A build with RAPTOR_GATE_HOLDER=<holder> (awaited, 60); npm A build with RAPTOR_GATE_HOLDER=1 [its wait line, 30]; status; settle 200. JUDGE: a - the refusal text of gatelock.mjs:351-352, exit 1, no lock folder and no ".taking-" name ever seen, status "free". b - "no lock to release" exit 0 and "no lock to refresh" exit 1 (see the slip in section 3). c - taken / refreshed / released; walk and build untouched. d - RECORD as seen (the stated limit); the build with 1 waits and starts after the release. Watchdogs 300 / 300.

L2 - l2.mjs bash|ps|fail|real (395-404). The chain is one word: "node <OLD>/tick.mjs a 30 0 && node <OLD>/tick.mjs b 30 0". bash: run B: "C:/Program Files/Git/bin/bash.exe" -c '<the exec line as a person would type it>'. [events "a START", 30]. +5 s walk A D finish 2; +10 s npm A unit file; +12 s heavy A "second" 3; at a START + 27 s npm A "gap-build" run build (the full list sends 13 from +27 to +33 s, each with its own output folder; LEAN sends one). [each waiter's wait line, 40 s from its start]. settle 240. ps: the same line through powershell.exe -NoProfile -Command, with no waiters. fail: gl B exec "pcB - fail chain" -- "node tick failed 8 7 && node tick mustnotrun 12 0". real: gl B exec "pcB - real pair" -- "npm.cmd test -- src/engine/keys.test.ts src/engine/schema.test.ts && npm.cmd run build"; status at +5 and +15 s. JUDGE: between "a START" and "b END" the lock name never leaves and no ".released-" or ".taking-" rename appears; "started" is identical in every status sample; no walk OPEN, light-history "started" or "second START" before "b END"; each waiter names pcB - two checks; the second exec prints its waiting line. fail - exit 7, "released (the command exited 7)", no "mustnotrun START", heavy-history empty. real - no wait line, no second lock, light 0 in the status samples, exit 0. How the long dash in the name survives each shell: RECORD. Watchdogs 360 / 150 / 120 / 420.

O1 - o1.mjs a|b|c|d (413-427). a: gl C take "main - old hand hold"; ownerCopy('old'); together: walk A D finish 2, npm A unit file, npm A "run pc -- install --dry-run --ignore-scripts --no-audit --no-fund", npm A build, heavy B "new-exec" 3; status at +1, +3, +6 s; [walk, unit file and install wait lines naming the old hold, 40]; at +125 s mark and status; gl A release; gl C beat; gl C release; settle 180. b: gl C exec "main - old exec" -- tick oldexec 25 0 [events "oldexec START", 30]; walk, build, unit file and install from A [four wait lines, 40]; settle 200. c: walk A "walk5" D finish 35 [OPEN, 90]; gl C exec "main - old heavy" -- tick oldheavy 10 0 [events "oldheavy START", 30]; status; settle 120. d: npm C build [a file appears in record/light - a folder listing only, 60]; heavy B "new-heavy" 2 at once; status; settle 200. JUDGE as PLAN 419-425, with the refusal reading "in another session" under these settings (gatelock.mjs:238). a - the three still not admitted at the 2-minute mark, with a wait line each minute; the build prints "Cannot confirm a heavy run by main . old hand hold. Continuing the build." and is counted. b - all four wait, the build too. c - "oldheavy START" inside walk5's OPEN..CLOSED is the accepted overlap; the walk exits 0. d - the new heavy's START after C's build leaves the light count. Old wording: RECORD. Watchdogs 420 / 300 / 240 / 300.

F1 - f1.mjs a|b1|b2|c|d|e|f (429-451). Each its own case, left intact.
 a (record path is a file): write <case>/record as a file; npm A build; status; heavy A 3; walk B D finish 2 (up to 150 s - it may first wait a minute).
 b1 / b2: record/places.json = '{"tickets": [ broken' / '{"tickets":"broken"}'; status; walk A; npm A build; heavy A 3.
 c: make an empty checks-lock folder; wait 11 s; one after another npm A build, walk A, npm A unit file, npm A install dry-run (120 s each); gl A release; folder names.
 d: bg A: node --require pause-registration.cjs scripts/gatelock.mjs exec "trial-A - starting" -- tick starting 25 0 [its log shows the pause line, 20; "starting START", 5]; killOnly(launcher, must match gatelock.mjs); ownerCopy; status from B; npm B build [wait line, 20]; gl A release; gl A release --force; [events "starting END", 40]; pause 5; mark; status. LEAN stops here and clean-up ends the waiting build. Full list: wait until 185 s after the kill, gl A release --force, settle the build.
 e: check that numbers 999991 and 999992 are unused (else take the next free pair); write checks-lock/owner.txt in the format of OLD/step-lof.mjs line 127; walk A D finish 2; heavy A "next" 2.
 f: heavy B "holder" 45 [events "holder START", 30]; run powershell opening owner.txt with FileShare None, printing LOCKED, sleeping 10 s, closing, printing UNLOCKED [LOCKED, 15]; npm A build, npm A unit file, walk A D finish 2; [UNLOCKED, 20]; run cmd.exe /d /k with its working folder set to the checks-lock folder itself and stdin kept open; settle holder 60; folder names; ownerCopy; gl A release; ownerCopy; end that cmd [gone, 5]; settle the three; heavy A "next" 2.
 JUDGE as PLAN 437-449. a, b - status prints "Cannot read PC bookings: ..."; the build warns and goes on; the heavy refuses and leaves no lock; the walk runs uncounted with a warning (at once, or after a minute's wait - a note, not a fault). c - the bounded behaviours; release removes the empty folder. d - owner ends "child-pid: starting"; the build waits while the timer runs and after it; release refused "still running"; early --force refused. e - "Heavy hold is gone. Ignoring it."; the next exec breaks it. f - the holder ends with "release could not be confirmed (...) - check status" and the lock whole; the plain release prints the system's error and exits 1 with the owner still there (a lock folder left with no owner is the fault); the next exec clears it. Watchdogs: 330, 330, 420, 150 lean / 420 full, 240, 360.

Z1 - z1.mjs (455-464). Refuses if ACTIVE exists. No verdicts; writes Z1/summary.txt:
 1. Every attempt folder with its CASE-END line and recorder gaps.
 2. Expiry: for the K1 and W4c folders, one status and one status --json with that case's own env, with the minutes since the "last" recorded in that case's final status. This is the first check after 15 minutes; if it is run sooner it says so and is repeated later.
 3. Real paths: the same listing command as OLD/step-p1.mjs line 13, taken before one real status with no disposable settings, printed beside R/P1/real-before.txt. Plus read-only counts of the trial's own marks ("trial-", "pcB", "pcc", "raptor-work/460/pc", "main - old") in the real record's text files and the real heavy history. The host compares: the real folder's own time stamp moves when anyone reads status (P1 moved it), and real chats' ordinary work legitimately adds lines, so byte equality is the wrong test - no trial mark in the real files is the right one.
 4. Every process born since the session baseline and still alive, unfiltered; listeners.
 5. Every walk-lateness.jsonl entry over 250 ms, with its case.
 The host then writes the sheet, opens the deciding pictures and reproduces any suspected fault.

4.5 Self-test (selftest.mjs - stand-in timers only, no step of the plan, about 3 minutes, light)
 S1 empty case: READY and END appear, CASE-END clean, ACTIVE removed, TIMELINE written.
 S2 a gate that cannot pass, with a 60 s tick child alive: INVALID, the child stopped, no survivors, ACTIVE removed.
 S3 console + press c on a plain tick --tree 2 (P0's proof again, through the new library), launched with an argument list containing a spaced name with a long dash, "--", and "npm.cmd test" (printed back with node -e) - proves argument passing through the console route.
 S4 ctrlc2.ps1: two "WRAPPER saw Ctrl-C" lines about 200 ms apart. closewin2.ps1: the window closes and the ticks stop.
 S5 the bash and powershell one-word chain, printing argv only.
 S6 the folder watch: make a folder in a scratch case and rename it to "x.released-1-2"; watch.jsonl must show the new name. If it does not, the 25 ms poll is the only lock clock - say so on the sheet.
 Order I recommend: build -> host runs the self-test and the builder fixes run-time slips -> blind read, with the self-test's raw output attached -> the run. His "Ok" was to Astra reading each step script before it runs; this self-test runs no step, only the helpers, as P0 did - tell him so in one line.

4.6 Corrections taken from the reads into the case specs above
W4d unsets the parent's peak; F1(b) has both a broken and a readable-but-invalid file; F1(e) checks its dead numbers are unused; W3(c) starts the fifth at once; K11 presses only after "Running N tests"; the wrong-peak message has an en dash; L1(b)'s exits; O1's "in another session"; W4c has no queued heavy; D1 gets one fresh arrival during the run; D1b is the narrow original scenario.

4.7 The reader's brief (bounded) and the stop rule
One fresh Astra reads s2/ whole, with the self-test output. Six questions only: (1) does each case do the plan's action on the right copy and case folder; (2) can a gate pass before its event, or on a stale line; (3) can anything a case starts outlive its close; (4) does anything touch the real paths, or open files inside the lock folder or the record; (5) can raw evidence be lost or overwritten; (6) can the harness itself cause the behaviour under test. Out of scope, stated in the brief: whether a verdict is right (none is computed), screenshots (substitution recorded), ordering finer than the stated resolution.
Stop rule: one read; fix only "sure" and "likely" findings in those six classes; a fresh reader reads only the diff. A case whose script still has such a finding after that is not patched again: the host runs it by hand with the library's single steps, or it is named as not run. No third round.

=====================================================================
5. HONEST TIMES, AND WHERE THE OWNER'S HANDS ARE NEEDED
=====================================================================

All estimates, none measured.
- Build by Astra (about 1,200 lines, mostly regular case files): 40-60 min.
- Host copies, runs the self-test, slips fixed: 15-30 min (expect two self-test rounds; new console plumbing rarely passes first time).
- One blind read: 12-20 min. Fix round: 15-20 min. Diff read: 8-10 min.
- PC run, lean list: about 65-75 min (K about 18, D/W about 13, L/O/F about 24, Z1 about 2, plus about 10 of turnaround). Full list: about 85-95 min. Add 5-10 min for reruns of invalid attempts; expect two to four.
- Host judging from the timelines: 45-60 min, about half of it while the next block runs.
- From go to a judged result: about 3.5 hours lean, about 4 to 4.5 hours full. About 2 hours of that is before anything of the plan runs on the PC.

The owner's hands:
1. One answer before the build: lean list or full list (the seven proposals in section 3), and his go for the PC to stay free of other walks and heavy checks for about 1.5 hours.
2. Full list only: one Ctrl-C in a Git Bash window, about 2 minutes, at a time he is told (near minute 15 of the run). Lean list: nothing.
3. Nothing else until the results. K14's start and stop are the host chat's. A case that ends DIRTY stops the run for the host, not for him.
4. His look at the results at the end.

The host's hands: one command per case or block; K14's paste and stop; cleanup.mjs after any DIRTY end; the judging.

=====================================================================
6. WHAT I COULD NOT VERIFY (the self-test or the host must)
=====================================================================
- That Node's folder watch on this PC reports the ".released-<pid>-<ms>" rename (S6). Fallback is designed in.
- That a brief read of owner.txt really makes the release rename fail on this PC. I rely on the known Windows rule and on the plan's own F1(f); the design avoids the question either way.
- The console route with spaced, long-dash and "--" arguments (S3); the two-event press (S4); the bash and PowerShell one-word quoting (S5).
- What the app's stop of a background task does to the process tree (K14 exists to find out).
- Copy C's behaviour: I read none of C; O1's specifics come from the plan and the second reader.
- Case durations are sums of programmed waits plus the timings saved from P1-H6.

Files to open first when checking this report: OLD/trial.mjs (116-145), CODE/gatelock.mjs (245-253, 347-392, 513-545, 608-618, 626-652), TESTS/pc-fixes.test.mjs (802-815, 2938-2942, 3215-3239), R/G1-occ/logs/_steps.txt, R/p0-proof/logs/ctrlc.txt and close.txt, RW/helpers-k.mjs:609, RW/helpers-dw.mjs:604, RW/step-z1.mjs:60, D:/raptor-work/464/read2-k.md, read2-dw.md, read2-lof.md.

