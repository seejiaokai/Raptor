**Chat 464 — rewrite complete, ready for independent review.** All 20 findings are addressed in the code. I ran no scripts, tests, npm or Node commands, as instructed. Runtime behaviour remains unverified.

### Files changed

- `D:/raptor-work/464/s/step-dw.mjs` — rewritten.
- `D:/raptor-work/464/s/helpers-dw.mjs` — new private helper.

The repository and `trial.mjs` are untouched.

### Findings addressed

| # | Change |
|---|---|
| 1 | Mandatory prerequisites, deadlines and early-exit detection. |
| 2 | Explicit observation verdicts, final case results and unsuccessful exit codes for faults or incomplete evidence. |
| 3 | Fresh timestamped case folders for every attempt. |
| 4 | Two-second status monitoring, 50 ms owner and booking observations, process-family tracking and listener checks before and after cases. |
| 5 | All four occupied guard requests, with their expected replies and exit codes. |
| 6 | D1 compares the first heavy tick against the original walk, light job and build endings. |
| 7 | Both status forms during drain and execution, actual admission times against release, and no-place command checks. |
| 8 | D1b proves the reversed ending order, intermediate light-only state and repeated waiting behaviour. |
| 9 | D2 proves drain before the second request, timed refusal, booking return and successful replacement sequence. |
| 10 | W1 requires five closures per original group and compares the third booking against completed group capacity. |
| 11 | Common start barrier, independently timed observations and asynchronous build with live booking evidence. |
| 12 | W3a uses the real desktop `sn-cover` route, reserved preview, application bundle and picture checks. |
| 13 | Confirms twelve-place occupancy and overlapping light jobs. Invalid peaks require the exact refusal and independent process-start evidence. |
| 14 | Starts the fifth light job immediately after four confirmed bookings, allowing the minute reminder to occur. |
| 15 | W4d removes the parent's declared peak and confirms its single booking before checking the combined-peak refusal. |
| 16 | Ordinary heavy jobs are awaited. W4c's detached waiting launcher is stopped and its disposable lock released before handoff. |
| 17 | Requires the completed child picture, live WebKit browser, matching parent, creation time and command before the verified individual stop. |
| 18 | Preserves the normal failure experiment and adds a neutral-parent failure case plus an early-finish case. |
| 19 | W4a compares the served application bundle with A, verifies both browser addresses and checks preview shutdown. |
| 20 | Separate complete-line buffering for both output streams, specific message matching and fresh evidence reads after completion. |

### Commands

Working folder for all six commands:

`D:/raptor-work/460/pc/run`

| Step | Exact command | Estimated duration |
|---|---|---:|
| D1 | `node D:/raptor-work/464/s/step-dw.mjs D1` | 3–4 min |
| D1b | `node D:/raptor-work/464/s/step-dw.mjs D1b` | 1–2 min |
| D2 | `node D:/raptor-work/464/s/step-dw.mjs D2` | 1–2 min |
| W1 | `node D:/raptor-work/464/s/step-dw.mjs W1` | 2–3 min |
| W3 | `node D:/raptor-work/464/s/step-dw.mjs W3` | 3–5 min |
| W4 | `node D:/raptor-work/464/s/step-dw.mjs W4` | 3–5 min |

Allow **13–21 minutes** overall on a quiet PC, excluding Z1's expiry check. These are estimates, not measured timings.

### Runner watchpoints

- Use a clean Windows terminal with `NODE_OPTIONS` unset. Run one step at a time.
- Each subcase ends with `RESULT <case>: PASS`, `FAULT` or `INCONCLUSIVE`. Exit code 1 means an unsuccessful observation. **Exit code 2 means stop and inspect before continuing.**
- W4 runs its forced-stop case last and records `W4C CLOSED AT <ISO time>`. The two retained places are intentional.
- **Z1 needs coordination.** Its current draft still expects W4c's queued heavy job to start after expiry. That conflicts with this work order. It also needs to recognise D1's synthetic estimate-history entries. I left Z1 untouched.
- The additional W4 failure and early-finish experiments may expose genuine scheduler faults. Investigate their evidence before classifying them.
- Terminal evidence includes full transcripts and labelled images of deciding lines. These are rendered transcript images, not live terminal-window screenshots. Process sampling also cannot guarantee detection of every short-lived descendant between observations.
- W2 remains excluded.

**Checks:** Source inspection only. No execution or independent approval.

**Rulings:** None this session.