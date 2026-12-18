# Chat 467 - the PC check judged, group A (K2-K10): a fresh Opus (high), read only (18 Dec 26). Brief: judge-brief.md

I judged the nine cases in the press block, read only. 8 match the plan. K7's second-press check could not be judged, because the run had already ended when the second press arrived. No suspected fault. There are four wording findings and two close margins for the host to note.

Paths are short forms. The evidence is in `D:/raptor-work/460/pc/run/<attempt>/`. Code line numbers are in `raptor-port/scripts/gatelock.mjs`. "Lock-gone" is the time stamp inside the lock folder's rename name (`checks-lock.released-<pid>-<ms>`), so it is exact. Tick times are on the same PC clock.

## K2 — Ctrl-C in a waiting heavy run: MATCHES
- **The waiter ends holding nothing and never prints START.** It printed only its waiting line, then exited at the press. `events.log` holds only `first START` and `first END`. There is no `waiting START` anywhere.
- **`first` untouched.** The owner file before and after the press is identical apart from the harness's own read-time header. `first` had a largest tick gap of 66 ms across the whole run and exited 0 with its released line. There is exactly one heavy-history line (`first`, 45182 ms).
- **Exit and text (RECORD).**
  - Exit code 3221225786, the native Ctrl-C code. This is expected: there is no handler before the lock is taken, because the interrupt handler is set only after the lock is taken (around line 632).
  - Nothing from the scheduler is printed after the press.
- **Deciding lines:**
  - `logs/waiting.txt`: `2026-12-17T11:22:42.296Z WRAPPER saw Ctrl-C` / `11:22:42.301Z EXIT 3221225786`
  - `logs/first.txt`: `11:23:24.249Z out gatelock: released (the command exited 0)`
- **Messages:**
  - Asked for a heavy run; first response `gatelock: waiting — held by trial-A — first (last sign of life 0 min ago)`. This is clear: it says what it waits for and that the holder is alive.
  - After the press it says nothing. That is acceptable, since nothing was taken.

## K3 — Ctrl-C during the drain: MATCHES
- **Walk undisturbed.** `walk.txt` ends `11:24:12.579Z EXIT 0`, with `CLOSED first-D` at 12.496.
- **Lock left with a dead holder and `waiting: drain`.**
  - `owner-abandoned.txt` (read at 11:23:40.620) has `holder-pid: 60596` and `waiting: drain`.
  - Process 60596 was GONE in the census at 11:23:40.565.
- **`status --json` gives breakable "gone".** `logs/status-abandoned-json.txt` at 11:23:40.992 has `"breakable":"gone"`.
- **Next walk and build go.**
  - walk2: `11:24:12.931Z err Heavy hold is gone. Ignoring it.`, then `11:24:13.101Z err GRANTED 1 places, port 4600`. That is 174 ms from its request at 12.927.
  - build: `11:24:17.469Z err Heavy hold is gone. Ignoring it.`; the type check started at 17.482 and the build exited 0 at 21.460.
- **Next `exec` breaks the lock.** `next.txt`: `11:24:21.533Z out gatelock: broke a lock whose run ended without releasing it — pcB — draining`. It then started, released and exited 0.
- **No `draining START` ever.** `events.log` has 0 lines containing "draining". The heavy history has only `next`.
- **Plain status for the abandoned lock (RECORD).** `logs/status-abandoned.txt`: `held by pcB — draining · started: … · session: trial-B · kind: … · holder-pid: 60596 · waiting: drain (0 min) — finish time unknown`.
- **Messages and wording findings:**
  - **W1.** Plain `status` shows the dead hold exactly like a live one. Nothing says the holder is gone or that the next job will ignore or break it; only `--json` carries `breakable`. Lines 584–586 never print the break reason. A person reading it would wait needlessly.
  - **W2.** `Heavy hold is gone. Ignoring it.` repeats: walk2 printed it 3 times in 154 ms and the build twice. It names no holder, and "Heavy hold" is not the word status uses ("held by"). The cause is lines 84–85: the warning fires on every call, and each request calls it several times.
  - **W3.** The drainer's first response, `Waiting for browsers and light jobs to finish.` (`pc-places.mjs`, line 462), does not say whose walk or that the lock is already taken. On Ctrl-C it prints nothing and exits 3221225786.

## K5 — one Ctrl-C, plain stand-in: MATCHES
- **Common lines.**
  - The press was delivered at 11:24:39.593 (sent 39.263).
  - Last ticks: parent 1797506679588, child0 …572, child1 …589. Lock-gone was …679760, so the margin is 171 ms.
  - Exit 130. No heavy-history file.
  - `queued LIGHT START` at 11:24:40.139 (…680139), 379 ms after lock-gone.
  - The release probe says `gatelock: no lock to release`.
  - Survivors list is empty and no ports listen.
- **What the interrupt printed (RECORD):** `^Cgatelock: released (the command exited 3221225786)`. The shell died from the console event itself.
- **Deciding lines:**
  - `TIMELINE`: `watch … "checks-lock.released-5276-1797506679760"`
  - `logs/active.txt`: `2026-12-17T11:24:39.791Z EXIT 130`
  - `logs/queued.txt`: `11:24:40.139Z queued LIGHT START`
- **Messages:**
  - The light job's `WAIT — unit file waiting for trial-A — plain active (live heavy process, last beat 0 min ago)` is clear.
  - When the light job is let through, the scheduler prints nothing; the person sees only their own job's output. RECORD.
- **W4.** `released (the command exited 3221225786)` puts a raw Windows number in front of a person and does not say "stopped because you pressed Ctrl-C". The exec path's release message (`endHold(code === 0, \` (the command exited ${code})\`)`, around line 650) reaches the screen before the interrupt path's silent `endHold(false)` (line 541). The person never sees exit 130 on screen. That bears on F8c, which noted the chat may see only exit 130.
- **Left out on purpose:** the Git Bash repeat (harness §3). Not missing.

## K6 — one Ctrl-C, stand-ins that ignore it: MATCHES (close margin)
- **The tree is force-stopped.**
  - All three print `SIGINT ignored` (11:24:59.000, .001, .003). RECORD: all three appeared.
  - The release text is `gatelock: released (the command exited 1)`. Exit code 1 is the forced kill's code, so the stop path's forced kill of the whole tree (line 450) did the stopping.
- **Common lines.**
  - Last ticks: parent …699157, child0 …699157, child1 …699170. Lock-gone was …699179, so margins are 22, 22 and **9 ms**.
  - Exit 130 at 11:24:59.218. No heavy history.
  - `queued LIGHT START` at 11:24:59.520, 341 ms after lock-gone.
  - The release probe says `no lock to release`. No survivors.
- **Margin note:** ticks come about every 62 ms, so the next tick would have been due around …699232. The ticks alone cannot prove the processes were dead by …699179. The code supports that they were: the release followed the synchronous forced kill of the tree, and the exit code 1 shows the kill route was taken. I read it as MATCHES.
- **Deciding lines:**
  - `TIMELINE`: `active-child1-40664.txt … last=1797506699170`
  - `TIMELINE`: `watch … "checks-lock.released-1884-1797506699179"`
  - `logs/active.txt`: `gatelock: released (the command exited 1)`
- **Messages:** "exited 1" reads to a person as if the command failed, not that it was stopped (W4 again).

## K7 — two Ctrl-C presses within a second: common lines MATCH; "no second competing shutdown" NOT JUDGEABLE
- **Common lines.**
  - Last ticks …717355, …717355, …717394; lock-gone …717564; margin 170 ms.
  - Exit 130. No heavy history.
  - `queued LIGHT START` at …717910. The release probe says `no lock to release`. No survivors.
- **Two presses, one exit.** `logs/active.txt` has `11:25:17.400Z WRAPPER saw Ctrl-C`, `11:25:17.597Z EXIT 130`, then `11:25:17.607Z WRAPPER saw Ctrl-C`. That is two presses 207 ms apart with one exit and one release line, which meets the harness's own JUDGE.
- **Why the second-press check is not judgeable.**
  - The second press reached the console 10 ms *after* the scheduler had already exited, timed by the same wrapper's clock. So the guard against a second shutdown (`if (stopping) return`, line 527) was never exercised.
  - Two readings: (a) the second press arrived after the scheduler had exited, which is the likely one; (b) it reached the scheduler inside its last ~10 ms while it was exiting. Either way there is one exit and no second release, so there is no fault.
  - To truly test the guard, use `--stubborn` and presses about 50 ms apart. That is the host's call.
- **Route (RECORD):** the first press took the same route as K5 (`^Cgatelock: released (the command exited 3221225786)`).

## K7b — Ctrl-Break: MATCHES
- **Common lines.**
  - `WRAPPER saw Ctrl-Break` at 11:25:36.092.
  - Last ticks …736073, …736042, …736057; lock-gone …736275; margin 202 ms.
  - Exit 130 at 36.310. No heavy history.
  - `queued LIGHT START` at …736634. The release probe says `no lock to release`. No survivors.
- **Route (RECORD):** the same as Ctrl-C. Output: `^Cgatelock: released (the command exited 3221225786)`. Ctrl-Break yields the same Windows exit code, and the console shows `^C` even though it was a Break (W4 applies).

## K8 — window close: MATCHES (8 ms margin, two readings)
- **Common lines.**
  - Close sent at 11:25:55.824, acknowledged at 56.358.
  - Last ticks: parent …756346, child0 …756295, child1 …756296. Lock-gone was …756354, so the parent's margin is **8 ms**.
  - No heavy history. `queued LIGHT START` at …756515, 161 ms after lock-gone.
  - The release probe says `no lock to release`. No survivors.
  - Exit code: not observable, as the plan allows.
- **Last line (RECORD):** the last line was not missing. `^Cgatelock: released (the command exited 3221225786)` reached `logs/active.txt`.
- **Windows prompt (RECORD):** none was recorded (`Window exit code and prompt not observable`). The four pictures in `shots/` show the desktop with the case's console not in view, so they settle nothing.
- **Two readings of the margin:**
  - (a) The tick parent died between …756346 and …756354, along with everything else on the console.
  - (b) It lived a few ms past the release and died before its next tick, which would have been due around …756400.
  - The evidence cannot decide between them: ticks come about every 50–60 ms and processes were sampled about once a second (all GONE at 56.749).
  - Why it is possible in the code: exit code 3221225786 means the shell ended by itself. The exec path releases on the shell's close (around lines 646–650) without checking that grandchildren are gone. If the shell has already died, the forced kill in the stop path cannot reach orphaned children either.
  - Not shown to be a fault here, and the plan's check (no tick after the lock goes) holds literally. It is worth a note: a real program that cleans up on window close (Windows allows about 5 s) could outlive the lock.
- **Deciding lines:**
  - `TIMELINE`: `active-3356.txt … last=1797506756346`
  - `TIMELINE`: `watch … "checks-lock.released-44340-1797506756354"`

## K9 — Ctrl-C during the paused registration: MATCHES
- **The press falls inside the pause.** The pause line arrived at 11:26:11.420 (`TRIAL: numeric registration paused`). The press was delivered at 13.840, 2.42 s later, well inside the 15 s.
- **Owner at pause.** `owner-at-pause.txt` ends `child-pid: starting`.
- **The tick stops at the press.** The last tick was …773799, against delivery at …773840. The tick and its shell were GONE in the 11:26:14.875 sample.
- **The lock goes only after the pause ends.**
  - Lock-gone was …786532, about 15.1 s after the pause line.
  - Every 2-s status between 11.371 and 27.457 stayed `held`, `"breakable":null`. The stop that could not be confirmed kept the lock, and the lock was never judged gone meanwhile.
- **The build waited.**
  - `build.txt`: `11:26:12.273Z err WAIT — build waiting for trial-A — starting`.
  - `record/light-history.jsonl`: `"started":1797506787374`, which is 842 ms after lock-gone. The build passed.
- **Exit and history.** Exit 130 at 26.562. No heavy history.
- **Windows' ordering (RECORD):**
  - The console event killed the tick and its shell at once.
  - The scheduler's main thread sat blocked in the synchronous pause. It ran its interrupt only afterwards and released with `^Cgatelock: released (the command exited 3221225786)`.
  - The person saw nothing for about 12.7 s after the press. That is an artefact of the forced 15 s pause; in real use the window is a few microseconds.

## K10 — real full unit run, Ctrl-C at 60 s: MATCHES
- **Exit 130** (`suite.txt`: `11:27:48.824Z EXIT 130`).
- **Lock-gone** …868787, 231 ms after the press was delivered at …868556.
- **No heavy history.** `queued LIGHT START` at 11:27:49.492, 705 ms after lock-gone. The release probe says `no lock to release`.
- **Census: no unit-test worker.**
  - The 16 workers were alive in the sample at …868010, before the press. They were GONE in the sample at …868973, 186 ms after lock-gone.
  - The "exit" mark at 48.912 printed the stale …868010 sample.
  - The +10 mark (58.924) shows no worker, the survivors list is empty and no ports listen.
- **Can the census order worker deaths against the release?** No — a 1-s sample cannot. The route makes the release-after-death reading strong:
  - The shell was sitting at `Terminate batch job (Y/N)?`, so it did not exit by itself.
  - The release text `(the command exited 1)` shows the forced kill of the whole tree ran to completion before the release.
- **Deciding lines:**
  - `logs/suite.txt`: `Terminate batch job (Y/N)? gatelock: released (the command exited 1)`
  - `TIMELINE`: `watch … "checks-lock.released-56492-1797506868787"`
- **Messages:**
  - **W5.** Windows' own `Terminate batch job (Y/N)?` is left on screen, run together with the release line. A person may think they still have to answer Y or N. It is not the scheduler's own message, but the scheduler prints straight after it.
  - **W6.** The light waiter at 57 s said `(live heavy process, last beat 1 min ago)` (`pc-places.mjs`, line 246; heartbeat every 60 s). "1 min ago" next to "live" can read as stale. Minor.

## Summary
| case | verdict | one-line reason |
|---|---|---|
| K2 | MATCHES | Waiter exited 3221225786 holding nothing; no `waiting START`; `first` untouched, one history line |
| K3 | MATCHES | Dead holder with `waiting: drain`, JSON "gone", walk2 and build ignore it, `next` breaks it; W1–W3 on wording |
| K5 | MATCHES | Last tick 171 ms before lock-gone, exit 130, light job after, no history; W4 (raw exit number) |
| K6 | MATCHES | Forced kill of the whole tree (exit 1); last tick 9 ms before lock-gone; the route shows the forced kill was done |
| K7 | MATCHES / NOT JUDGEABLE | Common lines fine; second press came 10 ms after the run had ended, so the double-press guard was not exercised |
| K7b | MATCHES | Ctrl-Break takes the Ctrl-C route; margin 202 ms; exit 130 |
| K8 | MATCHES (note) | No tick after lock-gone, but only 8 ms margin; release on the shell's close does not wait for grandchildren |
| K9 | MATCHES | Lock kept, never "breakable", until the pause ended; build started 842 ms after; exit 130 |
| K10 | MATCHES | Exit 130; workers gone in the next sample; the forced tree kill came before release; W5 (Y/N prompt left) |
