# Blind read — U2L fix round 2 — reader: fable

**Model:** Fable 5.2 (`claude-fable-5-2`). I did not write this code. I worked only inside `D:\rr\s2-223f2-fable`.

## Verdict: no hole found

No claim against fix round 2 survived. I found no road, by the app's own controls, where the new `took` / `put` rule drops an answer the gate owes, hands an answer to a line the restore did not move, or leaves an honest Undo or Redo refused. I found none for the unchanged Leave War take-back lines either.

The builder's file `src/state/msq-s2-u2l-lines.test.ts` passes in my copy (53 of 53, run alone).

## What I read
- `READ-BRIEF.md` whole, and `READ-U2L-FIX2.patch` whole.
- The finished code:
  - `state/acctlines.ts` — `linesMoved`, `movedHere`, `acctFollowUps`, `planFollowUps`, `accessParts`, `planLinesOf`
  - `state/undo-wire.ts` — `reversed`, `linesStood`, `leaveOut`, `acctLineLeftOut`, `planRestoreStuck`, `stepStuck`
  - `undo/timeline.ts` — `keptOf`, `applyRestore`, `restoreCommit`, `verifiedReplay`, `keySet`
  - `leavewar/sync.ts` — `followUpsFor`, `followUpsOwed`, `warNoticesReversed`, `acctNoticesReversed`, `retractPostingLines`
  - `state/perms.ts` — `acctLineViolation`, `planLineViolation` (the answer path), `restoreFollowUpOwed`, `followUpOf`, `noticesBefore`, `restoreLeavesOut`
  - `state/notices.ts` — `noticeLeftBell`, `noticeAboutHim`, `rightHolds`
  - `state/units.ts` and `state/accounts.ts` — the grant writers and `saveAccess`

## Explicit negatives

### The new hook and the writers
1. **Every restore goes through one place.** Only `restoreCommit` calls `linesStood` and `reversed`; `applyRestore` is called only by the top bar's Undo and Redo.
   - A step with no bell line gives an empty set, and both writers return early.
   - A Leave War or Tracker step is the same.
   - A refused restore rolls back whole; nothing of `stood` is kept.
2. **`linesStood` reads the right bell at the right moment.** It is read after the stores join and before the write. The bell is one global list, not one per squadron, so a line of another squadron is seen. A re-dated restore changes only sign-in and right rows, so the line ids match the step's.
3. **`linesMoved`** treats both shapes of a removal alike (a delete, or a put of nothing). A step that puts and deletes one line nets to neither `took` nor `put`, and the writers' own "on the bell now" test still stands behind it.
4. **The Undo arm of the squadron lines** (the round-1 road): the writer and the gate now ask the same question — is the line a change this restore really made. Both of the builder's tests reproduce green.
5. **The Redo arm, and the new part-by-part filter in `acctFollowUps`.** I pressed the premise "a right's line rides its right". For it to fail, the world the step recorded must differ from the world the restore found on a right whose line did move. I found only three ways those worlds can differ:
   - a right left out by the leave-out — its line is left out with it, so it is in neither set;
   - two rows for one right — the gate refuses that outright (probe 1);
   - the right changed by someone else since — the timeline refuses on the shared record before the writer runs (probe 5, the role-and-right Save, both View of 150 and Plan of 149: "A later change touches the same thing").
   So I could not reach a restore that changes a right while taking or putting no line of it.
6. **Parts that are not about another squadron's right** (the master mark, role at home, sign-in on or off) are never filtered, and the row they come from is never left out. "Made an admin of 142" carries the home squadron but is not in `RIGHT_PARTS`, and `acctLineLeftOut` finds no right row for it, so it is neither filtered nor left out.
7. **The Undo arm of his own account's lines by the app's controls** (the builder found no road; nor did I). Probe 2: made an admin with Plan of 149 in one Save, Undo, the presser loses the mark, Redo. The Redo is refused whole by `planRestoreStuck`, in the out-of-band words, so the half-restored state the Undo arm would need never arises.
8. **A Redo's fresh copy to a reader who left and came back** (builder's test 2 continued, by reasoning, not run): the line is put by that Redo, the gate's target is the replayed put, and the audience is read over the same world. They agree.
9. **The gate's answer path is unchanged** (`perms.ts` is not in the patch) and still opens only to a line naming a notice the restore verifiably wrote.

### The Leave War's own take-back lines (`warNoticesReversed`, unchanged)
10. The same "off the bell now, and had he read it" shape is there, but I found no road to it.
    - A war line is off the bell before an Undo only if a Redo left it out, and the only leave-out for a war line is "it left a moved man's bell".
    - `followUpsFor` refuses that same line (not at home on this war, or left his bell).
    - That state is permanent: a begun move never changes (D2119), and moving back does not bring the line back.
    - Lines about his own leave and his "no longer SANS" line never leave his bell, so a Redo always puts them back and the next Undo really takes them.
    - No step line is deleted by a non-step command: `retractPostingLines` takes only posting lines (not Undo steps), and `sansRetractUndoTold` only lines an earlier Undo wrote.
    - A line changed by another step is caught first by the timeline's shared-record conflict or the stale-revision check.
    - The Redo arm needs a line standing before the Redo; an Undo's removal of a war line is never left out.
    - This is by reasoning over the code, not by a test. A tidiness note only: handing the same `took` / `put` to `warNoticesReversed` would close the shape for good instead of relying on D2119.

## Seen outside this round's diff — not findings of fix round 2, for the host's call
All three are older rules refusing rightly, but in the generic words "That couldn't be completed just now.", on every press. D148 says such a refusal says who changed it. None gives a wrong line or a wrong right.

- **Probe 1** (`src/state/zz-fable-1.test.ts`, run, fails as written):
  - Saber (master admin) ends Hunter's (142's admin) Plan of 149; Kestrel (149's admin) gives it again; Saber's Undo.
  - Refused on every press; the gate printed `two rights holding for one account in one unit`.
  - Kestrel's give is a new row, so the timeline sees no shared record and cannot say "Kestrel changed this".
- **Probe 3** (`src/state/zz-fable-3.test.ts`, run, fails as written):
  - Ranger (142's admin, a master admin then) makes Hunter a member; Saber takes Ranger's mark off; Ranger's Undo (role back, Plan left out — works, no gate refusal); Kestrel gives Hunter Plan of 149; Ranger's Redo.
  - Refused on every press; the gate printed `Plan left on an account made a member`.
  - The state stays right (no member holding Plan, D2250).
- **Probe 4** (`src/state/zz-fable-4.test.ts`, run; the control passes, the other case fails as written):
  - Ranger (master then) in one Save makes Hunter a member and lowers Plan of 149 to View; Saber takes Ranger's mark off; Ranger's Undo.
  - Refused on every press; the gate printed `not an admin of u149`.
  - `stepStuck` blocks a right's row out of his reach "for good, in today's words" only where the step changes no account. This step changes one, so it falls through to the generic refusal — the very case fix read 2 said leaves his older steps out of reach.

## Words (Fable only, D2441)
- Fix round 2 adds no sentence a person reads. The answers it now withholds were wrong ones.
- One sentence seen while probing, older than this round: Ranger's **Redo** of a Plan he may no longer give says "Something else changed this after your action — it can't be **undone** now." (probe 2, `src/state/zz-fable-2.test.ts`; `outOfBandWords`, `undo/timeline.ts` line 848). He pressed Redo. Proposed for a Redo: "…it can't be redone now." Not a ruled sentence reworded — a proposal for [BELL-WORDS-CLEAR] or the wording pass.
- The two filed items (an unread Undo answer that outlives a Redo; "Given Plan of 149 · Saber" on an Undo's answer) showed up as described and are not reported again.

## Proof files in my copy (`raptor-port/src/state/`)
- `zz-fable-1.test.ts`, `zz-fable-3.test.ts`, `zz-fable-4.test.ts` — the three observations above. Each was run alone with `npx vitest run`, and each fails only on the older refusal named.
- `zz-fable-2.test.ts` — negative 7; it stops at the designed refusal of the Redo.
- Probe 5 (negative 5) was run and then removed: it stopped at the timeline's own conflict before reaching the writers.

## One line per finding
- None. **No hole found** in fix round 2.
- Observations outside the diff, all low: probes 1, 3 and 4 (a rightful refusal in generic words that never says who); the Redo sentence that says "undone".