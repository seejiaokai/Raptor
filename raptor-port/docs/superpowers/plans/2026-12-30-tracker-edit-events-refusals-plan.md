# [TRK-EVENTS-LIST-UNCHECKED]: one rule for what a readable chart is, asked at every door a chart comes in by

30 Dec 26, chat 668. First written by Opus as a longer list of refusals in Edit events; read by Astra (STOP, the design) and a fresh Opus (four things to settle), each claim run by the host and true; redesigned by a fresh Fable (D4340), whose code and tests ran on its own copy. High risk: saved data. Tier: FULL, two walkers. Fixed on its own: it harms people now (D490). Nothing new on screen: Edit events refuses in the one line that window already says (D1625).

## 1. The fault, and its cause
Three doors let a chart's list of events in: Edit events (`saveSylText`), Import (`checkCharts`) and a stored chart being opened (`sylSource`). Each has its own partial test or none, while the drawing, the grading and the windows assume one shape. So today (each run on today's code):
- Edit events: `"prereqs":["ST-01"]` typed as `"prereqs":"ST-01"` is taken, and the whole app is blank from then on. Edit events cannot be reached to mend it.
- Import: a file whose event has no `prereqs`, or `null`, is taken, and the app is blank at each opening.
- Edit events takes a prerequisite `"constructor"` (the drawing breaks); a label typed as `{}` (Find blanks the app) or as a number (Edit poke-ball's Save does nothing); one code twice (one shared mark); a circle; and a code with its quotes taken off that the browser respells (`1.10` → `1.1`), whose marks then go.
- Two codes that differ only by a carriage return and a line feed share one ball's presses.

## 2. The rule, said once
In `raptor-port/src/tracker/app/fileFormat.js`: `eventFault` (one event), `chartFault` (the list), `openable` (a stored chart put right), `respeltNumbers` (bare numbers the browser gives back otherwise than typed). A sound chart is a list of records, each with a code: text, not empty, not one of the 12 words every browser table already carries (`constructor`, `toString`…); `prereqs` a list of codes, left out or `null` meaning none; `label` text if given; `type`, `num` and `seq` plain values; no code twice; no event waiting for itself, alone or round a circle. A prerequisite naming no event on the chart is sound, as today.

| Door | Refused | Put right without a word | Taken as it came |
|---|---|---|---|
| **Edit events** | Before anything changes: every fault of the rule, an event with no type, a respelt bare number as a code or a prerequisite, a code deleted and not saved (as today). The chart, the store, ✓ Save changes, both Undo lists and the window with its text stay | A bare number kept as typed becomes text, for a code, a prerequisite (D124) and a label; `prereqs` left out, `null`, `""`, `false` or `0` is none, as today | nothing else |
| **Import** | As today: no code, prerequisites that are no list of text, a circle; and now the 12 words. The file's own sentences | Nothing: a file is stored byte for byte as now | `prereqs` left out or `null`; a label or number typed as a list or a record; one code twice: refusing would lose him the backup |
| **A stored chart opened** | Never: the app must open so the chart can be mended | In the copy in hand only, the store unwritten until he saves: `prereqs` missing is none, one code without brackets is a list of it, a number for a label is its text. Left out: a record with no usable code, a prerequisite that is no code, a label or number that is a list or a record | One code twice, a circle, an own prerequisite: drawn as today; Edit events refuses each Save until mended |

And `escapeId` writes a carriage return as `&#13;`, so each ball keeps its own code.

**Order in Edit events:** event by event down the list (its shape, its type, a code met earlier, itself), then a circle, then the code deleted and not saved. The first is told.

**The words:** every fault of the rule is told in the line this window already says, "Event 0 needs id and type", with the place of the event at fault, counted from 0 as today; a code deleted and not saved keeps its own sentence. The line is untrue for most of these faults. That is the cost of building before he has seen new words, and it is far less than a blank app. **Clearer sentences, each naming the event, are drawn in this window and put to him** (D1625, D2404), and go in only on his answer; the page he has shows the first of them.

## 3. The code
Opus builds it from Fable's design (D4340), its tried code the reference: `raptor-port/docs/superpowers/briefs/2026-12-30-trk-events-redesign.diff.txt`, 116 lines added and 8 taken out in `core.js` and `fileFormat.js`, most of them comment. One change from it: the reference gives a code twice, an own prerequisite and a circle sentences of other windows; the build says the window's own line for every fault, and `chartFault` gives a circle a place too, the first event of the circle. Its tests' expected words follow.

## 4. Tests
**Added** (in the same diff): `trk-chart-sound.test.ts` (the rule alone, 4,000 random lists), `trk-events-list.test.ts` (37 refusals, each with ✓ unlit and again with ✓ lit and a step in Undo and in Redo; the readers' cases; Import; stored charts opened and mended with the marks kept; random lists, files and stored charts through the doors), `trk-events-list-app.test.tsx` (the windows themselves), and their random-list maker `src/test-support/trk-chart-random.ts`. On today's code: 60 of 60, 16 of 19 and 1 of 1 fail; the 3 that pass hold today's behaviour.
**Break tests:** 26 pieces of the rule taken out one at a time, a test failing each time (Fable's run; the host runs them again after the build).
**As written, none turned round:** every Tracker test and the `msq-guard` tests that open it. 56 files passed on the copy; `msq-guard-drops` ran past the time limit there and is run whole at the build.
**Then GitHub's full check:** the type check and build, the code check, the browser tests, the Tracker's own browser suite, the speed check.

## 5. Left as they are, and why
- **One code twice already stored:** stored data only (D56); Edit events asks for it to be mended at the next Save there.
- **One code twice through Import:** a known fault left open, not a D56 one: a new file holding one still makes two events share one mark. Refusing the file would lose him the whole backup, so it is his to decide: filed as [TRK-IMPORT-CODE-TWICE], put to him in the morning.
- **A bare `1` in a list that also holds `1.0`** is refused: the rule reads the text, not the place. Quotes cure it.
- **A stored event named one of the 12 words** is left off the chart when opened; its marks stay stored. Such a chart cannot be drawn at all today.
- A code holding a NUL character, `"` or `\`, and a chain of 3,000 events: nobody types them.
- The check for people who have left reads stored charts as they stand; it draws nothing.
- Apart, filed: [TRK-DRAFT-MARK-STAYS]. [TRK-EVENT-NAMES] stands where its own item says; the line fix ([TRK-LINE-LOSES-LINK], on `claude/nostalgic-tu-23cd72`) adds its sentence to this same place and brings this in first.

## 6. Order
Checked by a fresh helper (`plan-gate.mjs check`). Build; its tests and the break tests. Pull request. Roll-call and door check; the host presses the main route once. Scenarios by Astra and a fresh Opus, blind. The code read, two Astra and one Opus (D4341), before the walk: nothing new to press and no new screen (D4692). Fixes. The walk sized after them, two Opus walkers; what a fix touches is read and walked again. `raptor-port/docs/ui-contracts.md`, `raptor-port/docs/data-schema.md` where it says what a stored chart's event holds, and `raptor-port/docs/file-map.md` in the same change. No merge without his "merge live".

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/trk-chart-sound.test.ts, raptor-port/src/tracker/trk-events-list.test.ts, raptor-port/src/tracker/trk-events-list-app.test.tsx, raptor-port/src/test-support/trk-chart-random.ts, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/file-map.md
