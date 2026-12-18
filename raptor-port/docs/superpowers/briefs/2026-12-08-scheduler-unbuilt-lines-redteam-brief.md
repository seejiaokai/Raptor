# Red team of a plan — moving the scheduler page's "Not built yet" lines to their jobs' notes (his D3397) — chat 318

You are a fresh, blind reader of a PLAN (nothing is built). Read-only: change no file, commit nothing. Checkout:
`D:\raptor-work\chats\Raptor\elegant-robinson-774e36` (branch `claude/rules-tighten-b-312`). Your final message is your
whole report. Another reader may read the same plan; you do not see each other.

## Read
- The plan: `raptor-port/docs/superpowers/plans/2026-12-08-scheduler-unbuilt-lines-plan.md` (written tonight by a planner).
- His rulings, full rows (shell): `grep -h '^| D3397 \|^| D3394 \|^| D3393 \|^| D3380 \|^| D3241 \|^| D3243 \|^| D3244 \|^| D136 \|^| D3003 \|^| D3352 ' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md`.
- `.claude/rules/decisions/scheduler.md` — its head and its `## Not built yet` section; `DECISIONS.md` head (the
  recording steps, the look-only and "held by tests" paragraphs); `raptor-port/scripts/docsize-rulings.mjs` `pageDebts`
  and its comments; `raptor-port/scripts/backlog-archive.mjs` (`--move`, `--rulings`, the archive refusal).
- Two questions are open to him on it: B — does a not-yet-built feature's line about who may do what, what is saved, OIL
  or the published record move with its notes (the plan recommends yes) or stay; C — only the "Not built yet" section, or
  also about 20 "not built" lines elsewhere on the page (recommended: the section only).

## Ask only
1. Does the plan do what D3397 says — no more, no less? Does any step contradict a ruling (D3243's "who may do what …
   stay on the pages" against D3397 is question B — say whether the plan frames it fairly)?
2. Would the move leave any builder unwarned — a chat working on ANOTHER screen that must obey a line that leaves? Check
   the plan's "stay" groups (C, D) and test a few lines it moves against today's app (search `raptor-port/src`).
3. The new "Not built: [ITEM]" mark: can it let a ruling slip off every page for good (the item archived, the feature
   half built, the mark still there)? Does the archive refusal really close that? Is a new mark needed at all, or does
   an existing route do it with less?
4. Is the order safe with the other open branches (the multi-squadron batch `claude/msq-b1-screens-135`, the bell
   `claude/msq-s3-bell-next`, the guard rail `claude/msq-s1-guard-6ae5e1`) — what clashes, and is the plan's answer
   (move that group only with the batch's chat) right?
5. Anything stale or wrong in its figures, item names or line numbers (spot-check five).
Each finding: what goes wrong, where, and the exact change to the plan. None: say so. Under about 700 words.

## Not findings
A problem only in data already stored (D56). That questions B and C are open (they are his).
