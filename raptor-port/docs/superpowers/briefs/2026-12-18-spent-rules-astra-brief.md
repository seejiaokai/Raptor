# Astra — find the one-off and used-up rules the agents still load (chat 465, 18 Dec 26)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rule work is never below high — D4227).
**What you are reading:** an exported copy of the project at `main` commit f0880c31c8 (18 Dec 26), made into a repo
of its own. Nothing was withheld from it. Say so in your report's opening.

**Read-only. Change no file.** Do not run Node with an encoded or inline loader (`--import=data:` or an encoded
script in NODE_OPTIONS): it trips the owner's antivirus. Plain shell reads, `rg`, `grep`, `git log` and `git show` are fine.
You cannot reach GitHub from here: where a finding depends on whether a pull request merged, say "pull request N: host
to check" and go on.

## Why

The owner thinks the rules the agents read are bloated, and that a model reading too many rules follows each one less
reliably. He asked for a search of **one-off rules we no longer need**. Another reader is doing the same search
separately. You are the independent second. Work from the files, not from any earlier summary.

Do not redo Astra's read of 14 Dec 26 (`raptor-port/docs/superpowers/briefs/2026-12-14-unhobble-audit-astra.md`, answered by
his D4052–D4066). That was about conflicting and repeated rules. This read is about **lines whose moment has passed**.

## What to read

Read these whole. They are the rules every chat loads at its start:
- `.claude/rules/bug-check.md`, `doc-structure.md`, `plain-language.md`, `record-decisions.md`, `shipping.md`
- `.claude/rules/decisions/how-we-work.md` (the general rulings page)
- `raptor-port/CLAUDE.md` (loads once any project file is opened)

Then search the area pages `.claude/rules/decisions/*.md` (scheduler, leave-war, oil, tracker, people-accounts, inputs,
design, it-flow-guide) for the same kinds of line. They are large, so search them; do not read them whole.

To check each line's status use: the full rows `.claude/decisions-full/*.md` (with `grep -h '^| D1234 |'`; a row is
one long line), `DECISIONS-ARCHIVE.md`, `OUTSTANDING.md` (the backlog: its item headings end OPEN or similar),
`OUTSTANDING-ARCHIVE.md` (finished items), `HANDOFF.md` and `git log`. Method for retiring a ruling: the head of
`DECISIONS.md` (steps 1–3), including the rule that a used one-off permission is marked SPENT.

## What counts

Find each line, or part of a line, in those files that is one of these:
1. **Spent** — a one-off permission or a rule for a single job, a single date or a single run, where that job, date or
   run is over.
2. **Expired with no decision** — a trial with an end date that has passed, where nobody ruled whether to keep it.
3. **Stale "until" or "once"** — a line that holds "until X is built", "once X ships" or "while X runs", where X has
   happened or has stopped.
4. **Waiting a long time** — a trial or one-off filed more than about a month ago that has never run and that nothing
   waits on.
5. **History inside a live rule** — words that only tell the story ("tried on 8 Nov and dropped") inside a rule that
   still applies. Trimming them would change no requirement.

Do not list a rule that is still live, a standing protection he set ("leave it", "don't delete"), a trial still inside its
dates, or a rule for a build that is still open. Where you are unsure whether something is still live, list it under
"Unsure" and say what you checked.

A line is a finding only with its evidence. Give the file and the words, the ruling number, and what shows its moment
has passed: the backlog item marked done or archived, the date passed, or the commit. Give the safe way to retire it:
archive as SPENT, restate the live part, or trim the wording only.

## Your report — in your final message

Start with: the copy you read (the commit above), that nothing was withheld, your effort level, and the first and last
line of `.claude/rules/decisions/how-we-work.md` quoted, to show you read it whole.

Then:
- **A. Retire now** — spent lines and stale "until" lines whose evidence is clear.
- **B. Needs his decision** — expired trials and long-waiting ones. For each give your recommendation (keep, drop or end)
  and why, in one or two sentences.
- **C. Wording only** — history to trim from live rules.
- **D. Unsure** — with what you checked.
- **E. Your wider recommendations** — what would most cut what a chat loads, while dropping no live rule. Base them on
  the files' real sizes (`wc -c`) and on what loads when, as `doc-structure.md` §What a chat reads describes it.
  Say what each would save and what it would risk. Leave out anything already decided in his D4052–D4066.

Write the report in plain words. The owner is not technical, and the host will translate it, but keep each finding
short: the file, the line's words, why it is spent, the evidence, and the action. Ruling numbers and file names are
fine in this report.
