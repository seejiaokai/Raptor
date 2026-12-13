# [PC-PLACES] step 3 — the measurements M1–M5 on his PC (chat 390, 13 Dec 26)

His D3994 (the figures the agents' call, reported to him); the plan `raptor-port/docs/superpowers/plans/2026-12-13-pc-places-plan.md`
§Build order 3, the fresh Fable's §4 and its addendum. Two sittings with his PC otherwise empty, the checks lock held:
08:53–09:13 UTC (a Sonnet helper, his "go sonnet") and 09:26–09:42 UTC (the host). Raw files (not in the project, D3391):
`D:/raptor-work/390/` — `runs/<name>.json` (every figure), `runs/<name>-cmp.json`, `load/<name>-cpu.csv`, `walks/<name>/`,
the two scripts `m-run.mjs` (one measurement: ports from `gatelock.mjs port`, the build served, the load, the six groups,
the processor once a second, the lateness files read) and `cmp.py` (logs and pictures against the baselines), the brief
`brief-sonnet.md`, `m4-send.txt`.

**The walk:** walker C's six groups of the traffic walk (`scripts/handpass/tf-walk-c-g1.mjs` … `g6`), desktop size, all
six at once, each on its own given port with `HP_SHOTS` on D — 167 pictures a set. **Pass:** every log, its first line and
times of day aside, word for word walk trial 2's (`raptor-port/docs/handpass/2026-12-13-walk-trial-2.md`); every picture
the same as today's unloaded run M0 to the pixel, but for those that change on their own (below).

## The figures

| Run | Beside the six groups | Walks | Processor mean / 90% / peak | Free memory, lowest | Lateness, driver: median / 95% / worst (over 100 ms) | Logs | Pictures differing |
|---|---|---|---|---|---|---|---|
| M0 | nothing | 163 s | 12 / 18 / 63% | 17.2 GB | 12 / 26 / 101 ms (1) | same | — (the baseline) |
| M1 | a second six on a second port — 12 browsers | 177 s | 19 / 34 / 100% | 14.2 GB | 13 / 30 / 201 ms (9 of 334) | same | 0 of 334 |
| M2 | one build looping (2.0 s a build, 87 builds) | 168 s | 31 / 45 / 87% | 16.7 GB | 14 / 31 / 52 ms | same | 0 |
| M3 | most Leave War desktop tests, 2 at a time (by mistake, below) | 165 s | 29 / 36 / 81% | 15.7 GB | 12 / 20 / 33 ms | same | 0 |
| M3b | the Leave War grid test, 2 at a time: 14 rounds of 4, all 56 passed | 167 s | 28 / 39 / 75% | 16.4 GB | 13 / 29 / 120 ms (2) | same | 0 |
| M5-b2 | two builds looping (1.8 s) | 166 s | 39 / 52 / 90% | 16.7 GB | 15 / 56 / 140 ms (1) | same | 0 |
| M5 repeat | one build looping | 165 s | 25 / 34 / 79% | 16.7 GB | 14 / 24 / 92 ms | same | 0 |
| M5-b3 | three builds (2.2 s each) | 186 s | 49 / 63 / 89% | 15.9 GB | 26 / 96 / 178 ms (8) | same | 0 |
| M5-b3u2 | three builds + two unit files looping (10 s a file) | 187 s | 65 / 79 / 99% | 15.1 GB | 18 / 72 / 97 ms | same | 0 |
| M5-b4u4 | four builds (2.9 s) + four unit files (12 s) | 199 s | 87 / 97 / 100% | 13.4 GB | 31 / 100 / 152 ms (8) | same | 0 |
| M5-s2b3u2 | 12 browsers + three builds + two unit files | 193 s | 73 / 90 / 100% | 11.5 GB | 28 / 116 / 167 ms (18 of 334) | same | 0 of 334 |

Every group of every run ended 0; every build and unit round passed. Lateness is the driver's own clock
(`walk-lateness.jsonl`, `nodeMs`); no picture of any run reached the 250 ms placeholder.

**M4 — a GitHub send while a full check runs:** the full pull-request set started on this branch by hand (20 jobs running),
then `walk-send.mjs --anyway` with group 4: a walk machine started after 69 s (the plan job waited 41 s, the walk 2 s),
the walk ran 117 s, the run took 169 s, the command 3 min 6 s from its push to the pictures in hand. The full check was then
cancelled.

## What changes on its own — not load

- **The clock pictures** (trial 2's six: the day details, the plans menu, the bell, the history, the changes list, the
  print's "Generated") differ whenever the minute does.
- **A fading message and an arrow mid-change** — the history's "Redid: a change to the schedule" (g2 30) caught at a
  different moment of its fade on every run, M0's and the trial run's included; the arrow beside TYPE (g1 55, g5 12)
  once on M0 alone, the unloaded run.
- **Six warning-line pictures** (g1 09, 18, 32, 42, 68; g5 20) changed between M3 (09:03 UTC) and M5-b2 (09:06): the
  page and its panels at a different scroll, by tens of pixels, every log word for word the same. A group 1 run alone at
  09:20, nothing beside it, differed the same way, and every run since differs from the one before — the time of day,
  not load. The helper stopped M5 at its second step on them; the host's check found the cause and the second sitting
  ran the rest. Filed in `[PC-PLACES]` ("Filed from step 3").
- **The page's own clock** (`pageMs`) reads 200–300 ms at its 95% with nothing beside the walk (M0: 226; worst 298) and
  rises only a little under full load (319; worst 562) — too jumpy to judge by.

**M3's mistake:** the script passed the grid test's name, which has spaces, through Windows' command shell, which split it;
the runner took "the" as the name and the rest as file filters and ran most of the Leave War desktop tests, which never
finished inside the walks' three minutes — so the walks were measured beside a heavier browser-test load, but no test
result came back. Fixed (the test named by its line) and run again as M3b.

## What it decides — the agents' call (D3994), for step 4

- **Walk places: 12.** M1 passes (12 browsers, every log and picture the baseline's), and again with three builds and
  two unit files beside them. The old 8 came from a browser *test* failing at 10–12 workers ([LW-GRID-WINDOW-UNSTEADY]),
  not from walks.
- **A one-file browser test: at most 8 workers**, booked as places — the grid test's own figure stands until it is
  steadied; it passed 56 of 56 beside a walk at 2.
- **The light lane: 4,** and it does **not** narrow while a scripted walk takes pictures: four builds and four unit
  files looping beside the six groups changed nothing (M2's question answered — a build may run beside a scripted walk).
- **The reserve:** none needed for correctness at these loads; keep the plan's 2 places held back of 14 (12 + 2) for what
  nobody counts — his own use of the PC — until the working-day run below.
- **The processor ceiling: 90%** over the 3-second read (the placeholder 75% would have stopped runs that passed: M5-b3u2
  ran clean at 65% mean, 99% peak; M5-b4u4 at 87% mean). Never reached a failing step: the PC did not break at full load,
  so the ceiling guards slowness (walks 22% slower at 87%), not wrong pictures.
- **The lateness limit: 250 ms stays,** on the driver's clock alone; the page's clock never judges. The worst clean
  picture of all eleven runs was 201 ms.
- **The GitHub cut-off: 2½ minutes stays;** a busy GitHub still gave a machine in 69 s, inside the 2 minutes the send
  waits before handing the walk back to the PC.

**His usual programs were open in both sittings** (his word, D4014): the figures already carry his everyday load, so the
plan's separate working-day run is dropped. **Not measured:** a live walk; a phone walk; the full unit suite or a multi-file browser run beside a walk (exclusive by the plan,
unchanged); memory never fell below 11 GB.

Tier: LOOK — no app file changed; the runs above are the check. Walk: the measurements themselves — 11 runs, 2,171 pictures,
one group alone as the time-of-day check; 0 logs or pictures changed by load.

## Step 4's measurement — his D4018 (chat 392, 13 Dec 26, 14:34–15:17 UTC)

The three points the red team split on, by a Sonnet helper, the host checking. The traffic walk's six groups ran from a
copy of `main` (no booking), so each load ran exactly as it would beside a walk under SIMPLE. Script, results, logs:
`D:/raptor-work/392/` (`m392.mjs`, `runs/`, `brief-sonnet.md`; the rule for choosing, written before the figures:
`decide.md`). The checks lock was held for parts 1 and 3; part 2 ran without it, as the branch's build waits behind it.
His PC runs Bitdefender; Windows Defender is off.

| Run | Load | Walks | The load |
|---|---|---|---|
| m0 | none — the baseline | 163 s, 6 of 6 clean | — |
| p1-alone | full unit suite, alone | — | 699 s, 17,769 passed, 0 failed; processor 89% mean |
| p1 | full unit suite beside the walks | 200 s (22% slower), 6 of 6 clean, logs as m0; 2 of 167 pictures differ | 725 s, 0 failed; processor 95% mean |
| p3-alone | grid test, 8 workers × 8, alone | — | 1 round, 8 of 8 passed |
| p3-8 | grid test at 8 beside the walks | 6 of 6 clean, 0 pictures differ | 2 of 20 rounds failed (1 test each, 2 of 160) |
| p3-8and4 | grid tests at 8 and at 4 (two chats) beside the walks | 6 of 6 clean, 0 pictures differ | 4 of 16 and 5 of 18 rounds failed |
| p2-main-alone / p2-branch-alone | 11 builds each, alone | — | `main` 5.2 s, branch 7.9 s; 0 failed |
| p2-main-walks / p2-branch-walks | builds looping beside the walks | 6 of 6 clean, 0 pictures differ | `main` 5.3 s (33 builds), branch 7.9 s (22); 0 failed |

- **Part 1 — a heavy run beside a walk:** no false failure in the suite (its 17,769 tests passed beside the walks as
  alone) or in the walks. Of the two pictures that differ, one is a single faint line of pixels; the other
  (`g3/13-after-badge`) is the same screen, same place, 7% dimmer — the closing window's fade caught a moment early under
  95% load (`kept/2026-12-13-pc-places-step4/`). Same content, a timing catch, not a wrong screen — the host's judgement.
- **Part 2 — what FULL adds to a build:** 2.7 s on every build (5.2 → 7.9 s, about half again), alone and beside walks
  alike; 34 FULL builds, none failed — its compiled supervisor started every time under Bitdefender.
- **Part 3 — browser tests beside walks:** the grid test at 8 workers fails falsely beside six walk browsers (about 1
  test in 80); at 8 + 4 more often. Walks were never hurt. Step 3's "8 at most, booked as places" stands only if the
  test's workers and the walk browsers share the 12 places — both versions' safeguards do; the grid test's own
  unsteadiness stays [LW-GRID-WINDOW-UNSTEADY]'s. Its alone baseline is one round only.

**The 12 check (his ask, after a fresh Astra's view; 17:50–17:57 UTC, the lock held, run by the host):** the limit as
it would be built — 8 test browsers beside 4 walk browsers. The grid test at 8 alone, 10 rounds: 80 of 80 passed. Beside
walk groups 1–4: 1 of 23 rounds failed (1 test in 184); walks 4 of 4 clean, logs as m0; one picture differs — the
Inputs calendar's today ring on the 14th, the date having turned at his midnight, not load; one picture 269 ms late
(over the 250 ms limit, so the walk's timer would flag it). So 12 behaves like 14: the grid test's rare false failure
comes with any walk beside it, not with the count — [LW-GRID-WINDOW-UNSTEADY]'s to steady; 8 stands as the cap.

**Not measured:** whether FULL's shared record ever stalls every chat (it cannot show in 40 minutes); a live walk; a
phone walk.
