# Red-team brief, round 2 — the talon switch plan, Revision 2, [GITHUB-SHRINK] (his D3376; chat 303, 7 Dec 26)

You are one of two blind readers (Astra first seat, a fresh Opus second), each blind to the other. You are reading an
exported copy of commit `ce0857da6`: it holds no handoff block and no reader's report (those files say "Removed from
this reading copy"); do not look for them. Ignore `REREAD-R3-CHANGES.md` and the walk-pictures briefs — another read.
Change no file; run nothing that writes inside the copy, pushes, or calls GitHub's API to change anything. Reading the
repo, `git` read commands and the plan's read-only scripts (appendices A and C, output to a folder of your own under
`D:/raptor-work/303/`) are fine. This copy holds no pictures and one commit: for history and pictures read **backup 1**,
`D:/raptor-work/github-backup-2026-12-06.git` (a bare mirror; its `main` is `115ff8108`, a day older than the plan's
figures, which were taken at `f148f9c2e`) — git read commands and appendices A and C only, never a write to it.

## The plan

`raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md`, Revision 2 — read it whole. Its last
section, "The reads of 7 Dec 26 — step 0.3, round 1", lists round 1's findings, the host's check of each, and where
Revision 2 folded each in. Round 1's brief, whose rulings list and repo facts still stand, is
`raptor-port/docs/superpowers/briefs/2026-12-07-talon-plan-read-brief.md` — open it for the rulings (D3376, D3374,
D3373, D1408, D1535, D1540, D106, D89, D1530, D976, D1746, D3353, D3356, D3367, D2906, D2290, D2292; full rows:
`grep -h '^| D3376 |' .claude/decisions-full/*.md`) and the files the plan rests on.

## The questions — a round-2 read: what Revision 2 changed, not a fresh red team

1. **Each round-1 row (1–13):** does Revision 2 answer it, in the steps named — correctly and completely? Name any
   row only half answered, and what is missing.
2. **The keep list (§The keep list, appendix A) — the biggest change:** does it keep every picture the project must
   keep (approved drawings of record named by contracts, code, rulings, drawing-check specs and mock-up pages; the
   drawing check's own folders; his own pictures; each job's deciding pictures on its evidence sheet) and drop the
   rest? Test it, don't only read it: run appendix A read-only against backup 1 and sample what it drops. And the
   plan's two open points: (a) `OUTSTANDING.md` names walk folders holding about 2,260 pictures the list drops — should
   they be kept (a look-only design choice lives in its backlog item, D3241)? (b) 1,158 folder mentions in sheets and
   briefs — sample them: does any name an approved drawing by folder in a way rules (a)–(d) miss?
3. **New faults:** anything Revision 2 added that would go wrong if run as written — a step out of order, a check that
   cannot catch what it claims, a command that fails or does something else on his Windows PC (Git Bash, PowerShell,
   paths, line endings, the filter driver of appendix B), a "way back" that does not get back, an irreversible step
   taken before its check.
4. **His part:** is each step he does himself spelled out so a non-technical owner can do it, with what he sees next
   and how he knows it worked?

A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in data
already stored is not a finding (D56). Number each, give a severity (blocker / should-fix / note), the step, and the
exact change to the plan's text. Say plainly at the end: ready for rehearsal 2, or revise again (this is round 2 of
about three at most). End with "No findings" for any question that has none. Write your report to the file named in
your start-up message, its head saying you read an exported copy of `ce0857da6`.
