# [PC-PLACES] step 2 — the blind reads (chat 385, 13 Dec 26)

The build: Astra (the Model B trial), commits de6ea6ad5 and dd1838434 on `claude/pc-places-step2-385`. Two fresh,
blind readers on one brief, each blind to the other: a fresh Opus and a fresh Fable (Astra's seat, Astra being the
builder). Each report is kept whole below, as its reader handed it back. The host reproduced A1 (GitHub run
49067999607, four ERR_MODULE_NOT_FOUND), A2 (GitHub's Install step: light-start and light-end 50 ms apart, after the
install), the Windows rename refusal (the Opus reader's rename-open.mjs: EPERM) and the old scripts on 4400-4449.
The fixes: fix order 1 to Astra.

## The brief

# A blind read of [PC-PLACES] step 2 (chat 385, 13 Dec 26)

You are one of several independent readers. Read only what this brief points at. Do NOT read `HANDOFF.md`, anything
under `D:/raptor-work/` other than this brief, or any other reader's or builder's report. Change no file. Your
whole report goes in your final message.

## What changed

The change is `git diff origin/main...dd1838434` on branch `claude/pc-places-step2-385` (two commits on `main`
at c0abddaca). Files: `raptor-port/scripts/pc-record.mjs` (new), `raptor-port/scripts/handpass/walk-late.mjs` (new),
`raptor-port/src/testing/pc-record.test.ts` (new), `raptor-port/scripts/gatelock.mjs`, `raptor-port/vite.config.ts`,
`raptor-port/package.json`, `raptor-port/scripts/handpass/{tf-walk-c-lib,lib,trk-lib}.mjs`,
`raptor-port/docs/file-map.md`, and two guide edits: `raptor-port/docs/shipping-steps.md` (one sentence about the send
command's exit 4) and `raptor-port/docs/walk-scripts.md` §1 (two new bullets). Read each changed file whole, and the
code it calls.

## What it is meant to do

Step 2 of the plan `raptor-port/docs/superpowers/plans/2026-12-13-pc-places-plan.md` (read "The plan as approved",
"Build order", and the fresh Fable's §2 and its addendum's §2). Several chats share the owner's one Windows PC. Today one
lock folder (`gatelock.mjs`) makes heavy check runs take turns. Step 2 is **counting only, nothing waits on it**:
1. a shared record beside the lock folder, where builds, unit test runs and installs register themselves as they start
   and leave as they end (inside the commands, so a Codex run with no hooks is counted too), and a history of how much
   such light work overlapped the lock — for later measurements;
2. ports given out per walk (4400–4449) instead of the traffic walk's fixed 4196, so two chats never drive each
   other's build;
3. a lateness timer in the walk drivers: the walk scripts wait fixed times, so an overloaded PC takes pictures too early
   and silently; the timer writes how late the PC ran beside each picture, never into the walk's own log (a later
   measurement compares those logs word for word), never changing a walk's exit code.
Must hold: the checks lock behaves exactly as before; a broken or missing record never fails a build, a test run or an
install; nothing registers on GitHub (`CI` set); the built app is byte-for-byte unchanged; an install through
`npm ci` works with no `node_modules` present; GitHub's walk job (`.github/workflows/walk-trial.yml`, its desktop-only
preload `raptor-port/scripts/ci/desktop-only.mjs` and its forced exit 4) still works; every reader of `gatelock.mjs
status` output (`scripts/ci/walk-send.mjs`, `.claude/hooks/push-guard.mjs`, others you find) still reads it right.

Rulings behind it (their one-line form): D228 the one checks lock (stands until step 4); D3993 finished desktop walk
scripts go to GitHub when the PC is busy, never a phone walk; D3994 booked places later, light jobs counted, work
needing nothing never held; D4000 one UNIT test file is light, a browser test file is not; D86 a port another chat
serves on gets that chat's build tested; D3374 walk pictures never in the project.

Already known, no need to report: the `tsc -b` half of `npm run build` is not counted (only Vite's part is).

## A. The code — find what is wrong or missing

A claim is a finding only with a concrete failure (the inputs or the sequence of events), its cause, and its exact fix.
Look hardest for what is absent: races between two chats (two processes taking the same port, a ticket removed while
read), Windows behaviour (process ids, file renames over open files, `process.kill(pid, 0)`), a crash or kill at each
step leaving something behind forever, a wrong count, anything that could make a build, a unit run, an install or a walk
fail or behave differently, and an edge the tests do not hold. A problem that lives only in data already stored on disk
is not a finding (the record is new). Rank each finding high / medium / low. End with a short tidiness note — three
questions of the changed lines (anything duplicated, anything unused, anything harder to read than it needs to be),
filed not fixed.

## B. The two guide edits — a narrow read

For each of the three new guide passages (shipping-steps.md: the exit 4 sentence; walk-scripts.md §1: "A walk's port
is given out, never chosen" and "A late picture is re-taken"): does it say what the code now does; does it contradict
another guide line or a ruling above; does it drop a safeguard or add bulk? Propose exact wording for any you would
change.


## The fresh Opus

Blind read of [PC-PLACES] step 2: origin/main...dd1838434 (all changed files read in full, plus gatelock.mjs whole, walk-send's status reader, push-guard's lock reader, the walk-trial and deploy workflows, and the Vitest 4.1.10 global-setup code). Nothing in the project was changed. My throwaway scripts are in D:/raptor-work/385-pcplaces2/opus-scratch/.

Tests I ran on the PC (with CI=1 so nothing landed in the real record): pc-record.test.ts 11/11, gatelock-expect 40/40, gatelock-beat 9/9, gatelock-port 5/5, push-guard.test.mjs 41/41, walk-send.test.mjs all green. I also did one real `vitest run` of a single file with RAPTOR_PC_RECORD pointed at scratch. It recorded exactly one `unit file` line, so the root-project-only count works.

## A. Code findings

### 1. HIGH: the new test file fails on GitHub, so the pull request cannot go green
- **Failure:** PR 973's run on de6ea6ad5 has `unit (raptor 2/6)` = FAILURE (run 49067999607, job 150934792993). Four tests in `src/testing/pc-record.test.ts` fail with ERR_MODULE_NOT_FOUND:
  - `routes all three drivers…` cannot find `scripts/handpass/lib.mjs`;
  - `keeps measuring the driver…`, `measures a shared driver's locator pictures…` and `records both worst ticks…` cannot find `scripts/handpass/walk-late.mjs`.
- **Cause:** `.github/workflows/deploy.yml`, job `unit`, uses a sparse checkout that excludes `!/raptor-port/scripts/handpass/`. These four tests import `walk-late.mjs`, `lib.mjs`, `trk-lib.mjs` and `tf-walk-c-lib.mjs` from that folder. They pass on the PC because the PC has the whole folder.
- **Fix (either one):**
  - Re-include the four files after the exclusion in the unit job's sparse list (non-cone mode lets a later line put a file back): `/raptor-port/scripts/handpass/walk-late.mjs`, `/raptor-port/scripts/handpass/lib.mjs`, `/raptor-port/scripts/handpass/trk-lib.mjs`, `/raptor-port/scripts/handpass/tf-walk-c-lib.mjs`. This is a `.github` change, so it needs his "merge live".
  - Or move those four tests into a `node --test` file run by a job whose checkout includes `scripts/handpass/`.
- Do not use `it.skipIf(!existsSync(...))`: while the repo is public, GitHub's run is the full check, so a skipped test would never run anywhere.

### 2. MEDIUM: on Windows, creating a ticket fails with EPERM when another process is reading it
- **Failure:** `create()` in `pc-record.mjs` writes a temp file, reserves the final name empty with `wx`, then renames the temp over the reservation. On Windows, a rename over a file that another process has open fails with EPERM.
  - `rename-open.mjs` reproduces it on this PC: "rename over open file FAILED: EPERM".
  - Under real contention (`race2.mjs`: one process creating tickets while `liveLight()` scans), 46 of 300 creates failed with `rename:EPERM`. `race.mjs`, using the real `startLight`, lost 57 of 300 tickets.
- **Consequences:**
  - (a) A build, unit run or install whose ticket hits this is silently not counted.
  - (b) `gatelock.mjs port`: `givePort` re-throws any error other than EEXIST, the outer catch returns null, and the command exits 1 with "Could not reserve a port from 4400 to 4449", even though 49 other ports are free. The trigger is any `status`, build start or second `port` call reading that file at that moment.
  - (c) The concurrent-port case in the new test can flake on Windows.
- **Fix:**
  - Drop the temp-and-rename step and publish in one exclusive write: `writeFileSync(file, JSON.stringify(ticket), { flag: 'wx' })`. Readers already skip a file that fails to parse, and for ports EEXIST still picks the single winner.
  - In `givePort`, also `continue` to the next port on any error rather than returning null.

### 3. MEDIUM: the "late" verdict counts the app's own long tasks as the PC running late
- **Failure (reasoned; I was not allowed to start a browser):**
  - The page clock (`pageClock` in `walk-late.mjs`) starts at document creation and is cleared only when a picture reads it.
  - Its `worst` therefore includes every long main-thread task since the last picture: parsing and running the 740 KB main bundle plus the 508 KB glyphs chunk at load, the week render after sign-in, a 365-column Leave War grid render.
  - `late = max(nodeMs, pageMs) > 250`. Any task longer than about 350 ms marks the next picture late and prints "re-run this group" on a quiet PC.
  - Re-running gives the same result, so the guide's "re-run that group before trusting them" never ends. M5 would also set the threshold on a mixed signal.
- **Cause:** the page tick measures main-thread blocking, which is the app's own work as well as CPU shortage. The approved design is a tick in the walk driver.
- **Fix:** decide `late` on `nodeMs` alone until M5 calibrates. Keep recording `pageMs`, or add a separate `pageLate` field so M5 can judge it.
- **Cheap check:** run any traffic group on an idle PC and read the first lines of `walk-lateness.jsonl`.

### 4. MEDIUM-LOW: the timer moves the moment each picture is taken
- **Failure:** `picture()` waits on a `page.evaluate` round trip before every screenshot. That adds milliseconds, and if the page is in a long task it waits for the task to end.
  - The traffic walk's `press(..., { shotAfter })` pictures are taken 40 ms after a press on purpose, to catch an in-between state (D1281).
  - With the extra round trip, those pictures can show a later state than the step-3 baseline. Step 3's pass ("pictures differing only in letter-edge fringes") could then fail because of the measuring tool itself.
- **Fix:** take the picture first, then read the clocks: `const result = await take(); pageMs = await page.evaluate(...)`. Read `nodeMs` just before `take()`, which is synchronous and free.

### 5. MEDIUM-LOW: the lock holder's own builds and tests are recorded as "beside the lock"
- **Failure:** `gatelock.mjs run`, and `exec -- npx vitest run` or `exec -- npm run build`, start Vitest or Vite as the lock's own child. Their tickets record `lockHeld: true, lockKind: 'the full gate set'` (or the exec command line). In `light-history.jsonl` these look exactly like another chat's build running beside a held lock, which is the very overlap step 3 is meant to measure.
- **Fix:** have `gatelock` set `GATELOCK_HOLDER_PID=<its pid>` in the environment of `runOne` and of the exec child. In `startLight`, record `ownLock: !!process.env.GATELOCK_HOLDER_PID` (or compare it with the lock's `holder-pid`).
- **Smaller related point:** overlap is sampled only at start. A unit suite started a second before a walk takes the lock is recorded `lockHeld: false`. Recording the lock state again in `endLight` (for example `lockHeldAtEnd`) would close that.

### 6. LOW: a folder or pattern filter is counted as "unit file"
- **Failure:** `npx vitest run src/leavewar` (about a hundred files, heavy under D4000) sets a filename filter, so `setup()` records `unit file`.
- **Fix:** in `setup` (which may be async), count what the filter matches: `const n = (await project.vitest.globTestSpecifications(project.vitest.filenamePattern)).length`, and label it `unit file` only when n === 1.

### 7. LOW: a kill at the wrong moment loses a port for good
- **Failure:** a process killed between `writeFileSync(file, '', wx)` and the rename leaves an empty `44xx.json`:
  - `livePorts` skips it because it cannot be parsed, so expiry never removes it;
  - `create` gets EEXIST forever;
  - `port --release <p> --force` fails because `removePort`'s `read` throws.
- A kill between creating `44xx.json.removing` and its `finally` blocks that port's release and expiry the same way. Light tickets only leave clutter (`<uuid>.json` that never parses, plus `.tmp` files).
- **Fix:** finding 2's single write removes the empty-file case. For claims, treat a `.removing` file or an unparseable ticket whose mtime is more than a minute old as removable.

### 8. LOW: the new range 4400–4449 is already the fixed default of older walk scripts
- **Failure:** these scripts drive whatever is served on their port when re-run without their environment variable:
  - `sah-w10-env.mjs` (W2_URL 4400), `sah-r1-env.mjs` (4401), `sah-h154.mjs` (4402);
  - `rdl1108-*` (4401, 4402, 4411);
  - `nk28-*` (HP_URL 4428, 4431, 4432, 4437);
  - `r3w-*` (4419);
  - `drawcheck/specs/not-kept-band.mjs` (4433).
- 4400 is the first port given out, so a chat that re-runs an old sah walk drives the build of whichever chat holds 4400. That is the D86 trap this step is meant to close.
- **Fix:** move the range to one no script names. A grep finds nothing in 46xx, so 4600–4649 works. Change the regex in `livePorts`, the loop bounds and range check in `pc-record.mjs`, the error message in `gatelock.mjs`, and the guide.

### 9. LOW: the traffic walk can still write into the project, now including a file Git would commit
- **Failure:** without HP_SHOTS, `tf-walk-c-lib.picDir` still writes to `docs/img/handpass/2026-12-03-traffic-frozen/C/<run>`. Writing there is not new, but `walk-lateness.jsonl` now lands there as well. `.gitignore` covers only PNGs there, so the new file is untracked, not ignored, and `git add -A` would commit it (`git check-ignore` confirms).
- **Fix (either):** make `picDir` require HP_SHOTS as `lib.mjs` and `trk-lib.mjs` do (D3374), or add `raptor-port/docs/img/handpass/**/walk-lateness.jsonl` to `.gitignore`.

### Checked and found sound
- **The checks lock behaves as before:** take, release, exec and run logic is unchanged. Moving the old top-level code into `main()` keeps the exit codes. The status JSON is still one line, because the code returns right after printing it.
- **Status readers:** `walk-send`'s `readLock` still parses it. `push-guard` reads the lock folder directly and treats the new commands as needing no lock.
- **CI:** every write path is skipped when CI is set (vite plugin, Vitest setup, install hooks, givePort, startLight).
- **Installs:** `npm ci` works with no `node_modules`; only Node built-ins are imported, and GitHub's install log shows both hooks ran. Every workflow job that runs `npm ci` checks out `scripts/`.
- **Built app unchanged:** the plugin has no transform; a falsy entry in `plugins` is allowed.
- **Vite config:** `require` of the ESM record works under the bundled config (the test proves it); there is no top-level await left in `gatelock.mjs`.
- **GitHub's walk job:** desktop-only's forced exit 4 is untouched (the test proves it). The `picDir` basename rule gives the same folders as before for both single-group and common-folder `--pictures`.
- **Ports:** no two chats get the same port (exclusive create, then EEXIST moves on).
- **Windows:** unlinking a file another process has open, then recreating it at once, works on this PC.

### Not verified
Whether Astra's Codex runs here may write to the user's home folder. If its sandbox blocks writes outside the workspace, `startLight` fails silently and Astra builds are never counted, which is a stated goal of this step. Check by running a build inside an Astra session, then `gatelock.mjs status --json`.

## B. The three new guide passages

**shipping-steps.md, the exit-4 sentence.**
- **Matches the code:** `walk-send` returns 4 when a `PHONE-REFUSED.txt` comes back and prints "walk … whole on the PC". It contradicts no ruling: D3993 keeps phone walks on the PC.
- **Two gaps:**
  - The GitHub pictures left in `--out` may be partial, so the PC walk should go to a fresh folder.
  - Walking the traffic walk on the PC now needs a port from the record.
- **Proposed wording:** "4 GitHub started no walk machine within 2 minutes and the run was stopped, or a phone part of the script was refused there (D3993) — walk the whole script on the PC into a fresh folder (the pictures in `--out` may be partial), taking the lock first (waiting if it is held) and its port from `gatelock.mjs port` (`docs/walk-scripts.md` §1)". The same port pointer could go on exit 5.

**walk-scripts.md §1, "A walk's port is given out, never chosen".**
- **Matches the code:** the command, the range, `WALK_PORT`, the release step and the fallbacks of 4173 and 4180 are all correct.
- **Contradiction 1:** "never chosen" contradicts two lines that stay true:
  - §1's own "Better still, serve the frozen folder from inside the test browser … no port";
  - the "build before the change" passage, which serves from inside the browser at `localhost:<a free port>`.
- **Contradiction 2:** it silently clashes with "a saved world is tied to its port" (the handpass README, and §3 around line 86). A port given out today is likely not the one a saved world was made on, so `lib.mjs` refuses it, loudly but unexpectedly.
- **Bulk and safeguards:** it drops no safeguard. It omits that a port lapses after 12 hours and that releasing another chat's port needs `--force`.
- **Proposed wording:** "**A walk served by a real server takes its port from the record, never a port of its own choosing** ([PC-PLACES] step 2, D3994): `node scripts/gatelock.mjs port --who "<branch> — <walk>"` prints a free port from 4400–4449, held for this chat for up to 12 hours; serve the build there (`npx vite preview --port <p> --strictPort`), run the script with `WALK_PORT=<p>`, then stop the server by its port and free it, `node scripts/gatelock.mjs port --release <p>`. A saved world loads only on the port it was saved on: save and walk it under one port, or save it again. The traffic walk's driver stops without `WALK_PORT` or `HP_URL`; `lib.mjs` and `trk-lib.mjs` still fall back to 4173 and 4180, which two chats can share by mistake." If finding 8 moves the range, change the numbers here too.

**walk-scripts.md §1, "A late picture is re-taken".**
- **Mostly matches the code**, with three overstatements:
  - "one line per picture": only pictures saved to a file through the page's screenshot or the driver's `shot()` are measured; a script's own locator or element screenshots, and pictures with no file, write nothing.
  - "how late the PC was running": the page half also measures the app's own long tasks (finding 3).
  - The warning goes to the error output, which a background tool run or a `2>&1` capture folds into the walk's printed output. That matters only if someone compares printed output rather than the log file; the traffic walk's `log.txt` is unaffected.
- **Proposed wording (after finding 3 is fixed):** "**A late picture is re-taken** ([PC-PLACES] step 2): the three drivers write a line to `walk-lateness.jsonl` in the picture's folder for each picture saved through the page or the driver's `shot()` — how late the walk's own clock ran before it — and, at the end, a `walk lateness:` line on the error output (never the walk's log file) naming each folder with a picture past the limit (`WALK_LATE_MS`, 250 ms until step 3 measures it). The scripts wait fixed times, so a late PC takes pictures too early: re-run that group before trusting them."

## Tidiness note (filed, not fixed)
- **Anything duplicated:**
  - `running()` in `pc-record.mjs` repeats `alive()` in `gatelock.mjs` (not exported).
  - `branchName(process.cwd(), 'unknown', 500)` appears three times in `pc-record.mjs`.
  - The 100 ms tick is written twice in `walk-late.mjs`. One copy is needed for the page, but they could share a factory.
  - The localhost host list is now in three drivers, with slightly different rules: `tf-walk-c` treats an empty `HP_URL` as an error, while `lib.mjs` and `trk-lib.mjs` fall back to their old port.
- **Anything unused:**
  - `startLight`'s `who` argument is only ever equal to `kind`.
  - `main()` works out `who` for the `port` command and never uses it, so a positional `port "<who>"` is silently ignored.
  - The gatelock usage line does not list `port`.
- **Harder to read than it needs to be:**
  - The reservation-then-rename dance in `create()`, which is also the cause of finding 2.
  - The `.removing` claim protocol.
  - The chat number baked into a page global name (`__raptorWalkTick385`).


## The fresh Fable

# Blind read of [PC-PLACES] step 2 (`origin/main...dd1838434`) — fresh Fable reader

Read whole: `pc-record.mjs`, `walk-late.mjs`, `pc-record.test.ts`, `gatelock.mjs`, the diffs to `vite.config.ts`, `package.json`, the three drivers and the two guides; also `walk-trial.yml`, `desktop-only.mjs`, `walk-send.mjs`, `deploy.yml`'s checkouts, the plan sections named, and npm 11.19's own `ci.js` / `install.js`.

Experiments are in `D:/raptor-work/385-pcplaces2/fable-scratch/`. No project file was changed. No browser or server was started, so the walk-timer findings (A6–A9) are from reading only.

**What held:**
- 30 parallel port requests gave 30 different ports.
- `gatelock.mjs status --json` readers (`walk-send.mjs`) still parse it; `push-guard.mjs` reads the lock folder directly and is untouched.
- Nothing registers when `CI` is set, and the install scripts use Node built-ins only.
- The lock's own code paths are unchanged; `main()` uses nothing declared after its call.
- GitHub's walk job already sets `HP_URL` and `HP_SHOTS`, and the new `picDir` gives the same folders as before for both the one-group and six-group forms.
- One unit file run with a scratch record left one correct history line and no leftover ticket.

## A. Findings

### A1 — HIGH — the pull request's own GitHub run is red: four new tests need files the unit machines never download
- **Failure:** run 49067999607 on pull request 973 (commit de6ea6ad5), leg "unit (raptor 2/6)": `pc-record.test.ts` 4 of 11 failed with `ERR_MODULE_NOT_FOUND … scripts/handpass/lib.mjs` and `walk-late.mjs`. "checks passed" is red, so nothing can merge. That run is on the first commit; the second changed only the guide.
- **Cause:** `deploy.yml`'s unit job (and `build`, `geometry`, `tracker`) checks out with `!/raptor-port/scripts/handpass/`. The last four tests import `./scripts/handpass/{tf-walk-c-lib,lib,trk-lib,walk-late}.mjs` in child processes. They pass on the PC, where the folder exists.
- **Fix:** in the unit job's `sparse-checkout`, after the exclusion line, add the four files back:
  ```
  /raptor-port/scripts/handpass/lib.mjs
  /raptor-port/scripts/handpass/trk-lib.mjs
  /raptor-port/scripts/handpass/tf-walk-c-lib.mjs
  /raptor-port/scripts/handpass/walk-late.mjs
  ```
  I have not proved that a re-include under an excluded folder lays the files down; confirm on the next run's checkout.
- **Fallback if it does not:** move those four tests to their own file, skip it when `scripts/handpass/lib.mjs` is missing, and run it in `walk-trial.yml`, which does check the folder out. A bare skip would mean they never run on GitHub.

### A2 — HIGH for the purpose — an install is never counted while it runs
- **Failure:** `npm ci` or `npm install` registers its ticket only after every package is already installed, and removes it about 50 ms later. In the same GitHub log, `light-start install` printed at 04:43:39.910 and `light-end install` at 04:43:39.965, both after the install.
- **Consequence:** `status` never shows a running install, no other work ever sees it in `alsoLight`, and the history gets an "install" line of about 50 ms.
- **Cause:** since npm 7 the project's own `preinstall` runs after the packages are laid down. `npm/lib/commands/ci.js` calls `await arb.reify(opts)` and only then loops `'preinstall','install','postinstall',…`; `install.js` line 158 onward does the same.
- **Fix:** there is no hook before the install inside npm. Remove the two `package.json` scripts and the `light-start` / `light-end` block; they measure nothing and only add a step to every install. Count installs with a wrapper instead, e.g. `node scripts/pc-record.mjs run install -- npm ci`: `startLight('install')`, spawn with `stdio: 'inherit'`, `endLight`, pass the exit code on. Name it in the guide.
- **Decision for the host:** "inside the command, so Codex is counted too" cannot be met for installs. The test "runs the package install commands…" pins the two script strings and would change with this.

### A3 — MEDIUM — on Windows a ticket is lost when another process reads the folder at that instant
- **Failure:** 16 processes each starting and ending 40 tickets while scanning lost 1–3 starts per process in every run: `EPERM: operation not permitted, rename`.
  - For light work, `startLight` returns nothing and the work is silently uncounted.
  - For a port, `givePort` returns null and `gatelock.mjs port` exits 1 with "Could not reserve a port…" although ports are free. This needs another chat's `status` or `port` scan in the same instant; my 30-way port run did not hit it.
- **Cause:** `create()` reserves an empty file, then renames the temp file over it. Windows refuses that rename while a reader (`liveLight` / `livePorts`) has the empty file open.
- **Fix (tested: 4 runs × 640 tickets, 0 errors, all counted; 30 parallel ports still distinct):**
  ```js
  function create(file, ticket) {
    const temp = file + '.' + randomUUID() + '.tmp'
    writeFileSync(temp, JSON.stringify(ticket), { flag: 'wx' })
    try { linkSync(temp, file) } finally { try { unlinkSync(temp) } catch {} }
  }
  ```
  A hard link is atomic, fails with `EEXIST` if the name is taken (which `givePort` already handles), and readers never see an empty file.

### A4 — MEDIUM — the history counts a locked run's own work as "light work that overlapped the lock"
- **Failure:** `gatelock.mjs exec "t" --kind "unit suite" -- <a command that registers>` wrote `{"kind":"build",…,"lockHeld":true,"lockKind":"unit suite"}`. Every full unit suite run under the lock, and every build inside `gatelock run` or a locked browser run, is recorded this way.
- **Cause:** `startLight` stores `lockHeld: !!status()` without asking whether the holder is its own parent.
- **Fix:** in `gatelock.mjs`, give the child `RAPTOR_GATE_HOLDER: String(process.pid)` in the env of `runOne` and of `exec`'s spawn. In `startLight`, add `lockOwn: !!lock && new RegExp('^holder-pid: ' + process.env.RAPTOR_GATE_HOLDER + '$', 'm').test(lock.owner)`, and carry it through `endLight` into the history line. A lock taken by hand cannot be told apart this way; compare the owner's `session:` line with `mySession()` for that case.

### A5 — MEDIUM — overlap is recorded only at the start
- **Failure:** a build starts, then another chat takes the lock or starts a build one second later. The first line says `lockHeld:false, alsoLight:0` though they ran together.
- **Cause:** `endLight` copies the start-time values only.
- **Fix:** in `endLight`, before the unlink, also read `status()` and `liveLight().length - 1` and write them as `lockHeldEnd`, `lockKindEnd`, `alsoLightEnd`. It is still two samples, but it catches the late joiner.

### A6 — MEDIUM — many pictures get no lateness line, and the summary counts only the timed ones
- **Failure:** the timer covers only `page.screenshot` on pages of a context opened by a driver's own `open()` / `newTab()`, plus the two `shot()` helpers. Untimed:
  - pictures taken straight from a locator in a script (355 `.screenshot(` calls in the 149 importing files that have any, at least 39 of them plainly on a locator);
  - pictures on a context the script opens itself (e.g. `lk-lib.mjs` `openAt`, `lk-walk-lib.mjs` `openD`, which import `BASE` / `SHOTS` from `lib.mjs` but make their own context).
- **Consequence:** a late picture there is silent, and "N of M pictures" understates M.
- **Fix:** in `watch(page)`, once per process, wrap the locator class itself: take `Object.getPrototypeOf(page.locator(':root'))`, and replace its `screenshot` with one that calls `picture(this.page(), options, () => original.call(this, options))`. Pages not watched have no reader, so `picture` already passes straight through. `locatorPicture` then goes. For own-context scripts, export `watchLateness` use in `lk-lib` / `lk-walk-lib`, or say so in the guide (B3 does).

### A7 — MEDIUM (reading only) — the page clock measures the app's own busy moments, so a quiet PC can be flagged
- **Failure:** the page value is the worst gap of a 100 ms tick since the previous picture, so it includes the app's own long tasks (first load after sign-in, opening a heavy page). Any single task over about 350 ms between two pictures marks the next picture late at the 250 ms limit, and a re-run repeats it. The guide then tells the walker to re-run.
- **Fix:** keep recording, but split the reading so step 3 can choose. In `pageClock`, also keep the gap of the last tick only (`recent`), write both (`pageMs` and `pageRecentMs`), and judge `late` on `Math.max(nodeMs, pageRecentMs)`: the PC's state just before the picture, not the page's history. B3's last sentence covers the interim.

### A8 — LOW — a sent walk's lateness warning never reaches the chat
- **Failure:** on GitHub the `walk lateness:` line goes only to the step log. `walk-send.mjs` exits 0 "walked green" and prints nothing; the evidence is only inside the downloaded `walk-lateness.jsonl`.
- **Fix:** in `walk-send.mjs`, after the download and beside `reportRefusals`, scan `out` for `walk-lateness.jsonl`, count lines with `"late":true` per folder, and `log` one line each. Exit code unchanged.

### A9 — LOW — the timer's page read has no time limit
- **Failure:** `picture()` awaits `page.evaluate(…)` before every picture. With the page's main thread stuck, or a native dialog held open by a handler, `evaluate` never returns, where the old `page.screenshot` timed out (10 s in the traffic driver) and the walk carried on. No current script holds a dialog over a picture; this is a latent hang.
- **Fix:**
  ```js
  let timer
  try { pageMs = await Promise.race([page.evaluate(…), new Promise(r => { timer = setTimeout(r, 1000, null) })]) } catch {} finally { clearTimeout(timer) }
  ```

### A10 — LOW — a kill inside `removePort` loses that port for good
- **Failure:** a process killed between creating `44xx.json.removing` and removing it leaves the claim. Every later release or expiry of that port throws `EEXIST`; `--release --force` says "Port not released", and `givePort` skips it forever.
- **Fix:** in `removePort`, on `EEXIST`, `statSync(claim)`; if older than 10 s, unlink it and retry once.

### A11 — LOW — a walk that moves a fake browser clock would be flagged late
- **Failure:** `pageClock` reads `performance.now()` at call time. After `page.clock.install` plus `fastForward` / `pauseAt`, the real tick sees a huge jump. No script uses a fake clock on a watched context today (the two `lk-*` libraries open their own), so this is latent.
- **Fix:** first line of `pageClock`: `const now = performance.now.bind(performance)`, and use `now()` throughout. The context's init script runs before the clock's.

### A12 — LOW — small edges
- `startLight` calls `status()`, whose `existsSync` then `statSync` can throw if the lock is released between them; the work is then uncounted. Fix: wrap as `let lock = null; try { lock = status() } catch {}`.
- `vitest run src/` (a folder) or several files is recorded as "unit file". Fix: call it "unit file" only when `filenamePattern.length === 1` and it ends in `.test.ts` or `.test.tsx`.
- The traffic driver with no `HP_SHOTS` still writes pictures, and now `walk-lateness.jsonl`, into the project under `docs/img/handpass/…`, against D3374, where the other two drivers stop. Fix: throw as `lib.mjs` does; GitHub and the guide both set `HP_SHOTS`.
- A port ticket is not tied to any process; a forgotten one holds its port for 12 hours. Acceptable with 50 ports; the guide should say so (B2).

### Tidiness note (filed, not fixed)
- **Duplicated:** the "is this process alive" test (`running` in `pc-record.mjs`, `alive` in `gatelock.mjs`); the 100 ms tick written twice in `walk-late.mjs`; the `CI` check repeated in `startLight`, `endLight`, `setup`, `givePort`, the bottom block and the Vite plugin.
- **Unused:** `startLight`'s `who` is stored but nothing reads it; `locatorPicture` goes if A6's fix is taken; the install block goes if A2's is.
- **Harder to read than needed:** `create()`'s reserve / rename / unlink nest (A3's version is four lines); the one-line validity test in `liveLight`; `gatelock.mjs`'s `status` branch, which now mixes `return console.log(…)` with `else` branches.

## B. The guide passages

### B1 — `shipping-steps.md`, the exit 4 sentence
- **True to the code:** `walk-send.mjs` returns 4 on a refusal, even when the download failed.
- **Short on two points:** the command names which scripts to walk, and its GitHub pictures may be partial. "The whole script" misleads when several were sent.
- **Proposed:**
  > 4 GitHub started no walk machine within 2 minutes and the run was stopped, or a phone part of a script was refused there (D3993) — walk on the PC, taking the lock first (waiting if it is held): every script sent, or after a refusal each script the command names, whole, its GitHub pictures being partial;

### B2 — `walk-scripts.md` §1, "A walk's port is given out, never chosen"
- **True to the code.**
- **Reads against two neighbours:** the bullet just above ("serve the frozen folder from inside the test browser… no port") and the fixed-port servers elsewhere; it should be scoped to a walk that serves on a port.
- **Leaves out:** the 12-hour hold, and that `HP_URL` wins.
- **Proposed:**
  > - **A walk served on a port takes the port given out, never one it picks** ([PC-PLACES] step 2, D3994; a build served from inside the test browser, §8, needs none): `node scripts/gatelock.mjs port --who "<branch> — <walk>"` prints a free port from 4400–4449 and holds it for this chat until freed, 12 hours at most; serve the build there (`npx vite preview --port <p> --strictPort`), run the script with `WALK_PORT=<p>`, then stop the server by its port and free it, `node scripts/gatelock.mjs port --release <p>`. `HP_URL`, where set, wins over `WALK_PORT`. The traffic walk's driver stops without one of the two; `lib.mjs` and `trk-lib.mjs` still fall back to 4173 and 4180, which two chats can share by mistake, so give them `WALK_PORT` too.

### B3 — `walk-scripts.md` §1, "A late picture is re-taken"
- **Over-claims:** "the three drivers write one line per picture" (A6).
- **Leaves out:** the exit code does not change, the line is not in the walk's log, and a sent walk shows it only in the downloaded file (A8).
- **Sets a rule that can loop:** re-run at a provisional limit (A7).
- **Proposed** — its last sentence is a new rule of mine, the host's to keep or drop:
  > - **A picture taken while the PC ran late is re-taken** ([PC-PLACES] step 2): a picture taken through a shared driver's own page or its `shot()` gets one line in `walk-lateness.jsonl` in its folder, saying how late the walk and the page were running just before it; a picture a script takes straight from a locator, or on a page it opened itself, gets none. At its end the walk prints a `walk lateness:` line on the error output, never in its log, for each folder with a picture past the limit (`WALK_LATE_MS`, 250 ms until step 3 measures it); its exit code does not change, so look for the line, and after a send look in the downloaded folder's `walk-lateness.jsonl` for `"late":true`. The scripts wait fixed times, so a late PC takes pictures too early: re-run that group before trusting its pictures. Until step 3 sets the limit, a group marked late again on a quiet PC is reported with its lines, not re-run a third time.

### Also
- The `file-map.md` row for `walk-late.mjs` says "before each picture"; that holds only for the pictures A6 lists as timed.
- If A2's fix is taken, the `pc-record.mjs` row drops "and installs" or names the wrapper.

## The extra fresh Astra (his D4003, a fresh session, not the builder; same brief, an exported copy of dd1838434)

# Blind review — PC-PLACES step 2

**Verdict — changes needed before step 3.** The existing checks lock appears preserved. The main problems are a walk reaching the wrong build, interrupted commands permanently losing ports, and measurements that can understate the load on the PC.

I found **3 high, 6 medium and 2 low** issues.

## A. Code review

### High

**H1. A walk can still drive another chat’s build despite receiving its own port.**

All three drivers give `HP_URL` precedence over `WALK_PORT`. The new test explicitly preserves this behaviour.

Suppose chat A serves on 4400. Chat B receives 4401, serves its own build there and follows the new instructions with `WALK_PORT=4401`. An inherited `HP_URL=http://localhost:4400` sends B to A’s build. The absence-record helper also supplies its old address automatically when none is set, before loading the shared driver.

**Fix:** When both settings exist, reject conflicting addresses before opening the browser. Accept GitHub’s address alone. Make older helpers supply their defaults only when neither setting exists. Test a valid conflicting pair in all three drivers and an older helper that supplies its own address.

**H2. Killing a command can permanently remove a port from circulation.**

There are two separate failure windows in the shared record, lines 17–24 and 96–103.

- Kill the allocator after it creates the empty final reservation but before it replaces it with the completed ticket. Every later reader skips the unreadable reservation. Every allocator finds its name occupied. Even forced release tries to read it first and fails.
- Kill a release after it creates its removal claim. Every subsequent release and expiry attempt finds that claim occupied. If the original ticket was already removed, the next holder can acquire the port but cannot release it.

Neither case recovers after twelve hours. Repeated interruptions can exhaust all 50 ports.

**Fix:** Publish completed tickets using an exclusive operation that cannot overwrite an existing ticket, such as linking a completed temporary file to its final name on NTFS. Give removal claims an owner, unique identity and recoverable lifetime. Reclaim abandoned claims only after confirming their identity and that their owner has gone. Clean up abandoned temporary files too.

Add interruption tests at each boundary, followed by allocation, ordinary release and expiry from another process.

**H3. A traffic walk still writes pictures into the project when its picture setting is missing.**

The traffic driver, lines 28–33, retains the old project folder as its fallback. A local run with a valid assigned port and no `HP_SHOTS` writes pictures, its log and the new timing record into that folder. Repeating the old group can overwrite earlier evidence.

This conflicts directly with D3374 and the existing pictures guide.

**Fix:** Require a nonempty `HP_SHOTS` before creating any folder, as the other two drivers already do. Keep the existing single-group GitHub folder handling. Test the missing-setting refusal and both GitHub folder shapes.

### Medium

**M1. The install measurement can miss the installation itself.**

The new package commands rely on the root package’s `preinstall` and `postinstall` events. On npm versions that run the root lifecycle after dependency installation, including npm 10’s `ci` implementation, the downloading, unpacking and dependency installation have already happened when the ticket starts.

A 40-second install can consequently appear as little more than the interval between two short lifecycle commands. The test calls those commands directly and cannot detect this.

**Fix:** Measure around the actual npm process through a dependency-free launcher, preserving its arguments, output and exit code. Establish which npm versions the PC supports and prove the ticket exists during dependency installation using a deliberately delayed local dependency. If bare `npm ci` must remain counted, demonstrate an entry mechanism that runs before that npm version begins installation. The present test does not establish that.

**M2. Two simultaneous starts can both record zero neighbours.**

The shared record, lines 53–62, counts existing tickets before looking up the branch and publishing its own ticket.

Two builds can both read an empty folder, both spend time looking up their branches, then both publish tickets saying no other light work was running. Their histories retain those incorrect counts.

**Fix:** Perform the branch lookup first. Serialize the short count-and-publish operation using a separate, recoverable record claim. Alternatively, derive concurrency from completed start and end intervals, with a deterministic ordering for simultaneous starts. Never hold the checks lock for this.

Test two independently started processes deliberately brought to the publication boundary together.

**M3. The recorded overlap with the checks lock is only a starting snapshot.**

Start a unit file while the checks lock is free. Take the lock for a walk two seconds later, keep it for another twenty seconds, then release it before the unit file finishes. That unit history says the lock was free, despite twenty seconds of overlap.

The reverse case also occurs. A ticket starting one second before release records the lock as held for a job that spends almost all its time alone. A dead, breakable lock is counted as held too.

Successful, named lock histories allow some overlap to be reconstructed afterwards, but failed and unnamed holds leave no corresponding history.

**Fix:** Record lock intervals for measurement independently of the existing successful-run estimates. Intersect those intervals with light-job intervals and distinguish abandoned holds. Keep failed runs out of the expected-finish calculation. Test both orders of starting and finishing, including a failed hold.

**M4. A long-running job disappears while it is still running.**

The shared record, line 41, deletes a live process’s ticket after 30 minutes regardless of whether its process is still alive. Installs disappear after 15 minutes. Once deleted, their end commands cannot record their duration.

For example, a slow unit suite running for 31 minutes disappears as soon as another chat checks status. The new test actually requires this deletion.

Windows can also reuse a dead process’s number before the next scan, causing an unrelated process to keep the old ticket apparently alive until that age limit.

**Fix:** Refresh a sign of life while the owning process runs. Check process identity as well as its number where available. Expire abandoned jobs using the last sign of life. Test a genuinely live job past the present cutoff and a killed job whose process number is reused.

**M5. Install completion can close the wrong install.**

The shared record, lines 153–160, closes the newest install in the same working folder. It has no identifier tying the end command to the start command.

Start A, start B in the same folder, then finish A first. A removes B’s ticket. If B subsequently fails, A remains falsely active. If B finishes, the two durations are exchanged. The current test exercises precisely the favourable reverse finishing order.

**Fix:** Give each installation a unique identifier that survives for the entire npm invocation and close only that identifier. The launcher proposed for M1 can own it and clean it up on ordinary failure too. Test both finishing orders and one interrupted installation.

**M6. A stall during the final picture can escape the lateness warning entirely.**

The timer, lines 40–59, reads and clears both clocks before starting the screenshot. Suppose both clocks are on time, then the PC stalls for 600 ms while Playwright prepares the picture. The saved line says the picture was on time. A subsequent picture might inherit that stall, but the final picture has no successor.

The extra browser evaluation also runs before the original screenshot starts, extending the time between a phone tap and its immediate picture. A page that stops answering can leave the walk waiting on that evaluation before the screenshot’s own timeout even begins.

**Fix:** Start the original screenshot immediately. Retain the worst clock readings through its completion, with bounded, best-effort browser sampling. Attribute the interval to that picture and preserve the original result or exception. Test a single final picture whose capture stalls, and a browser clock that never answers.

### Low

**L1. Multiple unit files are labelled as one unit file.**

The setup, line 86, treats any nonempty filename filter as one file. A command naming two test files, or one directory matching dozens, enters history as `unit file`. That contaminates the measurements intended to distinguish D4000’s one-file work.

**Fix:** Classify using the actual selected test files. Only exactly one selected specification should receive the one-file label. Test two explicit files and a directory filter with multiple matches.

**L2. Some real pictures from the shared drivers receive no timing line.**

The timer wraps page screenshots and the two shared picture helpers. A direct locator screenshot bypasses both. The existing Tracker marks walk does exactly this for its BFM-3 close-up, at line 79.

**Fix:** Route direct locator captures through the measured helper across the affected walks. Add a test covering that call shape and check that each saved picture has exactly one timing entry.

## What appears preserved

| Requirement | Assessment |
|---|---|
| Existing checks lock | Taking, refreshing, releasing and running checks retain their existing decision paths. |
| Status readers | The send command reads the original JSON fields. The push guard reads the lock folder directly. I found no other production reader broken by the additional output. |
| Missing or unwritable record storage | The normal registration and completion paths catch storage errors. |
| Clean installation | The install helper and its lock dependency use Node’s built-in facilities, so loading them needs no installed packages. The timing issue remains in M1. |
| GitHub registration | The build, unit and install registration paths skip counting when `CI` is present. |
| GitHub walk | Both jobs supply the address and picture folder. The desktop-only preload still owns the forced exit 4. The lateness warning does not assign an exit code. |
| Built app | I found no change to the app’s source or generated content in the new build hook. Byte-for-byte equality remains unverified. |
| Walk logs | Timing entries use a separate file and warnings use error output. The traffic scripts continue writing their own logs separately. |

## B. The three guide passages

### 1. Shipping — exit 4

**Keep the change, with a small clarification.** It correctly restores the phone-refusal route and retains the lock safeguard. With several submitted scripts, the sender identifies which scripts require repeating. The sentence could make that distinction clearer.

Suggested wording:

> **4** — GitHub started no walk machine within two minutes and the run was confirmed stopped, or it refused a phone part (D3993). Take the checks lock first, waiting if necessary. For a stopped run, walk all submitted scripts on the PC. For a phone refusal, walk each named script in full on the PC.

No additional rule is needed.

### 2. Walk scripts — “A walk’s port is given out, never chosen”

**Change it.** The command and range are correct. The instructions omit the address-precedence trap in H1 and the twelve-hour expiry. They also risk implying that receiving a port proves which build is served. The preceding paragraph’s build verification remains essential. Browser-only serving under §8 still needs no listening port.

Suggested wording:

> **When a walk needs a local server, reserve its port.** Run `node scripts/gatelock.mjs port --who "<branch> — <walk>"`. Serve on the returned port with `npx vite preview --port <p> --strictPort` and verify the served bundle against this build. Set `WALK_PORT=<p>` and clear any conflicting `HP_URL`. Give the walk its own picture folder on D (§5). Stop your own server and run `node scripts/gatelock.mjs port --release <p>`, even after failure. Reservations expire after 12 hours. Older drivers may still choose their former ports.

### 3. Walk scripts — “A late picture is re-taken”

**Change it.** Repeating the affected group is correct. The present wording overstates what the timer measures and how completely it covers pictures. The warning advises a repeat, which remains the host’s responsibility. The existing requirement for a separate attempt folder should remain clear.

Suggested wording:

> **Repeat a group whose pictures ran late.** The three drivers save timing readings in `walk-lateness.jsonl` beside the pictures. At exit, `walk lateness:` on the error output names each folder over the limit (`WALK_LATE_MS`, provisionally 250 ms). Fixed waits can leave the page unfinished when the picture is taken. Repeat that group in a fresh folder before trusting its pictures. Check the timing record too. A missing reading proves nothing.

## Tidiness — filed, no changes made

- **Duplicated:** Process-liveness checks repeat the existing lock helper’s logic. The three drivers now make closely related address choices separately.
- **Unused:** The light ticket’s `who` repeats its kind on every current call. The available command help also omits the new port command.
- **Harder to read than necessary:** Ticket creation, removal and expiry have separate rules for partly written files. One documented ownership and recovery procedure would make their interaction easier to verify.

**Verification limits:** This was a blind, read-only source review. The exported copy contains no installed test dependencies. I ran no unit tests, browsers, builds, installs or live PC-record commands. The findings above follow from the code and the specified execution sequences. The Windows behaviour, actual npm lifecycle timing on this PC and identical build output still need execution evidence.

No files changed. No commit or push.

Rulings: None.

## The codex-guide line (--add-dir for the record): a narrow read by a fresh Astra and a fresh Opus, each blind

The brief:

# A narrow read of a working-guide change (chat 385, 13 Dec 26)

You are a fresh, blind reader. Read only what this brief names; read no other reader's report and nothing under
`D:/raptor-work/` but this file. Change no file. Your whole report in your final message.

The change: in `raptor-port/docs/codex-guide.md` §"When you build", step 3's command, the Astra build command gains
`mkdir -p "$(cygpath -m ~)/.raptor-gates-lock.record" &&` before the loader and `--add-dir "$(cygpath -m
~)/.raptor-gates-lock.record"` in the `codex exec` call, with a three-line note under the command. See it with
`git -C C:/Users/User/projects/Raptor/.claude/worktrees/lw-leave-types-246-7dcc8b-2dad77 diff -- raptor-port/docs/codex-guide.md`
(uncommitted). Why: [PC-PLACES] step 2 makes builds and unit runs write a ticket into his PC's shared record,
`~/.raptor-gates-lock.record` (`raptor-port/scripts/pc-record.mjs`); Astra's `workspace-write` sandbox refused that
write, so Astra's builds went uncounted; with `--add-dir` on that folder they were counted (tested 13 Dec 26). The
command runs in Git Bash on Windows; `cygpath -m ~` prints `C:/Users/User` there.

Answer only: does the change do what its note says; does it contradict another line of that guide, `AGENTS.md`, or
a ruling (the How we work page, `.claude/rules/decisions/how-we-work.md`, §Models and readers); does it drop a
safeguard (does `--add-dir` open more than that one folder to Astra, or let a build write somewhere it should not); does
it add bulk? A claim is a finding only with a concrete failure, its cause and its exact fix. Propose exact wording for
anything you would change.

### The fresh Astra

**One finding.** If the shared record cannot be created, the new `&&` stops the build before the rules loader runs. That breaks the stated safeguard that a broken record must never prevent a build. It also makes the guide’s explanation of a missing log incorrect.

Replace the new `mkdir` clause with:

```bash
record_args=() && if mkdir -p "$(cygpath -m ~)/.raptor-gates-lock.record"; then record_args=(--add-dir "$(cygpath -m ~)/.raptor-gates-lock.record"); else echo "Shared record unavailable; continuing without counting." >&2; fi &&
```

Replace the new `--add-dir` argument and its path with `"${record_args[@]}"`.

**Everything else passes.** On the stated PC setup, the change enables counting as intended. It grants write access to the shared record and its contents, including port reservations and history. It grants no access to the separate checks lock or the rest of the home folder. I found no contradiction with the named rulings or other build and review requirements.

The three-line note adds little bulk. I would shorten it to:

> `--add-dir` lets Astra’s builds and unit runs count in the PC’s shared record ([PC-PLACES] step 2, D3994). It opens only that folder. If the folder cannot be created, the build continues uncounted.

Read-only document review. No files changed.

Rulings: None.

### The fresh Opus

Blind read of the codex-guide.md change (step 3 of "When you build"). I changed no file.

Verdict: no findings. The change does what its note says, contradicts nothing, drops no safeguard, and adds little bulk.

1. **Does it do what the note says? Yes.**
   - Every write the record script makes goes inside that one folder: the run tickets, the run history and the port tickets. The folder is `LOCK + '.record'`, and the lock itself is the home folder plus `.raptor-gates-lock`.
   - Builds go through `vite.config.ts` and unit runs through the vitest global setup. Both call the record script, so `--add-dir` on that folder is exactly what they need.
   - The `mkdir -p` first means the path always exists before Codex is pointed at it. The folder is already there on his PC.
   - `$(cygpath -m ~)` expands correctly in Git Bash, so the path matches the one the script computes.
   - Without the flag, the script swallows the refused write (each write is inside an empty `catch {}`), so the run goes uncounted rather than failing. That matches "they go uncounted".

2. **Does it contradict anything? No.**
   - `AGENTS.md` has no line about Codex's sandbox or `--add-dir`.
   - Step 4 of the review section still uses `-s read-only`. That is correct, because a review does not build.
   - It does not conflict with §Models and readers. The citation D3994 is [PC-PLACES], as the How we work page has it.

3. **Does it drop a safeguard? No.**
   - `--add-dir` opens only that one folder. It does not open his home folder, the gate lock folder itself, or the lock's history file. So Astra still cannot take or release the checks lock.
   - Astra can now delete or change other chats' tickets inside that folder. The record scripts already do this by design: they clear stale tickets and release ports. No new place becomes writable.
   - Edge case, not a finding: if `RAPTOR_PC_RECORD` or `RAPTOR_GATE_LOCK` is set, the record lives somewhere else and the guide's path would be wrong. Only the tests set those, never his PC's shell.

4. **Bulk: small.** Two flags and three note lines.

Optional wording, not required: to trim the note by one clause, replace "(chat 385, 13 Dec 26). It opens no other folder." with "(13 Dec 26). It opens that one folder only." The chat number is history that belongs in the commit message.

### The host's answer

The shorter note taken (both readers). Astra's finding (a failed mkdir stops the build) not taken: the folder sits in his own user folder and already exists; a PC that cannot make it there cannot run the build either (the host's call).
