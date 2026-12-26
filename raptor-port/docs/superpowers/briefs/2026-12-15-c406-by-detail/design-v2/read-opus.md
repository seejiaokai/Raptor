Blind read of the revised "A by detail" design and build plan (D4073, D4074). I read only and changed no file.

**What I checked in the code:** `logReversed` (changelines.ts 669–735), `noteLines` (~515), `inputLines` (130–210), `rowTouches`, `elogRowsForDates`, `elogLoad`, `push` (editlog.ts), `isNewToMe` and `markSeen` (changes.ts), `linesFor` and `linesOf`, the old count's handling of a line's place (~700–760), `dayCounts`, `chgDayCounts`, `chgDayHasLines`, `HOOKS.newToMe` (changesmodel.ts 975–1112), `ChangesWindow.tsx` (how the tab counts and how the button marks), `schedPostRestore`, the record split in `sched-commit.ts` (`days`, `sched.book`, `sched.mutes`, `sched.week`, `plan`), `draftRename` and `draftDelete`, `currentBindNow` and its signature check (publish.ts), the red box branches in board.ts, `placeOf` and `isList`, `rowIdsOfKey`, and the test titles in changes-fresh.test.ts.

**Overall:** the core holds up. Groups only ever merge. A day counts only from lines on that day. The window lists every unseen line on the day with NEW, and the button marks by the line itself. I found no way for a change that writes a line on the day to read nothing, and no count "Mark all as seen" cannot clear. The real gaps are changes with no line, and the plan's checker.

**Findings, most severe first**

1. **A hidden change: sign-off boxes emptied by a Logic-page change.** Steps: Saber marks Monday seen while all four boxes are signed (Monday not yet published, and a day that earns OIL). Hex changes an OIL value on the Logic page. Monday's boxes now show empty: the signature check re-asks whether the day would write anyone's OIL differently under today's values (`currentBindNow`, the `orv` part, checked in the code, not run). The Logic page writes no line on any day (the comment in `logReversed` says settings records write none). So Monday's heading reads nothing, though D4073 says "No change is hidden".
   - Cause: §3.7's bullet "the change that caused it is what counts" assumes the cause wrote a line, and §7.1's list of limits leaves this out. The §5.2 checker cannot see it either, because settings name no day.
   - Fix: name it in §7.1 and §8 as a limit, filed with [HIST-PER-PAGE]. Leave Logic changes out of T-K2's random edits, or allow for them there. Put it to him if the host thinks it is more than a limit.

2. **The plan's checker cannot see some records.** Step 1a lifts the checker's day-finding from the top loop of `logReversed`. That loop gives no day for `sched.book` (the day's book: its signatures, saved plans, which plan is live) or for `plan` `dm:` (day titles). Two results:
   - W13 and W14 (a saved plan renamed or deleted only change `sched.book`) will **not** go red through the checker, though the plan says "Expected red today: W1–W14".
   - §7.1 point 1 ("every command, on every day it changed") claims too much. A future sign-off or plan command that forgets its line would pass.
   - Fix: give the checker its own day-finder, which also maps `sched.book/<wk>#<di>` and `plan dm:<iso>` to their days. Leave `logReversed` as it is, or say plainly that its Undo line would change. Assert W13 and W14 directly.

3. **The checker runs too early.** Some lines are written after their command returns, in the same turn, and are kept by a later `elog.line` command: a day template, a plan switch, the OIL switches, a cancel's reason, and the new red box lines written before `afterSchedMutate`. Calling `elogFlush()` and checking inside the commit callback runs before those lines exist, so it would report false omissions (or flush early).
   - Fix: only collect the commits in the callback. Check them in `afterEach`, after `elogFlush()`.

4. **T-K2's picture compares the stored records.** Some commands change a day's stored record with nothing visible changing — for example, hidden row ids being minted for rows that lack them. Comparing the stored record would fail (a) with no fault.
   - Fix: compare what the day shows, not the stored record. Leave Quals changes out of Hex's random edits (§8.3) and Logic changes (finding 1).

5. **A red-first claim that will not be red.** T-U11 expects "the note: red". But `logReversed` already gives a calendar note's Undo both its old and new date, from the record itself (checked). What is missing is the note's own "moved" line on the day it left (W11). The input case is covered the same way. Opus 4's extension (§5.4, step 3b) closes no hole known today.
   - Fix: write T-U11 as a guard that passes today, and say so.

6. **A test still holding the replaced rule is not named.** In `changes-fresh.test.ts`, the "alternating" test (~lines 144–148; D4074's own row names line 144) expects Hex to read 1, because Saber's P1 is one "he has since set himself". Under D4074 he reads 2. The step 3d list of tests that flip does not name it.
   - Fix: add it, retitled D4074.

7. **Readings not marked as the agent's.**
   - §3.7 and Q2 call "5" "what his rulings give" and "as ruled". D4073 says that total "need[s] a separate rule" and that D3957 alone does not settle it. Call 5 the build's default until he answers.
   - §10 cites "the line's own dates" as D4049. In D4049's row that part is the agent's reading.
   - §3.5's "latest event you saw" rule cancels a change and its Undo when you saw only the Undo. Steps: Hex's step changes Tuesday only, and his Undo line covers Monday and Tuesday; Saber marks Monday. D4073 literally says they "cancel only if you saw neither". Showing nothing is sensible here, but it is a reading and should be listed in §10.
   - §3.3's "a row you added, then filled in by someone else, counts one per detail" is also a reading.

8. **Plan 2.1(3–4): a week-only gap, and something simpler.** In the week's grouping, moves are paired by the man only, not by the man and the day as design §3.2 says, and the seat numbering runs across days. So a man moved Tuesday → Thursday reads 1 in the week while each day reads 1. It never reads nothing.
   - Fix: pair moves by man and day.
   - Simpler: the seat numbering (`#n`) exists only to make case 41 read 2 instead of 1. Dropping it gives one case that reads one low, still never nothing.

**Smaller notes**
- `chgDayHasLines` reads the live inputs. Its memo on the new count's key (which drops the store's version) is safe only while every move of an input writes a line. That is true today.
- Step 1b asks the builder to report how the pending list reads a red box line keyed on a row's name box. It should also say what to do if the line is read as a change of the name.

**Rulings:** I found no case that breaks D4073, D4074, D4049, D3466, D3954, D3956, D3957, D3958, D4047, D109, D113, D736, D148 or D338 as written. Cases 13, 17, 18 and 27–31 match D4074's own example.

**Verdict:** build with the listed fixes. The count's core is sound and closes the earlier reads' gaps. Two things need settling before the build: the gap in finding 1 must be named as a limit, and the checker (findings 2 and 3) must cover the day's book and run after the turn's lines are kept — otherwise its "no change is hidden" guarantee does not hold.