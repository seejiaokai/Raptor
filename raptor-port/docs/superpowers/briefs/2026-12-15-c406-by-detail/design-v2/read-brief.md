# Brief — blind read of the REVISED "A by detail" design and build plan (his D4073, D4074)

You are a fresh, blind reader. Read only; change no file. Give your whole answer in your final message, under about
1,200 words. Do not open `D:/raptor-work/414/design-astra/` (another, separate piece of work) or any file named
`read-*.md` (earlier readers' views) — form your own view.

Repo: `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239`, branch `claude/draft-count-handover-360`. Use the shell's
grep for a ruling's full row: `grep -h '^| D4074 |' .claude/decisions-full/*.md` (the Grep tool hides long rows).

**What to read:** the revised design `D:/raptor-work/414/design/design.md` and build plan
`D:/raptor-work/414/design/build-plan.md`, written by a fresh Fable helper from the brief
`D:/raptor-work/414/design/brief.md` (read it: it states the rule and what changed); `findings.md` beside them says
what was done with each earlier finding — use it only to locate things, and judge the design itself. The rulings:
D4074 and D4073's full rows and the scheduler page `.claude/rules/decisions/scheduler.md` lines ~478–495; D3954,
D3956, D3957, D3958, D3466, D4047, D4049, D736, D109, D338, D148. The code it replaces: `raptor-port/src/engine/editlog.ts`,
`raptor-port/src/ui/changesmodel.ts`, `raptor-port/src/state/changes.ts`, `raptor-port/src/state/changelines.ts`,
`raptor-port/src/ui/board.ts`, `raptor-port/src/ui/ChangesWindow.tsx`, the tests `raptor-port/src/ui/draft-count-*.test.tsx`
and `raptor-port/src/ui/changes-fresh.test.ts`.

**Not a finding:** a problem that lives only in data already stored, when the code is right going forward (D56 — the
store is demo data, cleared before the database step). A scheduler is always an admin (D785). A wording preference.
The words of the new history lines (placeholders on purpose; drafted and checked separately).

## Look for

1. **A hidden change:** steps after which the day differs from what the person last marked seen, and the heading shows
   nothing. Try: Undo / Redo across the bookmark, a publish and its Undo, an Unpublish and its Undo, moves between days
   and items, shared meetings over several days, inputs moved between days, crowds, plans switched or renamed,
   templates, the Leave War, signatures, two schedulers, Mark all as seen pressed for one day vs the week, your own
   change to a place someone else changed (by D4074 it settles nothing).
2. **A stuck count:** a count "Mark all as seen" cannot clear, for the day or the week.
3. **A rule broken:** a case where the design reads differently from D4073, D4074 or a ruling it keeps — or a reading
   of the designer's presented as his ruling.
4. **The plan:** a step that cannot be built as written, a red-first test that would not fail on today's code, a write
   path missed, a document or test left stale, an order that breaks the branch between steps, a cost on a phone, a
   check across the whole test suite that cannot work as described.
5. **Simpler:** anything in the design more complex than the rule needs, with the simpler way.

Check a claim about the code in the code before relying on it, and say which you checked. For each finding: the exact
steps, what the heading reads, what it should read and by which ruling, the cause in the design or plan (section), and
the fix. Rank them, most severe first. End with a one-line verdict: build as is, build with the listed fixes, or
redesign — and why.
