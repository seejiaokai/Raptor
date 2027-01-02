Cleared: V-d1e1ede4 by helper a5ec101b9080ee75b, 215 lines of its files written before
Build: claude/event-window-asks-730
# [EVENT-WINDOW-ASKS] The plan's second part: a waiting move keeps to its own event, and the small files parts 1 to 3 reached (chat 735, 2 Jan 27)

Files it changes: raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/state/store.ts, raptor-port/src/leavewar/ui/EventSheet.tsx, raptor-port/src/leavewar/ui/eventmovewords.ts, raptor-port/src/leavewar/ui/Sheet.tsx, raptor-port/src/leavewar/ui/EventsSheet.tsx, raptor-port/src/leavewar/ui/sheetask.ts, raptor-port/src/leavewar/ui/sheetcount.ts, raptor-port/src/ui/sheetfocus.ts, raptor-port/src/ui/SquadronMenu.tsx, raptor-port/scripts/docsize.mjs

Beside `2027-01-02-event-window-asks-plan.md` (cleared, V-15258770), which stands. HIGH risk: an event moved can be a public holiday, which decides OIL and leave. Part A is to build; part B is built, and written here because that plan did not name its files.

## Part A: a waiting move takes another event put in its place (to build, tests first)

**The fault, shown in two failing tests** (`D:/raptor-work/735/work/p3/eventwindow-move-other.test.tsx`; older than this job). On the Leave War, "Move…" pressed on Camp, 14 Jul. With the bar "Tap a day to move this event" up, ⚙ → Calendar… → Holidays: Camp deleted, Visit added on 14 Jul. Then 22 Jul tapped: Visit moves. The same after "Save and move". The waiting move holds its row and days, never which event.

**What his rulings say.** D4993: "Save and move" saves, then he picks the day, and the move is of the event he pressed "Move…" on. D4990 and D4991: the event window closes where his own change reached the events behind it, lest it act on another one. A move already ends at Undo.

**The cure.** The waiting move remembers what was picked: its row, its one day or its bar's two ends, and its name as stored. Where that no longer stands there, the move ends as it ends at Undo today: the bar goes and nothing moves. One test of it, asked both as the bar is drawn and as the day is tapped, so no road slips past. Nothing new to see, no new words.
- After "Save and move" what is remembered is what was SAVED.
- A kind or letters changed meanwhile, by a preset too, is still that event: it moves, as it now is.
- An event of the same name put back on the same row and days is the same to a person: it may move.
- An unrelated holiday, event or leave bid ends nothing.
- Not chosen: ending the move at the signal of D4991 (`eventsEpoch`). Only the Calendar's holidays and his Undo move it, so an event taken away by the Events list's ✕ would slip past, and an unrelated holiday would end the move for nothing.

**Nearby cases, each a test before the code,** with "Move…" untouched and after "Save and move": the Calendar's Delete; its dates or its name changed; deleted and another put in its place; an import · the Events list's ✕ twice, then its note's Undo; ＋ Event on the same day; the pencil on the picked event · "Edit presets": renamed, removed, its kind changed · the Event rows lessened · Undo, Redo · another period, squadron, page, the member view · what must go on: an unrelated holiday saved, an unrelated event added or removed, a leave bid, the OIL list over the move. A road that cannot be walked with the bar up is said so.

## Part B: built, in the files the first plan did not name

- **The Events list comes back in the event window's place** (`Sheet.tsx` `after`, `EventsSheet.tsx`, `sheetfocus.ts` `useTurn`). Opened from that list, the event window closing by itself brought the list up over the Calendar and the holiday form in front of it, and gave it the next Escape; at Undo (D4990) the same. Now it takes the place the event window had. Where that window was in front, the list is, as before.
- **One test of "its page is not shown"** (`sheetfocus.ts` `pageShown`, taken out of `inSight`), for the first plan's part 2, point 5.
- **After Keep editing at a squadron pick from another page** the keys go to the squadron button (`SquadronMenu.tsx`): the row they were on goes with the list.
- **The "Move…" card's words** in a file of their own (`eventmovewords.ts`), from `../../mock/2027-01-02-event-window-move-card-2/words.md`, letter for letter.
- **Comments brought up to date** for the one-change question (`sheetask.ts`, `sheetcount.ts`). Size limits of the rulings pages (`docsize.mjs`, D3601).

## Checks
Within the job's one FULL check: the walk's c5 and a3 (`../../handpass/2027-01-02-event-window-asks.md`), then the code reads. Break tests: the check taken out at the landing, and at the bar.
