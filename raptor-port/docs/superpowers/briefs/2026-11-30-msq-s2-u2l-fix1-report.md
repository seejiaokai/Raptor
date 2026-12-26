# U2L — fix round 1: the builder's report (fresh Opus builder, 30 Nov 26)

Model check: I ran on Opus 5.5, as the brief asks.

**Status: Faults 1 and 2 are READY FOR INDEPENDENT REVIEW. Fault 3 is STOPPED, as the brief's own check says to; it goes to him.** I committed, pushed and built nothing, and I did not take the checks lock. Every change is in the main checkout, on branch `a223-s2`.

Before I touched the commit gate I read D2956's three documents: how-we-work-when-needed §The platform and the database, data-model §11 with its 8 Nov 26 note, and handover-dataverse §1–§2. What they say: who may do what is decided by the app's own roles and the app's own commit gate, and the database refuses nobody. Neither fix relies on the database refusing anything. Every fault here is reachable through the app's own buttons, so D2955 rules none of them out.

## What a person sees differently
- **Fault 1.** Saber posts Hunter out as SANS, and it runs. He then changes the Post out sheet to Overseas Sqn, or to Delete, with the same date. Before this round the whole Post out was refused with "That posting date was not taken.". Now it goes through. Kestrel and Mako get "Plan of 149 ended: posted out overseas · Saber" (or "… deleted · Saber"). The same works for a SANS posting that ran days ago.
- **Fault 2.** Saber undoes his own step after a reader has left 149's readers through someone else's change. Before, the Undo was refused for good. Now it goes through. A reader who has left gets no answer; his old line simply goes, as an unread one does.
- **Fault 3: no change.** Both lines still leave out a master admin who is archived in the same automatic run. See below for why I stopped.

## Changes, file by file (all under `raptor-port/`)
- `src/state/perms.ts`
  - **The fix:** in `postingRanIn`, the gate's one check for "which man's posting ran in this command", a posting now counts as run where:
    - its done mark stands on a posting whose outcome or date this command changed, or
    - the posting has no before-image.
    
    Before, it counted only where the done mark itself changed. A comment above it says why.
  - **The stale comment** (brief, "Not to build"): the comment at the head of `planLineViolation` that said U2L's endings "owe no line today" now says what the code does. The endings do owe lines. The whole-command "every reader written" check holds them in an admin's forward command. The app's own posting pass is never refused for a line it did not write. No behaviour changed.
- `src/state/acctlines.ts`: `planFollowUps` now answers a reader only if he is still in that squadron's audience (`adminLineAudience`). That audience is worked out over the same world the gate reads:
  - the restore's own rows (`rowsB`) and accounts (`acctB`);
  - each person as saved: his stored row, else the saved roster. These are the same two sources the gate's `personAsSaved` reads for `w.personB`.
  
  It is worked out once a squadron. `savedPerson` is newly imported. The gate is not touched for this fault.
- `src/state/msq-s2-u2l-lines.test.ts`: two new groups of tests, 13 tests in all (below). Their few helpers are added beside them: another person's change on his own device, Mako's Plan ended by Kestrel elsewhere, and a man's lines filtered by reader.
- `docs/data-model.md` §11, the `Notice` row: one clause for each fix.
- `docs/notifications-register.md`: the "posted out overseas" row (Fault 1) and the "made a master admin" row's Undo answer (Fault 2).
- No new, renamed or deleted file, so `docs/file-map.md` is unchanged.

## Fault 1's choice, and why
I took **Fable's step 1**: I widened the one shared check. I did not add a flag passed only from the Plan-line rule.

Why:
- The posting pass's own rule (`postingPassViolation`) refuses three things before it ever asks this check: a record with no before-image, a changed date, and a changed outcome. So for the pass, the new conditions can never be true. The pass keeps its strict reading by construction.
- A flag would make two answers to one question. U2L's "one body" for "which posting ran here" exists to stop exactly that.
- The line is still tied to a real ending. `planEndHow` still needs him newly archived by his posting, or newly deleted, in the command's own rows. The new gate test pins this: an outcome changed with nobody archived owes no "overseas" line, and is refused by name.

## Fault 3's check of the posting's own line, and what I did
**The check.** I ran Astra's proof (`zz-astra-1`) in a throwaway copy, with one probe line printing every line about Hunter after the midnight run. The copy is deleted. What it printed:
- The posting's own line, "Posted out · archived, account suspended", went to **Ranger only**.
- **Saber, archived in the same run, gets the posting line no more than he gets the squadron line.** (Kestrel gets no posting line either. That is expected: a posting line goes to the man's own squadron's admins, 142's.)
- The squadron line, "Plan of 149 ended: posted out overseas", went to Kestrel and Ranger, without Saber.

So both lines drop him today, and they agree.

**Why fixing the posting line is out of this job's reach.** Its readers are a recorded design of another job, `[POSTOUT-RUN-NOTICE]`:
- the register's row B12 says "the admins of today … every admin who can sign in at home there";
- the pass's own code says "The admins are read AFTER the outcomes, so an admin archived or deleted by his posting is not told";
- the posting rule in the commit gate holds that audience, read after the outcomes ("an admin archived by this very pass not told").

Fixing only the squadron line would make the two lines disagree. Changing both changes who is told by an earlier job's posting line, its gate and its record. That is a product choice for him, not a fix to U2L's own code.

**So, as the brief says, I STOPPED this fault.** Nothing of it is changed. Astra's step 3 (a check that every owed reader was written) is not added either. **For the host to put to him:** should an admin archived by a posting in the same automatic run still be told of the other men that run posted, on both lines (he would read them once restored), or on neither, as today?

## Every new test, seen failing first, then passing
1. **Seen failing.** I wrote the tests, then ran `msq-s2-u2l-lines` on the original code: 8 failed. One failure was a slip in my own test, not the old code: the control counted Kestrel's own lines about Mako. I fixed the test, and the gate case was rewritten (the riding hook never fires in a Post out that writes no bell line).
2. **Before the fix:** 7 failed, 39 passed, out of 46.
3. **Again on the original code, after the test changes:** I put the original `perms.ts` and `acctlines.ts` back for one run, then restored mine (`git diff --stat` shows only my edits). Again 7 failed, 39 passed.

**The seven that failed, and what they printed:**
- Fault 1, "SANS today, then the sheet changed to Overseas Sqn": `the change to Overseas Sqn is not refused: expected false to be true`
- Fault 1, "…and changed to Delete": `the change to Delete is not refused: expected false to be true`
- Fault 1, "a SANS posting that ran on its date days ago, changed on the 17th to Overseas Sqn": `the change to Overseas Sqn is not refused: expected false to be true`
- Fault 1, the gate case's control (the posting archives him; the line is owed): `archived by his posting: owed: expected 'a squadron's Plan line no change of …' not to match /a squadron's Plan line/`
- Fault 2, made a master admin, Mako read, Kestrel ends Mako's Plan, Undo: `the commit gate's refusals: expected [ Array(1) ] to deeply equal []`, the refusal being `"a squadron's Plan line answering no line this Undo or Redo takes back or puts back (notices/…)"`
- Fault 2, one of U2's lines (Saber ends Hunter's Plan), the same: the same refusal
- Fault 2, a reader switched off in between (Osprey, made 149's admin, switches Kestrel off on his own device): the same refusal

**Seen passing on the original code too** (controls and pins, as the proofs say):
- Fable's three controls: Overseas Sqn at once; SANS then Overseas Sqn, and SANS then Delete, with no Plan to end.
- "A posting with no outcome, then Overseas Sqn".
- The gate case's negative half: no archive, so no line owed.
- Fault 2's unread control.
- The Redo direction pin: the Redo is not refused, and Mako gets no fresh copy.

**After the fix:** `msq-s2-u2l-lines` 46 of 46.

## Counts of every file run (from `raptor-port/`, one at a time, `npx vitest run <file>`)
All green: **51 files, 1017 tests, none failed.**
- U2L: `msq-s2-u2l-lines` 46, `msq-s2-u2l-tap` 4.
- U2: `msq-s2-u2-lines` 26, `msq-s2-u2-replay` 43, `msq-s2-u2-gate` 18, `msq-s2-u2-doors` 40.
- Every `msq-s2-u2fix*` state file (30 files):
  - `appactor` 5, `enable` 9, `home` 2, `memberview` 5, `moveday` 1, `redo` 3, `told` 7;
  - `fix2-enable` 9, `fix2-moveday` 8, `fix2-posting` 9;
  - `fix3-d2903` 14, `fix3-moveday-astra2` 2, `-fable1` 4, `-opus2` 1, `-security1` 3, `-security4` 1, `fix3-moveday` 12, `fix3-placeholder` 4, `fix3-posting` 11, `fix3-role-off` 8;
  - `fix4-moveday` 85, `fix4-rename` 18, `fix4-squat` 18;
  - `fix6-gate` 19, `fix7-gate` 28, `fix8-gate` 45, `fix9-gate` 39, `fix10-gate` 35, `fix11-gate` 27, `fix12-gate` 35.
- The bell: `msq-acct-lines` 24, `msq-bell-audience` 8, `postout-notice` 27, `bellnotices` 47, `bellnotices-scenarios` 45, `person-delete` 22.
- Postings: `postout-outcomes` 31, `postout-roster` 44, `multi-sqn-fixread3-postlock` 5, `msq-war-a5-a6` 13.
- Undo, unchanged as required: `undo/timeline` 22, `timeline-cr` 19, `integration` 6.
- `msq-undo-rights` 11, `msq-guard-rollcall` 49 (R5 (d) green).

**Other checks:**
- `npm run lint:changed`: "no new finding".
- `npm run docsize`: passes ("every record accounted for"). Its only "over" lines are the old sizes of HANDOFF and OUTSTANDING, which it already defers (D29).
- Not run, as the brief says: `tsc`, the build, the full suite.

## Anything left
- **Fault 3:** stopped. The question for him is above.
- **Fable 3 and Fable's word note:** filed by the host under [BELL-WORDS-CLEAR], as the brief says. Not touched.
- **The gate case's design.** It asks the commit gate directly, with a command built by hand: the posting record, the man's row, his Plan of 149 removed, and the two readers' lines. A real Post out cannot run an Overseas Sqn posting without archiving him, so this is the only way to reach "the outcome changed, nobody archived". Under D2955 such a command is no road through the app's own controls; it is a unit test of the rule.
- **Words:** none added or changed.
- **Records (D200):** data-model §11 matches the gate change. No other list needed the rulings.
- **Rulings:** none this run (I am a helper; the host records).
- **Walk:** not done. It folds into the batch's FULL check.
- I touched no other worktree. The untracked files `git status` shows outside my five changed files are not mine.

## Ten-line summary
1. Fault 1 (high) is fixed. A posting that ran as SANS (or with no outcome) and is changed to Overseas Sqn or Delete on the same date is no longer refused, and 149's admins get the signed line.
2. The gate now counts a posting as run where its done mark stands on a posting whose outcome or date the command changed. The pass's own rule stays strict.
3. A line still needs a real ending. A new gate test pins this: an outcome change with nobody archived owes no "overseas" line.
4. Fault 2 (medium) is fixed on the writer's side. An Undo's answer goes only to a reader still in the squadron's audience, over the same world the gate reads.
5. The honest Undo, of "made a master admin" or of U2's lines, is no longer refused after a reader leaves through someone else's change (his Plan ended, his sign-in switched off).
6. Fault 3 was checked first. The posting's own line drops the same master admin, by another job's recorded design, so I STOPPED it, as the brief says. It is a question for him.
7. The stale gate comment is corrected. No behaviour changed.
8. Seven new tests were seen failing on the original code (twice), then passing; six controls and pins pass on both.
9. 51 files and 1017 tests are green, one file at a time. The code check finds nothing new, and the document check passes.
10. data-model §11 and the notifications register are updated. Nothing is committed or pushed.
