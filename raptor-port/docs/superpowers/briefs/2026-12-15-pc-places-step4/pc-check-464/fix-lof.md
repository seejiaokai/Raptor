**Written and ready for independent review.** I addressed all 21 findings. I ran no scripts, tests, npm or Node commands. Runtime verification remains outstanding.

### Files changed

- `D:/raptor-work/464/s/step-lof.mjs` — rewritten.
- `D:/raptor-work/464/s/step-z1.mjs` — added, invoked through `step-lof.mjs Z1`.

The shared helper and repository remain unchanged.

### Findings addressed

| # | Change |
|---|---|
| 1 | Schedule all 13 gap builds from the first START, every 500 ms from +27 to +33 seconds. |
| 2 | Reread events after waiters finish. Missing evidence is reported separately from early admission. |
| 3 | Check build and unit booking starts against the last tick, booking totals and successful exits. |
| 4 | Run the quoted sequence independently through Git Bash and PowerShell. |
| 5 | Sample ownership every 50 ms, watch for lock changes and capture status during both real commands. |
| 6 | Compare heavy history immediately before and after the failed chain and check for the forbidden second START. |
| 7 | Require an active, matching holder. Extend the hold to 100 seconds and observe both builds during it. |
| 8 | Anchor observations to request time, check continued waiting at two minutes and verify minute reports. |
| 9 | Include the dry-run install and compare all four admissions with the old command's END. |
| 10 | Capture status during the reverse overlap and verify its timing against OPEN and CLOSED. |
| 11 | Detect C's actual light booking, launch B immediately and retry a missed window up to three times. |
| 12 | Separate the two prescribed orders, use B for the first walk and supply readable but invalid booking data. |
| 13 | Start the paused launcher detached with redirected output. |
| 14 | Verify the pause, owner, live timer and launcher identity before stopping it. Check timer exit and both forced-release windows. |
| 15 | Verify both artificial process numbers are unused and bound recovery waits. |
| 16 | Require acknowledgement of exclusive file access and record actual opening and closing times. |
| 17 | Use the existing lock folder, verify the detached terminal remains alive, compare the complete owner after both attempts and confirm terminal exit. |
| 18 | Check readiness timeouts and apply command deadlines. Missed prerequisites produce `INCONCLUSIVE`. |
| 19 | Create fresh, uniquely named case folders for every attempt. |
| 20 | Check process families, creation times and listeners before and after cases, including W4(c)'s delayed heavy. |
| 21 | Add Z1, reconciliation, expiry checks, real-path comparison, an evidence sheet and rejection of unknown steps. |

I also corrected L1(b)'s expected exits to **0 for release and 1 for beat**, and O1's expected refusal to **in another session**.

### Runner commands

Working folder — `D:/raptor-work/460/pc/run`

Run sequentially.

| Command | Estimated runtime |
|---|---:|
| `node D:/raptor-work/464/s/step-lof.mjs L1` | 2–3 min |
| `node D:/raptor-work/464/s/step-lof.mjs L2` | 4–7 min |
| `node D:/raptor-work/464/s/step-lof.mjs O1` | 4–6 min |
| `node D:/raptor-work/464/s/step-lof.mjs F1` | 6–9 min |
| `node D:/raptor-work/464/s/step-lof.mjs Z1` | 2–5 min |

These are estimates. Earlier work still running can add up to 17 minutes at a case boundary.

### Runner watchpoints

- **Keep the PC quiet.** L1 may need to wait for W4(c)'s queued heavy.
- Check every `RESULT` line. Exit codes are `0` for PASS, `1` for FAULT and `2` for INCONCLUSIVE.
- Gap builds use separate output folders to avoid overwriting the preview.
- The terminal pictures capture dedicated, redirected console views. They are not desktop-window screenshots.
- Z1 uses Node's filesystem permission controls and an in-memory temporary writer directory to protect the real paths during status. This mechanism needs independent verification on the installed Node version.
- Z1 repeats identifiable, finite late walks. Cases needing special setup or deliberate interruption are flagged for the host to repeat. Historical evidence gaps also remain inconclusive.
- The host must inspect deciding pictures and reproduce suspected faults before counting them.

**Checks performed:** source inspection and saved-file readback only. No execution or syntax check.

**Rulings:** none.