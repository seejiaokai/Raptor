# KR-8 — the fresh reader's check of each ruling pair (DECISIONS.md step 2, his D3244)

Chat 302, 7 Dec 26, branch `claude/msq-s1-guard-6ae5e1`. You are a fresh reader: you did not write these marks and have
seen no other report on them. Read only what this brief names. **Write your report to
`raptor-port/docs/superpowers/briefs/2026-12-07-msq-s1-kr8-pairs-read.md`** (create it), then stop. Change no other file.

## The job

When a newer ruling changes an older one, the older one is either REPLACED (it leaves for `DECISIONS-ARCHIVE.md`) or
NARROWED (it stays live, a mark in its full row saying what is gone and what still stands). The rule (`DECISIONS.md`,
step 2): read the older row sentence by sentence — **every "if", "until" or "still" in it must be carried by a live
ruling, or it stays live.** Your one question, for each pair below: **does the mark lose anything the older ruling still
requires, or claim something gone that the newer ruling does not actually take away?** Also: does any mark state as his
rule something that is only the agent's reading (it must say "the agent's reading")?

Not your question: whether the code does it (that is tested elsewhere), wording style, or anything outside these rows.

## Where to read

- The full rows: `grep -h '^| D2825 |' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md` (the shell's grep — the Grep tool
  hides long rows). Rows marked REPLACED are now in `DECISIONS-ARCHIVE.md`.
- The page they are stated on: `.claude/rules/decisions/people-accounts.md`, the section "Admin → Users — the one door"
  (the two lines beginning "The guard rail's round-6 answers that stand" and "At a pick, of the Leave War's windows")
  and the section "Many squadrons…" (the lines beginning "Nothing is refused for an open window", "At those doors",
  "A form with two or more boxes", "At a pick Traffic", "\"Not saved\" alone", "A button bringing his own squadron back").
- Background, only if a pair needs it: `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §0
  (what D2825 says and what it set aside) and §12 (his answers 31–34, D2835–D2838).

## The pairs

| # | Older | Newer | Mark made | Check |
|---|---|---|---|---|
| 1 | D2741 | D2825 | REPLACED — the note naming the Calendar first over SANS calendar settings | anything left? |
| 2 | D2813 | D2825 | REPLACED — the note naming the Tracker's Info tab | anything left? |
| 3 | D2814 | D2825 | REPLACED — the note naming Admin's Squadrons / Users section; its open reading | anything left? |
| 4 | D2740 | D2825, D3349 | NARROWED — the three windows' refusal gone; the two show-only windows stand | right split? |
| 5 | D2654 | D2825, D2836, D3349 | NARROWED — E1's refusal, E5, E7's refusal gone; E2–E4, E6, E8, E9 (where no refusal) stand | each E-letter right? |
| 6 | D2627 | D2825 | NARROWED — A6, A7 notes, A8, A18 refusals for a window gone, A10 order only for Retry; A9, A11–A16 apply to the "Not saved" stop; A1, A3, A4, A19, A20 stand | each A-letter right? |
| 7 | D2729 | D2825, D3349 | NARROWED — Q2's refusal gone (one box, no question); Q3/Q4 words gone, Q4's order kept for G1 (marked as the agent's reading); Q9 as D2742 narrowed it | each Q right? |
| 8 | D3488 | D3378 | REPLACED by chat 301 (how far his old account's weekly allowance may run) — owed since 7 Dec | anything left? |

For pair 8 read `grep -h '^| D3488 |\|^| D3378 |' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md` and the line on
`.claude/rules/decisions/how-we-work.md` that cites D3378.

Also check the two rewritten page lines against the marks: do they state the rule as it now stands, cite no replaced
ruling, and drop nothing a live ruling still requires?

## What is not a finding

A problem only in data already stored (the demo data is cleared before the database step, D56). Wording you would
prefer. A line elsewhere citing D2825 beside D2627 for an unrelated reason (the archive tool requires the citation).

## Your report

For each pair: **HOLDS** or **LOSES / OVER-CLAIMS**, with the exact sentence of the older row at stake, the live ruling
that does or does not carry it, and the exact change to the mark or page line that would fix it. Then the two page
lines, the same way. Short; no summary of the rows.
