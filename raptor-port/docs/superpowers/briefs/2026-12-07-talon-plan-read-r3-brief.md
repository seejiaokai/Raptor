# Red-team brief, round 3 (the last, by the cap of about three) — the talon switch plan, Revision 3, [GITHUB-SHRINK] (his D3376; chat 306, 7 Dec 26)

You are one of two blind readers (Astra first seat, a fresh Opus second), each blind to the other. You read a copy in
which every reader's report says "Removed from this reading copy"; do not look for them. Ignore `REREAD-R3-CHANGES.md`
and the walk-pictures briefs — another read. Change no tracked file; run nothing that pushes or calls GitHub's API to
change anything. For history and pictures read **backup 1**, `D:/raptor-work/github-backup-2026-12-06.git` (a bare
mirror, `main` at `115ff8108`) — git read commands and the plan's read-only scripts only, never a write to it; the
rehearsal-1 copy `D:/raptor-work/rehearsal-talon.git` likewise read-only. Script output goes to the folder named in your
start-up message.

## The plan

`raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md`, Revision 3 — read it whole. Its last
sections list round 1's and round 2's findings, the host's check of each, and where Revisions 2 and 3 folded each in.
The rulings (full rows: `grep -h '^| D3376 |' .claude/decisions-full/*.md`): D3376, D3391 (walk pictures out of the
project; the project keeps approved drawings, each job's deciding pictures and one everything-day picture per walk —
replaces D3374, now in `DECISIONS-ARCHIVE.md`), D3373, D3241, D1408, D1535, D1540, D106, D89, D1530, D976, D1746,
D3353, D3356, D3367, D2906, D2290, D2292. The owner's standing aim: every approved drawing and mock-up, and every
picture put to him, is kept for good; only plain walk pictures leave.

## The questions — a last round: what Revision 3 changed

1. **Each round-2 row (1–11):** answered, in the steps named — correctly and completely? Name any row half answered.
2. **The keep list, tested not read:** run appendix A (with appendix D's extra list, as the plan says) read-only
   against backup 1's `main`, and sample both sides — what it now keeps that it need not (plain walk pictures kept by a
   too-wide rule: `look`, `sbs`, `compare`, `his-`, plan folders), and what it still drops that must stay (a picture a
   sheet, page, ruling, backlog item or brief shows him as a drawing, a proposal or a decision). Name each with its
   path and the rule that should catch it.
3. **New faults Revision 3 added** — a step out of order, a check that cannot catch what it claims, a command that
   fails or does something else on his Windows PC (Git Bash, PowerShell, paths, line endings), a "way back" that does
   not get back, an irreversible step taken before its check, the 30-day branch window (a branch older than that with
   a drawing only on it).
4. **Ready?** Say plainly: ready for rehearsal 2, or what must change first. Rehearsal 2 runs the final scripts on a
   copy; nothing reaches GitHub before it passes and he says go.

A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in data
already stored is not a finding (D56). Number each, give a severity (blocker / should-fix / note), the step, and the
exact change to the plan's text. End with "No findings" for any question that has none. Your report's head says you
read the plan's Revision 3 in an exported copy.
