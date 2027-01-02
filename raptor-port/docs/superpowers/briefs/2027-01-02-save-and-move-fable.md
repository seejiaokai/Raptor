# Not a walk: a redesign. "Save and move" moves an event nobody opened ([EVENT-WINDOW-ASKS], [FAILED-FIX-TRIAL] 23)

You are a fresh Fable, alone (his D4856, D4340). The first fix of this fault failed at a reader's desk the same day. Find the one cause, and design the simplest COMPLETE cure, never the smallest change. Another builds it. You change no file of the app, start no helper, no browser, no build and no full test run; you may run one test file at a time in the spare copy named below. Thinking level high. About 30 minutes.

## What the window is for

On the **Leave War** page an admin taps an Event cell, and the **event window** opens: presets, Name, On grid letters, Kind, "This day" or "A range", "One merged bar" or "Repeat each day", and **Move…**, **Save**, **Delete**. "Move…" puts the event into the hand: the next day tapped takes it. With something not saved it asks first: **Save and move**, **Discard and move**, **Keep editing**. "Save and move" saves as Save does, and the move starts from where the event was saved.

## The fault

An event opened on the 14th; its day, and perhaps its name, preset, kind or letters, changed so that the days picked already hold that very same event, another of it. Save leaves what stands there as it is, or writes it over itself. Then "Save and move" picks up what stands there: an event he never opened. He taps the 22nd, and it leaves its day. Where it is a public holiday, people's leave and OIL follow it.

**The first fix** (54daaf7a43, `EventSheet.tsx` `apply`): refuse before the save, "Those days already carry an event on this line.", where the save would write nothing at all, or where only the dates were changed, the day opened is not among those picked, and one whole event (`eventNameAt`) stands on exactly those days. **It fails where anything else was changed too, and over a word repeated on several days.**

## The cases, each to be held by the design

Failing today, proved (`raptor-port/src/zz-735-opus/save-and-move.test.tsx` in the spare copy; on one Event row):
1. Off day on the 14th, PH on the 16th. Opened the 14th, PH pressed, the 16th picked: the PH leaves the 16th.
2. Camp on the 14th, Visit on the 16th, one kind. The name typed to "Visit", the 16th picked.
3. Camp on the 14th, Camp with the letters XY on the 16th. The letters typed to XY, the 16th picked.
4. Camp on the 14th, Camp repeated on 16, 17 and 18. 16 to 18 picked as one merged bar.

Passing today, and to stay so:
5. A bar Camp on 15 to 17, or a single Camp on the 15th; the 14th's Camp given the 15th alone, or the very days of the bar: refused (`src/ui/eventwindow-move-walk.test.tsx`).
6. A free day picked, with or without another change: saved there, and that day waits to be moved; the 14th stays as it was.
7. Camp repeated on 14 to 16, the 14th opened, its name changed, the 16th (a day of the very event opened) picked: saved there, and it waits.
8. An event's own bar made longer, shorter, or one day of it; a day given its neighbours' name, its dates untouched: saved, and what was saved waits (`src/leavewar/ui/eventwindow-move.test.tsx`, its table).
9. Another event in the way: the event goes to another Event row (D4950), and it waits there.

Not settled, for your design to settle or to hand up with both ways in plain words:
10. The days picked take in more than the same event there: the 14th made 14 to 17 as one bar over a Camp on 15 to 17, or 16 to 18 over a Camp on the 17th. Save makes one bar of it all. What should "Save and move" then move?
11. Plain Save in cases 1 to 4: it goes through, leaves the other as it was and the 14th too, and the window closes with no word. That is D4950's "stays one event there". Say only if your cure must touch it; he has not been asked.

CASES OF THE OTHER READERS: see the end of this page.

## His rulings (whole rows: `grep -h '^| D4993 |' .claude/decisions-full/*.md`, in Bash, from the copy's top)

D4993 (the three answers; a refused save moves nothing, the window stays and says why; no "Save and move" where the change makes a word repeated on several days), D4994, D4992, D4950 (saving never deletes another event nor skips a day; the same event already on a day of that row stays one event there), D4971 (when two events that look alike are two), D4951, D4920 (ruled, not built here). None names this case, so he is asked about the refusal before anything goes live; recommend, and say what it costs him.

## Where to look

The spare copy `D:/raptor-work/735/copies/routes` (at b0900552c8; read there, never in another folder of this PC): `raptor-port/src/leavewar/ui/EventSheet.tsx` (`landing`, `differs`, `repeats`, `MoveCard`, `apply`), `src/leavewar/state/store.ts` (`eventPlan`, `eventLanding`, `inWay`, `stays`, `saveEvent`, `bandAt`, `eventNameAt`, `moveEvent`), `src/leavewar/ui/Matrix.tsx` (`eventMoveSel`, `eventPickedStands`). A reader proposed: count, in `eventPlan`, the picked days held by the same event that are not the opened event's own, hand that up on the landing, and refuse there. Judge it; do not take it on trust, nor the first fix.

## Your answer: your final message, whole

1. **The cause,** in two sentences.
2. **The design:** the one rule, where it lives, what it replaces (the first fix taken out or kept), file and function by function, exact enough to build without asking; what is NOT touched.
3. **Every case above, 1 to 11, and each you add:** what the design does, and why it is right. At least six you add yourself: another Event row; an event on its own against one that follows a preset (D4971); "This day"; a bar opened at its middle; capitals; an event with no kind.
4. **How it could still fail,** and the test that would show it.
5. **The tests to write first,** each with the presses and what it prints today.
6. **For him:** anything a person would see that he has not been asked, both ways, one line each, your recommendation.
Begin it with `REDESIGN 735-23` and end it with `END 735-23`.

## The other readers' cases

From a fresh Astra, run here and failing (`raptor-port/src/zz-735-astra2/a.test.tsx` in the spare copy, A1 and A4):
12. Visit on the 14th, a bar Camp on 16 to 17, one kind. The 14th opened, its name typed to "Camp", 16 to 17 picked as one bar: the bar goes to the 21st. (A road of cases 1 to 4.)
13. **A save that writes nothing, for the event's own day.** Camp, an Off day by its Kind, on the 14th, opened; the preset "Off day" pressed, or "A range" with "Repeat each day" over the 14th alone, or both: the card asks, "Save and move" is offered, and nothing is there to save. The move is then the one Undo step, where his D4993 was told as two presses, the move first, then the changes: his second Undo takes back something older, here the making of Camp itself. Either the card does not ask, or it does not offer "Save and move", or another way: yours to design with the rest, since both are "Save and move" where the save writes nothing of his.

From another fresh Astra, run here and failing (`raptor-port/src/zz-735-astra1/input.test.tsx`, "range 01", both; "input 04" is case 13 again):
14. A BAR opened, not a day: Camp on 14 to 15, Visit on 16 to 17, one row. Camp opened, its name typed to "Visit", 16 to 17 picked: Camp's bar goes, since the save moves it off its days and into the Visit there, and then that Visit moves. Here the save is not nothing: it takes Camp away. With a repeated Visit in place of the bar, the same. So "the save writes nothing of his" is not the whole test of the fault; say what is. And plain Save there: Camp is gone into the other Visit with no word. Say what you think of it (case 11).

All three readers found the fault alone. Two of them propose that the planner (`eventPlan`), not the window, finds the days picked that another of the same event holds, whatever boxes were changed.
