# The design: Undo of access changes, one squadron at a time (D4590)

Chat 603, 26 Dec 26. A design only: no line of the app is changed. It was tried in the spare copy at `8f70903c3d`; the trial is `trial.patch`, its tests are in `tests/`. "Proved" below always means one of those tests, or an existing one, was run and is named.

## 1. The whole of it

**Two marks, set at the moment a change is made, replace the search at the moment he presses.**

1. When he makes a new change on a squadron, everything he has undone there can no longer be redone.
2. When that new change is an access change, every access change of his made on any OTHER squadron ends: no Undo, no Redo, for good.
3. An ended change stays in the list as a wall, says its note once, and the list goes on.

Why it holds: the access changes that can still be taken are always one squadron's, and one squadron's are taken newest first. So none can ever stand in another's way from another squadron, and there is nothing to search for. That is the property to protect: **at any moment, all access changes that can still be undone were made on one squadron, and so were all that can still be redone.** A random walk checks it after every change (`d4590-walk.test.ts`, check A).

Size of the trial: 320 lines of the app go, 138 come, and one new file of 84 lines says what an access change is.

## 2. His own case

Saber (master admin), 142 picked: a day note, then Hunter given Plan of 149. On 149 he takes it away. Back on 142:
- Undo is lit. First press: nothing changes, the note is said ("Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note."). Second press: the day note goes.
- With no day note: grey, "Already undone. Hunter no longer has Plan of 149.", no "Pick 149…".
- Undo on 149 gives Hunter the Plan back. 142's change stays ended.

Proved: `d4590-ends.test.ts`, first three tests. All three fail on today's code.

## 3. What an access change is, in records

It goes by what changed INSIDE the records a command wrote, never by the command's name. A command is an access change if one of these facts is not what it was before it:

| Record | The facts | Not facts (they sit in the same row) |
|---|---|---|
| `settings/account:<id>` | the row is there or not and whose it is (`pid`), `name`, `role`, `master`, `on` | the days and moments (`createdAt`, `masterFrom`, `adminAt`…), `seenFrom`, `offBy`, `kept` |
| `settings/grant:<id>` | the level one account has on one squadron. Judged per account and squadron, not per row: a right may leave one row and come back on another in one Save | the row's id, its dates |
| `settings/unit:<id>` | the squadron is there, its number | slot |
| `settings/unitplace:<id>` | where a squadron is from a date | the row's id |
| `settings/place:<id>` | the place is there, its name, its time zone | |
| `people/<id>` | `cs`, only where he had a callsign before and has one after | every Quals tick, CAT, initials, flight, remarks, SANS, the Scheduler tick |

A row never stored before is read as the demo row it stands for (`asRead`), as today.

**Commands that make one** (found in the code): `account.add`, `access.approve`, `account.update`, `account.access` (the one Save on Admin → Users), `account.master`, `grant.set`, `grant.remove`, `unit.add`, `unit.place`, `place.set`, and `people.edit` when the callsign changes. Also these, when they change a sign-in, a right or a callsign: `account.addNew`, `access.approveNew`, `person.archive`, `person.restore`, `person.delete`, `lw.postout`. Those six are never undone in the app (D350), but they end the other squadron's like any other.

**What looks like one and is not:** `people.edit` of a tick, CAT, remarks, SANS or the Scheduler tick; `person.add` (a man with no sign-in); `access.request` and `access.decline`; `settings.memberfile` (the members' filing switch) and every other settings page; `insights.role`; the "seen" marks, the bell's switches and a man's own colours; anything the app does by itself. `home.set` (a man moved) has no button today.

**A request refused is not an access change** (the host's point 4). Nobody's sign-in, role or right is different after it. It stays an ordinary change of the squadron it was made on, with its Undo. Proved: `d4590-half.test.ts`, "a request for access refused…".

## 4. On which squadron a change counts, and what "another squadron" is

**The squadron he had picked when he made it** (`madeOn`, already kept on every step), whatever rows it wrote. "Another squadron" is any other pick.

- A man with several rights: rights to 149 and 150 given with 142 picked are all changes made on 142. They end nothing of each other.
- "+ New squadron": made on the squadron he was on. The new one is "another squadron": picking it ends nothing, a first access change on it ends the adding. Work on it that is no access change does not; then Undo says "Undo your changes on 151 first." as he ruled (D4249).
- A place two squadrons share: the change belongs to the pick. Renamed on 142 and then on 149, 142's rename ends and 149's stands.
- One Save that writes rows of two squadrons: one change, of the squadron picked.
- 149 moved to another place with 142 picked: 142's.
- The member view: nothing changes hands. His pick stays, switching ends nothing, and an admin's change waits: "Switch back to the admin view to undo that." An ended change's note waits too.
- An access change is always made with a squadron picked that he may change. So the pick is enough, and nothing else is read.

Proved: `d4590-half.test.ts` and `d4590-ends.test.ts`, one test each.

## 5. The two rules in the code

**`newChange(step)`** in `undo/timeline.ts`, called when a step is recorded and when a follow-up change joins it. It takes the place of `abandonForkedRedo`.
- A Tracker step does nothing here (its Undo is a list of its own, D349).
- For each other step of the same person: standing, both access changes, made on another squadron → `endedBy = this step`. Undone, and (made here, or both access changes on two squadrons) → its Redo is over.
- What he undid that was built on a step whose Redo is now over goes with it. (A Quals tick made over a callsign now ended would otherwise bring half the callsign back.)

**`nextStep(dir)`**: Undo takes what he did last, Redo what he undid last, among his own steps of the squadron picked. An ended change is offered once, for its note, while anything is left behind it. The last one left greys the arrow, and the arrow says its note. So no ended change is lost in silence, and none is said twice.

**Said once is now the rule for every refusal.** Only a refusal whose words name a press that clears it is said at every press. Every other one is said once and passed over while it stands. It is asked again after any change, and offered again if nothing stands in its way.

**The tail** ("Press Undo again for your older change: …") is added only when the very next press takes that change. If the next one is ended too, or would itself be refused, there is no tail (the host's point 2).

**A save that changes nothing makes no step.** Two cures: `asRead` drops a demo row stored as it already reads, and drops the whole step if nothing is left (its last line today keeps it). On Quals, a blank left blank (one space typed into an empty Remarks, Initials or Flight) no longer writes. The other doors already refuse an empty save.

## 6. Every refusal after the change

| What he did | What he sees | Once or stands | The next press |
|---|---|---|---|
| An access change here, then one on another squadron | the ended note, by kind (section 9) | once | the older change; where that is ended too, its own note |
| The same, and it is the last thing left here | grey: the ended note | stands on the grey arrow | nothing |
| "+ New squadron" here, then work there that is no access change | "Undo your changes on 151 first." | stands; names the press | on 151 Undo goes; then here it goes |
| The same, the work is on 151's Tracker | "Undo your changes on 151’s Tracker first." | stands; names the press | as above |
| A Quals tick, then a callsign on the same man, now ended | "A later change touches the same thing and can’t be undone." | once | the older change |
| The same, but the later change is an archive, a delete, a restore, a posting or a new person | "A later change to a person (added, archived, restored or posted) touches the same thing, so this can’t be undone — change it back by hand." | once (today: at every press) | the older change |
| A callsign or sign-in name since taken by a new person | "Rex is taken on the roster now — rename one of them first." and its like | once (today: at every press, and doing what it says does not help: the renaming is itself the next change Undo takes) | the older change; offered again once the name is free |
| An Undo that would leave a squadron no admin, or a right on a master admin or a member | the app's own sentence, as today | once (today: some at every press) | the older change |
| A day published after the change, the publish itself not undone | "A day on this week was published after that change — tap Unpublish on that day first…" | once; it names the press too | the older change |
| An admin's change, pressed in the member view, an ended one too | "Switch back to the admin view to undo that." | stands; names the press | the same until he switches; then the note, where he can act on it |
| A change of a week's saved copy, that week on screen | "…Open a different week first, then undo it." | stands; names the press | the same until he does |
| The save gate says no to what the rules let through (a member's bid on a day now closed) | "Bidding is closed on that day…", else "That couldn’t be completed just now." | once, never offered again | the older change |
| The store itself fails during the write | "That couldn’t be completed just now." | stands | tries the same step again |
| "Not saved" is showing and the Undo would remove a squadron | the guard's own note, as today | stands until the save goes | the same |
| The Undo would close a form he typed in | "Discard what you typed?" (D3413), as today | asked each time | Discard takes the step; Keep editing leaves it |
| Adding, archiving, restoring, deleting, a posting | grey: "Adding, archiving or restoring a person… aren’t undone here…" | stands on the grey arrow | goes past it to the older change |
| Nothing left here, something elsewhere | grey: "Pick 149 to undo your last change there.", never for an ended change | grey | |
| Redo, after any new change here | grey: "Nothing to redo." | grey | |
| Redo, an earlier undone change on the same thing was refused | "An earlier undone change touches the same thing and can’t be redone." | once | the next one |

Refusals that need another person's change, a man moved or a borrowed man are not in the table (section 12). They follow the same rule: once.

Proved: the walk's check B: no lit arrow gave the same refusal of the same step twice running unless it named a press, and following the named press always ended in a press that goes.

## 7. The functions

**Go whole.** `undo/timeline.ts`: `wayOn`, `firstThere`, `netOf`, `toldWords`, `touched`, `gateSays`, `plain`, `access`, `other`, `elsewhere`, `inReach`, `undoConflict`, `redoConflict`, `abandonForkedRedo`, the limits `MOST` and `GATE_MOST`, the flags `ASKED`, `ASKING`, `DRAWN`, `LAST_DEAD`, `LAST_TOLD`, the types `Ahead` and `Conflict`, and the second clock `since` on each step. `state/undo-wire.ts`: `aboutOf`, `sameThing`, `NAMES`, `madeRows`, `restsOn`. The hooks `endsRedo`, `restsOn`, `unbearable`.

**Change.** `recordEntry` (no step for no change), `foldProjection`, `undoConflictOf`, `redoConflictOf`, `recordConflict`, `outOfBandConflict`, `standingConflict` (one shape of answer), `refusalOf` (one question, no search and no dry run of the save), `passedOver`, `tell`, `nextStep`, `pickHint` (skips ended), `nothingWhy`, `press`, `lastFirst`, `asRead`, `squadronNum`, `restoreRefusal` (takes in what `unbearable` asked). `state/quals-write.ts`: three lines.

**New.** `newChange`; `inTheWay` (four lines: the words where one step rests on another. It names a squadron only from the blocking step's own `madeOn`, never by looking for one); `gateWords`; `endedNote`; the new file `state/access-change.ts` with `accessFacts`, `standsNow`, `endedWords`; the mark `endedBy` on a step.

**Stay as they are.** `mayReverse`, `reverseRefusal`, `workOn`, `trackerWork`, `goneBy`, `canReach`, `hasLeft`, `waitsOn`, `inUnitView`, `stampHolds`, `computePubBar`, `keptOf`, `applyRestore`, `restoreCommit`, `squadronRefusal`, `askFirst`, `endUndoSession`, everything in `ui/topstate.ts` and `ui/topbits.tsx`.

Two things of the old design stay, and why:
- `workOn` with "Undo your changes on 151 first." His own ruling (D4249), and work on a new squadron is not an access change.
- `standingConflict`: a sign-in linked to another man. No button does it, but the save gate has a rule for it. It costs nothing.

**The dry run of the save (`gateSays`) goes on evidence.** In every random walk the gate never once refused what the rules had let through (section 14). If the builder's walks find one, the cure is a rule in `refusalOf`, not the dry run back.

## 8. The failures found, one by one

| | How it is cured | Test |
|---|---|---|
| Ways 1: edit Monday twice, Undo, publish, Redo, Undo stuck | by rule 1: the sign-off and the publish end that Redo, so the two clocks can never disagree; the second clock goes | `d4590-redo`, "publishing" (3) |
| Ways 1b: a Plan ended on 142, given again on 149 | by rule 2: 142's has ended | `d4590-ways`, "1b, 2" |
| Ways 2: 40 changes elsewhere and the search gives up | no search | `d4590-ways`, "1b, 2" with 45 and 2 × 30 changes |
| Ways 3 (F7): a way through a third squadron and back | rule 2: never two squadrons at once | `d4590-ways`, "3" |
| Ways 4: a press that holds the page | no search, no dry run | `d4590-ways`, "4"; the slowest press in the walks took 0.5 second, three test runs side by side |
| Ways 5: an answer that depends on what he was told | one question asked afresh; the note of an ended change is worked out as it is said | `d4590-ways`, "5" |
| Walk I3: a right of a man archived since | the once rule | `d4590-ways`, last group |
| REDO-OVER 1: a Leave War period lost | rule 1 | `d4590-redo`, "1" |
| REDO-OVER 2: a Duty off a published day | rule 1 | `d4590-redo`, "2" |
| REDO-OVER 3: two rules for one weekday | rule 1 | `d4590-redo`, "3" |
| REDO-OVER 4: "US" over "us" as the first save | the named line in `asRead` | `d4590-first` |

None is left.

**A step half done**
- Undo pressed twice fast: two presses, two answers. After an ended note the second press takes the older change, so a very fast double press shows him the note only for a moment. It is so today for every "said once" note. Left: nothing is lost, Redo brings the change back.
- The note's press writes nothing, moves no page and closes no form: it comes before the "Discard what you typed?" question.
- A failed save and Retry: the marks are in memory only and write nothing, so what is saved and what Retry sends are as today. Where the write itself fails, the step stays and the next press tries it again (`restore-mark.test.ts`, existing, green).
- A reload and a sign-out empty the list, marks and all, as today.
- An Undo that closes a form: untouched (D3413; the existing tests are in section 10).

## 9. The note of an ended change, and the words still needed

`endedWords(his facts, the later change's facts, the later squadron's number)` is worked out as the note is said. The timeline hands it the later step, so it knows which kind that was (the host's point 3).

1. **First sentence.** If nothing of his change still stands: "Already undone." Else "Can’t undo that, because you’ve … on 149 since.", with the … by the LATER change: "added a squadron" if it added one (that Save also gives a first admin a right, so this is asked first); else "changed access" for a sign-in, a role, the master mark, View or Plan; else "changed a callsign"; else "changed a place".
2. **Middle.** Each fact of his change that still stands ("still"), is back as it was ("again", "no longer"), or is something else by now ("now").
3. **Where to put it right**, by the kind of his own change; left out where no button does it (an added squadron).
4. **The tail**, only as in section 5.

**Cases that need words.** Each needs both columns: said when pressed, and on the grey arrow (the same without the tail). Left blank on purpose.

| His ended change | Said when pressed | The grey arrow |
|---|---|---|
| View or Plan given | drawn (1a, 1b) | drawn (1c) |
| View or Plan taken away; Plan lowered to View; View raised to Plan | | |
| A role: made an admin; made a member | | |
| The master mark: given (it also ended his Plans and Views); taken off | | |
| A sign-in given to a man of the roster, or by approving his request | | |
| A sign-in name changed | | |
| A sign-in suspended; enabled | | |
| A callsign: on Quals; an archived man's, on Admin → Users | | |
| A squadron's place moved: to a place there is; to a new place; said the same day and later | | |
| A place renamed; its time zone changed | | |
| A squadron added | | |
| One Save that changed several of these: all still standing; some | | |
| Any of these where the thing is by now something else | | |
| Any of these where the man has since been archived or deleted | | |
| The first sentence for a later change that is a callsign, a place, an added squadron | | |

The draft in `words-draft.md` covers most. Missing there: Plan lowered and View raised, a new place, the man archived since. Its two Redo columns are not needed: an ended Redo goes without a word, the arrow says "Nothing to redo.".

**The host's point 1, putting it back by hand after note 1a.** By D4590 as it stands the repair is an ordinary new access change on 142. So: his next Undo takes back the repair, not the older change the tail named; and the Undo of what he did on 149 ends. The design adds no special case: a repair looks exactly like any other change, and a rule to tell them apart would be the clever kind that has failed twice. The note stays true at the moment it is said. Proved as described: `d4590-ends`, last test. It is one of the two points to tell him (section 13).

## 10. Existing tests that change what they expect

354 test files press Undo or Redo in some way. All were run on the trial, each by itself. 184 tests in 38 of them turn. None is to be weakened: each keeps its presses and says what must happen now.

**A. 55 tests. An access change ended by one on another squadron.** They expected "Undo your changes on 149 first.", or that the older one goes. **Ruling: D4590, first half.**
`state/msq-undo-across` (17), `msq-undo-by-squadron` (9), `msq-undo-one-question` (8), `msq-undo-both-arrows` (5), `msq-undo-words-way` (5), `msq-undo-right-unbearable` (4), `msq-undo-place-left` (3), `msq-undo-dead-redo` (1), `msq-undo-first-write` (1), `msq-undo-redo-behind` (1); `tracker/msq-undo-told-then-cleared` (1).

**B. 88 tests. A Redo ended by a newer change on the same squadron.** They expected it still there, or refused in words. **Ruling: D4590, second half.**
- The Undo-across-squadrons files again: `msq-undo-across` (9), `-right-unbearable` (7), `-redo-behind` (6), `-place-left` (3), `-redo-chain` (3), `-first-write` (2), `-one-question` (2), `-words-way` (2), `-by-squadron` (1), `-dead-redo` (1); `msq-fix2-redo-move-lock-words` (1), `msq-fix2-undo-right-lock` (1).
- The old rule "a step touching other records stays" (AM39b): `undo/timeline` (1), `state/undo-wire` (1).
- Leave and postings: `state/undo-leave-own-redo` (13), `state/undo-leave-other-war` (1), `leavewar/deleteposting-restore` (15), `leavewar/deletednorow` (12), `inputgate` (2), `m4bell` (2), `m4decide` (1), `leavewar/movestandard` (1), `postout-outcomes` (1).
- **The last group guards something that must not be lost:** how a Redo is JUDGED after a posting, a delete or a refusal (D1541, D1545, D4069, D4093). His own act in between now ends that Redo, so one person can no longer reach the judgement. Keep each check and let another person make the act in between: the trial ends only a man's own Redo, so the old expectation should stand. (Seen so in `msq-s2-u2fix2-moveday` and `msq-s2-u2fix3-moveday-fable1`, which do it that way already; not tried on the others.) Add one line to each that his own act ends it.

**C. 39 tests. Only the closing words.** **Ruling: D4611** ("Press Undo again for your older change: …"), and the host's point 2 (no tail where the next press would not take that change).
`state/msq-s2-u2-replay` (17), `state/undo-leave-table-redo` (8), `leavewar/opendates-store` (3), `leavewar/msq-fix2-a7-doors` (2), `state/msq-undo-rights` (2), `tracker/undo-grey-words` (2), `leavewar/msq-fix2-r2-half-restore` (1), `state/midnight-swap-undo` (1), `state/msq-fix2-r2-input-undo` (1), `state/corelines-sched-day` (1), `undo/timeline-cr` (1).

**D. 2 tests. Said once, where it stood at every press.** `state/roster-restore` (1, a callsign taken since), `state/history-reversal` (1, a refusal by the save check that the test makes up).

**Six of these rest on no ruling of his (D4503):** the two of D, and four of C whose refusal used to stand at every press and so had no tail (`msq-fix2-a7-doors` 2, `msq-fix2-r2-half-restore` 1, `corelines-sched-day` 1). They follow this order's line that no refusal may stand at every press without naming a press. See section 13, point 2.

## 11. Building it

In this order, each step green before the next. Every step's tests are written or copied first and seen failing.

1. **A save that changes nothing makes no step.** `d4590-first.test.ts`, and the last group of `d4590-redo.test.ts`. Files: `state/undo-wire.ts` `asRead`, `undo/timeline.ts` `recordEntry`, `state/quals-write.ts`.
2. **A new change ends Redo there** (rule 1 alone: `newChange` without its access half; `endsRedo`, `restsOn` and what they call go; the second clock goes). `d4590-redo.test.ts`, `d4590-look.test.tsx`. This half stands by itself, and D4613 judges it by itself.
3. **What an access change is.** `state/access-change.ts` with a test table of its own: one line for each row of section 3 and each command and look-alike named there.
4. **An access change ends those elsewhere** (`endedBy`, the note, `nextStep`, `pickHint`), and in the same step the search and the dry run go. `d4590-ends.test.ts`, `d4590-half.test.ts`, `d4590-ways.test.ts`.
5. **Said once for every refusal, and the tail's words.** The existing tests of section 10 turn here.
6. **The words**, once read: `endedWords`, a test for each line of section 9's table.
7. **The random walk** (`d4590-walk.test.ts`), kept in the project: 60 walks of each kind in the usual run, more by hand (`WALKS`, `WALK_MS`).
8. The records: `undo-contract.md` §4 (its paragraph "Changed by his D4590… NOT BUILT" becomes the text, the old one goes) and the refusal table; the "a step touching other records stays" line of the Undo rules; `file-map.md`; `feature-impact.md`.

**Honest size.** The app: about 140 lines in, 320 out over four files, and one new file (84 lines in the trial; about 150 with the real words). Tests: seven new files, 99 tests, ready but for the words; and 184 existing tests in 38 files to turn (section 10). The logic is the small part of the work. The words and the turned tests are the large part.

**Stop, and tell the host, if**
- any step has to look at another squadron's changes at the moment he presses, or needs a number as a limit. That is the search coming back;
- the walk finds access changes of two squadrons that can both still be taken (check A);
- something can only be told apart by the command's name, not by what changed in the record;
- the save gate refuses something no plain rule in `refusalOf` can say;
- a test outside section 10's list changes its expectation.

**If the try fails (D4613, rule 3).** The same place gives the fallback: in `newChange` an access change ends itself as it is made, so none is ever undone, everything else keeps working, and Redo's rule stays. It is one line, and the note needs words of its own, drawn for him. Tried: the walks and all 34 tests of steps 1 and 2 pass with it, and only the 10 tests that expect an access change to be undone fail.

## 12. Left out, one line each

- Another person publishing a day ends the Redo of that day's changes (`others-change`): one line in `newChange` at the database step. His own publishing is an ordinary new change and is covered.
- A step blocked by another person's change says who, as today (`others-change`). An admin turning off "members file for others" while the member is signed in is the same: his refusal stands at each press, as today.
- His own leave made on another device in the way: "You changed this somewhere else…" stands at each press, as today (`second-device`; D4093). In one browser that leave is a step in the same list, and the table covers it.
- A man moved between squadrons: his old squadron's steps, the war's day, a right's day (`man-moved`). The code for them stays as it is, but its refusals are now said once.
- A sign-in linked to another man: no button does it.
- An entry or a day holding men of two squadrons (`borrowed-man`, `shared-entry`), and a formation two squadrons may both change (joint planning): then "Undo your changes on 149 first." is wanted for things that are no access change. The words and `inTheWay` are there; D4590 is not widened.
- The Tracker: its own list, already ends its Redo at a new change.
- The rest of [UNDO-LIST-MOVES-ON]: the sentence for another person's work on a new squadron.

## 13. For the host: readings, and where two rulings pull apart

**Where two of his rulings pull apart**
1. **D4611 against D4590.** Note 1a tells him two things: "Change it back on Admin → Users" and "Press Undo again for your older change". Doing the first makes the second untrue, and by D4590 it also ends the Undo of what he did on 149, which no note says. The design follows D4590 and keeps the approved words. The simplest cure, if he wants one, is in the words: no tail where there is something to put right by hand.
2. **His choice of 25 Dec (chat 593: "the small cures only, now", the wide cure of the lists a later job, [UNDO-LIST-MOVES-ON]) against this order's line that no refusal may stand at every press.** The design makes every refusal said once, which brings the main part of that later job forward. It is one rule instead of two, so less code. If the host would rather hold it back, it is cut in step 5 of the build: the refusals marked "today: at every press" in section 6 then stay as they are, and so do the six tests of section 10 that rest on no ruling of his.

**Readings, to be told to him**
- Several ended changes in a row: each says its own note, once, and only the last names the older change. So Undo is lit while more than one ended change is left, though none can be undone.
- The lit arrow, rested on, still names the change whose note comes next. Only the grey arrow was ruled on.
- Archiving, restoring, deleting or adding a man with a sign-in on another squadron counts as an access change there, though none of these is ever undone.
- The most natural first act on a new squadron, giving someone a right to it, ends the Undo of adding it.
- A place's name and time zone count as "places"; suspending a sign-in counts as "sign-ins".
- A Tracker change ends no Redo outside the Tracker, and no other change ends the Tracker's.
- What the save check alone refuses is said once and not offered again before he signs out. No walk met one.

## 14. Proved, and not proved

**Proved by a run (unit tests, in the spare copy)**
- 99 new tests in seven files, all green on the trial. On today's code 98 of them were run (not the drawn-app one) and 76 fail. Logs: `br/base`, `s3`.
- Each rule holds something up. Eight lines of the trial were broken one at a time, and each break is seen: no ending elsewhere (44 tests fail), ending only where the two changes share a record (43), no ending of Redo here (18), the grey arrow pointing at an ended change (4), an empty save making a step (3), the tail always added (3), a Redo built on an ended one kept (1), an ended change no longer a wall (1). Logs: `br`.
- 332 random walks by Saber and Hunter over two to five squadrons: 6,711 changes, 14,714 presses. No check of theirs failed, and the save check refused nothing the rules had let through. One walk ran out of its time on a busy PC and passed when run again. Logs: `s4`, `s5`.
- Looking ends nothing, in the drawn app: every page but the Tracker, the Admin parts, other weeks, 149 and 150 and back, the member view and back, midnight (`d4590-look.test.tsx`).
- The 354 existing files that use Undo: 316 stay green, 38 hold the tests of section 10. One of the 316 (`msq-guard-discard-warswitch`) stopped half way twice on a busy PC and passed whole the third time. Most were run before the trial's last small edits; the files those edits could touch were run again, the breaks were not. Logs: `s1-set1`, `s2`, `s3`, `s6`.

**Not proved**
- Nothing was pressed in a browser. The browser tests that press Undo or Redo were not run, and some may turn as section 10 B: `geometry`, `leavewar`, `board-undo-land`, `board-escape-traffic`, `inputs-sans-calendar`, `lookbanner`, `medical`, `msq-guard-discard`, `step4-leavewar`.
- The words. The trial says the approved ones for View and Plan and "…" for every other kind.
- The walks place no Leave War bids, answer no OIL question, use no Tracker and never act as a member. The existing random tests of leave cover the first and stay green.
- "Not saved", Retry and a reload: reasoned from the code (the marks are in memory only and write nothing), not run.
- That the turned tests of section 10 B keep what they guard: the way to do it is named there, not tried on each.
- Everything in section 12.

## 15. Added by the host after the choice (27 Dec 26)

Two designs were made blind to each other (D4597): this one by a fresh Opus, the other by a fresh Astra. Both came to the same rule: what a change ends is settled when it is made, and no other squadron is searched at a press. This one is the base: more of it is proved, and with the names of the other's inner fields taken out it passes 30 of the other's 31 tests; the last differs only in how several ended changes are told (point 2). Neither is read yet.

**Fixed already:** the half "a new change ends Redo there" ships whatever happens to the Undo of access changes (D4613). Without it the stuck Undo of "Ways 1" would go live.

**Open points, for the readers to judge. Each was seen by the other designer and is not settled, or is settled otherwise, above.**
1. **An ended Redo.** Above it goes without a word ("Nothing to redo."). D4590 says of what ends "said once", and the host's order says the Undo AND the Redo. Is silence right where his access change on another squadron ended a Redo here?
2. **Several ended changes in a row.** Above, one press each, each its own note. The other way: one press tells them all, the next takes the older change.
3. **The Tracker.** Above, a Tracker change ends no Redo outside the Tracker. D4590 says every kind of change. Does a change that the Tracker makes in the common list (a name, a person's record) count?
4. **A man with no sign-in** archived, deleted, restored or added, or a request approved: does it end access changes elsewhere?
5. **Dates.** Above, dates are not facts. A sign-in, role, master mark or squadron's place that starts on a later day: is a change of its date alone an access change?
6. **A publish** ends the Redo of that day's changes also where the day was changed from a saved copy of a week not on screen?
7. **Two fast taps** after an ended note: the second takes the older change before he has read the note. Left above. Is that right on a phone?
8. **The save check's dry run** goes whole above, on 332 random walks. The other design keeps one check of the one step about to be taken. Which is safer for its cost?


## 16. The changes after the two reads (27 Dec 26). Where this section and anything above differ, this section wins

Read by a fresh Fable and a fresh Astra, blind to each other: both say SOUND WITH CHANGES, neither could break the property of section 1, neither found a simpler whole that fits his rulings. Every find marked BEFORE was run again by the host and is real. Reports: `D:/raptor-work/603/reads/astra-report.md`, `fable-report.md`.

**The rule**
1. **One check of the one step, before anything moves.** The search goes whole. What stays is one dry run of the step this press is about to take, asked after the plain rules let it through and before the "Discard what you typed?" question, the page change and the closing of any form; the write itself checks again. It never asks about a second step, except the one the tail would name, and never while the arrows are being drawn. If it says no: the refusal is said, the page stays, what he typed stays. (Astra 1: 142's place moved from tomorrow, midnight passes, Undo on Quals is refused but has already left the page and lost the typed words. Section 7's "goes on evidence" is withdrawn.) Its time is measured in the walk: a press over half a second on GitHub's machine is a find. It is asked of every kind of step, leave and the schedule too. **Only a no from the save check itself counts.** Where the dry run stops earlier (a week not loaded, a saved copy), it is no answer: the press goes on as today, and a refusal after the week has loaded may have moved the page. One existing test rig, `history-reversal` "inside his real Undo, a line on the step's own day there", slips its line into the first restore it sees, so it must skip the dry run; that is the only change allowed to it.
2. **A new reason is a new thing to say.** What he has heard is kept with the reason, not the step alone: when a change first ends, its note is owed even if an older refusal of the same step was heard. Nothing else resets it (Astra 2).
3. **An ended Redo is said, as an ended Undo is.** Where his access change on another squadron ended a Redo here, Redo says it once and the next press takes the next live one; with nothing behind it the grey Redo arrow says it. The People & accounts line reads so: "Undo and Redo… said once". A Redo ended by his new change on the SAME squadron goes without a word, "Nothing to redo.", as Redo does everywhere (Astra 3; open point 1). The trial's own test "a Redo of another kind on 142 does not end with it" turns: the first Redo says the note, the second brings the day note back.
4. **A man since archived or deleted keeps his note.** The note is owed whether or not the change could ever be put back; his name comes from his kept person record; "Change it back" only where a button does it: never for a deleted man; for an archived man, only his callsign, on Admin → Users (D295, D310) (Astra 4).
5. **The grey arrow follows the member view too:** where the lit arrow would say "Switch back to the admin view to undo that.", so does the grey one, never "Admin → Users" (Astra 5).
6. **"still", "again", "now":** each fact is compared three ways, before his change, after it, today. "now" is anything that is neither (Astra 6; as section 9 says, the trial did not). "Already undone." is said only where every fact is back as it was before his change; any "still" or "now" takes "Can’t undo that…". (The reviewed words, below, fold "again" into "now".)

**Held back** (both readers)
7. **Said once for EVERY refusal is cut.** Only the ended notes and what is said once today are said once. The refusals section 6 marks "today: at every press" stay as they are, and the six tests that rest on no ruling of his do not turn (D4503; his 25 Dec "the small cures only, now"; [UNDO-LIST-MOVES-ON]). The Undo stuck behind an archive stays as in the live app, on the list he sees before his "merge live". The walk's check B allows those refusals by name. **Two things are not held back:** an older change behind an ended one is said once and passed over (section 6, row 5), or it would refuse for good; and the save check's no is as today, for good only where a day is closed for bidding or has already begun, any other asked again and never marked final. Section 13's last reading falls.

**The open points of section 15, answered**
- 2, several ended in a row: one press each, each its own note, as designed; the notes he approved are said one at a time (D4611). Told to him with the words.
- 3, the Tracker: a step that wrote Tracker records alone ends nothing; one that wrote any common record counts like any other. Section 13's sentence is wrong, the trial is right.
- 4, a man with no sign-in: adding, archiving, deleting or restoring him ends nothing elsewhere. A request approved gives a sign-in and counts; so does Restore under a changed callsign.
- 5, dates: the day a squadron's place starts counts. No door today changes the date alone of a right, a role or the master mark, so those dates stay out.
- 6, a publish: his own ends every Redo on that squadron, a saved week included. Somebody else's is `others-change`.
- 7, two fast taps: left as today.

**Words** (none is built before he has seen it)
9. Cases to add to section 9: the later change archived, posted out or deleted a man; the later change was itself undone since; the man is a master admin by now (no right to change back); every note once more for Redo; what the grey arrows say if D4613's fallback is used.
10. "Ranger is taken on the roster now — rename one of them first." must not send him to the press that ends the very change: at Undo and Redo the advice always goes, since his own rename is always the next step Undo takes; Restore keeps it (Fable 1). `roster-restore` and `timeline-cr` turn on these words only, once he has seen them; the refusal still stands at each press.

**Tests**
11. The readers' failing tests come in with their step: Astra's eight files (`undo-whole/app/raptor-port/src/zz-read/`) and Fable's `f1` (`599/a/raptor-port/src/zz-read/`).
12. A table of what is an access change, written from section 3 by hand and not from the code's own function, one line for each record field: it fails when a sign-in row gains a field, or settings a kind of row, that is not classed.
13. The kit's `note()` writes nothing on 149: mend it, and test a day note on another squadron.
14. The walk gains a member who places bids, and a step refused by the save check: the page and what is typed stay.
15. Section 10 B's last group: for each test find the twin where another person makes the act between; write a twin only where there is none; whose work it was stays judged by D148 and D4093; for a waiting Delete posting, D4242 and D4275: its date alone bars nothing. No protection of leave, OIL or a published day is loosened to turn a test.

**The build, in place of section 11's order.** Each step green before the next; a test turns in the step whose rule turns it.
1. A save that changes nothing makes no step.
2. A new change ends Redo there. Group B turns here. This half ships whatever happens to the rest (D4613).
3. What an access change is, with the table of point 12.
4. **The rule itself:** an access change is ended only by one on another squadron. The search goes, the one check comes, and points 2 to 6 and the closing words with them (approved, D4611). Groups A and C turn here, less the four of point 7. The walk runs from here on. A kind without words yet says "…".
5. **The fallback, as one switch in `newChange`, off.** A test file of its own turns it on and runs the walk: no access change is undone, every other Undo works, the grey arrow says why. It runs at every later step.
6. **The words**, the fallback's too, once he has seen them: `raptor-port/docs/superpowers/briefs/2026-12-27-undo-notes-words.md` (reviewed; its rules win over section 9).
7. The nine browser test files of section 14, on GitHub, after steps 2, 5 and 6. The records.

If the Undo fails its one try as D4613 counts it (something serious still broken at the short check), the switch is turned on, and the tests that expect an access change undone are turned then, once, under D4613.

**Told to him with the drawings:** one slip on another squadron, even undone at once, ends the first one's Undo, and nothing says so at the time; and note 1a's order (section 13, first item), kept as he approved it.
**A sentence that is untrue today, cured with the words:** after midnight a refused move says "Something else changed this after your action"; its day has begun.

*This section was checked by a fresh Opus, 27 Dec 26, READY AFTER THESE CHANGES, with 14 test files run on variants of the trial; every change it asked for is in the text above.*
