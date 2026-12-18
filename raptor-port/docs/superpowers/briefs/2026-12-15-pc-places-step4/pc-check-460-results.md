# Chat 460 — the [PC-PLACES] step 4 PC check, running record (17 Dec 26)

Plan: `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-combined.md` (chat 460's checked copy).
Copies: `D:/raptor-work/460/pc/{A,B}` = branch tip 3280eb91ab (branches pcc460-A/B), `C` = main f0880c31c8 (pcc460-C).
Run root `D:/raptor-work/460/pc/run` — each case its own folder, `logs/_steps.txt` the step record, stand-ins and step
scripts in `run/s/`. Started 00:58 UTC (P0). Other chats told to keep the PC free (459, 458, 456 agreed in writing).

## Done
- **P0** — installs (A, B through `npm run pc -- ci`, counted; C plain). Press helpers proven: a scripted Ctrl-C stops a
  tick tree within 0.4 s (exit 0xC000013A, as a real press); a scripted window close within 0.6 s. Needed: consoles
  opened through PowerShell Start-Process, and a runner that clears the inherited "ignore Ctrl-C" flag (his own
  windows have it clear). His hands: nil.
- **P1** — isolation ✓ (real paths free; disposable marker visible in A, B, C, not without exports); two builds
  together ✓ (light 2/4, counted once each, same hash); built walk ✓ (picture, places back). **FINDING 1:** the
  unbuilt walk was refused "Build first" but left 1 place + automatic port 4600 booked ("Cannot confirm shutdown.
  Leaving the booking to expire.") — freed only at 15 min (checked). A heavy check could wait 15 min behind a walk that
  never opened. Failing test written: `PCC460 F1` in `scripts/pc-fixes.test.mjs` (not yet run).
- **X1/X3** — abrupt exit warning exact ✓; no-preload throw holds its places (no warning printed — RECORD); 70 s refresh
  ✓ same booking; hard kill printed nothing, no browser survived ✓; queued heavy "Waiting for browsers and light jobs to
  finish." ✓; all held at 14 min ✓; freed at 15 min ✓; heavy started 0.9 s after the last expiry — delay, no overlap ✓;
  reuse granted ✓.
- **E1** (+E2 re-run of e16–e18 after my count=2 setup error) — all 20 rows as expected: clean endings 0/+1, pending /
  closethrow / closereject / throws / rejects 1/0, places back in 0.1 s, no browser left, heavy after each group at once.
- **B1** — mid-walk release refused on both routes ✓; B's starter and B's direct launch on A's reservation refused ✓;
  mismatch message ✓; unreserved 4648 refused ✓; 5173 books without port check ✓; release after the walks ✓; sn-cover
  counted once each, async parent too, served bundle = A's ✓; FB2: killed walk's port release refused plain and forced
  at once ✓ (Z1: plain release after 15 min, killed 01:34:25). **Wording note:** on the adoption route (1b) `status`
  names the automatic port (4601), not the preview port in use (4600).
- **G1** — all as expected; `npx playwright test … --unusual-option value` refused as a full run (safer than the expected
  note) — RECORD. **S1** — cutoff 150000 local / 150001 GitHub ✓; free PC exit 5 ✓.
- **H1** — waiters print `WAIT — <kind> waiting for trial-A — full unit (live heavy process, last beat N min ago)` and
  start after release ✓; nothing left ✓. One unit test failed under load (`quals.test.tsx` flash timing) — passes alone
  83/83; not this branch's code: slow-PC timing, not a finding.
- **H2** — launcher killed at 60 s: **A6 QUESTION** — the registered command (cmd → npm) ended, but vitest and ten
  workers kept running; the record then admitted a light job at once (checked by hand at 02:02, command already gone,
  workers alive). Lock stayed; recovery heavy broke it with the expected line; killed run not counted ✓.
- **H3** — browser pair 230 passed, ports 4300/4350 free ✓.
- **H4 first try** — killed in the build's first second (my census filter): the accepted-rare #4 case; command ran to the
  end, nothing left. Not the intended test → re-run.
- **H5 first try** — interrupted by me (stopped the batch too early) → re-run.
- Old WebKitNetworkProcess.exe ×3 on his PC since 6, 11 and 15 Dec (earlier chats' walks) — not this check's.

- **H5 again** — Tracker smoke 472 passed, 0 failed, nothing left ✓.
- **H4 and H6 again** (launcher detached, killed once browsers were up): **A6 QUESTION, confirmed** — the registered
  command (the shell) ended at the kill (0 s); 21–22 processes of the run (test runner, workers, ~16 browser shells)
  kept running; the PC counted itself free: a light job started at once (no wait line) and the next heavy check broke
  the lock ("broke a lock whose run ended without releasing it") and started beside the still-running browsers. The
  killed runs were never counted as passes ✓. Orphans stopped by the host at 02:26. (H6 also started while H4's
  orphans still ran — the host's ordering, recorded.)
- **B1 (7), FB2** — 15 min after the killed walk, a plain `port --release` succeeds ✓.
- **Finding 1's test** — `pcc460-f1-failing-test.diff` (briefs folder): fails today as found (11 of 12 free, "Cannot
  confirm shutdown. Leaving the booking to expire."); kept out of the pushed test file until its fix.

## Stopped here (02:30 UTC, his "Ok" to the host's recommendation)
His words: "u are making so much mistakes, would u like astra assistance", then "Ok" to: Astra reads each remaining
step script blind before it runs; a fresh chat runs the rest; Sonnet walks, Opus does not walk unless he says so.
Not yet run: K1–K14 (`step-k.mjs`), D1, D1b, D2, W1, W3, W4 (`step-dw.mjs`), L1, L2, O1, F1 (`step-lof.mjs`), Z1 (K1 and
W4c expiries; real paths after, compared with `P1/real-before.txt`), the tail. None of those scripts has been run or
read by anyone but their writer.
