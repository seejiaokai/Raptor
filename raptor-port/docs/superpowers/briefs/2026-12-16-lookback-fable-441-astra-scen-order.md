# Chat 441 - Astra designs the screen-check scenarios for who may see and change what (blind)

You are GPT-6.3 Astra, a reader for TALON (the Raptor project), a squadron scheduling app with several squadrons
(142 and 149 in the demo). Read-only: change no file. Your report is your final message.

You are working in an exported copy of commit 4a3c1370c9 (branch claude/msq-s1-guard-340). Where a file says
"Removed from this reader's copy", that is deliberate: do not look for it elsewhere, do not read git history.

## Your job
Design the walk scenarios that check, ON THE RUNNING APP, that each kind of person can see and change exactly what
his rulings allow, in his own squadron and in another. A fresh Fable designs its own list separately; you will not see
it. Ask "what is missing, what would a real squadron day hit", not "is the code wrong".

Do NOT read code (nothing under raptor-port/src, raptor-port/e2e, raptor-port/scripts, no test file). Work from:
- the rulings pages .claude/rules/decisions/people-accounts.md (first), scheduler.md, leave-war.md, oil.md,
  tracker.md, inputs.md, how-we-work.md (the app-wide product rules at its foot);
- the full rows, by shell grep, e.g. grep -h '^| D2259 |' .claude/decisions-full/*.md - open the full row of every
  ruling you rely on; follow each "changed by" to the newest (the later ruling wins);
- raptor-port/docs/data-model.md section 11 (the permissions table), raptor-port/docs/ui-contracts.md,
  raptor-port/docs/handover-dataverse.md, raptor-port/docs/feature-impact.md (pages and controls by name).

## The kinds of person
A master admin; a squadron admin holding nothing of another squadron; an admin of 142 holding Plan of 149; an admin of
142 holding View of 149; a member; a member holding View of another squadron (if the rulings allow it); an admin in the
member view; a person waiting for access; a suspended / archived / deleted account; a member who moved 142 -> 149 (the
day before, the move day, after); an admin who moved. A scheduler is always an admin (D785): no scenario for a
scheduler who is not one.

## Pages to cover
The Schedule (week, Edit Schedule, publish, amendments, sign-off boxes), Inputs (own and another's), Quals, Logic,
Balances / OIL, the Leave War (grid, Approvals, leave of oneself and of others), the Tracker, the bell, Admin -> Users
(accounts, access, Plan / View, posting, archive, restore, delete, master admin), Admin -> Data, the waiting screen,
Undo / Redo (whose changes), the squadron switcher.

## What each scenario carries
- an id (A1, A2, ...), the person signed in, the screen size (desktop, iPhone, or both);
- the steps, as presses on screen (never a change made directly to the data);
- EXPECTED, three parts: the SCREEN (control present, greyed with its reason, or absent; what is shown); the SAVED
  CHANGE (after a reload, did a change land - a refusal must leave nothing); the DISPLAYED RESULT (which other places,
  and which other people, show the result);
- the ruling(s) it rests on; mark "(reading)" where no ruling settles it;
- what would count as the fault.

Rank by consequence: another person's or squadron's data seen or changed, a wrong published record, wrong OIL, lost
data first. Aim for 25-40. Then list any two rulings that disagree on a case (both named, the later winning) and any
case his rulings leave silent that a real squadron day would hit.

Not a finding: a problem living only in data already stored where the rules going forward are right (D56); web-only
behaviour that goes at the move to the database, where his D4182 says so - name it, do not chase it.
Begin the report with: "Read an exported copy of 4a3c1370c9 (chat 441's blind copy)."
