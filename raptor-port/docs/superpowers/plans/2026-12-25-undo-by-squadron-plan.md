# Undo and Redo reach only the squadron on screen, inputs too (chat 596, 25 Dec 26)

[UNDO-REFRESH-ANSWERS] 2, brought into the multi-squadron guard's job. The owner's own rule, not a new one: D2593 (24 Nov 26), narrowed by D4248 (19 Dec 26); D4249, D4252, D4455, D350, D148, D2621 beside it. High risk (saved data, rights): two fresh readers before the build, a read of the change and a walk after.

## What he meets today
A master admin, or an admin with Plan of the other squadron, changes a 142 input, picks 149 and presses Undo. The 142 input is taken back out of his sight, its file with it. Back on 142, an older step of the Leave War can then be refused for good. Built already for a schedule, a plan, a setting and the Leave War, whose records name their squadron; an input, a person and an account name none, so `undo/timeline.ts inUnitView` takes them in any view.

## The rule, in one place
**A step belongs to one squadron, and Undo and Redo take it only with that squadron on screen.**
1. Its squadron is the one its records name. Where they name none (an input, a person, an account, "+ New squadron") or several, it is the one on screen when he made it, kept on the step as it is recorded (`UndoEntry.madeOn`, from the hook `unitInView`: the pick on the schedule pages, the page's own squadron on the own pages).
2. A step whose records name none, made on a squadron he can no longer pick (he has moved, or lost his Plan of it), is his where he is now, as the input itself is (D2621).
3. The exception for an own-page step ("Hunter, with only View of 149, on 149's schedule, takes back his 142 Quals change") goes. It is an older design of ours, against D2593, and [MSQ-PICK-GUARD] W22a files the same press as a fault.
4. No squadron known (no hook, a test with none): as today.

## The words (D4248, his own)
With nothing to take here: "Pick 149 to undo your last change there." / "Pick 149 to redo what you undid there." It names only the last squadron he changed that he can still pick and change for that step, whatever view he is in. None left: "Nothing to undo." / "Nothing to redo." A reason of D350's, or of a step here that was refused for good, is said first.
On a PC: on resting the mouse; a click does nothing. On a phone (D4252): a tap on the grey arrow shows the reason as a passing note in the app's amber, where passing notes stand (D4455 as far as it is built), the Tracker's own pair too. The grey button then takes the tap (`aria-disabled`; an iPhone gives a truly disabled button none); on a PC it stays `disabled`.

## The change
`undo/types.ts` one field; `undo/timeline.ts` `squadronOf`, `inUnitView`, `pickHint`, `ownStepInView` out; `state/undo-wire.ts` two hooks in, two out; `ui/topbits.tsx` the phone's tap; `ui/topstate.ts` the Tracker's words. The trial is net 8 lines: `D:/raptor-work/596/trial` (`git diff`), without the phone's tap.

## What it turns, and the ruling that allows it (D4503)
| Existing tests | Before | Now | By |
|---|---|---|---|
| `msq-guard-discard-undo`, `msq-guard-drops`, `msq-guard-doors-undo` (B24, K8c): Undo of "+ New squadron" with the new one picked | taken from there | waits on the squadron it was added from | D4249 |
| the same files, B23 and `msq-kr-fullcheck` FX3, "row 13": Ranger's 142 leave undone from 149's schedule (the tests say "a belt: no button reaches it") | taken | waits on 142 | D2593 |
| `msq-s2-u2-row`: a Plan given on 142's page undone from 149's | taken | waits on 142 | D2593, "belongs to the squadron it was made on" |
| `msq-undo-own-page`, first case | taken | waits on 142 | D2593 |
| `undo-leave-other-war`, 23 cases: leave of 142 undone with 149's Leave War on screen, or deleted there and undone on 142 | judged, by the small cures' reading of another squadron's war | waits on the squadron it was made on | D2593. The file is there only because the rule was not whole; what it holds of who is named is held by `undo-leave-table*` with 142 on screen |
| `midnight-swap-undo` and `msq-undo-worlds`, "undo that first" for one who may still pick 142 | refused every press on 149 | waits on 142, named by the grey arrow | D2593, D4248 |
| `msq-inputscal-own-calendar`: a 142 day title undone from 149 (the test says no press reaches it) | taken | waits on 142 | D2593 |
| `msq-s2-u2-replay` V7, 4 cases: Kestrel, archived, loses his rights; the next press was to name his older step | named | "Pick 149 to undo your last change there." | Q5 below |

What those tests also hold ("Discard what you typed?" at an Undo that closes a form, D3413; "Not saved", D2594) keeps a test, told by a step that can still be taken. The guard's code for an Undo that changes the squadron on screen (`squadronRefusal`, rows 13 and 21) can then hardly be reached: left as a belt, not removed here.

To look at one by one in the build: `msq-oil-list-filed-sqn` (a 149 filing's OIL list), `msq-s2-rejudge` A3 (Saber undoes a rename from 149's page).

The trial's three lots, 213 files: 81 failures, all in this table.

## Open, for the two readers to settle from his rulings
- **Q1. A step that wrote two squadrons' records.** The Undo guide §4 says it is taken from either; D2593 says a step made on another squadron waits. The plan follows D2593. Can he make such a step today, and is anything of his against it?
- **Q2. Which reason comes first** when a step here can never be undone and another waits on 149? The plan: the one here.
- **Q3. An input changed on 142 and again on 149.** On 142, Undo says "A later change touches the same thing — undo that first.", and that later one waits on 149. True, but is it enough?
- **Q4. The View holder (rule 3).** Does any ruling want his own step taken with the other's schedule on screen?
- **Q5. `msq-s2-u2-replay` V7.** Another admin archives Kestrel while he is signed in: not possible today in one browser (the list empties at a sign-in), so nothing is built for it; but the four tests stand. Which squadron is on screen for him then, and should `mayPick` say no to a man archived?

## Not in this job
D4249's refusal while the new squadron has work on it; the Refresh card; [UNDO-LIST-MOVES-ON]; anything that needs another person's change to arrive or a man moved between squadrons.

## Tests, each failing first
Every kind that names no squadron (an input added, changed, deleted, with a file; a shared input; a person's change on Quals; an account's right; "+ New squadron") made on 142, pressed on 149 and back on 142, Undo and Redo, by a master admin, a Plan holder and a View holder; the reader's own story (`D:/raptor-work/593/read13/D/tests/own.test.tsx`, E1); the member view; the midnight move and a lost Plan; the hint's words, each condition of "can still pick for that step"; the phone's tap and the PC's silence, the Tracker's pair. One browser test at each size.

## Records in the same change
`undo-contract.md` §4 (its "NOT YET WHOLE" paragraph, "or name no unit at all", "taken from either", "whichever squadron he looks at"); the People & accounts page's four lines on it; [UNDO-REFRESH-ANSWERS] 2 and W22a; `feature-impact.md`.
