# An event saved over another keeps both: the build plan ([EVENT-WINDOW-LEADS] 27, 28, 42)

Chat 714, 1 Jan 27. Risk: HIGH (a public holiday decides OIL; saved data). Rulings: D4950, D4951 (open both full rows); beside them D4747, D4740, D1500, D21, D643 to D645.
Drawings of record: `raptor-port/docs/mock/2026-12-31-event-over-event/` and `2026-12-31-event-six-rows/`. Everything he was told: `../briefs/2026-12-29-holiday-pages-his-answers.md`.
Tests written first, failing on the app as it is: `src/leavewar/eventover-store.test.ts`, `src/leavewar/ui/eventover.test.tsx`.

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

## Readings (the agent's; the first four go in the closing report)
1. A same-named bar that reaches outside the dates picked is in the way. 2. The line names only the days inside the dates picked. 3. No amber line before the event has a name. 4. "Moves" is said only when the old place is left. The rest were told to him on the page.

## Steps
1 tests red (sent to GitHub) → 2 this plan read by Astra and by a fresh Opus, blind → 3 build → 4 pull request, the full check → 5 two Astras and one Opus on the code → 6 the walk, FULL, scenarios by Astra and a fresh Opus → 7 his look → his "merge live".
