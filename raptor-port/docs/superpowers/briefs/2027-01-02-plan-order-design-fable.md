First sentence of the brief: "Not a walk: a design for one fault whose first mend failed." Last sentence: "If a rule of his stands in the way, or if only refusing or a simpler rule would cure it, say so plainly with your recommendation."

Thinking level: high. Built nothing in the project; everything below was tried in `D:/raptor-work/729/redesign3/c`. It took far longer than the 25 minutes asked (about 85), because the reader's idea, built first, failed a test of my own and I redesigned.

## The cause, in three sentences
Where an arriving input goes on a sheet depends on three things as they are AT THE MOMENT IT COMES: that sheet's own lines, which other inputs stand, and the time each has then. A parked sheet is only written later, when the live day is left, and by then the other inputs' times of that moment are gone: the code before tonight asked today's times for everything ("standing"), and the first mend asked the arriving input's old time against the others' times of today ("empty", and both load cases). No single remembered time can answer it, because each arrival needs the others' times as they were when it came.

## The reader's idea, judged
I built it literally first (each arrival keeps its own start and the other inputs' starts of that moment; the sheet replays the arrivals in order when it is levelled). It passed all six readers' tests but is NOT complete: my random "twins" test broke it in 1 of 55 seeds (seed 44). An input that came and went while the plan was parked leaves no record (only the last arrival of each input is kept, a deleted one keeps nothing), so a later arrival that stood beside it cannot be replayed in a list out of time order. Curing that needs a growing log of every arrival of the day. Dropped.

## The design (the patch: `D:/raptor-work/729/redesign3/trial.patch`, 7 files, 87 lines in, 38 out)
**Work the place out at the moment it is known; keep only the result; write the sheet later, as ruled.** The app already does exactly this for the live day when a member files (D1751): the place is kept on the input as the names of the lines over and under it, and the row is put back beside them at every read. The design gives every parked plan the same treatment.

- **What is kept, where:** `Input.came.plans` = for each plan of that day that is parked as the input comes, by the plan's id, `{ over, under }`: the lines over and under the place it takes on THAT plan's sheet. `Input.came.at` (the first mend's field) goes.
- **When written:** in `state/sched-commit.ts keepCame`, in the same write that already numbers the arrival. For the arriving input's day it reads every parked plan (the week on screen: `dayDrafts`; a week not on screen: new `engine/weekstash.ts stashPlans`), makes each as it would read if picked at that moment (new `engine/drafts.ts parkedAsNow`, which is `levelGround` on copies), and `engine/overlay.ts arrives` places the input on each copy by the same rule as on the live day and records its neighbours. Nothing is written on a day or a plan: only the input, which a member's command may write.
- **When read:** in `drafts.ts levelGround` (the look, the pick, the levelling at a leave), through `overlay.ts placeRows(day, [], comes, <plan id>)`: a row the sheet has not, or has with an older arrival number, is put beside the lines it came between on that sheet (`order.ts placeBack`, unchanged). Once the sheet is written its row wears the number and the record is never asked again.
- **What goes:** `Came.at`; the two lines in `levelGround` that swapped times in and out; `forgetPlaces` writing `at` (it now keeps `plans`: a template touches one plan only).
- **Files and functions:** `engine/schema.ts` (`Came`, new `CamePlace`); `engine/overlay.ts` (`arrives` takes the sheets and returns `plans`; `placeRows`' `asCame` may be a plan id; `comeTo` typed to `CamePlace`; `forgetPlaces`); `engine/drafts.ts` (`levelGround` takes the plan id; `levelPlans` and `dayFromPlan` hand it in; new `parkedAsNow`, `planOf`); `engine/weekstash.ts` (new `stashPlans`); `state/sched-commit.ts` (`sheetAt` gains `plans()`, `keepCame` builds the sheets once a day a command); `engine/schema.test.ts` (the `CAME` spec); `ui/plan-place-random.test.tsx` (rule B, below).
- **For the builder, beyond the trial:** (1) hand the plan's id into `dayFromPlan` explicitly (`draftSelect`: `t.id`; `ui/html.ts withDaySnap`: the id in `d:<id>`); the trial finds it by the record's identity (`planOf`), which works but is fragile. (2) The trial was never type-checked by a build. (3) Docs that state the old shape: `docs/data-model.md` (`arrival`), `docs/data-schema.md` (`came`), `docs/ui-contracts.md` (the pick), the comment above `levelGround`. (4) Keep my two trial files as tests: `D:/raptor-work/729/redesign3/trial-order.test.tsx` (the readers' six) and `trial-sheets.test.tsx` (twins and the named cases).

## How a pick and a load each take the time, and why
- **A pick (and the look, and the levelling):** by the times of the moment the input came, its own and every other line's. The input came to the day, so to every plan of it, then (D4882); only the writing waited until the live day was left (D4785).
- **A load:** by the times of today, its own and the other inputs', as before the first mend. A published version is a record, not a sheet of the day; the input never came to it. It comes onto that list at the load (D4885's reading: "an input … that the version never had goes to its time", `ui-contracts.md` about 5892 to 5898). One the version had stands where the version has it, unchanged.

## Why it is complete: each case, with its result in the trial
- Both sequences and the load (`order empty`, `standing`, `load`; `copy before first` true and false): pass, 0 pending. All six failed before.
- The coordinator's `load Original` (MAP, REVIEW filed 08:00, given 11:00, dragged, AL1, load the Original): pass, `MAP. REVIEW`, 0 pending.
- Three inputs with times changed between, one changed twice and back, published, picked back and forth four times, Undo 4 and Redo 4: same list on both plans, 0 pending throughout.
- A copy made between two arrivals: all three plans read the same.
- Rejected and accepted; deleted and undone; to Unavailable and back; to Thursday and back; ALL AVAIL and named again, each with another input re-timed between: the other plan reads as the live one.
- An input with no time, later given one: last on both, and it stays.
- Typed lines and a dragged order on the other plan only: its own lines and order untouched; each arrival stands among them by the times of its moment; two later new times change nothing on the parked plan; picked back and forth and Undo of three picks hold.
- Auto sort on one plan: that plan alone is sorted.
- Undo and Redo of each step and of the pick: every state, live and parked, comes back exactly.
- A reload between the arrivals and the pick: the record survives (`came.plans` holds the one parked plan), same result.
- A member's filing for a week not on screen (the "standing" order, which today's times would get wrong): `REVIEW SYNC` on both plans of that week.
- An older save with no `plans`, with a left-over `at`, or with no `came`: nothing breaks; the starts of today are asked, as before tonight.
- A template put on the live plan: the other plan reads as it did before the template.
- A version loaded with one input it never had and one it had: the first by today's time, the second where the version has it.
- **Twins, at random** (my own strongest check): plans that are copies of one another, with nothing typed or dragged since, must read identically after every press. 60 seeds of 45 presses (file, a member files, re-time, all day, reject, Unavailable, accept, reject and accept, delete, to Thursday and back, ALL AVAIL or named, copy, pick, another week and back, Undo, Redo), typed lines out of time order included: all pass, seed 44 too.
- `plan-place-random` (plans that differ: own lines, drags, sorts, templates, loads), 26 seeds with rule B restated: all pass.

## What a person sees
- Picking a plan that nobody changed no longer turns two meetings round or shows "1 pending" after a time was changed.
- On a plan that was parked while a meeting was filed, the meeting stands where the time it was FILED with puts it among that plan's lines, not where its time of today would. A later new time never moves it, on any plan. Until now the built rule was "the time it has as the other plan is left".
- A load is as it was before tonight's first mend.
- Nothing new is drawn; no new words.

## What is saved anew, and older saves
- On each input: `came.plans`, a small map (one entry per parked plan of that day, each two lists of line names). It is written only when the arrival is numbered, so at no new moment. `came.at` is no longer written.
- Older saves: a record without `plans` falls back to today's times (the behaviour before tonight). A left-over `at` is ignored. No conversion. A spent `plans` entry stays on the input, unused, until its next arrival.

## What I ran (one file at a time; no PC BUSY, no file refused as GitHub's)
- On the trial: the readers' six, 6 of 6. My `sheets` file, 48 of 48 twice (seeds 1 to 30 and 31 to 60). `plan-place-random` 12 of 12 and 14 of 14 (seeds 13 to 26). `ground-load` 18, `ground-arrive` 55, `ground-order-names` 8, `ground-order-random` 3, `ground-order-week` 8, `ground-cure-3` 52, `ground-cure-4` 78 (2 skipped), `plan-inputs` 51, `schema` 26, `daytpl` 27, `accept` 38, `ground-dates` 31, `ground-ownership` 20, `ground-rejected` 5, `ground-visit` 17: all pass.
- **Seven kept tests fail on the trial, and must be restated, not the design changed.** Each pins the old built rule, "on the other plan at the time it has as the plan is left":
  - `ground-order.test.tsx`: "2. a plan the meeting was never on: at the time it has as that plan is picked" (expected `BRIEF REVIEW`, now `REVIEW BRIEF`); "on the plan that never held it an intervening edit changes a look…" (expected `STORES BRIEF REVIEW`, now `STORES REVIEW BRIEF`).
  - `ground-cure.test.tsx`: A9 and A10 (expected `STORES BRIEF SAFETY`, now `STORES SAFETY BRIEF`); D4 (expected `STORES BRIEF REVIEW`, now `STORES REVIEW BRIEF`).
  - `ground-cure-2.test.tsx`: F6 (expected `STORES BRIEF REVIEW` on plan B, now `REVIEW STORES BRIEF`).
  - `plan-sheets.test.tsx`: "a dragged list keeps every line…" (expected `LUNCH Q REVIEW`, now `REVIEW LUNCH Q`). Only the first failing line of each is known; the builder re-derives the rest.
- **The branch as it stands (the first mend) already fails eight kept tests**, run by me on the unpatched copy: the same two in `ground-order`, the same three in `ground-cure`, and in `ground-cure-2` F6 plus F3 and F3b (the load, which this design cures). `plan-sheets` passes there.
- `plan-place-random`'s rule B is restated in the patch. Before: an input that came since the plan was parked stands by the times of today. Now: each look is held against the look one command earlier, so an arrival is judged by the times of its moment and a later new time may move nothing. This oracle reads no record of the app's.
- Not run: a build or type check; `phmember.test.tsx` (its expectation of `came` as `{ t, over, under }` should hold again with `at` gone; not checked); whether the restated rule B would have caught tonight's faults on the old code.

## What could still go wrong
- **The old rule is retired, and he has not been told.** "Standing" and the walk's case are not slips in the code; they are the old reading doing what it says. D4882's recorded reading (marked "to be told to him") says a plan that never held the input "can show '1 pending' for the order, if the input had been dragged or given a new time". This design removes "given a new time" from that sentence; a drag on the live plan still can, rightly. The rule line needs rewriting and D4503 needs his decision named for the seven tests.
- **A load of an older version that never had the meeting** goes by today's time, so one of two mirror cases always differs from what is out. Dragged below MAP (the coordinator's case): 0 pending. Never dragged (REVIEW filed 08:00, given 11:00, AL1 out as `REVIEW MAP.`): I ran it, and the load gives `MAP. REVIEW`, an order that differs from AL1. I did not read the count. Unusual presses (an older version loaded after a re-time). It is what D4885's reading says.
- A plan of a week not on screen is read from the saved week at each arrival (one parse of that week per day per command). If it will not parse, no place is kept and today's times are asked.
- A plan id can be reused after the highest-numbered plan is deleted and a copy made. The new copy holds every current row with its number, so a stale record is never asked; I reasoned this, I did not test it.
- Exactness rests on `placeBack` finding at least one named neighbour. A parked sheet's typed lines never leave it and the lists name every line, so I could construct no case where it fails; the twins test found none.

## A rule of his in the way?
No rule of his own words stands in the way: "a new time never moves a line … whoever gives it and wherever", each plan its own lines and order, an input on every plan or none, a sheet written as the live day is left — all kept. What stands in the way is the agent's untold reading of D4882 and the seven tests built on it. The fault cannot be cured inside that reading. My recommendation: build this design, restate the seven tests, and tell him plainly with one example that a meeting filed while a plan was parked stands on that plan by the time it was filed with. Refusing or a simpler rule would not cure it: reverting the first mend cures "empty" and the loads but leaves "standing" and the walk's case.

FIND 1 | TODAY | Hunter (142's second admin) signed in ; Edit Schedule, Friday, the Original out with MAP 09:00 ; files REVIEW at 08:00, gives it 11:00, does not drag it, publishes AL1 (REVIEW, MAP), changes MAP's words, loads the Original: REVIEW goes below MAP, an order that is not AL1's | D4885: means it so
FIND 2-8 | NOT THE APP | seven kept tests that pin "the time it has as the plan is left": ground-order.test.tsx ("2. a plan the meeting was never on…", "on the plan that never held it an intervening edit…"), ground-cure.test.tsx A9, A10, D4, ground-cure-2.test.tsx F6, plan-sheets.test.tsx ("a dragged list keeps every line…"); the first six already fail on the branch under the first mend
HIS TO DECIDE: on a plan that was parked while a meeting was filed, does the meeting stand where the time it was FILED with puts it (this design: as on the live plan, and an untouched plan shows nothing pending), or where its time puts it at the moment the other plan is left (the reading built on 31 Dec, never told to him, which is what makes "1 pending" appear after a time change)?