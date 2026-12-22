# A skill note doubled by a merge with no clash: the design ([RECORDS-MERGE-READS-443] 5), 23 Dec 26

By the Opus that built its (1)–(4) and (6). Design only: nothing here is built. The host answers first.

**The fault.** Both sides add one skill note, word for word, at different places in the log. Git merges the log with no clash, so both copies stay. `records-merge.mjs` reads only the files git left unmerged, never looks at this log and reports green. The document check sees it only when both copies carry one number.

**How often.** Measured on this repository, 8 Nov to 23 Dec 26: 960 merges of two parents, 204 where both sides had changed the log, **one** where both had added the same note, and that one clashed. No clean merge has doubled a note yet.

## What is read, and when
- After the loop over the unmerged files, before the report, and only if the log is **not** among them. A log git left unmerged is settled or left there already.
- The three copies come from the commits, since git keeps no staged copies of a clean file: the merge base, `HEAD`, `MERGE_HEAD`. The step stops looking at once if a copy is missing, or if either side left the log as the base had it.
- Then the working copy, once, to see whether both copies still stand in it. After the chat has deleted one, a second run finds one and says nothing.

## A doubled note, and two notes meant to be alike
A pair is a doubled note only when all four hold:
1. It is new on both sides: neither copy's number heads a note in the base.
2. The two say the same, by `wordsOf`: the heading from its colon on and every line after it, less the blank lines that end it.
3. Each side added it once. Two alike on one side were written twice there, so the merge did not double them.
4. Both stand in the working copy.

Two notes meant to be alike differ in a word somewhere (a date, "again", what happened this time), so rule 2 lets them through. If two really must match to the letter, the chat changes one word and runs the step again.

## What the step does and prints
It **stops and says so**. It writes nothing, counts the pair as left for the chat and ends with exit 2, so the checks wait as they do for anything left:
```
  LEFT for you in .claude/skill-observations/log.md:
    - git merged it with no clash and kept a note twice: "<title>" is main's Observation 12 (line 40) and this branch's
      Observation 11 (line 18), word for word. Delete this branch's, look at each line that cites 11, then run this again
```
The citing lines are listed as for a dropped copy ("look by hand"), through the same code.

## What must not change
- The step writes only to files git left unmerged. A log git merged cleanly stays byte for byte as git wrote it.
- A merge with nothing doubled gives the same output, exit code and checks as today, and nothing is ever staged.
- A log git left unmerged goes the present way, once. The rulings files and HANDOFF.md are not looked at here.

## What it could do wrong, and the test for each
| It could… | Test |
|---|---|
| miss the double | FINDG1 from the reads' brief: not exit 0, both numbers and lines named, the log unchanged |
| miss it under one number on both sides | the same with number 11 twice: named here, not only by the document check |
| miss it because one copy is the file's last | that copy ending with one line end and no blank line: named |
| call two different notes a double | one word different: exit 0, nothing said |
| blame the merge for a pair written on one side | two alike on this branch, none on main: exit 0 |
| name a note the base already had | an old note moved to another day on one side: exit 0 |
| keep saying it after the chat has dealt with it | delete one copy, run again: exit 0, the checks run |
| report twice, or look at a log it has just settled | a clashing log with a shared note: only the present lines |
| stop a merge where the log is missing on one side | the log deleted on main: as today |
| slow every merge | no log change on one side: no copy is read |

## The other way, and why not
The step could settle it: feed the three copies to `settle()`, which since (6) keeps such a note once, on main's day. That rewrites a file git had finished with, where a chat may already have worked and no marks show what the step changed. The put-back after a red check (`git checkout -m`) would need its own path too. That is more to get wrong for something not yet seen once.

## Recommendation
Build "stop and say so", about 25 lines and ten tests, medium risk because it changes what the step reports. Go on to settling only if the message ever appears often enough to be a chore. Leaving it unbuilt is also defensible on the count above: the cost of a miss is one repeated note in the skill log, and nothing is lost.

## The host's answer, 23 Dec 26 (chat 537)
Not built. It has not happened in 960 merges, a miss costs one repeated note, and the step would gain a new way to stop a merge. If a clean merge
ever doubles a note, build "stop and say so" as written above.
