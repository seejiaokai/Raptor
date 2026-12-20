**Seven fixes hold. Finding 5 still has an evidence gap.** Read-only review. No harness scripts or tests run.

### Eight findings

| Finding | Verdict | File and line |
|---|---|---|
| 1 | FIXED | `interrupt.mjs:35–52`, `k5.mjs:24`, `k14.mjs:10` — rejects natural finishes and requires every timer to disappear before its deadline. |
| 2 | FIXED | `ctrlc2.ps1:10–21`, `case.mjs:94`, `selftest.mjs:65–73` — protects the sender against Ctrl-Break and adds S8. Runtime proof remains outstanding. |
| 3 | FIXED | `k10.mjs:5`, `k13.mjs:4` — browser results have separate attempt folders. |
| 5 | STILL BROKEN | `support.mjs:65`, `z1.mjs:23,62` — owner matching is correct after capture, but the final readings discard exempt listeners. |
| 7 | FIXED | `d1.mjs:21`, `w1.mjs:13`, `l1.mjs:18`, `l2.mjs:33`, `o1.mjs:18`, `f1.mjs:70` — overlapping builds write separately from the served build. |
| 9 | FIXED | `cleanup.mjs:12–13,21–27` — recovery uses the newest numbered reading and preserves earlier readings. |
| 10 | FIXED | `case.mjs:188,200–206`, `z1.mjs:23–24` — Z1 retains the ACTIVE refusal and records existing processes and listeners. |
| 11 | FIXED | `z1.mjs:45–61` — counts precede real status, with listings on both sides. |

### Remaining fault and new risks

**5. Final listener evidence is incomplete — sure.**  
`support.mjs:65`, `case.mjs:244–246`, `z1.mjs:23,62`.

The continuous recorder preserves listener changes, but it stops before the final survivor reading. That reading saves only non-exempt listeners. Z1 likewise filters its final session reading. The host cannot establish whether an original preview was still listening at those exact readings.

Smallest fix — retain `live.ports` separately as `allPorts` alongside filtered `ports` in survivor and Z1 evidence. Continue using filtered ports for refusal and cleanup decisions.

**New risk. A replacement can become the baseline owner — possible.**  
`baseline-ports.mjs:7–13`.

The first capture accepts whoever currently owns any of the five named ports. If an original preview has already ended and another program has taken its port, that replacement becomes exempt throughout the run.

Smallest fix — check each proposed owner against the known old previews before saving its identity. Leave uncertain owners unexempted.

**New risk. An empty baseline can be captured again — possible.**  
`baseline-ports.mjs:7,12–13`.

If none of the five previews remains, the script writes an empty file. Its protection against a second capture then fails. A later invocation can exempt newly arrived listeners.

Smallest fix — save the owners in a separate, exclusively created file, including when the captured list is empty. Preserve the original port list.

No other new faults found within the requested classes.

Rulings: None.

**NOT READY — all cases sharing the final survivor check, and Z1, because of finding 5.**