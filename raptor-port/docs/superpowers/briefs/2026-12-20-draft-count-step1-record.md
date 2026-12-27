# [DRAFT-COUNT-HANDOVER] step 1, the unit function — the host's record (chat 501, 20 Dec 26)

The code: `src/engine/units.ts` and its test, commit 255e898b17. Nothing calls it, so no number on screen moved. The four
reads word for word: `2026-12-20-draft-count-step1-reads.md`. The fix order, complete and NOT started:
`2026-12-20-draft-count-step1-fix1-order.md` (also `D:/raptor-work/501/order-step1c.md`).

## The build and fix round 0
Astra (high) from `D:/raptor-work/501/order-step1.md`: 51 tests, red first. The host's own probe of unusual days then found
three faults, fixed red first (61 tests): no unit at all when sim rows move to a kind the earlier day lacked; the first
of two ALL leaving a list read as a reorder too; a move out of a deleted jet with the same address at both ends (`was`).
Checks by the host: 159 related tests, build, code check, 3,000 random pairs the same both ways; GitHub's full run green.

## What the reads found — every one reproduced by the host
| # | The case | Gives | Should give | Found by |
|---|---|---|---|---|
| 1 | one in-time line changed to match its neighbour; `[A,C,B]` → `[B,C,X]` | 2; 4 (2 reversed) | 1; 2 | Astra 1, Opus, Fable (Astra 2 as an unclear point) |
| 2 | people on a list: the wrong cell named, or a man shown where he never sat | right number, false boxes | the cell he left, the cell he took | Astra 1, Astra 2 (Fable the address mark) |
| 3 | the same placeholder on two rows, one moved, one replaced | 3 or 2 by hidden row id | 2 | Astra 2 alone |
| 4 | a note retyped in the same words beside another note's change | 3 | 1 | Opus, Fable (Astra 2 as an unclear point) |
| 5 | a Ground row retimed past its neighbour | 2 | 1 | Opus, Fable, as unclear points |
| 6 | the tests pass on about 39 of 65 broken copies (the table, desks and sims, jump, keys) | — | caught | Opus, Fable, both Astras in part |
| 7 | four tests marked "safeguard" that are not; D278 cited for what it does not say | — | reworded | Opus alone |

Not taken: a `null` note throws (Fable) — only in stored data (D56).
Held by all four: the stored comparison and everything saved are byte for byte as they were; no change is ever lost; no
existing test weakened; the security read found nothing in this step.

## The host's decisions
- **#5 is settled by D4165** (a row's changed times count once; a list that re-sorts itself by time was not reordered by
  anyone), and the app already folds it for an input's row. Told to him in chat 501's report, not asked.
- **#2, a departure from a list** is named by its cell in the earlier day and marked `was`.
- **Two readings go to him** (`DECISIONS.md`, "A reading") — neither was found in his rulings or answers. Until he answers,
  the code keeps to the ruling's own words, marked `READING`, behind the switch:
  - **Q1 (D4166).** Ranger comes off jet 1's front seat and Pike goes into jet 4's rear seat of the same flight. One
    replacement (1), as design §2.1 rule 3 pairs across the whole item, or two changes (2), as today? Also a desk's holder
    out and another man into its extras. Recommended: 2 — he ruled on one seat or one crowd, and two pucks are marked.
  - **Q2 (D4210, D4293).** On one wave EAGLE's in-time line is dragged to the top and VIPER's is retimed. 2 (the order
    once, VIPER once) or 3 (EAGLE removed and added, VIPER changed)? Recommended: 2 — it is what was done, and it is how
    lists of people already count.
  Each needs its picture on the real app, a worked example, and Astra's rewording first (D853, D2393, D4038).

## For the steps that follow (from the reads)
- **Step 2:** carry over today's fold of the Ground order into an input's item; a who unit may want a `kind` (move,
  replacement, in, out); one pairing body for people with and without a row, or the two can disagree; the units of one
  list of lines share their history keys.
- **Any caller that shows units to people who may not see the working copy** drops the scheduler-only notes itself: the boxes
  hold their full words.
- **Step 3:** the caller guarantees the same date and squadron; accept a comparison already made, for speed (D4162).
- **`design.md` §2.1, §2.2a and §2.4** take the rules above in the change that closes the fix round.

## The count of readers (D4122) — finds reproduced / found alone / tokens
Astra 1: 4 / 0 (output tokens in `D:/raptor-work/501/log-astra1.txt`). Astra 2: 3 / 1 (`log-astra2.txt`). Fable: 4 / 0, 373k.
Opus: 5 / 1, 305k. The host's probe before the reads: 3 / 3. The plan (D4123): design and plan by a fresh Fable (chat 495),
the order by chats 498 and 501. Cause: #1's tie, #4 and #5 are the plan's (silent or wrong there); #2, #3, #6, #7 the build's.
Fix round 1 changes how people and lines pair: both Astras read it (D4128); Fable and Opus on the last round.

## The opening line he was given for the next chat

This is the next free chat number (502 or later on 20 Dec 26 — check main's HANDOFF.md, every open branch's, ListAgents, the session titles and D:/raptor-work/; put it first in this chat's title); confirm with get_session you are Opus 5.5, high. First list the live chats (ListAgents; where this chat has no such tool, say whose the folder is cannot be checked, and take the worktree below) and say where you are: git branch --show-current, git status --short --untracked-files=no, level with origin/main or not. Before judging changes or switching, wait for initial trimming to finish and reread status. Bound the wait and stop if still busy. Never delete the lock. If a live chat already holds this job — the block's writer, or one opened with this same line — message it before any heavy read. If that shows changes you did not make, or another live chat works in this folder, do not switch branches here: git worktree add D:/raptor-work/502/dch claude/draft-count-handover-360 and work only there; make one write there first, and if the file tools refuse it, stop and tell me. Otherwise: git fetch origin && git switch claude/draft-count-handover-360 && git branch -u origin/claude/draft-count-handover-360 && git pull --ff-only. If the switch is refused because another checkout holds the branch, release it there only if that folder has no uncommitted changes and is on the same commit as origin/claude/draft-count-handover-360, then switch again; otherwise stop and tell me which folder holds it. Then read HANDOFF.md, this block's CHAT 501 line, and start fix round 1 from its PICK UP HERE.
