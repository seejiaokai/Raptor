# Cloud walk, part 3 of 5: what adds to the count and what does not

Commit ce5d65f56274edad04dd98f0be21735156f18c30, bundle index-CW4p9e2k.js. The app shows Monday, Jul 13 · Today. Chrome 159.0.8154.112 at 1229; WebKit 26.5 at 402. thinking=high. 25 Dec 26, 12:49 to 13:09 UTC.

**No FAIL in the app.** Hunter acts, Saber looks after a reload. Each check compares View-only Sched, Edit Schedule, the Board, ⓘ, the top clock, "New to you" with its lines, and the day dots. Pictures: `pics/<run>/`; d = desktop, p1 = phone.

## Adds nothing, its line under "Everything" only

Each alone, then his Undo and Redo: 0 everywhere, desktop and phone.

- PASS a leave balance · d1, p1 `3-a-leave-balance-saber`
- PASS a grade · `3-a-grade-saber`
- PASS the balances' lock · `3-the-balances-lock-saber`
- PASS OIL given by hand · `3-OIL-given-by-hand-saber`
- PASS an NVG tick · `3-an-NVG-tick-saber`
- PASS a plan just made · `3-a-plan-just-made-saber`
- PASS a leave bid refused · d2, p1 `3-a-leave-bid-refused-saber`
- PASS the grades' list: added, renamed, other days, moved by keys, deleted; Undo of each, no Redo · `3-a-grade-added-in-the-grades-list-saber` and so on
- PASS, desktop only: OIL changed, then deleted (d2); OIL granted on the Leave War grid, and its Undo (d6); a refused bid put back to waiting (d6)

## Still counts

- PASS a CAT: 1; his Undo unseen: 0; marked: 0 · d1, p1 `3-a-CAT-changed-saber`
- PASS a leave approved: 1; his Undo unseen: 0; marked: 0 · d2, p1 `3-a-leave-approved-saber`
- PASS a plan switched: 1; marked: 0 · d1, p1 `3-a-plan-switched-Hunter-goes-back-to-Plan-A-saber`
- PASS a start changed beside a balance, a grade, OIL and the lock: 1 · d2, p1 `3-mixed-…`

Every number pressed opened a list with something in it.

## Beyond the scripts, desktop only

- PASS CAT and NVG in one Edit: 1 (d3)
- PASS a new plan with one start changed in it: 1 (d2)
- PASS a published day, balance and grade: 0; one start waiting: "1 pending", New to you 1 (d4)
- PASS approved leave she knew, then refused: 1. A bid refused, then approved: 1 (d5)
- PASS leave filed on the grid: 1 (d6)
- PASS Ranger, a member: bid refused 0, balance 0, leave approved 1 (d2)
- PASS Hunter sees nothing new from his own changes (d3)

## Recorded, not judged (all places agree)

- An approval put back to waiting by hand reads 2, as D4571 says; by Undo, 0 (d6).
- A plan made, then Plan A chosen again: 1 (d3).
- Other ticks (d3): IMC 0, SXO 1, SANS 1. SC DAY off reads 2: it takes SC NIGHT off too.
- A clock without a number can open an empty "Affects schedule" list; it says so and offers "Show everything".

## My scripts' mistakes, not the app's

Two FAILs in d2 searched for "Anvil", who had also signed the day; right in d4. Two stops in d3 looked for an answered bid after a reload; walked in d5.

## NOT DONE

- Fit, wrapping, exact looks: for the PC.
- A grade moved by dragging, mouse or finger: for the PC.

Pictures: 200. Branch: claude/cloud-walk-595-fixes-3.

END: 141 of 143
