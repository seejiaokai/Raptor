# PC check for [PC-PLACES] step 4 — scenario list (fresh Fable designer, blind)

Read: the brief, the ownership plan (A1, A5, A6, §E), `shipping-steps.md` and `shipping.md` §The checks, `walk-scripts.md` (booking and ending lines), `gatelock.mjs`, `pc-places.mjs`, `pc-browser.mjs`, `pc-record.mjs`, `walk-late.mjs`, the lock parts of `push-guard.mjs`, `SCENARIO-INPUTS-392.md`, and the full rows of D3994, D4000, D4020, D4021, D4030, D4032, D4081. I ran nothing and changed nothing. Line numbers are those of the copy at `D:/raptor-work/407/rc`.

## Common setup (every scenario)

**Checkouts.** `$A` and `$B` = two checkouts of commit 5f9796376; `$C` = an older checkout on `main`. Each has its own `node_modules` and its own `dist`. All commands run from that checkout's `raptor-port/`.

**Disposable paths**, exported as the first line in every terminal (Git Bash form; `$X = D:/raptor-work/407/pccheck`):
```
export RAPTOR_GATE_LOCK=$X/checks-lock
export RAPTOR_PC_RECORD=$X/record
export RAPTOR_GATE_HISTORY=$X/gate-history.jsonl
export HP_SHOTS=$X/shots-<A|B|C>-<scenario>;  unset HP_URL;  export WALK_PORT=auto
```
These three are the only such settings in the code (`gatelock.mjs:42,166`; `pc-places.mjs:168`; `pc-record.mjs:8`; `walk-send.mjs:219` puts its dispatch folder under the record). Walk and light history live inside the record folder (`pc-places.mjs:172,442`), so they are disposable too. Pass `--logs $X/gate-logs` to any `run`.

**Four things the disposable paths do not isolate — tell the host before starting:**
- Ports 4600–4649 and the 12 places are real machine resources. The disposable record cannot see real chats' reservations or browsers. Run only when the real `status` is free and no other chat is walking (D4081: ask him first).
- The guard hook reads the chat's own environment, not a prefix typed on the command (`push-guard.mjs:528`). Inside a chat it judges the REAL lock. Guard cases are therefore driven by piping JSON to the hook file (scenario 15).
- `status` is not read-only on the record: it takes the writer and drops expired bookings (`pc-places.mjs:218,182-190`). Poll it no faster than every 2 s. For exact lock timing use a file-only poller that reads `$X/checks-lock/owner.txt` every 50 ms.
- The lock folder must not be named `.raptor-merge-lock`, or `take` is allowed (`gatelock.mjs:342`).

**Stand-ins the host writes into `$X/s/` (not into a checkout):**
- `tick.mjs <seconds> <name>`: appends `Date.now()` to `$X/ticks/<name>-<pid>.txt` every 50 ms, exits 0. Option `--tree 2` spawns two children doing the same; `--stubborn` adds `process.on('SIGINT',()=>{})`; `--fail` exits 1.
- `census.ps1`: lists every `node`, `cmd`, `chrome`, `headless_shell`, `Playwright`/`WebKit` process with pid, parent, start time and command line, to a dated file.
- `watch.sh`: every 2 s appends a time stamp and `node scripts/gatelock.mjs status --json`.
- `at.sh <HH:MM:SS> <command>`: starts a command at a wall-clock instant, for same-instant arrivals.

**Scratch walk** `scripts/handpass/pcc-walk.mjs`, untracked, in `$A` and `$B`, deleted afterwards. Arguments: engine (`chromium|webkit`), mode (`shared` = `launchWalk(null, engine, {headless:true})`, `direct` = `engine.launch()`), ending (`close-exit | finish | throw | reject | exit-open | hang`), hold seconds, browser count, gap seconds between opens. Each open prints `OPEN i <ms>`, goes to the walk's address, saves a picture to `HP_SHOTS`, and prints `CLOSED i <ms>` on close. Start it as the steps say: `node --import ./scripts/pc-browser.mjs scripts/handpass/pcc-walk.mjs …`.

**Evidence kept for every scenario:** the `watch.sh` log, each terminal's full output saved to `$X/logs/<n>-<who>.log`, a picture of each terminal at the deciding moment, a census before and after, the walk's own pictures, and `ls -la` of the real `~/.raptor-gates-lock*` before and after the whole check (must be unchanged).

---

## 1. Preflight, go-live check, and proof the paths are disposable
- **Setup:** nothing running. Real paths looked at read-only.
- **Action:** (a) in a terminal without the exports, `node scripts/gatelock.mjs status`. (b) List the real record: is there a `bookings.json`, a lock whose first line is FULL's, a port file with an `id` and no `automatic`? (c) In `$A` with the exports: `node scripts/gatelock.mjs port --who "pcc marker"`. (d) `status` in `$A`, `$B`, `$C` with the exports, and once without. (e) `npm run build` in `$A` and `$B` at the same moment, `$C`'s build after; `watch.sh` running. (f) `port --release <n>`.
- **EXPECTED:** (a) `free` (`gatelock.mjs:551`). (b) none of the three (plan A5 piece 4, go-live check); anything else: stop, bring to the host, no forced release. (d) all three checkouts print `ports given out: 46xx (pcc marker)` and `places: 0 held, 12 free, 2 held back · light: 0/4 · browser tests: 0/8` (`gatelock.mjs:557-561`); the terminal without exports does not show the marker. (e) both builds run together, `light: 2/4` while they run, `light work now: 2 — build (…), build (…)` (shipping-steps "Four light jobs can run together"); `$C`'s build shows in the new checkouts' light count (`pc-record.mjs` `liveLight`; D4020). (f) `released port <n>`.
- **Disproves:** the marker visible without exports, or missing with them (a terminal is on the real paths: stop the check). A build waiting for the other.
- **Evidence:** the four status outputs, the watch log across the builds.
- **Time:** 10 min. Alone (first).
- **Messages:** does a build print anything that says it was counted? RECORD exactly what it prints.

## 2. Two walks book places at once (D4081 item 1)
- **Setup:** PC free. `$A` and `$B` built.
- **Action:** with `at.sh`, the same second: `$A`: `WALK_BROWSERS=5 node --import ./scripts/pc-browser.mjs scripts/handpass/pcc-walk.mjs chromium shared finish 90 5 0`; `$B`: the same with `webkit`. At +15 s, second terminal in `$A`: the same with `WALK_BROWSERS=3 … chromium shared finish 20 3 0`. At +20 s `$B`: `npm run build`.
- **EXPECTED:**
  - Each of the first two prints `GRANTED 5 places, port <p>` with different ports in 4600–4649 (`pc-places.mjs:376`, `271-281`).
  - `status`: `places: 10 held, 2 free, 2 held back`, two lines with numbers that do not overlap, each naming its branch and `walk pcc-walk.mjs` (`gatelock.mjs:557-558`; R3 "books the peak at first launch").
  - The third prints `WAIT — walk pcc-walk.mjs waiting for a free place`, repeated each minute, holds no numbers and no port while waiting, and is granted all 3 together once one of the first ends (`pc-places.mjs:249-256,383`).
  - The build runs at once, `light: 1/4` (D3994 "never queue behind a walk").
  - Each walk's pictures show the app, not a 404; each walk's printed address uses its own granted port.
  - The `(session)` field in the status lines: RECORD exactly what it says in a plain terminal.
- **Disproves:** a shared place number or port; more than 12 held; the third walk opening a browser early or holding one or two places while waiting; the build waiting.
- **Evidence:** status at +10 s, +30 s and after; both terminals; one picture per walk.
- **Time:** 5 min. Alone.
- **Messages:** the waiting line does not say who holds the places or how long. Lesson 33: RECORD and judge.

## 3. Same-instant arrivals for the last places (order)
- **Setup:** `$A` holds 8 (`WALK_BROWSERS=8 … finish 120 8 0`).
- **Action:** (a) with `at.sh`, `$B` and a second `$A` terminal each ask for 3 at the same instant; repeat 3 times. (b) With 4 free, two requests of 2 at the same instant; repeat 3 times.
- **EXPECTED:** (a) exactly one is granted, the other waits and is granted when room appears; never more than 12 held; never both refused for longer than the retry (`pc-places.mjs:283-303`, admission inside the writer). (b) both granted, numbers and ports distinct.
- **Disproves:** 14 held; duplicate numbers or one port given twice; both waiting with 4 free for more than a few seconds.
- **Evidence:** watch log, both terminals.
- **Time:** 5 min. Can share scenario 2's window.

## 4. A heavy check waits behind a walk, and nothing new starts under it (D4081 item 2; A6 item 3)
- **Setup:** PC free. Two successful runs of the stand-in beforehand with `--kind pcc-heavy`, so the finish estimate has history.
- **Action:**
  1. `$A`: staged walk `WALK_BROWSERS=2 … chromium shared finish 60 2 30` (second browser 30 s after the first).
  2. +5 s `$B`: `npm run build`.
  3. +10 s `$B` second terminal: `node scripts/gatelock.mjs exec "pcB — stand-in heavy" --kind pcc-heavy -- node $X/s/tick.mjs 60 heavy`.
  4. While it drains and then runs, from `$A` second terminal: a new one-browser walk; `npm run build`; `npm test -- src/<one small file>.test.ts`; `node scripts/gatelock.mjs status` and `status --for-walk 1`.
- **EXPECTED:**
  - The launcher prints `Waiting for browsers and light jobs to finish.` (`pc-places.mjs:451`); `owner.txt` carries `holder-pid:` and `waiting: drain` (`gatelock.mjs:145-146`).
  - The staged walk's second browser still opens during the drain, with no wait (piece 5, `hasWalk`, `pc-places.mjs:830`; plan R3).
  - The first `heavy` tick is later than the walk's last `CLOSED` and the build's end (D3994; `drain`, `pc-places.mjs:446-455`).
  - The new walk, build and unit file each print `WAIT — <kind> waiting for pcB — stand-in heavy (live heavy process, last beat 0 min ago)` and start only after `gatelock: released (the command exited 0)` (R7 rows "Live … draining"; `pc-places.mjs:246`; `gatelock.mjs:620`).
  - `status`: `held by pcB — stand-in heavy · started: … · kind: pcc-heavy · holder-pid: … (0 min) — expected to finish in about 1 min` (`gatelock.mjs:553-554`); `--for-walk 1` gives `{"held":true,"owner":…,"leftMs":…}` (`:537`).
  - Which waiter starts first afterwards: RECORD (the code keeps no queue; `pc-places.mjs:1`).
- **Disproves:** a heavy tick while a browser is open or the build runs; a new walk, build or unit file starting during the drain or the run; the staged walk stuck with one browser open while the heavy waits for it (the old deadlock).
- **Evidence:** tick file against the `OPEN/CLOSED` lines; `owner.txt` copied at drain and at run; all terminals.
- **Time:** 7 min. Alone.
- **Extra step, 2 min:** the same staged walk with `WALK_BROWSERS` unset. Expected: the second open fails after about 1 s with `Retry the whole walk with a higher WALK_BROWSERS or split the group.` (`pc-places.mjs:756-761`), the walk ends, its place returns, the heavy starts.
- **Messages:** the drain line names neither who it waits for nor how long. Lesson 33: RECORD.

## 5. A heavy run and a walk racing (order)
- **Setup:** PC free.
- **Action:** with `at.sh`, the same instant: `$B` the stand-in `exec` (20 s), `$A` a one-browser walk (`finish 15 1 0`). Five times; then five with the walk 200 ms ahead; five with the heavy 200 ms ahead.
- **EXPECTED:** in every run the heavy's tick interval and the walk's `OPEN…CLOSED` interval do not overlap: either the walk is granted first and the heavy drains, or the heavy holds the lock and the walk waits (`pc-places.mjs:283-286`; `gatelock.mjs:349-360`).
- **Disproves:** one tick inside an open interval; both waiting on each other for more than a minute.
- **Evidence:** a table of 15 runs with the two intervals.
- **Time:** 8 min. Alone.

## 6. Real Chromium and real WebKit, ended three ways and crashed (D4081 item 3; A6 item 1)
- **Setup:** PC free; `watch.sh` at 2 s; record `history.jsonl` line count noted.
- **Action:** one at a time, `WALK_BROWSERS=2`, hold 10 s, two browsers:
  1. `chromium shared close-exit`  2. `chromium shared finish`  3. `chromium shared throw`
  4. `webkit shared close-exit`  5. `webkit shared finish`  6. `webkit shared throw`
  7. `chromium direct throw` and `webkit direct reject` (older direct-launch route through the preload)
  8. `chromium shared throw` started WITHOUT `--import ./scripts/pc-browser.mjs`.
  After each: exit code, seconds until status shows 12 free and the port gone, census.
- **EXPECTED:**
  - 1, 2, 4, 5: exit 0; places and port free within seconds (A6); one new passed line in `record/history.jsonl` each (plan C1, C4; `pc-places.mjs:526-531,876-877`).
  - 3, 6, 7: the error stack is printed, both browsers closed, places returned, exit 1, no history line (plan R3 third route, C11; `pc-places.mjs:603-612`).
  - 8: places stay held; `releaseAtExit` prints `2 browsers not confirmed closed; places held up to 15 minutes. End walks with await finishWalk(code).` if the exit event runs: RECORD exactly what is printed (plan C11 part 3; `pc-places.mjs:588-591`). Leave it as scenario 7's first clock.
  - No browser process of the walk survives in any run (census).
  - WebKit's disconnect order behaves as Chromium's (finding A-L2, the reason real engines are asked).
- **Disproves:** places still held 10 s after a clean end or a preloaded crash; exit 0 after a crash; a passed history line for a crash or a non-zero exit; a surviving browser.
- **Evidence:** per run: terminal, exit code, seconds-to-free from the watch log, history diff, census.
- **Time:** 9 min. Alone (the timings need a quiet PC).
- **Messages:** after `finishWalk(0)` nothing is printed to say the places went back. Lesson 3: RECORD what a chat sees.

## 7. Endings that leave places to expire, and the 15-minute return (R3, A6)
- **Setup:** started right after scenario 6, runs alongside scenarios 9, 14 and 15.
- **Action:** four one-browser walks, each from its own terminal, start times noted:
  - (a) `chromium shared exit-open 10 1 0`.
  - (b) `chromium shared hang`, then `taskkill /F /PID <driver pid>` (driver only).
  - (c) `webkit shared hang`, then close its terminal window with the X.
  - (d) optional: `chromium shared hang`, then suspend the driver for 16 minutes and resume.
  Then `$B`: the stand-in `exec` 10 s, queued behind them. `status` at 1, 14 and 15½ minutes after each start. Census at each.
- **EXPECTED:**
  - (a) prints `1 browser not confirmed closed; places held up to 15 minutes. End walks with await finishWalk(code).` (`pc-places.mjs:589-590`).
  - (a)–(c): the place and automatic port stay booked at 14 min and are freed by the first check after 15 min (`pc-places.mjs:20,182-190`; shipping-steps "After 15 minutes without a refresh the next check frees").
  - The queued heavy starts only after the last of them is freed: a delay, never an overlap (plan A2 fault 3).
  - Whether the browser of (a), (b), (c) is still alive when the heavy starts: RECORD (A6's told risk is a frozen walk; a killed one is not named).
  - (d) on resume: `Browser booking expired. Retry the whole group.` and any further open refused with `Walk stopped or booking expired. Retry the whole group.` (`pc-places.mjs:514-518,744-748`; R4).
- **Disproves:** a place returned before 15 min without confirmed shutdown; a place still held at 17 min with status polled; the heavy starting before; (d) reopening a browser on the expired booking.
- **Evidence:** status at the three times per walk, the heavy's first tick, census.
- **Time:** 17 min elapsed, about 5 active. Alongside 9, 14, 15 only (it blocks heavy runs).
- **Messages:** the queued heavy prints one drain line and then nothing for up to 15 minutes. Lesson 33: RECORD.

## 8. Ctrl-C at each stage (D4081 item 4; R2 "Interruption")
Needs a real console: the chat's command tool cannot press Ctrl-C. Run stages b–e once in Windows Terminal (PowerShell) and once in a Git Bash window: the two deliver Ctrl-C differently on Windows.
- **Setup:** file-only poller on `owner.txt` at 50 ms; `tick.mjs --tree 2` as the command.
- **Action and EXPECTED:**
  - (a) **While waiting behind another holder** (another `exec` runs): Ctrl-C. Expected: the waiter ends and holds nothing; the running holder is untouched. Exit code and text: RECORD (the signal handler is installed only after `take` returns, `gatelock.mjs:597-598`).
  - (b) **While draining** behind an open walk: Ctrl-C. The lock is left with a dead `holder-pid` and `waiting: drain`. Expected: the walk is undisturbed; `status --json` shows `"breakable":"gone"`; the next walk or build prints `Heavy hold is gone. Ignoring it.` and goes (`gatelock.mjs:82-84`); the next `exec` prints `gatelock: broke a lock whose run ended without releasing it — …` (`:371`). What plain `status` prints for this dead lock: RECORD (by `:554` it reads `held by …` with no word that it is dead).
  - (c) **While the command runs:** Ctrl-C. Expected: the last tick of the parent and both children is earlier than the instant `owner.txt` disappears; exit 130; no line in `gate-history.jsonl` (`gatelock.mjs:492-511`). Text printed on success: RECORD (the code prints none). A walk queued behind starts only after.
  - (d) **Same with `--stubborn`:** as (c), the tree is force-stopped (`:443`).
  - (e) **Ctrl-C twice within a second; Ctrl-Break; closing the terminal window** while it runs: the same rule, no tick after the lock goes. RECORD the route each takes.
  - (f) If `gatelock: the command did not stop; keeping the lock` ever appears (`:507`): exit 130, the lock stays while any tick continues, a build waits; afterwards plain `release` reports `gatelock: released` once the command is dead, and `still running — …` while it lives (`:217-225`).
  - (g) **Stopped by the chat** (run in the background, stopped by its task id): no ticks after; lock reads gone; next `exec` breaks it with the line in (b).
  - (h) **Launcher alone hard-killed** (`taskkill /F /PID <launcher>`): ticks go on; a build and a walk keep waiting with `(live heavy process, last beat N min ago)`, N rising; when the command ends the lock reads gone (`gatelock.mjs:103-114`; R2 liveness).
- **Disproves:** any tick later than the lock's disappearance; a build or walk admitted while a tick file still grows; a dead lock that makes a walk or build wait more than a few seconds; a lock that only `--force` clears after a plain Ctrl-C.
- **Evidence:** poller log against tick files for each stage and each shell; terminal pictures; exit codes; `owner.txt` copies.
- **Time:** 14 min. Alone.
- **Messages:** stage (c) leaves the chat with exit 130 and silence; stage (b) leaves a status that says "held". Both are lesson 3 and 33 questions for the host.

## 9. A hand hold is refused (D4081 item 5; D4032; plan G2, G5)
- **Setup:** PC free.
- **Action:** (a) `node scripts/gatelock.mjs take "pcA — hand hold"`; `echo $?`; `ls $X`; `status`. (b) `release`, `beat`. (c) `RAPTOR_GATE_LOCK=$X/.raptor-merge-lock node scripts/gatelock.mjs take "pcA — merge"`, then with the same prefix `status`, `beat`, `release`; between them, with the normal exports, start a one-browser walk and a build. (d) In a plain terminal while a stand-in `exec` runs in `$B`: `RAPTOR_GATE_HOLDER=<the launcher's pid> npm run build`, then the same with `RAPTOR_GATE_HOLDER=1`.
- **EXPECTED:**
  - (a) `The checks lock is no longer taken by hand (D4032). Run the heavy command through: node scripts/gatelock.mjs exec "<branch> — <what>" -- <command>`, exit 1, no lock folder and no `.taking-*` leftover, status `free` (`gatelock.mjs:344-345,521`).
  - (b) `gatelock: no lock to release`; `gatelock: no lock to refresh`, exit 1 (`:579,583`).
  - (c) `gatelock: taken`; the walk and build run untouched by the merge lock; `gatelock: refreshed — held by pcA — merge`; `gatelock: released` (D4032 "The merge lock is unchanged").
  - (d) with the real launcher number the build runs inside the hold, uncounted: the forgeable number, R1's stated limit; record it as seen. With `1` it waits like any other.
- **Disproves:** a checks lock left by `take`; the merge lock stopping a walk; `take` on the merge path refused.
- **Evidence:** terminal with exit codes, directory listing.
- **Time:** 4 min. (a)–(c) alongside scenario 7; (d) inside scenario 10's window.

## 10. Several checks as one command keep others out (D4081 item 6; plan G1, G3; A6 item 3)
- **Setup:** PC free.
- **Action:**
  1. `$B`: `node scripts/gatelock.mjs exec "pcB — two checks" -- "node $X/s/tick.mjs 30 a && node $X/s/tick.mjs 30 b"` (one quoted command). Repeat once from PowerShell to prove the quoting holds there.
  2. `$A`: at +5 s a one-browser walk; from +27 s to +33 s a loop asking for `npm run build` every half second (the gap between a and b); at +10 s `npm test -- src/<one>.test.ts`; at +12 s a second `exec` stand-in; in a hookless terminal `npx vitest run src/<two files>` (takes the lock itself through `startHeavy`).
  3. Contrast: two separate `exec` commands one after the other, with a walk waiting.
  4. `exec … -- "node $X/s/tick.mjs 5 a --fail && node $X/s/tick.mjs 5 b"`.
  5. Real: `exec "pcB — real pair" -- "npm test -- src/<x>.test.ts src/<y>.test.ts && npm run build"`.
- **EXPECTED:**
  - 1–2: no walk `OPEN`, no build start, no unit file start, no second heavy tick before b's last tick; each waiter names `pcB — two checks (live heavy process, last beat …)` (plan G1, G3; shipping-steps "give `exec` one quoted command"). The second `exec` prints `gatelock: waiting — held by pcB — two checks (last sign of life 0 min ago)` (`gatelock.mjs:375`).
  - 3: a waiter may start between the two commands (D4032 "gives the PC back in between"). RECORD who gets in.
  - 4: b never runs; `gatelock: released (the command exited 1)`; exit 1; no history line (`:619-621`).
  - 5: the unit files do not wait on their own launcher and take no second lock; the build runs inside, `light: 0/4` (plan F7; `pc-record.mjs` `setup` returns under `ownExclusive`; `pc-places.mjs:230`).
- **Disproves:** anything of another checkout starting between a and b; step 5 hanging on its own parent.
- **Evidence:** tick files a and b against every waiter's first line; `owner.txt`; status mid-run.
- **Time:** 8 min. Alone.

## 11. Real heavy runs: does a worker survive? (A6 item 2)
- **Setup:** PC free; census before; `watch.sh`. `$B` runs, `$A` supplies waiters.
- **Action and EXPECTED (plan A6; R2 "Limit"):**
  - (a) `exec "pcB — full unit" -- npx vitest run`, normal end. While it runs, `$A`: a walk, a build and a unit file all wait (A6 item 3 with a real run). After: `gatelock: released (the command exited 0)`; census shows no node process from `$B` started during the run; a history line with the command as its kind.
  - (b) The same, `taskkill /F /PID <launcher>` at 60 s. Lock stays live, `$A`'s unit file keeps waiting. After 2 more minutes stop the registered command's tree by its `child-pid`. Census at once and at +10 s: no worker.
  - (c) The same, stopped by Ctrl-C in a real console at 60 s. Exit 130; census: no worker; lock gone only after.
  - (d) `exec "pcB — two browser files" -- npx playwright test e2e/geometry.spec.ts e2e/medical.spec.ts --reporter=line`: prints `gatelock: the browser runs on E2E_PORT=43xx (free), SMOKE_PORT=43xx (free)` (`gatelock.mjs:605`). Normal end, then again with Ctrl-C at 45 s. Census: no Chromium, no worker, the preview port no longer answering.
  - (e) `exec "pcB — smoke" -- npm run smoke:tracker`: normal, then launcher hard-killed at 30 s followed by a tree stop.
  - (f) Hookless terminal: bare `npx vitest run`, Ctrl-C at 60 s. The run took the lock itself (`pc-places.mjs:964-976`) with no registered command. RECORD: is the lock judged gone while a worker still runs?
- **If any worker survives:** it goes to the host as the question A6 names (the Windows process-group safeguard). Not a finding to fix on the spot.
- **Disproves:** a surviving worker or browser; `$A`'s work admitted while one lives; a lock left needing `--force` after a clean end.
- **Evidence:** census diffs, status during, the three run logs.
- **Time:** 32 min (unit 12 + 4 + 3, browser 6, smoke 5, hookless 2). Alone; `$A`'s waiters are part of it.

## 12. Changeover with the older checkout (A6 item 4; D4020; R7)
- **Setup:** PC free; `$C` with the same three exports.
- **Action:**
  1. `$C`: `node scripts/gatelock.mjs take "main — old hand hold"`. Copy its `owner.txt`.
  2. `$A`: a one-browser walk; `npm test -- src/<one>.test.ts`; `npm run build`. `$B`: the stand-in `exec`. Leave 3 minutes.
  3. `$A`: `node scripts/gatelock.mjs release` (no `--force`).
  4. `$C`: `release`.
  5. Reverse: `$A` walk open (hold 60); `$C`: its old `exec` with the stand-in.
  6. `$C`: its own build while `$A` runs `status`; then `$B` starts the stand-in `exec` during `$C`'s build.
- **EXPECTED:**
  - 2: the walk and the unit file wait, printing `WAIT — … waiting for main — old hand hold` at the start and each minute, still waiting at 3 min, no abort (R7 row "Old format, idle"; `pc-places.mjs:239-243`; plan D2). The build prints `Cannot confirm a heavy run by main — old hand hold. Continuing the build.` and runs, counted, `light: 1/4` (`:243-244`). The new `exec` prints `gatelock: waiting — held by main — old hand hold (last sign of life N min ago)`.
  - 3: `gatelock: not released — held by main — old hand hold on another branch. Use --force only if its work has ended.` (or `in another session`), exit 1 (`gatelock.mjs:228-236`; D4032 reading b).
  - 4: all three waiters go.
  - 5: `$C`'s heavy starts beside the walk: the accepted overlap (D4020). The walk is not failed by it. RECORD what the new status shows.
  - 6: `$C`'s build is in the new status' light count; the new heavy waits for it to end (`pc-places.mjs:449`).
  - If `$C`'s `owner.txt` carries a `manual-id:` line: it gives no membership (plan G5).
- **Disproves:** the walk or unit file aborting or starting under the old hand lock; the build waiting; the new `release` removing `$C`'s lock without `--force`.
- **Evidence:** `$C`'s `owner.txt`, the per-minute wait lines, status at each step.
- **Time:** 10 min. Alone.

## 13. One walk shared by a child process (R3 "Children use the owner's pipe")
- **Setup:** a second scratch script that opens one browser and starts `pcc-walk.mjs` as an asynchronous child (the preload passes on through `NODE_OPTIONS`, `pc-browser.mjs:9-12`). `WALK_BROWSERS=2`.
- **Action:** child ending (a) `finish`, (b) `throw`, (c) child hard-killed, (d) with `WALK_BROWSERS` unset.
- **EXPECTED:** status shows one booking of 2 places and one port throughout, never a second ticket. (a) the owner is neither failed nor uncertain; one passed history line at its own clean end (plan C6). (b) the child's browser closes, exit 1, the owner's group is failed: no passed line. RECORD the owner's printed lines. (c) the owner prints `Cannot confirm shutdown. Leaving the booking to expire.` and the places wait 15 min (`pc-places.mjs:793-798,537`). (d) the child is refused with `Retry with WALK_BROWSERS set to the combined peak and one preview.` (`:675,789`).
- **Disproves:** a third place; the child's browser open with no place; a passed line after (b) or (c).
- **Evidence:** status mid-run, both outputs, history diff.
- **Time:** 6 min. Alone; (c)'s clock runs alongside later scenarios.

## 14. Broken or dead locks a chat may meet (plan F4; A6 "Other risks"; shipping-steps recovery lines)
Hand-made lock folders in the disposable path only.
- **Action and EXPECTED:**
  - (a) `owner.txt` with a dead `holder-pid` and last line `child-pid: starting`: a build and a walk wait with `(live heavy process, last beat N min ago)` (plan F4; `gatelock.mjs:110`). `release`: `gatelock: not released — still running — …`. `release --force` within 3 minutes: the same refusal; after 3 minutes: `gatelock: released` (`:219-225`; shipping-steps "only after three missed beats").
  - (b) dead `holder-pid`, dead `child-pid: 999999998`: a walk prints `Heavy hold is gone. Ignoring it.` and goes; the next `exec` breaks it.
  - (c) folder time set back 2 h 5 min, live-looking owner: next `exec` prints `gatelock: broke a stale lock (no sign of life for 125 min) — …` (`:372`).
  - (d) lock folder with no `owner.txt`, older than 10 s: a unit file ends with `Cannot verify unreadable heavy owner. Check the heavy owner and retry.` after about 4 tries; a build warns and goes on after about 450 ms (R7 last row; `pc-places.mjs:231-234,380`). `release` removes the empty folder.
  - (e) Windows only: `owner.txt` held open with no sharing by a PowerShell handle for 10 s while a build, a unit file and a walk start; and a terminal whose current folder is the lock folder while an `exec` ends. RECORD each line and whether the release succeeds.
  - (f) `places.json` made invalid: a walk, a build, `status`, a heavy `exec`. RECORD each line (expected by the code: status `Cannot read PC bookings: …`; the build runs uncounted with a warning; the heavy refuses to start and leaves no lock, `gatelock.mjs:362-365`).
- **Disproves:** (a) released early; (b) or (c) blocking work; (d) a unit file waiting for ever; (f) a heavy run starting with the count unknown.
- **Evidence:** each fixture's `owner.txt`, each command's output and exit code.
- **Time:** 8 min, 3 of them waiting. Alongside scenario 7's clock only if its queued heavy has not started.

## 15. The guard's answers (plan G4; D4021; §E)
No command is run: each case is JSON piped to `$A/.claude/hooks/push-guard.mjs` with `RAPTOR_GATE_LOCK` set to the disposable lock; exit 2 means refused.
- **Cases and EXPECTED:**
  - `RAPTOR_GATE_HOLDER=123 npx vitest run` (Bash) and `$env:RAPTOR_GATE_HOLDER = '123'; npx vitest run` (PowerShell): `LOCK GUARD ([PUSH-LOCK-GUARD], D4032): refused — RAPTOR_GATE_HOLDER is inherited from gatelock exec, never typed. …` (`push-guard.mjs:497-498`).
  - `export RAPTOR_GATE_HOLDER=123; npx vitest run`: refused as needing the lock (§E).
  - bare `npx vitest run`, lock free: `refused — a full check run needs the PC lock … Run: cd "<dir>" && node "<…>/gatelock.mjs" exec "<branch> — <what>" -- npx vitest run` (`:476-483`).
  - `npm run build` while a stand-in `exec` from `$B` holds the disposable lock: `refused — another chat holds the PC lock. Held by: … Retry this command after the exclusive run.`
  - `HP_SHOTS=x WALK_PORT=auto node scripts/handpass/pcc-walk.mjs chromium shared finish 5 1 0` without the import: `WALK GUARD: run …` with the import added right after `node` and every setting kept (D4021's first fix; `:447-455`).
  - `npm ci` from `raptor-port`: `INSTALL GUARD: from raptor-port run npm run pc -- ci …`.
  - `node -e "require('./scripts/x.mjs')"`: the known-gaps note (D4021).
  - The same vitest case sent as a real chat command with the disposable lock typed as a prefix: RECORD whether the guard judged the real lock (expected by `:528`).
- **Disproves:** a typed key allowed in either shell; a suggested command that drops `HP_SHOTS` or `WALK_PORT`.
- **Evidence:** each JSON, the reply text, the exit code.
- **Time:** 5 min. Alongside anything.

## 16. Browser tests and the Leave War file beside walks (D4000; D4020, the agents' choice)
- **Action:** `$A`: `npm run test:e2e -- e2e/geometry.spec.ts --workers=6`; at once `$B`: `npm run test:e2e -- e2e/medical.spec.ts --workers=4`; repeat with a 4-browser walk open. Then `npm run e2e:leave` during a walk, and a walk during it. Ctrl-C one test run mid-way.
- **EXPECTED:** test places never above 8 (`browser tests: n/8`), all places never above 12, the second run gets the workers that fit and Playwright's own worker count matches (`pc-places.mjs:249-255,1024`). The Leave War file and a walk never overlap (`:223-224`). After Ctrl-C: RECORD when the places return.
- **Disproves:** more than 8 test browsers; the Leave War file beside a walk.
- **Evidence:** status mid-run, Playwright's "Running N tests using M workers" line.
- **Time:** 9 min. Alone.

---

## The earlier lists (`SCENARIO-INPUTS-392.md`): kept and dropped
- **Kept:** builds beside a walk (reader 1 #1, reader 2 #3) in 1, 2 and 14f; twelve held and an extra walk waits (r1 #2) in 2; all-or-nothing groups (r1 #4, r2 #7) in 2 and 3; the staged walk against a heavy run (r1 #5, r2 #1) in 4; heavy only after walk and light end (r1 #6) in 4; the direct-launch and child routes (r1 #7, r2 #4, #5) in 6 and 13; abrupt stop and the 15 minutes (r1 #9, r2 #9) in 7; the older checkout (r1 #10, r2 #10) in 12, with the redesign's new outcome that a unit file also waits and a build warns and runs; browser-test caps and the Leave War file (r1 #3, #8; r2 #6, #8) in 16; the guard's commands (r2 #12, first half) in 15.
- **Dropped as moot:** reader 2 #2 (stopping a hand `take` while it waits): `take` on the checks lock no longer exists (D4032); scenarios 8a, 8b and 9 replace it. Reader 1 #11 and reader 2 #11 (FULL fixtures): FULL's changeover code is removed (plan piece 4) and FULL never went live; the go-live check in scenario 1 and the old-format lock in 12 and 14 replace them.
- **Dropped as untouched by the redesign:** the sender's dry run (r1 #12, r2 #12 second half): plan A3 lists `walk-send.mjs` unchanged. Only `status --for-walk` is read, in scenario 4.
- **Not designed, held by unit tests only:** the booking clock's one-minute handover (plan B1–B7) and the writer-cleanup retry (A1–A5). Neither can be produced on a real PC without faking time or a delete refusal. Say so in the evidence sheet.

## Ranked by risk (highest first)
1. **8** Ctrl-C at each stage (two stages have no handler; Windows shells differ).
2. **11** real heavy runs and surviving workers (the plan's own open question).
3. **4** heavy waits behind a walk, nothing starts under it.
4. **10** several checks as one command.
5. **6** real engines ended three ways and crashed.
6. **5** heavy and walk racing.
7. **12** the older checkout.
8. **7** endings that expire at 15 minutes.
9. **2** then **3**, two walks and same-instant arrivals.
10. **9** hand hold refused.
11. **14** broken and dead locks.
12. **13** the child process.
13. **15** the guard.
14. **16** browser tests and the Leave War file.
15. **1** is the gate for all of them and runs first whatever its rank.

## Time
- Sum of the parts: 1 (10) + 8 (14) + 11 (32) + 4 (7) + 10 (8) + 6 (9) + 5 (8) + 12 (10) + 2 and 3 (8 together) + 13 (6) + 16 (9) = 121 min, with 7, 9, 14 and 15 running inside scenario 7's 17-minute clock (about 17 min more of wall time, since that clock blocks heavy scenarios). **Total about 2 h 20 min** in that order.

## To fit about 1½ hours, cut in this order
1. **16** (9 min): the redesign did not change the test caps or the Leave War rule; D4081 does not name them; unit tests hold them.
2. **11e and 11f** (7 min): the Tracker smoke repeats what the unit and browser runs show about workers; the hookless run is a route chats' guard already refuses. Keep 11a–d: A6 asks for real runs.
3. **13** (6 min): the pipe route was kept from round 5 and its endings are held by C6 and C8.
4. **3 and the 15 repeats of 5 down to 6** (about 8 min): the same-instant cases are the least likely to show on a real PC what the unit tests miss.
5. **14e, 14f and 7d** (about 5 min): record-only items with no named expectation.
6. **11b shortened** (4 min): kill the registered tree at once instead of watching 2 minutes.
That leaves about 1 h 35 min and still covers D4081's six and A6's four.

## Points I would have the host watch (from reading only, not run)
- A Ctrl-C while `exec` is still waiting or draining has no handler (`gatelock.mjs:597-598`): the lock is left with a dead owner, and plain `status` prints it as "held by …" with no sign it is dead (`:554`).
- A successful interrupt prints nothing (`:510`); the only signs are exit 130 and `status`.
- `finishWalk` prints nothing on success; the drain line names nobody.
- The guard judges the lock of the chat's own environment, so a typed disposable lock does not reach it (`push-guard.mjs:528`).
- `status` itself expires bookings; a fast poll changes what it measures.
