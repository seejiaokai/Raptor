# D1: a Tracker pace typed just after an Undo is overwritten by Redo — design and build plan (28 Dec 26, chat 622)

Item: `OUTSTANDING.md` [MSQ-LATER-LIST], D1. On the live app too.

## The fault, as a person meets it
Saber (master admin), 149, Tracker, a student with End date A filled. He types pace 3.1, clears End date A, presses Undo (the date is back), then within two seconds of the 3.1 types pace 3.2. Redo is still lit. He presses it: the date is cleared again and the pace goes back to 3.1. The 3.2 was saved and is lost with no word.

## The rules that bind
- D4590: a real new change on a squadron ends Redo there, for every kind of change ("the Tracker's Redo already works so": here it does not).
- D372: a pace, an end date and a lull period are each an undo step; keystrokes into one box within two seconds are one step.

## The cause
`raptor-port/src/tracker/app/core.js` `pushMarkUndo(s, what, field)`: a keystroke into the same box within two seconds joins the newest step and returns at once, before the line that empties the Redo list. After an Undo the newest step can again be that box's, so the new typing neither ends Redo nor gets a step of its own. Only the pace (`setEpw`, field `epw`) passes a field today.

## The change
Join the newest step only while nothing waits in the Redo list: `if (field && !redoStack.length && top && …)`. With something there, the typing takes a new step, as any other change does, and that empties Redo; the next keystrokes inside two seconds join the new step as before.
- Undo then takes 3.2 back to 3.1, and a further Undo takes 3.1 back: nothing is lost either way.
- No stored shape, no words, no control and no look changes.

Rejected: joining the step and emptying Redo as well. It keeps one step for both values, so Undo would jump from 3.2 to the pace before 3.1, over an Undo he had made between them.

## Tests, failing first
In the Tracker's own tests, by the real doors (`setEpw`, `setTarget`, `doUndo`, `doRedo`) and once through the pace box on the page:
1. The case above: after the 3.2, `canRedo()` is false; Redo changes nothing; the stored pace is 3.2.
2. Undo from there gives 3.1 with the date still in place, and one more Undo the pace before.
3. Unchanged half, pinned: 3 then 3.1 typed quickly with nothing undone is one step; two seconds apart, two steps.
4. After the new step, a further quick keystroke joins it: one step.
5. The same after a switch to another squadron and back (the parked lists).

## The check
Saved data, so FULL tier and high risk, though the change is one condition: a small walk by two fresh Opus walkers at desktop and phone, the code read by two Astra and one Opus, all blind.

# Settled after both blind reads (28 Dec 26, 08:35; `opus-report.md`, `astra-report.md`: both "sound")

## Tests, as they must be
- The clock is held by a spy on `Date.now` and moved by hand in every unit case: under 2,000 ms for the join, 1,999 and 2,000 at the edge. In the page case it must move for a press on the date's ✕ (`DateBox.jsx` ignores presses there for 400 ms by the same clock).
- Before the new typing, `canRedo()` is asserted TRUE; after it, false, and pressing Redo leaves the stored pace AND date untouched. Then Undo twice, Redo twice.
- A table of what may wait in Redo, each by the real doors: an end date; a mark; a lull; "Copy to…" with this student ticked; a chart edit; another student's change, then this student again; two waiting steps; the parked lists after another squadron and back (the right Redo is back, and the gap still under two seconds).
- An unchanged value while Redo waits leaves Redo alone. Typing straight after a Redo takes a step of its own (as today).
- Take the condition out once: every one of these must turn red.

## The old words that change with it
The comment above `pushMarkUndo`; `raptor-port/docs/ui-contracts.md` (about line 11607, "a number box's keystrokes within two seconds are one step"); row R109 of `raptor-port/docs/handpass/2026-09-23-tracker-rulings.md`: each gains "unless something waits in Redo: then it is a step of its own". D372's reading (1), told to him, is narrowed by D4590: told in the report.

## Found beside it, filed under [MSQ-LATER-LIST], not built (his hold)
"−" at Fails 0 ends Redo and adds an empty step (core.js, `popFail`); re-picking a lull's same two days does the same (`lullDayClick`); renaming or adding a student, or saving event details, leaves Redo lit (D4590; nothing lost).

*(The walk's scenarios are left out of this copy on purpose: the walkers get them from their briefs.)*
