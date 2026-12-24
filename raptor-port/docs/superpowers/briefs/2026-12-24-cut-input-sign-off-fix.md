# Work order: the sign-off names that stay when a cut-out input changes (R2-1, its signature half)

For [ASTRA-LOOK-BACK-FAULTS]. Written by chat 569, 24 Dec 26. His yes to building it now, on its own: "all as recommended",
24 Dec 26, question 1 of `../../mock/2026-12-24-lookback-questions/index.html`. That is not his "merge live".

**The fault, live today.** Friday is published. Hex is away on an overseas duty (OD) filed as one input with three others. A
scheduler changes the remark for Hex alone, so Hex has an input of his own. The four sign the amendment. Someone then deletes,
rejects or changes Hex's duty: the four names stay, and the amendment goes out with Hex free. By D103 they must clear, and
return if the change is put back.

**Where these papers are.** This order, the plan, the question page and D4491 to D4497 are on `claude/frosty-mcnulty-b7a359`, not on
`main`, until chat 569 closes. Read them with `git show origin/claude/frosty-mcnulty-b7a359:<full path>` (Git Bash: `export
MSYS_NO_PATHCONV=1` first). Never merge that branch into yours. The backlog item's new text is there too: say in your own `HANDOFF.md`
block what you change in it.

**Read first, in this order.**
1. `../plans/2026-12-24-lookback-published-fix-plan.md`: §1 (the cause, the cure in part (a), its two traps, the doors, the
   tests), §6 step 1, §7, and §10 for what was tried and what was not. **Build part (a) alone.** Part (b), the words, waits.
2. These rulings' full rows: D103, D178, D98, D189, D736, D1393, D2868, D2869, D2895 (the shell's grep over `.claude/decisions-full/`).
3. The saved test: `2026-12-13-c389-look-back/tests/R2-1.test.ts`, and the row in `faults.md` beside it.

**The plan was read against the joined branch, not `main`.** On `main` find each function by name (`frozenInputMatch`, `inputAxes`,
`currentBindNow`, `pendingKey`, `inpDetailKey`, `placeOf`) and read it again before building. If one is missing or works
differently there, say so and settle it before writing code. A fresh Opus compared them on 24 Dec 26, by reading alone: the cause is on
`main` in the same shape, so part (a) can be built there, and the saved test needs nothing `main` lacks.

**How.** Opus 5.6 builds, on high thinking; every reader and walker on high (D4340, D4486).
- A new branch cut from `origin/main`, its upstream unset, in this chat's own copy.
- The test first, red on `main` for the reason above, its check of the words split out and left for part (b). Then the cure, then §1's other tests.
- An input with no cut-out piece keeps exactly today's fingerprint, so no other signed day loses its names. A day already signed with
  a cut-out waiting needs its names once more (stored data only, D56).
- Leave alone whatever the plan does not name: the count stays one item, the issued side stays, no word on screen changes.
- **Files:** `raptor-port/src/engine/inputs.ts`, `raptor-port/src/engine/publish.ts`, tests, and the contract line in `raptor-port/docs/engine-rules.md` (what a signature binds to).
  Message first (D302): the holder of `claude/msq-guard-496` (chat 564), which changes both files, and of `claude/draft-count-handover-360`
  (chat 566), which changes `publish.ts` and whose design splits `inpDetailKey`. The fix reaches them when they next bring `main` in: ask
  chat 566 to run these tests again then.
- **[SIGNED-DAY-NAMES] (D4496) is not in this job:** a day signed but not yet published keeps today's behaviour here.

**The check: FULL, high risk (the published record).** The roll-call, then a walk of 12 to 15 steps, about 15 minutes a walker,
by a fresh Opus and a second fresh Opus (D4342, D4365), its scenarios designed by Astra and a fresh Opus, blind (D4345); a reader
after the cure; three blind code reads, two Astra and one Opus (D4341). Astra's allowance is out until 27 Dec 26, 5:58 am: until
then a fresh, blind Opus or Fable takes each of its seats, nothing owed (D3464).

**He was told, and accepted:** for a while the list behind "1 pending" will not say exactly why the names cleared. **He was not told**
that for a rejected duty the line still reads "his own now", which is untrue. Tell him so plainly before asking for "merge live".

**Done means:** the saved test and §1's pass, GitHub is green, the walk has its pictures, the reads are settled, the pull request is
open and its preview link is with him, the backlog item and this chat's block say so. Then wait for his "merge live".
