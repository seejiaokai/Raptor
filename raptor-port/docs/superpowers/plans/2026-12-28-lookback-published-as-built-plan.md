# The published record's look-back fixes: the one plan of what is built (chat 628, 28 Dec 26)

Job [ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`, pull request 1088. High risk (the published record): a FULL check.
This joins the two papers the code was built from, so that one plan can be checked (D4643): `2026-12-28-lookback-published-rest-plan.md`
(read by Astra and a fresh Opus before building) and `../briefs/2026-12-28-lookback-published-redesign-fable.md` (D4340). **It was written after
the code.** Where the three differ, this one says what is built.

Files it changes: raptor-port/src/engine/editlog.ts, raptor-port/src/engine/orderplaces.ts, raptor-port/src/engine/publish.ts, raptor-port/src/engine/restore.ts, raptor-port/src/engine/schema.ts, raptor-port/src/engine/units.ts, raptor-port/src/ui/ChangesWindow.tsx, raptor-port/src/ui/board.ts, raptor-port/src/ui/changesjump.ts, raptor-port/src/ui/changesmodel.ts, raptor-port/src/ui/histbubble.ts, raptor-port/src/ui/interactions.ts, raptor-port/src/ui/pendlist.ts, raptor-port/src/ui/rowdrag.ts, raptor-port/src/ui/rowlines.ts, raptor-port/src/ui/textedit.ts

No one's rights, no OIL and no count rule changes. How many changes "N pending" counts stays as ruled (D4165, D4167); what changes is which
differences are real, who is named, and which acts leave a line.

## 1. A person's own part, deleted or rejected by someone else
Saber gives Hex hours of his own on a shared duty, and Hunter deletes that part. "To go out" names Hunter, who made the change that stands
(D99, D4585), not Saber. The part is found through the step that cut Hex out: the same kind and title, filed onto this day. Of the acts that say the part is off the day
(deleted, rejected, moved, he taken out of it) the earliest that still stands is named: a rejected part deleted later is still the rejecter's.
Where a part is gone and no line says who took it, nobody is named (the agent's reading).

## 2. A day note's lines after a delete, a drag, an Undo, a template or another plan
A note's line is found by the note's own hidden id, not by its place on the day, so a line never moves to another note. A note that is gone
keeps its lines in "All changes"; they cannot be pressed and no gold dot stands for them.

## 3. The red box, "information only" and a new order leave a line
- Each press of the red box or "information only" writes one line, "red box off → on", "information only no → yes" (D4135), under the row's own
  name in the changes window, a press going to that row, as a cancelled item's does (D4572). An input's own row keeps the line it had already.
- A list put in another order by a drag writes "‹list› · order changed" under "The day" (D4135); an In-time line dragged keeps its own line and words, as before. One section's Auto sort writes "‹list› · Auto sorted"
  and Sort all one line for the day (D4078). A new order of a day's own notes on the schedule writes the line too (the agent's reading of D4135);
  a new order of the Inputs calendar's notes writes none (D4203).
- No list anyone sees moved: no line, and Sort all says "Already in order" (the agent's choice, to be told him).
- These lines stand in "Affects schedule" (D4204).
- The gold dot and the bubble show a mark as they show a cancel. The bubble's heading is the row's name as it is today, and the line says what
  changed. His picture of 16 Dec (D4135) has "RED BOX" in the heading: a departure, to be shown him side by side at the close.

## 4. "To go out" names who made a new order, and who made a mark
**Replaced where it differs, 28 Dec 26, by `2026-12-28-lookback-published-names-plan.md`: a line typed again names who typed it, an older version who loaded it.**
- A mark is compared by itself, apart from the name and the cancel: Saber renames, Hunter puts the red box on, and the newest that stands is named (D4585).
- A new order is judged pair by pair: of the rows on the issued day and today, for each pair standing the other way round, the last act that turned that pair;
  the newest of those is named. A row of Hunter's own dragged to the top does not take Saber's swap from him.
- One table, `engine/orderplaces.ts`, lists every list that can be put in order and where the history keeps it. The count, the writer and the reader all
  use it; a test fails on a list with no reader.
- In-time and traffic lines have no hidden id. They are followed by their words through each change the history holds whole; a line typed over is still that
  line. Where the trail breaks (typed again after a delete, an older version loaded) the line says "earlier" and never guesses a name.
- An order that came with a switched plan is the switcher's.

## 5. Stores put back
A store ticked and unticked is no change: the day reads nothing pending and the four names stand again (D98, D103). A jet's stores are compared by their own
keys, so moving or renaming a store in the squadron's list changes no published day and loses nobody's name. "To go out" says a store by
its name on screen ("2 TKS"), no longer by its hidden key.

## 6. The brief setting on a flight with no take-off
Changing the brief setting makes a published day pending only where it moves a brief that day printed (D186, D4205). A flying line with no take-off printed none, so
it no longer counts. **The other side:** a day that went out with no suggested brief, and since has a flight with a take-off and no brief typed, shows
one the four sign over. The setting changed then clears the four names, though the count does not move, and put back they return (the agent's
reading of D103: what was signed is no longer what stands on screen).

## 7. Two old tests expect something else now (D4503), to be told him at the close
- `ui/pendprint.test.tsx`: a changed brief setting on a day whose flights have no take-off read 1 waiting, and now reads nothing (D98, D4205).
- `ui/unitswitch-words.test.tsx`: a made-up store with a number is now a real one.

## 8. The check
FULL: the roll-call of the evidence sheet `../../handpass/2026-12-28-lookback-published.md`; the scenarios of Astra and a fresh Opus, joined; two fresh Opus walkers
(D4342, D4365), desktop and phone; two Astras and one Opus read the code blind (D4341), one of them holding it against this plan (D4643). If a fault of
the kind in section 4 comes back, D4597 decides who redesigns it.
