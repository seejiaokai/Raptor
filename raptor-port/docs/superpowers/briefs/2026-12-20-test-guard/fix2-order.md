# Fix round 2: the test guard (D4300). You build in this working folder. Commit nothing.

Two blind readers read commit `b68528b381`. The host ran every case they wrote against the real guard: all reproduced. Their reports, whole:
`raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/read1.md` (R1) and `read2.md` (R2); their cases as run: `D:/raptor-work/494/repro1.test.mjs`, `repro2.test.mjs`.
Read both reports, `raptor-port/scripts/test-guard.mjs` and its tests whole before you change anything.
Files you may change: those two scripts, `.github/workflows/docs-guard.yml` (the guard's own steps, its header, and the
cancellation group), and the test guard passages in `raptor-port/docs/file-map.md` and `gates-and-deploy.md`. Stop and report before any other.

## Fix, as designs and not as patches
A. **Helpers (R1 1, 3; R2 2, 3) are one fault: the guard follows a helper by name across the file and keeps only its safest call.**
   Give each test its own effective checks: a direct call to a helper declared in the same file counts, once for each call, as that
   helper's checks, skips and limits standing in the caller, under the call's own conditions; resolved by scope; nested calls followed, cycles
   stopped. Moving a check into a helper called without condition stays free. One lost call is one plain flag, not one per check inside.
B. **Jumps (R1 2):** a conditional `continue` or `break` before a check is a condition on it, up to the loop or switch it leaves; as with returns.
C. **What a reason names (R1 5, 6; R2 4):** a flag's identity holds everything that tells two losses apart: the old and new conditions
   and off states; for a limit, the operation it belongs to with the number taken out. Reordering identical waits stays free.
D. **Awaiting (R1 8):** an asynchronous check that was awaited or returned and no longer is, is flagged. Awaiting to returning, and back, is free.
E. **Limits (R1 9; R2 7, 8):** `test.slow` in every form; literal timeouts of test and browser operations in support files too, not ordinary data.
F. **The runners that judge by their own code (R1 4, 7):** the guard's own tests (`example(...)` and `run(...)`: status and patterns), and
   the comparisons that decide a pass in the document, drawing and Tracker self-tests. Keep each runner's vocabulary together in one table.
G. **Never clean without comparing (R1 10; R2 1):** a manual run on `main` compares with the first parent; a committed comparison of a
   commit with itself is "could not check"; manual runs get their own cancellation group so they never cancel a push's run. Print what was
   read: test files, tests and checks on each side.
H. **False alarms:** an assertion-only loop or block added to a helper (R1 11); a test moved and renamed with a check added (R2 5);
   only the words explaining a skip changed (R2 6), a changed skip condition still flagged.
I. **The guard's tests (R2 9):** each passing example states what must have been read on both sides; an empty fixture fails it.
J. **The four-word minimum goes (R2 10):** any reason with a real word in it counts; an empty one does not. People judge it.

Bring every case of both readers into the guard's tests, red first; correct a case only where it is itself wrong, and say so.
Do not chase shapes no test in this project uses: name them in the script's header instead.
Keep the script readable: if A makes part of the old matching unnecessary, take it out. The tests stay under about 60 seconds.

## Prove it
1. For each of A to J, break the fix, see its test go red, restore byte for byte.
2. The five past cases still caught. 826 (`origin/claude/msq-b1-screens-135`, 52 files today), 965
   (`origin/claude/draft-count-handover-360`, 13 files) and the last 15 merges touching tests (3 needed a reason): give old and new
   counts, open every file that is newly flagged or no longer flagged, and say for each whether the new answer is right.
3. Each comparison's time; 826 with ten reasons still well under a minute.
Keep each run to about a minute, independent ones side by side, at most four at once.
Report: what changed and why, the table above, timings, what you did not check.
