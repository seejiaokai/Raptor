# Evidence sheet — the Leave War's round 15: a refused bid replaced by leave, and the pending-only Approvals list

Laid down by chat 417 on 15 Dec 26 before the rest of the build (the checklist's step 4); filled during the walk.
The job: `OUTSTANDING.md` [LW-UNDO-LANDING-GAPS] round 15; the plan
`docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`; his rulings D4036, D4061, D4062, D4069,
D4090–D4098, D4111–D4120 (the Leave War page). Branch `claude/msq-s1-guard-340`.

## The eight answers and the tier

| # | Question | Answer, with its reason |
|---|---|---|
| 1 | Money — what a man is owed, OIL included, or how many count as present | YES — a refused bid gone or kept changes no balance by itself, but leave placed over it lowers manning and his War bal; the Approvals list's figures and "Approve all" decide leave |
| 2 | The published record | NO — nothing here publishes or changes an issued day; leave filed on Inputs over a published week keeps today's lock (a locked week is a guard case) |
| 3 | Saved data | YES — refused bids removed in the same step as the leave, their remarks and files, the bell and "Changes" lines, Undo's refusal (D4093) |
| 4 | A shared drawer | YES — the bid windows, the day's list and the input's own window are drawn by shared code across the war and the Inputs page |
| 5 | A new gesture or mode | YES — the note's tap and its Undo, the slide's guard, the dimmed month chips, the card's links |
| 6 | A new surface | YES — the note in the bid window (approved drawing D4118), the note after a decision on Approvals, the empty-period card's links |
| 7 | Roles | YES — the closed-day permission rule (a member's own refused bid taken only under his own new leave) |
| 8 | The warning list — what warnings say, how a rule is read | YES — the clash rules on the Inputs page (absence rules), the replacement lines in the bell and "Changes" |

**Tier: FULL** (YES to 1, 3, 7, 8).

## The roll-call — every place the app draws a refused bid, its replacement, or a pending request

Each cell YES / NO-because / MISSING, no blanks at the close.

| Surface | SHOWS the result (refused bid gone / kept, new leave, pending line) | The gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Leave War grid — the day's cell (phone, desktop) | | | |
| One-day bid window (its note, D4111–D4116) | | | |
| Drag window (a picked block, its note) | | | |
| Whole-leave window ("All n days") | | | |
| The day's list (several entries) | | | |
| Approvals page (pending-only, the note, the slide, chips, card) | | | |
| The slim Approvals bar and Back | | | |
| My leave | | | |
| The person window (his leave list) | | | |
| The bell (his line; the admin's Undo line) | | | |
| "Changes" (the change history) | | | |
| Inputs page — the list | | | |
| Inputs page — the input's own window (a group leave) | | | |
| Inputs calendar — the day | | | |
| The schedule — Unavailable / the day's leave | | | |
| Balances page (War bal, Pending) | | | |
| Undo / Redo in the top bar (the refusal's line, D4093) | | | |

## The five sizing lines (§7.0)

(to be written before the walk)

## The orders walked — what the screen said, what the counts said

## The cases carried by a test — each with its test and what it proves

## The pictures

## The break tests

## Errors seen

## What was NOT walked, and why

## The gate counts

## What the walk found, and each disposition

## Before the build — the faults found during it (for the record)

- **Astra's HIGH (the blind Astra read of 1a–1c and fix B1, chat 413):** a group leave moved onto a day where two men
  hold refused bids, one man taken out in the same save, erased the removed man's bid. Reproduced red by chat 417
  (`src/leavewar/m4group.test.ts`); its cause found by a fresh Fable helper — the absence rules ran in an inner save
  that saw the new date with the old people (`D:/raptor-work/417/fable/cause-report.md`); wider than the refused bids:
  a pending bid of the man leaving wrongly replaced, a lawful save wrongly refused. Fix B2 by Astra.
- **The fresh Fable safety read of the rule and the closed-day permission (chat 417, the rule's high-risk Fable read;
  `D:/raptor-work/417/fable/safety-report.md`):** no hole in the member's closed-day allowance; the two seats and the
  gate agree. One finding, proven in a throwaway copy: an Undo or Redo that puts leave back leaves a bid refused since
  standing under it (Ranger files and deletes LL on Inputs, the admin places and refuses an LL bid there, Ranger's
  Undo). That is D4093's "way 2", planned as task 1h's cases (e)–(h) — its exact case goes into 1h's tests. Not
  checked by it, for the scenarios: a refusal in another squadron's war on a day of this war's leave; a posted-out man
  with no squadron on the day.
- **The narrow fresh Opus read of fix B2 and 1d (chat 417, `D:/raptor-work/417/reads/opus-B2.md`):** no high or medium;
  the depth count proven restored after every throw, refusal and tried save. Two LOW, each proven, neither reachable by
  any door today — to file in `OUTSTANDING.md` with the round's records: L1 one command changing a man's leave AND
  filing a medical over its new hours is now refused in both orders (only one order passed before); L2 an absence
  refusal of a `commitInput` nested inside a door's own save (`saveBatchX`, `reqdoor`) reads amber, not D1669's grey
  "Blocked:". Weak test spots: the tried-save test never sees the decision made inside the trial (to Astra, order C);
  the OIL-award guard cannot fail (kept as a guard). Its bonus: a two-segment medical save over a three-day LL, refused
  before, now saves and cuts the leave both days.
