# Red-team brief — the simpler "N new" count (chat 401, 14 Dec 26)

You are one of two blind red-team readers (the other is a different model; you will not see each other's work). Read-only:
edit nothing in the repo, run nothing that writes there. The checkout is
`D:/raptor-work/chats/Raptor/quizzical-haibt-9bb2a9` (branch `claude/draft-count-handover-360`, the CURRENT count's
code). The design under attack is `D:/raptor-work/401/design/fable-design.md` (written by another model; read it whole).

## What it is
On each day's heading in a flying-schedule app, a day not yet published shows "N new": other people's changes you have
not seen. Four fix rounds of the current count each found new wrong cases (round 4: 11). The owner ruled (D4029): design
a SIMPLER count, show him worked examples, he picks before any code. Since D4028, opening the changes window marks what
it lists as seen. The design counts, per day, the "units" of unseen lines that still stand — cancelling by Undo's step
id, and by hand only for a puck or a typed box (its rule 3).

## Your job — attack it; do not rewrite it
Find, each with a concrete sequence (who did what, on which day, in which order; Saber reads, Hex is another admin,
Ranger a member):
1. **A hidden standing change:** a change by someone else that still stands, that you have not seen, but the design
   counts 0 — especially through rule 3 (rows deleted or reordered between a move and its move-back; a man off and back
   into a crowd; a box typed back with different spacing; two different places judged one cell) and rule 2 (Undo/Redo
   chains, a Redo after an Undo you saw, an Undo whose action left the kept history).
2. **A stranded count:** a day that reads "N new" which opening that day's changes window does not clear, or a count on
   a day whose window lists nothing new. The design claims this is impossible by construction — test the claim against
   the code that decides which day a line is on (`rowTouches` and what lists lines on a day).
3. **A wrong claim about the code:** the design assumes one user action = one `step` id (a swap, a template applied, an
   input's save with its re-landed row, a Leave War move, a Quals change), that `isNewToMe` and `undoneSteps` behave as
   it says, and that lines carry `key`/`from`/`to` where rule 3 needs them. Check each against the code
   (`raptor-port/src/engine/editlog.ts`, `raptor-port/src/state/changes.ts`, `raptor-port/src/ui/changesmodel.ts`,
   `raptor-port/src/state/changelines.ts`, `raptor-port/src/ui/board.ts`). Say file and function.
4. **A ruling misread:** the design's §3 says 13 of his 15 rulings read the same. Open the full rows
   (`grep -h '^| D3466 |' .claude/decisions-full/*.md` in the shell — D170, D118, D172, D3461, D3462, D3466, D3501,
   D338, D3954, D3955, D3956, D3957, D3959, D3964, D4028) and the scheduler page `.claude/rules/decisions/scheduler.md`
   §History and undo. Name any case where the design reads differently from a ruling but marks it SAME, or where a
   worked example's "as ruled today" is wrong.
5. **A question for him that is wrongly framed** — not his to decide, already decided by a ruling, or two decisions in
   one.

**Not a finding (D56):** a problem that lives only in data already stored, where new data would be fine — the store is
demo data and is cleared later. Also not a finding: the window's own words, and anything the design already lists as
reading differently (its §2 "What can still be wrong" and §3 DIFFERENT rows) — unless you show it is worse than stated.

## Report
In your final message (or a file if your sandbox allows writing outside the repo — say which): each finding numbered,
with: the sequence; what the design reads; what it should read and why (the ruling, or the reason); how sure you are
(proved from the code / reasoned / a doubt); and the smallest change to the design that would fix it. Then one line:
does the design's core idea (count from the listed unseen lines, nothing replayed) hold, in your view? No praise, no
summary of the design.
