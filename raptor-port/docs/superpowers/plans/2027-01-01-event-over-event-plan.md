# An event saved over another keeps both, and a preset renamed leaves its events as they were: the build plan ([EVENT-WINDOW-LEADS] 27, 28, 42, 45, 57)

Chat 714, 1 Jan 27. Risk: HIGH (a public holiday decides OIL; saved data). Rulings: D4950, D4951, D4970 (open the three full rows); beside them D4747, D4740, D1500, D21, D643 to D645.
Drawings of record: `raptor-port/docs/mock/2026-12-31-event-over-event/` and `2026-12-31-event-six-rows/`. Everything he was told: `../briefs/2026-12-29-holiday-pages-his-answers.md`.
Tests written first, failing on the app as it is: `src/leavewar/eventover-store.test.ts`, `src/leavewar/ui/eventover.test.tsx`.

Files it changes: raptor-port/src/leavewar/state/store.ts, raptor-port/src/leavewar/ui/EventSheet.tsx, raptor-port/src/leavewar/engine/eventlist.ts, raptor-port/src/leavewar/ui/eventsheet.css, raptor-port/src/leavewar/engine/presetkeep.ts, raptor-port/src/leavewar/engine/index.ts, raptor-port/src/state/undo-wire.ts, raptor-port/scripts/docsize.mjs

## AS BUILT, after the two reads (1 Jan 27). Where this differs from the text below, this stands
Both readers, blind to each other, called the approach right and the plan not ready. What changed:
1. **Its own event is the whole event on the cell** (`engine/eventlist.ts eventAt`, the Events list's own reading): a repeated event opened on any day of it is one event. No `runTo`. (Opus 1.)
2. **A drag is a new event,** unless it swept exactly the days of one that is there: else a drag that began on a public holiday, or ended on one leftwards, wrote over it with no word. `was: null`. Settled by D4950 ("never deletes another event"), shown to him at his look. (Astra 1, Opus 4.)
3. **The name the window was opened on goes with the save** (`was`): if another event stands there by now, that one is kept. An empty word clears only its own event's days, so a run changed under an open window loses nothing else. (Astra 4.)
4. **The same event there** keeps its own tag and short form under a repeat; a merged bar takes it in, whatever tag or short form each has (one PH there, as he was told), and keeps its tag where it has none of its own, so a holiday stays one if the preset is renamed. A repeat leaves a bar of the same event whole wherever it ends. (Astra 2, 3; Opus 6.)
5. **`eventDays` is gone:** `eventLanding` reads the whole draft, name and kind too, and passes over the short form alone. (Both.)
6. Tests put right: the count from three, the dates, the delete as it is really called, Undo with Redo, both lines rendered together. Older tests changed by D4950, each named: `eventshort-store` "a replacement REFUSED…" (both rows used now) and "a merged bar clears the single words under it" (now: keeps another event; takes in its own); `ui/eventsheet-outofdate` "Repeat each day names no day it would skip" (now: skips none, names all), "One merged bar over another merged bar, which Save refuses…" (now: no row free), "at every place…" (reads the row landed on).
7. **After the walk's designer (a fresh Opus, chat 715, 1 Jan 27), red first:** a repeated event tapped on a middle day and ranged over another event lost the days not picked: they stay now, and the line says "puts" (`moves` only where nothing stays behind). A drag over exactly a repeated event opened it by its first day alone, so Delete and Move… took that one day under a title of five: it is opened whole, as from the Events list. Left as it is: a repeated event opened whole and made shorter keeps the days left out, filed under [LW-WINDOWS-ABOVE-KEYS].
8. **After the walk (chat 722, 1 Jan 27), red first:** one event on next-door days is the same name, the same kind AS SHOWN and the same own short form, whatever tag each day carries (`eventlist.ts sameDay`; `eventAt` takes the presets), so the Events list, its ✕, a drag over all of it and Save agree; a run opened whole and saved keeps a day's own tag. A refusal goes at the next change of a box, the dates, or what stands behind the window; one of "Edit presets" is never said in the event window, and one met by the press on Done or ‹ holds the presets open once.
9. **After the re-walk (chat 722, 1 Jan 27), a fresh Fable's redesign** (`../briefs/2027-01-01-event-window-redesign-fable.md`), red first. (a) The window reads the event it is opened on once, and tells Save and Delete its name and its days (`was`, `wasFrom`, `wasTo`). Its own event is then the bar on the cell of that name, else the days of that span, on that row and under no bar, that still carry the name; never the run standing there at Save, which the presets, changed in the same window, could split or join. This replaces 1 and 3 for the window; the Events list's ✕, which sends no name, still takes the run standing there. Another event's stretch ends where an own day begins. (b) In "Edit presets" a press lasts until its click, so a refusal comes or goes only after it, by a finger as by a mouse; a box that saves takes nothing away that the press itself has said. One test changed, by D2030: "a finger on Done whose tap is lost…" (`ui/eventover.test.tsx`) expected the refusal on screen before the tap was done, and the tap lost; it now expects nothing drawn before the click, and the tap to count.
Still owed from the reads: PH on two rows, one removed, Undo and Redo, with the calendar, the leave charge and the published OIL watched throughout (a test and a walk step).

## D4970: A PRESET RENAMED, DELETED OR RESET AWAY LEAVES ITS EVENTS WHAT THEY WERE (added 1 Jan 27, chat 725; [EVENT-WINDOW-LEADS] 45 and 57, the sheet's X3)
**Written after the code:** chat 724 built it from his ruling and the builder's notes (`raptor-port/docs/mock/2027-01-01-preset-renamed/question.md`) before this part stood in the plan. Its reader (a fresh Opus, 1 Jan 27) called the approach right and held the part: the letters of an old event were not always written on it, so a new preset of the old name changed them at its next change of letters alone, against D4970. Mended the same day (chat 725), red first, by the simpler rule the reader named; what follows is the code as it then stands. It departs from the builder's note 2 ("write no letters where they would come out the same"): its reason, one holiday shown as two lines, is met by 2 below.

**The cause.** An event saved under a preset's own name carries no kind and no letters: both are looked up by its name at each reading. When the name goes from the presets, PH stops being a public holiday in every year (leave is charged, no OIL), and Off day prints OD, the code for overseas duty. Days of one run then differ in kind, so D4950's planner takes them for two events.

**The change.**
1. **One rule, one place** (`leavewar/engine/presetkeep.ts keepsEvents(was, now)`, exported by `engine/index.ts`). It compares the presets before and after by NAME, as the two lookups read them (`defKey`: capitals and spaces do not count):
   - a name that is no longer a preset's: each event of that name is given the kind the preset had just before, and the letters it printed, each where it carries none of its own. Always, though the letters would come out the same that day;
   - any other name: nothing is written. What an older preset left behind carries both by now, so a new preset of the old name, and its later changes, pass it by. Every other event of that name follows the preset, as today: a note (D4744, D4832), and the letters of an event that has a kind but no letters of its own.
   What an event carries of its own is never written over. Day words and merged bars alike, on every Event row.
2. **One event on next-door days is the same name, kind and letters AS SHOWN** (`engine/eventlist.ts sameDay`; item 8 above said "the same own short form"): an event left behind, which carries its letters, and one beside it that only looks up the same ones are one event, in the list and for Save alike. A run opened whole and saved keeps each day's own letters where they are what it would print without (`state/store.ts shortKept`, beside `tagKept`, which does so for the kind).
3. **Every writer of the presets goes through the rule** (`state/store.ts commitEventDefs`: add, change, delete, "Reset to standard"), over every year of the squadron in view, in the one command: one Undo takes back the preset and all it wrote, one Redo does it again. A year with no such event is not touched. Nothing is asked and nothing new is shown.
4. **The open event window** (`ui/EventSheet.tsx`) read its event once, as it opened. Where the event's own kind or letters are written behind it, by a change of the presets or by Undo of one, it takes them up, or its next Save would wipe them, or write the undone. What he has typed or pressed himself stands. None of it counts as a change of his ("Discard what you typed?"): the Name and On grid are counted against how they opened, read by the presets of now. Letters the app would suggest anyway do not count as typed when the window opens, so another name gets its own.
5. **Undo stays on the year in view** (`src/state/undo-wire.ts warDestination`): a step that writes the squadron's settings belongs to no one year. Without this, Undo of a rename opened the first year that holds such an event. Only the preset writers write the settings and a year's events in one step.
6. **The records' size limits** (`scripts/docsize.mjs`, two): notes alone, no change to what the app does.

**Left as it is, and told to him with his look.** Letters changed without a rename still reach the events that follow the preset. A later change to the renamed preset, or a new one of the old name, does not reach those left behind. A note whose very name a preset is given follows that preset, and keeps that kind if the preset is renamed away again by hand, not by Undo: a note carries no mark that says "note". The question before a preset's change MAKES a public holiday of a published day is D4744's, not built here ([PH-MOVE-IMPORT-WARNS]).
**Still open, older, not this job's:** [EVENT-PICKED-PRESET]. The lit preset pressed again in the event window, then deleted in "Edit presets", then Save: the window holds the pick as a place in the list and saves the next preset's kind, so that one holiday is saved as an Off day. Two cures of it failed before this job, and he is to be offered a simpler way (D4856).

**Tests:** `leavewar/eventpreset-keep.test.ts` (31) and `leavewar/ui/eventpreset-keep.test.tsx` (13). Of chat 724's 35, 23 failed before its build; of those added or changed after the reader's hold, 12 failed before the mend. Two older tests changed, each named on the sheet, §7, "X3 MENDED".

**Nearby cases for the readers to attack:** a rename to a name another event already has; two renames in one visit; a rename, then the old name given to another preset, whose letters change later; an old event and a new one of the same name on next-door days, opened whole and saved, or under a new bar; a reset with an added preset and a renamed standard one; a holiday of the Holidays form under a repeat; the same event in two years; a holiday a published day already earned OIL by; the window open on a bar, on a run opened whole, on one day of a run; a rename while another admin's change stands on that day, then Undo.

## The cause
`eventPlan` (`leavewar/state/store.ts`) checks a save only against other merged bars, and only for "One merged bar". A one-day event is written over by a bar or a repeat; a repeat skips the days under a bar.
`moveEventProblem` checks a moved bar against bars alone. The full-rows sentence is typed twice and says to add a row when six is the most.

## The change
**1. One planner says where a save lands** (`eventPlan`; nothing else decides it, so the line, the green words and Save cannot part).
- **Its own event:** the bar over `date`, else the word on `date`; for a run opened whole from the Events list, each day from `date` to the new `runTo`. A new event from the list (`fresh: true`) has none, and its `line` is not read.
- **In the way,** on the row asked for, on the days from `from` to `to`, its own left out: each other bar, and each day's word. A run of one word on next-door days is one event.
- **The same event is not in the way:** the same name (`defKey`) and the same kind (its own, else its preset's). A day's word: written over, as today. A bar wholly inside the dates: a repeat leaves it, a new bar takes it in. A bar that reaches outside the dates IS in the way: taking it in would lose its other days.
- **Nothing in the way:** the row asked for, written as today.
- **Something in the way:** the first free row from the top (`freeEventLine`), all its days. What the save would have written over of its own event goes from the old row (the whole bar; a day's word or a run's days inside the new dates). Every other event stays, the same event on another day too.
- **No row free:** refused, reason `full`, nothing written. `rowsFull()` gives the sentence for both forms: today's under six rows, D4951's at `MAX_EVENT_ROWS`.
- **An empty word is a delete** (`EventsSheet.tsx`, `del`): it stays on its row, never moves and is never refused as full.
- "Those dates already carry a merged event on this line." can no longer be met from the window and goes; `addEventBand` keeps its own refusal.
- One command, so one Undo.

**2. `eventLanding(draft)`** returns the planner's row, its days, whether the event moves, and what is in the way (name, first and last day in the dates picked), or null where Save would refuse. `eventDays` reads the same plan. `saveEvent` still answers `{ ok: true }`.

**3. The window** (`leavewar/ui/EventSheet.tsx`). `place()` no longer finds a row. The amber line is the first thing in `.evsaid`, over the green words, and is part of what `useEventFoot` measures. It shows once the event has a name, as the green words do. Words:
- one: `“Off day” is already on 16 Dec, so Save puts this event on the Event 2 row.` · two: `“Off day” is already on 15 Dec and “PH” on 17 Dec, so …` · three or more: `Other events are already on 4 of these days, so …` (days counted, not events).
- `Save moves this event to the Event 2 row.` where the event already stands there and leaves its old row.
- No line for a new event from the list: no row was tapped.
- Dates by `engine/compactspan.ts`. `onSaved` gets the landing's row, so the Events list rings the right one.

**4. Colour** (`eventsheet.css`): `.bidsheet .evsaid > .note.warn` 12.5px, 700, `#FF7A84`. It must win over `.bidsheet .note.warn` in `bidpicker.css`, which wins today: measured on the built page, not read. The amber line as drawn.

**5. Move** (`moveEventProblem`): a bar landing on a day's word of that row, outside its own old days, is `overlap`. The grid says today's words.

**6. Records in the same change:** `ui-contracts.md` (the skipped days, the refused bar), `feature-impact.md` if a new flow, `find-your-way.md` if a route changes, `file-map.md` for the two test files.

## Tests that now expect something else, each by D4950
- `eventshort-store.test.ts`: any case of a refused bar over a bar, or a repeat that skips. `ui/eventsheet-outofdate.test.tsx`: "at every place, the days named are exactly those a Save there writes" reads the row tapped; it must read the row landed on.
- `ui/eventslist.test.tsx` 97 (two rows, today's words) stays as it is.

## Nearby cases for the readers to attack
Two bars and a word on one row; a run shortened, or moved off its first day; a one-day event opened and ranged to days that leave its own day out (today the old day stays: kept); "This day" on a bar; the same name under another kind; a renamed preset; a leave period's first and last day; a row taken away by Undo under the open window; the squadron in view changed; Undo then Redo; a public holiday on two rows counted once by OIL, leave charging and the calendars (`sync.ts`), and removed from one of them.

## Readings (the agent's; the first four, and the drag above, go in the closing report)
1. A same-named bar that reaches outside the dates picked is in the way. 2. The line names only the days inside the dates picked. 3. No amber line before the event has a name. 4. "Moves" is said only when the old place is left. The rest were told to him on the page.

## Steps
1 tests red (sent to GitHub) → 2 this plan read by Astra and by a fresh Opus, blind → 3 build → 4 pull request, the full check → 5 the walk, FULL, scenarios by Astra and a fresh Opus, first because the amber line is a mark in a new place (D4692) → 6 two Astras and one Opus on the code, and a fresh walk of what their fixes touch → 7 his look → his "merge live".
