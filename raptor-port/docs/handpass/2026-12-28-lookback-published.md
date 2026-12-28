# The published record's look-back fixes — the evidence sheet (chat 626, 28 Dec 26)

[ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`. The plan: `../superpowers/plans/2026-12-28-lookback-published-rest-plan.md`.
Written as the check goes; a blank cell is a place nobody has looked at yet.

## 1. The tier: FULL
| Question | Answer |
|---|---|
| Money, earned leave | No: nothing here reads or writes OIL. The names' hold gains a value (`bl`) beside the OIL ones and leaves them alone |
| The published record | **Yes:** what reads pending on an issued day, and when the four names fall |
| Saved data | **Yes:** history lines carry new places (`mark:`, `order:`), a signature carries `bl` |
| A shared drawer | **Yes:** the bubble, the gold dots, both tabs of the changes window |
| A new gesture or mode | No: every button and drag was there; each now leaves a line |
| A new surface | No |
| Roles | No: who may press what is unchanged; no line of `perms.ts` is touched |
| The warning list | No: `faceRuleValsCompared` is read by the checks (`validate.ts`, `weekctx.ts`) only to know if a setting shows |

## 2. The rulings, each checked on the running build
| Ruling | What must be seen | Seen |
|---|---|---|
| D98 | Stores ticked and unticked back to what went out: nothing pending | |
| D103 | Anything waiting takes the four names down; put back, they return | |
| D186, D4205 | A changed brief setting waits only where the day printed a suggested brief, once a day, naming the flights | |
| D99, D119, D4585 | "To go out" names whoever made the change that stands | |
| D4135 | "red box off → on", "information only no → yes", "‹list› · order changed" | |
| D4078 | A section's sort "‹list› · Auto sorted"; Sort all one line for the day | |
| D4572 | A mark stands under its row's own name and a press goes to the row, as a cancel does | |
| D4203 | An Inputs calendar note's order alone writes nothing | |
| D4204 | The new lines stand under "Affects schedule" | |

## 3. The roll-call
Shows it = the line, name or count is right there. Usable = the press works there. Painted = what else stands on the same spot.

| Place | Shows it | Usable | Painted there |
|---|---|---|---|
| "N pending" on the day heading, Edit Schedule | | | |
| "N pending", the Scheduler Board | | | |
| "N pending", View-only Sched's working copy | | | |
| The four sign-off names, Edit Schedule and the Board | | | |
| "To go out": who and when, a mark | | | |
| "To go out": who and when, a new order | | | |
| "To go out": who, a person's own part gone | | | |
| "To go out": a store by its name | | | |
| "All changes", by Item | | | |
| "All changes", by Who | | | |
| "All changes" on View-only Sched, a member | | | |
| The bubble, the Board | | | |
| The bubble, Edit Schedule's week | | | |
| The gold dot, each marked box and day note | | | |
| The phone's "Tap a gold dot" hint | | | |
| Red box: flying line, duty, sim, Common Programme, Ground row | | | |
| Information only: Common Programme, Ground row | | | |
| Red box and information only on an input's own row (one line, not two) | | | |
| Order by drag: jet, flying line, wave, duty row, sim, Common Programme, Ground, day note | | | |
| Order by a section's Auto sort, and by Sort all | | | |
| A day note: deleted, dragged, Undo, a day template, another plan | | | |

## 4. The size of the walk

## 5. Orders walked

## 6. Cases carried by a test

## 7. Pictures

## 8. Break tests

## 9. Errors seen

## 10. What was not walked, and why

## 11. Gates
On his PC, one file a run, 28 Dec 26: `lint:changed` no new finding; `rulecheck` OK; `intimesplit`, `intimehide`, `putback-marks`, `rowdrag`,
`storesback` (6), `briefleadblank` (8), `pendpart` (11) green.
GitHub's run of pull request 1088 on `7c58964500`: every job green but two unit parts, one test each (§12, 2 and 3); `histjump` 171 of 171 green there.
After the mends, on his PC: `vconf-readers` (2), `marklines` (12), `interact` (50), `rowdrag` (35), `changes-kept` (60) green; the type check and `lint:changed` clean.

## 12. What the check found, and what became of it
| # | Found by | What | What became of it |
|---|---|---|---|
| 1 | `histjump.test.tsx`, before the walk | A history line with no place at all crashed the new lookup, and with it the gold dots and Edit Schedule's week. No line the app writes or loads lacks one (it is blank, never absent); the test's own hand-made lines do | Mended in `editlog.ts noteOf`; every older reader allowed for it |
| 2 | GitHub's run of pull request 1088 (`interact.test.tsx`, "changes nothing and marks nothing on a day already in order") | Sort all on a day already in order gave rows their hidden ids, outside any command, only by looking at the order (`rowlines.ts ordersOf`). In the running app every row already has one, so nothing showed | Mended in the code, the test untouched: `ordersOf` only looks; ids are asked for in `logOrders`, once something moved |
| 3 | The same run (`vconf-readers.test.ts`) | The new read of the brief setting (`publish.ts briefBind`) was not on the list of who reads the settings held in memory | Listed, as the test asks: the schedule in view's, the same kind as the read beside it |
