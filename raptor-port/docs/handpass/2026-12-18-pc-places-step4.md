# [PC-PLACES] step 4 — the evidence sheet (chats 460, 464, 467; 17–18 Dec 26)

**The change:** one owner per PC — the checks lock and the places record agree on who holds the PC; a heavy check
waits for walks and light jobs to finish ("drain"); a walk's browsers, builds, unit files and browser tests are booked
and released; ports 4600–4649 given out and kept with their booking; Ctrl-C, a closed window or a killed launcher
frees the PC only once its run has stopped; the older checkout's holds are respected (`gatelock.mjs`,
`pc-places.mjs`, `pc-record.mjs`, `pc-browser.mjs`). Branch `claude/pc-places-book-391`, pull request 978. The plan:
`docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (§E the amendments); the work orders and every read:
`docs/superpowers/briefs/2026-12-15-pc-places-step4/`.

**The tier: NONE for the app, FULL-sized for the tooling.** The eight questions, each NO for the app: no money or OIL,
no published record, no saved app data (the record is the PC's, outside the app), no shared drawer, no new control or
mode, no new screen, no roles, no warning list. What it can break is every chat's build, test run and walk on his PC —
a safety guard, so high risk (D4128): its walk is this PC check, run on his PC with his yes (D4081), beside the gates
and the four-seat fix read round (D4184 (b)).

## The roll-call — every place the change is drawn on

| Place | Has it | Proof (step) |
|---|---|---|
| `gatelock.mjs exec` (a heavy run) | waits for the lock, then drains walks and light jobs before starting; releases on its end | H1, D1, D1b, L2 |
| the full gate set (`gatelock.mjs run`) | the same, per gate | unit tests (`pc-fixes.test.mjs`); H1 runs the full unit suite through `exec` |
| Ctrl-C / Ctrl-Break / window close on a heavy run | frees the PC only once the run has stopped | K5–K10 (stand-ins and the real unit suite) ✓; **K11 — finding 2** |
| a killed launcher | its lock read as gone; next `exec` breaks it | K3, K14, F1(e) ✓; **H2, H4, H6 — the A6 question** |
| a walk (`pc-browser.mjs` preload) | books its places and port, opens, closes, returns them | P1, X1, X3, E1, B1, W1, W3, W4 ✓; **P1 — finding 1** |
| a walk shared by a child process | one booking, the child inside it | W4 (a)–(d) ✓ |
| builds, unit files, installs (light jobs) | counted, up to 4; wait behind a heavy | P1, W1, W3, D1, O1 ✓ |
| browser test runs | up to 8 places | K13 ✓ (never above 8); the caps beside walks left to the tail (T1, tests) |
| ports given out | 4600–4649, kept with their booking, released after | B1, W1 ✓ |
| `status` (plain and `--json`) | held / free / places / light / tests / ports | every step; wording notes below |
| `release`, `beat`, a hand hold | hand holds refused (D4032); the merge lock untouched | L1 ✓ |
| the push guard | refuses a build or unit file while another chat holds the PC | G1, D1 ✓ |
| the older checkout (`main`) | its holds respected; its build counted | O1 ✓ |
| broken records, dead locks | warn and run uncounted, or break a dead lock | F1 (a)–(f) ✓ |
| GitHub's runs (`CI` set) | never register | unit tests; GitHub's run green |

## The five sizing lines

1. **Kind of change:** a shared safety guard on his PC (tooling, no app surface); the walk is a scripted PC check in
   throwaway copies of the project (`D:/raptor-work/460/pc/A`, `B`, `C`), with the real lock and record untouched
   (checked in P1 and Z1).
2. **Size:** 38 steps in the core (`pc-check-combined.md` §Sizing), combined from Astra's 18 and a fresh Fable's 16
   blind scenario lists; **the shorter list** — his choice of 17 Dec 26 (D4228): seven repeats left out (below).
3. **Who ran it:** chat 460 the host, P0–H6 (17 Dec 26, 00:58–02:30 UTC); then, on his "Ok" to Astra reading each
   remaining step script first, a new harness (a fresh Fable's design `fable-464-harness-rethink.md`, Astra's build,
   self-test twice, one read and one fix round): chat 464's Sonnet runner K1–F1 (11:21–12:06 UTC), chat 467 the host
   K14, Z1 and the K11 re-run (18 Dec 26, 02:52–03:04 UTC). The host ran P0–H6, K14, Z1 and the re-run itself: the rule
   says Sonnet walks (D3362) — named to him; K14 is by design the host's own (it stops its own background task).
4. **How judged:** scripts acted and recorded raw, time-stamped evidence and judged nothing; chat 467 judged K1, K11,
   K12, K13, K14, Z1 and three fresh Opus judges (high) the other 34 attempts against the plan
   (`pc-check-467/judge-*.md`); the host checked every deciding line they quoted in the evidence (all present; one
   quoted from the wrong log name, its text in `W4-d-115129/logs/owner.txt`).
5. **Lessons (§7.11):** none applies to a tooling walk with no app surface — each lesson names a screen, a gesture or
   the app's saved data.

## Results

| Step | Result | One line (evidence: `D:/raptor-work/460/pc/run/<attempt>/`) |
|---|---|---|
| P0 | ✓ | press helpers proven (Ctrl-C stops a tree in 0.4 s; window close 0.6 s) |
| P1 | ✓ / **finding 1** | isolation ✓, two builds together ✓, built walk ✓; an unbuilt walk refused "Build first" keeps 1 place and port 4600 for 15 min |
| X1, X3 | ✓ | endings that leave places to expire: held at 14 min, freed at 15; heavy started 0.9 s after the last expiry |
| E1 (+E2) | ✓ | real Chromium and WebKit, every ending (20 rows): places back in 0.1 s, no browser left |
| B1 | ✓ | the reserved port on the booking; refusals; release after the walks |
| G1, S1 | ✓ | the guard free; the sender's cut-off |
| H1, H3, H5 | ✓ | full unit, browser pair, Tracker smoke: waiters start after release, nothing left |
| H2, H4, H6 | **A6 question** | launcher killed by force: the run kept going while the PC counted itself free |
| K1 | ✓ | the walk's window closed: browser closed in 1 s, place and port held, freed later (Z1) |
| K2, K3, K5–K10 | ✓ | `pc-check-467/judge-A-K.md` — every interrupt stopped its run before the lock went (margins 8–202 ms) |
| K7 (second press) | not judgeable | the second press reached the console 10 ms after the run had ended; the double-press guard was not exercised |
| K11 | **finding 2** | first run (17 Dec): runner, a worker and ~20 browsers alive at least 26 s after the lock was freed and a light job started; re-run (18 Dec, `K11-pair-030323`): clean |
| K12 | ✓ (evidence) | twice: the bare full run waited behind the live `exec` and its workers started only after the release; after Ctrl-C (RECORD) the runner and workers stopped within 0.5 s and the lock stayed, its holder gone, for the next `exec` to break; the exit was never seen — Windows' "Terminate batch job (Y/N)?" waited |
| K13 | ✓ (evidence) | twice: never above 8 test places; places back within 2 s of the Ctrl-C; every test process gone in 0.5 s; the exit not seen (the same Windows question) |
| K14 | ✓ | the host stopped its background `exec` by its task id: no tick after, status "gone", the next `exec` broke it with the expected line |
| D1, D1b | ✓ | `judge-B-DWL1.md` — drain, nothing new starts under it, every new job after the release, guard right |
| W1, W3 (a), W4 (a)–(d) | ✓ | two walks at once, a third waits whole; 12 held; a child inside one booking |
| L1, L2 | ✓ | hand hold refused; several checks as one command hold one lock throughout (`judge-C-L2OF.md`) |
| O1 (a)–(d), F1 (a)–(f) | ✓ | the older checkout respected; broken records and dead locks handled |
| Z1 | ✓ | K1's and W4 (c)'s places freed; the real lock and record untouched (no trial marks; sizes unchanged); no walk late over 250 ms |

## The re-walk after the fixes (chat 468) — its five sizing lines

1. **Kind of change:** the same shared safety guard — three small fixes: the end of a heavy run's hold after an
   interrupt (finding 2), a walk whose preview is refused (finding 1), the branch label (the rider).
2. **What only a walk can find:** whether a real Ctrl-C of a real npm → Playwright run on his PC now keeps the lock
   until the runner has stopped (the tests use stand-ins; the real chain and its timing exist only on his PC); whether a
   real unbuilt walk now gives its place and port back at once; that the interrupts of runs with no browser (K5–K10)
   still release as before. The bound (60 s passed, the lock left for the next check) is held by
   `PCC467 F2 … at the bound` alone — a real runner cannot be made to hang past 60 s without a stand-in. The rider is
   held by `PCC467 R` (a label; P1's status rows show it in passing).
3. **What the ledger says:** this job's first PC check (chats 460–467) — 38 core steps over about 2½ hours in three
   sittings; P1 found finding 1, K11 finding 2 (once in two runs).
4. **The walk chosen:** the steps the fixes touch, from the combined list (designed blind by Astra and a fresh Fable):
   P1 once (copies A and B moved to the fix, their builds removed first); K11 three times (finding 2 varies); K5, K6,
   K7, K7b and K8 once each (K5's Git Bash repeat left out, as D4228 left it); K9; K10 — 12 runs, about 35–45 minutes
   of his PC, through the harness, a Sonnet runner (D3362); the host judges each from its timeline. K11's expected
   result is now: the lock held until the runner's port is quiet, the queued light job starting only after.
   §7.11's lessons: none applies (each names a screen, a gesture or the app's saved data).
5. **After the walk:** its row in `docs/walk-ledger.md`, before the closing report.

## Results of the re-walk (chat 471, 18 Dec 26, 06:12–06:20 UTC)

On `c993d0136c` (round 2 with `main` brought in), copies A and B moved to it and their builds removed first; a Sonnet
runner (medium) ran the 12 runs through the harness, none re-run, none INVALID or DIRTY; the host judged each from its
timeline (`D:/raptor-work/460/pc/run/<attempt>/`; the runner's outputs `D:/raptor-work/471/runner/`). Process samples
are about one a second (the harness's honest limit).

| Step | Result | Deciding evidence |
|---|---|---|
| P1 | ✓ **finding 1 fixed** | the unbuilt walk refused "Build first" (06:12:22.977); the next port request got 4600 at once and status read 0 places held (06:12:23.193–.350) — before the fix it kept 1 place and 4600 for 15 min; two builds together, a built walk, places and ports back as before |
| K11 ×3 | ✓ **finding 2 fixed** | each printed "waiting for the browser test run to stop"; run 3 (`K11-pair-061600`): the runner and a worker kept going 30 s after the Ctrl-C (16:29.4 → 16:59.2) and the lock stayed held throughout, released 16:59.169, the runner gone in the next sample (16:59.256); runs 1 and 2 released within 0.2 s, the runner gone by the next sample; the queued light job started after the runner was gone every time (17.556 / 39.726 / 59.437); no survivor at "+10"; exit 130; no heavy history |
| K5, K6, K7, K7b, K8 | ✓ | the last tick of all three stand-in processes before the lock went (margins 161, 18, 181, 150, 178 ms); exit 130 (K8 not observable); the queued light job after; no survivor; no heavy history. K7's second press landed after the run had ended again — not judgeable, as before |
| K9 | ✓ | the tick stopped at the press; the lock went only after the paused registration ended (06:18:40.260); the build waited and started after (06:18:41.186); exit 130 |
| K10 | ✓ | the unit suite stopped: exit 130, lock released 06:20:08.983, queued light job 06:20:09.147, no survivor |
| status after | ✓ | the real lock free, 0 places held, 12 free |

No new fault: per D4184 (c), no further read round.

## Findings and their dispositions

- **Finding 1** (P1) — an unbuilt walk refused "Build first" keeps 1 place and its automatic port for 15 minutes, so a
  heavy check can wait 15 minutes behind a walk that never opened. Failing test kept
  (`pcc460-f1-failing-test.diff`). **Cause** (a fresh Fable, `pc-check-467/fable-cause-467.md`): shutdown treats a
  preview that never started as one whose close it could not confirm (`pc-places.mjs` `servePreview` and `shutdown`).
  **Fix design:** mark the group when the preview's start itself is refused and skip the preview close then; the
  existing test is right, plus two cases. **Fixed** (chat 468, commit `2dea7d6d75`, Astra, high): `servePreview` marks
  the group only when the preview's start is refused; `shutdown` skips the preview close then. Tests `PCC467 F1` (the
  kept test with two more checks; the owner's real refusal; the child route) — each failing on the code before the fix
  outside the sandbox (11, 11 and 10 places free), passing after.
- **Finding 2** (K11) — after an ordinary Ctrl-C of a browser-test run through `exec`, the lock was released while the
  test runner, a worker and about 20 headless browsers kept running at least 26 seconds; a light job started at once.
  Seen once in two runs; the evidence checked first-hand by the host (`K11-pair-112816/TIMELINE.txt`: the runner and a
  worker in the "+10" sample, the light job's start 0.1 s after the release). **Cause** (the same Fable): on Ctrl-C
  npm kills its own inner shell at once, orphaning the test runner, so the launcher's tree stop (`taskkill /T` from
  its shell) cannot reach it; the launcher confirms only its shell; it happens on every such Ctrl-C, only its length
  varies (0.3 s on the re-run, about 30 s on the first — Playwright waiting on a browser). **Fix design:** on an
  interrupt, release only once the run's chosen test ports are quiet (up to 60 s); past that, keep the lock and say so.
  **Fixed** (chat 468, commit `2dea7d6d75`, Astra, high): `exec` and `run` keep the ports they chose; after an
  interrupt both ways out await one shared wait until those ports are quiet (every 250 ms, up to 60 s,
  `GATELOCK_QUIET_MS`); past it the lock is left for the next check to clear, one line saying so, exit 130. Tests
  `PCC467 F2` (a detached runner; the Windows chain with the middle process lost; the bound) — each failing on the code
  before the fix outside the sandbox ("lock free while port 4300 still answers"; no bound line), passing after. The
  Windows case's first stand-in could not show the fault: its leaf was a Node process's direct child, which Node ends
  with its parent on Windows; the host sent it back (`pc-check-468/astra-468-order2.md`).
- **The A6 question** (H2, H4, H6) — the same family with a launcher killed by force; the port wait cannot cover it
  (nobody is left to wait). The Fable recommends accepting it as very rare (the eighth); a full fix would be a
  "sentinel" process of its own, a high-risk job with an unproved Windows assumption. **His answer (18 Dec 26): "A6 A" — accepted as the eighth very rare problem, no fix filed unless he asks (D4234).**
- **Side note** — under load a booking's branch reads "unknown" (`pc-places.mjs`: git given 80 ms), seen in W4 (c)
  and one D1 ticket: never a wrong grant; a label, and rarely a refusal of a session-less caller's own port (never
  for a Claude chat). **Fixed in the same round** (chat 468, `2dea7d6d75`): `createPC` reads the branch from the
  checkout's `.git` first (a worktree's `gitdir:` followed; detached stays "unknown"; `GIT_DIR` set or anything
  unreadable falls back to git). Tests `PCC467 R` (ordinary, worktree — failing before; detached — passing before, as
  it guards unchanged behaviour).
- **Seen in passing (chat 468):** an untouched test, `pc-record.test.ts` "skips busy ports … never gives out the same
  port twice", failed once in three runs right after the full `pc-fixes` run: two `port` requests at the same instant,
  one answered "Could not reserve a port" with every port free; a retry works. Code the fix did not touch
  (`givePort`); the same-instant family D4184 (a) accepts — named to him, nothing filed unless he asks.
- **Wording findings** (behaviour right, message weak) — the judges' reports list them: raw Windows exit numbers in
  "released (the command exited 3221225786)", the same warning printed two to twelve times for one event, a dead hold
  shown like a live one in plain `status`, "(0 min)" read as a hold's age, crash dumps around refusals, no expected
  finish in the wait lines. Filed as one backlog item, `[PC-PLACES-WORDS]`.

## The fix read round (chat 468, his D4128 four seats, D4184 (c) once)

Read blind on exported copies of `2dea7d6d75` (every job block of the handoff, this sheet, the PC check's results and
judges, and every earlier reader's report withheld): two separate Astra sessions (high), a fresh Fable (high), a fresh
Opus covering security (high). Every finding reproduced by the host outside any sandbox, each reader's own test code
run (`D:/raptor-work/468/repro-*.txt`). Reports: `D:/raptor-work/468/fixread-report-*.md`.

| # | Finding | Found by | Disposition |
|---|---|---|---|
| R1 | `run` (the full gate set): the gate's output goes through pipes the orphaned runner inherits, so the interrupt handler never sees the command close, says "did not stop; keeping the lock" after 2 s and exits — the lock reads "gone" while the runner runs (finding 2 still open on this door) | Astra 1, Astra 2, Fable | fixed in round 2 |
| R2 | `npm run e2e:board`, `e2e:quick`, `e2e:leave` are not recognised as browser runs, so no port is watched (finding 2 still open on these) | Opus, Astra 1, Astra 2 | fixed in round 2 |
| R3 | a preview refused while the walk is already ending still keeps its place 15 min | Opus | fixed in round 2 |
| R4 | the branch rider reads a reftable checkout's `ref: refs/heads/.invalid` as the branch | Opus, Astra 2, Fable | the rider removed |
| R5 | the rider's name differs from git's with a tag of the same name, or a bare repository inside a checkout — a session-less caller refused its own port, or (contrived) given another's | Astra 2 | the rider removed |
| R6 | past the 60 s bound the lock that is "left" reads "gone" at once; the message and the test suggested it still protected | Astra 1 (as a design gap), Fable | the words and the test made true; the limit accepted as the ninth very rare problem (his "A9 A", D4236) |
| R7 | a direct command a forced stop cannot end within 2 s, then exits: the lock reads "gone" while the runner runs | Astra 1 | accepted with R6 (D4236) |
| R8 | the wait sits between the shell's death and the release: Windows reuses a finished number within about 15 starts, so the release can refuse and leave a finished hold reading live up to 2 h | Fable (measured; shown by a simulation) | fixed in round 2 |
| — | seen in passing: `pc-record.test.ts`'s same-instant tests fail now and then on both versions (a port request or one of 30 light jobs refused when they arrive together) | host, Astra 2 | filed |

None of the four found an existing test weakened; none found the eight accepted problems made worse; the Fable judged
the port wait the right design for finding 2 (no rethink).

## What was NOT walked and why

- **His choice, 17 Dec 26 (D4228, spent at this check's end):** the shorter list — question 1 put to him: "A. Shorter
  list (recommended) or B. Full list?", told that each left-out step repeats a path another step or a unit test
  already holds; his words "A". Left out: K4 (window close during a drain — K3 and K8 cover the path), K5's Git Bash
  repeat (the only press by his hand), K1's 14-minute reading (X3 saw held at 14, freed at 15), D2 (to the tail —
  unit tests hold it), W3 (b) and (c) and the sn-cover launch (B1 proved that route; unit tests hold the edges), L2's
  thirteen gap builds (one sent; the lock record shows the lock never left), F1 (d)'s forced release after three
  minutes (its unit tests).
- **X2** (a frozen driver resumed) — skipped: no suspend tool on his PC, and writing one is the kind of script his
  antivirus flags; piece 5 is held by its unit tests.
- **The tail (T0a R1, T0b W2, T1–T7)** — not run: same-instant races and caps the unit tests hold best; no time left
  in the window.
- **K12's and K13's exit after the press** — not observable: Windows' "Terminate batch job (Y/N)?" waited for an answer
  the script did not give; everything the steps were there to show is in their evidence.
- **D1's drain behind a running build** — not exercised: the old build had finished before the heavy asked.
- **Terminal screenshots** — replaced by full transcripts with arrival times (the harness's design).
- **The five old previews** (ports 4370, 4395–4397, 4461, from earlier sessions) — their listeners were left out of
  the final readings (`run/PORTS-BASELINE`); their owners were checked by the host as not this check's (finding 5 of
  chat 464's read, accepted under its stop rule).

## The very-rare list (accepted, not tested as faults — D4187, D4223, D4234, D4236)

(1) two chats clear the same dead check at the same instant; (2) a walk's booking lapses while closing after a late
handover and 14 minutes of failed writes; (3) a long install drops out after 15 minutes of failed writes; (4) a direct
several-file browser run killed in its first minute leaves its build running; (5) a short job refused after the PC
slept keeps its place up to 14 minutes; (6) Windows blocks a walk's last return, places held up to 15 minutes; (7)
unusual spellings of another chat's heavy-check number get past the guard; (8) a heavy check's launcher stopped by force leaves its tests and browsers running up to about a minute while the PC counts itself free (his "A6 A", 18 Dec 26, D4234 — no fix filed unless he asks); (9) after Ctrl-C, a browser check still running when the 60-second wait ends, or a command Windows will not stop within 2 seconds, leaves the PC counting itself free while it finishes (his "A9 A", 18 Dec 26, D4236 — no fix filed unless he asks). Seen in passing, as accepted: F1 (f) — a
10-second sharing lock on the owner file fails walks and unit files in about 3 seconds while a heavy runs.
**D4188's note:** a walk running uncounted (the record busy past a minute, his "1B") or inside a heavy check makes no
booking, so neither the port protection nor the refusal applies to it.

## The go-live check (`D:/raptor-work/394/p4-spec.md`)

18 Dec 26, 03:15 UTC, read only, the PC free: no `bookings.json` in the real record (a retired one only); no checks lock
at all; no port file carrying an id without "automatic". Passes — to be repeated just before the merge. **Again 18 Dec
26, 06:27 UTC (chat 471), after the re-walk:** status free, 0 places held; the record holds only
`bookings.json.retired-38cf9805…`; no checks lock; no port file with an id lacking "automatic". Passes — repeat once
more at the merge.

## The gates

GitHub's full run on `aeacc2d4a` green (chat 464); later commits notes and the docs check's limit. After the fixes:
the touched suites on his PC and GitHub's run on the last pushed commit.
**Chat 468, outside any sandbox:** baseline on `97cdc757a8` all green (`pc-fixes` 317/317, the guard 78/78,
`pc-places` 7, `pc-record` 29, `gatelock-beat` 9, `gatelock-expect` 41, `gatelock-port` 5); on the fix `2dea7d6d75`:
`pc-fixes` 326/326, the guard 78/78, `pc-places` 7, `gatelock-beat` 9, `gatelock-expect` 41, `gatelock-port` 5,
`pc-record` 28/29 once (the race above), 29/29 twice (`D:/raptor-work/468/baseline/`, `after/`). GitHub's full run on
`2dea7d6d75` green (26 checks, 4 skipped as expected). Round 2 (`98f520c052`), outside any sandbox: its six new fault
tests failing on round 1's code for their reasons, the control passing; then `pc-fixes` 329/329, the guard 78/78,
`pc-places` 7, `pc-record` 29, `gatelock-beat` 9, `gatelock-expect` 41, `gatelock-port` 5 (`after2/`). No read round
after round 2 (D4184 (c)) unless the re-check finds a real fault. **Chat 471:** `main` brought in (`c993d0136c`);
GitHub's full run on it green (26 checks, 4 skipped as expected); the re-walk above found no fault.

## The tally (D4122, D4123)

Each find reproduced by the host (chat 468's fix read, the table above; the PC check, chats 460–467 and 471):

| Seat | Finds reproduced | Alone | Tokens (output where known) |
|---|---|---|---|
| the PC check (walk, chats 460–467) | findings 1, 2 | both | runners and judges: not totalled |
| Astra 1 (fix read) | R1, R2, R6, R7 | R7 | 17.4k |
| Astra 2 (fix read) | R1, R2, R4, R5 | R5 | 21.9k |
| fresh Fable (fix read) | R1, R4, R6, R8 | R8 | 369k |
| fresh Opus, security (fix read) | R2, R3, R4 | R3 | 286k |
| the re-walk (chat 471, Sonnet runner) | none — both findings shown fixed | — | 134k |

Builders: Astra (high) for both fix rounds (output 8.6k, 15.1k, 23.3k); the causes and fix designs by a fresh Fable
(`pc-check-467/fable-cause-467.md`); the host Opus. D4123, the host's reading: finding 1 traces to the build
(`shutdown` treating a preview that never started as one it could not close); finding 2 to a gap in the plan's
interrupt design (npm's Ctrl-C orphans the runner beyond the launcher's tree stop), which the round-1 build carried.

Walk: 12 runs on his PC (P1, K11 ×3, K5, K6, K7, K7b, K8, K9, K10, status), 8 min, Sonnet runner, host-judged — both
findings fixed, no new fault; the first check's 38 steps in `## Results`.
