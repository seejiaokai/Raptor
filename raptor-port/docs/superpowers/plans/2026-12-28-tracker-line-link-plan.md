# [TRK-LINE-LOSES-LINK] — the design and the build plan

28 Dec 26, written by Opus before any app code changed. His word: "yes, fix those two faults in talon". Tier FULL, high
risk (saved data). Part A is this job; part B, Export, is built apart (§3).

**STOPPED, 29 Dec 26, 14:45 (D4597): this version failed its read. An arrow turned up between two bars stands with nothing linked and nothing said, and four more, each pressed by the host (`D:/raptor-work/651/run/astra-finds.mjs`; Astra's report: `D:/raptor-work/651/readers/plan7-astra-report.md`). NOT TO BE BUILT; no eighth version is written.** **He chose the way on, 29 Dec 26 (D4676): two steps. Step one, the saving alone, has its own plan, `raptor-port/docs/superpowers/plans/2026-12-29-tracker-line-saving-plan.md`, which takes from here only the sections it names; step two, the ticking, is designed after it. This document is the record.** **The seventh version (29 Dec 26). NOT TO BE BUILT until it is read, the plan check has cleared it, and he has seen the pictures.** The sixth stopped on 29 Dec 26, 04:35 (D4597): a drawn line could still stand with nothing linked. He then said how a bar is to be read (D4674) and gave his "1 yes" to design it once more. A fresh Opus and a fresh Astra each did, blind to each other; the host ran both, chose the Opus one (`D:/raptor-work/646/redesign/`) and mended one slip in it (the design's §2, `partly`).
**To be read:** the design document's §1, §2, §5 and the changed parts of its module, as its head names them; here everything that differs from the sixth version, `bb4d655ec1` (A3's `unlisted` and `linkShown`, A4's deletion, A15, §3a, tests 1, 1b, 5, 5d, 5e, 7a and 8, §5, §10).
A find is written "R4 Astra 3", "R4 Opus 7" (the fourth read), "R5 plan 3", "R5 module 2" (the fifth's checkers); a bare A3 is a section of this plan. Their reports: `D:/raptor-work/646/readers/`. The saving half is a fresh Fable's redesign (`D:/raptor-work/629/readers/redesign-fable-report.md`), corrected by four readers.
What holds a drawn line and its prerequisite together (A3, A4, A10) is his D4673, "yes for the mix", and D4674: `raptor-port/docs/superpowers/plans/2026-12-28-tracker-keeper-design.md`, whose §4 is the module to build. Where the two differ, this plan stands.
**If a reader finds a saved prerequisite lost by a line edit, one added that nobody saved, typed or drew, or a drawn line left showing what the list has not with nothing said on screen, the job stops and he is told (D4597).** The first two were met in the fourth and the fifth version, the third in the sixth; nothing of any was built. He is told of all three, with what was changed, on the page of pictures (§5 step 1).
§2 to §5 are the design, the tests and the order; §6 to §8 what the first version's readers asked; §9 the later reads' finds against this version; §10 what could still go wrong; §11 the host's
notes. Earlier versions are in git (`3eae201190`, `538d744852`, `5caefbc677`; the fourth, `d72f15e26d`; the fifth, `3c4c6418cb`; the sixth, `bb4d655ec1`).

## 1. What is wrong (pressed, and in a failing test)
A chart is stored as two records: the **event list** (each event and its prerequisites) and the **layout** (where each ball stands,
and under names starting `__` the drawn lines, the list of prerequisites those lines made, bends, merges and font sizes).
The rule (`raptor-port/docs/ui-contracts.md`, "The STORE is the record", 9 Sep 26): a moved ball saves itself; a **structure edit**
(an event added or removed, a prerequisite, a drawn line, a font, the events list, an undo) waits for ✓ Save changes.
The event list keeps that rule. The layout does not: `saveLayout` (`src/tracker/app/core.js`) stores the whole layout at every edit.
So the chart left without saving comes back with half the edit. `src/tracker/trk-line-link.test.tsx`, on today's code:

| Press, then leave without saving | Comes back as |
|---|---|
| a line drawn ACG-05 → ACG-07 | the line, no prerequisite |
| a saved line deleted | no line, its prerequisite still there |
| a saved line's arrowhead turned | the arrowhead turned, the prerequisite the old way round |
| an event deleted that he had placed | the event, his place for it lost |
| a font size changed | the new size, kept though not saved |
| Export, "Export without them" | the file holds the line and not the prerequisite |
| Duplicate, "No — only in the copy" | the chart it came from holds the line and not the prerequisite |
| "Revert edits only" after a saved line (no leaving) | the line, no prerequisite |

## 1a. The cause (the redesign)
The layout record holds two kinds of fact under two save rules (a ball's place saves itself; lines, the made-list, bends, merges and letter sizes wait for ✓ Save changes). The Tracker keeps ONE working object for both (`layout`, with `edgeMeta` / `merges` / `unmerges` beside it) and ONE writer, `saveLayout`, which stores that whole working object whenever either kind changes. So the store never holds "the saved chart": it holds whatever the draft was at the last write of any kind. There is no line between the draft and the saved chart. Everything the readers found about saving follows:
- an Undo step is one whole picture `{syl, lay}` that also writes (`applyHistData` → `saveLayout`), so the Undo of a move re-stores structure and the Undo of structure re-stores places;
- the readers that need "the saved chart" or "the chart on screen" read a mix by truthiness (`layoutSnapshotFor`: `live || saved || own`; `trkStore.restore` and `trkWriteRecords` re-read the layout from the store);
- an absent key means three things (never set, so use what ships; emptied on purpose; never placed) and the loaders fill by absence or by emptiness (`loadLineDefaults`, `loadEdgeMeta`), so a list emptied on purpose comes back as the shipped one (S1).

One level deeper, and independent of saving: a drawn line and its prerequisite are ONE fact written in TWO places (the line and `__derived` in the layout, the prerequisite in the event list) with no single keeper. `deriveLineLinks` runs after some line edits only; `saveEdit`, `saveSylText`, the arrow delete in `wireBoard` and `applyEndSnap` change prerequisites without it; and it silently skips a pair that would loop. So a perfect save can still store a line with no link (find 4). Beside that, four handle presses change the draft before taking their Undo picture (`.lend` and `.lvert` in `wireBoard`: find 2), and no press is ended before a save or a load reads the draft (find 3).

## 2. Part A — the design

**The rule, in one place.** The SAVED chart is the two stored records. The DRAFT is what is in memory (`SYL`, `layout`, `edgeMeta`, `merges`, `unmerges`). While nothing is unsaved the draft is exactly what loading the saved chart gives. A chart edit changes the draft alone. Exactly two things write the layout record of the chart on screen: a finished ball move, which sets or removes only the places of the balls it names; and ✓ Save changes, which writes the whole draft with the event list in one command. **Drawing changes neither.** Every chart edit passes one keeper (`keeper.js`) that holds a line and its link together, by one direction only: the event list alone says what needs what, and a drawing shows it.

All in `src/tracker/app/core.js` unless said.

### A0. Every writer of a layout record, and its kind
| Writer (function) | Kind | Reads | Writes, when |
|---|---|---|---|
| `storePlaces` (from `finishMove` in `endDrag` / `endGroupDrag` / `releaseFirstFinger` / after a redraw that ended the press; from `applyMoveStep` in `step`) | PLACES | the stored record (`mem`) | the named balls' places only, at the drop or the Undo/Redo of a move |
| `persistSyl` (✓ Save changes, and every "Save them") | WHOLE | the draft, once, at the press | the whole draft layout + event list + the marks sweep, one gesture |
| `loadCourseNow` repair (a custom chart short of places, only where a shipped map shares its events: today's condition, `bestDefaultLayout()`, stays) | WHOLE | the draft just loaded (nothing unsaved) | once, at that load; then `loadEdgeMeta()`, so the routing is read off the new object |
| `dupSyl` | WHOLE, new id | the draft (`draftLayoutCopy`) | the copy's records, one gesture |
| `addSyl` | WHOLE, new id | nothing | `{}` |
| `delSyl`, "Revert edits only" | WHOLE | the stored record | places of shipped events only, in the sweep's gesture |
| `delSyl`, delete | delete | nothing | the record removed, in its gesture (unchanged) |
| `applyCharts` (Import) | WHOLE | the file; where the file brings no layout, the stored record | the file's layout, `__derived` empty; with none in the file, the stored one cut to the file's list, and written only if the cut changed something (A9) |
No other function writes a layout record. `saveLayout` is deleted.

### A1. One loader rule — `effectiveLayout(stored, sylId, events)` (new, synchronous)
Takes the parsed stored record (or `{}`), a chart id and that chart's events. Returns a NEW object. A key of the six (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) that is absent, **or not of its kind** (`null`, a list where a record belongs), takes a clone of the chart's shipped value or, where there is none, an empty one; a key that is present and of its kind is taken as written, empty or not. `__derived` is emptied: all that is stored is saved (D4673).
How: `load({ SYL: events, layout: stored }, shippedChart(sylId)).layout`. It only fills keys: no place is read or added.
- `loadLayout`, `trkReloadCurrentFromMem`, `trkWriteRecords`: `layout = effectiveLayout(sParse(…, {}, 'object'), curSylId(), SYL); loadEdgeMeta()`. (In `trkWriteRecords` the event list is rebuilt after the layout today: there the layout is read after it.)
- `loadEdgeMeta` loses its shipped fallback: `edgeMeta = layout.__edgeMeta; merges = new Set(layout.__merges); unmerges = new Set(layout.__unmerges)`. `loadLineDefaults` is deleted (folded in).
- Consequence: a stored record with a place and nothing else (`{"ACG-07":{…}}`) still takes the chart's own lines; a record ✓ Save wrote carries all six keys and is read back exactly. A layout already stored with an empty `__edgeMeta` on a shipped chart no longer pulls the shipped bends: stored data, D56.

### A2. The draft's picture
- `textOf({ SYL, layout })` → `{ syl, lay }`, two texts. `lay` writes the six keys first, in one fixed order, their object keys and the two merge lists sorted (`__lines` and `__derived` keep their order), then the places by name. Every picture that is kept or compared is made by it, so equal charts are equal texts (Opus S1).
- `draftSnap()` = `saveEdgeMeta(); return { ...textOf({ SYL, layout }), left }`: the one function that takes the draft's picture. `notePress`, `holdFirstFinger`, `startDrag`, `startGroupDrag` use it. `left` = the pairs the button names (A3); it is never compared.
- `applyDraft(s)` → `SYL = JSON.parse(s.syl); byid rebuilt; layout = JSON.parse(s.lay); loadEdgeMeta(); left = s.left || []; selEdge = null; keepPicks()`. Writes nothing, marks nothing. Every put-back of a chart picture goes through it (`cancelGestures` and `takeBackFirstFinger` too, which then set their own picks).
- `keepPicks()`: drops `connectSrc`, `mergeFirst`, `selLine`, each of `selBalls`, or a half-drawn line whose start names something, that is no longer on the chart (Opus S3, Astra 7).
- `clearPicks()`: `connectSrc, mergeFirst, drawing, selLine, selEdge = null; selBalls = new Set()`. Run by `loadCourseNow`, `emptyForMove`, `leaveFlowEdits` (its own line today) and `toggleArrange` on leaving. So a pick begun on one chart never ends on another, a clean switch included (Astra 7), and no line stays blue after Done.

### A3. The keeper — `src/tracker/app/keeper.js`, new, pure, no imports (D4673)
**Built as the design document's §4 has it; its §1 and §2 are the rule and how a drawing is read, its §3 what was checked.** Nothing in it draws, stores or keeps anything. A line gets no new stored field.

| Exported | Takes | Returns |
|---|---|---|
| `load(chart, shipped)` | a chart as stored | the six keys filled, `__derived` emptied |
| `edit(chart, kind, change, lib, others)` | the draft before; the raw edit; `others` = the chart as SAVED and as the app ships it (`notHis()` below) | `{ ok, chart, kept, joined }`: `kept` = saved pairs this edit left without a line, `joined` = loose ends it joined. Or `ok: false` with one of `loop` (and `way`, the events of the loop, in order), `ring`, `point` (a line of no length) |
| `turn(chart, id, lib, others)` | a drawn line | the Arrow button's next state, as `edit`; `stands` = the saved pairs the line stands for, **always given** (empty for a line that stands for none); `passed` = a state was passed over; `loop`, `way` = the loop passed over; `ok: false` = no other state is left |
| `leftBy(left, r)` | what the button named; the edit just made | what it names now |
| `resetWith(chart, shipped, lib)` | the draft; the app's chart or null | `{ chart, off }`; `off` = app prerequisites that would loop with one he made |
| `fit(chart, lib)` | a drawing over a list it was not drawn for, **every event placed** | the drawing cut to that list |
| `read(lines, on, held, his)`, `drawings(lines)`, `head`, `key`, `says(chart)` | `on` = Map id → event; `held` = the pairs saved or typed since; `his` = lines to look out for on the way | the pairs shown, those of them with a road over `his`, the ends, the stretches with no arrowhead; the joined groups |

**What `edit` does:** drop prerequisites naming an event that is not there; if no line and no pair changed, return (bends, letters, merges, an added event or prerequisite stop here). A line edit: loosen what rested on a deleted line (ends that met there at one point stay joined there), join the
loose ends the line in his hand meets, read the drawing, and set the list by the design's §1, or refuse. A list edit: run on the ends whose arrow went, then cut the drawing until it says nothing the list lacks. Then clean up bends, places, letters and crossings of what went.

**In `core.js`:**
```
const LIB = { use(c) { SYL = c.SYL; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = c.layout; edgeMeta = layout.__edgeMeta || {}; }, linePts, anchorPt };
/* the app's globals lent to the keeper, and put back */
function keep(fn) { const k = [SYL, byid, layout, edgeMeta, merges, unmerges]; try { return fn(); } finally { [SYL, byid, layout, edgeMeta, merges, unmerges] = k; } }
const shippedChart = id => { const b = baseOf(id); return b && DEFAULT_LAYOUTS[b] ? { SYL: SYLLABI[b], layout: DEFAULT_LAYOUTS[b] } : null; };
/* the charts whose lines are not his since the last save: the one SAVED now, and the one the app ships, as a Reset puts it (none on a copy or a chart he made) */
const notHis = () => { const id = curSylId(), ship = shippedChart(id), SYL = sylSource(id) || []; return [{ SYL, layout: effectiveLayout(sParse(memGet(kLayout()), {}, 'object'), id, SYL) }, ...(ship ? [ship] : [])]; };
```
- `notHis()` is read at each line edit, before the change, never kept: nothing to go stale. It says two things only: which pairs those charts' own lists hold, and which lines stand just as they did there.
- `stage` may take an arrow's points from `edgePts(p, c)` directly; in the module they are sampled through `anchorPt`.
- `lineCoveredPairs()` = `says({ SYL, layout })` less the arrows some line rests on. `lineFlow`, `lineComponents`, `deriveLineLinks` and `DERIVED` go.
- **`snapAnchor` passes over the line in hand and every line that rests on it, directly or through others** (third read, Opus 4), so a junction's dot is never put on what hangs from it. `ring` is the keeper's own guard behind it.
- The keeper may write an end of a line in the drawing he touches, where it stands on another line's very tip, as standing on what that tip stands on (the design's §2): the same point, so nothing on screen moves. So a line drawn onto such a drawing and deleted leaves every line where it was, but may leave ✓ Save something to write.
- **While an end is held (`.lend`), an arrow that was not drawn before the lift is not offered** (R4 Opus 4): the handle keeps `lineCoveredPairs()` from its press and `nearestEdgePoint` passes those pairs over. Else an end pulled back up its own line lands on the arrow that line was hiding, and the trial prerequisite stays.
- **`left`, what the button "Remove them" names** (R4 Astra 5, Opus 3): the saved pairs his LINE edits left without a line since the last save, while the list still holds them and no line shows them. A module `let`, part of the draft's picture (A2), so Undo and Redo bring it back. After every edit `left = leftBy(left, r)`; a list edit or an event out
  adds none; a Reset (one that changes nothing too), a save (`clearDirty`) and another chart empty it. Done does not: the row goes with Edit chart layout and is there again on coming back in, while the edit is unsaved. An ordinary arrow a line merely rested on is never one.
- **`removeLeft()`** (the button): one `editChart('listEdit', …)` that filters exactly those pairs.
- **`unlisted()`, what the lines show and the list has not** (D2404; the design's §1, last line): `lineCoveredPairs()` less every pair in `SYL`. Worked out from the draft after each edit, Undo, load and save, never stored, never compared, no part of the draft's picture: it cannot go stale and there is nothing to keep in step. On a chart as shipped, and after any one line, event or prerequisite is taken out of it, it is empty (the design's §3, `shown`).
  So it also names a line stored without its prerequisite by the app of today, or brought in by a file, as soon as Edit chart layout is opened.
- **`linkShown()`** (its button): one `editChart('addLink', …)` that adds those pairs in order, passing over one that would loop with the list as it then stands; if none could be added, `flashHint('That would create a loop.')`. They are then typed prerequisites: no line's to take. None that would loop has been met.

**Drawing never changes the chart (Astra 5):**
- `linePts` loses its write-back (`if (!depth) L.pts = …`).
- `computeFlow` keeps `_b` in a local map, not on the events.
- `snapStraight` works on `linePts(A)` and `linePts(B)` and writes `B.pts` only if it changed something.
- `.lvert` starts from `linePts(L)`, not `L.pts`, and writes `L.pts` at the first movement; `.linehandle` and `.lend` the same.
- **The two end points of `L.pts` are written when that end is put somewhere, and by nothing else** (the design's §2 reads them to tell above from under). The module keeps this for every edit handed to it; so no line's points may be written outside an `editChart` change (test 19's guard names `.pts =` too).
- This also cures [TRK-LINE-REROUTED].

### A4. The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (liveGestures.size && cancelGestures()) renderBoard(); before = draftSnap(); }     // a press in the hand ends first; a handle's own lift hands in its `before`
  /* inside `change` every line and event is found again by its id: the chart handed over is a fresh copy (Astra 7, Opus 7) */
  const others = notHis();
  return settle(before, keep(() => edit(draftOf(before), kind, c => { LIB.use(c); loadEdgeMeta(); change(); saveEdgeMeta(); c.SYL = SYL; c.layout = layout; }, LIB, others)));
}
function settle(before, r) {
  const say = { loop: r.loop, way: r.way, stands: r.stands, passed: r.passed, off: r.off, made: [], gone: [] };
  if (!r.ok) { applyDraft(before); return { ok: false, ...say }; }
  const now = { ...textOf(r.chart), left: r.off ? [] : leftBy(before.left, r) };     // `off` comes from a Reset alone
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(now); return { ok: true, same: true, ...say }; }     // `now`, not `before`: a Reset that changes nothing still empties `left`
  applyDraft(now); pushStep({ ...before }); markDirty();
  return { ok: true, ...say, made: /* pairs in now's list and not in before's, as 'P → K' */, gone: /* the other way round */ };
}
```
`draftOf(s)` = `{ SYL: JSON.parse(s.syl), layout: JSON.parse(s.lay) }`. No store write. `markDirty()` is called here and from a chart step's Undo/Redo only. The caller redraws, says its hint, and sets its own picks *after* the call.

| Editor | Kind | Its raw change, and nothing more |
|---|---|---|
| `finishLine` | drawLine | push the line |
| `deleteLine` | delLine | remove that line only; its loosening of others goes. Its hint names `gone` and `made` (A15) |
| `.lend` lift | moveEnd | set `L.pts` and `L[key]` |
| `arrowClick`, drawn line | none | `settle(before, keep(() => turn(draftOf(before), id, LIB, others)))`, `others` as in `editChart` |
| `arrowClick` on an ordinary arrow, `insertBend`, `.lvert`, `.linehandle`, `applyEndSnap` on the same event | bend | as today |
| `applyEndSnap` to another event | listEdit | move the prerequisite and its bend; its three refusals stay in front |
| `.edgehit` with Delete | delLink | filter the prerequisite |
| `connectClick`, `addModule` | addLink, addEvent | as today, own refusals in front |
| `saveEdit`, `saveSylText` | listEdit | as today; the "drop edge styling" lines go |
| `deleteEvents` | delEvent | `SYL = SYL.filter(…)` only; its whole clean-up block goes |
| `setFont`, `mergeClick` | font, merge | as today |

- **The four handle presses** take `before = draftSnap()` as their first statement. Their cancel is `applyDraft(before); renderBoard()`.
- **A refusal** can only come from a line drawn, turned or re-ended, and `settle` puts the chart back: a new line is not drawn, an end goes back where it was. A loop is said: `flashHint('That would create a loop.')`. `ring` and `point` say nothing: the line in his hand simply goes back.
- **A deletion is never refused.** It links only what a line of his not saved yet shows once the deleted one is gone (the design's §1), and the hint says so.

- **A pinch still takes back what its first finger did (D134; Astra 6, Opus 3).** Delete, Merge's second line and the tap that ends a drawn line edit at the finger's landing: `editChart` cancels only a LIVE drag (`liveGestures.size`), so
  `firstFinger` and its picture stand and `takeBackFirstFinger` finds them. Its own comparison is made on `draftSnap()`'s text, never on a raw `JSON.stringify(layout)`.
- **One thing is picked at a time (Astra 9; R4 Astra 12):** `pick({ line, edge, balls })` sets all three, the two not named emptied. Every place that picks calls it (`finishLine`, `.edgehit`, `.linehit`, `.lend`, `.lvert`, the Merge and Edit-lines picks, `startGroupDrag` where it takes up a ball that was not picked, the selection box, `selectAllClick`), so Select all, then a drawn line, then Delete
  takes the line and never asks about the events. **A drag with Move is no pick:** `startDrag` leaves the three as they are, as today, so Select all, such a drag, then Font still sets them all (R5 plan 4). The pinch puts back its own three, as today. `arrowClick` empties the hand, then finds its line, then takes `before`.
- **The hand is empty first (Astra 12).** An edit from anywhere but the handle's own lift ends every press still held (`cancelGestures`, which puts the chart back as it was before that press) before it takes its picture. So Font, Arrow or Done pressed with a line's end in the other hand never takes in the loose end; `toggleArrange` begins with the same.

### A5. A ball's place — `storePlaces(at, places)` (new)
`at` = `{ course, sylId }` noted when the press began (Opus N4). `places` is `{ id: {x,y} | null }`; null takes the stored place away. Reads `sParse(memGet(kLayoutFor(at.course, at.sylId)), {}, 'object')`. For each id that is on the SAVED chart (`sylSource(at.sylId)`) **and is not one of the six keys** (an event may be called `__practice`): notes `prev[id]` (the stored place, or null), then sets or deletes it. If nothing changed, writes nothing. If the record is left with no key at all it is removed (`delKey`), else `sSet(…)`: one command. While a save of that chart is under way (A7), the DRAFT's own place of every ball moved, on the saved chart or not (null for none), is noted in `saveFlight.places`: a third argument, `own`, which a move leaves out (the two are the same there) and its Undo hands in, since what goes back into the store is not always what goes back into the draft (R4 Astra 10). Returns `{ ok: TRK_REFUSED_N unchanged, prev }`. It never adds one of the six keys and never looks at the draft.

**A move.** At the first movement (`moveBall`, `moveGroup`, where `pushChartStep(drag.snap)` is today): `mv = { at, entry: { mv: { was: {id: the ball's own place in the draft, or null}, st: null } }, snap: drag.snap, redo: redoStack, dirty: sylDirty, ids }` and `pushStep(mv.entry)`.
`finishMove(mv)` (from `endDrag` / `endGroupDrag`, in place of `saveLayout()`):
- a first finger still held (`firstFinger`): `firstFinger.move = mv; return` (`releaseFirstFinger` runs `finishMove(f.move)`; a take-back simply drops it). This replaces `firstFinger.save`.
- `r = storePlaces(mv.at, the draft places of mv.ids)`; ok → `mv.entry.mv.st = r.prev`.
- refused → the press never happened: `applyDraft(mv.snap)`; if the top of the Undo list is `mv.entry`, pop it and `redoStack = mv.redo`; `sylDirty = mv.dirty`; redraw. (`lastPush`, `chartStepIsNoop`, `dropRefusedStep` are deleted: the move knows its own step.)
- **A redraw that ends a press** (`endPressesOnRedraw`, called inside `renderBoard`): the moves it ends are collected there and finished once, after that `renderBoard` has drawn (Opus N3), so a refused one never redraws inside a redraw. "What it had done stands, as at a lift" is then true of the store too.

### A6. The history — one list, three kinds of step
- CHART step `{ syl, lay, left, t }`: apply = `applyDraft(u); markDirty()`. Stores nothing and runs NO command.
- MOVE step `{ mv: { was, st }, t }`: `applyMoveStep(u, rev)` = `layout = Object.assign({}, layout)` (copy first, so a refusal puts the old object back); each id still on the chart takes `was[id]` or loses its own place; `rev.mv.st = storePlaces({ course, sylId: curSylId() }, u.mv.st || {}, u.mv.was).prev`. Does NOT mark the chart unsaved.
- MARK and GROUP steps: unchanged.
- `reverseOf(u)`: for a move, `{ mv: { was: the draft's own places of the same ids now, st: null }, t }` (its `st` is filled by `applyMoveStep`); for a chart step, `draftSnap()` with `t`.
- `step()`: a chart step, or a move step with nothing to store, applies directly. A move, mark or group step runs inside the one restore command exactly as today (`tracker.undo` / `tracker.redo`, `trkStore` enlisted, refused → everything back, said).
- `whatOf` unchanged (a move still reads "a chart edit"). `clearDirty`, `parkedHist`, `liveEntry`: unchanged.

### A7. ✓ Save changes — `persistSyl()`
```
if (cancelGestures()) { renderBoard(); notify(); }      // a press in the hand never reaches the store
const id = curSylId(), c0 = course;
while (saveFlight) { await saveFlight.done; if (curSylId() !== id || course !== c0) return true; if (cancelGestures()) renderBoard(); }     // ONE SAVE AT A TIME (Astra 14): a second press waits for the first, then saves what is still unsaved
if (!sylDirty) { setSaveStatus('no changes to save', 'ok'); return true; }                          // nothing written; Undo stands (Opus N5)
layout.__derived → [] in the image this save stores, never in the draft before it has gone through: what is saved is no line's to take (D4673)
const saved = sylSource(id) || [], at = draftSnap() with `__derived` emptied, was = savedText(id);
if (at.syl === was.syl && at.lay === was.lay) { layout.__derived = []; clearDirty(); refreshSyl(); renderBoard(); renderSide(); setSaveStatus('no changes to save', 'ok'); return true; }   // Astra 4, 9; what is saved is no line's to take here either (R4 Astra 2)
const def = JSON.parse(at.syl), lay = JSON.parse(at.lay);     // the ONE image this save stores
gone = saved events not in def; shipped as today
const flight = saveFlight = { id, course: c0, places: new Map(), done: a promise its end resolves };
try { await sweepChart(id, new Set(gone), saved, def, () => {
        customDefs[id] = def (or deleted where it is the shipped list, as today); sSet(kSyls(c0), …);
        for (const [b, p] of flight.places) if (def holds b) { if (p) lay[b] = p; else delete lay[b]; }   // a ball dropped while the save was reading (S4); never one this save takes off (Astra 14)
        sSet(kLayoutFor(c0, id), textOf({ SYL: def, layout: lay }).lay);
      }); } finally { saveFlight = null; flight.done resolves }
refused (TRK_REFUSED_N moved) → sylDirty = true; notify(); return false;        // as today
if (curSylId() === id && course === c0) {
  if (cancelGestures()) renderBoard();     // a press begun while the save was reading holds a picture from before it (R4 Opus 10)
  layout.__derived = those of its own pairs that are not in def;      // a line drawn while the save was reading: its pair still follows it. A prerequisite TYPED then was never in it and is no line's (R4 Astra 10)
  const now = draftSnap(), kept = textOf({ SYL: def, layout: lay });
  if (now is kept) { clearDirty(); the redraw and the words as today }
  else { undoStack = []; redoStack = []; left = []; sylDirty = true; notify(); }   // the chart moved on meanwhile: ✓ Save stays lit
}
return true;      // every asker (Logout, a pick, Duplicate, Export) goes on only on true (Astra 8)
```
- **`savedText(id)`** = `textOf({ SYL: sylSource(id) || [], layout: effectiveLayout(the stored record, id, that list) })`: **the chart as it is SAVED now**, never a picture taken earlier. A ball's move writes the store by itself, so any earlier picture stops being the saved chart (Astra 4, both ways). Which places are stored, and which are only the map's, is part of the text, so a Reset over a stored move is a change.
- Marks sweep, event list and layout are one gesture, one saved group. The key is the id taken at the press.
- **An Undo of a move made while the save was reading** puts the draft's own place back in `saveFlight.places` too (Astra 10; R4 Astra 10): `applyMoveStep` hands `was` to `storePlaces`. So an event added, moved in that moment and undone is saved where the Undo left it, and after an unsaved Reset the ball is saved with no place of its own.
- `clearDirty` empties `left` with the two lists.
- **The history empties at the end of a save, as it does today**, also where the chart moved on in the moment it was reading. Keeping the steps made in that moment (Astra 14) is not taken: a move's step remembers the stored place from before it, which the save then writes over, so its Undo could leave a ball in one place on screen and in another in the store. No presses are known that reach that moment; what is lost there is one Undo, never work.

### A8. A refused command — `trkStore.capture` / `restore`
- `capture` adds four references: `lay: layout, em: edgeMeta, mg: merges, un: unmerges`. Nothing copied: as cheap as it is.
- `restore`: as today, and **before its last line** (`renderBoard(); renderSide(); notify()`), right after `trkReloadCurrentFromMem(false)`: `if (snap.sylDirty) { layout = snap.lay; edgeMeta = snap.em; merges = snap.mg; unmerges = snap.un; }` (Opus S4: after the drawing, a refused ✓ Save would leave the saved chart on screen). With nothing unsaved it is exactly today's (re-read from the store). With an edit waiting, the draft he had is put back by reference, as `SYL` already is. The one caller that changes the draft in place before its command, a ball's move, puts its own change back (`finishMove`).
- `trkWriteRecords`, a layout record of the chart on screen arriving: nothing unsaved → as today; an edit waiting → only the places that differ between the record before and after are laid onto the draft (copy first), nothing else. `LEAVE others-change`: this is the least that does not make it worse, not a design of it.

### A9. Two readers, never mixed (replaces `layoutSnapshotFor`'s `live || saved || own`)
- `savedLayoutFor(sylId, events)` (async; keep the exported name `layoutSnapshotFor` for it): `eff = effectiveLayout(stored record of that chart, sylId, events)`; each event's place `eff[id] || map[id] || auto[id] || 60,60` (map and auto as today); the six keys cloned from `eff`. Never reads `layout`. Used by `collectCharts` (Export) only.
- `draftLayoutCopy()` (sync): each event of `SYL` at `layout[id] || map[id] || auto[id] || 60,60` (map = `defaultLayoutOf(curSylId()) || bestDefaultLayout(evs)`, auto = `computeFlow(copy).pos`, computed here, not read from `BORROW` / `AUTO`); the six keys cloned from the draft after `saveEdgeMeta()`. Never reads the store. Used by `dupSyl` and the load's repair. `snapshotLayout` is deleted.
- `placeAll(lay, sylId, events)` (new, both use it): `lay[id] || map[id] || auto[id] || 60,60` for each event, map and auto as above for THAT chart. It returns the layout with every event placed.
- **Import, "Replace it", with a chart that brings an event list and no layout (R4 Astra 11, Opus 6):** in the import's gesture, `eff = effectiveLayout(stored record, target, events)`, then `keep(() => fit({ SYL: events, layout: placeAll(eff, target, events) }, LIB))`. **Only if `fit` changed something** (its lines, bends, merges or letter sizes against `eff`'s) is a layout stored: what it gives, less every place `eff` had not.
  Else no layout record is written, and a chart never stored stays so (R5 plan 10). So a record with one moved ball keeps the chart's own lines, a chart never stored is cut too, and the result is the same whatever chart is on screen (with every event placed, `nodePos` never looks past `layout`).
- **Every layout Import and Duplicate store has `__derived` empty** (R4 Astra 11, Opus 10): the file's or the copy's whole list is saved.
- **The file's reader** (`fileFormat.js`, `readFile`) drops, from each layout's `__lines`, a line that is not an object with a text `id` and a non-empty `pts` whose every point has a finite `x` and `y` (R4 Astra 11: one empty point stops the whole chart being drawn). The rest of the chart comes in.

### A10. ↺ Reset layout — `resetLayoutClick` (his D4672, 28 Dec 26: 1A, 2A)
`cancelGestures()`; the question; **then `before = draftSnap()`, taken after the answer** (a save that ends while the question stands would else leave its old made-list in the Undo step: R5 plan 8); then `settle(before, { ok: true, ...keep(() => resetWith(draftOf(before), shippedChart(curSylId()), LIB)) })`. It stores nothing until ✓ Save changes. In the app, `resetWith`'s first loop is simply `delete lay[k]`: on a shipped chart no place and the map's place are the same.

1. **Every chart:** places go; letter sizes are the chart's own; his bends and his arrow-with-arrow crossings stay; every prerequisite in the list stays and none is a line's to take any more. On a copy or a chart he made every line goes.
2. **A chart the app ships:** the app's lines come back as shipped, and each app prerequisite the list lacks comes back unless it would loop.
3. **An app line still cannot come back in two cases only:** its own event is deleted, or the whole of one side of its drawing is; or it would loop with a prerequisite in his list. Nothing of his gives way. A line that rested on an arrow of the deleted event comes back running on to the event the arrow led to (R4 Astra 9, Opus 5):
   with any one event out, on all four charts, what stays off is that event's own lines and lines that stood for its prerequisites alone, and every prerequisite that stays and had a line keeps one.
   **D4672's full row still carries the agent's older reading, which this replaces** (D201; the host's to correct, a ruling's row is not this plan's to write): "an app line's end on an event since deleted, or on a prerequisite since taken out, comes loose; a joined drawing left with no event at one side, or that would make prerequisites go round in a circle, is left out whole". It should say: such an end runs on
   to the event the arrow led to, or the drawing is trimmed to what the list still holds; what would loop is left off and named.
4. **An event that needs exactly what the shipped one needs takes the shipped order** (Opus 6), so the chart does not go on reading "✎ edited".

If `off` is not empty, the hint names it (A15).

**Its question, in new words on a chart the app ships** (built only once he has seen the picture, D1625). The first line and the blank line stay as today: "Reset this syllabus back to the course-map layout?" Then:
- no line added: "This puts every box back where the map has it. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
- one: "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
- more: "This puts every box back where the map has it AND deletes the 3 lines added to this chart. Any prerequisites they created stay. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
"Added" is counted by id: a drawn line whose id is in no shipped line of that chart. On a copy or a chart someone made both of today's questions stay word for word.
**What cannot come back is said after it** (`off`, in the hint bar), not worked out before the question (Astra 10): it is one rare line, and Undo takes the Reset back. HIS to decide, with the picture; recommended yes.

### A11. "Revert edits only" — `delSyl`, the `alt` branch
Inside the sweep's own gesture, beside the event list: `rec` = the stored layout record; keep only the places of events in the shipped list; every one of the six keys and every other place goes; an empty result removes the record. So the shipped lines, made-list, bends and letter sizes come back by absence, his moved balls stay, and a place of an event the revert removes goes with it (find 11). Where a ball stands never says which way a line runs, so a moved ball under one changes nothing (second read, Astra 1). Reads the store, never the draft. Words unchanged.

### A12. A press in the hand, and a pick
- `persistSyl`, `dupSyl`, `resetLayoutClick`, `delSyl`, `toggleArrange` and `openCopy` begin with `if (cancelGestures()) { renderBoard(); notify(); }`; every `editChart` does it too (A4).
- `loadCourseNow` begins by stopping every live press WITHOUT putting its picture back (stop each, clear `pressSnap`, `firstFinger`, `fingerStop`, `pan`): split that half out of `cancelGestures`. A late lift then finds no listener (find 3's second case). The restoring `cancelGestures` must not run there: it would set the unsaved mark back after the caller cleared it. Then `clearPicks()` (A2).
- The pinch's take-back (`takeBackFirstFinger`, D134) and Escape's (`escHeld`, D1581) are unchanged in what they do; both only ever touched the draft.

### A13. Requirement 5, one by one
| | Reads | Writes | When |
|---|---|---|---|
| ↺ Reset | the draft | the draft only | at the OK; the store at ✓ Save |
| "Revert edits only" | the stored layout, the shipped list | event list back to shipped, layout cut to shipped events' places, the removed events' marks | one gesture, at the choice |
| Duplicate | the draft (`draftLayoutCopy`), after "Yes — save them on both" has saved | the copy's event list, layout, details, catalogue entry | one gesture, after the name |
| Add | nothing | `[]` and `{}` under a new id | one gesture; the unsaved edits were asked about first (`leaveFlowEdits`) |
| Delete syllabus | the stored keys | every record under the id removed | one gesture (unchanged) |
| Import | the file | each chart's layout whole, as the file has it but for a broken line and `__derived`; none in the file: the stored one over the target's own, cut to the new list (A9) | after `leaveFlowEdits`' Discard (unchanged) |
| Export | the store only (`sylSource`, `savedLayoutFor`) | a file | after its question; "Save, then export" saves first |
| Pick of another squadron, the view switch, sign-out | — | "Save them" = `persistSyl`; "Discard them" = the chart re-read from the store, self-saved places kept | at the answer; the press cancelled first, as today |
| Load's own repair | the draft just loaded | the whole layout, every event placed (`draftLayoutCopy`) | at the load of a custom chart short of places, nothing unsaved |

### A14. What the design deletes
`saveLayout`; `loadLineDefaults`; `loadEdgeMeta`'s shipped fallback; `snapshotLayout` and the three-way mix in `layoutSnapshotFor`; `lineFlow`, `lineComponents`, `deriveLineLinks`, `DERIVED`; `linePts`' write-back; `deleteLine`'s loosening of what rested on the line; `saveEdit`'s and `saveSylText`'s "drop edge styling" lines; `deleteEvents`' clean-up block; `applyHistData`'s write; `lastPush`, `chartStepIsNoop`, `dropRefusedStep`; `firstFinger.save`; the `.linehandle`'s cancel bookkeeping and the `.lvert` / `.lend` own put-backs; `pushUndo` (every caller goes through `editChart`).

### A15. What a person newly meets
**One new button, and new words, each shown to him first (D1625, D4673):**
- **After a line edit that leaves saved prerequisites without a line** a row names them (`left`, A3) and offers the button: "Kept as plain arrows: AVI-06 → IAT-02, AVI-06 → AVI-10." and "Remove them"; for one, "Kept as a plain arrow: ST-02 → ACG-02." and "Remove it". It stands while any is left over, through further edits, till ✓ Save changes, ↺ Reset or another chart; Done puts it away with the tools, and coming back in before a save shows it again (A3). Joining the
  lines again takes it away by itself. Undo brings back what it removed, and the row.
  **Its home, proposed, his to choose from the pictures:** a row of its own at the foot of the chart, in `App.jsx`'s `.boardcol` right after `<Board />` (the zoom control is not on screen while the layout is edited), the button in the look of Details mode's "Turn off" (`.hintoff`). One place for a computer, a phone and the short screen, where the hint line steps aside and
  `ArrangeTools.jsx`'s one-line hint cuts long words. It takes real space and covers nothing; the chart's top does not move when it comes or goes. **The row grows until the whole list shows, on every screen: nothing in it is cut and nothing in it scrolls;** the button follows the last name. It stands outside the chart, so a finger on it is no part of a pinch and D134's take-back is as it was.
  **The chart's window is cut anew when the row comes, goes or changes height** (R5 plan 6): the row's own effect calls `refitArrange()` (while `pinching`, at the pinch's end), which keeps the chart's middle point where it was. Else the canvas, cut before React adds the row, stands taller than its box and scrolls.
- **Where the lines show something that is not a prerequisite** the same row says it, on a line of its own: "The lines also show IAT-02 → T-04 and AVI-10 → T-04, which are not linked." and "Link them"; for one, "The lines also show AGW-01 → T-12, which is not linked." and "Link it". It stands while it is true, after ✓ Save changes and on coming back too, only in Edit chart layout. Linking them, or changing the line, takes it away.
  It blocks nothing: ✓ Save changes works as ever. Rare: the design's §5, cases 1 and 2, and an end let go in one place of 2024. **His to see and to choose**, recommended yes. The other ways, told to him in a line: say nothing (a line can then look linked and not be, the fault this job is for), or stop ✓ Save until it is settled (Astra's; a press he cannot refuse).
- **An Arrow press on a line of the saved chart, or one a Reset put back, that stands for a saved prerequisite** (`stands` not empty) never adds one and never turns it round, also after a line beside it is deleted. Three outcomes, **the words picked by the arrowhead the line shows after the press** (`lineArrow`, never by whether a state was passed over: R5 plan 3):
  1. none shows: "ST-02 → ACG-02 is saved. Arrow only hides and shows this line’s arrowhead. To turn it round: delete it, press Remove it, draw it the other way.";
  2. one shows, as it was saved: today's words, "Arrow at the finish end." or, for a line saved with its head at the start, "Arrow at the start end.", linking again only what lines he drew onto it since the last save bring along it. A line saved without an arrowhead may take one where that changes no prerequisite (AVI-08 onto its bar, 2026);
  3. **nothing to change** (`ok: false`; the bar between AVI-06's and AVI-09's lines on 2026): "AVI-06 → IAT-02 and 7 more are saved, and an arrowhead here would change them." and the advice.
  Under the new reading "nothing to change" is left to the bars between two joined lines: 7, 5, 5 and 3 lines of the four charts.
  The advice must work, so it has two forms. **A line joined to no other line:** "To turn it round: delete it, press Remove it, draw it the other way." (180 such lines on the four charts, each tried press by press, each turned round.) **A line of a joined drawing:** "To change them, open the event and change its prerequisites.", since its neighbours also say which way it links: deleted
  and drawn again, 108 of 142 linked another way and 34 did not. These hints stay six seconds; on the short screen, whose one-line hint (`.foldhint`) cuts long words, a hint said by a press wraps while it stands.
- **"No arrow — using the direction it was drawn in."** is no longer true and becomes "No arrowhead on this line.", and names what that press unlinked: "No arrowhead on this line. Unlinked ACG-07 → ACG-05." (ACG-05 → ACG-07 drawn, Arrow twice). The other two states name both, as today: "Arrow at the start end. Linked ACG-07 → ACG-05. Unlinked ACG-05 → ACG-07."
- **The hint after a line's first click stays as it is today** ("…other lines snap onto them, and everything meeting there flows top to bottom."): with his D4674 it is true again. (The sixth version had a new one.)
- **A stretch of plain lines with no arrowhead**, drawn new: "Line drawn. Add an arrow to show which way it goes." Nothing is linked until then. Its saved prerequisites stand.
- **Loose ends joined by the line just drawn** are named with what it linked, as today's "Linked …"; what a line drawn or re-ended unlinked is named after it, "Unlinked …". A line led on from a bar unlinks nothing there (D4674: "Linked T-02 → T-03, AVI-06 → T-03, …").
- **A line deleted:** "Line deleted — any prerequisites it created are removed with it." is no longer true of a saved one and becomes "Line deleted.", then "Unlinked ACG-05 → ACG-07." where an unsaved one went with it, and "Linked IAT-02 → T-04, AVI-10 → T-04." where a line of his not saved yet now shows those (the low bar on to T-04, then the arrow between the bars deleted: 2026).
- **"That would create a loop."** where a line is drawn, joined or turned.
- **Reset's question** (A10) and its hint for an app line that stays off: "Left off, as it would create a loop: OPS-04 → T-05."
- ↺ Reset on a chart the app ships brings the app's own lines back at once and takes only the lines a person drew (D4672), and its question says so in new words. An app line can still stay off in two cases: its own event was deleted (or every event of one side of its drawing), or it would loop with a prerequisite he made himself. Where an event of a joined app drawing was deleted, the rest of that drawing comes back trimmed.
- A prerequisite he took out by hand comes back at a Reset if one of the app's lines stands for it. An app line he re-ended goes back, and the prerequisite its new end made stays as a plain arrow.
- After ↺ Reset: ✓ Save changes lights, and every leaving question he already knows now asks (another chart or course, Export, Duplicate, Import, Logout, a pick, the view switch, closing the page). A saved Reset on a shipped chart is final. A Reset that changes nothing lights nothing and makes no Undo step.
- After the Undo of a ball's move: ✓ Save changes no longer lights (today `applyHistData` lights it for nothing). A letter size chosen again unchanged makes no step and lights nothing.
- Taking out an arrow or an event leaves the lines that rested on it, now running to the event itself. Taking one prerequisite out of a joined drawing, in the event's window or in Edit events, trims that branch; the app draws plain arrows for whatever else the trimmed branch stood for. A single line goes with its prerequisite.
- Until ✓ Save changes a prerequisite follows its line; once saved it stays, as a plain arrow, whatever is done to the line (D4673). Every event that meets where a line is joined is linked, also where a line begins on the point at which one line meets another or an arrow (today only the first line's events: 2026, from where ST-02's line meets ACG-01 → ACG-02 to ACG-04 now links both). A line whose path crosses the very tip of a loose end is joined there, as it looks (§10.8); no other line moves or turns its arrowhead for it.
- A line or an end let go where it would have no length at all (two ports at one point) is not taken: the chart stays as it was.
- A line that would make a loop is not drawn or joined; the hint bar says "That would create a loop." Turning one passes over the way that would loop.
- Where a ball stands never changes what a line says; lines keep their shape when a ball is moved and moved back. An event's window saved with only its crew or note changed lights nothing (Opus 12).
- A pick begun on one chart (Connect, Merge, a half-drawn line) is dropped when another opens; a picked line is no longer blue after Done. Picking a line lets go of the picked events, and the other way round.
- "Revert edits only" also drops his drawn lines, bends and letter sizes on that chart (D464: told before "merge live", with the export reminder).
Not changed: every other word, colour and size; marks; the file's format; the stored records' shape (`__derived` is stored empty).

## 3. Part B — Export (his D4670, the approved drawing)
**No longer in this pull request:** built on the branch `claude/trk-small-646` (pull request 1102), with its tests; this section stays as the record of its design.

`core.js`: `let copyFill = null`.
- `setCopyOpt('students', true)`: `copyFill = { before: copyPick, touched: false }`, then every syllabus ticked.
- `setCopyOpt('students', false)`: `if (copyFill && !copyFill.touched) copyPick = copyFill.before; copyFill = null`.
- `setCopyPick`, `setCopyPickAll`: `if (copyFill) copyFill.touched = true`.
- `openCopy`, `closeCopy`: `copyFill = null`.
- `copyListForCount()` → `(copyFill && !copyFill.touched) ? copyFill.before : copyPick`: the list as HE last set it.
`components/Modals.jsx`, `CopyModalInner`: `ticks` is built from `core.copyListForCount()`; `opened` stays the window's opening state for its whole visit; nothing else changes. So the list counts as his box only while the list he set himself differs from how the window opened (D3613): one tick then Escape is one box; a list he changed before the tick, or after it, is his second box. "Changed by hand in between" is read as any press on the list after the tick, even one that leaves it all ticked: a reading, to be named to him.
The window's words are untouched. Astra's 12 (both boxes ticked, one syllabus unticked by hand, the window still says "Tick both for a full backup") stays open as D4670 leaves it: any new wording is a picture first.

## 3a. Chart 2024's drawing over IAT-02 and AVI-10 (his D4675)
In the app's own copy of 2024 only (`src/tracker/data/layouts.js`, `syllabi.js`), each changed in place in its one line, the rest byte for byte: AVI-07's line `Lmrt0nttxdlz` and AVI-08's `Lmrt0nwb3ig7` get their end `b` on the bar `Lmrt0obrkteg`, where they already seem to stand (a third and two thirds along it); the line between the two bars, `Lmrt0osr5wqm`, gets the one arrowhead down that 2026 has; AVI-07 and AVI-08 join the prerequisites of IAT-02 and of AVI-10. So 2024 says 88 pairs, not 84, and its drawings with no arrowhead are three.
Tried in memory (`mended24.mjs`): the lines show all eight, nothing the list has not, and his three steps hold there too. A 2024 chart someone has changed and saved keeps its own list (told to him before he answered). A picture of it is on the page before it is built (D1625). [TRK-2024-TWO-NOT-LINKED] closes with it. The other three drawings stay a question of their own (§11).

## 4. Tests
**`trk-chart-edits`, `trk-line-link`, `trk-chart-halves` and `trk-chart-keeper` are to pass,** the seven cases in the table below as they are turned there; the rest unchanged (by the redesign's trace, the readers' and the module run for each turned case; nobody has run the files against a build). `trk-export-full` goes with part B (§3). `trk-chart-strays` holds three faults that are jobs of their own ([TRK-ARROW-SAYS-OTHER], [TRK-NEW-CODE-OLD-MARKS], [TRK-EVENT-RESERVED-NAME]): it leaves this pull request, kept with those jobs, so the run is green without one test weakened.

**Tests whose expectation turns round (D4503).** Each is allowed by the owner's 9 Sep 26 rule in `docs/ui-contracts.md`, "The STORE is the record" (a structure edit waits for ✓ Save changes and is then written to the store), by D4672, and by his word of 28 Dec 26, "yes, fix those two faults".
| Test | Expected | Expects now |
|---|---|---|
| `scripts/tracker/smoke.mjs`, "Reset layout really does clear the lines" / "Undo brings the lines back" | the STORED lines 0 right after Reset, back in the store after Undo | the chart there is one the app ships (A/G - A/A 2026), so by D4672 its 69 lines stay: a line is drawn first (70), Reset leaves the app's 69 ON SCREEN with the drawn one gone, Undo brings the 70 back; then Reset again and ✓ Save changes: 69 stored (order: Reset, Undo, Reset, Save, since Save empties Undo) |
| `scripts/tracker/smoke.mjs`, Reset's warning names the number of lines (Astra 15) | the count of ALL the chart's lines | the count of the lines ADDED to it: 1 |
| `trk-restore.test.ts`, "a chart edit (the ball font) taken back: its layout row, one group, one batch" | the Undo of a font change writes the layout row, one group, `tracker.undo` | the Undo of a font change writes nothing (no group); "one group, one batch, its layout row, `tracker.undo`" is held by a ball's move undone |
| `undo-grey-words.test.tsx`, "a chart put back to its first layout counts as a change like any mark" (asserts a step and nothing unsaved after Reset) | Reset leaves a step and nothing unsaved | Reset leaves something unsaved; the case keeps its point with a ball moved (a step, nothing unsaved) |
| `undo-grey-words.test.tsx`, "its chart changed, and that undone on the Tracker…: 151 goes" | Reset on 151 stores at once, so 142's Undo sends him to 151 | the same with a ball moved; with Reset the pick would now ask about unsaved edits |
| `undo-grey-words.test.tsx`, the third Reset case, "nothing left on its chart, then a chart saved on 142's own Tracker: 151 goes" (Opus S1, Astra 15) | a step after Reset on an untouched chart | the same after a real edit first (a letter size, then Reset): a Reset that changes nothing makes no step |
| `msq-fix2-trksave.test.tsx`, "a refused chart edit that lights ✓ Save changes (the Font box) leaves neither the step nor the button" | a font change on a Tracker that takes nothing is refused at once, said, no step, no button | the font change stands as an unsaved edit (button lit, step kept, nothing stored, nothing said); ✓ Save changes is refused and said, the edit still waits, the corner never reads "saved"; with the refusal lifted the same press saves |

**Seven of this job's own cases, written before D4673, turn round under it** ("once saved, no change to a line takes it out"). Each goes to him with the others (D4503):
| Test | Expected | Expects now, by D4673 |
|---|---|---|
| `trk-line-link`, "drawn and saved: both are kept" | after Save the chart's list of line-made pairs holds it | the line and the prerequisite are there, as before; that list is empty, since what is saved is no line's |
| `trk-line-link`, "a saved line deleted, then the chart left without saving: both are still there" | on screen the line and its prerequisite both gone | the line gone, the prerequisite there as a plain arrow, the button naming it; left without saving, both are there, as before |
| `trk-line-link`, "a saved line's arrowhead turned, then the chart left without saving…" | one press turns it round on screen | one press hides its arrowhead, the prerequisite stands; left without saving, the arrowhead is as it was saved, as before |
| `trk-chart-halves`, "find 2: the end carried off its event, undone and saved…" | its first step: carried off, the prerequisite goes | carried off, the prerequisite stays and the button names it; the rest as before |
| `trk-chart-keeper`, "an app line deleted comes back with its prerequisite" | its first step: the prerequisite gone with its line | the prerequisite stays, and Reset brings the line; a second case takes it out with the button first, and Reset brings both |
| `trk-chart-keeper`, "an app line turned round comes back the way the app drew it…" | its first step: OPS-04 → T-05 turned round by one press | one press hides the arrowhead and nothing else; Reset shows it again |
| `trk-chart-keeper`, "an app line deleted, its two events joined again by hand, Reset, the app line deleted: what he joined by hand stays" | its first step: gone with its line | the prerequisite is taken out with the button before he joins the two by hand; the end as before |

The Font-box case is the order's point 6 ("the refusals pinned today stay as they are") and cannot stay as written under ANY design in which a font change stores nothing before ✓ Save: there is nothing to refuse at the edit. It needs a man moved between squadrons (`man-moved`), so no new gate question is built for it (D4568). The other three cases of that file, all of `trk-refusals` and all of `msq-warfix-trk-refused` pass unchanged, by the redesign's trace.

**Likely to need a look, not read by either reader:** any case in the wider Tracker suite or the smoke that undoes a ball's move and then expects ✓ Save changes or its question; any that reads a `:lay:` row after a line, font or merge edit with no Save; any that presses ✓ Save with nothing unsaved and expects "saved"; `msq-night-press-held`'s drawn-line set-up; any that calls `lineComponents` or reads `L.pts` after a drawing.

**Tests that need another preparation (third read):** the smoke's Save case sets the unsaved flag alone (make a real edit); its Font case reloads without Save (save first, and check apart that an unsaved font is dropped); `trk-restore`'s event taken out goes through the editor; the third grey-words case needs two Undos;
test 3 below needs an event edit before "Revert edits only" is offered. The smoke's file-format chart (`CHARTS_FIX`) holds a line that is no line (`{ a: 1 }`), which the file's reader now drops (A9): give it a line that can be drawn, so "charts survive the round trip intact" goes on holding every key, and add a case of its own in
`fileFormat.test.ts`: a file with a line without points, one with an empty point and one without an `id` opens, without those lines, the rest whole.

**Tests to add** (each fails on today's code or guards the new rule):
1. `keeper.test.ts`, no screen, written BEFORE the module is built and failing on today's code, **its judge a second reader that follows the lines and shares no code with the keeper** (Fable, Astra; the trial's are `roads` in
   `D:/raptor-work/651/redesign/opus/second.mjs`, by how far along each joint is stored, and `eye.mjs`, by the drawn points alone). **What is his is told from the test's own log of the presses, never by comparing lines, as the keeper does** (R5 module 1: a judge that compares shares the keeper's mistake). On each of the four shipped charts and a copy of it, one edit at a time, then runs of twenty with a fixed seed (`runs6.mjs`, `sweeps.mjs`):
   every prerequisite out (by the arrow and by the list), every event out, every arrow re-ended, every line deleted, turned, re-ended (on an event, a line, an arrow, loose, each place by the app's own snapping), every ball moved then any edit, with saves, Undo and Resets between. After each: a line edit takes out no saved pair; the list holds nothing that is not saved, typed or drawn; a list edit changes only the pairs it names;
   **every pair with a road over what this edit drew, turned, re-ended or joined is in the list, or would loop; a deletion adds only what a line drawn since the last save then shows**; no Arrow press on a line that stands for a saved pair adds one; every end is on something there; every line has two points; a Reset loses nothing, a second one is identical. About a minute: four files of cases, side by side.
1a. **The sweeps, on the four charts, with a save between any two of the steps** (`sweeps.mjs`): every line deleted and drawn again in place, its pairs taken out with the button between and not; every end let go and put back, the same, and with its pairs taken out in the event's window first; every line deleted, saved, Reset, then every neighbour deleted; every line's Arrow pressed four times, as shipped, after each neighbour's deletion and after a delete, Save, Reset.
   A saved pair lost, one added that nobody saved, typed or drew, a drawn one not added: none, but for 2024's three drawings left with no arrowhead (listed by name) and its two lines that rest on each other.
1b. **His three steps (D4674), through the real buttons and in the module's own file:** 2026, T-02 to the bar over IAT-02 and AVI-10; from that bar on to T-03; that line deleted. After each, IAT-02 and AVI-10 need T-02 and AVI-06 to AVI-09, all shown by lines; T-03 needs IAT-02 and AVI-10 throughout, as plain arrows, and those five as well after the second; no other arrow comes or goes. With ✓ Save after any step (then the third leaves the five as plain arrows, named), from OPS-01 too, either line first, and on 2024 as §3a mends it.
   AVI-01 never needs ST-03, whatever is drawn on from its bar. **The order of drawing never matters:** random drawings in two orders, then taken away line by line, always give the list that drawing the rest gives (`orders.mjs`, a fixed seed). A ball moved from above its bar to below it, then any edit: nothing changes; its line's other end put on a bar the other side of it: it changes sides.
2. The same through the real buttons, on shipped 2026: ACG-02 keeps exactly ST-02 by all four roads (Astra 2: the event's window, the arrow deleted, ACG-01 deleted, the arrow's end put elsewhere); T-04 out of TR(S)-1 leaves ST-04, ST-05, OPS-02 and OPS-03 (Opus STOP 1).
3. AVI-06 moved down level with AVI-10, reopened, a letter size, ✓ Save: no prerequisite changed; with Undo, Redo and "Revert edits only" (Astra 1). A ball joined by a new line moved below the joint: the next edit works (Opus STOP 2).
4. After each of the 16 edits, on the small chart and on shipped 2026 after a ball's move: every pair a drawing says is in the list or a by-product as test 1 has it, `__derived` is inside both, every line end names something there.
5. A line drawn then deleted before Save: the list as before, every line drawn as before. The same after Save: its prerequisite stays as a plain arrow, the button names it, one press removes it, Undo brings it back, and it goes away by itself when the line is drawn again.
5a. R4 Astra 3's four presses on the three 2026 charts, saved and not: the bar over AVI-02 to AVI-04 deleted, (Save), ST-03 → AVI-01 drawn and deleted: the prerequisite came with the line and went with it. With ST-03's own line let go in an empty place and then put on AVI-01 (R4 Opus 7): linked.
   And with nothing of his drawn (R5 module 1): ST-03's line deleted, Save, ↺ Reset, the bar over AVI-02 to AVI-04 deleted: ST-03 → AVI-01 is not added.
5b. The button shows nothing after a Reset on a copy, a prerequisite taken out in either editor, or an event out; on 2024 ST-02's line, which rests on the arrow ACG-01 → ACG-02, deleted names ST-02 → ACG-02 alone, and OPS-03's names OPS-03 → TR(S)-1 alone, never the arrow (R4 Astra 5).
   **The row** (A15): 2026, the bar between AVI-06's and AVI-09's lines deleted, on a phone and a computer: all eight pairs and the button can be read, nothing in the row scrolls, and the chart's canvas is no taller than its box. A first finger that deletes that saved line and a second that takes it back: the row goes and the canvas fits again. Done, then Edit chart layout again before a save: the row is back; a Reset that changes nothing empties it (R5 plan 6, 7, 9).
5c. A drawn A → D, not saved, its end pulled back up its own line and let go: loose, the prerequisite gone, never joined to the arrow the line was hiding (R4 Opus 4).
5d. **What the lines show and the list has not** (A3 `unlisted`): 2026, the low bar on to T-04, ✓ Save, the arrow between the bars deleted: the row names IAT-02 → T-04 and AVI-10 → T-04; "Link them" adds both and the row goes; Undo brings the row back; left alone and saved, it is there again on coming back in. The same for the design's §5 case 2. On the four charts as shipped, a copy, and after each single line, event and prerequisite taken out: no such row. A stored chart whose line has no prerequisite, as today's app leaves it: the row names it. One that would loop is passed over, and said.
5e. A deletion that links says so: the low bar on to T-04, not saved, the arrow between the bars deleted: "Linked IAT-02 → T-04, AVI-10 → T-04." beside what it unlinked. Ends that met at one point of a deleted line still meet there; two that met a deleted ARROW a hair apart do not (A/G - A/A: the end of ACG-02's and ACG-04's bar put on ACG-02, then that line deleted: OPS-05 is never led on to ACG-04).
6. An app line deleted, its prerequisite removed with the button, joined by hand, Reset, Undo, Redo, Save, reopened, Reset again, the line deleted: his prerequisite stays (Astra 3, Opus S2). The same with his own line drawn in its place.
7. The third read's find: OPS-04 → T-05's line loosened and turned, his own line T-05 → OPS-04, in both orders: **his line is refused, "That would create a loop."**, while the saved OPS-04 → T-05 stands; Reset shows all 82 lines. With that prerequisite taken out first (the button, or the event's window) his line is taken, Reset shows 81, his prerequisite stays, and the hint names OPS-04 → T-05.
   A second Reset is the same, with T-04 out of TR(S)-1 and ST-04's line put on T-04 first (Astra 2). A line's end put on its own event is refused (Astra 3).
7a. His picture, 2026: the bar under AVI-06 to AVI-09 deleted and drawn again exactly where it was: the two middle lines and the arrow are joined, no arrow is left over. The shared arrow turned on a chart not yet saved turns all eight; on a saved one only its head goes and comes. AVI-07's line let go, the ball moved far
   below, joined again, moved back: nothing changed. Two drawings joined by an arrow gain only the pairs along it. AVI-06's amber dot moved 14 each way: the lines still meet (Opus 4).
7b. A drawing of plain lines alone links nothing; one arrowhead then links every event before it to every event after it; on 2024 the three such drawings §3a leaves go on hiding the 18 arrows they stand for, and a prerequisite taken out between two of their events trims that branch.
7c. An import that brings 2026's own list and no layout, over a chart with a saved line of his own: his line goes, his moved balls stay (Astra 5). Over a chart that stored one moved ball and nothing else, and over one never stored: 82 lines, and with ACG-01 → ACG-02 left out of the file's list none of them says it; the same bytes whether 2026, 2024 or Tx 2026 is on screen (R4 Astra 11, Opus 6).
7d. Loose ends: a line that crosses the tip of one is joined there and the hint names all it linked (2026, CFT-03 to EPT-02); one that runs along it, or passes 3 or more away, is not; an Arrow press joins nothing (the same line drawn with CFT-03 14 higher, the ball put back, Save, Arrow). A line refused only for what it passed over is drawn, the other end left loose (R4 Astra 4, Opus 2).
   **No other line changes** (the pictures' J1): after each line that joins a loose end, on the four charts (`s-join.mjs`'s sweep), every other line's drawn points and arrowhead direction are as before, and the joined line's too but for its own joined end. A line from where ST-02's line meets the arrow ACG-01 → ACG-02 to ACG-04 links both ST-02 and ACG-01 to it (R5 module 2).
7e. A line let go where two ports meet is not drawn, an end dropped there goes back; a stub whose ball is moved onto its bar and away again is drawn again (R4 Astra 7, Opus 9).
8. A line over ACG-06 → ACG-07, not saved, Arrow pressed four times: "no arrow" is reached and nothing turns (Astra 11). On every line of the four charts, saved, Arrow pressed four times: no prerequisite comes or goes on a line that stands for one, and the three outcomes of A15 each show their words (R4 Astra 8, Opus 1). Among them 2026's TR-1(P) line, saved with its head at the start: hidden, then "Arrow at the start end." (R5 plan 3); and IAT-02's stub after the bar between AVI-06's and AVI-09's lines is deleted: nothing is linked (R5 module 3).
8a. Select all, then a drawn line, then Delete: the line goes, nothing is asked about events; the same with one ball picked. With an arrow picked, nothing is asked and nothing goes, as today (R4 Astra 12, R5 plan 4). Select all, a ball dragged with Move, Font: every letter size changes, as today.
9. A ball moved, then a bend handle dragged; a ball moved, then two lines merged: the line does not jump. ST-02 moved and undone, a letter size, ✓ Save: the stored lines are the shipped ones (Astra 5). A source guard: `linePts`, `allRoutes`, `computeFlow` and `renderBoard` leave the chart's text unchanged.
10. A plain line drawn into a joined drawing, a ball moved past its other end, export, wipe, import: the same prerequisites and picture; `__derived` empty in the file.
11. Undo, a Reset and a chart switch, each after the first half of Connect, Merge and Line; a clean switch from 2026 to 2024 with AAM-12 picked in Connect (Astra 7); a line drawn, Undo, then Delete: the tool comes on (Opus S3).
11a. A pinch whose first finger landed on a drawn line with Delete, on Merge's second line, or as the tap that ends a drawn line: everything as before the finger (D134).
12. A line's end held away, then Font, Arrow, Done, Escape and ✓ Save by the other hand: the end is back where it was, the edit alone is a step (Astra 12).
13. ✓ Save against the saved chart (Astra 4): Reset, Save, reopened, Font 12, ACG-07 moved, Reset, Save, reopened: the Reset holds. A ball moved, Font, Undo, Undo, Save: nothing stored; the same on a newly added squadron, whose adding can still be undone.
14. ✓ Save changes is one saved group holding the chart row AND the layout row; "Save them" at a pick and at Logout stores both. With delayed reads: a second Save pressed meanwhile; a ball of an event being added moved meanwhile; one of an event being deleted (Astra 14). "Save them" at Logout and at a pick goes on; refused, it does not (Astra 8). With delayed reads too (R4 Astra 10, Opus 10): an event just added is moved and that undone (saved where the Undo left it); a prerequisite typed meanwhile, then a line elsewhere deleted (it stays); a ball in the hand at the end of the save (it goes back).
14a. 2026, ACG-07 and ACG-06 placed for it: ACG-05 → ACG-07 drawn, Save; its finish carried to ACG-06, "Remove it" pressed, the finish carried back; Save ("no changes to save"); the line deleted: ACG-05 → ACG-07 stays (R4 Astra 2). The same through the real buttons for one app line of each kind on 2026 (ST-02's onto an arrow, IAT-02's stub, the bar): let go, "Remove them", put back: linked again, and with a Save after any of the steps (R5 plan 1; test 1a has every end of every chart).
15. A ball's drag ended by a redraw is stored where it was dropped. A move finished while a first finger is still counted, then taken back by a second finger: nothing stored, the chart as before. An event called `__practice` moved: its place is stored (Astra 13's part of A5).
16. Reset, Save, Export all, the store emptied, Import: the chart is what the Reset showed (each shipped chart). A file whose layout holds `"__edgeMeta": null` still draws (Opus S5).
17. D4672, on each of the four shipped charts: an app line deleted, one bent out of shape, one of his own drawn, a ball moved, Reset: every line, live crossing and place is the app's, his line is gone, its prerequisite stands, and the deleted app line's prerequisite is there. Each event out in turn, then Reset: every prerequisite that stays and had a line has one (R4 Astra 9, Opus 5). (Live crossings only: A/G - A/A ships eight that name no line and 2024 two; they are left as they are.) On a copy of 2026: Reset takes all 82 lines and no prerequisite.
18. The loop refusal at each of its places (Line, a line's end dropped), with its hint, the chart unchanged.
19. A source guard: `.prereqs =`, `.prereqs.push`, `__lines` and a line's `.pts` are written only inside an `editChart` change, `keeper.js` or the file's reader.
Break tests: `below`, the roles in `read` (a stretch fed and not fed), `mine`, `partly`, `asPut`, `crossed`, `unlisted`; `follow`, `runOn` and its place before `follow`, `unhook`, `fit`, the joining of loose ends (`aside`, `meet`, `reseat`, the second try without it), `under`, `since` (against the chart before the edit; against `others`, in `stays`), `turn`'s strictness and its look at the saved lines, `leftBy` and the emptied `__derived` in `keeper.js`; `refitArrange` for the row; A5, A6, A7's compare with the saved chart and its `saveFlight`, A8, A9, A11, `pick`, `keepPicks`, `clearPicks`, the `.lend` snap and the empty hand of A4, each taken out: its case fails.

## 5. Order
1. **First, before anything of this plan is built, he sees the pictures** (D4673: "he sees pictures before anything is built"; D1625): the page with his three steps drawn again (D4674), 2024's mended drawing (§3a), the new words of A15 and what each looks like, the questions of §11 and the stops the head names. Building starts on his answer. What Reset does is answered (D4672).
2. Part A in one change, §3a with it: A1, A2 and the drawing made read only first (no behaviour change), then `keeper.js` with test 1, then A3 to A8 together (the moment the editors stop writing, ✓ Save must write), then A9 to A12; the turned tests and the added ones; the contract's words in `ui-contracts.md` (what waits: every structure edit, ↺ Reset among them, and the Undo of one; what does not: a moved ball and the Undo of its move), written by Opus and read by a fresh Opus; in `data-schema.md` and `data-model.md`: that `__derived` is stored empty, and that a layout record holds all six keys once ✓ Save, Duplicate, an import or the custom chart's repair has written it, and only places before.
3. Part B is not in this pull request (§3).
4. Pull request → scenarios by Astra and a fresh Opus → the walk (two Opus walkers: saved data; it looks at each cut, trimmed and run-on line by eye, D4692 as the checklist now orders it) → fixes → two Astra reads and one Opus → fixes → his look.
5. Before "merge live": he is told of A15's last line with the export reminder (D464), and of each turned test (D4503). [TRK-LINE-REROUTED] closes with this.

## 6. What the first version's Opus reader asked (28 Dec 26), met by the redesign above
The Opus reader's whole report: `D:/raptor-work/628/readers/plan-opus-report.md`. It HOLDS this version. The host agrees with each; S1 is
proven (77 prerequisites lost, the test "↺ Reset layout kept, the chart opened again").
- **S1, for A5.** Reset must store an empty line list AND an empty list of made prerequisites (and say so for fonts), or the load takes the
  shipped list of those and the next line drawn strips every prerequisite on it. Live today by Reset, then a moved ball.
- **S2, for A4.** A copy of the chart on screen never falls back to the stored record: after an unsaved Reset the copy would mix the two.
- **S3, for A1.** Places are saved by name, not by comparing: a drag, a group drag, and the Undo or Redo of one, store only the balls that step
  moved, the step carrying each ball's stored place from before (or none, and Undo removes it again). No other edit writes the layout while an
  edit waits. This replaces A1's comparing, and serves A3 (S5: put back only the balls of the refused step).
- **S4, for A2.** The places are taken inside the gesture, the lines at the press; ✓ Save stays lit if the chart has moved on meanwhile.
- **For A6 (his D464).** He is told BEFORE "merge live", with the reminder to export a copy, that "Revert edits only" also drops his drawn
  lines, bends and fonts on that chart. The same telling for A5: a saved Reset on a shipped chart is final, and leaving after a Reset asks.
- **For part B (his D3613).** The list counts as changed also when he had changed it himself before the tick.
- **S6, S7, tests.** `trk-restore.test.ts`, `msq-fix2-trksave.test.tsx` and `undo-grey-words.test.tsx` change too, each told to him (D4503);
  the smoke order is Reset, Undo, Reset, Save; the tests to add are in the report's §3.

## 7. What Astra's read adds (28 Dec 26; whole: `D:/raptor-work/628/readers/plan-astra-report.md`, 14 finds, none yet reproduced by the host)
Its finds 1, 6 and 13 are S3, S2 and S6 above, and its 10 is part B's count, found by both. New, each to be put in a failing test before it is believed:
- **Undo of a dragged line end or bend** holds half the edit: the step is recorded after the end was let go (find 2; live today).
- **✓ Save pressed while a line's end is held** by another finger stores the loose end (3).
- **The event editor and Edit events** can take away a prerequisite and leave its drawn line; a line that would make a loop is drawn, unlinked (4).
- **A refused ball move** can leave a bend nobody made: drawing changes a line's stored points (5; the refusal has to be forced).
- **Reset** keeps the prerequisites the lines had made, and may put old bends back (7). Which prerequisites Reset keeps is HIS to decide: the Opus
  reader holds that they stay, as plain arrows, and that the shipped ones must; put it to him with the redesign, with a picture.
- **"Save, then export", Duplicate and Revert go on after a refused save** (8; forced).
- **Font, Undo, Save on an untouched chart** stores a whole copy of the shipped layout, which can stop his Undo of adding a squadron (9).
- **Revert** leaves the places of events it removes; a later event with that code takes them (11).
- **Export with both boxes ticked and a syllabus unticked by hand** still reads "full backup" until after the file is made (12).
- [TRK-BACKUP-HIDDEN-CHART] stays its own job: part B must not claim more than it gives (14).

## 8. Astra's finds, put in tests (28 Dec 26, chat 629)
Three files, their presses shared (`src/tracker/trk-chart-testkit.ts`): `trk-chart-edits.test.tsx` (every chart edit there is, 16 kinds, each
left unsaved, saved, and undone then saved; the whole chart compared), `trk-chart-halves.test.tsx` (the finds) and `trk-export-full.test.tsx`
(part B). A place is read off the drawing, never through `layoutSnapshotFor` (Astra's 6). On today's code:

| Find | Today | |
|---|---|---|
| 1 and the Opus reader's S3, first moves undone | right today | a guard: §2's A1 would break them |
| 2, a line's end or a bend carried off, then Undo | **WRONG today** | the end stays loose, the prerequisite is back; a bend stays as it was dragged |
| 3, ✓ Save pressed with an end in the other hand | right today | a guard: §2's A2 would break it |
| 3, another chart picked with an end in the hand | **WRONG today** | the late lift stores a layout on the next chart and lights ✓ Save changes there |
| 4, a prerequisite taken out in the event's window or in Edit events | **WRONG today** | its line stays; the next line drawn anywhere puts the prerequisite back |
| 4, an event taken out in Edit events | **WRONG today** | lines and the made list still point at it |
| 4, a line that would make a loop | **WRONG today** | drawn, with no prerequisite behind it |
| 5, a ball's move refused | right today, and NOT TODAY | needs a man moved between squadrons (`man-moved`); a guard |
| 6 and S2, a copy or a file made after a Reset | **WRONG today** | the copy takes the old letter sizes; the file holds the Reset, not the saved chart |
| 7 and S1, Reset on a shipped chart, saved, opened again | **WRONG today** | the shipped letter sizes come back, and the next line drawn takes 77 prerequisites |
| 8, what follows a refused save (Export, Duplicate, Revert) | **NOT TODAY** | `man-moved`: filed at [XFER] with its tests, not designed or built here (D4568) |
| 9, a font changed, undone and saved on an untouched chart | a stored layout nobody made; no harm found today | under §2's A2 it would stop his Undo of a new squadron |
| 10, the Export window's question | right today, wrong once part B ticks the list as §3 counts it | four cases, with the Opus reader's |
| 11, Revert, then the same code added again | **WRONG today** | the event stands where the removed one stood |
| 12, both ticked, one syllabus unticked by hand | as Astra says (read) | the words are open in D4670: a picture first |
| 13 | not the app: §4's list of tests | |
| 14 | [TRK-BACKUP-HIDDEN-CHART], its own job | |
| S4, a line drawn in the moment ✓ Save changes reads | **WRONG today** | the line stays, its prerequisite is lost; milliseconds wide |

**Found beside them:** a line picked in Edit chart layout keeps its blue highlight on the ordinary chart after Done (`selLine` is not cleared).

## 9. Every find of the second read and of those after it, against this version (chats 636 and 646)
The reports: `D:/raptor-work/630/readers/plan2-opus-report.md`, `plan2-astra-report.md`. (The table of the first read's finds against the version before this one is in git, `538d744852`; each is still met, by the parts named in §6 to §8.)

| Find | Met by |
|---|---|
| Opus STOP 1, Astra 2: taking out one takes others | A3: an edit of the list changes the pairs it names, the drawing is cut to fit |
| Opus STOP 2, Astra 1: a moved ball turns a line | the design's §2: a ball's place is never read; a move, letters and crossings return before a line is looked at |
| Opus STOP 3: a turned app line does not come back | A10: the app's lines come back as shipped |
| Opus S1: Reset on an untouched chart counts | A2 `textOf`, one order; the third Reset case gets a real edit (§4) |
| Opus S2, Astra 3: Reset claims his prerequisite | D4673: nothing saved is ever a line's to take |
| Opus S3, Astra 7: picks of what is gone, or of another chart | A2 `keepPicks`, `clearPicks` |
| Opus S4: the refused draft is put back after the drawing | A8, before the last line |
| Opus S5: a key of the wrong kind | A1 |
| Opus S6, S7, Astra 15 | §4, A15, §5 step 2, the list of files |
| Opus N1, Astra 9: a loose end touching what it does not join | the module's `unhook`; the walk looks at each |
| Opus N2 | the design's §2: a line has no remembered way |
| Opus N3: finishing a move inside a redraw | A5, after the drawing |
| Opus N4: the chart taken at the press | A5 `at` |
| Opus N5: ✓ Save with nothing unsaved | A7, spelled out |
| Astra 4: the picture compared is not the saved chart | A7 `savedText` |
| Astra 5: drawing changes the chart | A3, "Drawing never changes the chart" |
| Astra 6: an ordinary arrow turned round | its own job, [TRK-ARROW-SAYS-OTHER], his to decide |
| Astra 8: a deleted new event's marks | its own job, [TRK-NEW-CODE-OLD-MARKS] |
| Astra 10: Reset's exceptions | A10, A15; said in the hint after it, his to decide |
| Astra 11: "no arrow" unreachable | A3 `turn` |
| Astra 12: an edit with an end in the other hand | A4, A12 |
| Astra 13: reserved names, missing references | the names, [TRK-EVENT-RESERVED-NAME]; `__practice` A5; references to a gone event, A3, what `edit` does first |
| Astra 14: work during a save | A7: one save at a time, places only of events it keeps; later Undo steps not kept, with the reason |
| **Third read** (`D:/raptor-work/636/readers/`): Astra 1, Opus 1, 2, 9, Fable's find (an end on another side) | D4673: a line owns nothing and has no way of its own |
| Astra 2, 3 | A10; the design's §2, the flow back to where it began; tests 7 |
| Astra 4 | [TRK-EVENT-RESERVED-NAME], its own job: an event's name holding the separator |
| Astra 5, 11 | A9, `fit`; the file's reader drops a broken line |
| Astra 6, Opus 3 | A4, the pinch |
| Astra 7, Opus 7 | A4, found again by id |
| Astra 8, Opus 11 | A7, `return true`, `while` |
| Astra 9 | A4, one thing picked at a time |
| Astra 10 | A7, the Undo of a move during a save |
| Astra 12 | A15's Arrow line; `settle` hands `off` on; `setFont` returns before it writes when the size in force is the same |
| Astra 13, Opus 8 | §4 |
| Opus 4 | A3, `snapAnchor` |
| Opus 5, 10 | A15: every event that meets there is linked; no line of his is taken away by a line edit |
| Opus 6, 12 | A10.4; A15 |
| **The views on the mix** (`choice-astra-report.md`, `fable-choice-report.md`): Astra 1 and 3 to 6, Fable F1, F2, A1, A2 | the design's §2 and §3 |
| Fable F3, F4 | D4673: a saved prerequisite stays, shown as an arrow |
| Astra, A9's repair and a file with no layout | A0: today's condition stays, said; the file, A9 |
| **Fourth read** (`D:/raptor-work/646/readers/`): Astra 1, a road back along an arrow | the design's §2: joints on an arrow are compared exactly |
| Astra 2, the equal picture leaves a saved pair a line's | A7; test 14a |
| Astra 3, Opus 7: a by-product hides or keeps a trial prerequisite | the design's §1: only what this edit draws, moves or turns adds, and a by-product holds no trial pair; A3 `notHis`; test 5a |
| Astra 4, Opus 2: joined by eye | the design's §2, narrowed; §10.8; test 7d |
| Astra 5, Opus 3: "Remove them" names what no line of his left | A3 `left`; test 5b |
| Astra 6: a name holding the separator | [TRK-EVENT-RESERVED-NAME], its own job; inside the keeper a pair can no longer hang on another event |
| Astra 7, Opus 9: a line of no length | A4, `point`; the module keeps two points; test 7e |
| Astra 8, Opus 1: Arrow on a saved line | A15, three outcomes; his to decide; test 8 |
| Astra 9, Opus 5: lines lost with an event | A10.3; the module's order; test 17 |
| Astra 10, Opus 10 first | A5 `own`, A6, A7; test 14 |
| Astra 11, Opus 6: an import with no layout, a broken point | A0, A1, A9, A13; test 7c, §4's file case |
| Astra 12 | A4 `pick`; A15, the button's home; test 8a |
| Astra 13, Opus 8 | §4 |
| Opus 4: an end dropped on the arrow its own line hid | A3, `.lend`; test 5c |
| Opus 10, the rest | A1, A4, A9, A11, this table, the list of files |
| **The fifth version's checkers.** Plan 1 and module 1, both STOP: a line put back links nothing; a Reset's line adds | the fifth's wider rule is gone: the design's §1; tests 1a, 5a, 14a |
| Plan 2: building before he has seen the pictures | §5 step 1 |
| Plan 3: the Arrow hint could say the head goes when it comes back | A3 `turn` (`stands` always given), A15; test 8 |
| Plan 4: `pick` and a drag; the Delete key on an arrow | A4; test 8a |
| Plan 5: a Line hint that becomes untrue | true again with D4674: A15 leaves it as it is |
| Plan 6: the row leaves the canvas too tall | A15, `refitArrange`; the row's test under 5b |
| Plan 7: a Reset that changes nothing leaves the button | A4 `settle` |
| Plan 8, 9, 10, 11 | A10; A3 and A15; A0, A9 and A10.3; the head |
| Module 2: a line begun on a line's very tip | the design's §2 (`under`); test 7d |
| Module 3: Arrow adds once a neighbour is gone | the design's §2, A15; test 8 |
| Module 4, 5, 6 | the design's §2 (its last row; an arrow that leads nowhere), §3 |
| **The second pictures** (`D:/raptor-work/646/page/report-2.md`): J1, a joined loose end turns its neighbours' arrowheads | the design's §2 (`meet`, `reseat`); test 7d |
| J2, two saved arrows vanish | gone with D4674's reading: §10.9 |
| **The sixth version's stop:** a second line led on from a bar and deleted leaves the first with nothing linked | D4674; the design's §1 and §2; test 1b |
| The two designers' wrong cases (`redesign/opus/design.md`, `astra/design.md`) | the design's §5; A3 `unlisted`; tests 5d, 5e |
| N1; the row cut on a phone; "above the zoom control" | A15 |

## 10. What could still go wrong with it, the likeliest first
1. **The one flip that is left:** the first thing leading into a bar that already leads on, or the last taken away. For a line not saved yet the module meets it; once saved, the lines can show a pair the list has not (the design's §5, cases 1 and 2: 70 of 299 tries of case 1 on the three 2026 charts). Nothing is lost or added; the row says it and one press links it (A15). (What stood here in the sixth version, a second line led on from a bar and taken away again, is cured: 0 of 132.)
2. **An editor does more than it names** (old clean-up left in it), so the keeper reads the extra changes as his. Shown by tests 1 and 19 run through the real buttons.
3. **Something still leans on `L.pts` being the drawn points** once drawing is read only: a handle, a merge, a crossing, the search's landing. Shown by test 9.
4. **The draft and the store drift apart with nothing marked unsaved**, through a road that changes a place in one and not the other: a press ended by a redraw, a move held under a first finger, a group move that includes a ball not yet saved, a refused move while an edit waits. Shown by test 15 and by one long case: Reset, move A, group-move A and B, Undo, draw a line, Undo, Undo, then leave without saving and compare every ball's drawn place with what the screen showed before leaving.
5. **`__derived` reaches the store, or is emptied in a draft that was not saved** (a refused save, a save the chart moved on under), **or `notHis()` is not the saved chart and the app's:** a pair is then taken that was saved, or stays that was only tried. Shown by tests 5, 5a, 13, 14 and 14a.
6. **A reader or loader still fills by emptiness or truthiness** (the import, the stored-id migration `translate…`, the fold in `src/tracker/fold.ts`, a test helper), so a list emptied on purpose comes back shipped. Shown by test 16, and by emptying every bend and merge by hand, saving and reopening.
7. **The drawing left after a line is deleted can read as something the list has not** (a by-product: the bar over AVI-02 to AVI-04 deleted leaves ST-03's arrow on AVI-01's loose line, one line on each of the three 2026 charts). Nothing is added, and the chart may be saved so; where the lines still show the pair, the row says it (A15), and else the loose dot does. (On the charts as shipped no single deletion leaves such a pair any more: ST-03 → AVI-01 is no longer said, D4674.) It becomes a prerequisite only by an edit that draws, moves or turns a line on the road between the two.
   And once such a deletion is SAVED, what is left of the drawing is a drawing of its own: an arrowhead put on a plain stub that stands for nothing any more links what it then shows (2026, the bar between AVI-06's and AVI-09's lines deleted, ✓ Save, Arrow on IAT-02's stub: IAT-02 → AVI-10), as on a line he drew.
8. **A line drawn across the very tip of a loose end is joined to it, and links every event of that drawing.** It looks joined, so it is; the hint names all it linked, and Undo or Delete takes it back. Counted over every line with one corner from an event down to another, both within 260 of a loose end (`counts.mjs eye`; before the rule was narrowed → now):
   | Chart | Loose ends | Such lines | Joined one | Linked more than was drawn | Wrongly refused as a loop |
   |---|---|---|---|---|---|
   | 2024 | 14 | 2,285 | 210 → 63 | 171 → 52 | 49 → 0 |
   | 2026 | 11 | 1,349 | 69 → 13 | 44 → 12 | 32 → 0 |
   | Tx 2026 | 11 | 1,429 | 69 → 20 | 44 → 12 | 32 → 0 |
   | A/G - A/A 2026 | 6 | 387 | 9 → 9 | 0 → 0 | 0 → 0 |

   Astra's four examples are true crossings and still join: 2024, AVI-03 to T-02 (also AVI-02 and AVI-04 to T-02; its drawing's six pairs, until then shown by no arrowhead, become plain arrows and the button's row names them); 2026 and Tx 2026, CFT-03 to EPT-02 (also CFT-03 to TR-1(P)); A/G - A/A, ACG-01 to ACG-06 (also ACG-03, ACG-04 and ACG-05). For the walk, and in the pictures.
9. *(Gone: a line joining a loose end could hide a saved arrow, 22 on 2024. With the new reading, 0.)*
10. **By eye:** what `follow`, `runOn` and `unhook` leave was looked at in two drawings only, by the version before. The app's own arrow may run partly along what is left of a drawing, as two of its arrows already may. The walk looks at each kind.
11. **The seams between the module and `core.js` were read, never run:** `editChart`, `settle`, `left`, `notHis`, the row and `refitArrange`, the save, the import, the `.lend` snap, `pick`. The module alone is what §3 of the design proves.

## 11. The host's notes on the redesign (chat 629)
- **Agreed as written:** the cause, the draft and the saved chart kept apart, the one keeper of a line and its link, a move that names its balls.
- **The Font-box case of `msq-fix2-trksave`** is turned round as §4 says, never held by a new gate question before every edit: a refusal takes a man
  moved between squadrons (`man-moved`), and the rule that a font waits for ✓ Save is older than the case. Told to him with the others (D4503).
- **Found by the redesign, each to be pressed or put in a test before it is believed:** a prerequisite a shipped line stands for, taken out in the
  event's window, comes back with the next line drawn (§4, to add 1); the Undo of a ball's move lights ✓ Save changes with nothing to save;
  Edit events takes a list whose prerequisites loop (not this job: filed); a line joined to a moved ball may be routed differently when the
  chart is opened again (cured here, A3: [TRK-LINE-REROUTED]).
- **Decided, 28 Dec 26:** what ↺ Reset layout does (1A, 2A, D4672; the page he answered: `raptor-port/docs/mock/2026-12-28-tracker-reset/`). **Still to show him
  before anything of this plan is built (D4673, D1625):** his three steps, 2024's mended drawing, A15's row, its home and every new word, each with its picture. **To ask him with them:** Arrow on a saved line (only hides and shows, recommended, or turns it round and links anew, as today); 2024's three other drawings with no arrowhead (an arrowhead each, recommended, or left as they are); whether the event a second line reaches also needs the events hanging under the bar (no, recommended: the design's §5); the row that says what the lines show and the list has not (A15, recommended); and Reset keeping the prerequisite of a line not yet saved (the agent's reading of D4672: yes).
- **Settled by the second read:** nothing counts an Undo of the Tracker that a chart edit no longer runs (`trackerWork`): a chart edit and its Undo write nothing, a move writes once and its
  Undo once, a record A5 removes reads as nothing. Both readers traced it; Astra's exception, a needless whole-chart save, is met by A7. Nothing leans on a move's Undo lighting ✓ Save changes.
- **The host's checks of the module:** the design document's §3. Data only: no picture of a cut line has been looked at by the host.

Files it changes: raptor-port/src/tracker/data/layouts.js, raptor-port/src/tracker/data/syllabi.js, raptor-port/src/tracker/app/keeper.js, raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/App.jsx, raptor-port/src/tracker/components/ArrangeTools.jsx, raptor-port/src/tracker/tracker.css, raptor-port/src/tracker/keeper.test.ts, raptor-port/src/tracker/app/fileFormat.test.ts, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/scripts/handpass/trk-line-link-press.mjs, raptor-port/scripts/handpass/trk-line-link-pictures.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md
