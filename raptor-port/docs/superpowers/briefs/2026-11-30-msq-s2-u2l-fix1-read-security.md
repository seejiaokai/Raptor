# Security read — U2L fix round 1 (chat 223, 30 Nov 26)

**Model: Opus 5.5 (claude-opus-5-5).** I am the security reader, blind, on the copy D:\rr\s2-223f1-security. I did not write this code. I read the brief whole and, before any claim, the three documents it names (D2956): how-we-work-when-needed §The platform and the database, data-model §11 with its note of 8 Nov 26, and handover-dataverse's opening and agreements. Who may do what is the app's own roles, held by the page, the write path and the commit gate. The database refuses nobody. So any hole would be in the gate or the writers.

**The report file was not written.** The harness refused the write to `...\scratchpad\read223\security\report.md` ("Subagents should return findings as text, not write report files"). This message is the whole report.

## Verdict: no hole found

Nothing in fix round 1 lets a bell line reach the wrong person, lets an admin's own controls do what his rulings forbid, or opens the gate to something it should refuse. I also found no new honest press that is now refused.

## What was read
- `READ-U2L-FIX1.patch`, whole. It changes three things:
  - `state/perms.ts postingRanIn`: the new `changedHere` test (about line 1414).
  - `state/acctlines.ts planFollowUps`: the new `inAudience` filter (about lines 328–350).
  - The comment in `planLineViolation`.
- The finished code around those changes:
  - `postingPassViolation` (perms.ts about 1418–1480);
  - the order the gate's invariant asks its rules in (perms.ts about 5076–5095);
  - `planLineViolation` whole (perms.ts about 4731–4910);
  - `planEndHow` and `deletedParts` (acctlines.ts 144–157);
  - `adminLineAudience` (accounts.ts 469);
  - the store's done-mark rule and `forgetPersonFrom` / `arrivalKept` (leavewar/state/store.ts about 2101–2113, 2193–2261);
  - the pass's Delete branch (leavewar/sync.ts about 3340–3360);
  - `acctNoticesReversed` (sync.ts 2062) and the restore's put-back filter `acctLineLeftOut` (state/undo-wire.ts about 493–510), with where it is hooked in (undo-wire.ts about 815–830).
- The round's own test file `msq-s2-u2l-lines.test.ts`, run once: 46 of 46 passed.

## Explicit negatives — where I pressed and found nothing

**Fault 1's widening ("a posting ran here" now includes a done mark left standing while the outcome or date changes):**
1. **The app's own posting run is not widened.** `postingPassViolation` still refuses three things before it ever asks `postingRanIn`: a changed date, a changed outcome, and a record with no before-image (perms.ts about 1442–1447). For the app's run, the gate asks that rule before the Plan-line rule (perms.ts about 5078–5081). So inside that rule `changedHere` is always false. One detail: for a removed record, `changedHere` reads true, but the first branch also needs the record after the change to exist, so it changes nothing there.
2. **A line still needs a real ending.** Even when the widened check says "ran", the Plan-line rule owes "posted out overseas" only when `planEndHow` shows the man newly archived by his posting (`archivedBy 'po'`), and only in a `lw.postout` command. It owes "deleted" only when he is newly deleted. If the check misreads a record where the pass did not really run, no archive or delete happened in that command, so no line is owed and any line written is refused.
3. **Proof 1, `zz-security-1.test.ts`, passes.** This is the gate's rule asked directly, the same way the fix's own unit test asks it. The command is a Post out that changes SANS to Overseas Sqn, leaves the done mark standing, archives Hunter by his posting and ends his Plan of 149. Each wrong version is refused by the Plan-line rule:
   - a line to Hunter himself;
   - a line to Osprey (149's member, not a reader);
   - a line to Saber, the presser;
   - two lines to Kestrel;
   - Kestrel's line signed by Kestrel;
   - both lines unsigned;
   - the words "deleted" instead of "posted out overseas";
   - one reader's line missing, or none written ("…its change owes, missing");
   - the same lines in Admin → Users' Save (`account.access`);
   - the same lines in an Archive command (`person.archive`) with the archive done by hand;
   - Hunter archived by hand inside the Post out;
   - a done mark that is not the posting's own date.
   The control and "done mark cleared" stop at his own account's line rule first, because the hand-built command carries no line to Hunter himself. Both are refused either way.
4. **Proof 3, `zz-security-3.test.ts`, passes. It uses the app's own Post out sheet.**
   - Ranger (made 142's admin, not a master) posts Hunter out SANS today, then changes it to Overseas Sqn. It saves with nothing refused. Hunter is archived. Kestrel, Mako and Saber each get "Plan of 149 ended: posted out overseas · Ranger". Hunter and Ranger get nothing.
   - SANS today (it runs), then changed to Overseas Sqn from the 16th: no line now and nothing refused. Past midnight the app runs it, and the three readers each get the line unsigned.
5. **A Delete that removes the posting record does not reach this road.** The record goes only for a man who never arrived. His posting-out date cannot come before his arrival, because the save refuses that (store.ts about 2100). So he cannot have a posting that already ran SANS and is then changed to Delete. The second branch, which wants the before outcome to be Delete, is not affected.
6. **"Undo post out" and the top bar's Undo or Redo.** Undo post out clears the done mark, so nothing counts as run. The top bar's Undo refuses a posting step (D321, D350). An "overseas" line is tied only to `lw.postout`.

**Fault 2's narrowing (an Undo's answer only to readers still in the squadron's audience):**
7. **The writer can only narrow, never add.** The gate does not require answers to be written. So an answer left out can never refuse an Undo, and the writer cannot write an answer the gate refuses that it would not have refused before.
8. **The writer and the gate read the same world.** Both ask `adminLineAudience` with the same day.
   - The rows: the writer uses the rows as the step left them for the rows the step touched, and live rows for the rest. The gate uses the rows before the restore. These are equal, except for a row someone else changed since — and the restore's guardrails refuse or leave out such a row.
   - The accounts: the same overlay against the gate's accounts before the restore.
   - Each person: the stored row, else the roster as saved — the same body as the gate's `personAsSaved`.
   They could disagree only if the restore changed a reader's own person record. The only person fields the audience reads are archived, deleted and special. Archive, Restore and Delete are not on the top bar's Undo list (D350), so no restore changes them.
9. **A Redo's put-back to a reader who has left is dropped before the gate.** The restore's own filter, `acctLineLeftOut` (undo-wire.ts about 497), drops it using today's audience. The gate, judging the world before the Redo, agrees. The round's own Redo pin confirms it.
10. **Proof 2, `zz-security-2.test.ts`, passes. It uses the app's own presses, each with no refusal from the gate:**
    - Both readers read "made a master admin", then Mako leaves 149's readers. Saber's Undo goes through. Kestrel, still a reader, is answered "Given Plan of 149 · Saber". Mako is told nothing.
    - Mako's Plan of 149 is ended and then given back before the Undo. Mako is a reader again and is answered.
    - Saber makes Mako a master admin in between. Mako still reads 149 as a master. Both Undos go through, and Mako is answered.
11. **No answer goes to the presser or to the man.** Lines are written for the readers of the step's own lines. The step's actor is never among them, and the top bar's Undo reaches only his own steps (D148).

**Ruled out of scope by the brief:** fault 3 (D2990, closed). The two items filed under [BELL-WORDS-CLEAR]. Roads that need code typed into the browser's developer tools (D2955) — proof 1's hand-built command is used only to show what the gate admits, not as a road anyone can press.

## Proof files (in the copy, beside the code they test)
- `D:\rr\s2-223f1-security\raptor-port\src\state\zz-security-1.test.ts` — the gate against the fix's own command shape with one thing wrong, 14 tries. Ran: 1 of 1 passed. Printed: every try refused, as listed in item 3.
- `D:\rr\s2-223f1-security\raptor-port\src\state\zz-security-2.test.ts` — Undo answers through the app's presses, 3 cases. Ran: 3 of 3 passed. The gate's refusals were empty in each.
- `D:\rr\s2-223f1-security\raptor-port\src\state\zz-security-3.test.ts` — the Post out sheet, by a 142 admin, and on a date still to come. Ran: 2 of 2 passed. The gate's refusals were empty, and the lines were as listed in item 4.

## Summary
No findings. No hole found in fix round 1.