# Read a test harness before it runs - bounded read (chat 464, 17 Dec 26)

You are reading, not running. Do not run any script, test, npm or node command. Read files only.

## What this is
A small local job scheduler shares one Windows PC between test runs, browser walks and builds
(raptor-port/scripts/gatelock.mjs, pc-record.mjs, pc-places.mjs, pc-browser.mjs in this folder). An acceptance check
exercises it on the developer's own PC with throwaway repo copies D:/raptor-work/460/pc/{A,B,C} and throwaway case
folders under D:/raptor-work/460/pc/run/. The plan: raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/
pc-check-combined.md (section 0 lines 46-106; K 287-317; D/W 318-382; L/O/F 383-452; Z1 453-465).

The harness under read is D:/raptor-work/464/s2/ (about 1,360 lines; byte-identical copy at
D:/raptor-work/460/pc/run/s2/). It was built from a design written after two earlier harnesses failed review:
raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/fable-464-harness-rethink.md - read its section 2 (the
design) and section 4 (the work order). Its central choice: scripts ACT and RECORD raw, time-stamped evidence; they do
not judge the scheduler; the host judges afterwards from the evidence. A separate recorder process watches each case.
It imports launch helpers unchanged from D:/raptor-work/460/pc/run/s/trial.mjs (proven on this PC). The builder's notes:
D:/raptor-work/464/build-s2.md. One host edit: census.ps1 ignores ports listed in run/PORTS-BASELINE (five old preview
servers of other work, started 9-13 Dec, ports 4370, 4395, 4396, 4397, 4461).

The harness self-test HAS run on the PC (stand-in timers only); its output: D:/raptor-work/464/selftest-1.txt, and its
case folders D:/raptor-work/460/pc/run/S1-self-* ... S7-self-*. All seven behaved as designed.

## Answer only these six questions, for every case file (k1, k2, k3, k5, k9, k10, k12, k13, k14, d1, d1b, d2, w1, w3,
w4, l1, l2, o1, f1, z1) and the shared files (case.mjs, support.mjs, interrupt.mjs if present, recorder.mjs,
census.ps1, timeline.mjs, cleanup.mjs, block.mjs, ctrlc2.ps1, closewin2.ps1)
1. Does each case do the plan's action (as corrected in the design's section 4.4 and 4.6) on the right copy and case
   folder?
2. Can a gate pass before its event happened, or on a stale line from an earlier attempt or another case?
3. Can anything a case starts outlive the case's end without being listed as a survivor?
4. Does anything touch the real lock or record paths (anything not under the case folder or the copies), or open a file
   inside a checks-lock folder or a record folder from the recorder or a gate?
5. Can raw evidence be lost or overwritten (a log, a recorder file, a screenshot, the timeline)?
6. Can the harness itself cause the behaviour under test (for example, holding a file that blocks the lock's rename, or
   adding load that makes a wait happen)?

Out of scope, by design: whether a verdict is right (none is computed); terminal screenshots versus transcripts;
ordering finer than the recorder's stated resolution (25 ms lock poll, about 1 s process census, 2 s status); style.

## Write your answer in your final message
Plain text. Only findings in those six classes. For each: the file and line(s), what would go wrong on the PC, how sure
you are (sure / likely / possible), and the smallest change that fixes it. Then one line per case: READY or NOT READY
(with the finding numbers). Then one overall line: READY TO RUN, READY AFTER FIXES, or NOT READY. Do not rewrite files.
