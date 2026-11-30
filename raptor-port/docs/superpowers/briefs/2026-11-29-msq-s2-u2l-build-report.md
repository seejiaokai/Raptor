## U2L report — D2808's four bell lines (Brief 2, BRIEF 2 §9 shape)

**Status: READY FOR INDEPENDENT REVIEW.** All of it is built. Nothing is committed or pushed; no build, no lock, no whole suite.

### What a person sees differently
- 149's admins now get one bell line, under the man's name, when his Plan of 149 ends without anyone at 149 pressing anything. The readers are 149's own admins, its Plan holders and the master admins; never the man himself and never the presser.
  - "Plan of 149 ended: archived · Saber"
  - "… posted out overseas": signed "· Saber" when Post out ran it at once; unsigned when the app ran it on its date. In the unsigned case the admin who was signed in when it ran is told too.
  - "… deleted · Saber": the same signing rule (by hand, or a Delete posting).
  - "… made a master admin · Saber"
- Saber (master admin) gets both the posting's line ("Posted out · archived, account suspended") and the squadron's line about one overseas run, as card 15 draws.
- A tap on any of the four marks it read, opens nothing, keeps the same squadron in view, and the line stays as the record.
- When an Undo takes back a squadron line its reader had already read, that reader now gets a new line saying what is true now. This applies to U2's lines too. An unread line simply goes. A Redo after he read that answer tells him again with a fresh unread line.
- The one timing change people might notice: a posting woken inside someone else's command (an archive, a restore, a delete or Post out of another man) now runs straight after that command as the app's own step, not inside it.

### Changes (all under `raptor-port/`)
- `src/state/notices.ts`: the four new changes and their words. The squadron-line writer can carry a pointer to the line it answers.
- `src/state/acctlines.ts`:
  - The one body that says which change owes which squadron line now takes what became of the man (archived, overseas or deleted, read from his record before and after). A new helper lists what a delete ends.
  - The writer `tellAccess` gains a "by the app" flag (unsigned squadron lines). It also walks a deleted man's account, which is gone after the delete.
  - New `planFollowUps`: the Undo/Redo answer to a read squadron line.
- `src/state/person-delete.ts`: the hand delete now writes its lines.
- `src/leavewar/sync.ts`:
  - The flag is passed at the two pass calls.
  - A pass raised inside any command except the Post out that saved that very posting waits, then runs as its own command.
  - The Undo writer also writes the squadron answers.
  - Small reshape: `takeBack`'s body moved into an inner function so the "which posting is this command saving" marker holds for the whole command.
- `src/state/perms.ts` (the commit gate):
  - `person.delete` may now create notices.
  - New shared helper `postingRanIn`: which man's posting ran in a command, with which outcome. The posting pass's own rule and the Plan-line rule both use it.
  - The posting pass's own rule now hands squadron Plan lines to the Plan-line rule, and no other kind.
  - The Plan-line rule (`planLineViolation`) gains:
    - **The pass branch:** the app's own pass may write "posted out overseas" or "deleted" only for a man whose posting ran in that very pass. Lines must be unsigned, dated today, to the audience as it stood before, one per reader, never to the man.
    - **The delete case:** a deleted man's account is gone after, so what he held before is read from before.
    - **Type ties:**
      - "archived": only Archive (`person.archive`).
      - "posted out overseas": only a Post out (`lw.postout`) that ran his posting in that command.
      - "deleted": only the hand delete (`person.delete`), or a Post out that ran his Delete posting.
      - "made a master admin": only the two commands that set the mark (`account.master`, `account.access`), or their verified Undo/Redo.
    - **A narrow path for an Undo's answer:** the answering line must name a squadron line that this very restore takes away or puts back, to the same reader, in the owed words, one each. A line carrying that pointer anywhere else is refused.
- **Tests:**
  - New: `src/state/msq-s2-u2l-lines.test.ts`, `src/ui/msq-s2-u2l-tap.test.tsx`.
  - Re-pointed: `src/state/msq-s2-u2-lines.test.ts` and `src/state/msq-s2-u2fix4-moveday.test.ts` (below).
- **Records:** `docs/data-model.md` §11 (the `Notice` row's U2L paragraph; the `Person` row's delete clause), `docs/data-schema.md` (the new `sqplan` values and the answer pointer), `docs/notifications-register.md` (four new rows; "Not yet … until U2L" replaced), `docs/file-map.md` (new entry naming both new test files).

### Every test seen failing first
I copied the branch's original five code files back over mine, ran both new files, then restored mine (`git status` confirmed).
- `msq-s2-u2l-lines`: 23 failed, 10 passed.
  - Failed: every line test (1, 2, decision 5, 3 ×3, 4/5 ×3, 6 ×2), both read/unread Undo tests, two squadrons, both words tests, the gate control, the forged projection pass, the three pass forgeries, decision 7, decision 1.
  - The projection forgery and the pass forgeries failed because the old gate refused them in other words ("the posting pass may change only the men it posts out…"), not by name. Decision 7 failed with Saber's own archive refused ("That did not save").
  - Passed on old code: test 7's plain Undo/Redo (vacuous then — I have since added the premise "his two lines"), the three forged-by-name gate tests and the riding reader/stamp/unsigned test (the old gate already refused these by name: they hold both before and after), and five pins.
- `msq-s2-u2l-tap`: 4 of 4 failed (the premise: no line on Kestrel's bell).
- Decision 7 checked separately: with the deferral switched off, its test fails ("Saber's own command is not refused: expected 'That did not save' to be null").
- The old U2 pins failed as expected after the build: "archived", "posted overseas", "deleted", "made a master admin".

### Re-pointed by name
- `state/msq-s2-u2-lines.test.ts`, "pin: D2808's four endings write no line…": all four kept, each now asserting its line (Kestrel ← … · Saber). The describe is renamed "D2808's four endings, each its line…".
- `state/msq-s2-u2fix4-moveday.test.ts`: two tests changed because of decision 7. They said a mover's posting "runs inside the other man's door". Now it runs at that same press as the pass's own command; the posting still runs, the man is still deleted, and no telling is sent again. The tests are:
  - "control: a move told already…"
  - "a move refused and held today…"
  - The commands expected changed from none to one posting command. Nothing else changed; a comment names the decision.

### Checks (from `raptor-port/`, one file at a time)
- **New and re-pointed files:** `msq-s2-u2l-lines` 33/33, `msq-s2-u2l-tap` 4/4, `msq-s2-u2-lines` 26/26, `msq-s2-u2fix4-moveday` 85/85 after the re-point (it was 2 failed / 83 passed before).
- **The rest of the list, all green, 62 files:**
  - `msq-s2-u2-tap` 4, `msq-s2-u2fix-tap` 5, `msq-s2-u2fix2-postsheet` 5, `msq-s2-u2fix4-signin-box` 9, `msq-s2-plan` 4, `msq-s2-asis` 24.
  - Every `msq-s2-u2fix*` state file, 32 files, all green, including fix6 to fix12.
  - Bell: `msq-acct-lines` 24, `msq-bell-audience` 8, `msq-bell-rights` 14, `msq-posting-failed` 9, `postout-notice` 27, `msq-bell-show` 6, `bellnotices` 47, `bellnotices-scenarios` 45, `holnotice` 36, `signin-kinds-cells` 22, `person-delete` 22, `person-delete.wire` 3.
  - Postings: `postout-outcomes` 31, `postout-roster` 44, `multi-sqn-fixread3-postlock` 5, `msq-war-a5-a6` 13.
  - Others: `piece-b-tables` 25, `reshape-plan-audit` 9, `reshape-plan-audit-read` 4, `accounts` 44, `units` 22, `save-access` 29, `msq-undo-rights` 11, `msq-guard-rollcall` 49 (R5 (d) green), `edit-rights-readers` 4.
  - Unchanged as required: `undo/timeline` 22, `timeline-cr` 19, `integration` 6.
- **Security pins**, each copied into `src/ui/` alone, run, and removed; no `zz-` file left behind:
  - fixread9 proof-1: 8/8. fixread9 proof-2: 7/7.
  - fixread11 proof-1: 5/5. fixread11 proof-2: 2/2.
  - **fixread10 proof-1: 1 failed, 5 passed — not caused by U2L.** The failing case is "Kestrel picks None on Mako…; Saber makes it Plan; Save — the Plan stays". It fails identically on the branch's original code (I re-ran it with the original files copied back). The host's earlier rerun shows 6/6, so something merged after that pin was written changed it. Left for the host.
- `npm run lint:changed`: "no new finding". `npm run docsize`: passes; its only "over" lines are HANDOFF and OUTSTANDING sizes, which were already over and are deferred (D29). `tsc` and the build were not run (left to the host, as told).

### Readings built (open points 1–7, each the agent's reading)
1. "Undo post out" after an overseas run: the line stays, and his Plan of 149 stays ended (pinned).
2. A read line taken back by an Undo is answered, an unread one simply goes, a Redo tells again — on every squadron line kind, through the one writer and the narrow gate path. **No new words were needed:** the answers are the existing ruled words ("Given Plan of 149", "Plan of 149 ended", "Plan of 149 ended: made a master admin"), so no stop.
3. Made a master admin: the tap opens nothing. The test is named "— changes at U3".
4. **Signing a Post out made today:** I kept "the posting runs inside the Post out command". That is how it already works, and the gate checks the signer against the posting that ran in that same command. Checked on both wars:
   - Saber on 142's war: signed.
   - Kestrel on 149's war, which loads at his sign-in: signed "· Kestrel".
   - A posting set on 149's war and run on its date from its stored war while Saber is on 142: unsigned.
   - Finding: there is no road to a Post out "at once" on a war that is not loaded. Post out writes only the loaded war, and every posting sheet (Admin → Users' included) works through it. So the open point's "made unsigned by a later run" case does not arise from the app's controls.
5. Saber gets both lines about one overseas run (tested).
6. Every new line carries today, the day the app ended the Plan; a pass that runs late carries the day it ran. Not tested separately.
7. Built as the decision says, and tested: Saber's own archive is not refused, and the posting runs straight after, unsigned.

### Words
Only his ruled words from the brief's §4. There was no Fable review (none needed, D2441).

### Open items / left
- `OUTSTANDING.md` has no U2L item. D2826's item was archived, and U2L only appears in `HANDOFF.md`. I did not invent one; the host should decide whether it needs one.
- The fixread10 proof-1 failure above (not caused by U2L).
- `.claude/skill-observations/log.md` shows as modified; I did not touch it (a hook did).
- `state/undo-wire.ts` and `ui/topstate.ts`: no change needed or made.
- D2956's required reading (the platform section, §11 with its 8 Nov 26 note, the handover §1–§2) was done **after** the gate was built, not before. I checked the build against it afterwards: the gate is the app's own check, as those say, and nothing in the build relies on the database refusing anything.

### Ten-line summary
1. The four D2808 lines are written, to the rows-before audience, never to the man or the presser.
2. Archive, the hand delete and the master mark sign with the presser.
3. A Post out run at once signs with the presser, inside its own command.
4. The app's posting pass, on either war, writes them unsigned, bound to a posting that ran in that very pass.
5. A pass raised inside any other command now waits and runs as its own (decision 7).
6. The gate ties each ending to the commands that really cause it and refuses forged ones by name.
7. A read squadron line taken back by an Undo is answered in existing words; an unread one goes.
8. Taps open nothing and mark the line read; the master's case changes at U3.
9. Two old pins were re-pointed (each now its line) and two posting tests changed for decision 7.
10. 66 files green one at a time; one old security pin red on the original code too; lint and docsize pass; nothing committed.

Rulings: none this run (I am a helper; the host records). Walk: NOT DONE (it folds into the batch's FULL check).
