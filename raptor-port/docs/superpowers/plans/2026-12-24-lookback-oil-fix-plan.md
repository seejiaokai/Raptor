# The OIL look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B1 of `../briefs/2026-12-22-look-back-fix-briefs.md`. His word: "Write the OIL plan"
(24 Dec 26): a plan alone, **no fix starts without his word.** High risk (OIL, permissions): FULL check.
OIL is earned leave, never pay.

**Read against** `claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked). Line numbers are that
commit's: find the function by name. On the day, read the three functions again before building, and run the saved tests.

**In this job:** R1-1, R1-4, R1-3, in that order. **Already cured, their tests kept as they are:** R1-5 (with its one
change), R1-6, R1-7. **Not in it:** R1-2 (cured, the batch's), R1-8 (not a finding, [OIL-UNANSWERED-NOTE-OVERRIDE]).

**His answers, 24 Dec 26, "all as recommended":** §3's question 1 is A (D4491); §2's screens are as he wants them, and a standing-by SPARE
keeps the green edge his MAIN earns (D4497). Neither is his go to build: this job still waits for the joined branch and his word.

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
Add: a crowd that also changed; the three days where nobody's OIL moves (the only placeholder stands for nobody, sits on a
Personal input (D778) or on a row with no end time (D360)): each reads 1 pending and can be published, as a published day
with nothing on it already does; an Off day declared on a weekend; a day with a crowd and a named man (one line, not two); a Duty input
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
- A guard beside (a): `oilEligible` answers no for an empty address, so a row with no id can never lend it hours.

**What he will see change, shown to him and agreed 24 Dec 26 (D4497; the question page's last part):** outside OIL Earn a cancelled
row's puck loses the green edge it wrongly wears today when the man earns on another row of the same line (D1, D1046). The
same picture says what stays: a standing-by SPARE keeps the edge while he earns on MAIN. The event D1 speaks of is the line,
and a cancelled row is the one exception. [OIL-INERT-WHY-CX-INFO] (a reason of its own for a cancelled row) stays his to take up.

**Kept as it is, on purpose:** one switch a line, so a tap on MAIN or on a standing-by SPARE switches the man for the whole
shift and both pucks show it. **Considered and not taken:** an address for each row, so the edge and the switch are asked row
by row. It is the more exact design and stores nothing, but it changes the walk every OIL credit reads, for a case that
already warns. He was offered it ("only MAIN") and kept the shift as one (D4497): do not take it up.

**Tests.** R1-4 moves to `ui/oilmode.test.tsx`'s neighbour, a new `ui/oilseatrow.test.tsx`, unweakened. Add: the same on an ordinary
flying line (two jets, one cancelled); the front and back seat; the green edge on the board, the week and an issued version;
a man on SPARE alone still off with "tap to credit him"; a stored credit or refusal of his still read the same; the whole
line cancelled; a standing-by row of a shift with the same START and END, which has no hours of its own.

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
1. **The doors.** `setDayAward`, `grantTo` (a positive OIL entry alone) and `updateLedgerEntry` (judged on the day the award
   would end on) refuse. `grantOilDays`: his answer A, below. `updateLedgerEntry` cannot change an award's day today, but his
   D3021 and D3028 (1 Dec 26, not built) give an award's own card a Move, and that build takes the present guard away. Note
   this on the Move's backlog item.
2. **The save check** (`state/perms.ts`): a check of its own, **not** a line in `warUnitViolation`. That function answers nothing
   for the app's own writes, nothing where no squadron's war is known, and never reads `lwx.ledger`. The new one refuses a new
   or changed award on such a day in `lw.ledger` and `lwx.ledger` alike, whoever sends it, reading the delete mark from the
   people rows as saved and as the same command leaves them, never from memory. A removal always passes.
3. **Undo and Redo** (`state/person-delete.ts deletedRestoreProblem`): a step that would put such an award back is refused
   with the words already used there, "Ranger has been deleted — that change can't be undone". The step is passed over whole and
   for good, as for his other records: eight men's awards removed in one press, Ranger's among them, do not come back by Undo
   once he is deleted. An admin gives the seven theirs again.
   *(Corrected 28 Dec 26, the walk's C22: true of that step, but the older grant beneath it was then refused at every press. It is now said once and
   passed over. A grant still standing when he is deleted stays refused at every press, as on the live app: [UNDO-LIST-MOVES-ON].)*
4. **Nothing else.** Corrections and the other pools stay as they are: the delete leaves them alone too. A Delete posting that is
   set but has not run stops nothing.

**The date, the agent's reading of D321:** a man posted out on 1 Jul and deleted on 15 Jul may still be given OIL for 10 Jul.

**Hold `state/perms.ts`, `leavewar/state/store.ts` and `leavewar/sync.ts` until the joined branch's holder says so.** Its
part A writes in them.

**Question 1, answered A by him on 24 Dec 26 (D4491): build A.** Real life: after a busy weekend an admin drags
over eight men and three days and presses Grant OIL. Ranger, one of the eight, was deleted on the second day.
- **A, his choice: everyone else gets the OIL and Ranger gets it for the first day only.** The window closes and a short note
  says who was left out, with Undo. It must close: awards add up (D82), so a window left open invites a second press that
  gives the other seven their OIL twice.
- **B, not taken: nobody gets anything.** The window stays open with the grey "Blocked:" note naming Ranger and the day (D4241, D4271). He
  then drags again round Ranger's two days, which takes two or three drags.

Why A: it does what he asked for everyone it can and hides nothing; B makes seven men wait on one who has left. It is also
the shape he ruled for a group OIL credit with someone who has moved squadron (D2265).

**What A needs in the code, or it gives OIL to nobody.** The drag window takes any sentence a grant hands back as "did
nothing" and undoes the whole press (`SelectSheet.tsx giveOil`, `store.ts warPress`). So `grantOilDays` must answer with what it
gave, what it left out and any refusal, apart; its two callers (`SelectSheet`, `BidPicker.grantOil`) read that. It still answers null when every
picked day was given and the sentence when refused, as the tests of today expect: only a part-given grant answers with what was left out.
With nothing left to give, it is refused.
- **The barred days are taken out before any other check,** and the other checks are asked only of the days left. They refuse the whole press
  today when one picked day is another squadron's or in no war, which would give the other seven nothing.
- **Still refused whole, and said so:** a day on which someone had moved to another squadron. That is D2265's own build (the Transfer step).
- **Undo on the note takes back that one grant whole,** everyone's, and never a later step.

**The words, drafted by Opus, reviewed by a different fresh Opus (D4345), drawn for him first (D1625):** the pictures are on the
question page, `raptor-port/docs/mock/2026-12-24-lookback-questions/`.
- **A's note, with Undo:** "OIL granted, except to Ranger on 18–19 Jul. Ranger was deleted from 18 Jul." Only Ranger dragged: "OIL granted for 17 Jul
  only. Ranger was deleted from 18 Jul." Two or more: "OIL granted, except to 2 deleted people: Hex from 18 Jul, Ranger from 19 Jul", or one date, "…: Hex
  and Ranger from 18 Jul". Everyone is named.
- **B, not taken, its words not built:** "Blocked: Ranger was deleted from 18 Jul. Nothing was saved for anyone. Leave Ranger out on 18–19 Jul." Two or more: "Blocked: Hex was deleted from
  18 Jul and Ranger from 19 Jul. Nothing was saved for anyone. Leave them out from then."
- **Nothing left to give (shown to him as the same either way):** "Blocked: Ranger was deleted from 18 Jul. Nothing was saved. Pick only days before 18 Jul." Two or more: the same opening,
  ending "Pick only earlier days."

The one-day window and the OIL tracker need none: neither can reach such a day today, so their refusal is the store's alone. The button that gives is
"Give FO" (or HO), behind "Grant OIL".

**Tests.** R1-3 moves to `state/person-delete.test.ts`'s neighbour, a new `leavewar/deletedaward.test.ts`, unweakened
(it already asks for A). Add: **eight men, three days, one of them deleted: the seven's 21 awards and Ranger's one, the note's words, its Undo leaving none, Redo giving the same 22;** two deleted on different dates; no note where the last check refuses; **the real Grant OIL press in the drag window**, and that a second press is not possible; a drag of his barred days alone; an award on the day before; a
man posted out earlier than his delete; a Delete posting that has run; an award given before the delete, undone, then Redo
after it; an Undo of an award's removal after it, eight men's in one step; an award whose day is changed onto a barred one; the save check
asked directly by a forged change, with each squadron's own war on the page and with one war alone; a Delete posting set but not yet run; another squadron's
man; a member refused as before; a correction still allowed.

## 4. Order of building

| Step | What | Files | May start |
|---|---|---|---|
| 0 | Run the saved tests on the new base; read the three functions again | none | once the joined branch is checked and he says go |
| 1 | R1-1 | `engine/oilev.ts` | with 0 |
| 2 | R1-4 | `engine/oilev.ts`, `ui/oilmode.ts` | after 1; its picture seen 24 Dec 26 (D4497) |
| 3 | The pictures: done, seen and answered 24 Dec 26 | none | done |
| 4 | R1-3 | `leavewar/state/store.ts`, `leavewar/sync.ts`, `state/perms.ts`, `state/person-delete.ts`, `state/plan.ts`, `ui/caldrag.ts`, `leavewar/ui/SelectSheet.tsx`, `leavewar/ui/BidPicker.tsx` | after part A; his answer is A (D4491) |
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
- An award given in the squadron a man was due to move to may survive his delete: `deletePersonOnWar` clears one squadron's war,
  his home that day (a reader's suspicion, not proved; older than this job). Prove it on the day; if true, it is [C389-MSQ-FAULTS]' (R6-2).
- An archived man (not deleted) can be given an award after he left. No ruling refuses it (D79 allows any day): leave it.

## 7. What stands behind this plan
- **Read in the code** at `758755568b`, where the three saved tests fail (run 51366419760).
- **Tried on a throwaway copy**, kept in no branch: the three saved tests pass, R1-3 as answer A, and so do 84 other files of
  OIL, award, delete and Undo tests, 1,745 tests in all (runs 51382074772 and 51382073516). The trial had steps 1, 2 and R1-3's
  doors and Undo. **It did not have** the save check, any window or any word, and nothing was pressed on a screen.
- **Challenged once (D4340)** by two fresh, blind readers on high thinking: an Opus, and a Fable in Astra's seat, whose allowance
  was out until 27 Dec 26 (D3464, nothing owed). Both found the causes right and the first two cures sound. Their points
  are taken above: the window that would have undone every grant, the second press, the award's Move, the save check's place,
  the standing-by SPARE, the words nobody could reach. The host confirmed the first and third in the code and the rulings.
- **Read once more, 24 Dec 26 (D4171):** §2 and §3 against his answers, by one fresh Opus. Sound: §2, §4, and in §3 the date, the closed window
  and the save check. Taken from it: the barred days first, the shape of the answer, the note's Undo, their tests, D2265. By reading alone.

## 8. Progress (chat 619, from 28 Dec 26; kept here while `HANDOFF.md` is closed for chat 618's trim)
- **His go is given for this job;** nothing goes live without his "merge live". Branch `claude/lookback-notes-569`, level with `main` at the start; no pull request yet, so no checks run on a push.
- **Steps 1, 2 and 5: built** (commit `35cc443e36`). R1-1 and R1-4 failed first, then passed unweakened: `src/engine/oilholidaycrowd.test.ts` (10 tests), `src/ui/oilseatrow.test.tsx` (11). The cured three moved
  home: `src/ui/oil-long-input-whole.test.ts` (R1-5, its one change), `oil-yes-to-all-new-day.test.ts` (R1-6), `oil-answer-returns.test.ts` (R1-7).
- **Not as §1 planned:** no separate EOD version exists in the code, so a day already amended once stands in for it; a row with no end time can no longer be published (D2852), so that case is out.
- **Seen, left:** with one person alone on MAIN and SPARE the line's own switch reads "Part of this row earns", true of the row and outside D4497.
- **Step 4, read against today's code:** the doors, `forgetPersonFrom`, the save check (`warUnitViolation`, called in `perms.ts`) and the Undo check stand as §3 says. The note's look is the approved
  `docs/mock/2026-12-24-lookback-questions/img/q1-a-*.png` and `q1-none-*.png`; the app's own note with an Undo is the Approvals page's (`leavewar/ui/ApprovalsPage.tsx`, `useDecisionNote`, `.appr-note`): copy it.
- **Files:** chat 618 holds none of them; its C10 may need `state/perms.ts` and will message first. Chats 620 and 621 have the list. Tell chat 621 when step 4 has landed.
- **Reads (D4341, D4598):** `main` is the base now, not the multi-squadron batch, so high risk: two Astra sessions and one fresh Opus. Astra needs no asking (D4598 replaced D4595).
- **Step 4: written and committed, not yet checked wide.** The one question is `engine/people.ts deletedSince` / `deletedOn`; the words `leavewar/engine/oilleft.ts`; the doors in `leavewar/state/store.ts` (`oilLeftOut`,
  `deletedAwardWhy`); the save check `state/perms.ts deletedAwardViolation`; Undo and Redo in `state/person-delete.ts`; the note `leavewar/ui/OilLeftNote.tsx`, drawn by `Matrix.tsx`, said by `SelectSheet` and `BidPicker`.
  `ui/caldrag.ts` needed no change: it asks `planMoveBlock`. `leavewar/deletedaward.test.ts` holds R1-3 unweakened and six neighbours (7 pass).
- **Done since (28 Dec 26):** the wide tests with step 4 in (296 files, all green); the tests owed from §3 (`leavewar/ui/dragoildeleted.test.tsx`, `leavewar/deletedaward.test.ts`); the contracts, the file map; the note beside its drawing at both sizes
  (`scripts/handpass/lbo619-note.mjs`). **No route in `docs/find-your-way.md`:** nothing new a person sets out to do; the one new thing on screen, the note, comes by itself after a press that was there before.
- **Where the save check takes a part-given grant back,** `grantOilDays` says "This change could not be saved." and gives nothing: tested. Where nobody was left out it still answers null, as before this job.
- **The award Move of D3021, not built, NEEDS A TEST OF ITS OWN (put right 28 Dec 26 by the break tests):** `updateLedgerEntry` asks the day an award would end on, but an earlier line refuses every change of date today, so nothing can show that question working. The Move's build takes that line away and must bring the test.
- **Next, in order:** (1) the evidence sheet `docs/handpass/2026-12-28-lookback-oil.md` and the roll-call (checklist steps 4, 6, 8, 9). (2) Scenarios: Astra and a fresh Opus, blind to each other. (3) Size the walk, tell him the firm size, then the walks: a fresh
  Opus and a second fresh Opus, in Claude's cloud (D4424), after opening the pull request so its checks run meanwhile. (4) The reads: two Astra sessions and one fresh Opus, which also reads the two "not built" marks taken off `oil.md`. (5) Break tests. (6) Tell chat 621
  (`local_8b4682f6-fc6b-4097-bfac-095c2aa4368d`) that the third fix has landed. (7) The closing records, his look.
