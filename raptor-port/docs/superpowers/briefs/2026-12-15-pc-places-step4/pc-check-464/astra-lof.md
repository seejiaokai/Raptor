NOT READY. I found several ways this script could report the wrong result, including a false pass on the most important lock test.

I read the script, its helpers, the scheduler code, the older copy C, the plan and the earlier run records. I ran no scripts or tests and changed no files.

Line numbers below refer to step-lof.mjs unless otherwise stated.

FINDINGS

1. L2, lines 38-46 - sure

The builds meant to catch a gap between the two commands start too late. The script waits for the first command to END, then launches six builds over about three seconds. The second command may already have started.

A lock briefly released between commands could escape detection.

Smallest fix - schedule the builds from the first START timestamp, every half second from +27 through +33 seconds. Do not wait for the first END.

2. L2, lines 47-53 - sure

The script reads the event list before waiting for the walk and second heavy command to finish. It then searches that old list for their starts.

A correctly waiting walk and second heavy will normally be missing from that list. Both can be reported as starting too early.

Smallest fix - read the event list again after all the waiting commands finish. Treat missing events as missing evidence, separately from early starts.

3. L2, lines 42 and 51-53 - sure

The script checks when builds FINISH, although the plan forbids them from STARTING early. A build starting five seconds before the second command ends and finishing one second afterwards passes this check.

A failed build with no completion message also escapes the timing check. The unit file gets only a check for whether it printed WAIT.

Smallest fix - compare each build and unit booking's recorded start time against the second command's last tick. Require the expected number of bookings and successful command endings. Investigate any missing booking independently.

4. L2, lines 38-40 - sure

The two-command sequence runs once through a direct launcher. Neither the Git Bash nor the PowerShell quoting route is exercised.

Smallest fix - run the quoted sequence separately through both requested shells, with separate evidence for each.

5. L2, lines 39-57 - sure

Nothing watches the lock owner continuously. The same owner could disappear and return between the two commands without detection. The real unit-and-build pair also has no mid-run status observation.

Smallest fix - start the planned 50 ms owner watcher before each sequence. Record the owner and original start time throughout, plus status during both parts of the real pair.

6. L2, lines 54-55 - sure

The failed sequence's history check counts every heavy history entry in the case, including earlier successful commands. It does not establish whether the failed sequence added one.

Smallest fix - save the history immediately before the failed sequence and compare afterwards. Also check the event list for the forbidden second command's START.

7. L1(d), lines 27-34 - likely

The launcher number appears before the launcher has finished waiting for existing work to clear. The script can therefore start the first build before the number grants membership.

It then waits for that build to finish before starting the second. A sufficiently slow first build consumes the entire 30-second hold. The second build then runs without ever facing the lock.

Smallest fix - wait for the stand-in's actual START and verify its owner. Keep it running until both builds have demonstrated their expected behaviour. Record the light count during the first build and the second build's actual admission time.

8. O1(1), lines 70-77 - sure

The script's two-minute observation is not tied to the start of the requests. It waits for the build to finish and then sleeps another 110 seconds.

It counts earlier WAIT messages without checking that the walk, unit file and install are still waiting at two minutes. A job that incorrectly entered after one minute could look satisfactory. A build that waits indefinitely blocks the release altogether.

Smallest fix - schedule observations against the original request time. Check each job's continued waiting, absence of admission and minute-by-minute messages. Put a deadline on the build.

9. O1(4), lines 78-86 - sure

The old-command case repeats the stale event-list mistake from L2. It reads the list before the waiting walk finishes, then searches that earlier copy for OPEN.

It also omits the install. The action lists three jobs, but the expected result expressly requires all four kinds to wait.

Smallest fix - include the dry-run install, await all four jobs, reread the events and compare their actual admissions with the old command's END.

10. O1(5), lines 87-92 - sure

Status is taken after both the old heavy command and the walk have finished. The script describes an accepted overlap without establishing that the heavy command started before the walk closed.

Smallest fix - require a fresh OPEN, start the old heavy asynchronously, wait for its START, capture status immediately and compare START with OPEN and CLOSED.

11. O1(6), lines 93-96 - likely

The fixed 1.5-second wait can miss the older build's booking completely.

I checked copy C. It counts only the later build phase, after the initial compilation. The new heavy command could start during that initial compilation, before any booking exists. Conversely, a short counted phase could finish before the heavy request reaches it.

Smallest fix - watch for C's actual light entry, launch B's heavy immediately when it appears and compare its first tick with the entry's end. Repeat if the window was missed.

12. F1(a) and F1(b), lines 99-104 and 151-155 - sure

Both cases use the same order. Neither follows its prescribed order.

F1(a) checks status before the build. Its walk also uses A instead of B as specified in the referenced original scenario.

F1(b) runs the walk last instead of immediately after status. It supplies unreadable JSON instead of the readable but invalid booking used in the original scenario. Those failures reach different parts of the scheduler.

Smallest fix - give each case its own prescribed order, use B for the F1(a) walk and use readable JSON containing an invalid tickets value for F1(b). Capture both ordinary and structured status.

13. F1(d), lines 112-120 - likely, high priority

The launcher being killed is not detached. The helper waits for its output pipes to close. The running timer inherits those pipes, so waiting for the launcher can also wait for the timer to finish.

That would lose the entire observation of the build being blocked while the timer is still running.

The earlier corrected heavy-run scripts already use detached launchers for this reason.

Smallest fix - use the detached background helper with output redirected to a fresh log. Verify the pause, the owner ending in "starting" and a live timer before killing only that launcher. Begin B's observations immediately after confirming the launcher itself has gone.

14. F1(d), lines 113-124 - possible, high priority

The pause wait has a timeout, but its result is ignored. The script attempts the kill even if the pause never happened. It also continues if the kill fails.

A delayed or already-finished launcher could produce the wrong experiment. In the worst case Windows could have reused its process number.

The final build wait has no deadline if forced release fails.

Smallest fix - require the current launcher's pause message and matching live identity immediately before stopping it. Abort the case on timeout or failed stop. Verify the timer's actual ending and both release outcomes before awaiting the build with a deadline.

15. F1(e), lines 126-130 - possible

The two supposedly dead process numbers are hard-coded without checking that they are unused. One could belong to a real running process. The walk could then wait for up to two hours.

Smallest fix - verify both numbers are unused immediately before creating the owner record. Give the walk and recovery command short, explicit observation deadlines.

16. F1(f), lines 133-138 - likely

The script starts PowerShell, waits half a second and assumes the owner file is exclusively open. It discards PowerShell's output and never checks whether opening the file succeeded.

On a loaded PC the requests can arrive before the file is locked. A failed open can also leave this looking like an ordinary successful waiting test.

Smallest fix - have PowerShell acknowledge a successful exclusive open, capture errors and start the three requests only after that acknowledgement. Record the actual open and close times.

17. F1(f), lines 140-148 - sure

The script creates a new subfolder inside the lock and starts a terminal there. It never verifies that the terminal remains alive through either release attempt. It checks whether the owner survived the first release attempt, but not the second.

If the plain release incorrectly removes the owner, the next heavy command can wait for hours. The one-second sleep after stopping the terminal also proves nothing about its actual exit.

Smallest fix - use the existing lock folder as the terminal's working folder, verify the terminal is alive, check the complete owner after each release attempt, await the terminal's confirmed exit and bound the recovery wait.

18. All steps, lines 28, 40, 45, 79, 88, 113 and 134 - sure

Every readiness wait ignores its timeout result. The shared helper returns null on timeout. The script proceeds as though the awaited condition happened.

Several subsequent command waits have no independent deadline.

Smallest fix - make a missed prerequisite stop that case with an inconclusive result. Give each command a reasonable deadline and preserve its evidence before proceeding.

19. All steps, lines 8 and 157, shared helper lines 36-59 - sure on reruns

Case names are reused and logs are appended. The event searches take the first matching line, including lines from an earlier attempt.

A rerun could satisfy START immediately using yesterday's event, compare the wrong timestamps and report a false pass.

Smallest fix - use a fresh case folder for every attempt, or refuse to start in a non-empty case. Preserve previous attempts separately.

20. Case boundaries, lines 11-157 - sure

There is no check for surviving processes or listening previews between cases. The preceding W4 script also starts detached heavy commands without awaiting them. W4(c)'s queued heavy could wake up 15 minutes later while this script is running another case.

The two disposable records cannot see each other.

Smallest fix - reconcile outstanding work from the preceding script before starting L1. Confirm no conflicting live work remains before every case change. Account explicitly for W4(c)'s delayed heavy command.

The shared process-list helper also matches its own PowerShell observer, as the earlier P1 and H1 records demonstrate. It can miss descendants whose command lines no longer contain the rehearsal path. Track process families and creation times, excluding the observer by identity.

21. Z1, lines 149-157 - sure

There is no Z1 implementation. The script ends after F1. Supplying Z1 as the requested step would silently run nothing.

Smallest fix - add a separate closing step covering the plan's reconciliation, and reject unknown step names.

MESSAGE AND PATH CHECK

The expected scheduler wording generally matches the code.

One correction matters in L1(b). Releasing a nonexistent lock prints the expected message but exits 0. Refreshing a nonexistent lock exits 1. Do not require both to exit 1.

O1's cross-session refusal should say "in another session" with these trial settings. Copy C does not write a manual-id line, so that conditional expectation cannot be exercised with this copy.

The ordinary case commands use the intended disposable lock, record and history paths. I found no direct operation on the real scheduler paths in this script. The disposable merge lock is correctly located inside L1.

The only deliberate process stops are F1(d)'s launcher and F1(f)'s terminal. No console-wide press or window-close helper is invoked here. The unsafe stop risk is the unchecked launcher identity in F1(d).

PLAN EXPECTATIONS NOT OBSERVED

- Common preparation - continuous two-second status records, 50 ms owner observations, terminal screenshots, reliable before-and-after process and listener checks, and complete command-by-command evidence.
- L1 - proof that the genuine holder number admits an uncounted build and that the false number actually waits behind the same live hold.
- L2 - both shell routes, uninterrupted ownership, the full gap window, every competing job's start time, unchanged failed-run history and the real pair's zero light count.
- O1 - continued waiting at two minutes, all four job types under the old running command, live reverse-overlap status, and confirmed old-build admission before the new heavy request.
- F1 - structured status for damaged records, the precise retry timing, live timer protection before and after launcher death, confirmed exclusive file access, and an intact owner after both failed release attempts.
- Z1 - both 15-minute expiries, reconciliation of every command against its bookings and history, surviving workers and listeners, late-group reruns, comparison with the original real-path listing, and the closing evidence sheet.

R1 is correctly omitted.

Rulings: none.

NOT READY