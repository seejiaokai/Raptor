# How a cure of the sender's fault could fail: a fresh Opus's list, written before it saw a design ([SMALL-TESTS-TO-GITHUB], D4871, step 3; 31 Dec 26)

The design it was then shown: `../plans/2026-12-31-tests-to-github-sender-2.md`. Its judgement of that design stands at the foot.

First part only; no design seen. "Run" means proved today by my probes (`D:/raptor-work/682/checker8/p1.mjs`, `p2.mjs`). The rest is from reading.

## How a cure could fail, likeliest first

1. **It asks the copy's settings again after the wait (case 2).** Two copies of the same chat and commit carry identical settings. Run: B swapped into A's place goes out, and `whose` asked again finds nothing wrong. Round 7's test swaps in another chat's copy, so it would pass.
2. **It compares only the folder itself.** A copy re-made inside the same folder (emptied, exported, `git init`) keeps the folder's identity but has new code and a new `.git`. If it compares the folder's time instead, any file saved there refuses an honest send (run: the time moves).
3. **It checks right after GitHub answers, not after the last read.** The gap only moves, as in rounds 4 to 6.
4. **The chat's own send gets the copy's "nobody has judged it" rule as it stands (case 4).** Run: a staged `.json` and an edited `package.json` go today, and "git add one to send it" is the printed advice. The copied rule would refuse both.
5. **"Any failure is silence" (case 8).** Run: git gives 128 for "origin/main never fetched", for "commit not here" and for "repository unreadable"; only silence has no number. Treating 128 as silence turns "fetch first" and "push that commit" into an endless "send again".
6. **Only the three named questions are mended.** Run: silence on this PC's own ignore list (`core.excludesFile`) still sends, because `null > 1` is false.
7. **`unitTarget` moves to `folderOf` (case 5).** `folderOf` throws on silence, so the test program could crash at start. Caught as null, the group runs here. Run: with git silent, `unitTarget` gives null, and the door, even told the folder, answers "copy, run here".
8. **Only `--copy` is cleaned in the printed lines (case 3).** Run: a copy's own sender still prints `node "…/w$x/…"` from `raptor.host`. That name may also be a shortcut, and the test looks only at `--copy`. The door's line also prints the host as written.
9. **The way back uses the real place, but the folder there was swapped.** Cures 2 and 3 each pass alone; together they print a line that runs another's code. The line can come many minutes after the folder was settled.
10. **The climb starts from the real place only (case 1).** Run: standing in a copy's `probe`, a shortcut leading outwards, is refused today; it would pass. A place that cannot be resolved (null) must not mean "nothing to ask".
11. **The clean-up test still makes nothing fail (case 6).** Run on Windows: removing an open file and a full folder both succeed; only the folder stood in fails, and Linux may allow that.
12. **It grows too far:** disk locks, watchers, a staging copy of the project, retry loops, hashes of everything, a second judge beside `whose`. The harm is a well-meaning helper's rare mishap.

**Only a run can prove:** 1 to 4 on real folders; 5 and 6 with real git; 7 under a real `git rebase --exec` or `git bisect run`; 11; and case 9, by taking each safeguard out.

## Conditions I would hold the design to

- **A. Same folder.** What is settled is compared once, after the last read, by the identity of the folder and of its `.git`, never by times or settings alone. Tests: same-chat copy swapped in; copy re-made in place; a note saved in the copy meanwhile still goes.
- **B. After a mismatch:** NO RESULT, no way back, no line.
- **C. Every printed command** (`node`, `--copy`, the way back, the door's) uses settled real places and passes `safe()`; otherwise words that still name the folder. Tests: `$` in the copy's name and in the host's; the host as a shortcut.
- **D. The climb** catches case 1. For a shortcut leading out of a copy it still refuses, or the design names that as a gap. The standing "goes through" tests stay unchanged.
- **E. The chat's own send** refuses case 4, and still sends staged non-code, edited tracked non-code, deletions and a file replaced by a folder before the send.
- **F. Silence** (no exit number) is NO RESULT for every question whose answer decides, the ignore list too. "Never fetched" and "commit not here" stay WRONG COMMAND with today's words.
- **G. `unitTarget`** uses the one environment. The design says what silence does there and in the door, with a test, and neither crashes the test program.
- **H. Case 9:** a table of each safeguard taken out and the test that fails. The clean-up test asserts that a clean-up really failed ("Tidying up:" is printed).
- **I. No standing test changed or loosened** ("asks once" included) without his ruling (D4503).
- **J. Small:** one judge (`whose`), one look (`ownNow`), no new file, lock or retry. Each new part names its case. What stays open is listed plainly.
- **K. After the build:** both test files whole, on Windows and Linux; a dry run and then a real send, by the host, from a checkout and from a recipe copy.

I would refuse the design on A, B, C, E, F or G unmet. D, H, I, J and K I would send back to be completed.

FIND 1 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, copySnapshot: another copy of the same chat and commit put in the named one's place during the wait is sent (case 2, wider than its test)
FIND 2 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, whose step 1: prints a `node "…$…"` line from raptor.host as written (case 3's neighbour)
FIND 3 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, hiddenPaths: git silent on core.excludesFile is taken as "no list" and the send goes on (case 8's neighbour)
FIND 4 | NOT THE APP | raptor-port/scripts/pc-door.mjs, unitTarget and sendFrom: git silent is taken as "a copy", so a group of tests runs on the PC (case 5's neighbour)
