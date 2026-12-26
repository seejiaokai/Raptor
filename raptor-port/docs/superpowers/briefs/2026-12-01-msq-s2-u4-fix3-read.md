Model: Opus 5.5 (claude-opus-5-5)

# Narrow read of U4 fix round 3 (af957c4ba, D:/wt/a225-u4): the fresh, blind Opus reader

**Verdict: no findings.** The fix is right and complete for round 2's read findings 1 and 2. I found nothing it breaks. Nine proofs pass on HEAD, and the page's own test file passes: 42 passed, 1 skipped (the KR skip that was already there).

## Why the `stillListed` change is exact (finding 1)
The old and new code give different answers in exactly one case: the hold. Everywhere else they agree.
- **When the list as it stood is taken.** `at` is taken only on a draw where the row is on the page. There are two small exceptions:
  - `toggle`'s own seen, which is a press on a drawn row.
  - The `!was` case after a landing. A landing sets the Archived tap itself.
- **So the old reading only differed under the hold.** For an archived man, the fold was open at that moment by one of four things: his tap, a match under the same search, a landing's tap, or the hold. Re-reading the stored folds with the stored search therefore gave "shut" only when the hold alone held the fold open. That was the bug.
- **Nothing else depended on the stored fold.** A press during the search can never be on record with the fold open at that moment. `pressArch` lets go of the hold first, and `at` is not taken again until the row is drawn.
- **Rows of men who are not archived are unchanged.** `rowInView(v, pid, true)` differs from the old call only when the man is in the archived list now. That means he was archived after `at` was taken. His `at.place` is then a string (People or a squadron), while `openPlace` gives null for an archived man. `at.people` was true and is now false. So he still closes, exactly as before.
- **The squadron folds were never in ListAt.** `rowInView` reads the fold rows whatever their fold state.
- **The Plan holder's guards are untouched.** U3's fifth-round protection for Mako (Plan lowered, then Undo, out of sight) rests on the search, the ticks, `place` and `people`. All four are kept.
- **Was the fold memory ever a separate guard for an archived row?** No. An archived man's `place` is null and his `people` is false. So whether he is still on the list depends only on whether the stored search and ticks keep him in the archived list. Previously, the stored fold re-read could only add a wrong "shut".
- **No leftovers in the code.** Nothing still refers to `archOpenIn` or `at.arch`.

## Passing the hold in `toggle` (finding 2)
- **The order is safe.** The hold is set after `openWork` succeeds. A refused open leaves the hold as it was. The same archived man pressed again takes the `closeRow` path first, because `rowPlace` is null for an archived man. On the next draw the hold is let go, since the open row is no longer his.
- **Any other man's row gets `setArchOver(null)`.** That is the same result as the next draw's let-go, one frame earlier.
- **A stale-screen press:** the archived man has left the archived list, but nothing was redrawn. The hold keeps the fold open, but he is not in its rows, so `drawn` is false. Through `left`, that gives "closed with the note", which is the same as round 2.

## Proofs (all green on HEAD)
File `src/ui/zz-fix3read-proof-1.test.tsx`, run alone: `Test Files 1 passed (1) · Tests 9 passed (9)`.

**Shared opening:** Merlin archived. Kestrel types "merlin", opens Merlin's row, types "Wizard", clears the search. The fold is now held open on Merlin's row.

**He left the list by no act of his (Merlin's row out of sight):**
- **A.** "zzqq" typed, Saber restores Merlin, search cleared. Nothing open, neither row counted, no note, no Archived fold.
- **B.** Another card shown, Saber deletes Merlin, back to Users. Nothing open, not counted, no note.
- **H.** The search "merlin" still typed, another card shown, Saber restores Merlin, back to Users. Nothing open, no note.
- **D.** "zzqq" typed, then his own Undo. Undo does not take back an archive in this build (D350), so this road does not exist. The row is held, "Wizard" kept, still counted, no note.

**Presses while the fold is held open on Merlin:**
- **E.** He presses Osprey's People row. Osprey opens on People, the Archived fold is shut as he left it, the archived row is not counted, no note. Cancel leaves nothing behind.
- **F.** He opens ▸142 by his tap and presses Ranger. Ranger opens under 142, Archived shuts, no note.
- **G.** He presses Merlin's row again. It closes, the fold shuts as he left it, not counted, no note.
- **G2 (StrictMode).** Merlin and Osprey archived. He presses Osprey: open, fold open, no note. Osprey again: closed, fold shut, no note.
- **G3.** Fold opened by his tap, Merlin's row open. He types "o", presses Osprey's row, clears the search. The fold is open on Osprey, no note.

## Explicit negatives
- **No row held after it left the list by no act of his.** Checked for a People row, a squadron fold's row, a Plan holder's short row and an archived row. Restore, delete and archive by another admin are caught by the judge's `arch`/`gone`, or by `place`/`people`. A tick or search no longer matching is caught by `stillListed`, as before. A midnight move or a right ended goes through the judge, unchanged.
- **No row drawn OPEN later with no press,** when he never put it out of sight himself.
- **No silent close of a row he put out of sight himself.** Checked through a search, a tick, his own "▾ Archived" press, and another card. Round 3's own P2, P3 and P4 tests also pass.
- **Comments:** the two comment blocks now match the code: the fifth-round note above `useRingLanding` and the ListAt/R3a block.

## What I could not check
- No browser test, no build, no `tsc -b`, and not the whole suite.
- I ran only `msq-s2-page.test.tsx` among the existing files.
- I did not test the stale-screen press (a store change with nothing redrawn), because the test page redraws on every store change. Its result is reasoned above, not run.

## Files
I created only `zz-fix3read-proof-1.test.tsx`, and I deleted it. `git status` now shows `raptor-port/.tmp/`, which was there before me, and `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u4-rewalk-brief.md`. That brief is not mine; it appeared while I was working.