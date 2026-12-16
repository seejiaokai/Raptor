# Fix round · 16 December 2026 · chat 431

Both readers returned REVISE. Each row names the draft changed or the reason for leaving the action with the host. Guide names below refer to the copies in this folder.

## Astra

| Finding | Issue | Change |
|---|---|---|
| H1 | Interrupted writes and concurrent changes could lose originals | _install/install.mjs, replaceFiles. Acquire an exclusive recovery directory, save a manifest and verified originals, stage and verify sibling files, register each attempt before rename and recheck immediately before replacing. Verify all results. Restore every attempted path independently, retry failures and retain conflicts with backups. Rehearsal uses the same safeguards. _install/install.test.mjs exercises nine cases on disposable copies. |
| H2 | Earlier conclusions reached blind readers | codex-guide.md, exported copy steps 1–2 and 5, and bug-check-order.md §4. Separate exports, remove earlier and current conclusions including summaries, protect source material, verify exclusions and the report opening. Give medium-risk Opus both completed Astra reports separately. |
| M1 | Preflight refused two inputs | _review/base-commit.txt, diff.patch and summary.md. Compared 14 guides, log and date. Only the D4170 renumbering and note 1383 changed. Rebuilt against 5b8beebdb4. Preflight passed. |
| M2 | Walker could return only a summary | walk-scripts.md §2, Scope and stopping. Require the full final reply, a file where permitted and host saving and verification. Removed the duplicate instruction above it. |
| M3 | Planning checks came after building and omitted some saves | bug-check-checklist.md step 6 and bug-check-order.md §6. Put saved-write and wait/reload tables in the brief before building. Test every write path through delivery and await the last write. Keep the double-save check for replaced records. |
| M4 | Lost stopping decision | bug-check-order.md §5, A fix is new code. Restored the approximate cap, last round and remaining work. Specify what to fix, file or leave unchanged pending proof. Keep final reads and immediate redesign triggers. |
| M5 | Fixed bundle names required script edits | walk-scripts.md §1 and dispositions 1066. Supply the expected name with both folders per round. Print both names and stop on mismatch. Moved to draft. |
| M6 | Generated reader briefs could exceed the command limit | codex-guide.md, exported copy step 4 and disposition 1335. Use file input and verify delivery of both ends once per new route. Moved to draft. |
| M7 | Account change could be delayed | overnight/SKILL.md Part 2. Include Monday and Thursday at 19:00 his time even with allowance left, alongside the weekly limits. |
| M8 | Branch checks waited for a live deployment | _docs/OUTSTANDING-items.md, [CHECK-TOOLS-HARDEN] (y) and disposition 1253. Two modes, exact revision, bounded registration and conflict diagnosis. Only live merges apply deployment and skip rules. |
| L1 | Unsupported statuses silently closed | _install/check-dispositions.mjs, parseLog. Only ACTIONED and DECLINED close. Missing stays open. Report unexpected words with note numbers and stop for reconciliation. |
| L2 | Coverage could match a different folder or history | gates-and-deploy.md, How the gates lie. Require exact paths in the intended entries and all three misleading-name cases. |
| L3 | A published switch could still inject styles | mockups-on-the-real-app.md, Showing It. Switch classes or variables only. Test for injected styles, separate picture links and every served switch. |
| L4 | Repeated break-test instructions | walk-scripts.md §9. Kept the runner, direct backstop test and final byte check. Left the detailed starting run, failure and layered proofs below. |

## Opus

| Finding | Issue | Change |
|---|---|---|
| M1 | Waiting for approval looked unfinished | session-handoff/SKILL.md Step 1. Restored the normal end state with the GitHub preview. |
| M2 | Lost cap and fix question, wrong basis for closing 1279 | bug-check-order.md §5. Restored the question, about three fix rounds and the sheet's last round and carry-over. Disposition 1279 distinguishes D4128's readers from the cap and declines a severity cutoff under D23. |
| M3 | Pasted opening could continue after a failed switch | session-handoff/SKILL.md, opening line. Chain fetch, switch, tracking and pull on success. Put the bounded trimming wait and status check inside the pasted instructions. Never delete the lock. Moved the D folder direction before the list. |
| M4 | Note 1204 confused review rounds with break runs | bug-check-order.md §8 and disposition 1204. Plan at least two read-and-fix rounds and decide what to fix, file or return to safety before the first read. Keep the break runs. |
| M5 | Merge could include a limit raise | gates-and-deploy.md, Now, joining branches, and disposition 1113. Keep main's limits in the merge, rerun the check, then raise needed rulings page limits in separate notes and recheck. |
| M6 | Search missed area pages and opposite wording | design-practices.md §8. Open each affected area page and search full rows by visible name, controls, gestures and opposite outcome on main and open area branches. Recheck follow-ups and helper readings. |
| L1 | Unrequested alignment changes invisible | _review/summary.md, Changes beyond the notes and For the host. Listed allowance, handoff and reader changes, plus the precise coverage and remaining work for both model jobs. |
| L2 | Closure answered the wrong proposal | Disposition 1168 and generated status. The manual Pages push is gone, so the early permission request no longer arises. |
| L3 | Base account missed a second change | _review/base-commit.txt, diff.patch and summary.md. Compared all inputs and reconciled both changes as in Astra M1. |
| L4 | Q1 B proposed self-review and omitted frequency | _review/questions.md Q1. Used Astra's question, the rare trigger and the existing one-round option. Kept the choices for the host with the recorded answer. |
| L5 | Corrections described as declined | Dispositions 1075 and 1146, _install/check-dispositions.mjs and _review/statuses.md. Keep both in close, mark ACTIONED and identify the corrected instructions. |
| L6 | New-data test interrupted D56 | bug-check-order.md §§2b and 4. Moved the case after the new-data paragraph. The brief points to it once. |
| L7 | Exported revision absent from report opening | codex-guide.md step 5. Require the opening to identify the exported copy and revision, time, exclusions and exposure. Host verifies it. |
| L8 | Whole-file clash resolution still possible | gates-and-deploy.md, Now, joining branches, and disposition 983. Explicitly forbid whole-file --ours and --theirs. |
| L9 | Chat-number template lost its time | session-handoff/SKILL.md, opening line. Restored the next-free wording with the previous number and time. |
| L10 | Focus could move to the new item | design-practices.md §1. Restored the explicit prohibition while keeping D3071's spoken-output limit. |
| L11 | Single-case detail and blank line | Cut the safe-integer prescription from bug-check-order.md §8 and “Request Bash for Bash syntax” from gates-and-deploy.md, How the gates lie. Retained checks for actual input diversity, bounds, path visits and the real shell. Removed the extra blank after source scans. |
| L12 | Other chats also change live guides | Left to the host as ordered. Before installation coordinate with pc-places-book-391 and msq-s1-guard-340. No messages sent. |
| L13 | Lesson routing needs his approval | _review/questions.md Q3, summary.md and _docs/OUTSTANDING-items.md (c). The priority list explicitly leaves this to him. Change 10 and its pointers show option A pending his choice. |

## Answers recorded by the host during the fix round

D4171 and D4172 settle Q1 and Q2. Updated bug-check-order.md §§4 and 4a, session-handoff/SKILL.md Step 1, both tables (1184 and 1351) and the host's filing notes. The two reader-driven moves gave 164 drafts and two choices. The answers bring that to 166 drafts and no undecided observation. Q3 is a separate backlog question.
