**Chat 464 — harness written, ready for the host’s self-test.**

All 36 files are in `D:/raptor-work/464/s2/`, totalling **1,360 lines**. Both variants are included. I read back the saved files. I ran no script, test, npm or Node command and changed nothing outside that folder.

### 1. Self-test first

After copying `s2` into the run folder, use `D:/raptor-work/460/pc/run` as the working folder for every command below.

```text
node s2/selftest.mjs
```

| Step | Expected output when working |
|---|---|
| S1 | `exit 0 READY true END true ACTIVE false TIMELINE true` |
| S2 | `INVALID: gate impossible`, exit 3, empty suspects and listeners, ACTIVE removed |
| S3 | The spaced name, long dash, `--` and `npm.cmd test` preserved as separate arguments. One Ctrl-C delivery, stopped ticks and clean ending |
| S4 | Two `WRAPPER saw Ctrl-C` entries about 200 ms apart, followed by a closed window and stopped ticks |
| S5 | Bash and PowerShell each print the complete `&&` chain as one argument |
| S6 | A rename entry containing `x.released-1-2`. Otherwise, an explicit note to rely on the 25 ms poll |
| S7 | `S7 <attempt>/shots/01-desktop.png`, followed by a clean ending |

S2’s deliberate failure is expected. The overall self-test continues past it. A failed screenshot prints `SHOT-FAILED` and does not stop the case.

### 2. Case commands

The lean list has **40 invocations** and the full list has **47**. Use the shared commands in either list. Where separate commands appear, choose the one for that list.

#### Interrupts

| Case | Lean | Full |
|---|---|---|
| K1 | `node s2/k1.mjs` | `node s2/k1.mjs --full` |
| K2 | `node s2/k2.mjs` | Same |
| K3 | `node s2/k3.mjs press` | Same |
| K4 | Skip | `node s2/k3.mjs close` |
| K5 | `node s2/k5.mjs plain` | Same |
| K5 Git Bash | Skip | `node s2/k5.mjs bash` |
| K6 | `node s2/k5.mjs stubborn` | Same |
| K7 | `node s2/k5.mjs twice` | Same |
| K7b | `node s2/k5.mjs break` | Same |
| K8 | `node s2/k5.mjs close` | Same |
| K9 | `node s2/k9.mjs` | Same |
| K10 | `node s2/k10.mjs unit` | Same |
| K11 | `node s2/k10.mjs pair` | Same |
| K12 | `node s2/k12.mjs` | Same |
| K13 | `node s2/k13.mjs` | Same |
| K14 | `node s2/k14.mjs` | Same |

K1 full starts the detached expiry sleeper automatically. K5 Git Bash prints the paste command and `PRESS NOW`. K14 prints the host’s background command and tells the host when to stop that task.

#### Drain and browser bookings

| Case | Lean | Full |
|---|---|---|
| D1 | `node s2/d1.mjs` | Same |
| D1b | `node s2/d1b.mjs` | Same |
| D2 second | Skip | `node s2/d2.mjs second` |
| D2 reuse | Skip | `node s2/d2.mjs reuse` |
| W1 | `node s2/w1.mjs` | Same |
| W3a | `node s2/w3.mjs a` | `node s2/w3.mjs a --full` |
| W3b13 | Skip | `node s2/w3.mjs b13` |
| W3b0 | Skip | `node s2/w3.mjs b0` |
| W3c | Skip | `node s2/w3.mjs c` |
| W4a | `node s2/w4.mjs a` | Same |
| W4b | `node s2/w4.mjs b` | Same |
| W4c | `node s2/w4.mjs c` | Same |
| W4d | `node s2/w4.mjs d` | Same |

W3a full includes the direct `sn-cover` launch. W4c deliberately leaves no heavy job waiting.

#### Locks, older checkout and broken records

| Case | Lean | Full |
|---|---|---|
| L1abc | `node s2/l1.mjs abc` | Same |
| L1d | `node s2/l1.mjs d` | Same |
| L2 Bash | `node s2/l2.mjs bash` | `node s2/l2.mjs bash --full` |
| L2 PowerShell | `node s2/l2.mjs ps` | Same |
| L2 failure | `node s2/l2.mjs fail` | Same |
| L2 real pair | `node s2/l2.mjs real` | Same |
| O1a | `node s2/o1.mjs a` | Same |
| O1b | `node s2/o1.mjs b` | Same |
| O1c | `node s2/o1.mjs c` | Same |
| O1d | `node s2/o1.mjs d` | Same |
| F1a | `node s2/f1.mjs a` | Same |
| F1b1 | `node s2/f1.mjs b1` | Same |
| F1b2 | `node s2/f1.mjs b2` | Same |
| F1c | `node s2/f1.mjs c` | Same |
| F1d | `node s2/f1.mjs d` | `node s2/f1.mjs d --full` |
| F1e | `node s2/f1.mjs e` | Same |
| F1f | `node s2/f1.mjs f` | Same |
| Z1 | `node s2/z1.mjs` | Same |

L2 Bash full sends thirteen gap builds. F1d full includes the forced release after 185 seconds. Repeat Z1 if either expiry reading is early.

### 3. Running several cases and recovering

A block runs sequentially and stops on the first non-zero exit.

```text
node s2/block.mjs "k2" "k3 press" "k5 plain"
```

| Exit | Host action |
|---|---|
| 0 | Continue. The case finished cleanly. The scheduler still needs judging. |
| 2 | Stop and inspect the surviving processes or listeners. |
| 3 | Read the failed precondition and retry once in a fresh attempt. |
| 4 | Resolve the existing active case or pre-check refusal. |

For a dead case, substitute its actual attempt folder name.

```text
node s2/cleanup.mjs <attempt>
node s2/cleanup.mjs <attempt> --suspects
```

Use the second command after inspecting the listed suspects.

### 4. File inventory

| Shared file | Lines | Case file | Lines |
|---|---:|---|---:|
| `case.mjs` | 263 | `k1.mjs` | 14 |
| `support.mjs` | 61 | `k2.mjs` | 14 |
| `recorder.mjs` | 74 | `k3.mjs` | 19 |
| `census.ps1` | 58 | `k5.mjs` | 29 |
| `timeline.mjs` | 59 | `k9.mjs` | 13 |
| `cleanup.mjs` | 29 | `k10.mjs` | 27 |
| `block.mjs` | 11 | `k12.mjs` | 24 |
| `interrupt.mjs` | 38 | `k13.mjs` | 14 |
| `expiry.mjs` | 14 | `k14.mjs` | 15 |
| `selftest.mjs` | 64 | `d1.mjs` | 45 |
| `ctrlc2.ps1` | 21 | `d1b.mjs` | 15 |
| `closewin2.ps1` | 17 | `d2.mjs` | 13 |
| `identity.ps1` | 9 | `w1.mjs` | 18 |
| `shot.ps1` | 13 | `w3.mjs` | 40 |
| `hold.ps1` | 8 | `w4.mjs` | 42 |
| `listing.ps1` | 3 | `l1.mjs` | 34 |
| | | `l2.mjs` | 38 |
| | | `o1.mjs` | 46 |
| | | `f1.mjs` | 88 |
| | | `z1.mjs` | 70 |

### 5. Decisions and limitations

- All requested cases and variants are represented. The extra shared helpers and screenshots brought the total 160 lines above the approximate target.
- F1a and F1b prepare their damaged records before the recorder’s first status reading, so that reading cannot create the wrong starting state.
- D1 uses the same four guard requests through the existing launch helper, preserving their input and full output.
- A process that finishes before its creation time can be captured receives no permission for an automatic stop.
- Windows console delivery, process identification, folder-watch timing, screenshot capture and shell quoting remain **unverified at runtime**. The host’s self-test and subsequent independent read are still required.

**Checks:** Saved-file readback completed. Execution deliberately left to the host.

**Rulings:** None recorded. The screenshot requirement was applied to this check.