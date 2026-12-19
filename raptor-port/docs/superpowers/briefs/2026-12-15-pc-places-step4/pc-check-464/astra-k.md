Chat 464 - K1-K14 read-only review

I found several ways the script could report a good result when the scheduler had failed. The most serious are the gap in lock observation during the press, the worker checks, K12's starting point and K14's replacement of the actual background stop.

I read the script, its shared helpers, the plan, the earlier results and the relevant scheduler code. Nothing was run or changed.

FINDINGS

Line numbers refer to step-k.mjs unless a helper is named.

1. K5-K11 - Lines 8-19, 27-37, 75-78, 151-155. Sure.

The lock watcher stops watching during the most important moment. The press helper runs synchronously, blocking the 50 ms timer. The Ctrl-C helper alone sleeps for 300 ms after sending the press. A worker could continue ticking after the lock disappeared, stop before the helper returns, and be reported as stopping before release.

K9 is worse. Its watcher may never see the lock at all before it disappears.

Smallest fix - Run the 50 ms owner observer independently, as the plan specifies. Start it before the command and save its timestamped observations. Treat an uncertain ordering as inconclusive.

2. K5-K9 - Lines 17-18, 26-29, 35-41, 73-78. Sure.

A missing tick counts as zero. The script can consequently report that the last tick preceded release even when the command never started. It also accepts a tick at exactly the recorded release time.

K5-K8 wait for the registered shell's number but never establish that the parent and both ticking children actually started. The three-second sleep does not establish that B is waiting either.

Smallest fix - Require START and advancing ticks from all three expected processes, plus B's waiting message, before pressing. Require a nonzero final tick from each. Reject missing evidence and ambiguous ordering.

3. All console steps - Lines 15, 26, 35, 47, 57, 73, 92, 97, 105, 108, 116, 131, 133, 153. Sure.

The waiting helper returns null on timeout. Every listed prerequisite is ignored or stored without checking it. The script can press during the wrong stage, continue after a failed launch or move on while the previous command is still running.

The console helper itself can return a missing command number after 30 seconds.

Smallest fix - Make every required wait stop the case on timeout. Record the reason and establish that the case is clear before allowing another case to start.

4. All press steps - Lines 30-33, 48, 57, 76, 96, 107, 135, 152. Sure.

A failed press or window close is merely printed. The script continues even if attachment failed, the helper found no window or Windows reported that the press failed. The window helper also discards Windows' answer to the close request.

A normal completion can therefore be mistaken for the result of an interruption.

Smallest fix - Require confirmed delivery and independently confirm the resulting interruption. Stop the case if either is missing.

5. All console steps, especially reruns - Lines 4-5 and 161. Shared helper lines 22, 39, 52-59, 124-145. Sure.

Case folders and transcripts are reused. Old START, CHILD, EXIT, booking and tick records remain. On a rerun the console helper takes the first recorded process number and first exit, potentially from the previous attempt.

If Windows has reassigned that number, the press could reach another console.

Smallest fix - Give every attempt a fresh case folder, including partial reruns. Refuse an existing folder. Verify the current process, creation time and console before sending anything.

6. K1, K4, K8 - Lines 30, 48, 135. Window helper lines 7-16. Possible.

The close helper searches up to five generations of parents and closes the first window it finds. It never checks that the window belongs to the particular console the script started. The console's own number is available but unused.

Smallest fix - Restrict the search to the verified console created for this attempt. Refuse to close anything else. Confirm that the intended window and command actually ended.

7. K1 - Lines 45-50. Sure.

OPEN first-P occurs before the picture is taken and before the walk enters its permanent wait. The script may close the window before either happens.

It then records a supposed close time after a four-second sleep, a process check and a status check. Its statement that expiry was checked is premature. It performs neither timed expiry check.

Smallest fix - Wait for HANG, save the booking number, port and last refresh, then close. Schedule the two checks from the last confirmed refresh. Verify that the browser and preview are gone before continuing.

8. K2 - Lines 53-60. Sure.

Four seconds does not establish that A owns the lock. Five more seconds does not establish that B has reached its wait. B could be interrupted during startup and appear to pass.

The script checks B for START only once, before A finishes. A surviving waiter could start later.

Smallest fix - Require A's START and matching owner, then B's actual waiting line naming A. Confirm B has ended and recheck its complete transcript and events after A finishes. Confirm uninterrupted ownership by A.

9. K3-K4 - Lines 130-145. Sure.

The drain marker is written whenever a heavy command first takes the lock, before it checks whether anything needs draining. Seeing that marker alone does not prove the walk is holding B back.

The script checks whether B started only three seconds after the press, while the original walk normally still has much of its 35 seconds left. A failed cancellation could let B start later without that check noticing.

Smallest fix - Require the active walk booking and B's message that it is waiting for browsers and light jobs. Confirm B's death, preserve the abandoned owner and recheck for START after the walk ends and after recovery.

10. K5 Git Bash repeat - Lines 23-25. Likely.

This starts a non-interactive Bash command inside the same PowerShell-created classic console. It does not establish that the Ctrl-C delivery route is the one the plan intends to compare with PowerShell.

The nested quoting of the executable path also needs proof through the actual Windows argument forwarding.

Smallest fix - Use a genuine Git Bash session for the repeat and verify the resulting command and console family before the press.

11. K7 - Lines 32-33, 67-68. Likely.

The second Ctrl-C is sent through a second PowerShell launch after the first helper has already slept 300 ms, followed by another 400 ms sleep. PowerShell startup and compilation can take the interval beyond one second. The first press may have ended the target already.

There is no observation of whether two competing shutdowns occurred.

Smallest fix - Send both events from one already-attached helper, timestamp each delivery, establish that both reached the running command within one second and observe the shutdown sequence independently.

12. K8 - Lines 35-36. Sure.

The window-close route never records the command's exit code. It also cannot reliably capture a Windows prompt or the missing final line because the wrapper recording the exit can disappear with the window.

Smallest fix - Have an outside observer retain the command's exit result and capture the window before and during closure. Record explicitly when Windows supplies no final message.

13. K9 - Lines 72-80. Sure.

The pause preload matches the current registration write. That part is correct.

However, the script starts B's build only after the synchronous press helper returns. It never proves that the ticking command started before the press, that B requested admission during the pause, or when B actually began building. A later successful build is insufficient evidence.

Smallest fix - Confirm the starting marker and advancing tick, start B during the pause, observe its wait, then press while the pause is still active. Record registration, command exit, release and build admission times independently.

14. K10-K11 - Lines 82-83, 147-155. Sure.

The 60-second and 45-second clocks start when the console helper discovers a command number. They do not establish that the intended workload is running.

K11 could repeat the earlier mistake of interrupting the build before any browser exists. A clean browser census would then prove nothing.

Smallest fix - Record the actual command start and workload stage. At the planned press time require live unit workers for K10 and live browser workers plus the preview for K11. If the intended stage has not been reached, record an invalid attempt.

15. K10-K12, also K1 and K13 - Lines 95-100, 111, 148, 156-159. Shared census helper lines 81-92. Sure.

The process filter can match its own PowerShell observer. Its command line contains both the rehearsal path pattern and the word Playwright, which the later filter accepts.

It can also include unrelated browsers while missing workers whose command lines contain neither the rehearsal path nor a recognised browser name. It does not follow and retain the complete parent-child family. It collects creation times but drops them from the saved census.

A failed census can produce an apparently empty filtered result.

Smallest fix - Exclude the observer by its own process number. Save complete process identities, parent numbers and creation times. Track descendants from the verified launcher throughout the case, including children that outlive their parents. Treat a failed census as failed evidence.

16. K10-K12 - Lines 97-100, 153-159. Sure.

The first post-press census waits until the wrapper reports exit, followed in K10-K11 by another 1.5 seconds. The observation labelled immediate is already late. Its result is not used in the warning decision.

A worker surviving release for several seconds can disappear before the deciding census. The warning also claims ten seconds after release even when release was never observed.

K11 never checks the listening ports.

Smallest fix - Observe workers and listeners independently across the press, release and subsequent ten seconds. Compare actual timestamps. Report every confirmed survivor at release, including ones gone by the later census.

17. K12 - Lines 86-96. Sure.

This is a major false-pass risk.

A's output is inspected only after B finishes. The supposed pre-release excerpt is simply the first few lines read afterwards. The console wrapper does not timestamp the child's ordinary output.

The starting filter accepts the test runner's opening banner. That banner is printed before the setup that acquires the heavy lock. The scheduler also retries a held heavy lock every 30 seconds. With a 40-second hold, A could still be waiting well after B finishes while the script has already started its 60-second clock.

Smallest fix - Confirm B's ownership before launching A. Observe A's waiting message, B's release, A's own acquired lock and its first worker in order. Start the 60 seconds from actual admission. Monitor ownership and workers throughout interruption.

18. K12-K13 - Lines 88, 96-100, 104-111. Possible.

Both commands run through a Windows command shell and batch files. Ctrl-C may leave a batch termination prompt waiting for input. The script does not handle that outcome and continues after the exit wait expires.

Smallest fix - Observe the shell and actual test runner separately. Record any prompt and resolve it in the intended console. Do not advance while either remains active.

19. K13 - Lines 104-111. Sure.

The test banner is a useful starting signal when matched, but the script ignores a timeout and does not require a positive booking before pressing. Coloured output can also interrupt the text pattern.

It starts looking for returned places only after waiting up to 60 seconds for exit. It can miss the actual return time or report immediate return when no places were ever booked. A single running snapshot cannot establish the eight-place ceiling.

Smallest fix - Remove colour formatting before matching. Require the running banner and a positive booking. Observe the count every two seconds from before the run until return, independently of the exit wait. Record the peak and first confirmed return.

20. K14 - Lines 115-128. Sure.

The launcher is correctly started detached. However, the script forcibly stops the entire process tree itself. The plan requires the host to stop a background task by its task ID.

Forcing the tree to end removes precisely the surviving-child behaviour this step is meant to discover. The script also never compares the last tick with an independently recorded stop time.

Smallest fix - Have the host start and stop the actual background task through its task controls. Keep the observer outside that task. Require advancing ticks beforehand and no subsequent ticks. Verify the abandoned lock and the next command's exact recovery message.

21. K5-K11 - Lines 14-20, 35-42, 78-80, 151-159. Sure.

The conditional recovery test is absent. If the scheduler reports that it could not stop the command and is keeping the lock, the script never performs the required plain release attempts while the command lives and after it dies.

The queued light job can also wait indefinitely. The scheduler does not impose its normal counted-job deadline on light jobs.

Smallest fix - Add the planned recovery branch, with an independent live-process check and bounded waits. Preserve the evidence and stop the batch if recovery cannot be established.

22. All steps - Lines 19, 36, 58, 155. Console wrapper lines 10-14. Sure.

Several summaries remove the first 25 characters from every selected message. Ordinary child output has no timestamp prefix. This cuts away the actual scheduler wording, including important refusal or release text.

The filters also accept partial words. For example, "released" can match "not released".

Smallest fix - Timestamp ordinary output when captured, preserve the complete original lines and distinguish success, refusal and uncertainty explicitly. Keep the full transcript available for the host.

23. All steps - Line 161. Sure.

The script runs the next case whenever the preceding function returns. It never requires a clean process family, silent preview ports and a resolved lock before proceeding. It even continues after recording a fault.

Separate case folders make this especially dangerous because the next scheduler cannot see the previous case's work.

Smallest fix - Add a mandatory end-of-case check. Stop the batch on surviving work, failed observation or unresolved ownership. Permit only deliberately retained expiry records whose processes and listeners are confirmed gone.

24. P0 prerequisite - Line 1 and plan lines 84-88. Sure.

The earlier results record the native Windows Ctrl-C exit for the plain ticking program, 0xC000013A. The plan's written proof requires 130. These are different results. The scheduler's own interrupt handler explicitly exits 130, while the plain ticking program has no such handler.

Smallest fix - Reconcile the P0 evidence requirement before relying on it. Prove exit 130 using the protected launcher and retain the native result separately. The recorded proof also does not establish Ctrl-Break delivery.

PLAN EXPECTATIONS NOT OBSERVED

- All steps - Independent 50 ms owner history, the two-second status watcher, complete before-and-after process families, listening ports, deciding terminal pictures and the five message observations.
- K1 - Confirmed permanent wait, browser survival tied to this case, automatic port and place still held at 14 minutes and returned at the first check after 15 minutes.
- K2 - B definitely waiting before interruption, A continuously untouched and B never starting later.
- K3-K4 - Confirmed death of the draining holder, no delayed START, and timed recovery without an excessive wait. Both status forms are requested, but their required results are not enforced.
- K5-K8 - All three ticking processes alive before interruption, B genuinely queued, strict final-tick-before-release ordering and admission only after release.
- K5 repeat - The distinct Git Bash delivery behaviour.
- K6 - Evidence that the stubborn processes ignored the ordinary interruption and were subsequently force-stopped.
- K7 - Two delivered presses within a second, the separate Ctrl-Break route and absence of competing shutdowns.
- K8 - The actual exit, Windows prompt and any missing final response.
- K9 - The complete order of paused registration, interruption, command termination and build admission.
- K10-K11 - Actual workload running at interruption, worker termination before release, a queued job's admission and, for K11, silent preview ports.
- K12 - The bare run's wait behind B, its actual start after B releases, and whether the lock becomes reclaimable while a worker survives.
- K13 - Continuous eight-place ceiling and actual return time.
- K14 - The real host background-task stop and absence of subsequent ticks.
- Every interrupted running command - The conditional retained-lock and plain-release recovery sequence.

COPY AND PATH CHECK

The intended A and B assignments are correct. No K step requires C. The shared helper sets the lock, booking record and heavy history under the selected disposable case. I found no direct use of the real scheduler paths in the K script or its launch helpers. The full unit suite does contain tests that create their own separate temporary records outside the case folder.

The K9 pause pattern, the drain marker, the abandoned-lock messages and the browser-place status wording match the current code. The larger problem is whether the script observes them at the right time.

Rulings: none this session.
Checks: read-only review. No scripts, tests or project commands run. No files changed.

NOT READY