# Brief — blind read of the "A by detail" design and build plan (his D4073)

You are one of three readers (a fresh Fable, a fresh Opus, a separate Astra session), each blind to the others; do not
look for their answers. Read only; change no file. Give your whole answer in your final message, under about 1,200 words.

Repo: `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, branch `claude/draft-count-handover-360`. Use the shell's
grep for a ruling's full row: `grep -h '^| D4073 |' .claude/decisions-full/*.md` (the Grep tool hides long rows).

**What to read:** the design `D:/raptor-work/406/design/design.md` and the build plan
`D:/raptor-work/406/design/build-plan.md`, written by a fresh Fable helper from the brief
`D:/raptor-work/406/design/brief.md` (read it: it states the rule and the gaps). The rulings: D4073's full row and the
scheduler page `.claude/rules/decisions/scheduler.md` lines ~478–495; D3955, D3956, D3957, D3958, D3466, D4047, D4049,
D736, D109, D338. The two blind checks behind the gaps: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/`.
The code it replaces: `raptor-port/src/engine/editlog.ts`, `raptor-port/src/ui/changesmodel.ts`,
`raptor-port/src/state/changes.ts`, `raptor-port/src/state/changelines.ts`, `raptor-port/src/ui/board.ts`,
`raptor-port/src/ui/ChangesWindow.tsx`, the tests `raptor-port/src/ui/draft-count-*.test.tsx`.

**Not a finding:** a problem that lives only in data already stored, when the code is right going forward (D56 — the
store is demo data, cleared before the database step). A scheduler is always an admin (D785). A wording preference.

## Look for

1. **A hidden change:** steps after which the day differs from what the person last marked seen (or set), and the
   heading shows nothing. Try: Undo / Redo across the bookmark, a publish and its Undo, moves between days and items,
   shared meetings over several days, inputs moved between days, crowds, plans switched, templates, the Leave War,
   signatures, two schedulers, Mark all as seen pressed for one day vs the week.
2. **A stuck count:** a count "Mark all as seen" cannot clear, for the day or the week.
3. **A rule broken:** a case where the design reads differently from D4073 or a ruling it keeps — or a reading of the
   designer's presented as his ruling.
4. **The plan:** a step that cannot be built as written, a red-first test that would not fail on today's code, a write
   path missed, a document or test left stale, an order that breaks the branch, a cost on a phone.
5. **Simpler:** anything in the design more complex than the rule needs, with the simpler way.

For each finding: the exact steps, what the heading reads, what it should read and by which ruling, the cause in the
design or plan (section), and the fix. Rank them, most severe first. End with a one-line verdict: build as is, build
with the listed fixes, or redesign — and why.
