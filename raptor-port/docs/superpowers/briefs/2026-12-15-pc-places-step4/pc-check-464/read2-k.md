Chat 464 - Second read of the rewritten K1-K14 check

The rewrite is substantially better, but I would not run the block yet. There are still ways to report a pass without proving the required behaviour. There are also cases where a failed observation leaves the work running.

I read the rewritten files, the first review, the writer's notes, the plan, the shared helpers, the scheduler and the earlier PC evidence. I checked the installed worker paths and the available folders. I ran no scripts, tests or project commands. I changed no files.

Line references below use K for step-k.mjs and H for helpers-k.mjs, both in the rewritten 464 folder.

1. RECHECK OF ALL 24 EARLIER FINDINGS

1. FIXED. K70-87, H52-90, 518-527.
The lock watcher runs independently. It records both sides of disappearance and rejects uncertain timing.

2. FIXED. K43-65, 259-276.
All three ticking processes must start, advance and produce positive final ticks. Equal or uncertain timing cannot pass.

3. FIXED. H352-365, 427-445, 616-645.
Required waits now have deadlines and missing evidence stops the case. Cleanup after such a stop remains a separate problem.

4. STILL BROKEN. H674-710, K375-421, 423-440.
Windows acceptance and wrapper receipt are checked. For K12 and K13, an unrelated failure of the actual runner can still qualify as an interruption.

5. FIXED. H325-333, 625-645, 227-235.
Attempts have fresh folders. Process creation times and held Windows handles protect against stale process numbers.

6. FIXED. H252-308, 640-645.
The close targets the attached console's window. It no longer searches arbitrary ancestor windows.

7. STILL BROKEN. K93-109, H578-580.
K1 now waits for HANG and the picture and records the booking. It prints the expiry appointments without arranging either observation.

8. FIXED. K110-138.
A must be running, B must report waiting, and B's cancellation is checked again after A finishes.

9. FIXED BUT BROKE SOMETHING ELSE. K165-194.
The drain and abandoned-lock checks are much better. The replacement recovery timing can wrongly blame a dead lock for unrelated startup delays.

10. FIXED BUT BROKE SOMETHING ELSE. H714-755.
The repeat now uses genuine interactive Git Bash. It substitutes the time the person was asked to press for the actual press time.

11. STILL BROKEN. H287-294, 702-706, K285-290.
Two requests and two wrapper receipts are required. These do not prove that the protected launcher handled both, or that only one shutdown occurred.

12. FIXED. H295-308, 686-701.
An outside observer retains the exit and records whether the window disappeared before another picture could be taken. Prompt evidence remains limited by sampling.

13. FIXED BUT BROKE SOMETHING ELSE. K294-315.
The build is now queued during the pause and actual registration is sought. The script still cannot distinguish a missed registration observation from every possible bad registration sequence.

14. STILL BROKEN. K342-357, H666-683.
The clocks now start from a meaningful process birth. The workload check can precede the actual press by enough time for that workload to change.

15. STILL BROKEN. H137-193, 457-487.
The observer excludes itself and retains observed ancestry. It can still lose a descendant when an intermediate parent starts and exits between observations.

16. STILL BROKEN. K325-340, 358-370.
Known process exits are recorded independently. A failed press confirmation can bypass the entire survivor assessment. Unobserved descendants remain a false-pass risk.

17. FIXED BUT BROKE SOMETHING ELSE. K373-400.
The bare run must actually wait and acquire ownership. The 60-second clock uses the lock's creation time, which can precede active admission.

18. FIXED. H684-696, K395-396, 430-431.
The script tells the operator how to answer a batch prompt and requires separate runner and shell termination. It needs a person available if that prompt appears.

19. STILL BROKEN. K423-440, H69-73.
A positive booking and running worker are required. The return measurement can miss an earlier zero or accept a temporary zero. The eight-place check is sampled.

20. FIXED BUT BROKE SOMETHING ELSE. K445-503.
The host now performs the real stop. The task being stopped is an extra waiting wrapper around a detached launcher, and the script does not independently establish the host's actual stop action.

21. STILL BROKEN. K212-249, H686-709.
The recovery sequence exists. Several failures can prevent it from running even when the retained-lock message was printed.

22. FIXED. H389-415, 648-665, K22-27, 244-249.
Complete messages are retained. Release and refusal are distinguished. Human assessment of the advice remains necessary.

23. STILL BROKEN. H530-596, K511-545.
The batch stops on failure and attempts cleanup checks. It does not guarantee that an unfinished command has stopped, or prevent a separately started case from overlapping it.

24. FIXED. K252-293, 532-543.
The protected launcher must exit 130. The earlier native Windows exit is retained separately. Ctrl-Break gets its own proof.

2. FINDINGS IN THE REWRITE

A. All console steps - The new launch route has not been proved on this PC.

Lines H609-616. Shared trial helper 129-134.

Confidence - possible.

The earlier successful console launch explicitly supplied the PowerShell execution-policy option. The rewrite omits it when opening the same runner file.

If this PC refuses that file under its normal policy, the console opens and closes without starting the wrapper. The script waits up to 30 seconds for a child that never existed.

The earlier successful run does not establish that this changed route works.

Smallest fix - Preserve the previously proved runner invocation, or establish that the ordinary invocation is permitted before relying on it. Capture the console startup failure separately.

B. All interrupted steps - A failed observation can leave a real job running.

Lines H417-424, 530-596, 666-679. K93-100, 342-357, 511-525.

Confidence - sure.

The deadline stops waiting for a job. It does not stop the job.

For example, K1 launches a walk designed to run forever. If the picture check, console attachment or press fails, the ending procedure waits for clearance and eventually stops monitoring. The walk can remain alive with its browser, preview and booking.

The same applies to a full unit run when its workload check fails before the press.

This is particularly important because the instructions say to use the manual fallback after a failed proof.

Smallest fix - Keep the independent observer running until every verified case process and listener has ended. If automatic interruption is unavailable, explicitly require the operator to close the identified trial window and confirm clearance before ending the attempt. Preserve the failed result.

C. All steps - The process family can still lose an orphan.

Lines H139-168, 175-193, 457-487. K325-339.

Confidence - sure that the gap exists, possible that it affects a particular run.

The observer discovers parent-child relationships from repeated complete process lists. There is at least a 160 ms sleep between queries, plus the time to collect and convert the entire list.

A short-lived intermediate process can start a child and disappear between two queries. The surviving child's parent number is then unknown. It never becomes part of the tracked family.

This matters most for browsers and workers whose command lines do not themselves name the trial folders.

The final clearance check can also miss the same child.

Smallest fix - Add independent Windows process-start and process-end observations covering the complete attempt. Reconcile them with the existing snapshots. At minimum, classify new unexplained browser and worker processes as inconclusive until their origin is established.

D. All steps - A slow or failed observer can conceal the cleanup state.

Lines H446-455, 489-515, 556-596.

Confidence - sure.

Once an observer reports an error, the repeating listener and status checks stop starting. The ending procedure nevertheless requests newer listener results.

Those results cannot arrive after the repeating check has stopped. The cleanup check times out without establishing what remains.

A status command taking just over two seconds also triggers this path, even though its individual deadline is 12 seconds.

Smallest fix - Keep the cleanup observers independent of the case failure flag. Record a missed interval as an evidence gap and obtain a fresh final census, listener list and status even after another observer fails.

E. K1 - The two required expiry observations can be missed.

Lines K102-108, H578-580. Closing script lines 126-140.

Confidence - sure.

K1 prints the appointments at 14 minutes and 15 minutes 30 seconds after the last refresh. Nothing in K1 schedules them.

I also checked the rewritten closing script. It takes the early observation only if it starts before the appointment. Otherwise it can accept an old retained record as evidence.

An expired booking can remain in the record until status or another booking causes cleanup. Finding that old record much later does not prove that a check at 14 minutes would have retained it.

The closing script also calculates its early appointment from the close time instead of the last refresh.

Smallest fix - Arrange the two timed observations when K1 closes, using the confirmed last refresh. Save their complete status results, matching booking identity, place and automatic port. A missed appointment must remain an evidence gap.

F. K1 - The clearance exception is too broad.

Lines H578-580. K103-106.

Confidence - sure.

The ending procedure allows every remaining booking and port for K1. It does not limit the exception to the one expected retained booking.

An extra leaked reservation could therefore pass the ending check.

Smallest fix - Allow exactly the recorded K1 booking and its automatic port. Reject every other remaining booking or reservation.

G. K3-K4 - The recovery clock can produce a false fault.

Lines K151-161, 181-192.

Confidence - likely on a loaded PC.

The script allows five seconds from launching the next walk, build or heavy command to admission.

That includes starting Windows processes, loading npm, reading the branch and measuring CPU availability. The scheduler itself can spend three seconds measuring CPU before a browser booking.

A slow startup can exceed five seconds even when the abandoned lock was ignored immediately.

Smallest fix - Measure from the actual admission request or first scheduler response. Keep the total elapsed time separately. If the cause of a long delay cannot be established, mark it inconclusive.

H. K3-K4 - The original walk finishing normally is incompletely established.

Lines K166-180.

Confidence - possible.

The script requires a successful exit, a finish request and a browser-close event. It does not compare their order or check that the walk stayed open for the intended 35 seconds.

An early browser closure followed by a later finish request would satisfy those individual event checks if the walk returned success.

Smallest fix - Require the opening, picture, 35-second interval, finish request and browser closure in order, with the original booking retained through the drain interruption.

I. K5 Git Bash - The recorded interruption time is invented.

Lines H744-755. K270-276.

Confidence - sure.

The script records the moment it tells the person to press Ctrl-C and returns that as the press time.

The actual press could be many seconds later.

The separate Bash interrupt record is collected but used only to establish that it happened after the instruction. A shell trap can also be delayed until the foreground command finishes.

Smallest fix - Record the operator instruction, actual terminal interrupt evidence and launcher exit separately. Use the observed interruption interval for ordering. Do not use the instruction time as the press time.

J. K6 - The check can fail a successful forced stop.

Lines K277-282. Shared tick helper 19-20.

Confidence - likely.

Each stubborn process must write its ignored-signal event before it is killed.

Windows sends the interruption to the console processes concurrently. The scheduler can forcibly terminate one of the processes before its JavaScript signal handler gets time to write that event.

The tree may therefore have been correctly force-stopped while the check reports missing evidence.

Smallest fix - Require evidence that the stubborn handlers were installed before the press. Record which handlers actually ran and independently establish the forced termination. Treat a missing individual receipt as uncertain evidence.

K. K7 - The two presses do not prove two deliveries to the launcher.

Lines H287-294, 702-706. K285-290.

Confidence - sure.

The outside helper sends twice, 15 ms apart. It verifies that the process still exists and that the wrapper received two events.

The wrapper is a separate process. Its two events do not establish that the protected launcher handled both.

Counting observed stop commands is also insufficient. A short-lived stop command can disappear between process queries.

Smallest fix - Record both deliveries at the protected launcher using a disposable observer. Count shutdown attempts independently, including short-lived ones. Otherwise report only that two Windows requests were accepted.

L. K8 - The window prompt can disappear between pictures.

Lines H282-301, 688-699.

Confidence - possible.

The before picture and one picture approximately 35 ms after the request cannot reliably establish whether a short-lived Windows prompt appeared. The additional prompt picture is disabled for window closure.

The exit observation is independently protected, which is an improvement.

Smallest fix - Capture the closing window repeatedly until it disappears, or have the operator witness the closure. Distinguish no prompt observed from confirmation that no prompt appeared.

M. K9 - The pause deadline is measured from the wrong event.

Lines K296-311. Shared pause helper 7-12.

Confidence - possible.

The 15-second pause begins when the registration write is intercepted. The script calculates its latest press from the ticking command's START, which can occur later.

The final check verifies that registration is still paused before authorising the press. Windows then has additional time to deliver it. The pause could end in that gap.

The later observation that the numeric registration was first seen after the press does not prove the write itself happened afterwards.

Smallest fix - Timestamp the actual beginning and end of the pause in the disposable preload. Require the confirmed Windows press to fall strictly inside that interval.

N. K9 and retained-lock cases - Recovery starts too late.

Lines K212-243, 294-315. H686-709.

Confidence - sure.

The recovery branch runs only after the press helper finishes, the launcher exit is observed, the signal receipts are checked and the process list is refreshed.

A retained command can finish before the live release challenge begins.

More importantly, if one press confirmation fails, the recovery branch is never entered, even when the retained-lock warning was already printed.

Smallest fix - Watch for the warning independently while the press is in progress. Begin the live verification and queued-build observation immediately. Perform the subsequent plain release after confirmed death even when the press result is otherwise inconclusive.

O. K10-K12 - The planned stage can change before the press.

Lines K318-324, 348-357, 391-395. H666-683.

Confidence - sure.

The workload is checked before the helper is allowed to send the press. The helper can then wait for the scheduled time and take a window picture before sending.

A worker or browser seen during the check may have exited before the press. Another worker could replace it.

On a changing full test run, this also creates the opposite problem. A new console member that starts after the allowed process list was captured can cause the helper to refuse the press.

Smallest fix - Establish which workers were alive at the recorded press time from their creation and exit times. For K11, require the matching preview listener at that moment. Revalidate the console membership immediately before sending.

P. K10-K12 - Survivor checks can be skipped when the interruption goes wrong.

Lines K353-370, 394-421.

Confidence - sure.

The attempt to preserve worker evidence begins after the press helper returns successfully.

If the helper throws because the target did not exit, a signal receipt was missing or a prompt remained unanswered, the case jumps directly to the general ending procedure.

The worker assessment at release and ten seconds later is then skipped. This is precisely when it may matter most.

Smallest fix - Start the survivor assessment independently before authorising the press. Complete it whenever a release or reclaimable state is observed, regardless of the press helper's result.

Q. K12 - The 60-second clock can start before actual admission.

Lines K381-394. Scheduler lock creation and handover lines 147-149 and 337-368 in gatelock.mjs.

Confidence - sure.

The recorded start time is written when the lock is created. The scheduler then drains existing work and removes the drain marker.

The rewrite correctly waits for the active owner and first worker, but calculates the press appointment from the earlier creation time.

Smallest fix - Use the confirmed transition to active ownership, or the first confirmed worker if that is the agreed starting point. Retain the creation time separately.

R. K12-K13 - A failing runner can masquerade as a successful interruption.

Lines H695-706. K395-396, 430-440.

Confidence - possible.

The console wrapper must receive the signal and the outer command must exit nonzero. The actual test runner's exit is printed without being classified.

A test runner that fails independently around the same moment can satisfy those checks.

Smallest fix - Compare the runner's exit time, exit reason and final output with the confirmed press. Reject an earlier failure or natural completion. Preserve uncertain cases as inconclusive.

S. K13 - The recorded return can be temporary or late.

Lines K425-440. H69-73, 522-526.

Confidence - sure.

The script selects the first two-second status result started after the press with zero browser-test places.

It does not use the faster booking observations to establish the first return. It also does not reject a later reappearance before final cleanup.

The peak combines two sources, but both are sampled. A short-lived excess booking can still escape detection.

Smallest fix - Follow the identified booking through all recorded changes. Record the earliest confirmed disappearance and the next confirming status. Reject reappearance and explicitly report the observation resolution for the ceiling.

T. K14 - The stopped task is an additional wrapper.

Lines K445-463, 468-502. Shared trial helper 147-155.

Confidence - sure about the extra process, possible that it changes the host's stop behaviour.

The host starts a task which launches another command detached and then waits for it.

The observed stop time is the waiting wrapper's exit. The script accepts any nonzero exit of that wrapper without independent evidence of which host task was stopped.

Depending on how the host stops background work, this may exercise a different process arrangement from directly running the protected command as the background task.

Smallest fix - Have the host run the protected command itself as the background task with the disposable settings. Keep the observer outside it. Record the host task identity and actual stop action alongside the observed process exits.

U. K14 - The recovery attempt can hide the initial lock state.

Lines K483-495.

Confidence - sure.

After the host stop, the script waits two seconds and then allows up to 70 seconds for the entire background family to end before checking the abandoned lock.

If the launcher survives briefly, the lock might have been live or reclaimable while other work continued. The later status cannot establish that earlier state.

Smallest fix - Record status immediately after the observed host stop and throughout any surviving work. Delay the recovery command until the family is clear, preserving the earlier readings.

V. All steps - One active case is a convention, not an enforced reservation.

Lines H530-570. K528-545.

Confidence - sure.

One invocation runs its cases sequentially, and a failed case stops that invocation.

Two independently started invocations can both perform their initial clearance checks before either has launched its workload. Neither reserves the shared trial area.

The older E and H5 case folders also still contain abandoned owner records. The clearance check compares their process numbers without creation-time evidence. A reused number can falsely block a new attempt.

Smallest fix - Add one exclusive trial-wide reservation outside the individual case folders, with a verified live owner. Retain it through cleanup. Treat old process numbers as uncertain until their identities have been checked.

W. All steps - Some startup failures never reach RESULT.

Lines K511-526, 536-547. H325-333. Shared trial helper 147-155.

Confidence - sure.

The new trial is constructed before the result-catching block. A wrong working directory or failed folder creation therefore reaches the outer error handler without producing the promised result.

The detached launch helper also has no process-start error listener. A failed detached launch can terminate the driver unexpectedly.

Smallest fix - Include trial construction and detached startup errors in the reporting path. Emit a result to the calling terminal even when the evidence directory could not be created.

3. MESSAGE, COPY AND PATH CHECK

I found the intended A and B assignments correct. None of these steps requires C.

The rewritten 464 folder contains the shared helper files it references. The Git Bash executables exist. The installed Vitest worker files and Playwright worker entry agree with the rewritten filters. The earlier H4 run also confirms the browser executable name used by the filter.

The following expected wording agrees with the scheduler's current code.

- Heavy waiting behind the named owner.
- The message about waiting for browsers and light jobs.
- The light-job and build waiting messages.
- The one-place grant and automatic port.
- The warning that a dead heavy hold is being ignored.
- The abandoned-lock recovery message.
- The successful command release.
- The retained-lock warning.
- Plain release refusing a running command and succeeding after death.

The new checks retain the complete wording and distinguish refusal from release.

I found no direct use of the real scheduler lock, booking record or heavy history in the K driver. The selected paths are checked and passed through to the disposable commands. The full unit run does include tests that create their own separate temporary records outside the individual case folder.

The rewrite does not itself establish that the real paths remained unchanged. That is the planned final reconciliation.

4. PLAN EXPECTATIONS NOT FULLY OBSERVED

- Every step - Complete process ancestry across short-lived intermediate processes.
- Every step - A deciding terminal picture for every participating command, including queued commands and recovery commands.
- Every step - The five message observations for every command, especially whether the advice is usable.
- Every step - Verified clearance after an observation or delivery failure.
- K1 - The actual 14-minute and 15-minute-30-second observations from the last refresh.
- K1 - Exactly one deliberately retained booking and port.
- K3-K4 - The original walk remaining open for its full intended duration.
- K5 Git Bash - The actual press time.
- K6 - Independent proof of the forced stop, including processes killed before logging their ignored signal.
- K7 - Both deliveries reaching the protected launcher and exactly one shutdown.
- K8 - Reliable observation of a transient Windows prompt.
- K9 - The exact beginning and end of the registration pause relative to delivery.
- K10-K12 - The required workload alive at the actual press, with complete survivor evidence even on a failed interruption.
- K12 - Sixty seconds from active admission.
- K13 - The earliest stable return of the identified booking and a continuous eight-place ceiling.
- K14 - The host's actual stop action, the immediate lock state and the direct background-command arrangement.
- Every applicable interrupted command - The retained-lock recovery sequence when another observation has already failed.

5. REALISTIC TIME AND HUMAN ACTIONS

These are planning estimates from the code and earlier PC evidence. The rewritten scripts have never run, so exact measured durations are unavailable.

The earlier PC evidence shows builds taking about seven seconds, the browser-pair banner appearing about nine seconds after launch, and browser processes appearing about eleven seconds after launch. A loaded PC can take longer.

The estimates below include ordinary observer and console startup. They assume the relevant press proof has already passed.

Step           Expected time       Human action

K1             10-25 seconds       None normally. Arrange the two later expiry observations.
K2             48-60 seconds       None normally.
K3             55-80 seconds       None normally.
K4             55-80 seconds       None normally.
K5             10-20 seconds       None normally.
K5 Git Bash    10-40 seconds       Capture the window and press Ctrl-C once when asked.
K6             10-25 seconds       None normally.
K7             10-25 seconds       None normally.
K7 Ctrl-Break  10-25 seconds       None normally.
K8             10-25 seconds       Watch for a Windows prompt or disappearing message.
K9             25-45 seconds       None normally.
K10            75-95 seconds       None normally.
K11            60-80 seconds       None normally.
K12            125-165 seconds     Answer a batch termination prompt if shown.
K13            20-60 seconds       Answer a batch termination prompt if shown.
K14            20-90 seconds       Host starts the separate task and stops it by task ID when asked.

Additional time and intervention:

- P0 proofs take approximately 8-20 seconds each. A single combined invocation normally needs three proofs. Running each step separately repeats the applicable proof.
- K1 requires observations at 14 minutes and 15 minutes 30 seconds after the last refresh. Those should overlap subsequent work.
- K5 Git Bash allows 30 seconds for the operator's response.
- K12 includes a 40-second initial hold and the scheduler's 30-second retry interval. Its actual start will commonly be around 60 seconds after the initial attempt.
- K13 can wait another 16 minutes for booking expiry.
- K14 allows two minutes to start the host task and 35 seconds to perform the requested stop.
- A retained-lock branch can add a further 90 seconds of waiting, plus a build.
- A failed proof requires manual fallback. The rewrite does not provide a complete manual mode for the affected steps.
- A failed press or an unfinished case requires the operator to establish that the identified trial work has ended before proceeding.
- The host must inspect the deciding pictures and judge the messages and their advice.

Allow approximately 12-20 minutes for a successful combined block, excluding delayed expiry, retries, retained-lock recovery and manual fallback. The original 18-minute allowance remains plausible for a clean run.

The most important corrections before running are the incomplete process tracking, cleanup after failures, K1's expiry appointments, the actual press-time evidence and the recovery path when an interruption fails.

Rulings: none this session.
Checks: read-only review. Nothing executed or changed.

NOT READY