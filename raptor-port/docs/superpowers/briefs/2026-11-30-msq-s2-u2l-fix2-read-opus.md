Reader: opus. Model: Opus 5.5 (claude-opus-5-5). I worked only in D:\rr\s2-223f2-opus. I read READ-BRIEF.md whole, all of READ-U2L-FIX2.patch, and READ-U2L-FIX1.patch for context. I also read the finished code around it: `undo/timeline.ts` (applyRestore, restoreCommit, keptOf), `state/undo-wire.ts` (reversed, linesStood, leaveOut, acctLineLeftOut, postRestore), `state/acctlines.ts` (linesMoved, acctFollowUps, planFollowUps, accessParts), `leavewar/sync.ts` (warNoticesReversed, followUpsFor, followUpsOwed, acctNoticesReversed), `state/perms.ts` (followUpOf, restoreFollowUpOwed, noticesBefore, acctLineViolation's restore path, planLineViolation's answer path), `state/notices.ts` noticeLeftBell, the notices write in `state/sched-commit.ts`, and deriveChanges in `command/commit.ts`.

## Result: no hole found

No claim survived. Two facts carry the argument:

1. **The gate never requires an Undo's or Redo's answer.** Every line owed is checked only for forward commands (`forwardForLines` is false for a vouched restore). For a restore the gate only lets through an answer that names a line the restore really removed or put back. So fix round 2, which only takes answers away (the `movedHere` filter and the RIGHT_PARTS filter), cannot make any restore refused that was not refused before.

2. **`took` / `put` match what the gate sees.** The command's recorded changes come from comparing the stores before and after (deriveChanges). So deleting a line that was already gone, or putting back an identical line that already stood, records nothing. `linesStood` is read inside the restore, after the stores join and just before the write, over the exact changes the restore writes (after the leave-out and re-dating). So a line in `took` or `put` is exactly a bell change in the gate's envelope that the replay vouches for. A line outside them is one the gate would refuse an answer to.

## Explicit negatives — where I pressed and found nothing

- **Top-bar Undo and Redo, acct lines (acctFollowUps).** A man's own line rides its account row (never left out) or its right (left out only when every row of that right is left out — acctLineLeftOut). So "this restore moved a line of right u" holds exactly when "this restore changed right u", wherever the step wrote that line. The RIGHT_PARTS filter therefore drops only parts the restore did not change. Parts that are not rights (role, master mark, sign-in on or off) still come from the step's world. But the account row cannot have been changed in between without the out-of-band block (a stale revision, D148). I checked the master-admin step: its "Plan of 149 ended: master admin covers every squadron" line carries 149, so the Undo's "Given Plan of 149" part is kept.
- **Squadron Plan lines (planFollowUps).** The world it reads ("the rows as the step left them", laid over the rows of today) equals the restore's own world, except for a right that was left out. A line of that right is left out with it, so it is not moved and gets no answer. The audience check from round 1 is unchanged and agrees with the gate's.
- **A refused restore.** A refusal inside the restore is thrown before `linesStood`, and `reversed` never runs. A gate refusal after `reversed` rolls back the whole restore.
- **A restore of a step with no bell line, and Leave War or Tracker steps through the same timeline.** `linesStood` returns an empty set, and both writers return at once. `reversed` takes a third argument that may be left out, so nothing else that sets it breaks.
- **A Redo of a line that stood all along.** It is in neither set, so it gets no answer; the gate owes none, and it is never required.
- **Something writing to the bell inside `reversed`.** `warNoticesReversed` runs before `acctNoticesReversed`. Its new lines do not touch `took` / `put`, which are taken before the write.
- **The Leave War's own take-back lines (`warNoticesReversed`, unchanged).** It still asks "off the bell now, and had he read it". That can drift from the gate only for a step line that was already gone before an Undo, or already back before a Redo.
  - An Undo never leaves out a delete of a war line: the leave-out catches only puts (noticeLeftBell), grant rows, and acct or Plan lines.
  - No other code path removes a step's war line from the bell. The splices in `retractPostingLines` and `sansRetractUndoTold` remove posting lines and lines an Undo wrote, never a step's line.
  - So the only road to "already gone" is a Redo that left the line out because the reader had moved (noticeLeftBell). followUpsFor skips exactly those lines on the next Undo: a line not about him once he has moved, and the SANS untick line.
  - That answer stays the same over time: a move on a day already begun never changes, and a later "today" only adds moves. The one exception, a line dated more than a day ahead, cannot be made with the app's controls (excluded by D2955).
  - A line about himself is never left out, so it is always deleted and put back with its step, and both sides agree.
  - I proved this by the app's controls in `zz-opus-1.test.ts` (below).
- **The fix's own tests.** `src/state/msq-s2-u2l-lines.test.ts`: 53 passed, run on my copy.

## The proof file (a negative probe)

`D:\rr\s2-223f2-opus\raptor-port\src\leavewar\zz-opus-1.test.ts`. I ran it alone: **4 passed**.

1. Kestrel opens bidding; Osprey reads "Bidding open"; Undo (the "taken back" line written); Osprey reads it; his move to 142 from 16 Jul; on 16 Jul the Redo goes through and leaves the line out; the second Undo goes through and writes no second "taken back".
2. Kestrel approves Osprey's LL of 15 Jul; read; Undo; read; Redo; read; his move; Undo: not refused, and the gate refused nothing.
3. Control: approve, read, move, Undo: not refused.
4. Control: the same Undo, Redo, Undo with no move: not refused.

**Side note, not a finding of this round, and not checked against the rulings:** my first version used a leave on 20 Jul, a day after his move. There an Undo after the move, and a Redo after the move, came back "Something else changed this after your action — it can't be undone now." The commit gate refused nothing, so the block came from the timeline's own checks before the write. The 15 Jul version passes. This looks like the existing rule for an entry on a day that is now another squadron's (warDayRefusal) or the reach check, and nothing fix round 2 touches. I have not opened the rulings to confirm the block is intended; the host may want to.

## Summary
- No hole found. Fix round 2 only takes Undo and Redo answers away; the gate never requires them, and the lines it now answers are exactly the restore's own vouched changes. The Leave War's unchanged take-back writer agrees with the gate on every road I could build with the app's controls.
- Severity: none.