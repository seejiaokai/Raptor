# Work order: fix eight findings in the PC-check harness (chat 464, 17 Dec 26)

You write; you do not run. Do not run any script, test, npm or node command. Edit only files in D:/raptor-work/464/s2/.
Everything else is read-only reference.

The harness: D:/raptor-work/464/s2/ (its design: raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/
fable-464-harness-rethink.md sections 2 and 4; its build notes: D:/raptor-work/464/build-s2.md). Its self-test passed
on the PC (D:/raptor-work/464/selftest-1.txt). A blind reader returned READY AFTER FIXES:
D:/raptor-work/464/read3-s2.md - read it whole.

Fix exactly these findings from read3-s2.md, each with the reader's "smallest fix" unless a smaller one does the job:
- 1 (K5 bash and K14: a natural END must not satisfy the stop gate; the stop must come before the timer's own end).
- 2 (K7b: the sender must survive its own Ctrl-Break - an explicit Ctrl-Break handler in the sender; and add a
  self-test step S8 that sends Ctrl-Break to a stand-in tick tree and expects the sender to report delivery).
- 3 (K10 pair, K11 and K13: pass --output <attempt>/pw-results to the browser-test commands).
- 5 (census.ps1, host edit at lines 35-41: instead of hiding the five baseline ports by number, exempt only the exact
  original owner - port plus owning process id plus that process's creation time, read once into
  <run>/PORTS-BASELINE as "port pid createdMs" lines by a small helper you add, baseline-ports.mjs, which the host runs
  once before the run; keep every listener in the raw listen.jsonl, and apply the exemption only to the pre-check,
  survivor and Z1 judgements).
- 9 (cleanup.mjs: each run saves its new survivor reading under a new name; --suspects acts on the latest reading;
  the original stays).
- 10 (Z1: keep the ACTIVE refusal; otherwise record pre-existing processes and listeners and continue, starting no
  workload).
- 11 (Z1: count trial marks in the real record before invoking the real status; then status; then a second listing).
- 7 (builds that overlap a walk on the same copy - d1, w1, l1, l2, o1, f1 as the reader lists: build into an
  attempt-local output folder the way L2 full already does, so the walk's served dist folder is never emptied; keep
  the build a real counted build).

Do not change anything else. Keep the style of the files. No encoded loaders, nothing in NODE_OPTIONS.

## Your final message
For each finding: the files and lines changed. The exact command for the host to run baseline-ports.mjs and the
self-test again (working folder D:/raptor-work/460/pc/run), and what S8 should print.
