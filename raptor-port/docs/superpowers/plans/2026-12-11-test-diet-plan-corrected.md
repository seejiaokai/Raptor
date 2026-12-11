# [TEST-DIET] the corrected plan (D3901, D3902) — a second fresh Fable, 11 Dec 26

This replaces `2026-12-11-test-diet-fable-plan.md` (left untouched) and stands on its own. It takes both blind reads
(`docs/superpowers/briefs/2026-12-11-test-diet-plan-astra-read.md`, `…-opus-read.md`); every point of theirs is
answered in the table at the end. I changed nothing in the app, its tests or its checks, and ran no test. I read the
code each point names and say below what I checked myself.

**Nothing is built until he has seen this plan and the night's figures (D3902).** Tonight's measurement (step 0)
changes no tracked file.

Every minute figure is marked **measured** (with its source) or **estimate**.

## 1. Where things stand — checked in the code

1. **The project is public, so his PC's automatic check never runs today** (D1408, D1530, D106). The `pc` job in
   `.github/workflows/deploy.yml` runs only when `github.event.repository.private` is true. GitHub's machines do the
   full check (D1086), about 7 minutes near `main` after pull request 946 (the figure told to him under D3900; I did
   not re-measure it). His "45 minutes to an hour" applies only once the project is private.
2. **One real PC measurement exists** — measured, the logs in `C:\Users\User\AppData\Local\Temp\raptor-gates\`
   (10 Dec 26, 22:14–22:57), a chat's own full run of a batch-sized set, PC load unknown:

   | Part | Time (measured) | Note |
   |---|---|---|
   | Unit tests | 20 min 17 s | 1,325 files; 21,846 passed, 5 expected to fail, 21 skipped, 16 to-do (21,888) |
   | Build + the original's 728 | about 20 s | |
   | Browser tests | 12 min 52 s | 8 workers; 1,621 passed, 183 skipped (1,804); rebuilds first |
   | Tracker smoke | 5 min 57 s | 472 passed; rebuilds again |
   | Rule check | about 1 s | |
   | Document check | 3 min 18 s | |
   | **Whole run** | **42 min 46 s** | |

   The unit step already fills the machine: about 18,100 s of worker time in 1,217 s of clock time is about 15
   workers busy throughout (measured, from the log's Duration line). The PC has 8 cores / 16 threads / 47.9 GB.
3. **The `pc` job is not that run.** Checked in `deploy.yml`: it installs (`npm ci`), builds, runs the 728, the unit
   tests, installs Chromium, runs the browser tests at **6** workers, then the smoke. It does **not** run the rule
   check or the document check (they are `docs-guard.yml`'s, on GitHub's machines). It builds three times, exactly as
   the chat's run does (the build step, Playwright's own server start, the smoke) — the first plan's "adds a second
   and third build" was wrong. Under GitHub's runner `CI=true`, so Playwright retries once and refuses `test.only`
   (`playwright.config.ts`).
   - **So the job's time today is an estimate: about 42–47 minutes** for the batch-sized set = 42 min 46 s measured,
     less 3 min 19 s (the two checks it does not run), plus install, checkout and browser install (estimate 1.5–3.5
     min), plus browser tests at 6 workers instead of 8 (estimate 1.5–4 min).
   - Its limit is 45 minutes. **A timeout is a credible risk, not established.** Tonight's run R1 measures it.
4. **Two private-path gaps, both confirmed.** `held-by-runners` (the check that every test the register names ran
   and passed) is skipped whenever `pc` runs — its `if` is the exact complement — and `scripts/ci/checks-passed.mjs`
   passes on `pc === success` alone. The `pc` job takes no checks lock.
5. **The lock folder is in his user folder** — `join(homedir(), '.raptor-gates-lock')` in both
   `scripts/gatelock.mjs` and `.claude/hooks/push-guard.mjs` (line 414), and written into D228's own text. The
   runner is a Windows service under NETWORK SERVICE, with another home folder. `RAPTOR_GATE_LOCK` set only in the job
   would give the job a lock no chat looks at.
6. **Where unit time sits** — measured on GitHub's machines (`src/testing/unit-times.ts`, recomputed by me after
   pull request 946; the list now also carries 226 files that are not on `main`, which the sequencer ignores):
   `main` has 1,116 files, 7,999 s. Screen tests (`.tsx`) 92.7%; Leave War screen tests 34.8%; the heaviest 20 files
   34.0%, 50 files 56.5%, 100 files 73.5%. These are sums of test time, not clock time on the PC.
7. **The after-paint cost — corrected.** Two profiled files (the first plan's `traffic-marks`, the Opus read's
   `histlist`) put about half the file's time in `refreshHighlights` and what it calls. Broken down per call by the
   Opus read (I read its scripts and the code, I did not re-run the profile):
   - the whole-page searches `document.querySelectorAll('.puck[data-person]')` and `('[data-warnkey]')`: 20–27%;
   - `paintTimeGaps`, nearly all in its one whole-page search: 18–20%;
   - the per-puck loop, where every `closest()` lives: under 2%.
   The first plan's fix ("resolve the containers once instead of `closest()` per puck") aimed at the 2%. In the
   code, with no warning focused and no new flag the loop calls `closest()` not at all.
   The cost is jsdom's selector engine. `highlights.ts` itself records (6 Sep 26) that a selector-based rewrite of
   this pass came out **slower in Chrome** (23 ms against 11 ms at 4× slowdown). So nothing here promises a faster
   app, and a change could make the real app slower.
8. **Order of the unit files.** Without `--shard`, `TimedSequencer.sort` keeps vitest's own order. I read vitest
   4.1.10's `BaseSequencer`: it runs the longest file first **from its results cache**
   (`node_modules/.vite/vitest/…/results.json`), and with no cache, the largest file first. A chat's run has a warm
   cache (the file exists on his PC, shared by every copy whose `node_modules` links to the main folder's). The `pc`
   job runs `npm ci`, which wipes `node_modules` and the cache with it, so there the heaviest files can start late.
   `npx vitest run --shard=1/1` is accepted by vitest (index ≤ count) and makes `TimedSequencer` sort longest-first
   from the listed times — no code change needed to measure it.
9. **Fixed waits.** `e2e/app.ts` `login` ends with `waitForTimeout(400)`; across 1,621 tests on 8 workers that is
   about 1.4 minutes of clock time (estimate). Proving its removal safe means the whole browser suite several times
   over under the lock (the Opus read: about 65 minutes) — poor value until the project is private.
10. **Pull request 946** (merged 11 Dec 26): the unit list was refreshed and GitHub's scheduler browser legs are now
    split by measured file time (`scripts/ci/e2e-parts.mjs`, `scripts/ci/e2e-times.json`). Nothing in this plan
    depends on the older state: the first plan's unit shares already match the refreshed list. One new duty follows:
    a step that changes a browser file's time, or splits or renames a test file, refreshes both timing lists in the
    same change (step 6), or GitHub's parts go uneven.

## 2. The order, and what each step brings him while the project stays public

| Step | When | What it brings while public |
|---|---|---|
| 0. Night measurement | tonight (D3902) | Real figures in place of estimates. No change to anything. |
| 0b. Price GitHub's paid machines | by day, no PC time | A figure for the "stay on GitHub once private" option. |
| — | **the corrected plan and figures go back to him; nothing below is built before his word** | |
| 1. Raise the `pc` job's time limit | on his go | Nothing today (the job never runs). It costs nothing and removes a red first run on the day he goes private. A workflow change: live only on his "merge live". |
| 2. Lighten the heaviest tests | on his go, in small batches | GitHub's run perhaps 0–1 minute shorter (estimate); a chat working on one of the heavy files waits less (`histjump` alone is about 5.5 minutes on the PC, measured by the first plan); slow cases move away from the 20-second limit. Most of the gain is for the private day. |
| 3. Side-by-side script for a chat's own full run | only if the night shows a gain of about 5 minutes or more | Little: chats rarely run the full set on the PC while public (D1086). It is the part that can be built and tested now. |
| 4. Wire the `pc` job (script, shared lock, register check, limits) | **only once he sets a date to go private** | Nothing — the job cannot run or be tested until then, so it is not built ahead. |
| 5. Proven repeats removed | with step 2, as met | Seconds. |
| 6. Refresh the timing lists, re-measure, report | after 2–5 | GitHub's parts stay even. |

## 3. Night measurement (step 0)

This chat builds and runs it tonight. **No step edits a tracked file, pushes, or touches `main`.** Everything written
goes to `D:/raptor-work/348-test-diet/`.

### 3.1 What it must answer
- (a) Today's full check on `main`, gate by gate — and the `pc` job's own sequence, which has never been timed.
- (b) What the cheap side-by-side saves, and what it costs the unit step.
- (c) Whether the unit step ends sooner with the heaviest files started first, and with fewer workers.
- (d) Where the time goes inside two or three of the heaviest unit files (per call, as the Opus read did).

### 3.2 Set-up (by day, before he sleeps — about 15 minutes, estimate)
1. `git fetch origin main`, then `git worktree add --detach D:/raptor-work/348-test-diet/main-copy origin/main`
   (a lean copy; the walk pictures are not needed). Record the commit.
2. In `main-copy/raptor-port`: if `node_modules` exists and is a link (`(Get-Item node_modules).LinkType`), remove
   the link only (`cmd /c rmdir node_modules`) — never `npm ci` through a link to the main folder's packages. The
   copy gets its own packages in run R1.
3. Scratch scripts, all under `D:/raptor-work/348-test-diet/measure/` (untracked, outside every checkout):
   - `night.mjs` — the outer loop: for each run in the order of 3.4, wait for the lock, start the run, write
     `night.log`. Started detached, from `main-copy/raptor-port` by its full path.
   - `run-one.mjs <run id>` — one run, started through the lock (3.3).
   - `sample.mjs` — every 5 s one CSV line: time, run id, the part running, processor busy % (from `os.cpus()`
     deltas), free memory in MB (`os.freemem()`). The lowest free memory of a run stands in for peak memory.
   - `summarise.mjs` — reads each run's folder and writes `summary.md` and `summary.json` (3.6).
   - `prof/` — the profiler set-up of 3.5 (d).
4. **Dry run by day** (one small unit file, no lock needed — D228): the unit command with every flag of 3.4 on one
   file, to confirm that the JSON report carries each file's `startTime` and `endTime`, that `--shard=1/1` and
   `--allowOnly=false` are accepted, that the sampler writes, and that the profiler writes a profile. A flag that is
   refused is fixed by day, not found at 02:00.
5. Ask the app to keep the PC awake for the night.

### 3.3 The lock, the clock and the traps
- **The lock (D228, D976).** Each run is one call from `main-copy`:
  `node raptor-port/scripts/gatelock.mjs exec "348-test-diet — night measure <run id>" -- node D:/raptor-work/348-test-diet/measure/run-one.mjs <run id>`.
  `exec` takes the lock, refreshes it every minute, releases it when the run ends or is stopped, and writes the
  holder's process so a killed run's lock is broken at once. **One `exec` per run**, so the lock is free between
  runs and another chat's full run can take its turn.
- **Another chat holds it.** `night.mjs` reads `status()` (imported from the copy's `gatelock.mjs`) every 30 s and
  starts the run only when the lock is free. It waits as long as the night's clock allows: it gives up on a run only
  when the time left before the hard stop is less than 1.3 × that run's expected time, logs the holder's first line
  and the minutes waited, and goes to the next shorter run. It never breaks or deletes another chat's lock; a stale
  one is `gatelock`'s own to break. The wait is recorded apart from the run's time.
- **The clock.** A hard stop 6 hours after the start. No run starts that cannot end inside it. Each run also has its
  own limit of 2 × its expected time; past it `night.mjs` stops the run's whole process tree (`taskkill /T /F` on the
  `exec` process), which leaves a lock the next `take` breaks as "gone".
- **The silent-pass traps, and how each is avoided:**
  1. *`CI=true` settings* (one retry, another worker count, `.only` refused only there). `run-one.mjs` builds each
     child's environment itself: `CI` and `GITHUB_ACTIONS` removed for every run but R1; R1 sets `CI=true` on purpose.
     Every unit command carries `--allowOnly=false`; every browser command carries `--forbid-only`, and
     `--retries=0` on every run but R1. Each browser report's count of tests that passed only on a retry is recorded.
  2. *Stale reports.* Each run writes into a new folder `measure/<run id>/`; `run-one.mjs` refuses to start if the
     folder exists. Reports are written by absolute path there, never into the copy's `results/`. Playwright's own
     output folder is sent there too (`--output`).
  3. *Fixed ports left busy.* The job's ports 4273 and 4279, and 4173, 4179, 4180, are read at the start of every
     run and their state recorded; the night never uses them and never stops a server it did not start. Its own ports
     come from `gatelock.mjs`'s `freePort` (4300–4399), chosen after the lock is held. A server the night starts is
     stopped by its own process id (the tree), and the port is confirmed closed before the run is called finished.
  4. *Stray `APP_URL` / `PORT_URL`.* Removed from every child's environment, then set by `run-one.mjs` alone:
     `PORT_URL` to the run's own port; `APP_URL` only in the side-by-side runs, to the run's own server. Also
     removed: `SMOKE_PART`, `E2E_PART`, `E2E_CPU_THROTTLE`, `TZ`.
  5. *A faster run that ran less.* A run's figures count only if its totals equal the first baseline's: unit files
     and tests passed / skipped / to-do / expected to fail; browser passed / skipped; the smoke's pass count; each
     other gate's exit code 0. `summarise.mjs` marks a run that differs as **not comparable** and says why.
  6. *A rebuild under a live server* (the 7 Oct 26 trap). In the side-by-side runs only step 1 builds; the summary
     checks the browser log for a build and that `dist/index.html`'s time stamp did not change after the server
     started.
- **At the end:** `git -C main-copy status --porcelain` must print nothing (recorded); the lock is confirmed free
  or held by someone else; no server of the night's answers on its ports.

### 3.4 The runs, in order
All commands run from `main-copy/raptor-port`. "U" is the unit command:
`npx vitest run --allowOnly=false --reporter=default --reporter=json --outputFile.json=<run folder>/unit.json`.
"E" is the browser command: `npx playwright test --reporter=line,json --forbid-only --retries=0 --output=<run folder>/pw`
with `PLAYWRIGHT_JSON_OUTPUT_FILE=<run folder>/e2e.json`. Times are **estimates** for `main`'s set.

| Run | What, in order | Beside what | Expected |
|---|---|---|---|
| **R1** — the `pc` job's own sequence (answers §1.3) | `CI=true`, `GIT_TERMINAL_PROMPT=0`. `npm ci` → `npm run build` → `node reference/tfin.js` → `npm test` (plus the JSON reporter flags) → `npx playwright install chromium` → `npx playwright test --workers=6` (plus the JSON reporter) → `npm run smoke:tracker`. Each step timed. | one after another | 40 min |
| **R2** — today's full check, a chat's way (a) | U → `npm run build` → `node reference/tfin.js` → E → `npm run smoke:tracker` → `node scripts/rulecheck.mjs` → `node scripts/docsize.mjs` (the order of `gatelock.mjs run`) | one after another | 35 min |
| **S1** — side by side, the cheap form (b) | `npm run build` → `node reference/tfin.js` → start one server (`npx vite preview --port <P> --strictPort`) → **lane 1:** U. **Lane 2, started the same second:** the smoke with `APP_URL=http://localhost:<P>/`, then the document check, then the rule check → when both lanes have ended: E with `E2E_PORT=<P>` (outside CI Playwright reuses a server already answering, so it does not build) → stop the server | smoke + document check + rule check beside the unit tests | 28 min |
| **R3** — R2 again | as R2 | one after another | 35 min |
| **S3** — the side lane beside the browser tests instead | build → 728 → server → U alone → then E, with lane 2 (smoke, document check, rule check) started the same second as E → stop the server | smoke + document check beside the browser tests (8 workers leave cores idle; the unit step does not) | 28 min |
| **C1** — unit only, heaviest first (c) | U with `--shard=1/1` added | alone | 13 min |
| **D** — the profiles (d), 3.5 | three single files | one after another | 15 min |
| **S2** — S1 with a narrower unit step | as S1, U with `--maxWorkers=12` | as S1 | 29 min |
| **E10**, **E12** — browser width | build → server → E with `--workers=10`, then `--workers=12`, on the one server | alone | 12 min each |
| **C2** — unit only, narrower | U with `--maxWorkers=12` | alone | 14 min |

- **Total: about 4 hours 30 minutes of runs (estimate)**, leaving about 1.5 hours of the 6 for waiting on the lock.
  The order puts what the plan most needs first; whatever the clock cuts is the last rows.
- **Why these overlaps and no others.** The unit and browser tests are never run together: both want every core.
  The smoke (one browser), the document check and the rule check (one process each) are the only parts small enough
  to hide. S1 hides them beside the unit step, which already fills the machine, so it shows what the hiding costs the
  unit step; S3 hides them beside the browser tests, which leave cores idle. S2 asks whether three fewer unit workers
  pay for themselves with a neighbour running.
- **R1 comes first** because it installs the copy's packages, and its unit step then runs with no results cache —
  the `pc` job's real condition (§1.8). R2 and R3 then run on a warm cache, as a chat's run does. C1 against R2's unit
  step shows whether the listed-time order beats vitest's own; R1's unit step against R2's shows what a cold cache
  costs.
- **R1 differs from the real job in four ways, all recorded in the summary:** Node 24 on his account against the
  job's Node 22; drive D against the runner's C; his account against NETWORK SERVICE; free ports against 4273/4279.
- **Left out of the night, and why.** The batch branch (chat 344's; its set is the 10 Dec figure above). A unit
  width of 10 and a browser width of 6 alone (R1 gives 6 under `CI=true`). Unit and browser tests together. Anything
  that needs a tracked change: a longest-first order from a cold cache without `--shard`, Playwright with its server
  setting removed, the register's runner check on one machine.

### 3.5 What is recorded
- **Per run, per part:** start and end (ISO time), seconds, exit code, the command line as run, the environment
  handed to it (names and values of the settings in 3.3 only).
- **Unit step:** vitest's own Duration line; from `unit.json`, each file's start and end; the order the first 30
  files started in; **the 15 files that finished last and when the last one finished** against when the step would
  have ended without it; the slowest single case and its seconds against the 20-second limit; every case over 10 s.
- **Browser step:** the workers line, passed / skipped / passed-on-retry counts, the 10 slowest files.
- **The machine:** the sampler's CSV; per part, mean and highest processor busy %, lowest free memory.
- **The lock:** minutes waited before each run and who held it.
- **(d) The profiles.** `src/ui/histjump.test.tsx`, `src/ui/availwin.test.tsx` and
  `src/leavewar/ui/personwindow.test.tsx`, one at a time, each through a scratch configuration under `measure/prof/`
  that names the one file, the repo's own set-up file for its project (`src/testing/marks-guard.ts`; for the Leave
  War `src/leavewar/test-setup.ts`, `environment: 'jsdom'`, `globals: true`, `env.TZ: 'Pacific/Midway'`), a scratch
  set-up file that starts Node's inspector profiler in the worker and writes it in `afterAll`, `fileParallelism:
  false` and a 60 s case limit — `npx vitest run --config <that file>`. This is the Opus read's method; its scripts
  (`vitest.prof.config.mjs`, `profsetup.ts`, `incl.mjs`, `kids.mjs`) are in
  `C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\opus-diet-read\` — copy them into `measure/prof/`
  by day, since a scratchpad can be cleared. Per file, as a share of the file's time: `refreshHighlights` with
  everything it calls; its own `querySelectorAll` calls; `paintTimeGaps` and its `querySelectorAll`; every `closest`
  under either; `paintArm`, `paintSelRings`, `paintFreshAdds`; for the Leave War file, `render` and the test's own
  look-ups. Profile only — no trial patch tonight.

### 3.6 Where the results go
`D:/raptor-work/348-test-diet/measure/` — `night.log`, `sample.csv`, one folder per run (`<run id>/` with each
part's log, `unit.json`, `e2e.json`, `env.json`), `prof/*.cpuprofile`, and `summary.md` + `summary.json`. In the
morning the host reads the summary, opens the logs behind any figure it will quote, and writes the measured figures
into the brief `docs/superpowers/briefs/2026-12-12-pc-measure.md` (notes only), each beside this plan's estimate.

## 4. The design for the private day (steps 3 and 4) — a contract, not yet a build

Built only as §2 says. The night's figures choose the lanes and widths; what is fixed now is what the script must
guarantee.

1. **Every check has a named place.** The list is written once, independently of the script: build, the 728, unit
   (both projects), browser (all three projects), the smoke (whole, never a half), the rule check, the document check
   — and on the `pc` path the register's runner check. A failing-first test compares what a run recorded against that
   list: each ran exactly once, whole, and any failure fails the run and is named. (The first plan counted the
   document check in its saving but gave it no lane.)
2. **A check that runs must run all of itself.** The script clears `SMOKE_PART`, `E2E_PART`, `APP_URL`, `PORT_URL`
   and sets its own; pins `--allowOnly=false`, `--forbid-only` and `--retries=0` on both the chats' path and the
   job's, so what is measured is what runs; writes reports to a folder made for this run and refuses a report older
   than the run's start; and checks both unit projects and all three browser projects are in them.
3. **One build, one server, owned.** Playwright's server setting is dropped entirely when a served address is given
   (with `CI=true` Playwright will not reuse a server on its port — it refuses to start), the script picks free ports
   (the job stops fixing 4273/4279) and stops its own server by process at start and exit, so a cancelled run cannot
   block the next. A test holds that nothing builds after the server is up.
4. **Install stays clean for now.** `actions/checkout` cleans the folder and `npm ci` wipes the packages; skipping
   the install is dropped from this plan (the saving of 1–2 minutes is not worth a stale-package or stale-report
   risk). If wanted later: a cache outside the checkout, keyed on the lock file, Node's version and a
   finished-install mark.
5. **The lock is shared by every participant, or not claimed at all.** How the service account and the chats come
   to share one folder is his choice (Q4). Whichever he picks: mutual exclusion tested both ways, each account able to
   break the other's dead lock, the lock held until every child and the server have stopped (today `gatelock` tracks
   one child), cancellation tested with several children alive. The job's time limit covers waiting for the lock (a
   chat's full run, or a walk's hand-taken lock of up to 2 hours) plus the run, with a tighter limit on the run step
   itself.
6. **Widths come from two ladders**, unit and browser, and the pick is the fastest *stable* pair with headroom, not
   the widest: zero cases passing only on a retry, no case over 10 s that was under it alone, failure and
   cancellation exercised, not only green runs.
7. **The Leave War's time zone.** One vitest process, forked workers, no lane-wide `TZ`. Added: a test that a Leave
   War worker reads `Pacific/Midway` and a scheduler worker does not — proof from inside the workers, not from the
   configuration's words.
8. **The heaviest file first on a cold cache.** `TimedSequencer.sort` orders by the listed times without `--shard`
   too, if C1 and R1 show it matters.
9. **The register's runner check runs on the PC path** in a one-machine mode (`held-by-runners.mjs` today expects
   GitHub's leg names), and `checks-passed.mjs` stops passing on `pc` alone.
10. **The first private run is watched**, gate by gate, as the service account on C.

## 5. Lightening the heaviest (step 2)

**2a — profile, then stop or go.** Tonight's three profiles plus the two in hand. Then, by day, a scratch patch (not
committed) of the after-paint passes, timed on those files. **Go only if** the scratch patch saves at least a fifth
of those files' time **and** `npm run perf` in a real browser is no worse (below). Otherwise the app's code is left
alone and the work is test-side only.

**2b — the after-paint passes (app code; only on Q2's yes and 2a's go).**
- Target: the whole-page searches, not the per-puck look-ups (§1.7). The shape of the fix is chosen from the
  profiles, not here.
- **Reach is kept whole.** Today both passes cover every `.puck[data-person]` and `[data-warnkey]` on the page —
  palettes, the Availability window, previews, View-only Sched, the board. A rewrite scoped to known containers
  silently drops the rest. Either the whole-page reach stays, or a standing test proves every puck on the page is
  visited.
- **Proof 1 — old against new, from identical fresh worlds.** The passes keep state (`TIME_RED`, the landing
  marks, `NEWFLAGS`, the one-use `PENDING_HOLD`, the timers of `paintFreshAdds`), so the old and new copies each get
  their own freshly built world; never the same world twice. Compared after every step of a **sequence**: classes on
  every element **and** the remembered state (`TIME_RED` above all). Sequences: typing a time, clearing it, a
  refused entry, a delete, Undo and Redo, a reorder, a plan change, a squadron change.
- **Surfaces and states driven:** the week, editing and View-only; the board open and closed; the frozen look, with
  and without its own warnings; palettes and the Availability window; a section held round the caret. Warning focus
  at each severity, the dashed "echo" case, a new flag, search, selection, armed.
- **Proof 2 — the real browser.** `npm run perf` before and after (`docs/performance.md` Part 1, required of any
  rendering change), because the earlier rewrite made Chrome slower. No worse, or the change does not go in.
- **Proof 3 — the walk.** A WALK-tier bug check of the schedule, with the transitions above and a first-frame look
  (the page held in place, scroll and caret unchanged). Matching classes cannot show those.
- Nothing is promised to him about the app's speed. "Unchanged" is a requirement to prove, not a claim.
- The multi-squadron permission tests mount the same app, so this change reaches them though their files are not
  touched: chat 344 is told first, and its files are run.

**2c — the Leave War's heavy files, a few at a time.** Each draws the year-wide grid afresh per test. Lighter:
a shorter open period where a case needs only a window; direct look-ups in place of whole-page scans. Per file,
before and after: identical titles and executed-assertion counts; **a written list of the date boundaries, roles and
transitions the case needs, each still inside the smaller fixture**; a direct look-up keeps any "exactly one such
element" check; three deliberate breaks that must fail at the same assertion as before. The OIL files
(`oilplaceholderclaim`, `oilmode`, `balances`) are Fable's.

**2d — browser fixed waits.** The larger written waits per file (D87), each proved by `--repeat-each=5` on that
file and once under the slow-machine switch. **Sign-in's shared 400 ms is left alone until a private date is set**
(§1.9).

**2e — the multi-squadron files** wait until that work is live (Q5); splitting `msq-guard-open` is a pure move its
own chat can make.

## 6. Repeats (step 5) — D3901's guard

**No test goes unless the plan's ledger shows the stronger test that repeats it.** All three proofs, each
strengthened by the reads:
1. **The map.** Every `expect` of the test to go is matched to an equal or stronger one in the test that stays —
   matched on **where in the sequence it sits and by which route it is reached**, and on the scenario's role, dates
   and starting state, not on its text alone. One with no twin is first added to the kept test, in an earlier commit.
2. **The break check**, in a scratch copy. The original fault put back (the fix commit reversed) plus two more small
   breaks of the guarded behaviour. **Where no fix commit exists or it no longer applies** (a test written from a
   spec): a named, hand-made break of the behaviour the test guards, written in the ledger. Both tests must go red,
   and **the kept test must fail at the intended assertion** — both failing because set-up crashed proves nothing. A
   break that reds only the test to go means it is not a repeat. Three breaks are supporting evidence, so proof 1
   carries the weight.
3. **The records.** Every ruling the test names is named by the kept one (`rulecheck`, the document check). A row of
   `docs/held-by-tests.md` moves to the kept test with its proof in the same change, or the test is untouchable. So
   every ruling stays held by a test (D3380, D3392, D3306).

**Never removed:** the only test naming a ruling; the failing-first test of a fault he found (the order's §7.11,
D1410's set, D1297); the canaries; the 728; anything on chat 344's branches.

**The ledger** (removed → kept → map → breaks and the assertion each failed at → seconds saved) is put to him
before anything is removed.

**The pilot is four overlapping candidates, not a proven repeat.** `src/state/msq-undo-worlds.test.ts` (15 cases)
and `src/state/midnight-swap-undo.test.ts` (6 cases), both on `main`, neither in the register (checked). Four titles
are shared; the older file's other 11 cases stay whatever happens. Two assertions exist only in the older file and
would move first. The two files pin different moments: the older forces 149's world with its `enter()` helper (which
itself asserts the Leave War loaded) after the sign-in back-and-forth; the newer checks the unit before it. The break
check — a sign-in that swaps the war back — decides. Saving: about a second (estimate).

Nets for candidates stay as the first plan had them (same title in two files; a header saying it repeats another;
browser cases that use nothing only a browser has). The "8.7% of unit time" figure bounds only the files *named*
like a reader's proof, not repeats in general, and "days for under a minute" for a full sweep is not established —
three pairs were read.

## 7. Savings, recomputed

Batch-sized set (the only measured one). **Every figure but the first is an estimate until the night.**

| | The `pc` job, once private | A chat's own full run |
|---|---|---|
| Today | **42–47 min — estimate** (§1.3) | **42 min 46 s — measured** (10 Dec 26) |
| Smoke beside the unit tests; one build | −4 to −6 (5 min 57 s hidden, less 0.5–2 of contention; two fewer builds about 0.5) | — |
| Smoke, document check and rule check beside the unit tests; one build | — | −6 to −8 (9 min 16 s hidden, less 1–3 of contention) |
| Browser tests at 8 workers, as chats run them | −1.5 to −4 | 0 |
| Skip the reinstall | dropped (§4.4) | — |
| **After side by side** | **about 32–41** | **about 35–37** |
| After-paint passes (only if 2a says go) | 0 to −3 | 0 to −3 |
| Leave War heavy files | −0.5 to −1.5 | −0.5 to −1.5 |
| Browser fixed waits (without sign-in's) | 0 to −0.5 | 0 to −0.5 |
| Heaviest first on a cold cache | 0 to −2 | 0 |
| Repeats | seconds | seconds |
| **After everything** | **about 31–37, centred near 34** | **about 31–36** |

- The first plan said 24–28. Its own table summed to 24–30; it credited the `pc` job with the document check it
  does not run, treated the overlap as free on a machine the unit step already fills, and priced the after-paint fix
  on the wrong code. Both reads put it at about 31–36; my recomputation agrees.
- For `main`'s smaller set (estimates, scaled by the unit list): a chat's run about 33–35 today, the `pc` job about
  33–38; after everything about 25–31. Tonight's R1, R2, R3 replace these.
- GitHub (about 7 minutes today, as told to him): 6–7 after lightening — estimate.
- His PC cannot reach GitHub's time: GitHub lends about 80 cores across its legs.
- **A cost he has not been told:** once private, each push to a pull request locks the PC's full checks for about
  35 minutes, during which no chat can run a full check or a fanned-out walk; several pull requests a day is hours.

**Paid GitHub machines once private (step 0b, not ready to ask).** The switch already exists (`CI_ON_GITHUB`).
Astra's read cites US$0.006 a minute for GitHub's standard two-core Linux machine and says larger machines need an
organisation plan — I did not check these. Private-repo machines are two-core (the workflow's own notes record the
legs doubling in September), so paying does not by itself keep today's 7 minutes. Step 0b: add up the job minutes of
three recent runs (each job rounded up, the run on the pull request and the run after the merge both counted),
double it as a first estimate for two cores, check the current price list and the free monthly allowance, and bring
him one figure a month.

## 8. Risks and guards

- **A removed test was the only guard of something** → §6's three proofs, the ledger to him first, Fable removes,
  Astra and a fresh Opus read blind.
- **The side-by-side script skips or halves a check** → §4.1, §4.2.
- **The app-side change alters what a person sees, or slows the real app** → §5 2b's three proofs.
- **Lightening weakens a test** → §5 2c's boundary list and breaks.
- **The night's figures mislead** → §3.3's traps; R3 gives the run-to-run spread; a quiet PC flatters, so the report
  says so and one ordinary-day full run is added later if a decision turns on it.
- **Clash with the multi-squadron batch** (it changes `vite.config.ts`, `playwright.config.ts`,
  `e2e/geometry.spec.ts`, `src/ui/App.tsx`) → chat 344 is messaged before each step (D302).
- Any step under `raptor-port/src` runs the bug-check order. A `.github/` change, a hook change or a guide change
  goes live only on his "merge live".

**Rulings touched:** D89, D1530, D1408 (the private path; not reopened here). D228, D976 (the lock — its folder's
place only on his answer to Q4, then recorded with D201's sweep). D87 (waits). D1086, D1089 (unchanged: every area
still runs on every full check). D3392, D3380, D3306 (the register; the PC path gains the runner check). D1410,
D1297 (kept tests). D3373 (copies on D). D2232–D2238 (multi-squadron files). D3471, D3473 (readers; rule lines).

**Rule sentences proposed, for his go (Fable-written, D3473):**
- "A test is removed only as a repeat, never to save time alone: each thing it checks is shown checked at the same
  point, by the same route, by a test that stays; that test is seen to fail at that check with the app broken the way
  the removed one guards against; it names the same rulings; and the list is put to him before it merges."
- "Once the project is private, his PC's full check takes the checks lock like any chat's run, runs every check
  whole, and also checks that every test the register names ran and passed."

## 9. Questions for him

**Q1 — Lighten the slowest tests now, or wait?**
When it matters: today GitHub checks each change in about 7 minutes, so you are not waiting on this now. On the day
you make the project private, the check moves to your PC and takes about 42–47 minutes a change (estimate — tonight
measures it). Slimming the slowest tests is the part of the saving that can be done and proved today.
- **A (recommended): yes, in one small first batch, and I report the measured gain before doing more.** About 2–3
  days of agent work; your PC's full checks locked for a few hours across them. Today it shortens GitHub's check by
  up to about a minute and stops agents waiting 5 minutes on the slowest test files; on the private day it is worth
  about 1–5 of the 42–47 minutes (estimate).
- B: wait until you set a date to go private. Nothing spent now; the full saving arrives later.

**Q2 — May one place in the app's own code be changed to speed the tests?**
When it matters: each time the schedule is redrawn, the app goes over the whole page to light the right pucks and
mark empty time boxes. In the test machinery that pass is slow — about half the time of the slowest schedule tests.
In a real browser it is already quick, and an earlier attempt to rewrite it made the real app slower.
- **A (recommended): only if a trial first shows the tests get clearly faster and the real app gets no slower; then
  as its own job, with a full check and a walk of the schedule to show nothing you see has changed.** About 1–2 days.
  If the trial fails, the app is left alone.
- B: never touch the app for this; slim the tests only. Up to about 3 minutes less saving (estimate).

**Q3 — Tests that only repeat a stronger test.**
When it matters: sometimes a fault is first proved by a quick test, and later a second test checks the same thing
through the app's real route. I looked at three such pairs: one may be a repeat (four cases, about one second), two
are not.
- **A (recommended): remove a test only when it is proved a repeat, as they are met along the way; you see the list
  — what goes, which test covers it, how that was proved — before anything goes.** Saves seconds, costs little.
- B: search all 1,100 test files for repeats. Many days of work; the saving is unknown and probably small.
- C: remove none.

**Q4 — How your PC's automatic check and the chats take turns (needed only when you set a date to go private).**
When it matters: once private, your PC checks every change by itself, through a separate, restricted Windows account.
The chats already take turns through a marker folder kept in your own user folder, which that restricted account
cannot see — so the automatic check and a chat's check could run at once and fail each other.
- **A (recommended): move the marker folder to a shared place both can use.** No change to your PC's security. It
  changes where the folder sits (your ruling of 26 Sep named the place) and one of the guards, so it goes live only on
  your "merge live".
- B: keep the folder where it is and give the restricted account access into your user folder. A security change on
  your PC that you would make yourself; that account could then reach more of your files than it does today.

**Q5 — When do you expect to make the project private?**
When it matters: the PC-side work — running the check's parts side by side inside the automatic check, the
turn-taking of Q4, and the missing check that every protected rule's test really ran — cannot be tried out until the
project is private, because the automatic check does not run before then.
- **A (recommended): no date yet — that work waits, and only its time limit is raised now** (free, and it prevents
  a failed first run on the day).
- B: you name a date — that work is built in the two weeks before it, and the first private check is watched.

**Q6 — The multi-squadron work's own slow tests.**
When it matters: its permission tests are the slowest of all, and its chat is still changing them.
- **A (recommended): slim them after that work is live.**
- B: now, by its own chat — which slows that work.

Not ready to ask: whether to pay for GitHub's machines once private instead of using your PC. I owe you a monthly
figure first (§7).

*For the record, not part of the questions:* Q1 — D3901, D1089 unchanged. Q2 — `docs/performance.md` Part 1. Q3 —
D3901's guard. Q4 — D228 (its folder's place), D976, D89's runner account; an A is recorded as a new ruling with
D201's sweep. Q5 — D1408, D1530 (not reopened: he is asked for a date only because the work depends on it). Q6 —
D2232–D2238.

## 10. Build outline — after his word; each step lands alone

| Step | What | Failing-first tests | Size (estimate) | Risk; who |
|---|---|---|---|---|
| 0 | The night measurement (§3); the measured brief | none (notes only) | tonight, about 4.5 h of runs | Low; this chat builds and runs, the host checks each figure against its log |
| 0b | Price GitHub's paid machines | none | 1 hour | Low |
| 1 | The `pc` job's time limit, set from R1 (and, when step 4 comes, from the lock wait) | none (a number, with its reason beside it) | minutes | Low, but `.github/`: his "merge live" |
| 2a | Profiles read; scratch patch timed; `npm run perf` before and after; stop or go | none | half a day | Low |
| 2b | The after-paint passes, on Q2-A and a go | the old-against-new comparison of §5 | 1–2 days plus a WALK | Medium–high (every schedule surface); Opus builds, Astra and a fresh Opus read, Fable on his standing risk rule if it touches what is published |
| 2c | Leave War heavy files, a few at a time | the boundary list, title and assertion ledger, breaks | 2–3 days | Medium; Opus — Fable for the OIL files |
| 2d | Browser fixed waits, without sign-in's | repeat-each and slow-machine proof | half a day | Medium; Opus |
| 3 | Side-by-side script for a chat's full run (§4.1–4.3, 4.6–4.8), if the night shows about 5 minutes or more | every check exactly once and whole; a failing lane fails the run, frees the lock and the ports; nothing builds once served | 1.5–2 days | Medium; Opus builds, Astra and a fresh Opus read; a guard and guide change: his "merge live" |
| 4 | The `pc` job calls it; the shared lock (Q4); the register's runner check on one machine; limits; first run watched | mutual exclusion both ways; cancellation with children alive; a missing report is red; the canary found skipped | 2 days | High (permissions of the check itself, a hook); Fable plans the lock change, Opus builds, two blind reads — **only once Q5 has a date** |
| 5 | Repeats: the ledger to him, then removal | §6's three proofs | half a day a batch | High; Fable builds, Astra and a fresh Opus read |
| 6 | Refresh `unit-times.ts` and `e2e-times.json`; re-measure GitHub and the PC; update `gates-and-deploy.md` and `shipping-steps.md`; report measured against these estimates | — | half a day | Low |

## 11. Every point of the two reads

Opus's F1–F12 and its other points (O…); Astra's by its section (A…).

| Point | Verdict | What changed, or the evidence |
|---|---|---|
| F1 — the after-paint cost is the whole-page searches, not `closest()` | ACCEPTED | §1.7, §5 2a–2b. Code read: the loop calls `closest()` only under a new flag or a focused warning. Profile figures are the read's; the night re-profiles three files. |
| F2 — "the real app does that work too" unsupported; Chrome got slower before | ACCEPTED | Dropped everywhere. `highlights.ts` carries the 6 Sep 26 note (23 ms against 11 ms). `npm run perf` before and after is a stop/go and a proof (§5). |
| F3 — the `pc` job's figures mixed with the chat's run | ACCEPTED | §1.3, checked step by step in `deploy.yml` and `docs-guard.yml`. Timeout now "credible risk"; R1 measures it; the limit is raised anyway (step 1). |
| F4 — the saving is optimistic | ACCEPTED | §7 recomputed: about 31–37, not 24–28. |
| F5 — lock wait counts against the job's limit | ACCEPTED | §4.5: job limit covers wait plus run, step limit on the run. |
| F6 — the lock path is D228's text; two ways out; each account must break the other's lock | ACCEPTED | §1.5 (both files read), §4.5; the choice is his — Q4. |
| F7 — a cancelled run can block the next on fixed ports | ACCEPTED, mechanism corrected | The job does not call `gatelock` today; under `CI=true` it is Playwright that refuses a busy port (`reuseExistingServer` off, `--strictPort`). Same result. §4.3. |
| F8 — `CI=true` makes the measured run differ; stray `APP_URL`/`PORT_URL` | ACCEPTED | Config read. Flags pinned on both paths (§4.2) and in the night (§3.3); `--allowOnly=false` confirmed a vitest option. |
| F9 — "skip reinstall" fights the checkout; stale reports | ACCEPTED | Skip-reinstall dropped (§4.4); reports per run, dated (§4.2). |
| F10 — Playwright will not reuse a server under `CI=true` | ACCEPTED | `playwright.config.ts` read. The server setting is dropped when served (§4.3). The night's side-by-side runs are outside CI, where reuse works. |
| F11 — the document check is in the estimate but in no lane | ACCEPTED | §4.1; in the night it is in lane 2 of S1–S3. |
| F12 — the heaviest file can start last on the PC | ACCEPTED IN PART | True on a cold cache — the `pc` job after `npm ci`. A chat's run has a warm cache and vitest already orders longest-first from it (vitest's `BaseSequencer` read; the cache file exists). §1.8, §4.8; C1 and R1 measure it with no code change. |
| O — the frozen-copy comparison: the passes keep state | ACCEPTED | §5 2b proof 1: a fresh world for each copy, `TIME_RED` compared, sequences. |
| O — reach: whole page today; a scoped rewrite drops surfaces | ACCEPTED | §5 2b "Reach is kept whole"; surfaces and states listed. |
| O — ordering and real-browser timing uncovered | ACCEPTED | §5 2b proofs 2 and 3. |
| O — the pilot pins different moments; map by place and route | ACCEPTED | §6 proof 1 and the pilot paragraph. |
| O — no fix commit to reverse: state a fallback | ACCEPTED | §6 proof 2. |
| O — the 8.7% bounds only named files | ACCEPTED | §6, last paragraph. |
| O — sign-in's wait: 65 minutes of lock for 1.4 minutes | ACCEPTED | §1.9, §5 2d: left until a private date. |
| O — nothing runs on the PC path today; the cheaper order | ACCEPTED, one part narrowed | §2. The side-by-side script for chats' runs is built only if the night shows about 5 minutes or more, since chats seldom run the full set while public. |
| O — the cost of the PC being locked per push | ACCEPTED | §7, Q1, Q5. |
| O — paid GitHub machines: two-core, billed per part | ACCEPTED | §7, step 0b; not yet a question. |
| O — the questions (option C, drop the promise, 5 runs) | ACCEPTED | §9 rewritten; the night's size is §3.4. |
| O — D against C, the service account, never `npm ci` through a linked copy | ACCEPTED | §3.2 step 2, §3.4 (R1's four differences), §4.10. |
| O — register rows 39, not 37 | ACCEPTED | Counted: 39 and 41. |
| A1 — "would time out" is not established; compare the exact job with the exact command | ACCEPTED | §1.3; R1 is that comparison. |
| A1 — carry passed / skipped counts with every comparison | ACCEPTED | §3.3 trap 5; §1.2's table carries them. |
| A1 — free memory was a momentary reading | ACCEPTED | Dropped; the sampler records the lowest free memory per part. |
| A2 — the document check has no lane | ACCEPTED | As F11. |
| A2 — a gate can pass on part of its work (the smoke's half, leftover reports, missing projects) | ACCEPTED | `SMOKE_PART` read in `scripts/tracker/smoke.mjs`. §4.2, §3.3. |
| A2 — retained packages are not designed through checkout | ACCEPTED | As F9. |
| A2 — the shared lock must reach every participant; one tracked child; lock wait | ACCEPTED | `gatelock.mjs` read (one `child`). §4.5. |
| A2 — a unit-side ladder; headroom, not the widest; failures and cancellation | ACCEPTED | §4.6; the night's S2 and C2. |
| A2 — prove the Leave War's time zone inside the workers | ACCEPTED | §4.7. |
| A2 — 32–36 plausible, 24–28 optimistic | ACCEPTED | §7. |
| A3 — the highlight fix targets the wrong cost; profile is a stop/go | ACCEPTED | As F1; §5 2a. |
| A3 — equal classes after one pass can hide a later difference | ACCEPTED | §5 2b proof 1 (state compared after sequences). |
| A3 — the distinct surfaces; the one-use callback; first frame, scroll, caret | ACCEPTED | §5 2b surfaces, proof 3. |
| A4 — each break must fail at the intended assertion | ACCEPTED | §6 proof 2. |
| A4 — match role, dates, starting state, route | ACCEPTED | §6 proof 1. |
| A4 — the pilot is a candidate: 15 cases against 6, the shared midnight helper, `enter()` asserts | ACCEPTED | Counts checked (15 and 6); §6. |
| A4 — Leave War lightening: boundaries, roles, exactly-one look-ups | ACCEPTED | §5 2c. |
| A5 — the smallest first step is measurement and safeguards | ACCEPTED | §2. |
| A5 — price retaining GitHub's checks | ACCEPTED IN PART | Made step 0b and promised to him as a figure; the prices Astra cites are not checked by me, so no figure is put to him yet. |
| A5 — count the measurement programme's own cost | ACCEPTED | §3.4: about 4.5 hours, one night. |
| A6 — Q1 staged; Q2 no promise; Q3 pilot unproved, "days for under a minute" not established; Q4 whole commitment; Q5 shared code still reaches those tests | ACCEPTED | §9; §5 2b's last line. |
| A6 — widths, report formats and the lock's implementation are not his questions | ACCEPTED IN PART | Widths, reports and how the lock is coded stay mine. Where the lock folder sits is in his ruling's text, and the account's rights are a security change on his PC — those two go to him (Q4). |
| Astra's note that its read was not fully blind | noted | It saw chat 346's handoff block; its findings are checked here against the code, not taken on trust. |

## 12. What I could not check

- The profile percentages (I read the scripts and the code, I did not re-run a profile) — the night does.
- GitHub's price list and machine sizes for private repos — step 0b.
- GitHub's run time after pull request 946 (about 7 minutes is the figure told to him).
- Whether the `pc` job really exceeds 45 minutes; the cost of install and of 6 workers — R1.
- Every saving in §7 but the 10 Dec measurement.
- That vitest's JSON report carries per-file start and end times in 4.1.10 — the day's dry run (§3.2 step 4).
