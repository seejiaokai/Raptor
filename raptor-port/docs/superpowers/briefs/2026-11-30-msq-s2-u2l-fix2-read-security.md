**Model: Opus 5.5 (claude-opus-5-5).** Security reader, blind read of four, U2L fix round 2 (`READ-U2L-FIX2.patch`), copy `D:\rr\s2-223f2-security`.

Before any claim I read the brief whole and the three documents it names: how-we-work-when-needed §The platform and the database, data-model §11 with its 8 Nov 26 note, and handover-dataverse §1–§2. Who may do what is the app's own roles, held by the commit gate in `state/perms.ts`. The database refuses nobody.

## Verdict: no hole found

The fix only narrows the writer. Before it, the writer answered any read step line that was off the bell (on an Undo) or on the bell (on a Redo). Now it answers only a line this very restore took away or put back. The commit gate is unchanged, and on an Undo or Redo it asks for no complete set of answers: `forwardForLines` is false for a restore the timeline vouches for. So writing fewer answers cannot make the gate refuse an honest press. Every answer still written must pass the same checks as before:
- **A squadron's Plan line answer:** its target must be a line this restore replays, the reader must be in the squadron's audience, and the part must be one the restore owes.
- **His own account's line:** the part must be one owed over the restore's own rows.

## Explicit negatives (each place I pressed and found nothing)

1. **What stood before the write is read at the right moment.** The new hook (`linesStood`, `undo/timeline.ts` around line 1054) runs inside the restore, after the stores join and before the write. It reads the in-memory bell, which holds every squadron's lines (`persist.ts` around line 268 loads all of them), and it has no side effects. Bell-line ids in a restore are the bare line ids (`toRecordEntry`, and the notices case in `sched-commit.ts` around line 358), so they match the bell's ids. I found no read line an Undo really takes away that is left out of `took`, and no line a Redo really puts back that is left out of `put`.

2. **The new right filter in `acctFollowUps` drops no owed answer.** It drops a View or Plan answer for a squadron unless this restore moved a line about that right. The step's writer (`tellAccess`) writes one line per part, so every right that changes has its own line. The rights list is filled from every moved line, read or not, before the "already answered" skip. The other parts (master mark, role at home, sign-in on or off) are not filtered. They ride the account row, which the timeline's clash check guards. A right row someone else changed since gets the same clash check, so the step's world and the restore's world can differ only by the leave-outs. Those are exactly the cases the filter handles.

3. **Lines that stand all along, or were already gone.** A restore that leaves out a line (because it leaves out the right that line tells of) never lists it in `took` or `put`, so nobody is answered. That matches decision 2.

4. **The Leave War's own take-back lines (`warNoticesReversed`, unchanged).** The brief asked whether these can answer a line the restore did not take, and get the restore refused. I found no road by the app's own controls:
   - A war line leaves the bell only by its own step's Undo. People cannot delete their own bell lines. The other code that removes lines touches posting lines, which are never a top-bar step, and the Undo's own "taken back" lines.
   - An Undo never leaves out the removal of a war line.
   - A Redo leaves a war line out only when it has left a moved man's bell (`noticeLeftBell`). Lines about the man himself never leave his bell. For any other line, `followUpsFor` skips it on every later Undo and Redo too. Once left, a line stays left: home rows never change once begun, and an Undo or Redo dates a restored right to today (D2218).
   - A step whose Undo is passed over is not applied and stays in the Undo list.
   
   So "off the bell now" equals "this Undo took it", and "on the bell now" equals "this Redo put it back", for every war line those follow-ups handle.

5. **Every kind of restore.** A refused restore never reaches the answer writer. A step with no bell line gives an empty set. Leave War and Tracker steps go through the same hook, which finds no account or Plan lines in them. Without the hook, the writer behaves as before.

6. **The gate is opened to nothing new.** The gate code is unchanged. The new `ref` answers are a subset of those it already judged.

7. **The master-mark road (proof file below).** Ranger, as a master admin, makes Hunter a master admin. Undo and Redo go through, each answered where read, and the gate refuses nothing. Then Saber takes Ranger's master mark off. Ranger's second Undo is refused whole before anything is written, by U2's existing Plan rule (`undo-wire.ts planRestoreStuck`, about line 724). That rule refuses a restore that would give back a Plan its presser may not give; only a "made a member" step is let through with its Plan left out instead. The gate is never asked and neither bell changes. So the fixed Redo road cannot start from the master mark; it starts only from "made a member", which the patch's own tests cover.

8. The patch's own test file passes: 53 of 53 (`npx vitest run src/state/msq-s2-u2l-lines.test.ts`).

## Proof file

`D:\rr\s2-223f2-security\raptor-port\src\state\zz-security-1.test.ts` is a negative probe of item 7. It passes: 1 test. What it printed:
- After the step, Hunter had 3 lines of his own: made a master admin, Plan of 149 ended, View of 150 ended.
- The first Undo answered him: Given Plan of 149, Given View of 150, Master admin taken off. Kestrel was answered "Given Plan of 149 · Ranger".
- The first Redo sent fresh copies.
- Saber's change touched only Ranger's account row.
- The second Undo came back refused, with the gate asked nothing and both bells unchanged.

## One note outside this diff (not a security finding)

That designed refusal is worded "Something else changed this after your action — it can't be undone now." It names no one, though the presser's own lost master mark is the cause. His D148 says a refusal says who. Behind it is an unnamed refusal message (`outOfBandWords('')`), wired in `undo-wire.ts` around line 849, which existed before this round. The host may want to check whether that wording is already known or filed.

## Summary

No hole found. The fix narrows only which lines the writer answers. The gate is unchanged. No honest press is newly refused, no answer is sent to a line the restore did not move, and no owed answer is dropped. The Leave War's take-back lines have no road, by the app's own controls, to answer a line their restore did not take.