READ-ONLY REVIEW - D1, D1b, D2, W1, W3 and W4

I found several ways this script could report a good result when the scheduler had behaved incorrectly. Two cases also run a different experiment from the one specified.

I read the script, all nine named helpers, the plan, the earlier results and the scheduler code. I ran no scripts, tests, npm or Node commands. No files changed.

Line numbers below refer to step-dw.mjs unless another file is named.

FINDINGS

1. All steps - timeouts silently accepted
Lines 20, 25, 36, 53, 63, 69, 95, 104, 116, 119. trial.mjs 116-120.
Confidence - sure.

Every timed wait returns null on timeout. The script ignores every return value. A failed browser launch can therefore be followed by a heavy check, and a missing drain can be followed by tests supposedly conducted during that drain. Some later operations will crash, others will produce plausible results.

Smallest fix - Require every wait to succeed. Stop that case with an explicit failed prerequisite if it times out or the expected process exits first.

2. All steps - a failed experiment can still finish successfully
Lines 39-48, 56-58, 65-73, 85-90, 100-109, 123-130.
Confidence - sure.

The script writes observations, including explicit overlap faults, without failing the overall run. Several exit codes are discarded altogether. Missing wait messages, unexpected successful launches and failed builds can all accompany an overall successful exit.

Smallest fix - Record a separate PASS, FAIL or INCONCLUSIVE for each required observation. Return an unsuccessful overall exit for any failure or incomplete observation. Keep the original evidence for the host to inspect.

3. All steps - old evidence can decide a new run
Lines 7-10, 17-18, 36-46, 56-58, 67-73, 88-89, 125. trial.mjs 36-39, 45-59.
Confidence - sure on a repeat.

The same case folders and logs are reused and appended to. The first matching heavy start, light ending or browser opening can belong to a previous attempt. D1 can even pass its heavy-start wait immediately using yesterday's event. Old successful history can obscure a failed walk.

Smallest fix - Give every attempt a fresh disposable folder, retaining the earlier evidence. Alternatively, reject an existing case folder before starting and require a distinct attempt name.

4. All steps - the required observers are absent
Lines 2, 14-130. trial.mjs 74-102.
Confidence - sure.

There is no two-second status watcher, 50 ms owner watcher, before-and-after process census or listener check. Census is imported but never called. The occasional status reads cannot establish what happened between them.

The existing census helper also matches command-line text rather than retaining complete process families. It can miss a surviving child whose command no longer contains the rehearsal path, include an unrelated Playwright browser, and include its own PowerShell observer.

Smallest fix - Start the required observers before each case. Track descendants by parent, process number and creation time, retain them after their parent exits, exclude the observer by its own identity and compare listeners with the baseline. Do not advance while unexplained rehearsal processes remain.

5. D1 - the occupied guard test is entirely absent
Lines 28-38.
Confidence - sure.

The actual build and unit commands exercise the scheduler's waiting behaviour. They do not exercise the push guard. Nothing sends the four occupied commands to the guard.

The guard really does have the planned refusal wording and permits the status and exclusive-launcher routes.

Smallest fix - Repeat G1's JSON-input method from A while B holds D1's disposable lock. Save the output and exit code for all four commands. Require refusal for the build and unit file and permission for status and the exclusive launcher.

6. D1 - the overlap verdict omits the old build
Lines 9-12, 21-25, 39-48.
Confidence - sure.

The old build could still be running when the heavy check starts and the script would print "after both". It compares only the walk and light job. It prints the build's last log line separately, without comparing times. The first-tick reader is defined but never used.

The fallback for a missing light ending also converts '0' into a date instead of reporting missing evidence.

Smallest fix - Require successful completion and valid timestamps for all three original jobs. Compare the actual first heavy tick with the last browser closure, light ending and recorded build ending. Confirm that the build was admitted before the heavy request.

7. D1 - the new jobs' admission times are not checked
Lines 28-38, 47.
Confidence - sure.

A new job can print one correct waiting message, start during the heavy run, finish successfully and receive an entirely innocent-looking summary. The script never compares its actual admission with the heavy release.

The status and finish-estimate checks also follow three sequential commands, including a typecheck. On a loaded PC, that can miss the intended early drain observation. The estimate counts from lock acquisition. With this staged walk, it can legitimately be overdue by the time the heavy work starts.

Smallest fix - Capture both status forms immediately during drain and again during execution. Record the three jobs' actual booking times from their records and the release time independently. Require all three admissions after release. Run the no-place commands during the active hold and verify that they add no booking.

8. D1b - the claimed reverse order is assumed
Lines 52-58.
Confidence - sure.

The script prints "walk ended first" regardless of the two ending times. It waits two seconds after launching the light job without establishing that the job obtained a place. It also does not establish that the heavy request was draining while both jobs were present.

A heavy check starting when neither original booking remains would satisfy its final comparison.

Smallest fix - Confirm both bookings and the draining owner before either ends. Require walk closure before light ending before heavy start. Capture the intermediate state with only the light job remaining. Repeat the waiting-job checks required by the plan's "same with the walk ending first".

9. D2 - neither experiment proves the heavy request arrived in time
Lines 62-73. walk.mjs 70, 107-108.
Confidence - sure about the missing check, possible timing failure.

The four-second delay normally leaves about eight seconds before the second opening. It never confirms that the heavy launcher has acquired the draining lock before that opening.

For the refusal case, the script records a broad error match and the heavy exit. It does not check the one-second delay, the exact refusal, the returned place or the heavy start time.

For reuse, it accepts any last closure. A failed replacement with only the first browser closed can still produce "after the walk ended". An empty closure list also makes that comparison succeed.

Smallest fix - Require the current heavy owner and drain before the second request. Check the exact refusal and elapsed time in the first experiment. In the second, require first closure, replacement opening and replacement closure in order, a clean exit and heavy start afterwards.

10. W1 - the five-browser group's ending is calculated incorrectly
Lines 88-89.
Confidence - sure.

This is a direct false pass. The script takes the earliest individual browser closure across both groups. Four browsers in that same group could still be open when the third walk starts and the script would say it opened after a group ended.

The third walk's OPEN event is also late evidence. It occurs after browser launch, navigation and sign-in. Its booking could have been granted too early while its picture still arrives after a legitimate closure.

Smallest fix - Require five confirmed closures per original group. Find the earlier of the two groups' final closures and compare the third group's actual booking time against the released capacity. Verify that all three places were granted together.

11. W1 - the advertised observation times are unreliable
Lines 77-87.
Confidence - sure.

The first two commands are launched consecutively without the common start specified in the plan. The +15 and +20 timings drift by the duration of the earlier status read. More importantly, the supposed +30 status waits for the build to finish and then another five seconds.

That status cannot show the build occupying its light place. A build delayed until after the original walks end could still be described as running beside them.

Smallest fix - Use a shared start time and schedule observations against it. Keep the build running asynchronously. Capture status while its booking exists and independently at +30 seconds. Confirm the two initial grants and the third walk's lack of any partial booking.

12. W3a - the direct launch is the wrong experiment
Lines 94-101. trial.mjs 67-68. walk.mjs 30-39, 54-61.
Confidence - sure.

The plan requires the real sn-cover launch using B1's recipe. This script substitutes the generic direct browser stand-in. It sets no preview URL, so the direct browser can photograph about:blank and finish successfully.

That does exercise part of the booking route, but it cannot establish that the actual sn-cover route waits and subsequently serves the intended application.

Smallest fix - Use B1's actual sn-cover command, desktop selection, reservation and served preview. Verify its waiting message, eventual booking, application picture and cleanup.

13. W3a and W3b - capacity and refusals are weakly established
Lines 94-102.
Confidence - sure.

The twelve-place test waits for a grant message and another three seconds without confirming that the real browser opened or remained open. The build is awaited before starting the unit file. A slow build can leave the unit file starting after the full booking ends.

The invalid-peak checks merely print an exit, any matching error and whether OPEN appeared. A browser launched uncounted but failing before sign-in would also have no OPEN line.

Smallest fix - Establish the live twelve-place booking and real browser first. Start both light commands while it remains held and verify overlap. For peaks 13 and 0, require the exact range refusal, unsuccessful exit, no booking and no browser process.

14. W3c - the minute reminder cannot normally be observed
Lines 103-109.
Confidence - sure.

The four light jobs last 75, 80, 85 and 90 seconds. The fifth starts after 70 seconds. It normally waits approximately five seconds, possibly less once the unit runner has started.

The scheduler repeats its waiting message after 60 seconds. This experiment cannot demonstrate that reminder. It also never confirms that all four original jobs obtained places.

Smallest fix - Start the fifth immediately after confirming four simultaneous light bookings. Keep the first four durations. Record the initial wait, the minute reminder, the named holders and the fifth booking after the first release.

The combined plan's wording about starting as one ends conflicts with its reminder expectation. The original S12d scenario resolves this by observing the wait for a full minute.

15. W4d - the wrong process loses the declared peak
Lines 112-115. walk.mjs 109-112. pc-places.mjs 822-825, 868-875.
Confidence - sure.

This case will normally allow the child.

The parent always books two places. Only the child's environment loses WALK_BROWSERS. The scheduler recognises the inherited group before reading the child's declared peak. The parent therefore still has a spare place to give it.

Smallest fix - Unset WALK_BROWSERS on the parent for W4d, leaving the inherited group connection intact. Confirm the parent booked one place before requesting the child. Require the specific combined-peak refusal.

16. W4 - detached heavy launchers can overlap subsequent cases
Lines 117-126. trial.mjs 146-155.
Confidence - sure.

Every W4 heavy launcher is detached and forgotten. The script saves its process number but never uses it.

In W4a, W4b and W4d, the three-second heavy command can still be running when the next case begins. In W4c, it can wake up about fifteen minutes later and start during a completely different case or script. The different disposable locks cannot protect against that overlap.

The detached helper also records no launcher exit code.

Smallest fix - Use the ordinary awaited heavy helper for a, b and d. For c, explicitly coordinate the expiry observation with Z1 and prevent its queued heavy command from starting during another case. Confirm the launcher has ended, its lock is gone and no rehearsal descendant survives before advancing.

17. W4c - the forced stop is insufficiently verified and can leave the script hanging
Lines 118-123. walk.mjs 45-48, 91-92, 112-115. trial.mjs 121.
Confidence - sure about the missing safeguards, possible wrong stop.

The child OPEN line precedes its completed picture. The script extracts a process number from combined output, takes another status reading and then forcibly stops that number without verifying its current parent, creation time or command.

If the wait timed out, the number is absent, the child already exited or the stop failed, the script still awaits the parent. A surviving child deliberately hangs forever, so its parent can wait forever too.

The child is attached, but the individual Windows process stop does not require detachment. It targets one process and does not send a console press or stop the whole tree.

Smallest fix - Require the child's completed picture and live browser. Immediately verify that the process belongs to this parent and this case before stopping it. Require a successful stop and confirmed child exit within a deadline. Check for surviving browsers independently.

18. W4 - the parent can hide a failure in the scheduler's own handling
Lines 114-125. walk.mjs 113-118.
Confidence - sure.

The stand-in sets the parent's failure code whenever the child exits unsuccessfully. A broken scheduler that accepted a failed child could therefore still produce a failed parent and no passed history line.

The parent also waits for the child to exit before asking to finish. The experiment never challenges an owner that tries to finish while its child is still operating.

Smallest fix - Preserve the normal child-failure experiment. Add a controlled variant in which the parent records the child's failure without supplying its own failure verdict, then verify that the booking itself cannot pass. Observe the booking throughout the child's lifetime.

19. W4a - the required application identity check is missing
Lines 115-126.
Confidence - sure.

There is no fetch of the served index, no comparison with A's built application and no check that the preview stops answering afterwards. A child photographing the wrong build could satisfy the current summary.

Smallest fix - Fetch the index from the recorded parent port while the child is open, compare the application bundle names with A's build, verify both browser addresses and repeat the connection check after shutdown.

20. All steps - output matching can misidentify the evidence
Lines 6, 20, 47, 53, 63, 66, 69, 73, 83, 86-87, 95, 101-104, 116, 119-125. trial.mjs 48-56.
Confidence - possible.

The helper splits each received chunk independently. A single printed line arriving in two chunks becomes two separate entries. This can lose a wait message, a browser opening or part of the child process number.

Several searches also accept generic words such as Error, Retry, waiting or GRANTED. Those do not establish the expected reason.

Smallest fix - Buffer incomplete lines separately for standard output and error. Match complete messages for the expected job, process, reason and place count. Preserve the full original transcript.

MESSAGE AND PATH CHECK

The scheduler contains the planned drain message, live-heavy waiting wording, release message, grant wording, capacity wording, both browser refusal messages and the uncertain-shutdown warning. The guard contains the planned occupied-lock refusal.

The exact invalid-peak message is "WALK_BROWSERS must be 1-12".

The script's main problem is that it seldom requires these specific messages before accepting the observation.

The A and B working directories and disposable lock, record and heavy-history settings are correct in the supplied helper. I found no command in these six steps deliberately selecting C or the real lock or record paths. W2 is correctly absent.

The only intended forced stop is W4c. None of these steps calls the console-press or window-close helpers.

PLAN EXPECTATIONS NOT OBSERVED

Some individual timestamps and histories are saved and could be checked manually afterwards. The following observations are either absent or cannot reliably be reconstructed from the evidence this script collects.

- Common preparation - continuous status and owner observations, deciding terminal screenshots, process families before and after, listener changes, and proof that only one case remains active.
- D1 - all four occupied guard replies, the complete five-stage sequence, confirmed old-build admission and ending against the first heavy tick, no-place commands remaining unbooked, and independent release-to-admission ordering for each new job.
- D1b - both original bookings present during drain, the walk genuinely ending first, the light-only interval and the repeated waiting-job behaviour.
- D2 - confirmed heavy arrival before each second request, timely return of the refused booking, and proof that reuse involved a successful replacement browser under the original booking.
- W1 - synchronised starts, the true +30 reading, the live build count, continuous absence of a partial third booking, and the three-place grant following a complete five-place release.
- W3a - the real sn-cover route at full capacity and confirmed simultaneous operation of both light jobs beside the twelve-place booking.
- W3b - independent proof that neither invalid request launched an uncounted browser.
- W3c - four confirmed simultaneous light holders, the minute reminder and the fifth job's precise admission after a release.
- W4a-d - one unchanged booking and port throughout, no third place, the child's opening while the heavy launcher is actually draining, and confirmed heavy completion before another case.
- W4a - served bundle identity and preview shutdown.
- W4b - scheduler-enforced failure independent of the parent's forced failure code.
- W4c - verified child identity, completed picture before the stop, confirmed browser shutdown and controlled expiry without overlapping later work. The fifteen-minute expiry itself is correctly assigned to Z1.
- W4d - refusal caused by an undeclared combined peak.

Rulings: none this session.

NOT READY