# Reader "opus": blind read of U2L's fix round 1 (READ-U2L-FIX1.patch)

**Model: Opus 5.5 (claude-opus-5-5).** I did not write this code. I worked only in D:\rr\s2-223f1-opus.

**The report file was not written.** The harness refused to let me create C:\Users\User\AppData\Local\Temp\claude\37df10f156419f1e\cd53959f-c776-4b83-969a-b216af400349\scratchpad\read223\opus\report.md ("Subagents should return findings as text"). That folder exists but is empty. The whole report is below; please save it there yourself.

## Result: no hole found

No claim survived. I tried every road below with the app's own commands (sign-ins, Post out, "Undo post out", Admin → Users Save, the master mark, the top-bar Undo and Redo, another admin's change made on his own device, the midnight wake). Each one either saved correctly or was refused correctly by an existing, ruled refusal. The file the fix ships with, `src/state/msq-s2-u2l-lines.test.ts`, passes in my copy: 46 of 46.

## What I read
- The whole of `READ-U2L-FIX1.patch`, and `READ-U2L.patch` for context.
- In the finished code:
  - `state/perms.ts`: `postingRanIn`, `postingPassViolation` (the posting pass's own rule, lines 1408–1600), `planLineViolation` whole (4731–4900), `buildWorlds` / `savedWorlds`, `personAsSaved`.
  - `state/acctlines.ts`: `planFollowUps` and `acctFollowUps`.
  - `state/units.ts`: `unitRowsBefore` and `unitRowsAfter`.
  - `leavewar/state/store.ts`: how a saved posting keeps its done mark (`same`, about line 2105), `stintOpened`, `closeStintOnArchive` / `stintClosed`.
  - `leavewar/sync.ts`: `postOut`, `undoPostOut`, `acctNoticesReversed`.
- The rulings D2990, D2310, D2437, D1693 and D1699, as full rows.

## Explicit negatives (where I pressed, and found nothing)

### Fault 1: the wider "a posting ran here" test in `postingRanIn`
1. **The posting pass's own rule does not get wider.** In `postingPassViolation` (perms.ts 1446–1447), a record with no before-image, or with a changed date or outcome, is refused before `postingRanIn` is asked. So the new "changed here" case can only be reached through the Plan-line rule, as the patch's comment says.
2. **Within the Plan-line rule, a line still needs a real ending.**
   - "Posted out overseas" needs all of: a `lw.postout`, the posting found to have run, and `planEndHow` saying he was newly archived by his posting.
   - "Deleted" needs all of: a `lw.postout` or `person.delete`, and him newly deleted.
   - So the wider test cannot let through a line where no Plan ended.
3. **Archive also stamps the record as a run Overseas posting.** Its war half (`stintClosed`) writes the outcome "overseas" with a done mark. With the fix, a man whose SANS posting had run, then archived, now counts as "ran overseas" inside `person.archive`. But "overseas" is tied only to `lw.postout`, and Archive owes "archived". No line changes.
4. **"Undo post out"** is also a `lw.postout` command, but it clears the record's date, so nothing counts as run. A posting re-saved with the same date and outcome keeps its done mark and is not counted. The store's own sameness test (`same`) and the gate's (`passOutcomeOf`) agree, including on old records that carry only `poArchive`.
5. **The honest presses all save, and nothing is refused.** Proof file `src/state/zz-opus-2.test.ts`, run, 7 of 7 green:
   - V1: Ranger (made 142's admin) presses SANS today, then Overseas Sqn. Saved. The lines are signed "Ranger". Saber (master admin) gets both the posting's line and the squadron's line (decision 5).
   - V2: SANS, then Overseas Sqn, then "Undo post out" (the overseas line stays, decision 1), then Overseas Sqn again. Saved, and no second line.
   - V3: SANS today, changed to Overseas Sqn from tomorrow. Nothing is sent before its date. The midnight wake runs it unsigned, to Kestrel (149's admin), Mako (150's admin, holding Plan of 149) and Saber (master admin).
   - V4: the top-bar Undo after the change is refused with the ruled D350 words. Nothing changes.
   - V5: SANS, then no outcome, then Overseas Sqn, all the same date. Saved, lines signed "Saber".
   - V6: Hunter also given Plan of 150 by Mako. His SANS posting ran, then was changed to Delete. One line on 149's admins and one on 150's. Mako gets one of each, which is right.
   - V7: SANS ran for the 16th, then changed on the 16th to Overseas Sqn for the 14th. Saved, and told once.

### Fault 2: an Undo answers only readers still in the squadron's audience
6. **The writer's audience matches the gate's.**
   - The writer, `planFollowUps`, works out the audience over the rows as the step left them, which is the store now with the step's own rows laid on. The accounts are worked out the same way. Each person is read as saved, `storedPerson` or else `savedPerson`.
   - That is the same body as the gate's `personAsSaved`.
   - For an Undo, this equals the gate's world before the restore (`w.rowsB`, `w.acctB`, `w.personB`), because the restore only reverses rows the step itself touched. For a Redo, the writer uses the step's before-image, which again equals the world the Redo finds.
   - The gate demands no missing answer on a restore (its "every reader written" check runs only on a forward command). So the writer leaving someone out can never refuse the Undo, and I found no case where the writer adds a reader the gate does not owe.
7. **The fix agrees with D2310.** A man whose Plan of 149 ends loses 149's lines from his bell, read or not. So "his old line simply goes" is the ruled outcome, not a breach of D2437 / D1693's "a read line is answered".
8. **Roads tried.** Proof file `src/state/zz-opus-1.test.ts`, run, 6 of 6 green, and the commit gate gave no refusal in any of them:
   - R1, R2: nothing read. Undo, then Kestrel (149's admin) ends Mako's Plan, then Redo. This is both the "made a master admin" line and one of U2's own lines. The Redo is not refused, and the step's line is not put back to Mako. The replay leaves out a reader who is no longer owed.
   - R3: Mako read. Kestrel ends his Plan before the Undo. The Undo works with no answer to Mako. A later Redo works, with no copy to Mako.
   - R4: Kestrel read. The Undo answers him and he reads the answer. Osprey (made 149's admin) then switches Kestrel's sign-in off. The Redo works, with no fresh copy to Kestrel.
   - R5: Kestrel read. Osprey then makes Kestrel a member. The Undo works, and Kestrel is told nothing.
   - R6: Mako read. Kestrel ends Mako's Plan, then gives it back. The Undo answers Mako "Given Plan of 149 · Saber", and is not refused.

### D2990's edge: do the two lines ever disagree about an admin the run archives?
9. **Proof file `src/state/zz-opus-3.test.ts`, run, 2 of 2 green. The two lines never disagree.**
   - Set-up: Osprey (149's admin, given Plan of 142) is posted overseas on 149's war, and Hunter (142's admin, Plan of 149) on 142's war, both for the same date. Then the midnight wake.
   - Saber signed in: Osprey gets both lines about Hunter ("Posted out · archived, account suspended" and "Plan of 149 ended: posted out overseas").
   - Kestrel signed in: Hunter gets both lines about Osprey.
   - In every case the admin archived later gets both lines or neither, never one without the other.
   - This is because each squadron's war runs as its own command on the same wake, and the second command finds the other man still in place. Whether two such commands count as "that same run" under D2990 is a reading for him to make, not a fault this round. I name it only so it is seen; the lines do not disagree.

## Proof files (all inside my copy, run singly with `npx vitest run <file>`)
- `D:\rr\s2-223f1-opus\raptor-port\src\state\zz-opus-1.test.ts`: Undo and Redo answers after a reader leaves 149's audience (R1–R6), 6 passed.
- `D:\rr\s2-223f1-opus\raptor-port\src\state\zz-opus-2.test.ts`: a posting that ran, then changed on the Post out sheet (V1–V7), 7 passed.
- `D:\rr\s2-223f1-opus\raptor-port\src\state\zz-opus-3.test.ts`: D2990's edge, both lines or neither (B1, with two different people signed in), 2 passed.

None of these is a failing test, because no claim survived. They are kept as proof of the negatives above.

## Summary
- No hole found in fix round 1 (faults 1 and 2), the stale comment or the finished code it touches.
- Observation only, not a finding: on a midnight wake that runs two squadrons' wars, an admin the second war's run archives still gets both lines about the man the first war's run posted out. The two lines agree; whether this counts as "that same run" under D2990 is his reading to make.