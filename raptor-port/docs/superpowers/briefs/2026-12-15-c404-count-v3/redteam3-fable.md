Model: Fable 5.2 (claude-fable-5-2). Read-only; nothing run, nothing written. All paths below are under D:/raptor-work/404/copy/raptor-port/ unless given in full. I did not open any redteam-*.md or fable-summary*.md, nor anything under D:/raptor-work/404/redteam or /design.

## Findings

**1. The plan's check for "a version loaded onto the working copy" returns the wrong answer, so that load gets no wall — and a standing change is then hidden.**
- Place: plan §3, last paragraph (`grep -rn "working copy" src/ui src/state … | grep logAction`); design §2 ("not checked — the builder reports what it writes") and rule 11.
- What it says: if the grep finds a line, mark it `day:load`; if it finds none, report that it writes none.
- The code: the grep prints nothing (I ran it, exit 1), because the words "working copy" are only in comments on other lines. But the load does write a line: `src/ui/interactions.ts` line 1880, `logAction(di, saidAll)` ("<Day> is back to <version>."), after `loadVersionToWorkingCopy` swapped the whole day (line 1836). A builder following the plan reports "no line" and builds no wall.
- Sequence (a published day, Saber has seen everything; seat X holds Ranger in the Original): Hex puts Tally on X after taking Ranger off earlier is not needed — simply: Saber knows X empty; Hex puts Tally on X (unseen); Saber herself loads the Original (X is Ranger again, her own line, no cell lines); Hex takes Ranger off X (unseen). X's tail is `'' → Tally`, `Ranger → ''`: first "before" equals last "after", so it counts 0. Saber last knew Ranger there (her own load); X is now empty. The gold dot and the clock show nothing; the window lists both lines as new.
- Sure: the grep and the writer are proved from the code; the sequence is reasoned from §2.3.
- Smallest fix: name the line in the plan (`interactions.ts` 1880 → `{ pl: 'day:load' }`, a wall as row 7), drop the grep, add a test of the sequence above.

**2. "One press, one acknowledgement" can zero a day whose own unseen change was never listed where she pressed.**
- Place: design rule 1 (last sentence), rule 5; plan §2.2 (`known` = any of its lines is known), T24, §4.5 C01.
- What it says: a press is known once one of its lines is known; its reverse change on every cell is then known.
- Sequence (a one-step drag across two days is real — built C01, `changes-fresh.test.ts` 336–340): Saber knows Thursday seat X = Bane. Hex replaces Bane with Tally on X (unseen, Thursday only). Hex drags Tally from Thursday X to a Tuesday row (one step, a line on each day). Hex presses Undo (two lines, Tuesday and Thursday). Thursday reads 1. Saber opens Tuesday's window and presses "Mark all as seen": the press becomes known, its reverse on X (`'' → Tally`) becomes the last known change on X, the tail is empty, **Thursday reads 0**. X holds Tally; Saber last knew Bane; the line "Bane → Tally" is still new in Thursday's window and was never listed on Tuesday. Put back by hand instead of Undo, Thursday keeps "1 new" — Undo and by-hand differ again.
- Also: the plan's own oracle (§4.4 f) fails on this sequence if the random run ever drags across days.
- Sure: reasoned from the rule; the cross-day step is proved by C01.
- Smallest fix: a press known only through a line on another day cancels against its own step's change on that cell but is not a "last known" cut for earlier unseen changes there (drop the pair from the tail, keep what is before it). Add this sequence as a test beside T24.

**3. Built test B3 will go red: a Blue/Red answer (and a hidden warning) has one owner only, and "gone" is not passed down.**
- Place: plan §2.1 "Owners" (`role`: `r.sub`; `hide`: its owner), §2.3 rule 6; §4.5 lists `draft-count-fix2` B1–B6 as staying green.
- The code: `draft-count-fix2.test.tsx` 193–216 — Saber adds a line (known `row:w.f`), Hex answers Red, Hex removes the wave; expected 1. "Wave removed" names only the wave (`board.ts` 1113, `logRow(di, said, false, [gw])`). By the plan: the answer's owner is formation f; f's own cell ends "there", so f is not gone (only folded); the answer is not folded → wave 1 + answer 1 = **2**. Today's code gets 1 by reading the live day (`changesmodel.ts` 866).
- Same shape: a hidden warning owned by a duty row under a removed block, or by a jet under a removed wave.
- Where the formation has no row line at all in the history (it was there from the start), nothing in the lines says which wave it is under.
- Sure: proved from the plan's text, the test and the writer.
- Smallest fix: a row is gone when it, or any row earlier in its own path, is gone; and since writer 3c is being changed anyway, have the Blue/Red line carry its formation's full row path (as `rowsPl` builds it) so the owner chain is in the line. Add B3's shape to T34.

**4. Built test A22 (second) will go red: listed as green, the rule gives 1.**
- Place: plan §4.5 "expected to stay green … A22 (both)".
- The code: `draft-count-fresh.test.tsx` 606–615 — Hunter files a meeting, takes its row off the programme, all unseen; expected 0. Filing writes `inp:<iid>` `'' → '1'` (`changelines.ts` 148–149, `here(true)`); the take-off writes only the `filed` line (`board.ts` 1292–1303: "the request's own filing line is this act's one line"). By rows 14 and 17 the input cell is new as "arrived", the `filed` detail folds into it: **1**.
- Today's 0 comes from treating "taken off" as "not there" (`changesmodel.ts` 727, 743–744), which v4 removes.
- Sure: proved from the code and the plan's table.
- Smallest fix: decide which it is. Either list A22-second in §4.5 as 0 → 1 with its reason (an unseen new request exists), or state in rule 2 that an input filed as taken off is "not there". The plan as written leaves the builder a red it calls a host finding.

**5. Q2's worked number is wrong: the app would show 4, not 3; and "the build says 1" is 2 in the app.**
- Place: design §5 Q2, §2 table row "A11", P15; plan §4.5 A11.
- What it says: "3 new — the switch, and the two men changed on the parked plan".
- The code: "Hex copies the day as a plan" writes its own line, `Plan "…" created — a copy of the day as it stood` (`board.ts` 2027), with no place. By row 21 it is a cell of its own and counts 1 while unseen. A11 reads 3 only because the test calls `draftDup` directly and skips that line (`draft-count-fresh.test.tsx` 523).
- So option A as put to him is 4 (created, switch, Ranger off, Saber on); option B would be 2, not 1; today's app shows 2.
- Sure: proved from the code.
- Smallest fix: correct the numbers and the picture before Q2 goes to him; or give the "created" line a place that its Undo cancels and say in Q2 that it counts.

**6. T13a's last expectation is wrong for right code.**
- Place: plan §4.2 T13a: "this week Thu 1; next week Tue 1; marking either leaves the other".
- The code: the move's line stores the day it left as well (`changelines.ts` 167, `base()` → `wdate`; `rowTouches` matches it). Thursday's window therefore lists both the filing and the move. Marking Thursday's list makes both known → next week's Tuesday reads 0. Only the other direction holds (marking next week's Tuesday leaves Thursday at 1).
- Sure: proved from the code.
- Smallest fix: "marking next week's Tuesday leaves Thursday 1; marking Thursday clears both".

**7. Tests whose sequences the plan does not contain.**
- Place: T30 ("Opus's finding 2 (four steps)"), T31 ("Fable's finding 2, first form … second form", "Astra's finding 5"), and §4.2's closing block ("the v2 design red team's sequences … each with the number its reader says it should be").
- T30 and T31 give no sequence and no file path (T5a, by contrast, writes its sequence out). The v4 design's §0 holds one-line summaries only.
- The v2 red-team numbers were judged against v2, before D4047–D4049 and v4's rules 6a, 8 and 11; the plan does not re-derive them, against its own standard in §7. I did not open those files, so I cannot say which numbers differ.
- Sure: proved from the plan's text.
- Smallest fix: write each sequence and its v4 number into the plan.

**8. The D6 number and the plan's own owner rule disagree (a doubt).**
- Place: plan §2.1 row 20 ("an owner once known stays on the cell") against §4.5 "D6 … 2 → 3, a hide several rows shared has no one owner".
- In that test (`draft-count-fix4.test.tsx` 489–510) the "flag again" line is written when only row i still carries the warning; `hidePlace` then names row i as owner (`warnhide.ts` 73–75, unless the warning still carries `also`/`shared`). If it does, the cell has an owner from then on, the later removal of row i folds it, and the rule gives 2, not 3.
- Sure: a doubt — it turns on what `warningOwner` returns at that moment, which I could not run.
- Smallest fix: say in row 20 which wins when lines of one hide disagree about the owner, and derive D6's number from that.

**9. Writer 3b will not build as written.**
- Place: plan §3 b: "add `signShown` to the file's import", then uses `SIGN_ROLES.map(…)`.
- The code: `interactions.ts` imports neither (`grep SIGN_ROLES src/ui/interactions.ts` is empty; its publish import is line 14).
- Sure: proved. Fix: import both.

**10. Saber's own signature does not close Hex's unseen one when her own edit came between (rule 4a against D3955).**
- Sequence: Hex signs CUR CK Friday (unseen). Saber puts Ranger on a row (box empties). Saber signs CUR CK herself. Her line's "before" is empty, not Hex → a new run; Hex's run is judged alone and is new → Friday "1 new" for a box that holds Saber's own name. Without her Ranger edit (she picks her name over Hex's) the same box reads 0.
- D3955 as narrowed by D4049: the detail you set yourself stops being new. Design §4 does not list this case.
- Sure: reasoned.
- Smallest fix: a known sign-off line in a later run of the same box makes the earlier runs known; or add it to Q1 as a third case.

**11. v4 drops the guard that a removal line naming a live row cannot hide that row's changes.**
- Place: rule 6 / plan §2.3 "gone"; today's guard is `changesmodel.ts` 796–805 (`present()`), comment "A14 (D170)".
- A history line `row:<a real row id>` `'1' → ''` written by anyone who can write a line (built A14 has a member do it) makes that row "gone": every later change on it by others folds and counts 0, for everyone, with nothing to mark once the forged line is seen. Built A14 uses `row:a`, not a real id, so it stays green and does not hold this.
- Sure: reasoned from the plan's rule.
- Smallest fix, from the lines alone: a row is not gone if a later line (not a press) changes a detail under it; add A14 with a real row id.

**12. Places a builder must guess.**
- §2.1 rows 5–6 use each box's "running value" in pass 1; "running" is only defined in §2.2b, with walls and runs, as a later walk. What it is after a wall or a press is not said.
- §2.2: whether a Redo's replayed change keeps its `unit`. If not, T15 (d) "Redo → 1" reads 2 with two boxes, and a publish's Undo-then-Redo counts the version and the boxes apart.
- §2.4 step 3: "with `soleBefore && soleAfter`" — of which of the two member cells.
- §2.3: `days` is "after folding's union", but the union needs each folded cell's own days first.
- T27 is in §4.2's table for `draft-count-v4.test.tsx` and in step 4 for `newcount.test.ts`.
- §1 says the diff in `editlog.ts` is "these lines and nothing else"; §3 and §6 then change its comments.
- Step 5's "expected red" names T13a's "no fresh remark line this week"; T13a has no such assertion.
- No step runs `e2e/changeswin.spec.ts` or `e2e/day-head-places.spec.ts`, which read "N new" on screen.

**13. Smaller cases with no test.**
- A note made public, then the note removed, all unseen: the switch's line loses its key (`elogRemap`, `editlog.ts` 389) and has no place, so by row 21 it counts 1 with nothing standing. T22a covers words only. Reasoned.
- T13b pins one order. Marking Wednesday's list first (the day the meeting reached) makes Monday (the day it left) read 0 with its own line still new. Say whether that is meant (D338 (5) would cover it) and pin it.
- §7's "leftover" is worse than stated: before anything is marked, a meeting Hex filed for Thursday and moved away reads "1 new" on Thursday (T13a expects it), where it never stood in Saber's knowledge. D4049's "the day it was made for" covers it; §7 should say so.
- §7 names only the Leave War's place-less lines. The OIL switches (`board.ts` 989, 1533, 1605; `AvailWindow.tsx` 309) are the same: switched off and on again by someone else reads 2.
- Q1 option B's stated cost ("the app must again save the boxes") is a doubt: where every line on the day between the two runs is her own or seen, the lines alone show she saw the box empty. Not worked through; raise before Q1 goes to him.

## Verdict

The design: the tail rule and "Mark all as seen always clears" hold — I found no stranded count and no count with nothing listed; but it does not yet hold against hidden changes (findings 1, 2, 11), and Q2's number is wrong as put to him (5).

The plan: not buildable as written — it will stop on two built tests it calls green (3, 4), one new test that fails on right code (6), a writer that does not compile (9), a wrong grep (1) and tests with no sequence (7).