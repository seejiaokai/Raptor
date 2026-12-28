# Review of the four questions on the checks — fresh Fable, high thinking, read only

**In short:** A on all four, with one change to question 1, and 2 and 3 built last as the page orders. Three things below are not told to him and should be.

## What is missing (most important first)

**a. The combined price of 1, 2 and 3 is not stated.** Today an app change is fully tested about 4 to 12 times before it goes live, then once more. With all three it is tested in full once, plus the nightly check. Question 2 says "one chance fewer"; together it is one chance where there were five or more. A fault that shows one time in five would usually get through the day. A cheap cure belongs in the build: every failure that passes when run again is logged by test name, so a repeat offender is mended or shown to be real.

**b. With Pro on, the wait comes from how many full checks run at once.** Read from GitHub at 16:11 his time today: three checks overlapped, 39 of the 40 machines were busy and 10 parts waited. A check started at 15:56 was unfinished 17 minutes later, waiting for a machine for its last one-minute part. `main`'s repeat took 15½ minutes. So 1 is the big gain and 4 the small one. Question 4 gives "two at once, 14 to 18" with no figure beside it: Pro alone with two at once is 14 and 17 (Fable's model) or 16 to 19 (Astra's). When chats overlap, 4 gains almost nothing, as Astra's plan says. Its "from about 17" is also the free plan's time; with Pro the start is 14 to 17.

**c. 4 can slow 1.** A check cut into 42 parts takes all 40 machines, so another chat's 5-minute quick check waits behind it (Astra's model: 5 to 6 minutes behind two full checks, 11 behind three). Keep the parts well under 40, and have the trial measure the quick check's wait.

**d. Two habits both plans recommend are absent from the order.** Bring `main` in only with the last save before merging, and agree who merges first. Every merge, notes included, makes every waiting job bring `main` in (the merge step requires it), and that was 23% of the pull request minutes measured. It costs hours, with nothing to build.

**e. Ways to go wrong with every check green:**
- **Question 1.** GitHub counts a skipped check as passed (the checks file's own comment says so). If "checks passed" is merely skipped on a quick run, a job marked ready can be merged before the full check answers, or when that check never starts. It must be absent or failing, and the trial must try exactly that merge. The merge step's "the run on the last pushed commit is green" must also mean the full check.
- **Questions 2 and 3.** The record "these files were tested" is written by the build part, which the quick check also runs. Re-use must never trust that record alone.
- **The nightly check.** If it silently fails to start, nothing turns red. The merge step should refuse when `main` has changed and has had no full check for about 36 hours. It should run when anything changed, notes too (see FIND 1).

## Each question

**1. A, with a better third form.** Run the full check once when the job is built, while it is tested, as today. Run quick checks for the fix saves, then one full check at the end. A fault found only at the end costs a new look at the running app and another reader round, far more than the machine time saved. This costs one full check more than plain A, still 2 or 3 against 4 to 12. Plain A still beats B.

**2. A, built last.** He will not feel it, as the page says. The gain is chat time (5 to 7 minutes once 4 is in), fewer false stops and the private day. "Five of the six merges" undersells it: Astra counted 124 of 193 since November as eligible.

**3. A, but the smallest.** With 1, notes saved before the full check cost only quick checks. What remains is another chat's notes arriving in `main`. "70 minutes" was the free plan's queue; with Pro the saving is about 10 to 15 minutes a case, 5 to 7 with 4. The short tested list must replace today's notes list, not extend it (FIND 1).

**4. A, as a trial with the bar set first.** Keep it only if a check alone saves 3 minutes or more and two together are no slower. Measure Pro alone for a few days first; that costs nothing.

## The order

The order is right. Mend the unsteady tests before the stop-all-merges rule is built: with the repeat still on, 13 of 193 merges would have stopped every chat. 2 and 3 return least for their building time now. The plans differ widely on that time (Fable 1 to 1½ days, Astra 6 to 10), and the page's "two and a half to nine" hides the spread.

## Together

Each stands alone. 4 shrinks the gain of 2 and 3. 1 shrinks 3. With 3 on, the proof in 2 becomes "identical but for notes", so 2 rests on the list in 3. A job left green for more than a day is tested again, which is the safe side.

## Not checked

- Whether GitHub lists "checks passed" as waiting the moment a job is marked ready. This needs a trial.
- Both plans' models and counts, taken as given.
- Three scripts not read: the publishing script, the live check and the Docs guard.
- The checks file and the shipping steps, read in part only.
- Today's Pro times, which are 20 minutes of one afternoon.
- D4691, which has no row on this branch.

FIND 1 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs` (`NOTES_ONLY` `**.md`) and the push `paths` in `.github/workflows/deploy.yml`: a change to only `raptor-port/docs/data-model.md`, `engine-rules.md` or `remarks-vocabulary.md` runs no unit test on its pull request or on `main`, though `src/state/perms.test.ts` (the permissions table) and `src/engine/rally-workspan.test.ts` read them
FIND 2 | NOT THE APP | `raptor-port/docs/superpowers/briefs/2026-12-28-checks-choices.md`, question 1 and Fable's plan step 4: no proof that a job marked ready cannot merge on the quick run's skipped "checks passed"
FIND 3 | NOT THE APP | the same page, questions 2 and 3: nothing notices a nightly check that never started, and "each night it has changed" leaves out notes that tests read
FIND 4 | NOT THE APP | the same page, questions 3 and 4: "70 minutes" and "from about 17" are the free plan's figures, and the two-at-once figure for 4 has no Pro-alone figure beside it
HIS TO DECIDE: in question 1, whether the first full check runs when the job is built, while it is tested, or only at the end

END OF REVIEW
