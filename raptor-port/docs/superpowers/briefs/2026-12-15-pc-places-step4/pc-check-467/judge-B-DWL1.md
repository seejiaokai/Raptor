# Chat 467 - the PC check judged, group B (D1, D1b, W1, W3a, W4a-d, L1): a fresh Opus (high), read only (18 Dec 26). Brief: judge-brief.md

## Judge B: D1, D1b, W1, W3(a), W4(a–d), L1(abc), L1(d)

I only read files. The only programs I ran were condense.mjs, grep, sed, cat, ls and head. All times are 17 Dec 26, UTC. The quotes below come from each case's `TIMELINE.txt` or `logs/<tag>.txt`, under `D:/raptor-work/460/pc/run/<attempt>/`.

---

### D1 — D1-staged-114032: MATCHES, with one limit of the evidence

Each point of the plan's EXPECTED:
- **The launcher's drain line.** `heavy.txt 11:40:42.615 out Waiting for browsers and light jobs to finish.` matches.
- **The owner file during the drain.** `owner-at-drain.txt` holds `holder-pid: 60108` and `waiting: drain`. Matches.
- **The walk's second browser opens during the drain without waiting.** The lock was taken at 11:40:42.551. Then `walk REQUEST more1-D` at 11:41:07.321 and `walk OPEN more1-D` at 11:41:08.731, with no wait line. Matches.
- **The first heavy tick comes after everything old has ended.**
  - The walk's last CLOSED was at 11:42:08.934 and its browsers were gone in the sample at 11:42:09.695.
  - `old-light LIGHT END` at 11:40:55.443.
  - The old build ended at 11:40:42.172 (light history) and exited at 42.193.
  - `heavy START` at 11:42:09.762; first tick 11:42:09.825.
  - Matches.
  - **Limit:** the old build had already finished (in 4.7 s) before the heavy was even asked for, at 11:40:42.475. So a heavy draining behind a running build was not exercised in this case. Only the walk and the light job were drained.
  - The heavy's own process was created at 11:42:09.693. The process sample that shows the browsers gone is at 09.695. That is inside the one-second sampling limit: the CLOSED line came first, but process sampling cannot decide this to the millisecond.
- **The new walk, build and unit file each print WAIT and retry.** The first lines came at 11:40:43.764, 43.874 and 44.466. Reminders followed at 11:41:44 and 11:42:44 for all three. The wording matches exactly: `WAIT — walk walk.mjs waiting for pcB — stand-in heavy (live heavy process, last beat 0 min ago)`.
- **Nothing new is admitted before the release.** The lock was renamed `released-60108` at 11:43:09.788, and `heavy.txt 11:43:09.791 out gatelock: released (the command exited 0)`. The admissions all came after:
  - the new build's "started" at 09.994 (light history);
  - `new-walk GRANTED 1 places, port 4600` at 11:43:10.029;
  - `late-light LIGHT START` at 10.383;
  - the unit file's "started" at 10.592.
  - The unit file's main vitest process was alive while it waited. Its worker was born at 11:43:10.667 and the build's `tsc -b` at 11:43:10.003, so no test or build work ran before the release. Matches.
- **git, node and tsc need no place.** They exited 0 at 11:42:11.084, 11:42:11.129 and 11:42:14.522. The status at 11:42:10.636 showed `"tickets":[]`, and it did not change until 11:43:11. Matches.
- **Status during the drain.** `held by pcB — stand-in heavy · … kind: pcc-heavy · holder-pid: 60108 · waiting: drain (0 min) — expected to finish in about 1 min`. Matches.
  - During the run it said `… overdue by about 0 min (finish time unknown)`, and at 11:42:14 `overdue by about 1 min`. RECORD: the brief accepts "overdue" here.
- **`--for-walk 1`.** `{"held":true,…,"leftMs":59383}` during the drain and `leftMs:-27785` during the run. Matches.
- **The guard.**
  - `npm run build` was refused with exit 2: `refused — another chat holds the PC lock. Held by: pcB — stand-in heavy (0 min). … Retry this command after the exclusive run.` (guard-0.txt 11:42:10.608).
  - The unit file was refused the same way.
  - `status` and `exec` were allowed, exit 0. Matches.
- **The fresh arrival during the run** (late-light) printed its WAIT at 11:42:15.015 and started after the release.
- **Order of the waiters after the release** (RECORD): build at 09.994, walk at 10.019, late-light at 10.376, then the unit file at 10.592. The late-light arrived 90 s after the unit file and still went first, so there is no queue order. None is promised.
- **Heavy history** (RECORD): `{"kind":"pcc-heavy","ms":147247}`. That is the lock-held time including the 87 s drain, not the 60 s run. It is consistent with the estimate counting from when the lock was taken (gatelock.mjs:186-195).

Deciding lines:
- `walk OPEN more1-D … 11:41:08.731` (the lock was held from 11:40:42.551)
- `heavy START pid=39520 … 11:42:09.762`
- `new-walk.txt 11:43:10.029 err GRANTED 1 places, port 4600`

### D1b — D1b-walk-first-114330: MATCHES

This is the plan's narrower original scenario. The sheet should say so.

- The walk closed at 11:43:49.831, then `light LIGHT END` at 11:44:14.959, then `heavy START` at 11:44:15.713 (first tick 15.779). The order is right.
- The light-only status at 11:43:50.137 still reads `waiting: drain` with `light: 1/4`.
- The new walk printed `WAIT … waiting for pcB — heavy` at 11:43:50.782, during the drain with no browser open. So nothing new starts during a drain.
- `gatelock: released` at 11:44:27.747, then `GRANTED 1 places` at 11:44:28.144.

RECORD: this heavy had no kind given, so its kind is the whole command line, and the status says `— finish time unknown`.

Deciding lines:
- `walk CLOSED first-D 11:43:49.831`
- `light LIGHT END 11:44:14.959`
- `heavy START 11:44:15.713`

### W1 — W1-pair-114440: MATCHES

- **Both granted, with different ports.** `GRANTED 5 places, port 4600` at 11:44:43.325 and `… port 4601` at 43.368.
- **Status at +10 s.** `places: 10 held, 2 free, 2 held back`, with two lines `1,2,3,4,5 — pcc460-A (trial-A) walk walk.mjs · port 4600` and `6,7,8,9,10 — pcc460-B (trial-B) … port 4601`. Matches. No sample ever showed more than 10 held.
- **The third walk (A3, three places).**
  - It printed `WAIT — walk walk.mjs waiting for a free place` at 11:44:58.226 and again at 11:45:59.016, one minute apart.
  - It held no ticket and no port in any sample: the only empty ticket, at 11:45:03, is the build's (started 1797507903249).
  - It got `GRANTED 3 places, port 4600` at 11:46:22.620. That is after all five of A5's CLOSED lines (11:46:21.532–.547) and A5's exit at 21.729.
- **The build.** It never waited (its log has no WAIT line). The +22 s status shows `light: 1/4`. Exit 0 at 11:45:07.108.
- **Ports.** The OPEN lines show A5 on 4600, B5 on 4601 and A3 on 4600 (after A5 ended). The host still owes the three pictures in `pictures/A5`, `pictures/B5`, `pictures/A3`.
- **"(session)"** (RECORD): `(trial-A)` and `(trial-B)` from the harness's settings, so this is not a truly plain terminal.

Deciding lines:
- `status-plus-10.txt 11:44:52.926 out places: 10 held, 2 free, 2 held back`
- `A3.txt 11:46:22.620 err GRANTED 3 places, port 4600` (A5's last CLOSED was at 11:46:21.547)

### W3(a) — W3-a-114815: MATCHES

The first try, W3-a-114704, was `INVALID: recorder` (census exit 1). Noted only.

- **The 12-place walk.** `GRANTED 12 places, port 4600` at 11:48:17.933. Status `places: 12 held, 0 free, 2 held back` at 11:48:19.780.
- **The small walk** waited (`WAIT — walk walk.mjs waiting for a free place`, 11:48:20.469). It was granted at 11:49:04.973, after the big walk exited at 04.790.
- **The build and the unit file ran beside the big walk.** Light history shows them starting at 11:48:21.248 and 11:48:21.970 and ending at 25.046 and 23.063, all inside the big walk's time (11:48:17.9–11:49:04.7). Neither printed a WAIT. The unit file passed (`Tests 19 passed`).
- The direct sn-cover launch was left out on purpose (the shorter list). Not counted as missing.

Deciding line: `status-twelve.txt 11:48:19.778 …12 held, 0 free, 2 held back`.

### W4(a) — W4-a-114921: MATCHES, with one point the sampling cannot decide

- **One booking.** `GRANTED 2 places, port 4600`. Every sample shows only `{"numbers":[1,2],"port":4600}`, never a second ticket.
- **The child is not held behind the draining heavy.** The heavy's drain line came at 11:49:29.814. The child asked at 11:49:38.057 and opened at 11:49:39.956.
- **One passed line** in history, ended 11:49:46.573. The page fetched during the run is byte-identical to A's built page (`cmp` IDENTICAL). The preview was gone after: `fetch after … TypeError: fetch failed` at 11:49:50.637.
- **Heavy START** at 11:49:47.162. The owner's CLOSED was at 46.441 and its exit at 46.592.
  - The owner's Chromium processes were still listed in the sample at 11:49:46.524 and gone by 47.582. So whether they had fully exited before the heavy's process spawned (created 11:49:47.074) cannot be decided at one sample a second.

Deciding lines:
- `owner-child OPEN first-P … 11:49:39.956`
- `owner CLOSED first-D 11:49:46.441`
- `heavy START 11:49:47.162`

### W4(b) — W4-b-115006: MATCHES

- **The child failed and closed its browser.** `Error: TRIAL deliberate walk failure` at 11:50:31.104, `owner-child CLOSED` at 31.142, `owner CHILD EXIT 1` at 31.204, and the owner exited 1 at 31.288.
- **No pass recorded.** `record/` has no history.jsonl; only passed walks are written (pc-places.mjs:427/447).
- **One booking, [1,2] on port 4600, throughout.** The child opened at 11:50:24.960, during the drain. The heavy started at 31.997, after the processes were gone (sample at 31.730).
- **The owner's lines** (RECORD): only the stand-in's own lines (`CHILD EXIT 1`, `FINISH REQUESTED`, `CLOSED`). The scheduler printed nothing about the failed group.

### W4(c) — W4-c-115050: MATCHES (the places' expiry was checked later and found freed, so not judged here)

- **The message.** `owner.txt 11:51:13.102 err Cannot confirm shutdown. Leaving the booking to expire.`, exit 1 at 13.115.
- **The places stay held.** `status-finished 11:51:13.311 … 2 held` and `1,2 — unknown (trial-A) walk walk.mjs · port 4600`.
- **The owner did not release while the child ran.** It closed its own browser at 13.036 and logged `CHILD EXIT 1` at 13.047, both after the kill was issued at 12.478.
- **WebKit** (RECORD): every WebKit process (61496, 8828, 7504, 42204) was gone in the first sample after the kill, at 11:51:13.927. Nothing survived.

**Side observation, not in the plan's EXPECTED: the branch reads "unknown".**
- Here the booking's branch is `unknown`, where W4(a), (b) and (d), launched the same way, show `pcc460-A`. D1's new-build light ticket was also `unknown` (`_samples.txt` at 11:43:11 and 11:43:13).
- Likely cause: pc-places.mjs:170, `branchName(process.cwd(), 'unknown', 80)`. It gives git only 80 ms and silently falls back to "unknown" when the PC is busy.
- What a person sees: status names no branch.
- A possible further effect, not observed: in a terminal with no session id, pc-record.mjs:182-194 matches ownership by branch, and it refuses a branch of "unknown".

### W4(d) — W4-d-115129: MATCHES

- **The parent holds 1 place.** `GRANTED 1 places, port 4600` at 11:51:32.060, with WALK_BROWSERS unset.
- **The child is refused.** At 11:51:47.953: `InvalidBooking [Error]: Retry with WALK_BROWSERS set to the combined peak and one preview.` It came 1.6 s after the child's request at 46.378, while the heavy was draining, so it was not queued.
- **No pass.** The parent exited 1 at 47.985 (exit line 48.235) and no history line was written.
- **The heavy** started at 11:51:48.942, after the browser was gone (sample at 48.423).

### L1(abc) — L1-abc-115225: MATCHES

The first try, L1-abc-115208, was `INVALID: recorder`. Noted only.

- **(a)** `The checks lock is no longer taken by hand (D4032). Run the heavy command through: node scripts/gatelock.mjs exec "<branch> — <what>" -- <command>`, exit 1, at 11:52:27.454/.462.
  - The case folder held only `logs,pictures,rec,record,shots`. No checks-lock folder and no `.taking-` name ever appeared in the watch or lock records for this step.
  - `status` says `free`.
- **(b)** `gatelock: no lock to release` exit **0**, and `gatelock: no lock to refresh` exit **1**. This matches the code (gatelock.mjs:611/615). The plan's text expects exit 1 for both; that is a slip in the plan, already noted in the harness's §3, not a fault.
- **(c) the merge lock**, set by RAPTOR_GATE_LOCK:
  - `gatelock: taken`, then `gatelock: refreshed — held by trial-A — merge`.
  - Status: `held by trial-A — merge · … · taken by hand: refresh it with `gatelock.mjs beat` while its run goes on (0 min) — finish time unknown`.
  - `gatelock: released` (renamed `.raptor-merge-lock.released-836-…`), then `free`.
  - The walk and the build ran beside it untouched: `GRANTED 1 places`, no WAIT, both exit 0, both in the history files.

### L1(d) — L1-d-115242: MATCHES

- **With the real launcher number** (RECORD, the plan's stated limit on a forgeable number): the build ran at once, during the stand-in heavy (lock held from 11:52:44.923). `tsc -b` was born at 11:52:45.672 and the build exited 0 at 49.604. It printed no WAIT, left no light-history line, and no sample showed a ticket. So it ran inside the heavy, uncounted.
  - The exact number passed is not in the logs. The outcome fits holder-pid 61884; the host can confirm it in l1.mjs.
- **With `1`:** it waited (`WAIT — build waiting for pcB — standin …` at 11:52:50.097, reminder at 11:53:50.547). It started only after the release: the lock was gone at 11:54:25.106, its light-history "started" is 11:54:25.845, and `tsc -b` was created at 25.854.

---

### Messages (the five points; behaviour all right unless stated)

1. **Heavy launcher: `Waiting for browsers and light jobs to finish.`**
   - Asked for: a heavy command. First answer within 140 ms. It says the command is waiting.
   - It stopped: `gatelock: released (the command exited 0)`, exit 0.
   - *Wording:* no scheduler line says when the drain ends and the run starts. The person sees only their own command's output begin.
2. **`WAIT — <kind> waiting for <holder> (live heavy process, last beat N min ago)`.**
   - It comes at once and repeats each minute. The start shows only as `GRANTED…` for walks, or as the command's own output for builds and unit files.
   - *Wording:* it gives no expected finish time, though status knows it ("about 1 min").
3. **`WAIT — walk walk.mjs waiting for a free place`.**
   - It comes at once and repeats each minute, then `GRANTED N places, port P`.
   - *Wording:* it does not say how many places the walk needs or who holds them. In W1, status showed `2 free` while a 3-place walk waited, which could puzzle a person.
4. **Status line.** *Wording findings:*
   - `(0 min)` is the time since the last sign of life (gatelock.mjs:586), not how long the lock has been held. It reads "held 0 min" 1.5 min into the hold. The guard has the same problem (push-guard.mjs:481).
   - The owner file's `child-pid: starting · child-pid: 23696` is shown raw.
   - `overdue by about 0 min (finish time unknown)` contradicts itself.
   - After a long drain the run reads "overdue" from its first second, because both the estimate and the history line include the drain.
5. **Guard refusal.**
   - Exit 2 and a doable next step ("Retry this command after the exclusive run").
   - *Wording:* the same `(0 min)` problem as in point 4.
6. **`Cannot confirm shutdown. Leaving the booking to expire.`**
   - Exit 1.
   - *Wording:* it does not say how long the places stay held (15 min) or how to free them sooner.
7. **`Retry with WALK_BROWSERS set to the combined peak and one preview.`**
   - The advice is doable (set it to 2).
   - *Wording:* "and one preview" is unclear.
   - It was printed as a crash: the source line, a caret, a stack trace and the Node version. Two readings: the stand-in walk does not catch the error; or a real walk script that calls the same opener would show the same dump.
8. **L1's messages.**
   - The refusal of a hand hold is clear and doable.
   - *Wording:* `no lock to release` (exit 0) and `no lock to refresh` (exit 1) are the same situation with different exit codes.

### Suspected faults

None against the plan's EXPECTED. One side observation for the host: the branch is recorded as "unknown" under load (pc-places.mjs:170, the 80 ms git timeout), seen in W4(c) and in one D1 booking.

### Summary

| Case | Verdict | One-line reason |
|---|---|---|
| D1 | MATCHES | Drain, second browser opened during the drain, every new job admitted after the release, guard right. The old build had finished before the heavy was asked for, so a drain behind a running build was not exercised |
| D1b | MATCHES | Walk CLOSED, then LIGHT END, then heavy START; the new walk waited during the drain and was admitted 0.4 s after the release |
| W1 | MATCHES | Ports 4600 and 4601, 10 held / 2 free; A3 held nothing, reminded each minute, was granted after A5's five CLOSED; the build ran at once |
| W3(a) | MATCHES | 12 held, 0 free; the small walk waited, then went; build and unit file ran inside the big walk (first try INVALID: recorder) |
| W4(a) | MATCHES | One booking, child not held behind the heavy, one passed line, identical page, preview gone (browser exit vs heavy start not decidable within the sampling) |
| W4(b) | MATCHES | Child EXIT 1, owner exit 1, no history line, one booking |
| W4(c) | MATCHES | "Cannot confirm shutdown…", 2 places held, WebKit gone; the branch read "unknown" (side observation) |
| W4(d) | MATCHES | Parent 1 place; child refused with the expected text (printed as a crash dump) |
| L1(abc) | MATCHES | Hand hold refused, exit 1, no lock folder; release exit 0 / beat exit 1 (the plan's slip); merge lock taken, refreshed, released; walk and build untouched (first try INVALID) |
| L1(d) | MATCHES | The real number ran the build inside, uncounted (the stated limit); with `1` it waited and started after the release |

