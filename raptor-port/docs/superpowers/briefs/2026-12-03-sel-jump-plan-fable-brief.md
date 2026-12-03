# [SEL-JUMP] — the build plan: brief for a fresh Fable planner (chat 239, 3 Dec 26)

You are a fresh Fable helper. You write the build PLAN for [SEL-JUMP]; you build nothing, and change no file outside the
two named below. The design is settled by the owner and is not reopened: your job is to turn it into a plan a builder
(Opus) follows step by step, with every risk, ripple and check named.

## Work in
The repo at `C:\Users\User\projects\Raptor` on branch `claude/sel-jump-239` (level with `main`, 3 Dec 26, which now
holds the merged amendment look, [AL-LOOK], pull request 876). Read only; write only:
- the plan: `raptor-port/docs/superpowers/plans/2026-12-03-sel-jump-plan.md`
- a short report (under 40 lines: what the plan decides, what it could not settle, the readings it needs put to the
  owner, the riskiest step): the scratchpad file
  `C:\Users\User\AppData\Local\Temp\claude\37df10f156419f1e\f58330da-8642-4e2c-be28-2ca315e8cea5\scratchpad\sel-jump-plan-report.md`
Do not commit. Do not run the full test suite, a build, or a browser (another chat may hold the checks lock); reading
code, `grep` and single unit-test files you do not need are all off — read only.

## What to read first (whole, with your own reads)
1. The rules every chat loads: `.claude/rules/plain-language.md`, `record-decisions.md`, `bug-check.md`, `shipping.md`,
   `doc-structure.md`, `.claude/rules/decisions/how-we-work.md`. Then `raptor-port/CLAUDE.md`.
2. The area pages: `.claude/rules/decisions/scheduler.md` (View-only Sched, its [SEL-JUMP] line; Publishing, amendments
   and signing; the amendment-look lines), `.claude/rules/decisions/design.md` (the screen-design rulings), and
   `.claude/rules/decisions/people-accounts.md` for who may see what (members, guests, schedulers — a scheduler is
   always an admin, D785).
3. The owner's rulings for this job, each full row — the shell, one at a time:
   `grep -h '^| D3077 |' .claude/decisions-full/*.md` — for D3077, D3078, D3079, D3120, D3122, D3123 (replaced), D3124,
   D3125, D3129, D3130, D3131, D3132, D3133, D3134, D3139; and every older ruling they name (D95, D97, D98, D101, D102,
   D111, D363, D2619, D2970, D2982 at least). A ruling's later mark ("NARROWED BY", "ANSWERED BY") wins.
4. The design: `raptor-port/docs/mock/2026-12-03-sel-jump/README.md`, `…/fable/STANDARD.md` (whole — §The standard,
   §What changes from today, §Rulings each change touches, §Words, §Beside the Scheduler Board's sign strip, §Not
   checked, and risks, §Final set), `…/fable/NOTE.md`. **The pictures to build to are `…/fable/img/final2-*.png` (16)** —
   open every one. The sign-off boxes on a phone: `…/2026-12-03-sel-jump/img/signoff-swap-short-*.png`. The drawing
   script `…/fable/draw-recommended.mjs` shows exactly which page parts were moved and restyled to make them — read it:
   it is the nearest thing to a spec of the CSS and markup.
5. The backlog item `### [SEL-JUMP]` in `OUTSTANDING.md` (and its priority line).
6. The code: View-only Sched's and Edit Schedule's day head — start from `viewVerSelHTML` and `dayStatHTML` in
   `raptor-port/src/ui/html.ts`, the "Changed in" line the amendment look built (search `Changed in`, and see
   `raptor-port/docs/ui-contracts.md`, the block "As built by [AL-LOOK]"), Edit Schedule's plans selector and its menu
   (the "Live working copy" button and the darker plans list D3132 copies), the sign-off boxes, and the CSS in
   `raptor-port/src/**/03-week.css`, `09-week-responsive.css` and wherever the plans list's look lives. Find where the
   version picked is held, who may pick an older version today (D2970 — members could not; D3134 now lets everyone,
   read only), and every place that version choice is read.
7. The method: `raptor-port/docs/bug-check-checklist.md` and the sections of `raptor-port/docs/bug-check-order.md` it
   names for a FULL check; `raptor-port/docs/feature-impact.md` (the ripple map) for every surface this touches;
   `raptor-port/docs/walk-ledger.md` for sizing. A model of a plan this project liked:
   `raptor-port/docs/superpowers/plans/2026-11-27-al-look-plan.md`.

## What the plan must hold
- **The change, step by step**, each step small enough to build red-first (a test that fails before the fix): which
  file, what changes, what test proves it. Group steps so each can be checked on its own.
- **The roll-call:** every place the app draws the day head, the version selector, the AL tag, the AL line under
  "Signed", "N pending", "Not yet signed", the "Working draft" chip and bands (going), the sign-off boxes — View-only
  Sched, Edit Schedule, the Scheduler Board's sign strip, the print, the phone and the PC, published day / draft day /
  a look back at an older version / ORIG with a change waiting / AL6+ on a phone — each marked *has it / must not,
  because… / MISSING*. No blank cells.
- **Permissions and the published record (high risk):** D3134 lets members open older published versions read only.
  Say exactly what a member, a guest and a person with no sign-in may now see and press, what stays refused (no
  loading onto the working copy, no editing, the working draft's content where today they cannot see it — check what
  D97 and the area pages say a member sees of a waiting change, and whether the issued view's new "ALn waiting" button
  shows anything a member may not see), and where the refusal lives (the screen and the write path both, never the
  screen alone). This part gets a security read.
- **What is not built:** anything the design leaves out (STANDARD.md §Not drawn / §Not checked), named, with what the
  builder does if he meets it.
- **The words** on screen that are new or changed (e.g. "Versions — Monday", "Earlier versions", "AL2 — replaced",
  "ALn waiting") — listed for a fresh Fable word review (D2441) before they reach him, unless already shown and approved
  in `final2-*` (say which).
- **Readings:** wherever the plan takes one of his words to mean one thing the rulings do not settle, list it as a
  reading to put to him — never settle it silently (D2611). Number them.
- **The checks:** the FULL bug check as the order lays it out — the roll-call, the walk sized by the ledger with its
  plain-user round (D1557), the scenarios to be designed separately by Astra and a fresh Fable (say what they must
  cover; do not write them), the drawing check against `final2-*` at his iPhone's size (402) and a desktop's (1536 at
  125%) (D1494), the 375 phone too (D3131), the gates, the code reads (Astra, a fresh blind Opus, Fable — high risk),
  the security read (D1411). A browser test measuring the selector's place in both views at both sizes (D3077).
- **Rulings to mark or fix when it is built (D201):** every older ruling, contract line (`ui-contracts.md`), and doc
  this changes — D2619, D2970, D2982, D97 among them — and where each is corrected.
- **Risks, ordered,** and the step most likely to go wrong.

Write the plan for the builder (an agent): exact, file and function names allowed. Keep it as short as it can be
while complete. Facts you did not check in the code are marked "not checked".
