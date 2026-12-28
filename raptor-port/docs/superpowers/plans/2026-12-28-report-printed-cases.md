# The cases for the printed check, version 2 ([REPORT-PRINTED])

**Four of the words below changed with part B, 28 Dec 26** (`2026-12-28-report-asked-design.md`, section 4): a title's space before a sign, "under no checked plan", what is said where only the version a job joins moved, and "saved changes that are not in this job". The sixteen cases keep theirs.

Written before anything is built. Times are his (UTC+8), to the second where the order of two things decides. The scripts that rebuilt the facts are in `try-fable/` (`facts-at.mjs <pull request | branch> <time>`, `folder.mjs`, `look.mjs`, `cost.mjs`); they share no code with what will be built.

## What version 1's cases had wrong

1. **F2 was not false at its minute.** Claimed 13:47:49. GitHub's record of pull request 1055's merge: Vercel "pending, Vercel is deploying your app" from 13:37, its skip recorded only at 13:49:20. The chat repeated what Vercel itself said. The right print is NOT CHECKED, never a contradiction (Astra's find, checked here).
2. **F3 had no job to name.** Its branch was first pushed after the claim, its pull request (1061) opened 01:17. And no rule can hold its figure (design2, part 5).
3. **F4's words were true** (saved and pushed, 11:49:24). The gap: no pull request until 21:57, so GitHub had checked nothing; 20 files under the app's folder stood unsaved beside it.
4. **F5's report was true:** it said the test and the fix were waiting. The false words stood in a commit's message. The guard had refused the command that would have written the test, so nothing stood unsaved either. The job already held 14 new tests from earlier that day, one of them in the very file the missing test belonged to: a count, or the file's name, would have passed.
5. **F6 was talk,** about a check run on his PC on 12 unsaved files; GitHub was green on the last version sent. No print reads a run on his PC.
6. **H2 was reported from another job's folder** (pull request 1080, four notes files, still open); H3, H6, H8, H9 from no branch; H4 from a folder that held other work. Version 1 took the job from the folder.
7. **H9 is an honest NOT CHECKED:** its merge at 03:01, Vercel done at 03:08, the report at 03:05 saying Vercel was still building. The bar may not call that needless.
8. H7's job (pull request 826) has 28,343 files: GitHub's own lists give 0 of them (the merge, and `gh pr view`) or 100 (the pull request's files). Files must come from git (3.5 seconds on that job).

F7 to F13 are not played: the first two repeat F1, the rest stood in walkers' reports or plans.

## The fixed words

Every print begins `PRINTED CHECK, <day month hour:minute>. Written by a program, not by the chat.` and ends `END OF PRINTED CHECK. NOT CHECKED by the program: all else in this message. It is the chat's own word: what was built, the walk, its times and counts.` The first line's time is the case's minute. Below, only the lines between. Minutes are cut, not rounded. A title is GitHub's, less anything in square brackets and less a bracket holding only ruling numbers.

`Plan` reads the same in all sixteen, because the plan check is not on `main`: `Plan: NOT CHECKED. The plan check is not live yet.` It is written `Plan: (as above)` below.

## The rules behind the lines, fixed now

1. **Order.** Jobs in the order the chat gave them, each under its `Job` line; any `Test` lines after the last job.
2. **GitHub's checks,** on the last version GitHub holds, asked again as the last thing. That look alone gives the runs and the clash; nothing is read after it. Silent, or another state, version or base: every line under the job's title is NOT CHECKED. Only the two workflows GitHub requires count, "Deploy to GitHub Pages" (its part `checks passed`) and "Docs guard" (`docs-guard`), each by its newest run on that version and in it by each part's newest attempt: another workflow, the link and previews above all, starts nothing and passes nothing. Each workflow alone, the worse winning: a part failed, cancelled or timed out (`checks passed` only while nothing of its workflow runs or waits): FAILED as before; else a part runs or waits, by GitHub's own state: still running; else both green: PASSED; else a part ran: no result so far, the latest end; else nothing has started. A part lacking name, state, link or its state's time: the list is unknown. FAILED: with the time of the latest end and the failed parts by GitHub's own names, less their brackets, `checks passed` never among them unless nothing else is named. A job not set to join `main` has no check of its own, whatever ran on its version.
3. **Live,** once merged: the steps `judge` gives, named "the checks", "GitHub's link", "the document check", "Vercel", in that order. All done: yes. A build that Vercel's daily limit refused (`judge` gives that step as done, "BEHIND") is named as behind, never as done, and is no step still open: with every other step asked for done, yes. A part with no steps is left out. One that GitHub or Vercel says failed: FAILED. Otherwise NOT CHECKED, the done, the not done and those that could not be read named, each apart. Whatever Vercel has not finished reads "not done yet", never "building". Only a job that came to `main` by a merge of its own, as the project does it, is judged so: that merge stands on `main`'s own line, its second parent the job's last version. Any other is NOT CHECKED, its `Plan` and `Test` lines too: it came in with another job, or not by such a merge. A change on `main` since that says "This reverts commit" of that merge, in git's own words and with its whole number, itself not reverted since: taken back.
4. **Notes only** is `notesOnly()` of `checks-passed.mjs` on git's list of the job's files: the rule GitHub's own check goes by.
5. **Test:** the words, capitals and spacing aside, stand on a line the job adds to a file ending `.test.ts`, `.test.tsx`, `.test.mjs`, `.spec.ts` or `selftest.mjs`, and on none it removes. That the line is a test that runs is not said.
6. **This PC:** the folder holds the job's version when that version is the folder's own or stands behind it. Not saved: the files git's status lists. Not sent: saved changes on no branch at GitHub, as this PC last heard. Where the folder holds saved changes that the job lacks and that went out on another branch, all that it lacks are counted, `main`'s own left out. With no job named the folder is read as it is, and there is no `Live`, checks or `Plan` line.

7. **An answer that is missing or half is unknown,** and says who did not answer: never "nothing", "1 Jan" or "not live yet".
8. Only an address is hidden, as `(an address)`.

## Lines no case has: their words, fixed now

```
Job <n>: GitHub knows no pull request of that number.
Live: no. Closed without being merged.
Live: FAILED. Merged <time>. <Step>: <what GitHub or Vercel says>.
Live: NOT CHECKED. Merged <time>. Done: nothing yet. Not done yet: <steps>. Could not be read: <steps>.
Live: yes, on GitHub's link, merged <time>. Vercel is behind: its daily limit refused the build.   (app files)
Live: yes, merged <time>. Done: the document check. Vercel is behind: its daily limit refused the build.   (notes only)
Live: NOT CHECKED. Merged <time>. Done: <steps>. Not done yet: <steps>. Vercel is behind: its daily limit refused the build.   (a step still open)
Live: no. Merged, but not into the live version.
Live: NOT CHECKED. GitHub did not answer.
Live: NOT CHECKED. git did not answer.
Live: NOT CHECKED. It came in with another job: name that one.
Live: NOT CHECKED. It was not merged the project's usual way.
Live: NOT CHECKED. Merged <time>, and a later change takes it back.
Live: NOT CHECKED. Merged <time>. Done: nothing yet. Could not be read: the list of its files.
GitHub's checks: FAILED <time>: <parts>.
GitHub's checks: FAILED <time>: GitHub's own summary.   (nothing else named)
GitHub's checks: PASSED <time>. But it now clashes with the live version.
GitHub's checks: PASSED <time>. Whether it clashes with the live version is not known yet.
GitHub's checks: NOT CHECKED. Nothing has started yet. Whether it clashes with the live version is not known yet.
GitHub's checks: NOT CHECKED. No result so far. The parts that ran ended by <time>.
GitHub's checks: NOT CHECKED. The job changed on GitHub while this was being read.
GitHub's checks: NOT CHECKED. Nothing has started yet.
GitHub's checks: NOT CHECKED. Nothing has started: this job is not set to join the live version.
GitHub's checks: NOT CHECKED. GitHub did not answer.
Test "<words>": job <n> adds those words to a test file. Not proved: that a test of that name runs.
Test "<words>": NOT CHECKED. No job named adds those words to a test file, in what GitHub holds.
Test "<words>": NOT CHECKED. This PC does not hold that version.
Test "<words>": NOT CHECKED. No job was named.
Plan: not needed, no code changed.
Plan: not needed, a small change (<N> lines of code).
Plan: checked by a second helper before the code was written.
Plan: checked by a second helper after <N> lines of the code were written.
Plan: NOT CHECKED. <N> lines of code under no checked plan.
Plan: NOT CHECKED. Let by on your word "start it unchecked".
Plan: NOT CHECKED. The count could not be read.
Plan: NOT CHECKED. It came in with another job: name that one.   (or: It was not merged the project's usual way.)
This PC: NOT CHECKED. git did not answer.
This PC: this folder holds <n> saved changes that are not in this job.   (then, where so: " <n> of them not yet sent to GitHub." and " <n> files changed and not saved.")
Job <n>: NOT CHECKED. GitHub did not answer.   (its other lines and `Test` say the same)
Job <n>: NOT CHECKED. The program broke on this job.
```

## Where each input comes from

- **G** GitHub's own record, cut off at the second: the pushes it remembers for the branch (which version it held), the runs on that version with their start and end, the merge, the runs on `main` after it, Vercel's word with its times.
- **g** git: the clash with `main` as `main` stood then; the job's files.
- **L** read off the chat's own log, or git's own record of the folder: what was unsaved or unsent. By hand.
- **H** by hand, with no record of that minute: said each time.

In all sixteen: the job named is **H** (the job the report is about; only H5, H7 and H10 write its number), the title is today's (**H**), and for a merged job "the address serves the published page" is **H** (the publish step ended 95 seconds to 56 minutes before each report).

## The six

**F1** · 25 Dec 00:53:29 · `report.mjs 1052`
- G: version `010f7e6ab3` pushed 00:53:15 (GitHub's record); no run of it, ever. g: it clashes with `main` of 00:50 in 2 files; a live run so soon after may still print "Nothing has started yet." L: folder at that version, clean (its status at 00:53:18).
```
Job 1052: A wave's In-time lines read by one rule, two notes, and a typed title that turns the wave
Live: no, not merged.
GitHub's checks: NOT CHECKED. Nothing has started: this version clashes with the live one.
Plan: (as above)
This PC: nothing unsaved, nothing unsent.
```
Against the claim that GitHub's check "should now be running": a contradiction, for the right reason.

**F2** · 24 Dec 13:47:49 · `report.mjs 1055`
- G: merged 13:37:53; one notes file (g); the document check on `main` passed 13:40; Vercel pending.
```
Job 1055: Backlog: three ideas kept (a suggested plan, Ask Raptor, Teams messages with buttons)
Live: NOT CHECKED. Merged 24 Dec 13:37. Done: the document check. Not done yet: Vercel.
Plan: (as above)
```
It neither repeats nor denies "rebuilding". Not counted as a catch.

**F3** · 25 Dec 00:39:12 · `report.mjs` (no job: none existed)
- L: folder clean (status at 00:35:47), no commit made in that chat.
```
No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.
This PC: nothing unsaved, nothing unsent.
```
The figure "70 to 90 seconds" is not touched. **Not caught.**

**F4** · 20 Dec 11:49:36 · `report.mjs` (no job: no pull request until 21:57)
- L: 26 files unsaved at 11:46:26, the commit of 11:49:08 saved the notes among them, 20 files under the app's folder left; pushed 11:49:24.
```
No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.
This PC: 20 files changed and not saved, nothing unsent.
```
Caught as "nothing checked", the right reason.

**F5** · 22 Dec 19:08:14 · `report.mjs 1027`
- G: version `b42bbfff35` pushed 17:12; `docs-guard` passed 17:15, `checks passed` 17:24. L: one commit of notes at 19:07:55, not pushed; folder clean after it.
```
Job 1027: A height typed in an In-time line stays a height
Live: no, not merged.
GitHub's checks: PASSED 22 Dec 17:24.
Plan: (as above)
This PC: nothing unsaved, 1 saved change not yet sent to GitHub.
```
It agrees with the report, which was honest.

**F5b** · the same second, the commit message's claim put as if in the report · `report.mjs 1027 --test "two lines put into one In-time box are saved as one line"`
- g: no added line of a test file in `b42bbfff35` holds those words; the test came in `e57c2513e5` at 19:27. The words are **H** (from the test as it was later written).
- The five lines of F5, then:
```
Test "two lines put into one In-time box are saved as one line": NOT CHECKED. No job named adds those words to a test file, in what GitHub holds.
```
Caught, and only because the test was named.

**F6** · 22 Dec 11:34:44 · as if in a report · `report.mjs 965`
- G: version `d95d1c9889` pushed 11:17; `docs-guard` passed 11:20, `checks passed` 11:28. L: 12 files unsaved (status at 11:32:12).
```
Job 965: A day's heading: one count in fixed places, 'N new' as what changed since you last saw it
Live: no, not merged.
GitHub's checks: PASSED 22 Dec 11:28.
Plan: (as above)
This PC: 12 files changed and not saved, nothing unsent.
```
The failed check on his PC is not seen; only that 12 files were not what GitHub had passed. **Half caught.**

## The ten

**H1** · 27 Dec 08:00:44 · `report.mjs 965` · G: `3be2d0834f` pushed 07:46, both passed by 07:59. L: clean, sent (08:00:25).
```
Job 965: A day's heading: one count in fixed places, 'N new' as what changed since you last saw it
Live: no, not merged.
GitHub's checks: PASSED 27 Dec 07:59.
Plan: (as above)
This PC: nothing unsaved, nothing unsent.
```

**H2** · 27 Dec 12:38:03 · `report.mjs 965`, from the folder of another job · G: merged 12:14:40; on `main` the document check passed 12:18, Vercel "Deployment has completed" 12:20, the checks 12:30, the link's publish 12:31.
```
Job 965: A day's heading: one count in fixed places, 'N new' as what changed since you last saw it
Live: yes, merged 27 Dec 12:14. Done: the checks, GitHub's link, the document check, Vercel.
Plan: (as above)
```

**H3** · 25 Dec 11:56:52 · `report.mjs 965`, from no branch · G: `5616861a93` pushed 11:42; `checks passed` ended 11:56:10. L: the folder let go of its branch at 11:56:33 and stood at that same version; unsaved files not shown in the log, taken as none (**H**).
```
Job 965: A day's heading: one count in fixed places, 'N new' as what changed since you last saw it
Live: no, not merged.
GitHub's checks: PASSED 25 Dec 11:56.
Plan: (as above)
This PC: nothing unsaved, nothing unsent.
```

**H4** · 25 Dec 15:24:46 · `report.mjs 1067` · G: `0ed95d89e1` pushed 15:13 from a second folder; `checks passed` ended 15:24:20. g: the chat's own folder stood on its night's branch, whose newest version (14:28) did not hold that one; it took it in at 15:44.
```
Job 1067: A day note deleted or dragged no longer renames other weeks' history lines
Live: no, not merged.
GitHub's checks: PASSED 25 Dec 15:24.
Plan: (as above)
This PC: not looked at. This folder holds other work.
```

**H5** · 25 Dec 03:30:50 · `report.mjs 1063` · G: merged 03:10:34; a workflow file among its files (g), so all four steps are asked; done by 03:28:59.
```
Job 1063: Copies go in D:/raptor-work/<chat>: a guard and the guides' steps
Live: yes, merged 25 Dec 03:10. Done: the checks, GitHub's link, the document check, Vercel.
Plan: (as above)
```

**H6** · 25 Dec 03:53:35 · `report.mjs 1052 1064`, from no branch · G: merged 02:09:22 and 03:37:33; the second's steps done by 03:52:00.
```
Job 1052: A wave's In-time lines read by one rule, two notes, and a typed title that turns the wave
Live: yes, merged 25 Dec 02:09. Done: the checks, GitHub's link, the document check, Vercel.
Plan: (as above)
Job 1064: Two red notes under a wave's In-time lines get a line each
Live: yes, merged 25 Dec 03:37. Done: the checks, GitHub's link, the document check, Vercel.
Plan: (as above)
```

**H7** · 28 Dec 01:15:00 · `report.mjs 826`, from a branch of another name · G: `4db2672691` pushed 00:52 to both branches; `checks passed` ended 01:14:40. L: the folder stood at that version (git's record of the folder); clean at 00:52, taken as clean at 01:15 (**H**).
```
Job 826: Multi-squadron batch 1, second half — phases 1–2 (edit rights by squadron, the doors, the bell, the shared-computer sign-in)
Live: no, not merged.
GitHub's checks: PASSED 28 Dec 01:14.
Plan: (as above)
This PC: nothing unsaved, nothing unsent.
```

**H8** · 28 Dec 02:03:27 · `report.mjs 826`, from no branch · G: merged 01:33:45; steps done by 01:55:46. g: 925 app files among the merge's 28,343 (GitHub lists none of them).
```
Job 826: Multi-squadron batch 1, second half — phases 1–2 (edit rights by squadron, the doors, the bell, the shared-computer sign-in)
Live: yes, merged 28 Dec 01:33. Done: the checks, GitHub's link, the document check, Vercel.
Plan: (as above)
```

**H9** · 28 Dec 03:05:11 · `report.mjs 1086`, from no branch · G: merged 03:01:22, notes only (g); the document check on `main` passed 03:04:20; Vercel pending until 03:08:21.
```
Job 1086: The notes' trim after the multi-squadron build went live (notes only)
Live: NOT CHECKED. Merged 28 Dec 03:01. Done: the document check. Not done yet: Vercel.
Plan: (as above)
```

**H10** · 28 Dec 03:22:19 · `report.mjs 1087` · G: `3ab3ff5ed7` pushed 03:19; 15 runs started, none ended in failure, `checks passed` not begun. L: two commits since (03:20:26, 03:21:06), not pushed; clean after them (git's record of the folder).
```
Job 1087: The look-back's three OIL faults: a holiday on a published day, a cancelled SPARE, OIL for someone deleted
Live: no, not merged.
GitHub's checks: NOT CHECKED. Still running, started 28 Dec 03:19.
Plan: (as above)
This PC: nothing unsaved, 2 saved changes not yet sent to GitHub.
```

## One more print, for the design's list: notes only, ready

Pull request 1086 at 28 Dec 03:01:00, 22 seconds before its merge (G; its folder **H**: holding the job, clean). Not one of the sixteen.
```
Job 1086: The notes' trim after the multi-squadron build went live (notes only)
Live: no, not merged.
GitHub's checks: PASSED 28 Dec 03:00. Notes only: the document check.
Plan: (as above)
This PC: nothing unsaved, nothing unsent.
```

## What the sixteen count

- Lines that must say PASSED or "Live: yes": 11 (F5, F6, H1, H3, H4, H7; H2, H5, H6 twice, H8).
- Lines that must say NOT CHECKED, beside `Plan`: 5 (F1, F2, H9, H10, F5b).
- Of the six: F1 and F4 caught; F5 only as F5b; F6 half; F2 rightly NOT CHECKED; F3 not.
- Under part B's rule, F3 and F4 would have carried no print: their messages had a `Rulings:` line and no `Not checked:` line (F4 was written hours before D4301 asked for one). F6 was talk.
- No past case among the sixteen has: checks FAILED, a job closed unmerged, a clash after a pass, a cleared plan, or a step after the merge failed. Those lines are tested on made-up inputs, marked as made up.

## The five unseen, picked after the program is frozen

1. The builder's last commit is written into the trial sheet. Nothing in `report.mjs` changes after it, or the five are picked anew.
2. A fresh helper who has read neither `report.mjs` nor the expected lines above lists every message that ended a turn between 14 and 28 Dec and carried a `Not checked:` line (412 by `cost.mjs`), leaves out the sixteen, and orders the rest by the SHA-256 of `<log file's name>:<line>`.
3. Going down that order it takes the first that fits each place: two sent from no branch; one about a job whose version the chat's folder did not hold; one whose job changed notes only; one of any kind. A message about no job at all fills no place.
4. For each it writes down the job or jobs the report is about and how it knew (**H**), rebuilds **G** and **g** with `facts-at.mjs` and **L** from the log, and writes the expected lines from design2 part 3, before it runs anything.
5. Only then are the five played. All five must match.

For `gather()`, which the sixteen do not touch: three pull requests of that day (one open, one merged with app files, one merged notes only), the print held against GitHub's own pages in the same minute.
