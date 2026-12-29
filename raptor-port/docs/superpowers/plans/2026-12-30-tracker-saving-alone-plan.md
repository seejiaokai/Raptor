# [TRK-LINE-LOSES-LINK]: the saving alone — a chart's edits are saved together or not at all, lines linking as today

30 Dec 26, written by Opus (chat 668). His go for this half: D4677 ("if it fails, only the saving fault is fixed now and lines link as today"). Three designs of the linking failed their reads; none of any of them is built here. Tier FULL, high risk (saved data). No app code is changed yet. **Read once, 30 Dec 26, by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/668/readers/alone-astra-report.md`, `alone-opus-report.md`): its shape held; nineteen finds, none a wrong design, each met here and marked ("Astra 4", "Opus 1"), but Astra 5, left with its reason (§8). The mends were read by a fresh one of each ("mend 1", "mend O1"). Which prerequisites ↺ Reset takes out was then caught wrong a fourth time, by the plan check, so that one piece was redesigned by a fresh Fable (D4340; `reset-fable-report.md`): §4 and `resetChart` are its. NOT TO BE BUILT until this version is cleared and he has answered §5's page.**

**This plan stands alone.** It takes from the old plan, `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md` ("the old plan"), only the sections §2 names, with the changes written there. Nothing is taken from `2026-12-29-tracker-line-saving-plan.md` or from any linking design: no `flow`, `facts`, `relink`, `keepStraight`, `importChart`, `keeper.js`, `keep`, `settle`, `left`, `notHis`.

## 1. The fault, and what is not touched
The old plan's §1 and first list of §1a: one working object holds two kinds of fact under two save rules, and one writer, `saveLayout`, stores all of it at every edit. A chart left without ✓ Save changes comes back with the line and without its prerequisite.

**Linking stays word for word,** but for one thing: a prerequisite he takes out by hand is no line's any more, so one he types back is his and stays when a line goes (today the line takes it; mend O8). For the rest, `deriveLineLinks`, `lineFlow`, `lineComponents`, `lineCoveredPairs`, `DERIVED`, `wouldCycle` are not changed, and run after the same four line edits as today (a line drawn, deleted, turned, an end moved) and after nothing else. So what D4673, D4674, D4677 and D4678 ask of joined lines, and every case where today's linking reaches a prerequisite nobody touched, waits for step two (D4676), the ticking. What is new is that it is never silent: the hint names each prerequisite a line edit linked and unlinked, wherever on the chart.

## 2. What is built
All in `raptor-port/src/tracker/app/core.js` unless said (one check in `fileFormat.js`). The code at the end was run; it is built as it stands, with its names.

**The rule.** The SAVED chart is the two stored records. The DRAFT is what is in memory. A chart edit changes the draft alone and is one Undo step. Exactly two things write the layout record of the chart on screen: a finished ball move (or its Undo), the places of the balls it names only; and ✓ Save changes, the whole draft with the event list in one command. Drawing changes neither.

| Old plan | Taken, and changed so |
|---|---|
| §2 "The rule, in one place" | its last two sentences go; the rule above stands |
| A0, the writers | whole. Its Import row: the file's layout as the file has it, `__derived` with it; no layout in the file writes none, as today (the app's own files always bring one). **A file in which a chart's layout is there and is not a record is not opened:** `checkCharts` (`fileFormat.js`) asks `isPlainObject` of each chart's, with the reader's own words, "The chart positions in that file are damaged, so it has not been opened.", before anything is written (Astra 2) |
| A1 | where the loader is called, and that `loadLineDefaults` and `loadEdgeMeta`'s shipped fallback go. The function is `effectiveLayout(stored, base)` at the end, `base` = `baseOf(id)`: `__derived` is kept as stored, never emptied. A copy or a chart someone made has no base |
| A2 | `textOf`, `draftSnap`, `applyDraft`, `keepPicks`, `clearPicks`; `left` is nowhere. `setDraft` at the end is the bare swap, for `editChart`'s own two looks at a chart; **`applyDraft` is `setDraft` and then `selEdge = null; keepPicks()`**, for every putting back (Astra 8, Opus 2) |
| A3 | only its last block, "Drawing never changes the chart", its first four bullets, all four (Astra 4, Opus 2): `linePts` loses its write-back; `computeFlow` keeps `_b` in a local map, not on the events; `snapStraight` works on `linePts(A)` and `linePts(B)` and writes `B.pts` only if it changed something; `.lvert` and `.lend` start from `linePts(L)` and write `L.pts` at the first movement (`.linehandle` is an ordinary arrow's bend, `edgeMeta.mid`, as today: mend 6). While `.lvert` is dragged, the held square is set to the pointer after each `refreshLine(id)`, as `.lend` does: the drawn line gains corners, so its number is another corner's (mend O5). Else a bend's square, numbered off the drawn line, moves another corner of the stored one. A line's `pts` are written by nothing but those handles, the raw changes of §3, `snapStraight`, `freeEnds` and `holdEnds` |
| A4 | replaced by §3 |
| A5, a ball's place | whole, and one more: a move that ends with every ball where it began (carried on into a corner it already stands in) is put back like a refused one, saying nothing (Astra 6). **Both put their step back as `.linehandle`'s cancel does today:** the lists as they were are noted at the press; if the move's step is still the newest, both lists are those again, a full list's oldest step with them; if something else was done meanwhile (a pace set with the mouse while a finger holds a ball), only the move's own step is taken out and the other stands (mend 1) |
| A6, the history | whole, without `left` |
| A7, ✓ Save changes | whole, without `left`; every phrase that empties `__derived` or rebuilds it at the end goes: it is stored as the draft has it |
| A8, a refused command | whole |
| A9 | `savedLayoutFor`, `draftLayoutCopy`, `placeAll`. Not its Import, `fit`, `__derived` or file-reader parts |
| A10, ↺ Reset | replaced by §4 |
| A11, "Revert edits only" | whole. Its sentence "where a ball stands never says which way a line runs" is untrue with today's linking and goes: the next line edit after a revert reads the moved balls, as today (Astra 9) |
| A12, a press in the hand | whole |
| A13 | the table, its Import row as A0's above |
| A14, what goes | `saveLayout`, `loadLineDefaults`, `loadEdgeMeta`'s fallback, `snapshotLayout`, `layoutSnapshotFor`'s mix, `linePts`' write-back, `applyHistData`'s write, `lastPush`, `chartStepIsNoop`, `dropRefusedStep`, `firstFinger.save`, `pushUndo`. **Not** `lineFlow`, `lineComponents`, `deriveLineLinks`, `DERIVED`, nor any editor's own clean-up |
| A3's keeper, A15, §3a, §8 to §11 | nothing |

## 3. The one way a chart edit happens
`editChart(kind, change, before)`, at the end. In order: where no `before` is given and a drag is LIVE (`liveGestures.size`, never else: the pinch's picture must stand, D134), that press ends first (`cancelGestures`); the picture; the raw change; for the four line edits `deriveLineLinks()`; for every other edit, a claim whose prerequisite has just left the list ends, so one he takes out by hand and types back is his (Astra 1); nothing changed, no step and nothing lit; else one step, `markDirty()`, `keepPicks()`. Whatever throws puts the chart back; the step comes last, so nothing can throw after it and leave it behind (Astra 3, mend 10). It never refuses and never stores. The caller redraws, says its hint and sets its picks after the call; inside `change` every line and event is found again by its id. In the app the three together are `pushStep({ ...before }); markDirty(); keepPicks()`, `pushStep` being `pushChartStep` without `lastPush`; the counter in the code is the bench's.

It returns pairs as keys: `made` and `gone`, the list after against the list before, whole chart; `skipped`, a pair the drawing shows since this edit and the list has not, because it would loop.

| Editor | Kind | Its raw change |
|---|---|---|
| `finishLine` | drawLine | push the line |
| `deleteLine` | delLine | `freeEnds` for what rested on it, then remove it |
| `.lend` lift | moveEnd | `L.pts` and `L[key]`, as today |
| `arrowClick`, a drawn line | turn | `L.arrow` to the next state, as today |
| `arrowClick` on an ordinary arrow, `insertBend`, `applyEndSnap` on the same event, `.lvert` and `.linehandle` lift | bend | as today |
| `applyEndSnap` to another event | listEdit | as today, its refusals in front |
| `.edgehit` with Delete | delLink | as today |
| `connectClick`, `addModule` | addLink, addEvent | as today, refusals in front; Connect's source or target gone from the chart: the pick is dropped, nothing added |
| `saveEdit` | listEdit | as today; the crew and the note stay outside `change` and save themselves as today, also when the chart edit compares equal |
| `saveSylText` | listEdit | `holdEnds` for the events the typed list has lost, while they are still on the chart; their own places go too (`delete layout[id]`; else an event given that code later stands there: mend 3); then as today. Else every line that met one jumps (Opus 1). A prerequisite list that is not a list of names is refused before anything changes, in the window, by the event's name, beside today's "needs id and type" (§5's words; Astra 3) |
| `deleteEvents` | delEvent | as today, but its loosening of line ends is `freeEnds`, called first, before an event leaves `SYL` (the drawn lines route round the events) |
| `setFont`, `mergeClick` | font, merge | as today, `snapStraight` within the change |
| ↺ Reset | reset | §4 |

- **The handles** (`.lend`, `.lvert`, `.linehandle`, the arrow's end) take `before = draftSnap()` as their first statement and hand it in at the lift. Their cancel is `applyDraft(before); renderBoard()`.
- **`freeEnds`** writes a line about to lose an end where it is drawn now; else, with drawing read only, it would jump to where it was last stored.
- **A drag hears its own pointer only** (mend 2): a ball's and a group's `onDrag` and `endDrag`, with their edge scrolling and cancel, ask the pointer's id as the four handles do today. Else the second hand, refused below, still moves and drops the first one's ball.
- **One drag of the chart at a time.** A handle, an event or a group is not taken hold of while another press on the chart is live (`liveGestures.size`), and a touch that lands while a press is live and no finger is down (`liveGestures.size && !pts.size`: a mouse holds an event, a group, an end or a square) does nothing at all, nor does a mouse press while a finger holds something (refused before the fingers are cleared: mend 2), refused before `pts.set` and before the board takes its picture for a pinch (`holdFirstFinger`) (Opus 3): else a second press takes its `before` with the first one's end loose, and its Undo step holds the half. A second finger on the free board is a pinch as today (D134); the old plan's A4 bullet on the pinch stands. So that a lift that never comes cannot freeze the chart (Opus 8), `setTool` and `selectAllClick` begin with `cancelGestures`, as Done does, and a new first touch (`isPrimary`) first ends any press begun by a touch, with `cancelGestures()`: what it held is put back, as `setTool` does. **Listed among the fingers or not:** each press notes its pointer's kind when it begins, as a lift that goes to a square already redrawn takes the finger off the list and leaves the press live (check2 5). Only then is the refusal above asked, which so concerns a mouse's press alone (check 6).
- **One thing is picked at a time:** the old plan's A4 bullet `pick({ line, edge, balls })`, its exceptions with it. `arrowClick` notes what is picked, empties the hand, picks it again if it is still there (`applyDraft` lets go of an ordinary arrow), then takes `before`. **Delete, by its button and by its key, empties the hand before it asks** (mend 6): `deleteEvents` begins with `cancelGestures`.

**What the person is told.** After a line edit, a deletion too, and after a Reset ("Brought back", "Now a plain arrow", "not brought back"), one order, in this one place (mend O9). After a line edit, each part only where it is so: the press's own words; "Linked …"; "Unlinked …"; "Not linked, as it would create a loop: …". Where something was linked the own words are the short ones, "Line drawn.", "End connected.", "End left loose.": never "nothing linked yet" beside "Linked …" (Opus 4). Undo, Redo and another chart take the hint down. The words are §5's. The other edits say what they say today. A hint with one of the new parts, a Reset's too, stays six seconds and is never cut: on the short screen (`.foldhint`) it wraps while it stands.

## 4. ↺ Reset layout (D4672)
`cancelGestures()`; the question; after the answer `resetChart(base)`, at the end, one edit and so one Undo step. Nothing is stored before ✓ Save changes.

**The rule: Reset takes no prerequisite out, and never asks who made one.** It moves the events, deletes the lines a person drew, puts the app's own lines back, and adds back what the app's own drawing stands for. So after a Reset no event can be planned earlier than before it, which is D4672's reason. Who made a prerequisite cannot be told from a drawing of joined lines (one line gives the earlier event, another the later one), and four versions that tried each lost something he had drawn; this one does not try.

1. **Every chart:** every event is back on the map's place. On a chart the app ships its own place goes, but one that is already the map's stays written; on a copy, or a chart that borrows a shipped map, each event's place on that map is written out, as the loader's repair would (Astra 7, Opus 6); on any other the places go. An event he added goes to the automatic place, as today. Letter sizes are the chart's own on a chart the app ships; on a copy, or a chart someone made, all go to the usual size, as today; bends and arrow-with-arrow crossings stay; every prerequisite stays.
2. **A copy, or a chart someone made:** every line goes, `__derived` is empty.
3. **A chart the app ships:** the lines are the shipped ones, an end on an event no longer there loose.
   - **The app's own drawing is read once, the app's way** (`shippedDrawing`): with the app's own events, places and bends, never with an event he moved or an arrow he bent (mend O1). It gives the prerequisites the drawing stands for, of the events still on the chart, and, for each line that stands for one prerequisite by itself (each end on an event, or on an arrow, read as that arrow's event; no line resting on it), that prerequisite (mend O4).
   - **What comes back:** each of those prerequisites that the list lacks, also where its line can no longer show it (a plain arrow then). One that would close a circle is not brought back and is named (`off`); a line that stands for that one alone stays off.
   - **What goes: nothing.** Not what a line he drew had made, not what an app line had made while it was turned round, put on another event, bent, or read the other way because an event had been moved past it.
   - **What stays:** every prerequisite on the list. One that a line had made and no line shows any more is a plain arrow, no line's, and is named (`nowPlain`): his to take off by hand (D4672: "a prerequisite he does not want he takes off by hand").
4. `__derived` is then the pairs the lines show and a line had made, or Reset brought back and the app lists as a line's. One typed by hand does not become a line's.
5. An event that needs exactly what the shipped one needs takes the shipped order, so the chart does not go on reading "✎ edited".

A second Reset, or one on a chart the app ships that nobody changed, changes nothing and lights nothing. An app's own that was named as not brought back comes back at the next Reset after he has taken off what stood in its way, its line with it (run: the chart is then the shipped one to the letter).

**His one question (§5):** built as recommended. Should he choose B, its few lines are in `D:/raptor-work/668/reset-redesign/alone.js` behind `OPPOSITE_GIVES_WAY`, run with the same tests; they are put in then, and this section says so.

## 5. What a person newly meets
**Drawn for him before it is built (D1625), on a phone and a computer; read first by a fresh Opus:**
1. **Reset's question on a chart the app ships.** Its first line stays, "Reset this syllabus back to the course-map layout?", then: no line added, "This puts every box back where the map has it."; one, "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay."; more, "… AND deletes the 3 lines added to this chart. Any prerequisites they created stay." Then: "The chart’s own drawn lines come back as they were first drawn, with the prerequisites they stand for, where that is still possible. Prerequisite arrows stay as they are now. No prerequisite is taken out." (Most of a chart's prerequisites are arrows the chart draws by itself, 207 of 2026's 285; Reset does not bring those back: check2 3.) "Added" counts the lines whose id is in no shipped line of that chart. On a copy or a chart someone made, today's question.
2. **After a Reset,** only where it is so, in this order: "Brought back by Reset: ST-02 → ACG-02." (which may be one he had taken out by hand, Opus 7); "Now a plain arrow: ACG-01 → ST-02." (more: "Now plain arrows: …"), on a chart the app ships only; "Prerequisite not brought back, as it would create a loop: OPS-04 → T-05." (more: "Prerequisites not brought back, as they would create a loop: …").
3. **After a line edit:** "Unlinked ACG-05 → ACG-07." after "Linked …". A line deleted: "Line deleted.": today's "any prerequisites it created are removed with it" is untrue where another line still shows it. An end moved: "End connected." or "End left loose.", always without today's "nothing linked yet", which is untrue where the rest of the drawing still links it (mend 8). Arrow with no arrowhead left: "No arrowhead on this line." in place of "No arrow — using the direction it was drawn in.", which is untrue for a line drawn upward (Opus 9). A line drawn that links nothing new, both ends joined: "Line drawn."; with an end loose, today's words. "Not linked, as it would create a loop: AVI-06 → T-02."
4. The short screen's hint, wrapped.
5. **Edit events,** a prerequisite list that is not one: "ACG-07 needs its prerequisites as a list of event names.", where today's "Event 3 needs id and type" shows (mend O10).

**The one question for him on that page** (it replaces the two; D4672's full row keeps it open), with what a deleted event does shown beside it:

*When it happens:* on chart 2026 someone turned the app's arrow OPS-04 → T-05 round, so OPS-04 needs T-05, and later presses ↺ Reset layout. The app's own arrow and the turned one cannot both stand: together they are a circle.
- **A, recommended, built so: what is on the chart stays.** The note says "Now a plain arrow: T-05 → OPS-04. Prerequisite not brought back, as it would create a loop: OPS-04 → T-05." The app's line stays off: this sets aside his 1A (the app's own lines come back) for that one line, until he deletes the plain arrow and presses Reset again; then the app's line and its prerequisite are back (check2 2).
- **B: the app's own wins.** The note says "Taken out by Reset: T-05 → OPS-04." and "Brought back by Reset: OPS-04 → T-05." The same where the opposite came from a line he drew himself (the app's arrow deleted, his own drawn from T-05 to OPS-04); one he typed in the event's window always stays.

Why A: Reset then has one rule with no exception, so nothing he made is ever taken out by it and no event can be planned earlier after a Reset than before. B takes out what the turned app line had made and, where the opposite came from a line he drew himself, that too, which goes against his 2A. How often the two answers differ (each app line turned round once, then Reset, run): only where the exact opposite of one of the app's own is on the chart: for one app line of 82 on 2026 and one of 81 on Tx 2026, four of 93 on 2024, none of 69 on A/G - A/A.
**Built so unless he says no** (these were question 2 and the second half of question 1; D4672's row: "to be put to him, not settled"):
- One press of Arrow on an app line, then Reset, leaves extra prerequisites on about three lines in four: 63 of 82 on 2026 (77 in all), 66 of 93 on 2024 (81), 62 of 81 on Tx 2026 (76), 58 of 69 on A/G - A/A 2026 (77). He deletes each by hand, or presses Undo instead of Reset (check2 4).
- Whatever else an app line made while it was turned round, put on another event or read the other way stays too, each a plain arrow named in the note. Reset cannot tell which line made a prerequisite once lines are joined, so it takes none out.
- The app's line ST-02 → (ACG-01 → ACG-02) turned round, then Reset: "Brought back by Reset: ST-02 → ACG-02." and "Now a plain arrow: ACG-01 → ST-02." (the plan before this took ACG-01 → ST-02 out).
- AVI-02 moved 31 down, any line drawn, then Reset: AVI-02 → IAT-01 and AVI-02 → AVI-05 are brought back; AVI-03 → AVI-02 and AVI-04 → AVI-02 stay, plain arrows now, his to delete (before: taken out).
- The start of the app's line OPS-04 → T-05 put on T-02, then Reset: T-05 needs OPS-04 again and still needs T-02 (as before).
- The app's OPS-02 line turned, his own line drawn from T-04 to OPS-03's line, then Reset: T-04 → OPS-02 and OPS-03 → OPS-02 both stay (before: both taken out, the reader's first find).

**On his answer D4672's full row is put right:** it says now that what a turned or moved app line had made is taken out.

**Told to him, with nothing to draw:** lines, bends, merges, letter sizes, ↺ Reset and the Undo of each wait for ✓ Save changes with the prerequisites; a moved event goes on saving itself, and the Undo of its move no longer lights ✓ Save changes; only an edit that changes something lights it or makes an Undo step; a saved Reset is final; picking a line or an arrow lets go of what was picked before; while one end of a line is held nothing else on the chart can be taken hold of; Font, Arrow, Delete or Done pressed with the other hand puts what is held back where it was; a pick begun on one chart is dropped when another opens; a prerequisite he took out and typed back is his, and no line takes it out again; ↺ Reset takes no prerequisite out; an arrow the chart draws by itself that he took off, bent, turned or put on another event stays so after a Reset, and the note does not name it (check2 3); an event he added has no place on the app's map, so a Reset puts it on the automatic place, as today ([TRK-RESET-ADDED-EVENT]); an app line's prerequisite he took out by hand comes back at a Reset; a line keeps its shape when an event is dragged and comes back to it when the event does, where today it gathers corners, so after a drag some lines look different from today's (222 of 502 by more than 5, the reader's count); "Revert edits only" also drops the drawn lines, bends and letter sizes added on that chart (before "merge live", with the reminder to export a copy, D464).

## 6. Tests
**To pass as written:** `trk-line-link` (all 19), `trk-chart-edits` (all 48), `trk-chart-halves` but for the five named below, and of `trk-chart-keeper` "looking at a chart changes nothing", "what is picked, once it is gone", "D4672" but for "an app line turned round comes back the way the app drew it, its prerequisite the right way" (check2 1), and of "an edit takes only the prerequisites it names" its first, fourth and last cases ("one prerequisite taken out in the event's window", "the same move, then the letter size", "the same move, then an event added"), which no linking stands in the way of (Astra 10, Opus 5). The two `trk-chart-halves` cases on a Reset ("undone: exactly as it was", "saved: opened again") get a real saved change first, else a Reset that changes nothing passes them empty (mend 9). Each is run against the build; one that still fails is read, never weakened.

**Parked with step two, by name (their linking is not built here):** `trk-chart-halves`, "find 4", its five cases (of "the event taken out in Edit events" the part on the event's stored place is kept, as a case of its own); `trk-chart-keeper`, "an edit takes only the prerequisites it names", its second, third, fifth, sixth and seventh cases (the seventh, an event taken out in Edit events with its name left in others' lists, belongs to [TRK-EVENTS-LIST-UNCHECKED]). They are moved whole to `raptor-port/docs/superpowers/briefs/2026-12-30-trk-line-step-two-tests/`, never skipped or changed. `trk-chart-strays` leaves with its own three jobs.

**One that turns round only by his answer A (D4503, check2 1):** `trk-chart-keeper`, D4672, "an app line turned round comes back the way the app drew it, its prerequisite the right way". It expected OPS-04 → T-05 and its line back, the list as shipped. With A it expects T-05 → OPS-04 kept, a plain arrow, that line off, both named; then the plain arrow deleted and Reset again: the shipped chart. With B it passes as written.

**Existing tests that turn round (D4503), each told to him:** the seven rows of the old plan's first table in §4, for the reasons given there, but for the first Reset case of `undo-grey-words`, and the second, which both start on an untouched chart, where a Reset now makes no step: the first expects that and nothing unsaved, its point kept with a ball moved; the second is the same with a ball moved, for that reason and not the table's (Astra 10, mend O11); its case that saves after Font and Reset undoes both; its paragraphs "Likely to need a look" and "Tests that need another preparation" but for the file-format case; and any that reads words §5 changes.

**To add**, in `trk-line-saving.test.tsx` and beside those named, each seen failing with its part taken out:
1. **Linking is today's:** on each shipped chart and a copy, every line deleted and turned, and random presses with a fixed seed, against a list frozen from the old code before it is changed (`trk-line-frozen.json`), drags of an event left out (§8.2), and a prerequisite taken out and typed back by hand (mend O8).
2. **Random runs** of twenty presses on the four charts and a copy (lines, events, prerequisites, drags, Undo, Redo, ✓ Save, Reset, the chart left and opened again): what is opened again is what was last saved, but for the places of balls moved since; the draft and the store are level whenever nothing is unsaved; each edit is one step and its Undo gives the chart back to the last letter; the hint names exactly what the list gained and lost.
3. ↺ Reset, judged by the log of the presses (`judge.mjs`: who made a prerequisite is the press at which the list gained it, typed, drawn, turned, re-ended or the app's; the judge first checks that its log and the chart agree on what is a line's): nothing on the list before a Reset is missing after it, whoever made it; what Reset adds is the app's own; each of the app's own is there or named, and then truly a circle; the lines are the app's as the app drew them, one off only where it stands alone for one named; a line's is what the log says a line made and the lines show; the plain arrows named are those; places, letter sizes and his bends; the next line edit takes out nothing Reset kept; a second Reset, one step, Undo, opened again. Every case of `reset.mjs`, `branch.mjs`, `own.mjs`, `arrow.mjs`, `retype.mjs`, `ends.mjs` and `finds.mjs` (the readers' twenty-one named cases), and `resetrand.mjs`'s random ones (lines drawn onto events, lines, arrows and empty places, turned, re-ended, deleted, arrows and lines bent, events moved and deleted, prerequisites typed and taken out, all in one run); a copy, Reset, ✓ Save, another chart and back **through the real loader**, Reset: no step; a copy of Tx 2026, which borrows 2026's map; through the button one of each kind, its question, its note, its Undo and Redo, and OPS-04's line turned round, its plain arrow deleted, Reset again; ACG-06 → ACG-07, an arrow with no drawn line, taken off, then Reset: it stays off, no step, nothing said (check2 3).
4. Loose ends: an event moved 150, then deleted; a line others rest on moved with its event, then deleted; an event moved, then taken out in Edit events, its lines' ends and those on its arrows: every end stays where it was drawn, on the four charts (`ends.mjs`); a line between two events so close that it has no length, one of them taken out: its ends stay there (mend 7). An event moved, then its line's bend dragged by its square, and two such lines merged: the corner taken hold of is the one that moves.
5. The handles: both ends of one line held, by a mouse and a finger, in both lift orders, one cancelled: the second is not taken, and Undo gives the chart as it was; a mouse carrying an event, then a bend's square, a finger landing, the mouse let go, a second finger: the drop stands, stored and drawn alike; a press whose lift never comes, then a tool chosen: the next drag works; the same with the finger gone from the list and its press still live, then a new touch: it drags an event; a ball carried further into the corner it stands in, after Font and Undo: Redo is still offered; the same with the pace set by the mouse before the finger lifts: the pace and its Undo stand; a ball held by the mouse, touched by a finger that moves and lifts: only the mouse moves it; events carried, Delete, released, Cancel: they are back where they were; an ordinary arrow's square held, Arrow: that arrow's head turns; a line picked, then an arrow, Arrow: only the arrow changes.
6. The old plan's §4 tests on saving: 9, 10 (without `__derived` empty), 11, 11a, 12, 13, 14 (its delayed reads with it), 15, 16. A file with a chart whose layout is `[]` is not opened and nothing of it is written. An Edit events list with `"ACG-05"` where a list belongs: refused, the chart, the store, ✓ Save and both Undo lists as they were. The course changed while a save is reading.
7. The hints of §5, one and several, each beside what the list then holds; on the short screen, whole.
8. A source guard: no function but `storePlaces`, `persistSyl`, `loadCourseNow`'s repair, `dupSyl`, `addSyl`, `delSyl` and `applyCharts` writes a layout record, the restore of a refused command and other squadrons' arriving records (`trkWriteRecords`, `trkReloadCurrentFromMem`) and the one-time id migrations (`layoutOut`, `applyKeepJournal`) named as exceptions; `linePts`, `allRoutes`, `computeFlow` and `renderBoard` leave the chart's text unchanged.

**Break tests:** the twenty broken rules `fix9.mjs` writes (its four `z-` ones are answer B's), each caught on the bench (`breaks.mjs`); `freeEnds` without its writing (test 4), and `keepPicks`, the rollback on a throw, A5 to A9 and A11, `holdEnds`, the ended claim, a copy's places and the two refusals (a touch, a file), each taken out: its case fails.

## 7. What was run, on the charts' data only (`D:/raptor-work/668/alone/`; Reset: `D:/raptor-work/668/reset-redesign/`)
- **The same presses on today's code and on this** (`same.mjs`): 16,100, no event dragged: the list, the made list and every line's ends the same after each. With events dragged too, 13,455: one run of 673 differs (§8.2). The hint level with the list every time.
- **"The app's own" in every Reset test is what the chart's drawn lines stand for,** never an arrow the chart draws by itself.
- **Reset, the version here** (by Fable, then again by the host): `reset.mjs`, every app line turned once, twice or deleted, with each event of its drawing deleted or none, 4,623 cases; `branch.mjs`, 876 turned app lines with a line of his joined to them or showing the same pair; `own.mjs`, 1,380 lines of his within an app drawing and 792 bent arrows; `arrow.mjs`, 177 lines that cannot come back; `retype.mjs`, 292; `ends.mjs`, 688 line ends of a moved event taken out; `finds.mjs`, the readers' 21 named cases; `resetrand.mjs`, 6,476 Resets by Fable, 2,288 by the host. The host's own check, written apart from Fable's judge (`host.mjs`): 10,132 Resets after 60,817 random presses, nothing on the list before missing after, nothing added that the app does not ship, no circle, nothing of the app's missing unnamed. Linking beside today's (`same.mjs`), 36,660 presses, events moved in more than half: no difference. The text below, which is the redesign without the switch for answer B, then ran every one of these but the linking again (2,082 and 2,589 random Resets). No fault in any. The versions before it lost his prerequisites in hundreds of cases; their counts are in this file's history.
- **Never run:** the store, Undo's list, the handles, the pinch, a save in flight, the Import. The old plan's A5 to A12 were read four times and held; nobody has run them.

## 8. What could go wrong, the likeliest first
1. **The draft and the store drift apart with nothing marked unsaved** (the old plan's §10.4). Test 2, and its long case.
2. **Something leans on `L.pts` being the drawn points** once drawing is read only. Known and wanted: today a line's stored points creep when its event is dragged, so after a drag today's linking can depend on whether the chart was opened again in between; here it does not. Tests 1, 4 and the old 9.
3. **`before` taken at the wrong moment,** after a handle has loosened its line. Test 5 and the old 12.
4. **An editor's own clean-up lost or done outside its `change`.** `trk-chart-edits`.
5. **A hint too long to read:** one press can name many pairs. Test 7 and the walk.

**Left as today, on purpose:** Undo back to the saved chart leaves ✓ Save changes lit until it is pressed ("no changes to save") or the chart is left (Astra 5: putting it out there would also have to let go what waits for a chart's save, another person's place and the last squadron); a line edit can link and unlink prerequisites far from it (an event moved below its bar, one taken out by hand): now named; a line whose prerequisite was taken out by hand stays drawn; an arrow between two bars turned round changes no prerequisite, since only a line that ends on an event says which side it is on; a line with no arrowhead goes by height, though the app's words say "the direction it was drawn in"; Edit events takes a list that loops ([TRK-EDIT-EVENTS-LOOP]) or names an event that is gone ([TRK-EVENTS-LIST-UNCHECKED]); an event named with ▸, a comma or one of the six record names ([TRK-EVENT-RESERVED-NAME]).

## 9. Order
1. Read by a fresh Astra and a fresh Opus, blind to each other: done, 30 Dec 26. The mends, everything marked with a find, read once by a fresh one of each: done, the same night (`mends-astra-report.md`, `mends-opus-report.md`), what they found marked "mend". The plan check's fresh Opus then held it on Reset alone (`check-opus-report.md`); that piece redesigned by a fresh Fable (`reset-fable-report.md`), the check's finds met here (1 to 5 and 7 by the new §4, which takes nothing out; 6 in §3). A fresh Opus read that version under the plan check (`check2-opus-report.md`): the new Reset held against 4,502 random Resets of its own; six finds, all in the words, the tests or §3, met here ("check2"). This version goes back to it for those six.
2. §5's page to him, read first by a fresh Opus. Building starts on his answer.
3. `main` brought in first. Then: A1, A2 and drawing read only (nothing to see); §3 with A5 to A8 together; then §4, A9, A11, A12. `ui-contracts.md`, `data-schema.md`, `data-model.md` and `file-map.md` in the same change.
4. Pull request; scenarios by Astra and a fresh Opus; the walk (two Opus walkers), fixes, then the code read (two Astra, one Opus) (D4692).

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/app/fileFormat.test.ts, raptor-port/src/tracker/components/ArrangeTools.jsx, raptor-port/src/tracker/tracker.css, raptor-port/src/tracker/trk-line-saving.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-line-frozen.json, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md

## 10. The code as run
In the app: `DEFAULT_LAYOUTS[base]` is `defaultLayoutOf(curSylId())`, `SYLLABI[base]` the shipped list, `saveEdgeMeta` and `loadEdgeMeta` as A1 leaves them.

```js
/* the saving alone: today's linking (deriveLineLinks, lineFlow, lineComponents, lineCoveredPairs) untouched, inside one edit = one step on the draft */
const SEP = '\u25b8', ENDS = ['a', 'b'], KEYS = ['__lines', '__derived', '__font', '__edgeMeta', '__merges', '__unmerges'];
const LINE_KINDS = new Set(['drawLine', 'delLine', 'moveEnd', 'turn']);
const isList = k => k !== '__font' && k !== '__edgeMeta';
const isRec = v => !!v && typeof v === 'object' && !Array.isArray(v);
function effectiveLayout(stored, base) {
  const dl = base ? DEFAULT_LAYOUTS[base] : null, out = structuredClone(isRec(stored) ? stored : {});
  for (const k of KEYS) if (!(isList(k) ? Array.isArray(out[k]) : isRec(out[k]))) out[k] = structuredClone((dl && dl[k]) ?? (isList(k) ? [] : {}));
  return out;
}
/* equal charts, equal texts: the six keys first, records and the two merge lists sorted, then the places by name */
function textOf(c) {
  const sorted = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])), out = {};
  for (const k of KEYS) { const v = c.layout[k]; out[k] = k === '__merges' || k === '__unmerges' ? [...v].sort() : isList(k) ? v : sorted(v); }
  for (const k of Object.keys(c.layout).filter(k => !KEYS.includes(k)).sort()) out[k] = c.layout[k];
  return { syl: JSON.stringify(c.SYL), lay: JSON.stringify(out) };
}
function draftSnap() { LINES(); DERIVED(); layout.__font = layout.__font || {}; saveEdgeMeta(); return textOf({ SYL, layout }); }
/* the bare swap; in the app `applyDraft` is this and then `selEdge = null; keepPicks()` (the old plan's A2) */
function setDraft(s) { SYL = JSON.parse(s.syl); byid = {}; SYL.forEach(e => byid[e.id] = e); layout = JSON.parse(s.lay); loadEdgeMeta(); }
function applyDraft(s) { setDraft(s); }
const listOf = evs => new Set(evs.flatMap(e => (e.prereqs || []).map(p => p + SEP + e.id)));
/* what today's reading of the whole drawing says: the pairs deriveLineLinks calls `want` */
function drawnPairs() {
  const { comps } = lineComponents(), out = new Set();
  for (const r of Object.keys(comps)) for (const p of comps[r].src) for (const c of comps[r].dst) if (p !== c && byid[p] && byid[c]) out.add(ekey(p, c));
  return out;
}
let steps = 0;
const pushStep = () => { steps++; };
function editChart(kind, change, before) {
  if (!before) before = draftSnap();
  let r;
  try {
    let skipped = [];
    let drew = null;
    if (LINE_KINDS.has(kind)) { const now = draftSnap(); setDraft(before); drew = drawnPairs(); setDraft(now); }   /* a handle has already carried its line: what was drawn is read off `before` */
    change(); saveEdgeMeta();
    if (!drew) layout.__derived = DERIVED().filter(k => listOf(SYL).has(k));   /* one he took out by hand is no line's any more: typed back, it is his */
    if (drew) { deriveLineLinks(); const has = listOf(SYL); skipped = [...drawnPairs()].filter(k => !has.has(k) && !drew.has(k)); }
    const now = draftSnap(), had = listOf(JSON.parse(before.syl)), has = listOf(SYL);
    r = { ok: true, made: [...has].filter(k => !had.has(k)), gone: [...had].filter(k => !has.has(k)), skipped };
    if (now.syl === before.syl && now.lay === before.lay) { setDraft(before); return { ...r, same: true }; }
  } catch (e) { applyDraft(before); throw e; }
  pushStep(); return r;
}
/* a line about to lose an end is written where it is drawn now, all of them read first */
const asTwo = P => (P.length === 1 ? [P[0], P[0]] : P).map(p => ({ x: p.x, y: p.y }));
function holdEnds(gone) {
  const names = a => !!a && (a.t === 'ball' ? gone.has(a.id) : a.t === 'edge' && (gone.has(a.p) || gone.has(a.c)));
  const hit = LINES().filter(L => ENDS.some(k => names(L[k]))), at = hit.map(L => linePts(L));
  hit.forEach((L, i) => { if (at[i].length) L.pts = asTwo(at[i]); });
}
function freeEnds(test) {
  const hit = LINES().filter(L => ENDS.some(k => L[k] && test(L[k]))), at = hit.map(L => linePts(L));
  hit.forEach((L, i) => { if (at[i].length) L.pts = asTwo(at[i]); ENDS.forEach(k => { if (L[k] && test(L[k])) L[k] = null; }); });
}
/* ↺ Reset layout (D4672). Reset never asks who made a prerequisite, and takes none out: the app's own lines come back, and each
   prerequisite the app's own drawing stands for comes back with them unless it would close a circle (named, `off`). What a line
   had made and no line shows any more stays on the list, a plain arrow, no line's (named, `nowPlain`). */
/* the app's own drawing of a shipped chart, read once and the app's way: its own events, places and bends, never his.
   `pairs`: the prerequisites it stands for, of the events still on the chart. `alone`: for each line that stands for one
   prerequisite by itself (each end on an event, or on an arrow, read as that arrow's event; no line resting on it), that one */
function shippedDrawing(base) {
  const out = { pairs: new Set(), alone: new Map() }; if (!base) return out;
  const here = byid, keep = [SYL, byid, layout, edgeMeta]; edgeMeta = DEFAULT_LAYOUTS[base].__edgeMeta || {}; SYL = SYLLABI[base]; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = { __lines: structuredClone(DEFAULT_LAYOUTS[base].__lines || []) };
  try {
    for (const k of drawnPairs()) if (k.split(SEP).every(id => here[id])) out.pairs.add(k);
    const rested = new Set(LINES().flatMap(L => ENDS.filter(e => L[e]?.t === 'line').map(e => L[e].id)));
    for (const L of LINES()) { const f = lineFlow(L), s = L[f.s], d = L[f.d], p = s?.t === 'ball' ? s.id : s?.t === 'edge' ? s.p : null, c = d?.t === 'ball' ? d.id : d?.t === 'edge' ? d.c : null; if (p && c && p !== c && !rested.has(L.id)) out.alone.set(L.id, ekey(p, c)); }
  } finally { [SYL, byid, layout, edgeMeta] = keep; }
  return out;
}
function resetChart(base) {
  let off = [], nowPlain = [];
  const r = editChart('reset', () => {
    const dl = (base && DEFAULT_LAYOUTS[base]) || {}, ship = structuredClone(dl.__lines || []), stock = new Set(ship.map(L => L.id)), app = shippedDrawing(base);
    /* an app line's end on an event that is gone, or on an arrow of it, comes back loose */
    for (const L of ship) for (const e of ENDS) { const a = L[e]; if (a?.t === 'ball' && !byid[a.id] || a?.t === 'edge' && (!byid[a.p] || !byid[a.c])) L[e] = null; }
    const claims = new Set(DERIVED()), removed = new Set(LINES().filter(L => !stock.has(L.id)).map(L => lkey(L.id)));
    /* the places: every event back on the map; one already written at the map's place stays written */
    const atHome = k => !!dl[k] && layout[k]?.x === dl[k].x && layout[k]?.y === dl[k].y;
    for (const k of Object.keys(layout)) if (!KEYS.includes(k) && !atHome(k)) delete layout[k];
    /* the prerequisites: each one the app's drawing stands for and the list lacks comes back, or is named where it would close a circle */
    const holds = k => { const [p, c] = k.split(SEP); return !!byid[c] && (byid[c].prereqs || []).includes(p); }, fresh = new Set();
    const comes = k => {
      const [p, c] = k.split(SEP);
      if (wouldCycle(p, c)) return false;
      (byid[c].prereqs = byid[c].prereqs || []).push(p); fresh.add(k); return true;
    };
    off = [...app.pairs].filter(k => !holds(k) && !comes(k));
    /* the lines: the app's own, as the app drew them; one that stands by itself for a prerequisite that could not come back stays off */
    const stays = L => !off.includes(app.alone.get(L.id));
    for (const L of ship) if (!stays(L)) removed.add(lkey(L.id));
    layout.__lines = ship.filter(stays);
    /* whose: a line's is what the lines now show and a line had made, or Reset brought back and the app lists as a line's; one typed by hand does not become a line's */
    const listed = new Set(dl.__derived || []), shown = drawnPairs(), mine = k => holds(k) && shown.has(k) && (claims.has(k) || fresh.has(k) && listed.has(k)), order = (dl.__derived || []).filter(mine);
    layout.__derived = [...order, ...[...shown].filter(k => mine(k) && !order.includes(k))];
    /* named for him on a chart the app ships: what a line had made and is now a plain arrow, his to take off by hand */
    nowPlain = [...claims].filter(k => holds(k) && !layout.__derived.includes(k));
    if (base) for (const e of SYLLABI[base]) { const p = e.prereqs || [], q = byid[e.id]?.prereqs; if (q && p.length === q.length && p.every(x => q.includes(x))) byid[e.id].prereqs = p.slice(); }
    const map = base ? null : bestDefaultLayout(SYL);   /* a copy: each event at its place on the map it borrows, as the loader would write it */
    if (map) { const auto = computeFlow(JSON.parse(JSON.stringify(SYL))).pos; for (const e of SYL) { const p = map[e.id] || auto[e.id] || { x: 60, y: 60 }; layout[e.id] = { x: p.x, y: p.y }; } }
    layout.__font = structuredClone(dl.__font || {});
    const cross = (cur, def) => { const names = x => (x + '').split('|').filter(isLineKey), plain = new Set([...cur].filter(x => !names(x).length)); return new Set([...def.filter(x => names(x).length ? names(x).every(l => !removed.has(l)) : plain.has(x)), ...plain]); };
    merges = cross(merges, dl.__merges || []); unmerges = cross(unmerges, dl.__unmerges || []);
  });
  return { ...r, off, nowPlain };
}
```
