# Brief — design v3 and the build plan for the simpler "N new" count, chat 404, 15 Dec 26

You are a fresh Fable helper. Chat 404 (Opus) hosts this job; you do its high-risk thinking: the design's last revision
and the build plan (his D4046). Astra (GPT-6.3, a different provider's model) will BUILD from your plan, by his standing
ruling of 15 Dec 26: on high-risk work Fable designs and plans, Astra builds, and a fresh Fable, a fresh Opus and a
separate Astra session read the build blind. Your plan is the only guide Astra gets beyond the rules pages.

Read-only: do not edit, commit or run anything that writes in the repo. The checkout is
`C:/Users/User/projects/Raptor/.claude/worktrees/msq-s3-bell-next-920cbc` (branch `claude/draft-count-handover-360`).
Write your two files to `D:/raptor-work/404/design/fable-design-v3.md` and `D:/raptor-work/404/design/build-plan.md`;
if a file write is refused, put both whole in your final message, each under its own heading.

## Where it stands
- Design of record: `raptor-port/docs/superpowers/briefs/2026-12-14-c401-simpler-count/fable-design-v2.md` (written by
  another Fable helper after a blind red team: `redteam-opus.md`, `redteam-astra.md` in the same folder).
- He then ruled (full rows: `grep -h '^| D4047 |' .claude/decisions-full/*.md`, likewise D4048, D4049 — the shell; the
  Grep tool hides long rows):
  - **D4047** — opening or reading the changes window marks NOTHING as seen; only pressing "Mark all as seen" marks
    what that window lists as new, for that person. It replaces D4028 (opening marks seen), on which v2 was built —
    so every "cleared on opening" / "goes when I open" in v2 becomes "cleared by Mark all as seen", and v2's §5
    questions are settled.
  - **D4048** — build v2's count (Q1 A): only the changes window's lines count; others' unseen changes that still
    leave the day different from what you last knew, counted the way "N pending" counts (a move one, a swap two); a
    put-back before you see it, by Undo or by hand, counts nothing; no fifth fix round of the old count.
  - **D4049** — (Q2 A) a change shows as new on the day it was made for even if the input later moves; only the
    detail YOU set stops being new (another person's unseen change to another detail of the same input stays new) —
    one rule for the heading, the window and the History bubble; (Q3 A) a signature stays new until marked seen even if
    a later change cleared its box.
- The readings recorded with D4048: round 4's saved sign-off boxes (`boxes`) and its second listing rule (D1, the
  re-listing of lines from other weeks — `elogRowsForDates`, `elogInputDays`) come out; the history's place and value
  fields (`pl`, `pv`) stay; the built A1 test (one Undo over two days) changes from 1,1 → 0,1 → 0,0 to 1,1 → 0,0 (D338 (5)).
- Round 4's build and its reads, for what exists on this branch now: the order `D:/raptor-work/397/fix4/order.md`
  (`full.md`), the report `raptor-port/docs/superpowers/briefs/2026-12-14-c397-fix4-astra-report.md`, the reads in
  `raptor-port/docs/superpowers/briefs/2026-12-14-c397-fix4-reads/`. The earlier plan:
  `raptor-port/docs/superpowers/plans/2026-12-11-draft-count-after-undo.md`.
- The rulings page: `.claude/rules/decisions/scheduler.md` §History and undo.
- Code: `raptor-port/src/ui/changesmodel.ts` (`chgDayCounts`, `isNewToMe`), `src/state/changes.ts`,
  `src/state/changelines.ts`, `src/ui/ChangesWindow.tsx`, `src/engine/editlog.ts`, the tests
  `src/ui/draft-count-fix4.test.tsx` and the other draft-count test files.

## What to produce
1. **`fable-design-v3.md`** — v2 revised to D4047–D4049: the rule in one plain sentence and the exact rule; every case
   table row whose answer changes; §5 replaced by his answers; anything in v2 that D4049 settles differently from what
   v2 assumed, named. Keep v2's structure; mark each change from v2 with "(v3)". No new design ideas unless a ruling
   forces one — then say so plainly.
2. **`build-plan.md`** — for Astra, step by step:
   - what comes out (files, functions, fields, tests — named), and what stays;
   - the new counting code: which function holds the rule, its inputs, what it reads (only the listed lines), the
     cell = place + field, the put-back and Undo/Redo rule, the "N pending" way of counting, the signature exception;
   - the window and the History bubble listing the same lines the count uses (one listing rule);
   - the tests, written FIRST and seen failing on today's code where they should (red first), each named with the
     ruling it holds (D-number in the test's title), including the cases rounds 3–4's readers found that the new rule
     must still hold, v2/v3's worked examples, the A1 change, and a random-run test of v2's "for any sequence"
     properties (a day's count above 0 ⇒ its window lists a line that "Mark all as seen" clears);
   - the order of the steps, each small enough to check on its own; the checks to run after each (one unit test file,
     the build); what the builder must NOT touch (other areas; the rules engine; button sizes);
   - the documents that change with it (`raptor-port/docs/data-schema.md`, `data-model.md`, `ui-contracts.md` §The one
     changes window — say which sentences), and code comments that would go stale;
   - risks, and what you did not check.
3. Your final message: a short summary — what changed from v2, the plan's step count, and anything you think he must
   decide (in the app's own words: the day's heading, "N new", the changes window, "Mark all as seen", Undo).

No size target; no filler. Be exact about names in the code — the builder cannot ask you.
