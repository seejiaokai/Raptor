# [SEL-JUMP] build plan — red-team brief (one round; the same words for each reader, 3 Dec 26, chat 239)

You read an exported copy of the repo. You change nothing; you write one report to the path you were given.
Other readers read the same plan; you see none of their reports, and they see none of yours. Do not open `HANDOFF.md`'s
chat 239 block (replaced in this copy), the planner's brief or any other report on this plan.

## What you read
- The plan: `raptor-port/docs/superpowers/plans/2026-12-03-sel-jump-plan.md` — whole.
- What it must carry out — the owner's settled design, not reopened: the full rows of D3077, D3078, D3079, D3120,
  D3122, D3124, D3125, D3129, D3130, D3131, D3132, D3133, D3134, D3139 and every older ruling they name
  (`grep -h '^| D3134 |' .claude/decisions-full/*.md`, one at a time); `raptor-port/docs/mock/2026-12-03-sel-jump/README.md`;
  `…/fable/STANDARD.md`; the pictures `…/fable/img/final2-*.png` and `…/img/signoff-swap-short-*.png`.
- The area pages: `.claude/rules/decisions/scheduler.md`, `design.md`, `people-accounts.md`; the general rules
  `.claude/rules/decisions/how-we-work.md`, `.claude/rules/bug-check.md`.
- The code the plan names (`raptor-port/src/ui/html.ts` and the rest), to check its claims.

## What to look for — what is missing or wrong, not whether the prose is good
1. **A step that would build something the rulings or the drawings do not say**, or miss something they do. Name the
   ruling or picture.
2. **Permissions and the published record** (high risk): D3134 lets members, guests? and everyone open older published
   versions read only. Can any path in the plan let a person who is not a scheduler load an old version onto the
   working copy, edit, or see something the rulings keep from them? Is every refusal at the write path, not only on
   screen? Does a look back ever show a mix of two versions (the schedule of one, the warnings, ⓘ totals, sign-off
   names, OIL or the AL line of another)?
3. **The roll-call** (plan §2): a place the app draws any of these parts that the plan misses — the print, the
   Scheduler Board, a phone, a never-published day, a day at the Original, AL6 and later, a look back.
4. **Order and test-first:** a step whose test cannot fail before the change, a step that breaks another step, an
   existing test the plan will break without saying so.
5. **The bug check** (plan §5): anything the project's bug-check order (`raptor-port/docs/bug-check-order.md`, by its
   checklist `raptor-port/docs/bug-check-checklist.md`) requires for a FULL check that the plan leaves out.
6. **The readings** (plan §7): a reading that is really settled by a ruling (name it), or a choice the plan settles
   silently that is his to make.

## Not findings
- A problem that lives only in data already stored, where the code is correct going forward (D56) — all stored data is
  demo data, cleared before the database step.
- A scheduler who is not an admin (D785): a scheduler is always one.
- Wording taste, the design itself (settled), screen-reader work (D3071).

## Each finding
A concrete failure (who does what, on which screen, and what goes wrong), its cause in the plan or the code (file and
function), and the fix to the plan — exact enough that the planner can apply it without asking (step-by-step where
needed). Rank them most serious first. Say plainly "no finding" for any of the six areas where you found none. End
with the one change you would make first.
