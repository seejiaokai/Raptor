# Brief — a blind read of round 15's updated plan (chat 409)

You are one of two readers, each blind to the other. Read-only: change no file. Do not read anything under
`D:/raptor-work/` except this brief, and do not read another reader's report. Your final message is your report.

## What to read
The plan: `raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md` (in the checkout
`D:/raptor-work/chats/Raptor/dazzling-thompson-eff239`, branch `claude/msq-s1-guard-340`). It updates the plan
`…/2026-12-15-lw-undo-landing-round15-d4061-plan-revised.md` for the owner's answers of 15 Dec 26. Those answers are
rulings — read each full row with the shell (a search tool hides long rows): `grep -h '^| D4069 |' .claude/decisions-full/*.md`,
and the same for D4090, D4091, D4092, D4093, D4094, D4096, D4097, D4098; for context D4061, D4062, D4067. The Leave War
rules page `.claude/rules/decisions/leave-war.md`, the backlog item `[LW-UNDO-LANDING-GAPS]` in `OUTSTANDING.md`, and the
code under `raptor-port/src/leavewar/` as you need it.

## The question
Will a careful builder who never saw the conversation build what the owner ruled, from this plan, with nothing missing
and nothing wrong? Look especially for:
- a ruling the plan drops, softens or contradicts (each of the rows above, clause by clause);
- a door a request lands by that the plan misses, or treats differently from his rulings (D4097);
- a step whose failing tests would pass on the old code, or would not catch the fault they name;
- a step that touches saved data, the published record or a permission without saying so, or a step that could leave
  the data half changed;
- the order of steps — something used before it is built;
- a task wrongly marked as needing, or not needing, a review during the build (only a step hard to undo or that the rest
  depends on gets one);
- words for the screen that the plan fixes as final where the rules want them reviewed first.

## What is not a finding
- A problem that lives only in data already stored, where the code is right going forward — the store is demo data.
- Style or wording of the plan itself, unless it would make a builder build the wrong thing.
- A scheduler who is not an admin (a scheduler is always an admin).

A finding needs a concrete failure (who does what, what the screen shows, what is wrong), its cause in the plan, and the
exact fix to the plan. Number them, most serious first. End with your verdict: build as is / revise first.
