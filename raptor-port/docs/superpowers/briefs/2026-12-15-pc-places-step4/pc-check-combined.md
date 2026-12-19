# [PC-PLACES] step 4 — the combined PC check (the job's walk, D4081)

Combined by a helper for chat 454 from: `scenarios-astra.md` (A-S01…S18, 18), `scenarios-fable.md` (F1…F16, 16), their
brief `scenario-brief.md`, the rewrite's two added PC-check steps (`planner-440-rewrite.md` piece 2 and piece 7.7), the
fix-read judgement's steps (`planner-444-fixread-judgement.md` §1 (a)–(c), §4 piece B), the planner's checks
(`planner-444-check-piece2/3.md`) and the accepted lists (D4187, D4223; `repro-444-fixread.md` R5, R7, R10). All in
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/`. Nothing here was run.

## Host check against the built code (chat 460, 17 Dec 26, at `56463bda1f`)

Every quoted message was searched in `scripts/pc-places.mjs`, `gatelock.mjs`, `pc-record.mjs`, `pc-browser.mjs`,
`handpass/walk-late.mjs` and the push guard; all are present (two are composed in code: `Heavy hold is gone. Ignoring
it.` from `'Heavy hold is '+reason`, and `Cannot verify unreadable heavy owner. Check the heavy owner and retry.`), except
`ERROR AFTER FINISH`, which no code prints (E1 corrected). Changes made below, each marked **[460]**:
- **E1** matches pieces A (no error excused; `finishWalk` gives Node one turn before exiting, so R2's async rejection
  fails the walk). Only e3–e4's wording corrected.
- **B1** rewritten for FB1–FB3: a direct launch with `WALK_PORT` in 4600–4649 now books that port itself (FB3), so the
  adoption route (piece B) needs `WALK_PORT` set only after the first direct browser; two added refusals; FB2's expiry
  step added; FB1 (the 12-hour mark mid-walk) is held by a unit test only and stated so.
- **F1(f)** matches piece C (`release` renames the lock aside, then deletes): `exec`'s ending prints `gatelock: release
  could not be confirmed (…) — check status`; a plain `release` that cannot rename prints the system's message and exits
  1 (the command line's catch) — RECORD.
- **Open questions answered** (end of file): helpers accepted as SCRIPT; R1 and W2 moved to the tail; X2 skipped.
- Sizing after these changes: **about 2 h 5 min core**, his hands unchanged (one block of about 18 min, about minute
  58–76, nil if the helpers pass P0).

## Sizing

| | |
|---|---|
| After chat 460's check | **38 in the core** (R1, W2 to the tail; X2 skipped; B1 8 min); **about 2 h 5 min**; his hands as below, about minute 58–76 |
| Steps in his window (chat 454's draft) | **40** (P1, X1–X3, E1, B1, H1–H6, G1, S1, K1–K14, D1–D2, W1–W4, L1–L2, R1, O1, F1, Z1); plus P0 before the window and a tail of 7 (T1–T7) run only if time remains |
| Time on his PC | **about 2 h 10 min core** (allowances, not measurements; the full unit run is the one measured figure, 699 s). Tail about 17 min. For a hard 2 h: move R1 and W2 into the tail (−6 min, both same-instant races the unit tests hold best — Fable's own cut 4) |
| His hands | **one block, K1–K14, about 18 min at a fixed time (about minute 60–78).** Each step is "SCRIPT if possible, else HE PRESSES": if the two press helpers pass their proof in P0, his part is nil or one realistic tab close; if not, about 14 presses (Ctrl-C ×9, Ctrl-Break ×1, window close ×3, one double Ctrl-C) |
| Order of groups | 0 prep (before) → 1 preflight (0–7) → 2 expiry clocks start (7–11) → 3 new code first: piece A endings, piece B port (11–28; the 14/15½-min clock checks fall here) → 4 real heavy runs (28–60, guard-free and sender calc alongside) → 5 **his press block** (60–78) → 6 D4081 walks and heavy-behind-walk (78–103) → 7 locks, ownership, changeover, broken records (103–129) → 8 reconciliation and walk record (129–134) → tail |
| D4081's six | two walks at once → W1; heavy waits behind a walk → D1 (and H1); crashing walk returns places → E1; Ctrl-C frees the PC only once stopped → K5–K12; hand hold refused → L1; several checks as one command → L2 |
| A6's four | real Chromium/WebKit endings → E1; no worker survives real heavy runs → H1–H6, K10–K12; build and unit file wait beside a live `exec` → H1, D1; the older checkout → O1 |
| New-code steps | piece A (444 §1 (a)–(c)) → E1; piece B port step → B1; piece C (atomic release) → F1(e); the rewrite's G1 half → K12 |

Why this order: the newest code (pieces A and B) runs first, so a real fault (D4184 (c): fix, read once more) shows in
the first half hour; the 15-minute clocks start at minute 7 so they expire beside the heavy runs; the presses are one
block at a time he can be told in advance.

---

## 0. Common preparation (P0 — before his window, host only)

**Ask him first (D4081)**, and confirm with the other chats that nobody walks or runs a heavy check. Run nothing heavy
until his yes.

**Copies.** `$A`, `$B` = the branch tip with pieces A, B, C built, D4224's read fixed, GitHub's run green;
`$C` = `main` at that moment (step 2 present, `scripts/pc-places.mjs` absent). Paths
`D:\raptor-work\454\pc\{A,B,C}\raptor-port`; run root `$R = D:\raptor-work\454\pc\run`. Each copy its own `dist` and
`node_modules` — check `node_modules` is not a link to the main folder before installing (unlink with `cmd /c rmdir`),
install with `npm run pc -- ci` under disposable settings. Confirm `$C` honours `RAPTOR_GATE_LOCK`,
`RAPTOR_PC_RECORD`, `RAPTOR_GATE_HISTORY` (A-S01's `Select-String`); if not, O1 cannot run. Builds happen in P1.

**One disposable setup, PowerShell.** A-S01's `Set-Trial <Copy> <Case> <Tag>` / `Show-Trial` / `Start-TrialWalk` /
`Start-TrialHeavy` / `Start-TrialLight`, unchanged except the 454 paths and `Start-TrialHeavy` calling `tick.mjs`. Every
case has its own lock, record and heavy history under `$R\<case>\`; never pre-create the lock folder; never name it
`.raptor-merge-lock` except in L1 (F common). Clear the listed variables per terminal; `CLAUDE_CODE_HOST_SESSION_ID =
trial-<Copy>`. No test-processor override (real CPU readings). Git Bash form (K5 repeat only): F common's three exports
with the case's paths.

**Rule that replaces "one shared path".** Disposable records cannot see each other: two live cases could hand out the
same port 4600–4649 or overlap two heavy runs unseen. So **one case is active at a time**; a step marked *alongside* may
overlap only while the other case has no live walk process and no listening preview (census + listener check first).

**Stand-ins, in `$R\s\` (never in a checkout), plain files:**
- `tick.mjs <name> <seconds> [result] [--tree N] [--stubborn]` — A-S01's `timer.mjs` (START/END to `events.log`)
  plus F's tick file: `Date.now()` every 50 ms to `$R\<case>\ticks\<name>-<pid>.txt`; `--tree N` spawns N ticking
  children; `--stubborn` ignores SIGINT; a non-zero `result` exits with it.
- `light.mjs` — A-S01's, unchanged (a stand-in; never evidence for a real unit file's route).
- `walk.mjs` — A-S01's, with these additions: `count` and `gap` (open N browsers, `gap` seconds apart — F's staged
  walk), `mode=direct` (launch through Playwright resolved from the checkout, e.g. `createRequire(resolve('package.json'))`,
  not from `$R`), and endings `hang` (wait for ever), `pending` (`void first.page.waitForSelector('#trial-never',{timeout:0})`
  then `await lib.finishWalk(0)`), `pending-close` (the same step, then `await first.browser.close()` and fall off the end),
  `closethrow` (`browser.once('disconnected',()=>{throw Error('TRIAL throw during closing')})` then `finishWalk(0)`),
  `closereject` (the same with an async listener: `await null; throw …` — R2's shape). A-S01's `abrupt` = F's `exit-open`.
- Observers: status watcher every **2 s** (not 500 ms: `status` takes the writer and drops expired bookings — F common);
  `owner-poll.ps1` reading `owner.txt` every 50 ms (exact lock timing); `census.ps1` (A-S01's `Win32_Process`
  families: cmd, npm, node, chrome, headless_shell, WebKit, Playwright, preview servers; keep parents, a child can outlive
  its parent); listener list 4300–4649; `at.ps1 <UTC time> <command>` for same-instant starts (A-S10's loop).
- Press helpers: `ctrlc.ps1 <pid> [break]` (attach to the window's console, `GenerateConsoleCtrlEvent`, detach — a plain
  `.ps1`, never encoded) and `closewin.ps1 <pid>` (close the console window = the X). Every step marked SCRIPT runs in
  its own window started as `conhost.exe powershell -NoExit -File …` so the helpers can find it. **Prove both on a
  `tick.mjs --tree 2` in P0:** the ticks stop and the exit matches a real press (130 for Ctrl-C). Failing proof → HE
  PRESSES in K. No `--import=data:` or encoded loader anywhere (his antivirus).

**Wording check, 5 min:** both lists cite line numbers of `5f9796376`; the code has moved (pieces 1–7, A–C). Before the
window, grep each quoted message below in the code under check; where wording differs, the code's wording is expected
and the difference noted. Pieces that changed expectations: piece 1 (`exec`'s three release lines; an interrupt exits
130 and never records success), piece 4 (a walk under EBUSY/EPERM waits up to a minute, named each minute, then runs
uncounted with a warning; light jobs fall back at once — D4188), piece 6 (typed `export`/`env` keys refused), A (no
error excused at a walk's end), B (adopted port written on the booking), C (release = rename aside, then delete).

**Evidence for every step** (stated once): each terminal's transcript to `$R\<case>\logs\<tag>.txt`, a screenshot of
each terminal at the deciding moment, the 2-s watcher log, census before and after, the walk's own pictures and
`walk-lateness.jsonl`, and for the case: `history.jsonl`, `light-history.jsonl`, the heavy history. **Messages:** for
every command record A-S01's five points (asked for / first response / what tells it started-waits-stopped-failed / is
the advice doable / exit and the independent observation); where no expectation is given, RECORD exactly what it says;
wording findings kept apart from behaviour (right behaviour / clear message / usable next step). The two lists'
attention points (A "Messages requiring particular attention", F "Points I would have the host watch") go on the sheet.

**Real paths:** `status` with no disposable settings, and a listing of the real `~/.raptor-gates-lock*` and real
record, before P1 and after Z1 — must be identical (F common).

---

## 1. Preflight

**P1 — isolation, go-live look, builds, starter proof** · A-S01 + F1 · 7 min · alone
- Setup: case P1; `$A` unbuilt.
- Action: (1) real `status` (no exports); read-only list of the real record. (2) `$A` unbuilt: `Start-TrialWalk D finish
  2`. (3) `$A`: `port --who "pcc marker"`; `Show-Trial` in `$A`, `$B`, `$C` (same case) and once without exports. (4)
  `npm.cmd run build` in `$A` and `$B` at the same second (`at.ps1`), `Get-FileHash dist\index.html` each. (5) `$A`:
  `Start-TrialWalk D finish 5`. (6) `port --release <n>`.
- EXPECTED: (1) `free`; no `bookings.json`, no FULL first line, no port file with an `id` and no `automatic` (plan A5
  piece 4) — anything else: stop, bring to the host, no forced release. (2) refused with "Build first" (A5 C10). (3) all
  three copies show `ports given out: 46xx (pcc marker)` and `places: 0 held, 12 free, 2 held back · light: 0/4 ·
  browser tests: 0/8`; the no-export terminal does not show the marker. (4) both builds run together, `light: 2/4` and
  both named while they run, each counted once, then gone. (5) one place and a port, A's build served, signed-in
  picture, both returned. (6) `released port <n>`.
- Disproves: marker visible without exports or missing with them (a terminal on real paths: stop the check); a build
  waiting for the other; counted twice; a 404 picture passing.
- Evidence: the four status outputs, the refusal, both build logs and hashes, the picture.

## 2. Expiry clocks (start at minute 7)

**X1 — endings that leave places to expire, one queued heavy** · A-S02a/b + F7a/b + F6.8 · 4 min active · then alongside
- Setup: one case X (so one heavy can queue behind all three).
- Action: (a) `$A` `Start-TrialWalk D abrupt 8`. (b) `$A` a `throw` walk started **without** `--import ./scripts/pc-browser.mjs`.
  (c) `$B` `Start-TrialWalk P finish 180`; status at ~5 s and ~70 s; from the observer, verify the driver's pid
  (creation time, command line) and `Stop-Process -Id <driver> -Force` (driver only). Census after each. Then `$B`
  `Start-TrialHeavy queued 10` in case X — it drains. Clean up any verified surviving rehearsal browser before H1 (A-S02).
- EXPECTED: (a) `1 browser not confirmed closed; places held up to 15 minutes. End walks with await finishWalk(code).`;
  no passed history line though exit 0. (b) places stay held; the same line if the exit event runs — RECORD exactly
  (plan C11 part 3). (c) at 70 s `last` advanced, same booking id, places and port (refresh about once a minute); the
  hard kill may print nothing — RECORD. The queued heavy prints the drain line and waits.
- Disproves: early reuse of an unconfirmed booking; a passed line for (a); the heavy starting before the last expiry.
- Evidence: pictures, the warning, census before/after the kill, booking id and refresh times.

**X2 — optional: frozen driver resumed** · F7d · **SKIPPED [460]** (no suspend tool; see the host's answers, 4)
- `chromium hang` in case X2; suspend the driver 16 min, resume.
- EXPECTED: `Browser booking expired. Retry the whole group.`; any further open refused `Walk stopped or booking expired.
  Retry the whole group.` (R4; piece 5: an overdue booking is not renewed). Disproves: reopening on the expired booking.

**X3 — the 14 and 15½ minute checks, and reuse** · A-S02 + F7 · 2 min, at about minute 21–26 (during E1/B1)
- Action: `Show-Trial` in case X at ~14 min and 15:15–16:00 after each ending's **last confirmed refresh**; note the
  queued heavy's first tick; census; then `Start-TrialWalk D finish 4` in case X.
- EXPECTED: places and automatic port still booked at 14 min; freed by the first check after 15 min (shipping-steps
  "After 15 minutes without a refresh…"); the queued heavy starts only after the last is freed — a delay, never an
  overlap; the reuse walk is granted. Whether (a)–(c)'s browsers are still alive when the heavy starts: RECORD (A6 names
  frozen walks, not killed ones).
- Disproves: return before 15 min without confirmed shutdown; still held at 17 min; heavy before; port still unavailable.

## 3. New code first

**E1 — real Chromium and WebKit, every ending; piece A's three steps** · F6 + A-S06 (all rounds and endings) + 444 §1
(a)–(c) + rewrite piece-2 step (changed) · 11 min · alone, quiet PC
- Setup: case E; `WALK_BROWSERS=2`, two browsers, hold 10 s unless stated; note `history.jsonl` line count; census and
  seconds-to-free from the watcher after each; after e4, e10, e14, e18 a `Start-TrialHeavy after 2` that must start at once.
- Action and EXPECTED (exit / passed history line / places free within seconds in every row unless stated):
  | # | Run | Expected |
  |---|---|---|
  | e1–e2 | D, P `close` (close, then `process.exit(0)`) | 0 / +1 |
  | e3–e4 | D, P `finish` — **444 (a)**: `finishWalk(0)`, browsers open, nothing pending | 0 / +1 / no error printed **[460]** |
  | e5–e6 | D, P `pending` — **444 (b)** | 1 / 0 / the closed error printed |
  | e7–e8 | D, P `pending-close` — **444 (b)** second half | 1 / 0 |
  | e9–e10 | D, P `closethrow` — **444 (c)** | 1 / 0 / error printed |
  | e11 | D `closereject` — **444 (c)**, R2's shape | 1 / 0 |
  | e12–e13 | D, P `throw` | 1 / 0 / stack printed, both browsers closed (C11) |
  | e14 | D `mode=direct throw`, P `mode=direct reject` (older direct route through the preload) | 1 / 0 |
  | e15–e18 | D `natural` 3 s; D `closefail`; D `fail`; D `reject`; D `unhandled` | natural 0 / +1; the rest 1 / 0 |
- Also: no walk browser survives any run (census); WebKit's disconnect order behaves as Chromium's (A-L2); a group whose
  driver ran > 250 ms late is repeated before its pictures count (shipping steps).
- **If e3 or e4 fails with nothing of the script pending, it is a real fault under D4184 (c)** — stop the group, bring it
  to the host (the planner's fallback is a narrowed excuse, read once more). If e5–e8 exit 0, that is a false pass: fault.
- Disproves: places held 10 s after a clean end or a preloaded crash; exit 0 after any error; a passed line for a non-zero
  exit; a surviving browser; a heavy stand-in held until the 15-minute expiry.
- Evidence: per run terminal, exit, seconds-to-free, history diff, census; both engines' pictures for e1–e4.
- Message: `finishWalk(0)` prints nothing on success (F6) — RECORD what a chat sees (lesson 3).

**B1 — piece B and FB1–FB3: the reserved port on the booking; reserved previews; direct routes** **[460, rewritten]** ·
444 §4 piece B + D4225's read (FB1–FB3) + A-S15 + planner check piece 3 note · 8 min · alone
- Setup: case B1. `$A`: `$p = (node scripts/gatelock.mjs port --who "trial-A — saved preview").Trim()`; serve
  `npx.cmd vite preview --port $p --strictPort` in its own terminal.
- Action:
  (1a) FB3's route — `$A` a walk with `WALK_PORT=$p`, `HP_URL=http://localhost:$p`, `WALK_BROWSERS=2` set from the
  start, whose first browser is a **direct** Playwright launch (through the preload), then the starter; hold 30 s.
  Mid-walk, other `$A` terminal: `node scripts/gatelock.mjs port --release $p`; `Show-Trial`.
  (1b) Piece B's adoption route — the same walk, but `WALK_PORT` and `HP_URL` unset at the direct launch and set by the
  script just before the starter (`process.env.WALK_PORT = …`); the same mid-walk release and `Show-Trial`.
  (2) After the walks: `port --release $p` with the preview still serving; then stop the preview by its terminal,
  `Show-Trial`.
  (3) From `$B` (other session): the starter with `$A`'s reserved address; then a **direct** launch from `$B` with
  `WALK_PORT=$p` (FB3's check on a number this chat did not reserve).
  (4) In `$A`: mismatched `WALK_PORT` and `HP_URL`.
  (5) In `$A`, a direct launch with `WALK_PORT` = an unreserved number in 4600–4649 (pick one `Show-Trial` does not list),
  then one with `WALK_PORT=5173` (outside the reserved range).
  (6) Fresh reservation: `sn-cover.mjs` with `--import ./scripts/pc-browser.mjs`, `SN_ONLY=desk-1440`, `WALK_BROWSERS=1`;
  then the same started by an asynchronous Node parent (`node --import … -e "spawn(...)"`, A-S15). Fetch the served index
  and compare bundle names with `$A\dist\index.html`.
  (7) FB2 — a fresh reservation `$q`, served; a walk on it (as 1a), hold 120 s; from the observer, verify the driver's pid
  and `Stop-Process -Id <driver> -Force`; at once `port --release $q` (no `--force`), then `port --release $q --force`.
  The release again after 15 minutes is checked in Z1.
- EXPECTED: (1a) one booking, two places, the booking carries port `$p` from the start (`status` shows it); the mid-walk
  release refused (`releasePort` counts a booking naming the port, refreshed within 15 minutes). (1b) the same, the
  booking showing `$p` once the starter runs (adopted under the record's writer — piece B). (2) release succeeds once the
  walk's booking is gone; the idle reservation took no place while idle. (3) both refused — `Check the port reservation
  for <p>` (the direct one exits with that error, never a warning and an uncounted launch). (4) `HP_URL uses port … but
  WALK_PORT is …. Clear HP_URL or set it to the assigned port.` (5) the unreserved number refused as in (3); 5173 books
  with no port check (it is outside the reserved range) — RECORD what is printed. (6) both launches counted once each,
  the child inherits the preload, not double-counted; served bundle = `$A`'s build. The extra automatic accounting port
  of a direct launcher: RECORD. (7) both releases refused while the killed walk's booking is under 15 minutes old (the
  booking stays until it expires — X1's rule); in Z1, after the first check past 15 minutes, a plain release succeeds
  without `--force` (FB2: an expired booking no longer blocks).
- Not on the PC: FB1, the 12-hour mark of a reservation passing while a walk still uses it, is held by its unit test only
  (`pc-fixes.test.mjs`); a 12-hour wait is not run.
- Note (planner check piece 3, not a fault): after an adoption a helper process asking for another number is refused
  (`Use one reserved preview port for the group.`). R5 (a child picking the automatic number after adoption) is judged
  not a fault — do not test it as one.
- Note (Opus's guide read, chat 454): a walk running uncounted (D4188) or inside a heavy check makes no booking, so
  neither the port protection nor the refusals above apply to it — record it on the evidence sheet, not as a finding.
- Disproves: a release succeeding mid-walk on either route; another session or an unreserved number used for a direct
  launch; pictures of another build; a preload launch uncounted or counted twice; a dead walk's booking blocking release
  past 15 minutes.
- Evidence: port, `status` with the port on the booking (both routes), each refusal, served bundle identity, pictures,
  release after, (7)'s refusals and Z1's release.

## 4. Real heavy runs (no other workload; only G1 and S1 alongside)

Commands (A-S03): full unit `node scripts/gatelock.mjs exec "trial-A — full unit" -- npm.cmd test`; browser pair `…
"trial-A — browser pair" -- npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4`; smoke `…
"trial-A — Tracker smoke" -- npm.cmd run smoke:tracker`. Fresh case each. For kills: launcher pid from `holder-pid:`,
command pid from the last numeric `child-pid:`; verify both by creation time and command line; `Stop-Process` **the
launcher only — never the tree** (A-S03). After every run: census at once, +10 s, +30 s; listeners. **Any worker,
browser or preview of a run alive after its registered command has ended is a failed A6 check** and goes to the host as
A6's question (the Windows process-group safeguard) — not fixed on the spot.

**H1 — full unit, normal end, with waiters** · A-S03a + F11a + A6 third bullet (A-S07, F4) · 13 min
- While it runs, `$B` same case: a walk, `npm.cmd run build`, `npm.cmd test -- src/engine/keys.test.ts`, `status`.
- EXPECTED: `starting` written before the numeric pid; walk, build and unit file wait (D4186; the walk names the holder
  `(live heavy process, last beat N min ago)`), start after `gatelock: released (the command exited 0)`; a history line
  with its duration; no node of `$A` started during the run survives.

**H2 — full unit, launcher killed** · A-S03b + F11b + F8h · 4 min
- Kill the launcher at ~60 s; `Show-Trial`; `$B` `Start-TrialLight after-kill 3` at once; watch 2 min; then
  `Stop-Process` **the registered command pid only** (no tree — F's tree stop would hide a surviving worker; this keeps
  A's rule and F's time); census; when the family is gone, `Start-TrialHeavy recovery 3`.
- EXPECTED: the hold stays live while the command lives, waiters show `last beat N min ago` with N rising; the light job
  starts only after the command has ended; then the lock reads gone, the recovery heavy starts without `--force` and no
  success is credited for the killed run. Exit and final wording of the killed launcher: RECORD.

**H3 — browser pair, normal** · A-S03c + F11d · 4 min — EXPECTED: `gatelock: the browser runs on E2E_PORT=43xx (free),
SMOKE_PORT=43xx (free)`; work inside the run does not wait on itself; after it no Chromium, worker or preview; ports silent.

**H4 — browser pair, launcher killed** once browser workers and the preview run · A-S03d · 3 min — EXPECTED as H2 (no
admission while the command lives; nothing survives its end; a stale preview no longer answers).

**H5 — smoke, normal** · A-S03e + F11e · 4 min — EXPECTED as H3.

**H6 — smoke, launcher killed** after Chromium opens · A-S03f + F11e · 4 min — let the registered command end by itself
(A-S03; F's tree stop dropped as above). EXPECTED as H2.

**G1 — the guard, free state** · A-S16 + F15 · alongside H1 (no workload)
- Each case is JSON piped to `..\.claude\hooks\push-guard.mjs` from `$B` with case G's disposable lock in the
  environment (A-S16's `Test-TrialGuard`); the strings are input only.
- EXPECTED: typed key refused in Bash and PowerShell (`LOCK GUARD … RAPTOR_GATE_HOLDER is inherited from gatelock exec,
  never typed…`), exit 2; `export RAPTOR_GATE_HOLDER=123; npx vitest run` and `env RAPTOR_GATE_HOLDER=123 npx vitest run`
  refused (piece 6 now refuses them as typed keys; either refusal is a pass, an allow is a fault — RECORD which message);
  bare `npx vitest run` refused with the `exec` route printed, pasteable from that folder; one file with `--trace on` or
  `--max-failures 1` keeps the one-file treatment, two files need the lock; `npm --loglevel warn ci` and `npm --prefix .
  install` get `INSTALL GUARD: … npm run pc -- ci`, `npm run pc -- ci` allowed; a walk without the import gets `WALK GUARD`
  with the import inserted right after `node` and every setting and quote kept (`HP_SHOTS="my pictures"`, `WALK_PORT`);
  the itflow and `node --input-type=module -e "import …"` routes and an unusual Playwright option get the known-gaps
  note (exit 0). The same vitest case sent as a real chat command with the disposable lock typed as a prefix: RECORD
  whether the guard judged the real lock (F15).
- **Not tested as faults:** R6's spellings (`env -u`, `declare -x`, `Set-Item Env:`, `${env:…}`, `SetEnvironmentVariable`,
  a line naming no tool — accepted, D4223); R7, PowerShell's local `$RAPTOR_GATE_HOLDER = …` being refused (not a fault).

**S1 — sender: cutoff and free PC** · A-S17 (parts 1 and the cutoff) · alongside H1
- `routeFor` boundary print for 149999, 150000, 150001, null, −1; `walk-send.mjs … --dry-run` in a free case.
- EXPECTED: ≤ 150000 local, longer/unknown/overdue GitHub; free PC → exit 5, "launch locally", no place taken, nothing
  pushed. GitHub availability and refusals: RECORD.

## 5. His press block (K1–K14, about 18 min, one fixed time)

Every step: **SCRIPT if possible (`ctrlc.ps1` / `closewin.ps1`, proven in P0), else HE PRESSES.** Each runs in its own
console window; `owner-poll.ps1` at 50 ms and the tick files decide order; census before and after; fresh case per row.
Common EXPECTED for an interrupted *running* command (plan A1 R2, §E, piece 1): the last tick of the parent and its
children is earlier than the instant `owner.txt` disappears; exit 130; no line in the heavy history; a job queued behind
starts only after; if `gatelock: … did not stop; keeping the lock` appears, the lock stays while any tick continues, a
build waits, and a later plain `release` says `still running — …` while it lives and `gatelock: released` once dead.
What a successful interrupt prints: RECORD (F8c — the chat may see only exit 130).

| Step | Sources | Setup and action | EXPECTED beyond the common lines | Press |
|---|---|---|---|---|
| K1 | F7c | `$A` P `hang` walk; close its window | its place and port expire like X1 (checks at +14/+15½ min, during D1–W1); browser alive or not: RECORD | window close |
| K2 | A-S04a + F8a | `$A` `Start-TrialHeavy first 45`; `$B` `Start-TrialHeavy waiting 10`; Ctrl-C in `$B` while it waits | the waiter ends holding nothing, never prints START; `first` untouched. Exit and text: RECORD (no handler yet) | Ctrl-C |
| K3 | A-S04b + F8b | `$A` walk D 35 s; `$B` heavy `draining 15`; Ctrl-C after `waiting: drain` | walk undisturbed; lock left with a dead `holder-pid` and `waiting: drain`; `status --json` `"breakable":"gone"`; next walk/build `Heavy hold is gone. Ignoring it.` and goes; next `exec` `gatelock: broke a lock whose run ended without releasing it — …`. Plain `status` for it: RECORD | Ctrl-C |
| K4 | A-S04f | as K3, but close `$B`'s window during the drain; then `Start-TrialHeavy next 3` after the walk | as K3: the abandoned drain is reclaimable; the closed waiter never starts | window close |
| K5 | A-S04c + F8c | `$A` `Start-TrialHeavy active 45 0 --tree 2`; once START and a numeric `child-pid`, `$B` `Start-TrialLight queued 3`; Ctrl-C once in `$A`. **Repeat in a Git Bash window** (F8: the shells deliver Ctrl-C differently) | common lines; the light job's START after the last tick | Ctrl-C ×2 |
| K6 | F8d | as K5 with `--stubborn` | the tree is force-stopped; common lines | Ctrl-C |
| K7 | A-S04d + F8e | as K5: Ctrl-C twice within a second; then a fresh run with Ctrl-Break | no second competing shutdown; common lines for both; route each takes: RECORD | Ctrl-C ×2, Ctrl-Break |
| K8 | A-S04e + F8e | as K5, closing `$A`'s window instead | common lines (no tick after the lock goes); any Windows prompt or missing last line: RECORD | window close |
| K9 | A-S05c | A-S05's `pause-registration.cjs` preload (plain file): `node --require "$R\s\pause-registration.cjs" scripts/gatelock.mjs exec "trial-A — starting" -- node "$R\s\tick.mjs" starting 25 0`; Ctrl-C during the 15 s pause | the command is stopped and waited for; an unconfirmed stop keeps the lock; a build in `$B` waits meanwhile. Windows' ordering during the paused write: RECORD | Ctrl-C |
| K10 | F11c | real full unit through `exec`; Ctrl-C at 60 s | common lines; census: no vitest worker | Ctrl-C |
| K11 | F11d | real browser pair through `exec`; Ctrl-C at 45 s | common lines; no Chromium, worker or preview; ports silent | Ctrl-C |
| K12 | rewrite piece 7.7 (G1's half) + F11f + F10.2 | `$B` `Start-TrialHeavy hold 40`; in a hookless console `$A`: bare `npx.cmd vitest run` (full); when it starts after `hold` releases, Ctrl-C at 60 s | **the bare full run waits behind the live `exec` and starts only after its release** (G1); after Ctrl-C: is the lock judged gone while a worker runs? RECORD; census | Ctrl-C |
| K13 | F16 | `npm.cmd run test:e2e -- e2e/geometry.spec.ts --workers=4`; Ctrl-C **after** "Running N tests" (never in its build minute — rare #4) | when its places return: RECORD; none above 8 test places | Ctrl-C |
| K14 | F8g | the host runs a stand-in `exec` in the background and stops it by its task id | no ticks after; the lock reads gone; next `exec` breaks it with K3's line | none (SCRIPT) |

Disproves (whole block): any tick later than the lock's disappearance; a build or walk admitted while a tick file still
grows; a cancelled waiter starting or releasing the first holder; a dead lock that makes a walk or build wait more than a
few seconds; a lock only `--force` clears after a plain Ctrl-C.

## 6. D4081's walks, and a heavy check behind a walk

**D1 — heavy waits behind a staged walk and a light job; nothing new starts under it; guard while occupied** · F4 +
A-S07a/b + A-S11a + A-S16 occupied + F15 occupied · 8 min
- Setup: case D1; two synthetic heavy-history lines `{"kind":"pcc-heavy","ms":60000}` (so the estimate has history).
- Action: `$A` walk D `count 2 gap 30`, `WALK_BROWSERS=2`, hold 60; +2 s `$B` `Start-TrialLight old-light 18`; +5 s
  `$B` `npm.cmd run build`; +10 s `$B` `exec "pcB — stand-in heavy" --kind pcc-heavy -- node "$R\s\tick.mjs" heavy 60`.
  During drain and run, from `$A`: a new walk; `npm.cmd run build`; `npm.cmd test -- src/engine/keys.test.ts`;
  `git rev-parse HEAD`, `node --version`, `npx.cmd tsc --noEmit -p tsconfig.app.json`; `status`; `status --for-walk 1`;
  copy `owner.txt` at drain and at run. G1's occupied cases now: `npm run build`, one unit file, `gatelock.mjs status`,
  `gatelock.mjs exec "trial-B — check" -- npm test`. Then S07b: the same with the walk ending first (walk 15 s, light 40 s).
- EXPECTED: launcher prints `Waiting for browsers and light jobs to finish.`; `owner.txt` has `holder-pid:` and `waiting:
  drain`; **the staged walk's second browser opens during the drain without waiting** (piece 5 / R3); the first heavy
  tick is later than the walk's last CLOSED and the light job's and build's ends; the new walk, build and unit file print
  `WAIT — <kind> waiting for pcB — stand-in heavy (live heavy process, last beat 0 min ago)` and retry, starting only
  after `gatelock: released (the command exited 0)` (D4186); git, node and tsc need no place; `status`: `held by pcB —
  stand-in heavy · … kind: pcc-heavy · holder-pid: … — expected to finish in about 1 min`; `--for-walk 1`
  `{"held":true,…,"leftMs":…}`. Guard: build and unit file refused `another chat holds the PC lock … Retry this command
  after the exclusive run`; `status` and `exec` allowed. Order of the waiters afterwards: RECORD (no queue is promised).
- Disproves: a heavy tick while a browser is open or a light job runs; anything new starting during drain or run; the
  staged walk stuck with one browser while the heavy waits for it (the old deadlock); a no-place command booked.
- Evidence: the five-stage sequence (both old jobs, draining, one old job left, heavy START, new jobs admitted); tick file
  against OPEN/CLOSED; the real build and unit reports; the guard replies.

**D2 — undeclared second opening; reuse after a confirmed close** · A-S11b/c + F4 extra · 2 min
- `walk D second 12` with `WALK_BROWSERS` unset (peak 1), a heavy requested between the two opens; then `walk D reuse 12 1`
  with the heavy again.
- EXPECTED: the second open fails after about 1 s with `Retry the whole walk with a higher WALK_BROWSERS or split the
  group.`, the group fails (no pass), its place returns, the heavy starts; reuse after close is allowed in peak 1 and the
  heavy waits for its end.

**W1 — two walks book at once; a third waits whole; a build runs** · F2 + A-S06 pair timing (D4081 #1) · 3 min
- `at.ps1`, same second: `$A` D `count 5`, `WALK_BROWSERS=5`, finish 90; `$B` P the same. +15 s, second `$A`
  terminal: D `count 3`, `WALK_BROWSERS=3`, finish 20. +20 s `$B` `npm.cmd run build`. Status at +10 s, +30 s, after.
- EXPECTED: each prints `GRANTED 5 places, port <p>`, different ports 4600–4649; `places: 10 held, 2 free, 2 held back`,
  two non-overlapping number lines naming branch and walk; the third prints `WAIT — walk … waiting for a free place` each
  minute, holds no numbers and no port, and gets all 3 together when one ends; the build runs at once, `light: 1/4`
  (D3994); pictures show the app on each walk's own port. The `(session)` field in a plain terminal: RECORD.
- Disproves: a shared number or port; over 12 held; the third opening early or holding a partial booking; the build waiting.

**W2 — same instant for the last places** · A-S10a/b + F3 · 3 min · **moved to the tail as T0b [460]**
- `at.ps1`: D 7 and P 7 (×2); D 6 and P 6 (×1).
- EXPECTED: 7+7 — one granted, the other waits and is granted when room returns; 6+6 — both, numbers and ports distinct;
  never over 12. Winner: RECORD (no priority rule).

**W3 — capacity edges; a direct launch at full** · A-S12a/c/d + A-S10f + A-S15 last line + F2 · 4 min
- (a) `$A` D finish 45 peak 12; `$B` P finish 5 peak 1; `$B` real build; `$B` real unit file; a direct `sn-cover` launch
  (B1 recipe). (b) `Start-TrialWalk D finish 2 13` and `… 2 0`. (c) a walk open 100 s; four `Start-TrialLight` 75–90 s;
  a fifth (real unit file) started as one of the four ends.
- EXPECTED: (a) 12 held, 0 available, 2 still held back; the extra walk and the direct launch wait; build and unit file
  run beside the walk. (b) both refused (peaks outside 1–12), no uncounted launch. (c) four lights together; the fifth
  waits, names the holders, reminds each minute, gets a place only when one frees. The 12-place walk opens one real
  browser: allocation proof, not load proof (A-S12).

**W4 — a walk shared by a child process** · A-S11d/e + F13 · 5 min
- Parent `walk D child 12 2` (`WALK_BROWSERS=2`); child endings: (a) finish, (b) throw, (c) child driver killed while its
  browser is open, (d) `WALK_BROWSERS` unset. A heavy requested after the first browser, before the child opens. Fetch
  the served index for (a).
- EXPECTED: one booking of 2 places and one port throughout, never a second ticket; the child's open does not queue behind
  the heavy. (a) one passed line at the owner's clean end; served bundle = `$A`'s; preview gone after. (b) child's browser
  closes, exit 1, owner's group failed, no pass; owner's lines: RECORD. (c) `Cannot confirm shutdown. Leaving the booking
  to expire.` — places wait 15 min (checked in Z1). (d) child refused `Retry with WALK_BROWSERS set to the combined peak
  and one preview.`
- Disproves: a third place; a child browser with no place; a pass after (b) or (c); the owner releasing while the child runs.

## 7. Locks, ownership, the older checkout, broken records

**L1 — hand hold refused; merge lock unchanged; typed holder in a plain terminal** · A-S08a/d + F9 · 3 min
- (a) `take "trial-A — hand"`, exit, listing, `status`. (b) `release`; `beat`. (c) `RAPTOR_GATE_LOCK=$CaseRoot\.raptor-merge-lock`:
  `take`, `beat`, `status`, `release`, `status`; a walk and a build meanwhile under the normal case. (d) plain console,
  while a stand-in `exec` runs in `$B`: `RAPTOR_GATE_HOLDER=<launcher pid> npm run build`, then with `1`.
- EXPECTED: (a) `The checks lock is no longer taken by hand (D4032). Run the heavy command through: node scripts/gatelock.mjs
  exec "<branch> — <what>" -- <command>`, exit 1, no lock folder, no `.taking-*`, `free`. (b) `gatelock: no lock to
  release` / `no lock to refresh`, exit 1. (c) `taken`, `refreshed — held by …`, `released`; walk and build untouched.
  (d) with the real number the build runs inside, uncounted — the plan's stated forgeable-number limit, recorded as seen,
  not a fault (and its unusual spellings are D4223's accepted #7); with `1` it waits.

**L2 — several checks as one command** · A-S08b/c + F10.1/.2/.4/.5 · 5 min
- (1) `$B` `exec "pcB — two checks" -- "node $R\s\tick.mjs a 30 0 && node $R\s\tick.mjs b 30 0"` from Git Bash, and once
  from PowerShell (A-S08b's `$line`). (2) `$A`: +5 s a walk; +27…+33 s a build every half second (the gap); +10 s one unit
  file; +12 s a second stand-in `exec`. (3) `… -- "node … failed 8 7 && node … must-not-run 12 0"`. (4) real: `exec
  "pcB — real pair" -- "npm test -- src/engine/keys.test.ts src/<y>.test.ts && npm run build"`.
- EXPECTED: (1–2) one owner and start time from a's first tick to b's last; no walk OPEN, build, unit file or second-heavy
  tick before b ends; each waiter names `pcB — two checks (live heavy process, …)`; the second `exec` prints `gatelock:
  waiting — held by pcB — two checks (last sign of life 0 min ago)`. (3) b never runs; `gatelock: released (the command
  exited 7)`; exit 7; no history line. (4) the unit files do not wait on their own launcher and take no second lock; the
  build runs inside, `light: 0/4`.

**R1 — heavy against walk, and two heavies** · A-S10c/d/e + F5 · 3 min · **moved to the tail as T0a [460]**
- `at.ps1`: heavy 12 s vs walk 10 s — same instant ×2, walk 200 ms ahead ×1, heavy 200 ms ahead ×1; then two heavies at
  once (allow the 30 s retry).
- EXPECTED: never a heavy tick inside a walk's OPEN…CLOSED; either the walk wins and the heavy drains, or the heavy holds
  and the walk waits; exactly one heavy owner at a time, the second retries without changing the first; nobody stranded
  after capacity returns. Winners: RECORD. (Never race two breakers of a *dead* lock — accepted rare #1.)

**O1 — changeover with the older checkout** · A-S09a–d + F12 + F1(e) · 8 min
- (1) `$C` `take "main — old hand hold"`; copy its `owner.txt`. `$A`: a walk, a unit file, `npm run pc -- install
  --dry-run --ignore-scripts --no-audit --no-fund`, a build; `$B` a stand-in `exec`. Status at 1, 3, 6 s; hold **2 min**
  (A: 1 min, F: 3 min — compromise). (2) `$A` `release` (no `--force`). (3) `$C` `beat`, `release`. (4) `$C` old `exec`
  stand-in 25 s; repeat `$A`'s walk, build, unit file. (5) `$A` walk 35 s, then `$C` stand-in heavy 10 s. (6) `$C` build
  while `$A` reads `status`; `$B` a new heavy during it.
- EXPECTED: (1) walk, unit file and install wait, printing `WAIT — … waiting for main — old hand hold` at the start and
  each minute, still waiting at 2 min, no unreadable-owner abort (plan D2); the build prints `Cannot confirm a heavy run
  by main — old hand hold. Continuing the build.` and runs, counted; the new `exec` waits. (2) `gatelock: not released —
  held by main — old hand hold on another branch` (or `in another session`) `… Use --force only if its work has ended.`,
  exit 1. (3) all waiters go. (4) all four kinds wait, the build too. (5) `$C`'s heavy starts beside the walk — the
  accepted overlap (D4020); the walk is not failed; new status: RECORD. (6) `$C`'s build in the new light count; the new
  heavy waits for it. A `manual-id:` line gives no membership. Old messages: RECORD.
- Evidence: old and new owner formats, per-minute wait lines, status at each step. The changeover record (which open
  branches still use the old script) stays the host's, outside this check (A-S09).

**F1 — broken records and dead locks** · A-S14a/b/c + A-S05b + F14a/b/d/e/f · 7 min · each its own case, kept intact
- (a) record path is a file (A-S14a): build, `Show-Trial`, heavy stand-in, then a walk. (b) malformed `places.json`
  (A-S14c + F14f): `Show-Trial`, a walk, a build, a heavy. (c) lock folder with no `owner.txt`, older than 10 s
  (A-S14b + F14d): build, walk, unit file, install, then `release`. (d) live `starting` (A-S05b): the pause preload, kill
  the launcher at the pause; `$B` `status`, a build; then F14a's checks: `release`; `release --force` within 3 min and
  after. (e) dead `holder-pid` and dead numeric `child-pid` (F14b): a walk, then an `exec`. (f) Windows only (F14e):
  `owner.txt` held open without sharing for 10 s while a build, a unit file and a walk start; a terminal whose current
  folder is inside the lock folder while an `exec` ends.
- EXPECTED: (a)(b) `status` reports `Cannot read PC bookings: …` (never a count or `free: null` read as empty); the build
  warns and continues; the heavy refuses to start and leaves no lock; the walk runs uncounted with a warning — at once for
  a damaged record; if it first waits a minute, that is D4188's EPERM note (evidence sheet), not a fault; messages: RECORD.
  (c) build warns and goes on after about 450 ms; unit file ends `Cannot verify unreadable heavy owner. Check the heavy
  owner and retry.` after about 4 tries; walk and install bounded the same way; `release` removes the empty folder.
  (d) owner ends `child-pid: starting`; the build waits while the timer runs and after (`starting` is protected even after
  launcher and command are gone, A5 F4); `release` refused `still running — …`; `--force` refused within 3 min, `gatelock:
  released` after. (e) `Heavy hold is gone. Ignoring it.`, the walk goes; the next `exec` breaks it. (f) lines and release
  outcome: RECORD; with piece C, a refused rename prints `gatelock: release could not be confirmed (…) — check status`, the
  lock stays whole and the next taker clears it (launcher gone); if piece C was dropped this is R9, accepted rare #8 — not a fault.
  **[460]** Piece C is built (`release` renames the lock aside, then deletes the renamed copy). Also run a plain
  `release` from the case while the terminal sits inside the lock folder: it prints the system's rename error and exits 1
  (the command line's catch), the lock still whole — RECORD the words; a lock folder left with no owner is the fault.
- Disproves: a heavy START when the record cannot be trusted; a build failed only because counting failed; a refused peak
  launched uncounted; an endless warning burst; (d) released early; (e) blocking work; a unit file waiting for ever.

## 8. Close

**Z1 — reconciliation and the walk record** · A-S18 + F common · 5 min
- K1's and W4(c)'s expiries checked (freed by the first check after 15 min). Every case: `Show-Trial`, records, late
  entries; each command's result against its booking, passed history, browser and preview shutdown; Windows check for any
  surviving rehearsal descendant or listener; real paths identical to P0's listing. Host opens every deciding picture and
  reproduces every suspected fault before it counts.
- EXPECTED: passed history lines match confirmed clean endings only; no unaccounted worker or port; late groups repeated
  (a second late result on a quiet PC recorded with its timing).
- Output: the evidence sheet (bug-check order §9; walk-ledger row with type, size, cost, findings), the `Walk:` line, the
  frozen-driver and surviving-worker limits stated, the very-rare list (below) with D4188's note, steps not run named.
  The go-live check of the real record (`D:/raptor-work/394/p4-spec.md`) is separate; P1's look is read-only.

## Tail — only if time remains (else named on the sheet as not run, with its reason)

| # | Step | Sources | Why it is last |
|---|---|---|---|
| T0a | R1 (heavy against walk, two heavies) **[460]** | A-S10c/d/e + F5 | moved from the core: same-instant races, best held by unit tests |
| T0b | W2 (same instant for the last places) **[460]** | A-S10a/b + F3 | as T0a |
| T1 | Browser-test caps beside walks (6+4 workers ≤ 8; with a 4-place walk ≤ 12; `puck-dot` two places per worker; `--trace on --max-failures 1` stays one-file) and the Leave War file both ways with a light job beside | A-S13 + F16 | the redesign did not change caps or the Leave War rule; D4081 does not name them; unit tests hold them (F's cut 1; A's own reduction) |
| T2 | Sender: unknown wait, 145 s / 155 s forecasts, no free ports | A-S17 rest | `walk-send.mjs` unchanged (plan A3; F dropped it; A's cut 1) |
| T3 | Direct routes: `NODE_OPTIONS` file-URL preload; itflow `capture.mjs … signin` | A-S15 | inheritance already shown by B1's async parent and W4; A's cut 2 |
| T4 | Named controlled tests through `exec`: `P6 F`, `P1 A|P2 B|P3 C2|P4 D1|P5 E`, Vitest `P6 F4` | A-S05a, A-S14d | GitHub runs them on every push; the host reruns them outside the sandbox |
| T5 | Stale lock 2 h 05 min broken by the next `exec` | F14c | behaviour unchanged by this build; tests hold it |
| T6 | Two separate `exec`s with a walk waiting — who gets in between | F10.3 | RECORD-only, no expectation to fail |
| T7 | Race repeats up to F5's 15 runs | F5 | the 4 runs in R1 give both orders; same-instant cases are the least likely to show on a real PC what tests miss (F's cut 4) |

---

## What was merged, changed or dropped

**Merged (each step above names both sources).** Two walks at once A-S06/F2 → W1; endings A-S06/F6 → E1; expiry
A-S02/F7 → X1–X3; real heavy runs A-S03/F11 → H1–H6; Ctrl-C A-S04/F8 → K2–K8; registration A-S05/F14a → F1(d), K9;
heavy behind walk A-S07/F4/A-S11a → D1; hand hold A-S08/F9 → L1; sequences A-S08/F10 → L2; changeover A-S09/F12 → O1;
arrivals A-S10/F3/F5 → W2, R1; children A-S11/F13 → W4; capacity A-S12/F2 → W1, W3; browser tests A-S13/F16 → T1, K13;
broken records A-S14/F14 → F1; direct routes A-S15/F6.7/F13 → B1, E1, W3; guard A-S16/F15 → G1, D1; preflight
A-S01/F1 → P1; reconciliation A-S18 → Z1.

**Expectations changed.**
- The rewrite's piece-2 step ("a waiting step pending at `finishWalk(0)` exits 0") is **replaced** by 444 (b): exits 1,
  no pass (E1 e5–e8). **No scenario in either list expected a closed error to be excused** — both were written at
  `5f9796376`, before piece 2's exception existed — so none needed rewriting for that; A-S06's "a second error during
  shutdown is printed" still stands (exit 1).
- A-S16's `export`/`env` forms: now refused as typed keys (piece 6); either refusal passes.
- A-S14a / F14 record trouble: EBUSY/EPERM now waits up to a minute before running uncounted (piece 4, D4188).
- F8c "the code prints none" on a successful interrupt → RECORD (piece 1 rewrote the release lines).
- F14e lock-folder release → piece C's rename outcome, or R9 if piece C was dropped.
- H2/H6: F's tree stop replaced by stopping the registered command alone (H2) or letting it end (H6), keeping A-S03's
  "never kill the tree" — a tree stop would hide the surviving worker A6 asks about.
- Status polling: every 2 s, not A's 500 ms (F: `status` changes the record); exact timing from the 50 ms file poller.
- Disposable paths: A's per-case folders, not F's one shared folder (lets the 15-minute clocks run beside other cases),
  with the one-active-case rule above.

**Dropped (with reason).**
- F11b's two-minute wait before a tree stop and A-S03b's wait to the natural end of a killed full unit (~12 min): replaced
  by stopping the registered command after 2 min (H2); H4 and H6 keep the natural end.
- A-S10's ±100 ms offsets → 200 ms (F5's figure), one run each; the rest of F5's 15 runs → T7.
- A-S15's mismatch test from `$B` folded into B1(3); A-S15's "repeat while all 12 held" into W3.
- F2's "Can share scenario 2's window" for F3: not overlapped (one case at a time).
- Real paths judged by the guard inside a chat (F15 last case) is RECORD-only, kept in G1.
- Nothing else is dropped; the tail items T1–T7 are deferred, not dropped, and are named on the sheet if not run.

## The very-rare list — not tested as faults

D4187's six (`planner-440-rewrite.md` §2): (1) two chats clear the same dead check at the same instant; (2) a walk's
booking lapses while closing after a late handover and 14 minutes of failed writes; (3) a long install drops out after 15
minutes of failed writes; (4) a direct several-file browser run killed in its first minute leaves its build running;
(5) a short job refused after the PC slept keeps its place up to 14 minutes; (6) Windows blocks a walk's last return,
places held up to 15 minutes. D4223's seventh: R6, unusual spellings of another chat's heavy-check number get past the
guard. Judged not faults: R5, R7, R10 (`repro-444-fixread.md`). If piece C was dropped: R9 as the eighth. Where a step
touches one — R1's two heavies use a free lock, never a dead one (#1); K13 presses after the build minute (#4); G1 leaves
out R6's spellings and R7; L1(d) records the forgeable number as seen; F1(f) follows piece C — the observation is
recorded and listed, not raised as a finding.

## The host's answers (chat 460) **[460]**

1. **Re-checked against the built code** — E1 and F1(f) match; B1 rewritten for FB1–FB3 (above). The P0 copies `$A`, `$B`
   are the branch tip `56463bda1f` (or the tip at his yes, if only notes have moved since); `$C` is `main` then.
2. **The press helpers are accepted as SCRIPT.** Every SCRIPT step starts its own classic console with `conhost.exe`
   explicitly, so the helpers work whatever his default terminal is; a Windows Terminal tab close is not needed — its
   close reaches the program the same way a console's X does. If P0's proof fails, or his antivirus objects to the
   helpers, he presses (about 14 presses in K).
3. **R1 and W2 go to the tail** (T0a, T0b, run first if time remains), keeping the core at about 2 h 5 min with B1's two
   added minutes. Both are same-instant races the unit tests hold best.
4. **X2 is skipped.** No suspend tool is on his PC (`pssuspend` absent), and writing one that suspends another program
   is the kind of script his antivirus flags; piece 5 (an overdue booking is not renewed) is held by its unit tests.
   Named on the sheet as not run, with this reason.

## Open questions for the host (chat 454's, answered above)

1. Pieces A–C and D4224's read fix are not yet built at `38066a9558`; every expectation for them is from the planner's
   design. Re-check E1, B1 and F1(f) against the built code before the window.
2. Are the press helpers acceptable as "SCRIPT"? A scripted Ctrl-C reaches every process on that console, as a real press
   does; a scripted window close is a classic console's X, not a Windows Terminal tab. If he uses Windows Terminal, one
   real tab close by his hand (K8) may be worth asking for.
3. The core runs about 10 minutes past two hours. Accept, or move R1 and W2 to the tail before the window?
4. X2 (a 16-minute suspended driver) needs a suspend tool on his PC; skip it if none is installed (optional in F).
