# Second order: the sign-off boxes, and three corrections (chat 486, same plan, same limits as your first order)

The host read your whole diff. It stands, with these changes. Commit nothing.

1. **The file count is authorised.** In `src/ui/msq-guard-rollcall.test.ts` the count of two-squadron files goes from 9 to 11, with its
   title, its label and the head comment's "nine". Keep the check on every file's name as strict as it is.
2. **`leavewar/sync.ts askFiledOil`: you narrowed `open` to one squadron. The plan's 1a said to leave it, and you did not report it.** A single
   filing that runs across a man's move, where the only day off is on his new squadron's part, is now never asked at the filing.
   Write that case as a failing test first, in `src/ui/msq-oil-list-filed-sqn.test.tsx`. Then: work out everything open among what was
   filed, whatever the squadron, as before; separately, what stands on the filing squadron's own list. More than one on that list and
   he may answer it: open the list, naming the squadron. Otherwise, with anything open, the single question of the first one, as before.
3. **Ruling numbers.** D4247 was replaced on 20 Dec 26 by D4280, and D2245 by D4281. In the code comments and test titles you wrote or
   changed, cite the new ones. In comments you did not write, change D2245 to D4281 only where Task 6b makes the comment untrue.
4. **Task 6b is authorised: he said "yes fix the sign-off boxes too" (D4281; read its full row:
   `grep -h '^| D4281 |' .claude/decisions-full/people-accounts.md`).** The second half of `engine/publish.ts signPeople` (`SIGN_MORE`)
   offers a master admin or a Plan holder only where he is with his own squadron on the day signed. The engine asks the installed
   answer (`engine/roster.ts`), never the war. With nothing installed, as today. The name already signed stays, by the `keep` line. Fix
   the comments that say a master admin is always offered (`engine/publish.ts`, `state/sign-more.ts`).
   Tests, red first, in `src/ui/crew-with-us.test.ts`, each in SKED CK, PLANNED BY and APPROVED BY, and CUR CK unchanged: Saber, a master
   admin with the Scheduler tick, posted overseas from Fri 17 Jul, looked at on Wed 15 Jul: offered for Thu 16 Jul and not for Sat 18 Jul,
   on 142's schedule and on 149's; a last admin whose posting waits past its date; a master admin with a post-in still to come; Hunter
   with Plan of 149 and a posting ahead on 142, on 149's schedule; a man posted out as SANS from Fri 17 Jul, still offered on Sat; a
   name signed before he left, still shown and offered; a held sign-off for Saber on 149's Saturday, his posting saved behind the open
   list, not signed by Save or by Later.

Files: those of your first order, and `src/state/sign-more.ts` (comments only). Run each touched test file, every test file naming
`signPeople` or `SIGN_MORE`, `npx tsc -b` and `node reference/tfin.js`. Say in your last message every place you departed from the plan or
this order, however small, and what you did not check.
