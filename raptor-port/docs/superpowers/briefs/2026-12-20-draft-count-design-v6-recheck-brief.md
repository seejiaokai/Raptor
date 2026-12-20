# Brief — one fresh check of design v6's mend (chat 495, 20 Dec 26)

A fresh reader, not the writer, checks only the rewrite (D4171). Thinking level: high. Read only: change nothing, build nothing.
Start your report with your model, the folder you read, and one line quoted from this brief's first and last paragraph.

**What changed:** every passage marked **[v6 fix: …]** in
`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/`, and `design.md` §19, its table. The faults it
answers: `raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-design-v6-read-opus.md` (O1–O12) and `…-read-astra.md`
(A1–A10). What the host decided first: `…-design-v6-fix-brief.md`. His answers since:
`raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-q1-q2-answers.md` (D4299, D4306). The rules that win over the design: the
scheduler page `.claude/rules/decisions/scheduler.md` §History and undo, and full rows by the shell,
`grep -h '^| D4306 |' .claude/decisions-full/*.md`. Today's code: `raptor-port/src`.

1. For each finding O1–O12 and A1–A10: **fixed**, **still broken**, **fixed but broke something else**, or **rightly left** to
   the fallback (§9, "Known faults"). Replay its own case through the mended text, step by step.
2. Read the five additions (the second position per day; an input's days as boxes of their own; the list of owed OIL changes; who
   set a posting; the save's number on each history line). For each: does it work through save, reload, Undo and Redo, two
   people at once, and a week nobody has open? Is there a simpler shape that keeps the same ruling?
3. Does any build step before the speed trial's result rest on one after it, or move a number a person sees? Is each test listed
   able to fail before the change?
4. Does the mend contradict D4299, D4306 or any line of the scheduler page? `open.md` Q3 is already with him: leave it.

Not a finding: harm only in data already stored (D56); a scheduler who is not an admin (D785); a choice he has ruled.

Report under 1,000 words: findings first, most serious first, each with the case, the place, the cause and the exact fix; then the
list for 1; then what you did not check. The whole report goes in your final message.
