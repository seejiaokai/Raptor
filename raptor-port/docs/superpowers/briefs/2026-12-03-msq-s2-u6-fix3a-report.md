Model check: I am Fable 5.2 (claude-fable-5-2). Fixer A of U6 fix round 3, worktree `D:/wt/a232-u6`, branch `claude/msq-s2-u6-232`. Not pushed.

## Commit
- `56711faaf` — "U6 fix round 3, Astra 1 and Astra 2 / security R-1: the Save guard counts changes, and holds the sign-in's name (D3101)". One commit for both faults: they share the one guard, and the count is one piece of code. Named paths only: `raptor-port/src/ui/UsersPanel.tsx`, `raptor-port/src/ui/useraccess-model.ts`, `raptor-port/src/ui/msq-s2-u6-d3101.test.tsx`, `raptor-port/src/ui/msq-s2-rejudge.test.tsx`, `raptor-port/src/ui/msq-s2-rejudge6.test.tsx`, `raptor-port/src/ui/msq-s2-row.test.tsx`.

## Each fault — cause and fix
**Astra 1 (sign-in renamed under the open short row).**
- Cause: the short row's hold of his access (`accessOf`, UsersPanel.tsx) held the account id, role, on/off and lines, but not the sign-in's name.
- Fix: the name is now in `accessOf`. His own name, callsign and seat stay out (reading 2 unchanged).

**Astra 2 / security R-1 (access changed and changed back).**
- Cause: the Save compared only values at the Save with values at the opening, so a change and its reversal left no trace.
- Fix: every opened row now holds a mark, `OpenedOn.mark`, taken in `judgedNow`: the length of the command layer's stream (`commandStream()`, where each landed change is one revision bump, Undo and Redo restores included) and the account id he held. The new `accessChangedSince(pid, mark)` in `useraccess-model.ts` reads every change recorded after the mark. The short row's Save stops if the values differ or `accessChangedSince` is true.
- What counts: a change to his `settings/account:<id>` row in pid, name, role, adminOf, master or on; and any put or delete of a `settings/grant:<id>` row of his account, so a grant deleted and made again counts.
- What does not count: other fields on the account row (bell-seen position, timestamps, `kept`). Otherwise his own bell-reading would stop an admin's Save.
- The baseline refreshes only where `judgedNow` is called: a fresh opening, the archived row's own write (`ownWrite`), and the "Edit on" jump's fresh open. A cleared stream reads as changed.

**The whole row (U1's guard) had the same hole, narrower — fixed the same way.**
- Its copy is compared on every draw, so a change put back is missed only when both land before the next draw.
- Proved red on the old code: Osprey's whole row with a new sign-in name typed; Saber gives him View of 142 and takes it back within one draw; Save wrote the name.
- Fix: one line in `judgeRow`, `if (!on.short && accessChangedSince(pid, on.mark)) return 'changed'`, for the whole and the archived row. The short row is not asked there, because it follows the store live and asks only at Save.

## Tests, red then green
- **Red on the tip:** the repro file's two describes, 8 of 8 failed for their stated reasons.
- **Moved:** both describes now sit in `msq-s2-u6-d3101.test.tsx`. I added four more tests there:
  - his sign-in renamed and named back, with a pick made;
  - opened again after a refusal, the Save writes;
  - a pin that Ranger's View taken and given back does not stop Hunter's Save;
  - the whole-row test above.
- **Red proof of the D3101 file against the old code** (fix reversed, then put back): 10 failed, 8 passed. The 10 are the 8 moved, the rename put back, and the whole row.
- **Green with the fix:** 18 of 18.
- **Repro file:** `msq-s2-u6-repro.test.tsx` is still untracked. My two describes and the helpers only they used are removed; the other six describes are untouched and still fail (8 tests, fixer B's).

## Four older tests re-pointed
Each held the old reading and carries a comment saying why it changed. Each now expects nothing sent, the note and the row closed, and then, after a fresh opening, the original "sends 149's line alone".
- `msq-s2-rejudge.test.tsx` §2 A3 Saber, and `msq-s2-row.test.tsx` V4b (Saber, Hunter): the admin's own Undo of a rename under the open short row, then Save sent the line. Under Astra 1's settling plus reading 3 (own Undo counts), that Save now stops.
- `msq-s2-rejudge6.test.tsx` §36, second test: Saber takes Ranger's View and gives it back, Kestrel picks None again, and Save sent it. That is the value-only reading itself. §36's first test still passes unchanged.

## Counts
- `npx vitest run src/state/msq-s2 src/ui/msq-s2 kbscroll users-fit onedoor`, plus the 11 other test files that touch UsersPanel or useraccess-model, plus `src/command`: 91 files, 2031 passed, 1 skipped, 8 failed. All 8 failures are fixer B's reproducers in the repro file.
- `npx tsc -b`: clean.
- `npm run lint:changed -- --base HEAD --include-untracked`: no new finding.
- No browser run and no checks lock: nothing in layout or scrolling was touched.

## Not fixed, and why
- **The whole row's callsign.** The count covers his access and his sign-in's name, not his callsign, nor the archived row's "callsign taken / next free" facts. Those live on the people record, not the account or grant rows. A callsign changed and put back between two draws would still pass the whole row. I left it because reading 2 keeps callsign out of "access" for the short row, and counting people-record changes is a larger change.
- **Product question for the owner.** With the short row open, any change of the man's access, even one the admin then sees on screen and picks over on purpose, stops the Save until the row is opened again. That is D3101 word for word, and the build already did it for a net change. §36's second test is the worked case of it.
- **Two real browser tabs** stay outside (the brief's exclusion). The count reads this tab's command stream.

## Proposed §7.11 lesson lines (after 41)
- **42.** A guard that compares "what it is now" with "what it was when opened" cannot see a change put back. Every scenario list for a "changed while open" guard carries a change-and-put-back case, by another admin and by Undo then Redo, and the guard holds a count of changes, not only values (U6 fix round 3, Astra 2 / security R-1).
- **43.** When a guard holds "his X", list every stored field of X and give each a written in or out before the tests are planned. The short row's hold of "his sign-in" left out the sign-in's name, and no planned test renamed it (Astra 1).
- **44.** A test that passes only because a change was put back, or because a field was left out of a guard, pins the hole. When a guard is widened, search the older tests for the same steps and re-point them in the same change. Four here held the reading before it.