# The OIL look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B1 of `../briefs/2026-12-22-look-back-fix-briefs.md`. His word: "Write the OIL plan"
(24 Dec 26): a plan alone, **no fix starts without his word.** High risk (OIL, permissions): FULL check.
OIL is earned leave, never pay.

**Read against** `claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked). Line numbers are that
commit's: find the function by name. On the day, read the three functions again before building, and run the saved tests.

**In this job:** R1-1, R1-4, R1-3, in that order. **Already cured, their tests kept as they are:** R1-5 (with its one
change), R1-6, R1-7. **Not in it:** R1-2 (cured, the batch's), R1-8 (not a finding, [OIL-UNANSWERED-NOTE-OVERRIDE]).

## 1. R1-1: a holiday declared or taken away on a published day leaves nothing waiting

**What happens.** A published Wednesday has only ALL or ALL AVAIL on its work. He declares it a public holiday. The day
shows 0 pending, so there is no amendment to publish and the men never get the OIL. The other way round, a holiday taken
away leaves their OIL standing with nothing waiting. A day with a named man on it is right today.

**Cause, seen in the code.** `engine/oilev.ts oilEvidenceKey` writes one string for the issued day and one for the day as
it stands; `engine/publish.ts oilDelta` calls the day changed when they differ. For a day that earns, with no switches
and no OIL inputs, the string is `<date>|||<crowd>`. For a day that cannot earn it is, since the crowd was kept on every
day (D44), also `<date>|||<crowd>`. The one fact that moved, whether the day can earn, is in neither.

**Rulings:** D2, D43, D142, D45, D103. A holiday change waits for publication, both ways, and the day says so.

**Fix.** The branch for a day that cannot earn writes its own mark: `<date>|no||<crowd>`. Nothing else in the function moves.
- Its three neighbours stay true: a day with no crowd that cannot earn still keys to `''`; an old issued block with no
  crowd recorded (`mem` false) is still compared without one; the crowd is still the last field, which `oilKeyNoMem` cuts.
- `oilSignKey` answers `''` for a day that cannot earn before it reaches this branch, so the sign-offs' own key does not
  move. The sign-offs already fall today when the holiday is declared, while nothing is pending; after the fix the two agree.
- `oilMovedInputsOnly` already answers null when the two sides differ on earning, so the change is its own line and is
  never folded into an input's.
- The line reads "What this day earns · changed", as it does today for a day with a named man. No new words.

**Cost.** A name signed on a published weekday with a crowd change already waiting must be given once more after the
update. Stored data only (D56).

**Tests.** R1-1 moves to `engine/oilmembership.test.ts`'s neighbour, a new `engine/oilholidaycrowd.test.ts`, unweakened.
Add: a crowd of nobody; a crowd that also changed; a day with a crowd and a named man (one line, not two); a Duty input
for ALL AVAIL on the day; the four sign-offs fall with the holiday and stand again when it is taken away; the same on a
day last published as an EOD; a holiday brought in by the holidays file.

## 2. R1-4: a man on MAIN and SPARE of one shift

**What happens, two faults.**
- (a) His SPARE row is cancelled (CX). In OIL Earn the cancelled puck still offers a switch, and a tap takes away the half
  day he earns on MAIN.
- (b) His SPARE row is standing by. Both his pucks show him switched off while he earns half a day, and the first tap
  changes nothing he can see.

**Cause.** The switch belongs to the whole shift (`r:<line>`), and a puck knows only its line, not its own row.
- (a) `ui/oilmode.ts oilItemOfKey` gives a cancelled aircraft row its line's address, so `oilEligible` finds the MAIN
  row's hours and says yes.
- (b) `engine/oilev.ts spanDefault` says he earns only when **every** one of his rows on the line earns by default. The
  credit (`oilEarnedWork`) adds up **any** that do.

**Rulings:** D1, D24, D28, D31, D1046, D1783, D271 (a man on two rows is a warning, allowed).

**Fix.**
- (a) `oilItemOfKey` answers `''`, "no OIL address", for a flying seat whose aircraft row is cancelled. That is the answer
  it already gives a seat it cannot place, and both readers treat it rightly: OIL Earn draws the puck with no switch and
  says why on a tap ("Nothing changed for Bane. This row gives him no working hours to count OIL from.", D1783's words),
  and the board's and the week's green edge (`ui/html.ts oilSeatDeco`) is not drawn on it.
- (b) `spanDefault`: `every` becomes `some`. A man is on where the credit would credit him.

**What he will see change, to tell him with a picture:** outside OIL Earn a cancelled row's puck loses the green edge it
wrongly wears today when the man earns on another row of the same line. D1 asks for that. [OIL-INERT-WHY-CX-INFO] (a
reason of its own for a cancelled row) stays his to take up: name it, do not build it.

**Kept as it is, on purpose:** the switch stays one a line, so a tap on MAIN or on a standing-by SPARE switches the man
for the whole shift and both pucks show it. A switch for each row would change what is stored, for a case that already
warns.

**Tests.** R1-4 moves to `ui/oilmode.test.tsx`'s neighbour, a new `ui/oilseatrow.test.tsx`, unweakened. Add: the same on an ordinary
flying line (two jets, one cancelled); the front and back seat; the green edge on the board, the week and an issued version;
a man on SPARE alone still off with "tap to credit him"; a stored credit or refusal of his still read the same; the whole
line cancelled.

## 3. R1-3: an award given to a deleted man on or after the day he was deleted

**What happens.** His row stays on the Leave War for the months he was here. An admin drags across it, past the day he was
deleted, and gives OIL. New awards land on days he had already left. Undo then Redo puts them back.

**Cause.** The delete takes his awards from that day on (`leavewar/state/store.ts forgetPersonFrom`), but no door that gives one
asks. The save check and the Undo check do not ask either.

**Rulings:** D299, D321 (an admin may still add OIL on his past days), D297, D1394 (one grant on each day picked).

**Fix, one question asked in four places.** The question: is this man deleted, and is this day on or after `deletedFrom`?
The date is his delete's, never his row's last day: a man posted out on 1 Jul and deleted on 15 Jul may still be given OIL
for 10 Jul. One body, `deletedOn(pid, iso)` beside the person record, which `state/plan.ts goneOn` and `ui/caldrag.ts` then
read too. The Leave War store cannot see the app's people, so `leavewar/sync.ts` hands it the answer, as it does for "is
this day another squadron's" (`setWarHomeProbe`).
1. **The doors.** `setDayAward` and `grantTo` (a positive OIL entry alone) refuse. `grantOilDays`: question 1, below.
2. **The save check** (`state/perms.ts`, step 7b, beside "only loses entries"): a new or changed award on such a day is
   refused whoever sends it, `lw.ledger` and another squadron's stored `lwx.ledger` alike. A removal always passes.
3. **Undo and Redo** (`state/person-delete.ts deletedRestoreProblem`): a step that would put such an award back is refused
   with the words already used there, "Ranger has been deleted — that change can't be undone".
4. **Nothing else.** Corrections and the other pools stay as they are: the delete leaves them alone too.

`updateLedgerEntry` needs nothing: an award never changes its day (D260), and none is left from that day on.

**Hold `state/perms.ts`, `leavewar/state/store.ts` and `leavewar/sync.ts` until the joined branch's holder says so.** Its
part A writes in them.

**Question 1, his, before this part is built.** Real life: after a busy weekend an admin drags over eight men and three
days and presses Grant OIL. One of the eight, Ranger, was deleted on the second day.
- **A (recommended): everyone else gets the OIL, Ranger gets it for the first day only, and the window stays open and says
  so.** It is how a dragged leave already treats a day it cannot take ("6 written. 2 skipped: …"), and what the saved test
  expects.
- **B: nothing is given to anyone until he drags again without Ranger's last two days.** It is how the grant already treats
  a day that is another squadron's.

**New words, so drawn and shown to him first (D1625), Opus drafting and a different fresh Opus reviewing (D4345):** the
line in the drag window for A; the one-day window's refusal ("Ranger was deleted on 15 Jul, so he can't be given OIL from
that day" is a first draft). They stand where that window's OIL messages stand today.

**Tests.** R1-3 moves to `state/person-delete.test.ts`'s neighbour, a new `leavewar/deletedaward.test.ts`, unweakened if he
picks A; if B, its three "after the drag" lines are rewritten and D4303's plain words say so. Add: the one-day window; an award on the day before; a
man posted out earlier than his delete; a Delete posting that has run; an award given before the delete, undone, then Redo
after it; an Undo of an award's removal after it; the save check asked directly by a forged change; another squadron's
man; a member refused as before; a correction still allowed.

## 4. Order of building

| Step | What | Files | May start |
|---|---|---|---|
| 0 | Run the saved tests on the new base; read the three functions again | none | once the joined branch is checked and he says go |
| 1 | R1-1 | `engine/oilev.ts` | with 0 |
| 2 | R1-4 | `engine/oilev.ts`, `ui/oilmode.ts` | after 1, same file |
| 3 | R1-3's words and picture, question 1 | none | any time |
| 4 | R1-3 | `leavewar/state/store.ts`, `leavewar/sync.ts`, `state/perms.ts`, `state/person-delete.ts`, `state/plan.ts`, `ui/caldrag.ts`, `leavewar/ui/SelectSheet.tsx`, `leavewar/ui/BidPicker.tsx` | after his answer and part A |
| 5 | The three cured faults' tests moved to their homes | tests | with 1 |

A reader looks after step 4 (D4054, D4082: a permission, hard to undo); steps 1, 2 and 5 are marked "no", their tests are enough.
No file here is on the change count's branch but `engine/publish.ts`, which this plan does not touch.

## 5. The check: FULL

- **Roll-call:** every place that draws "N pending" for a day; every place that draws a flying puck's green edge or its OIL
  switch; every door that gives an award, and every way one comes back.
- **Walk scenarios,** by Astra and a fresh Opus, each blind. Among them: a holiday through Inputs, the Leave War's Event and the
  holidays file, on a published day with ALL AVAIL alone, both ways, to the amendment and the men's OIL on the war; MAIN with a
  cancelled SPARE, phone and desktop; the drag over a deleted man, to Undo, Redo and reload; and the plain-user round.
- **First estimate:** 25 to 35 steps on each device, about 40 minutes a walker, so to Claude's cloud (D4424). Firm size
  after the roll-call.
- **Reads:** the multi-squadron seats (D4341): seven first and last, four between. The security Opus reads step 4.
- **Contracts to bring up to date:** `docs/engine-rules.md` (weekend and holiday work), `docs/ui-contracts.md` (the green edge),
  `docs/data-model.md` §11 (awards), `docs/feature-impact.md`.

## 6. Seen on the way, not in this job
- A holiday declared on a published day where the crowd also moved shows only who joined or left, not the holiday, on its
  pending line: one line for two causes. Low; a wording question.
- An archived man (not deleted) can be given an award after he left. No ruling refuses it (D79 allows any day): leave it.

## 7. What stands behind this plan
Read in the code at `758755568b`; the three tests fail there (run 51366419760). The proof and the readers' points are added
below as they come.
