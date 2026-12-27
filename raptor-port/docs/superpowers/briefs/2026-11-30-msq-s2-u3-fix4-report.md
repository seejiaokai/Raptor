Model: Fable 5.2 (claude-fable-5-2). Worked only in `D:/wt/a223-u3`. Nothing committed, pushed, built or locked; no full suite; the main folder, `HANDOFF.md` and every record file untouched. `npx tsc -b` from `raptor-port`: exit 0, after all changes.

## Result
R4-1 and R4-2 fixed by the reshape, red first. All 15 named test files green, one at a time.

## The shape built — `escBackAt` in `raptor-port/src/ui/UsersPanel.tsx`
The function now only builds one ordered list of candidates and has ONE exit: a single loop returns the first candidate drawn on the page. No key returns early; the search box `#accFind` is the last entry of every list. (`return null` after the loop is reachable only if the search box itself is not drawn.)

The order, the same five steps for every key — only step 1 differs by key:
1. **His place** (where the row was open): that exact row's button, then the heading over that list.
   - People key: his People row's button (People has no heading).
   - A squadron's fold key: his row under that fold, then that fold's heading (R2-2).
   - Archived fold key: his row in the Archived list, then the Archived fold's button — unconditionally, as the heading of the place he was working in (R4-1).
2. **Where he stands today**: his row under his home squadron's fold, then that fold's heading (R3-1).
3. Any row of his the page still draws.
4. The Archived fold's button — only if he is archived AND not deleted AND of the page's own squadron (R4-2: the `!deleted` test is the new part; a deleted man keeps his archived mark in the data, which is why round 3 sent the keys there).
5. The search box.

No fold is opened, no state written, no new words. `sheetfocus.ts` untouched. The function's comment is rewritten to state the one exit and the five steps.

**Fable's round-3 note (a man moved between two other squadrons unseen):** round 3's order kept — the old squadron's heading (step 1) before his row where he now stands (step 2). The reshape did not make the other order free: putting his new row first would need a test of "is he still of this place", and it would cut against "never another copy of the man while a row or heading of his place stands". Stated in the comment.

**One behaviour changed on purpose by the uniform order (not in a test):** a row opened in the Archived fold whose man is RESTORED unseen. Round 3 sent the keys to his People row; now, while the Archived fold still stands over other men, they go to the Archived fold's button (step 1's heading, the same rule as a group's row), and to his People row only when the fold is gone. Host's call if the old order is preferred — it is one line to move.

## Tests seen failing, then passing
- The three proofs copied to `src/ui/` on round 3 as built: `zz-astra-1-f3` 2 of 2 failed, `zz-fable-1-f3` 2 of 2 failed, `zz-opus-1-f3` 1 of 1 failed. After the reshape: 2/2, 2/2, 1/1 passed. The `zz-` files are deleted.
- Lasting tests in `src/ui/msq-s2-u3-page.test.tsx`, new block "fix round 4" straight under round 3's block, 3 tests:
  1. R4-1, fold still standing: Merlin and Osprey archived; Kestrel opens Merlin in the Archived fold; Merlin deleted unseen; Escape → keys on the Archived fold's button, Osprey's row still under it.
  2. R4-1, fold gone: Merlin the only archived man, same → no Archived fold, keys in the search box.
  3. R4-2: Merlin archived; Kestrel opens Osprey on People; Osprey archived and deleted unseen; Escape → keys in the search box, the Archived fold still folded.
- With round 3's `UsersPanel.tsx` put back for one run: those 3 failed, 32 passed. With the reshape: 35 of 35.

## Run after the fix, one file at a time, all green
`msq-s2-u3-page` 35, `msq-s2-u3-model` 20, `msq-s2-u3-edit` 14, `msq-s2-rejudge10` 27, `msq-s2-rejudge5` 83, `escwindows` 24, `msq-guard-rollcall` 49, `msq-sqnlist-escape-over-input` 4, `oilkeysback` 6, `msq-s2-d2826` 58, `msq-s2-row` 15, `msq-squadrons-panel` 17, `msq-users-filter` 19, `engine/inputs-readers` 7, `state/perms-scan` 2.

## Files changed
- `D:/wt/a223-u3/raptor-port/src/ui/UsersPanel.tsx` (`escBackAt` and its comment only)
- `D:/wt/a223-u3/raptor-port/src/ui/msq-s2-u3-page.test.tsx` (+3 tests, no new import)
Untracked leftovers in `raptor-port/.tmp/`: my `fix4-*` logs and scripts, `fix4-UsersPanel.keep`, `page.keep`, `sheetfocus.keep` (safe to delete). I put temporary trace lines into `sheetfocus.ts` and the test file while chasing a test problem and restored both from the copies; `git status` shows only the two files above changed.

## What a person will now see differently
Nothing to the eye, no new words. A keyboard user pressing Escape on an archived man's row after that man was deleted unseen now has the keyboard ring on "Archived" (or in the search box if that fold went with him) instead of nowhere; and after a People row's man was archived and deleted unseen, in the search box instead of on "Archived".

## Leads, unfixed
1. **Found while writing the tests, not an Escape road:** when the deletion IS drawn before any key is pressed (the page redraws by itself, judges the open row "gone" and closes it), the keys that were inside the row are left on the page body. Escape never runs, so `escBackAt` is never asked. Seen in the test page: my first version of the tests waited one tick between the delete and the Escape, the page redrew in that tick, and focus ended on the body. This is the row closed by the page's own judging, a different door from this brief's; it likely applies to every "row changed while it was open" close. Not fixed, not tested as a lasting test.
2. The restored-unseen change named above is by reading only, not run.
3. Not checked in a running browser: the ring landing on "Archived" and in the search box is the walk's to see.
4. Round 3's lead 3 stands (Cancel and Save by a press give the keys back nowhere).