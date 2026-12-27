# Brief — compare two revisions of one design, on one checklist (his D4075)

You are a fresh Opus reader. Read only; change no file. Give your whole answer in your final message, under about 1,500
words. Two designers revised the same design and build plan from the same brief, each blind to the other. Their work
is in `D:/raptor-work/414/compare/X/` and `D:/raptor-work/414/compare/Y/` (each: `design.md`, `build-plan.md`,
`findings.md`). Judge them on the work alone; do not try to guess who wrote which. Open nothing else under
`D:/raptor-work/414/` except `D:/raptor-work/414/design/brief.md` — the brief both were given (it names designer
"Fable"; the other designer's copy named itself differently; ignore that).

Repo: `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239`, branch `claude/draft-count-handover-360`. The first
design, its plan and the three blind reads both revisions answer: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design/`
(`design.md`, `build-plan.md`, `read-astra.md`, `read-opus.md`, `read-fable.md`). His rulings' full rows: `grep -h '^| D4074 |'
.claude/decisions-full/*.md` (also D4073, D4049, D3466, D3954, D3956, D3957, D3958, D4047, D109, D736, D338, D148);
the scheduler page `.claude/rules/decisions/scheduler.md` lines ~478–495. The code: `raptor-port/src/engine/editlog.ts`,
`raptor-port/src/ui/changesmodel.ts`, `raptor-port/src/state/changes.ts`, `raptor-port/src/state/changelines.ts`,
`raptor-port/src/ui/board.ts`, `raptor-port/src/engine/publish.ts`. Check a claim in the code before scoring on it.

Not a fault: a problem only in data already stored (D56); a scheduler who is not an admin (D785); wording of the
placeholder history lines; a different recommendation on an open question to the owner (judge only that it is put to
him fairly, not which answer it recommends).

## The checklist — score X and Y on each, side by side

1. **The reads' findings.** For every numbered finding of the three reads (Astra 1–10 and its closing notes; Opus 1–11;
   Fable 1–12 and "Simpler"): closed, dropped with a right reason (his D4074 removed settling), or left open / handled
   wrongly. Give the count for each design and list every one left open or handled wrongly, with the finding number.
2. **D4074 held throughout:** nowhere does your own later change clear someone else's unseen change.
3. **Hidden changes:** any steps after which a day differs from what the person last marked seen and its heading reads
   nothing. Check both designs for at least these known traps: a Logic-page (settings) change that empties a day's
   sign-off boxes; a saved plan renamed or deleted; a change whose line is written after its command returns in the same
   turn; a whole-suite "every change writes a line" check that misses a day's book (sign-offs, saved plans) or a day's
   title; a man moved between days, read in the week's count. Then look for others.
4. **A stuck count:** a count "Mark all as seen" cannot clear, for a day or the week.
5. **The build order:** every step leaves the branch building and its tests green; nothing removed while still read;
   each step buildable as written; red-first tests that really fail on today's code.
6. **Nothing built ahead of his answers;** his rulings and the designer's own readings kept apart and marked; each
   question to him one decision, a worked example, fair to both sides.
7. **Buildable by another model from the plan alone:** clear, complete, no gaps the builder must guess.
8. **Simpler:** less than the rule needs, or more.

## Your answer

For each item: X's result, Y's result, and the evidence (section, quote, or code checked). Then a table of the totals.
End with one verdict: **Y clearly better / about equal / X clearly better**, and in two or three lines why — what the
better one got that the other did not. Say plainly where the difference is small or rests on one judgement.
