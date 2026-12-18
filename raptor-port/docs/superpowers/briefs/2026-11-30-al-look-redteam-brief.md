# [AL-LOOK] plan, round 2 red team — the brief (30 Nov 26, chat 222)

One brief, two readers, each blind to the other (D1760): Astra (GPT-6 Astra, Codex) and a fresh Opus. Read-only: change
no file in the copy. Write your whole report to the path your call names, nothing else.

**You read an exported copy** of branch `claude/al-look-221` at the commit your call names, pictures left out. Its
`HANDOFF.md` block for this branch is replaced by one line; do not look for it elsewhere. Do not read the other
reader's report of this round (none is in the copy).

## What the plan is

`raptor-port/docs/superpowers/plans/2026-11-27-al-look-plan.md` — the build plan for the new amendment look: colour
and a line in place of the "ALn" words on everything an amendment changed, a puck's number or dot, a "Changed in" key
line, his seven colours. Written 27 Nov by a Fable planner; red-teamed once (round 1, 27 Nov: the two reports
`raptor-port/docs/superpowers/briefs/2026-11-27-al-look-redteam-astra.md` and `...-opus.md`); revised 29 Nov by a
fresh Fable; since then the owner answered every question in §1.7 (30 Nov). High risk: it changes how the published
record reads on every surface. Nothing is built yet.

## What to read

1. The plan, whole.
2. His rulings it must keep. The page `.claude/rules/decisions/scheduler.md`, §Publishing, amendments and signing (the
   amendment-look lines and D91's line), and the full rows, each by
   `grep -h '^| D2618 |' .claude/decisions-full/*.md` (the shell): D2618, D2619, D2735, D2736, D2737, D2738, D2964,
   D2970, D2971, D2974, D2975, D2976, D2977, D2980, D2981, D2982, and D91, D92, D93, D97, D98. Design lessons 150 and
   171 in `raptor-port/docs/design-practices.md` §9.
3. The design it builds: the try-out `raptor-port/docs/mock/2026-11-26-al-colours/` (its `src/looks.css` and
   `src/looks.js`), Fable's study `raptor-port/docs/superpowers/briefs/2026-11-26-al-colours-fable.md`, and the
   questions page `raptor-port/docs/mock/2026-11-29-al-look-questions/index.html` with its scripts (what he was shown).
4. The code the plan names, at this commit — read the live files, not the plan's account of them.
5. The bug-check order's sections the plan's §4 leans on: `raptor-port/docs/bug-check-order.md`.

## What to look for — say what is missing, not only what is wrong

- A place the plan contradicts a ruling above, or decides something that is his (a case his words do not name that a
  person would see — say it as a question for him, with a worked example).
- A ruling of 29–30 Nov (D2970–D2982) the plan does not yet carry through: its roll-call (§2), its steps (§3), its
  tests (§3), its walk (§4).
- A roll-call row that is wrong against the code: a place that draws an amendment mark, tag or version label the plan
  missed, or one it describes wrongly.
- A step whose order or test would let a fault through: a test that cannot fail before its step, an existing test the
  plan would weaken, a knock-on effect on another surface (the week, Edit Schedule, View-only Sched, the Scheduler
  Board, the phone, a look back at an older version, the working copy, a parked plan, print or export).
- Anything the plan claims about today's app that the code does not bear out.
- After your own read, and only then: each finding of round 1 — answered by the revised plan, or still open?

## How to report

- A claim is a finding only with a concrete failure (a case: who does what, on which day and version, and what the
  screen wrongly shows), its cause (file and line, or the plan's section), and its exact fix in the plan (D489).
- **Not a finding:** a problem that lives only in data already stored, where the code is correct going forward — the
  whole store is demo data, cleared before the database step (D56). A scheduler who is not an admin (D785).
- Number the findings, most serious first. Mark each **ruling**, **missing**, **wrong**, **order/test** or **question
  for him**. Keep it tight; no praise, no summary of the plan.
- End with the list of round-1 findings and, for each, "answered (where)" or "open".
