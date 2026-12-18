**Chat 464 — all eight requested fixes written.** Only files under `D:/raptor-work/464/s2/` changed. I read back the saved edits. No scripts, tests, npm or Node commands were run.

### Changes by finding

| Finding | Files and lines changed | Fix |
|---|---|---|
| 1 | `interrupt.mjs:33–54`, `k5.mjs:24`, `k14.mjs:10` | Reject natural END and require each timer to stop before its deadline. |
| 2 | `ctrlc2.ps1:1,9–14,20–26`, `case.mjs:94`, `selftest.mjs:65–73` | Added an explicit Ctrl-Break handler, single Break delivery and S8. |
| 3 | `k10.mjs:5`, `k13.mjs:4` | Browser-test results go into each attempt’s `pw-results` folder. |
| 5 | `baseline-ports.mjs:1–14` (new), `census.ps1:26–44,56–61`, `support.mjs:19–23,65`, `case.mjs:4,205–206`, `z1.mjs:5,23–24,62` | Exempt only matching port, process ID and creation time. Preserve every raw listener reading. |
| 9 | `cleanup.mjs:4,11–13,26–31` | Save numbered survivor readings and use the latest for `--suspects`. Preserve the original. |
| 10 | `case.mjs:205–206`, `z1.mjs:23–24` | Z1 records pre-existing processes and listeners and continues. ACTIVE refusal remains. |
| 11 | `z1.mjs:45–61` | First listing, trial-mark counts, real status, second listing. |
| 7 | `d1.mjs:21`, `w1.mjs:13`, `l1.mjs:18`, `l2.mjs:33`, `o1.mjs:18`, `f1.mjs:70` | Overlapping builds retain normal counting and write to attempt-local output folders. |

### Host commands

After copying the updated `s2` into the run folder, use **`D:/raptor-work/460/pc/run`** as the working folder.

Run once to capture the five existing preview ports’ owners.

```text
node s2/baseline-ports.mjs
```

Then rerun the self-test.

```text
node s2/selftest.mjs
```

### Expected S8 output

```text
S8 sent break to console of <pid> ok=True
CASE-END S8-self-<HHMMSS> clean
S8 exit 0 READY true END true ACTIVE false TIMELINE true
```

S8 also requires the stand-in tree to stop without a natural END. S2’s deliberate failure remains expected.

**Status:** Ready for independent review and host execution. Runtime behaviour remains unverified.

**Rulings:** None this session.