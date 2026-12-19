1. K5 Git Bash and K14 — a normal finish satisfies the stop gate.
interrupt.mjs:33–37, k5.mjs:22–27, k14.mjs:8–14, s/tick.mjs:26.
Confidence: sure.
The timers end naturally after 45 and 120 seconds. Both gates allow longer than that. If the press or background stop never happens, three seconds of silence still opens the gate and the script proceeds with the recovery actions.
Smallest fix: reject a natural END from any watched timer and require the stop before the timer's normal deadline.

2. K7b — the Ctrl-Break sender can itself be interrupted.
case.mjs:91–101, k5.mjs:19–21, s/ctrlc.ps1:10–17.
Confidence: likely.
The sender attaches to the target console and broadcasts Ctrl-Break to everyone attached, including itself. Its protection ignores Ctrl-C only. The sender can terminate before reporting delivery, making the case INVALID and skipping the planned aftermath even though the target received the break. S4 proved double Ctrl-C, not Ctrl-Break.
Smallest fix: give the sender an explicit Ctrl-Break handler that consumes the event, and prove this variant with the stand-in tree first.

3. K11 and K13 — browser-test evidence shares an output folder.
k10.mjs:5–6, k13.mjs:4, copy A's node_modules/playwright/lib/program.js:208 and node_modules/playwright/lib/runner/index.js:6005,6094–6096.
Confidence: sure.
Both commands use copy A's default test-results folder. Playwright clears that folder when the next run starts. Evidence left by an interrupted browser run can therefore disappear on the next case or retry.
Smallest fix: pass --output with a distinct folder inside each attempt. The scheduler already recognises this option.

4. W3a full — the preview gate can accept the wrong listener.
w3.mjs:28–34, census.ps1:34–44,55–58.
Confidence: possible.
The gate accepts the latest saved listener list containing the chosen port. It checks neither that the reading followed the preview launch nor that the preview owns the listener. A previously sampled listener or another process taking that port could send the direct walk to the wrong server.
Smallest fix: require a fresh reading after launch and verify the listening process belongs to the registered preview tree.

5. The five baseline ports are hidden regardless of who owns them.
census.ps1:34–44, case.mjs:200–205,243–245, z1.mjs:59.
Confidence: sure.
If an old preview ends and another process takes its port, the replacement disappears from the listener evidence too. This affects the initial check, continuous recording, survivor check and final reconciliation. The separate process list may still show the replacement.
Smallest fix: record the original listener's port, process number and creation time. Exempt only that exact owner, retaining all listener readings in the raw evidence.

6. The recorder's status command can interfere with the operation it watches.
recorder.mjs:36–43,56–59, gatelock.mjs:52–59,248–249,564–579, pc-places.mjs:175–207,218–219.
Confidence: possible.
The recorder itself watches the parent folder correctly. Its status subprocess nevertheless opens owner.txt and takes the booking writer every two seconds. A coincident read can interfere with a Windows folder rename or F1f's exclusive opening. A delayed writer can also create contention during admission.
Smallest fix: retain the parent-folder watch and census, but suspend periodic status around deliberate exclusive openings and the controlled release instant. Record those suspension intervals.

7. Concurrent builds can disturb the walk they are testing.
d1.mjs:20–22, w1.mjs:4–13, l1.mjs:18, l2.mjs:29–33, o1.mjs:15–18, f1.mjs:70–75, pc-places.mjs:661–664,1014–1016.
Confidence: possible.
These cases can run a build while a walk uses the same copy's dist folder. Vite empties that folder before publishing the replacement. A walk opening or fetching files during that interval can encounter a missing build or missing assets independently of the scheduler.
Smallest fix: direct overlapping builds to separate attempt-local output folders, as L2 full already does for its thirteen builds.

8. A surviving descendant can be recorded without stopping the next case.
support.mjs:48–60, census.ps1:26–32, case.mjs:243–254.
Confidence: possible.
The unfiltered survivor list is retained. However, a worker whose short-lived intermediate parent disappeared between samples, and whose command line names neither the trial path nor Playwright, can appear only in all. The case then removes ACTIVE despite that worker remaining alive.
Smallest fix: retain Windows process-start ancestry independently of the one-second census, or require host clearance of unexplained new worker processes before removing ACTIVE.

9. Recovery can repeatedly overlook newly discovered survivors.
cleanup.mjs:10–27.
Confidence: sure.
The --suspects command acts on the original saved suspects. If another surviving child appears during cleanup, the script prints it but leaves the old saved list unchanged. Repeating --suspects continues targeting the old list.
Smallest fix: save each new survivor reading separately and use the latest host-inspected reading for the next cleanup, preserving the original evidence.

10. Z1 can refuse before collecting the evidence it exists to collect.
z1.mjs:16–23,59–69, case.mjs:198–206.
Confidence: sure.
Z1 inherits the ordinary case pre-check. A remaining trial process or listener causes refusal before the reconciliation summary, expiry readings, real-path comparison and session census are written. The design specifically requires Z1 to collect those observations.
Smallest fix: keep the ACTIVE refusal, but let Z1 record pre-existing processes and listeners and continue reconciliation without starting any workload.

11. Z1 deliberately accesses the real record, and its status command can change it.
z1.mjs:42–58, listing.ps1:3, gatelock.mjs:564–579, pc-places.mjs:175–207, pc-record.mjs:21–32,134–139.
Confidence: sure.
This is the planned real-path exception. The real status command can remove expired bookings and port records before the trial-mark search reads their contents. The preceding listing preserves names and timestamps only.
Smallest fix: collect the real-record trial-mark counts before invoking real status, then retain the existing status and a second listing.

Case readiness

Possible findings are recorded as risks. The readiness decisions below apply the design's stopping rule for sure and likely findings. Finding 5 is a shared listener-evidence fix required before the run. Finding 9 applies to recovery.

K1 — READY
K2 — READY
K3 — READY
K5 — NOT READY (1, 2)
K9 — READY
K10 — NOT READY (3)
K12 — READY
K13 — NOT READY (3)
K14 — NOT READY (1)
D1 — READY
D1b — READY
D2 — READY
W1 — READY
W3 — READY
W4 — READY
L1 — READY
L2 — READY
O1 — READY
F1 — READY
Z1 — NOT READY (5, 10, 11)

Overall: READY AFTER FIXES