# Chat 464 - the Sonnet runner's report for cases 12-38 (cases 1-10 clean, case 11 DIRTY: see the HANDOFF block and K11-pair-112816)

Cases 12 to 38 are done, and I did not stop early. This report covers case 12 onward only. My earlier reports covered cases 1 to 11 and the ACTIVE stop.

Method: I checked that ACTIVE was gone, then started every case with `bash D:/raptor-work/464/go.sh s2/<script> <args>`, one at a time. go.sh runs `node` from /d/raptor-work/460/pc/run, which is the folder named in runroot.txt. No case exited 2 or 4, and none hung. `ls ACTIVE` after case 38 says it does not exist. I did not run k14 or z1.

Times are UTC on 2026-12-17, taken from `date` after each command. Where a case was run twice, both runs are listed.

| # | Command | Exit | CASE-END line | Ended |
|---|---|---|---|---|
| 12 (try 1) | `s2/k12.mjs` | 3 | `CASE-END K12-bare-113103 INVALID: gate exit bare` | 11:34:11 |
| 12 (try 2) | `s2/k12.mjs` | 3 | `CASE-END K12-bare-113419 INVALID: gate exit bare` | 11:37:27 |
| 13 (try 1) | `s2/k13.mjs` | 3 | `CASE-END K13-single-113735 INVALID: gate exit single` | 11:38:58 |
| 13 (try 2) | `s2/k13.mjs` | 3 | `CASE-END K13-single-113903 INVALID: gate exit single` | 11:40:27 |
| 14 | `s2/d1.mjs` | 0 | `CASE-END D1-staged-114032 clean` | 11:43:25 |
| 15 | `s2/d1b.mjs` | 0 | `CASE-END D1b-walk-first-114330 clean` | 11:44:36 |
| 16 | `s2/w1.mjs` | 0 | `CASE-END W1-pair-114440 clean` | 11:46:59 |
| 17 (try 1) | `s2/w3.mjs a` | 3 | `CASE-END W3-a-114704 INVALID: recorder` | 11:48:09 |
| 17 (try 2) | `s2/w3.mjs a` | 0 | `CASE-END W3-a-114815 clean` | 11:49:16 |
| 18 | `s2/w4.mjs a` | 0 | `CASE-END W4-a-114921 clean` | 11:50:02 |
| 19 | `s2/w4.mjs b` | 0 | `CASE-END W4-b-115006 clean` | 11:50:46 |
| 20 | `s2/w4.mjs c` | 0 | `CASE-END W4-c-115050 clean` | 11:51:24 |
| 21 | `s2/w4.mjs d` | 0 | `CASE-END W4-d-115129 clean` | 11:52:03 |
| 22 (try 1) | `s2/l1.mjs abc` | 3 | `CASE-END L1-abc-115208 INVALID: recorder` | 11:52:20 |
| 22 (try 2) | `s2/l1.mjs abc` | 0 | `CASE-END L1-abc-115225 clean` | 11:52:37 |
| 23 | `s2/l1.mjs d` | 0 | `CASE-END L1-d-115242 clean` | 11:54:34 |
| 24 | `s2/l2.mjs bash` | 0 | `CASE-END L2-bash-115438 clean` | 11:56:00 |
| 25 | `s2/l2.mjs ps` | 0 | `CASE-END L2-ps-115604 clean` | 11:57:11 |
| 26 | `s2/l2.mjs fail` | 0 | `CASE-END L2-fail-115716 clean` | 11:57:31 |
| 27 | `s2/l2.mjs real` | 0 | `CASE-END L2-real-115735 clean` | 11:57:57 |
| 28 | `s2/o1.mjs a` | 0 | `CASE-END O1-a-115801 clean` | 12:00:41 |
| 29 | `s2/o1.mjs b` | 0 | `CASE-END O1-b-120045 clean` | 12:01:22 |
| 30 | `s2/o1.mjs c` | 0 | `CASE-END O1-c-120127 clean` | 12:02:11 |
| 31 | `s2/o1.mjs d` | 0 | `CASE-END O1-d-120215 clean` | 12:02:30 |
| 32 | `s2/f1.mjs a` | 0 | `CASE-END F1-a-120234 clean` | 12:02:52 |
| 33 | `s2/f1.mjs b1` | 0 | `CASE-END F1-b1-120257 clean` | 12:03:17 |
| 34 | `s2/f1.mjs b2` | 0 | `CASE-END F1-b2-120320 clean` | 12:03:40 |
| 35 | `s2/f1.mjs c` | 0 | `CASE-END F1-c-120344 clean` | 12:04:18 |
| 36 | `s2/f1.mjs d` | 0 | `CASE-END F1-d-120422 clean` | 12:05:01 |
| 37 | `s2/f1.mjs e` | 0 | `CASE-END F1-e-120505 clean` | 12:05:20 |
| 38 | `s2/f1.mjs f` | 0 | `CASE-END F1-f-120525 clean` | 12:06:19 |

Cases 12 and 13 exited 3 on both tries, as the brief allows, so I recorded both and went on.

Lines the scripts printed that start with INVALID (all timestamped):
- Case 12, try 1: `2026-12-17T11:33:53.714Z [+ 170.4s] INVALID Error: gate exit bare`
- Case 12, try 2: `2026-12-17T11:37:10.130Z [+ 171.0s] INVALID Error: gate exit bare`
- Case 13, try 1: `2026-12-17T11:38:40.680Z [+ 65.4s] INVALID Error: gate exit single`
- Case 13, try 2: `2026-12-17T11:40:09.490Z [+ 66.0s] INVALID Error: gate exit single`
- Case 17, try 1:
  - `2026-12-17T11:48:01.373Z [+ 56.9s] INVALID Error: recorder`
  - `2026-12-17T11:48:05.393Z [+ 60.9s] INVALID Error: recorder registry`
  - `2026-12-17T11:48:08.410Z [+ 64.0s] INVALID Error: recorder`
- Case 22, try 1:
  - `2026-12-17T11:52:11.952Z [+ 3.3s] INVALID Error: recorder`
  - `2026-12-17T11:52:15.973Z [+ 7.3s] INVALID Error: recorder registry`
  - `2026-12-17T11:52:18.978Z [+ 10.4s] INVALID Error: recorder`

No line starting with SHOT-FAILED, DIRTY or PRESS was printed in cases 12 to 38.

Lines that contain INVALID_BOOKING but do not start with INVALID, printed by clean cases (my search matched them):
- Case 21: `[owner]   code: 'INVALID_BOOKING'`
- Cases 35 and 38: `[walk]   code: 'INVALID_BOOKING'` and `[unit] Serialized Error: { code: 'INVALID_BOOKING' }`

The two 15-minute clocks:
- k1's end: 11:22:29 UTC, from my earlier report. The clock ran out about 11:37:29.
- w4 c's end: 11:51:24 UTC (case 20). The clock runs out about 12:06:24 UTC.

Output for each case is in /tmp/case<N>.out on this PC. Cases 12, 13, 17 and 22 were run twice, and the second try overwrote the first in that file. The first tries' attempt folders are named in the table above.
