# [TRK-LINE-LOSES-LINK] and [TRK-EXPORT-NOT-FULL] — the design and the build plan

28 Dec 26, written by Opus before any app code changed. His word: "yes, fix those two faults in talon". Tier FULL, high
risk (saved data). Part A is built first, part B in the same pull request.

**The fourth version. NOT TO BE BUILT until it is read (Astra, and a fresh Opus, blind to each other) and the plan check has cleared it.** The saving half is a fresh Fable's
redesign (`D:/raptor-work/629/readers/redesign-fable-report.md`), corrected by four readers. What holds a drawn line and its prerequisite together (A3, A4, A10) is his D4673, "yes for the mix" (28 Dec 26), designed after
D4597's stop on his word: `raptor-port/docs/superpowers/plans/2026-12-28-tracker-keeper-design.md`, whose §4 is the module to build. Where the two differ, this plan stands.
If a reader finds a saved prerequisite lost by a line edit, or one added that nobody saved, typed or drew, stop and tell him.
§2 to §5 are the design, the tests and the order; §6 to §8 what the first version's readers asked; §9 the second and third reads' finds against this version; §10 what could still go wrong; §11 the host's
notes. Earlier versions are in git (`3eae201190`, `538d744852`, `5caefbc677`).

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
| `applyCharts` (Import) | WHOLE | the file | the file's layout (unchanged; a file whose chart holds no layout leaves the stored one, as today) |
No other function writes a layout record. `saveLayout` is deleted.

### A1. One loader rule — `effectiveLayout(stored, sylId, events)` (new, synchronous)
Takes the parsed stored record (or `{}`), a chart id and that chart's events. Returns a NEW object. A key of the six (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) that is absent, **or not of its kind** (`null`, a list where a record belongs), takes a clone of the chart's shipped value or, where there is none, an empty one; a key that is present and of its kind is taken as written, empty or not. `__derived` is emptied: all that is stored is saved (D4673).
How: fill every event's place by A9's rule, call `load({ SYL: events, layout: full }, shippedChart(sylId)).layout`, then take away the places `stored` had not.
- `loadLayout`, `trkReloadCurrentFromMem`, `trkWriteRecords`: `layout = effectiveLayout(sParse(…, {}, 'object'), curSylId(), SYL); loadEdgeMeta()`. (In `trkWriteRecords` the event list is rebuilt after the layout today: there the layout is read after it.)
- `loadEdgeMeta` loses its shipped fallback: `edgeMeta = layout.__edgeMeta; merges = new Set(layout.__merges); unmerges = new Set(layout.__unmerges)`. `loadLineDefaults` is deleted (folded in).
- Consequence: a stored record with a place and nothing else (`{"ACG-07":{…}}`) still takes the chart's own lines; a record ✓ Save wrote carries all six keys and is read back exactly. A layout already stored with an empty `__edgeMeta` on a shipped chart no longer pulls the shipped bends: stored data, D56.

### A2. The draft's picture
- `textOf({ SYL, layout })` → `{ syl, lay }`, two texts. `lay` writes the six keys first, in one fixed order, their object keys and the two merge lists sorted (`__lines` and `__derived` keep their order), then the places by name. Every picture that is kept or compared is made by it, so equal charts are equal texts (Opus S1).
- `draftSnap()` = `saveEdgeMeta(); return textOf({ SYL, layout })`: the one function that takes the draft's picture. `notePress`, `holdFirstFinger`, `startDrag`, `startGroupDrag` use it.
- `applyDraft(s)` → `SYL = JSON.parse(s.syl); byid rebuilt; layout = JSON.parse(s.lay); loadEdgeMeta(); selEdge = null; keepPicks()`. Writes nothing, marks nothing. Every put-back of a chart picture goes through it (`cancelGestures` and `takeBackFirstFinger` too, which then set their own picks).
- `keepPicks()`: drops `connectSrc`, `mergeFirst`, `selLine`, each of `selBalls`, or a half-drawn line whose start names something, that is no longer on the chart (Opus S3, Astra 7).
- `clearPicks()`: `connectSrc, mergeFirst, drawing, selLine, selEdge = null; selBalls = new Set()`. Run by `loadCourseNow`, `emptyForMove`, `leaveFlowEdits` (its own line today) and `toggleArrange` on leaving. So a pick begun on one chart never ends on another, a clean switch included (Astra 7), and no line stays blue after Done.

### A3. The keeper — `src/tracker/app/keeper.js`, new, pure, no imports (D4673)
**Built as the design document's §4 has it; its §1 and §2 are the rule and how a drawing is read, its §3 what was checked.** Nothing in it draws, stores or keeps anything. A line gets no new stored field.

| Exported | Takes | Returns |
|---|---|---|
| `load(chart, shipped)` | a chart as stored | the six keys filled, `__derived` emptied |
| `edit(chart, kind, change, lib)` | the draft before; the raw edit | `{ ok, chart, kept, joined }`: `kept` = saved pairs this edit left without a line, `joined` = loose ends it joined. Or `{ ok: false, loop, way }` (`way` = the events of the loop, in order), or `{ ok: false, ring }` |
| `turn(chart, id, lib)` | a drawn line | the Arrow button's next state that makes no loop; `loop`, `way` = the one passed over |
| `resetWith(chart, shipped, lib)` | the draft; the app's chart or null | `{ chart, off }`; `off` = app prerequisites that would loop with one he made |
| `fit(chart, lib)` | a drawing over a list it was not drawn for | the drawing cut to that list |
| `read(lines, on, held)`, `drawings(lines)`, `head`, `says(chart)` | `on` = Map id → event; `held` = the pairs saved or typed since | the pairs shown, the ends, the stretches with no arrowhead; the joined groups |

**What `edit` does:** drop prerequisites naming an event that is not there; if no line and no pair changed, return (bends, letters, merges, an added event or prerequisite stop here). A line edit: loosen what rested on a deleted line, join the
loose ends that lie on the line in his hand, read the drawing, and set the list by §1's rule, or refuse. A list edit: cut the drawing until it says nothing the list lacks. Then run on the ends whose arrow went, and clean up bends, places, letters and crossings of what went.

**In `core.js`:**
```
const LIB = { use(c) { SYL = c.SYL; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = c.layout; edgeMeta = layout.__edgeMeta || {}; }, linePts, anchorPt };
/* the app's globals lent to the keeper, and put back */
function keep(fn) { const k = [SYL, byid, layout, edgeMeta, merges, unmerges]; try { return fn(); } finally { [SYL, byid, layout, edgeMeta, merges, unmerges] = k; } }
const shippedChart = id => { const b = baseOf(id); return b && DEFAULT_LAYOUTS[b] ? { SYL: SYLLABI[b], layout: DEFAULT_LAYOUTS[b] } : null; };
```
- `stage` may take an arrow's points from `edgePts(p, c)` directly; in the module they are sampled through `anchorPt`.
- `lineCoveredPairs()` = `says({ SYL, layout })` less the arrows some line rests on. `lineFlow`, `lineComponents`, `deriveLineLinks` and `DERIVED` go.
- **`snapAnchor` passes over the line in hand and every line that rests on it, directly or through others** (Opus 4), so a junction's dot is never put on what hangs from it. `ring` is the keeper's own guard behind it; the hint bar then says nothing and the end stays loose.
- **`leftOver()`** = the pairs the SAVED chart's drawing shows (`savedText`, A7), still in the draft's list, that no line shows now. It is what the new button names and removes (A15): one `editChart('listEdit', …)` that filters exactly those, and only those still left over at the press.

**Drawing never changes the chart (Astra 5):**
- `linePts` loses its write-back (`if (!depth) L.pts = …`).
- `computeFlow` keeps `_b` in a local map, not on the events.
- `snapStraight` works on `linePts(A)` and `linePts(B)` and writes `B.pts` only if it changed something.
- `.lvert` starts from `linePts(L)`, not `L.pts`, and writes `L.pts` at the first movement; `.linehandle` and `.lend` the same.
- This also cures [TRK-LINE-REROUTED].

### A4. The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (liveGestures.size && cancelGestures()) renderBoard(); before = draftSnap(); }     // a press in the hand ends first; a handle's own lift hands in its `before`
  /* inside `change` every line and event is found again by its id: the chart handed over is a fresh copy (Astra 7, Opus 7) */
  return settle(before, keep(() => edit(draftOf(before), kind, c => { LIB.use(c); loadEdgeMeta(); change(); saveEdgeMeta(); c.SYL = SYL; c.layout = layout; }, LIB)));
}
function settle(before, r) {
  if (!r.ok) { applyDraft(before); return { ok: false, loop: r.loop, way: r.way, made: [] }; }
  const now = textOf(r.chart);
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ok: true, same: true, made: [], loop: r.loop, way: r.way, off: r.off }; }
  applyDraft(now); pushStep({ syl: before.syl, lay: before.lay }); markDirty();
  return { ok: true, loop: r.loop, way: r.way, off: r.off, kept: r.kept, made: /* pairs in now's list and not in before's, as 'P → K' */, gone: /* the other way round */ };
}
```
`draftOf(s)` = `{ SYL: JSON.parse(s.syl), layout: JSON.parse(s.lay) }`. No store write. `markDirty()` is called here and from a chart step's Undo/Redo only. The caller redraws, says its hint, and sets its own picks *after* the call.

| Editor | Kind | Its raw change, and nothing more |
|---|---|---|
| `finishLine` | drawLine | push the line |
| `deleteLine` | delLine | remove that line only; its loosening of others goes |
| `.lend` lift | moveEnd | set `L.pts` and `L[key]` |
| `arrowClick`, drawn line | none | `settle(before, keep(() => turn(draftOf(before), id, LIB)))` |
| `arrowClick` on an ordinary arrow, `insertBend`, `.lvert`, `.linehandle`, `applyEndSnap` on the same event | bend | as today |
| `applyEndSnap` to another event | listEdit | move the prerequisite and its bend; its three refusals stay in front |
| `.edgehit` with Delete | delLink | filter the prerequisite |
| `connectClick`, `addModule` | addLink, addEvent | as today, own refusals in front |
| `saveEdit`, `saveSylText` | listEdit | as today; the "drop edge styling" lines go |
| `deleteEvents` | delEvent | `SYL = SYL.filter(…)` only; its whole clean-up block goes |
| `setFont`, `mergeClick` | font, merge | as today |

- **The four handle presses** take `before = draftSnap()` as their first statement. Their cancel is `applyDraft(before); renderBoard()`.
- **A refusal** can only come from a line drawn, turned or re-ended. It is said: `flashHint('That would create a loop.')`.

- **A pinch still takes back what its first finger did (D134; Astra 6, Opus 3).** Delete, Merge's second line and the tap that ends a drawn line edit at the finger's landing: `editChart` cancels only a LIVE drag (`liveGestures.size`), so
  `firstFinger` and its picture stand and `takeBackFirstFinger` finds them. Its own comparison is made on `draftSnap()`'s text, never on a raw `JSON.stringify(layout)`.
- **One thing is picked at a time (Astra 9):** picking a line clears `selEdge`, picking an arrow clears `selLine`. `arrowClick` empties the hand, then finds its line, then takes `before`.
- **The hand is empty first (Astra 12).** An edit from anywhere but the handle's own lift ends every press still held (`cancelGestures`, which puts the chart back as it was before that press) before it takes its picture. So Font, Arrow or Done pressed with a line's end in the other hand never takes in the loose end; `toggleArrange` begins with the same.

### A5. A ball's place — `storePlaces(at, places)` (new)
`at` = `{ course, sylId }` noted when the press began (Opus N4). `places` is `{ id: {x,y} | null }`; null takes the stored place away. Reads `sParse(memGet(kLayoutFor(at.course, at.sylId)), {}, 'object')`. For each id that is on the SAVED chart (`sylSource(at.sylId)`) **and is not one of the six keys** (an event may be called `__practice`): notes `prev[id]` (the stored place, or null), then sets or deletes it. If nothing changed, writes nothing. If the record is left with no key at all it is removed (`delKey`), else `sSet(…)`: one command. While a save of that chart is under way (A7), every id handed in, on the saved chart or not, is also noted in `saveFlight.places`. Returns `{ ok: TRK_REFUSED_N unchanged, prev }`. It never adds one of the six keys and never looks at the draft.

**A move.** At the first movement (`moveBall`, `moveGroup`, where `pushChartStep(drag.snap)` is today): `mv = { at, entry: { mv: { was: {id: the ball's own place in the draft, or null}, st: null } }, snap: drag.snap, redo: redoStack, dirty: sylDirty, ids }` and `pushStep(mv.entry)`.
`finishMove(mv)` (from `endDrag` / `endGroupDrag`, in place of `saveLayout()`):
- a first finger still held (`firstFinger`): `firstFinger.move = mv; return` (`releaseFirstFinger` runs `finishMove(f.move)`; a take-back simply drops it). This replaces `firstFinger.save`.
- `r = storePlaces(mv.at, the draft places of mv.ids)`; ok → `mv.entry.mv.st = r.prev`.
- refused → the press never happened: `applyDraft(mv.snap)`; if the top of the Undo list is `mv.entry`, pop it and `redoStack = mv.redo`; `sylDirty = mv.dirty`; redraw. (`lastPush`, `chartStepIsNoop`, `dropRefusedStep` are deleted: the move knows its own step.)
- **A redraw that ends a press** (`endPressesOnRedraw`, called inside `renderBoard`): the moves it ends are collected there and finished once, after that `renderBoard` has drawn (Opus N3), so a refused one never redraws inside a redraw. "What it had done stands, as at a lift" is then true of the store too.

### A6. The history — one list, three kinds of step
- CHART step `{ syl, lay, t }`: apply = `applyDraft(u); markDirty()`. Stores nothing and runs NO command.
- MOVE step `{ mv: { was, st }, t }`: `applyMoveStep(u, rev)` = `layout = Object.assign({}, layout)` (copy first, so a refusal puts the old object back); each id still on the chart takes `was[id]` or loses its own place; `rev.mv.st = storePlaces({ course, sylId: curSylId() }, u.mv.st || {}).prev`. Does NOT mark the chart unsaved.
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
if (at.syl === was.syl && at.lay === was.lay) { clearDirty(); refreshSyl(); renderBoard(); renderSide(); setSaveStatus('no changes to save', 'ok'); return true; }   // Astra 4, 9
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
  const now = draftSnap(), kept = textOf({ SYL: def, layout: lay });
  layout.__derived = the draft's pairs the saved list has not;      // drawn while the save was reading: still a line's
  if (now, so changed, is kept) { clearDirty(); the redraw and the words as today }
  else { undoStack = []; redoStack = []; sylDirty = true; notify(); }   // the chart moved on meanwhile: ✓ Save stays lit
}
return true;      // every asker (Logout, a pick, Duplicate, Export) goes on only on true (Astra 8)
```
- **`savedText(id)`** = `textOf({ SYL: sylSource(id) || [], layout: effectiveLayout(the stored record, id, that list) })`: **the chart as it is SAVED now**, never a picture taken earlier. A ball's move writes the store by itself, so any earlier picture stops being the saved chart (Astra 4, both ways). Which places are stored, and which are only the map's, is part of the text, so a Reset over a stored move is a change.
- Marks sweep, event list and layout are one gesture, one saved group. The key is the id taken at the press.
- **An Undo of a move made while the save was reading** also corrects `saveFlight.places` (Astra 10): `applyMoveStep` hands its places to `storePlaces`, which notes them there like any other.
- **The history empties at the end of a save, as it does today**, also where the chart moved on in the moment it was reading. Keeping the steps made in that moment (Astra 14) is not taken: a move's step remembers the stored place from before it, which the save then writes over, so its Undo could leave a ball in one place on screen and in another in the store. No presses are known that reach that moment; what is lost there is one Undo, never work.

### A8. A refused command — `trkStore.capture` / `restore`
- `capture` adds four references: `lay: layout, em: edgeMeta, mg: merges, un: unmerges`. Nothing copied: as cheap as it is.
- `restore`: as today, and **before its last line** (`renderBoard(); renderSide(); notify()`), right after `trkReloadCurrentFromMem(false)`: `if (snap.sylDirty) { layout = snap.lay; edgeMeta = snap.em; merges = snap.mg; unmerges = snap.un; }` (Opus S4: after the drawing, a refused ✓ Save would leave the saved chart on screen). With nothing unsaved it is exactly today's (re-read from the store). With an edit waiting, the draft he had is put back by reference, as `SYL` already is. The one caller that changes the draft in place before its command, a ball's move, puts its own change back (`finishMove`).
- `trkWriteRecords`, a layout record of the chart on screen arriving: nothing unsaved → as today; an edit waiting → only the places that differ between the record before and after are laid onto the draft (copy first), nothing else. `LEAVE others-change`: this is the least that does not make it worse, not a design of it.

### A9. Two readers, never mixed (replaces `layoutSnapshotFor`'s `live || saved || own`)
- `savedLayoutFor(sylId, events)` (async; keep the exported name `layoutSnapshotFor` for it): `eff = effectiveLayout(stored record of that chart, sylId, events)`; each event's place `eff[id] || map[id] || auto[id] || 60,60` (map and auto as today); the six keys cloned from `eff`. Never reads `layout`. Used by `collectCharts` (Export) only.
- `draftLayoutCopy()` (sync): each event of `SYL` at `layout[id] || map[id] || auto[id] || 60,60` (map = `defaultLayoutOf(curSylId()) || bestDefaultLayout(evs)`, auto = `computeFlow(copy).pos`, computed here, not read from `BORROW` / `AUTO`); the six keys cloned from the draft after `saveEdgeMeta()`. Never reads the store. Used by `dupSyl` and the load's repair. `snapshotLayout` is deleted.
- **Import, "Replace it", with a chart that brings an event list and no layout (Astra 5):** the stored drawing is kept, and `fit` cuts it to the incoming list in the same gesture. A drawn line that is not an object with an `id` and `pts` is dropped by the file's reader (Astra 11).

### A10. ↺ Reset layout — `resetLayoutClick` (his D4672, 28 Dec 26: 1A, 2A)
`cancelGestures()`; the question; then `settle(before, { ok: true, ...keep(() => resetWith(draftOf(before), shippedChart(curSylId()), LIB)) })`. It stores nothing until ✓ Save changes. In the app, `resetWith`'s first loop is simply `delete lay[k]`: on a shipped chart no place and the map's place are the same.

1. **Every chart:** places go; letter sizes are the chart's own; his bends and his arrow-with-arrow crossings stay; every prerequisite in the list stays and none is a line's to take any more. On a copy or a chart he made every line goes.
2. **A chart the app ships:** the app's lines come back as shipped, and each app prerequisite the list lacks comes back unless it would loop.
3. **An app line still cannot come back in two cases only:** its own event is deleted, or the whole of one side of its drawing is; or it would loop with a prerequisite in his list. Nothing of his gives way (the rule before this one let a turned app line's own pair go).
4. **An event that needs exactly what the shipped one needs takes the shipped order** (Opus 6), so the chart does not go on reading "✎ edited".

If `off` is not empty, the hint names it (A15).

**Its question, in new words on a chart the app ships** (built only once he has seen the picture, D1625). The first line and the blank line stay as today: "Reset this syllabus back to the course-map layout?" Then:
- no line added: "This puts every box back where the map has it. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
- one: "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
- more: "This puts every box back where the map has it AND deletes the 3 lines added to this chart. Any prerequisites they created stay. The chart’s own lines come back as they were first drawn, with the prerequisites they stand for."
"Added" is counted by id: a drawn line whose id is in no shipped line of that chart. On a copy or a chart someone made both of today's questions stay word for word.
**What cannot come back is said after it** (`off`, in the hint bar), not worked out before the question (Astra 10): it is one rare line, and Undo takes the Reset back. HIS to decide, with the picture; recommended yes.

### A11. "Revert edits only" — `delSyl`, the `alt` branch
Inside the sweep's own gesture, beside the event list: `rec` = the stored layout record; keep only the places of events in the shipped list; every one of the six keys and every other place goes; an empty result removes the record. So the shipped lines, made-list, bends and letter sizes come back by absence, his moved balls stay, and a place of an event the revert removes goes with it (find 11). The shipped lines come back with the way they were shipped (`load` reads it at the map's own places), so a moved ball under one changes nothing (Astra 1). Reads the store, never the draft. Words unchanged.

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
| Import | the file | each chart's layout whole, as the file has it; none in the file: the stored one, cut to the new list (`fit`) | after `leaveFlowEdits`' Discard (unchanged) |
| Export | the store only (`sylSource`, `savedLayoutFor`) | a file | after its question; "Save, then export" saves first |
| Pick of another squadron, the view switch, sign-out | — | "Save them" = `persistSyl`; "Discard them" = the chart re-read from the store, self-saved places kept | at the answer; the press cancelled first, as today |
| Load's own repair | the draft just loaded | the whole layout, every event placed (`draftLayoutCopy`) | at the load of a custom chart short of places, nothing unsaved |

### A14. What the design deletes
`saveLayout`; `loadLineDefaults`; `loadEdgeMeta`'s shipped fallback; `snapshotLayout` and the three-way mix in `layoutSnapshotFor`; `lineFlow`, `lineComponents`, `deriveLineLinks`, `DERIVED`; `linePts`' write-back; `deleteLine`'s loosening of what rested on the line; `saveEdit`'s and `saveSylText`'s "drop edge styling" lines; `deleteEvents`' clean-up block; `applyHistData`'s write; `lastPush`, `chartStepIsNoop`, `dropRefusedStep`; `firstFinger.save`; the `.linehandle`'s cancel bookkeeping and the `.lvert` / `.lend` own put-backs; `pushUndo` (every caller goes through `editChart`).

### A15. What a person newly meets
**One new button, and new words, each shown to him first (D1625, D4673):**
- **After a line edit that leaves saved prerequisites without a line** the hint bar names them and offers the button: "Kept as plain arrows: AVI-06 → IAT-02, AVI-06 → AVI-10." and "Remove them". It stands while any is left over, through further edits, till ✓ Save changes, another chart or Done; joining the lines again takes it away by itself. More than four are named as "AVI-06 → IAT-02 and 7 more", the whole list on a press.
- **An Arrow press on a saved line** cannot turn it round (its saved prerequisite the other way would loop): it only shows or hides the arrowhead, and the hint says why: "T-05 → OPS-04 is saved. Remove that prerequisite first to turn this line round."
- **A stretch of plain lines with no arrowhead**, drawn new: "Line drawn. Add an arrow to show which way it goes." Nothing is linked until then. Its saved prerequisites stand.
- **Loose ends joined by the line just drawn** are named with what it linked, as today's "Linked …".
- **"That would create a loop."** where a line is drawn, joined or turned.
- **Reset's question** (A10) and its hint for an app line that stays off.
- ↺ Reset on a chart the app ships brings the app's own lines back at once and takes only the lines a person drew (D4672), and its question says so in new words. An app line can still stay off in two cases: its own event was deleted (or every event of one side of its drawing), or it would loop with a prerequisite he made himself. Where an event of a joined app drawing was deleted, the rest of that drawing comes back trimmed.
- A prerequisite he took out by hand comes back at a Reset if one of the app's lines stands for it. An app line he re-ended goes back, and the prerequisite its new end made stays as a plain arrow.
- After ↺ Reset: ✓ Save changes lights, and every leaving question he already knows now asks (another chart or course, Export, Duplicate, Import, Logout, a pick, the view switch, closing the page). A saved Reset on a shipped chart is final. A Reset that changes nothing lights nothing and makes no Undo step.
- After the Undo of a ball's move: ✓ Save changes no longer lights (today `applyHistData` lights it for nothing). A letter size chosen again unchanged makes no step and lights nothing.
- Taking out an arrow or an event leaves the lines that rested on it, now running to the event itself. Taking one prerequisite out of a joined drawing, in the event's window or in Edit events, trims that branch; the app draws plain arrows for whatever else the trimmed branch stood for. A single line goes with its prerequisite.
- Until ✓ Save changes a prerequisite follows its line; once saved it stays, as a plain arrow, whatever is done to the line (D4673). Every event that meets where a line is joined is linked, as today and as the Line hint says.
- A line that would make a loop is not drawn or joined; the hint bar says "That would create a loop." Turning one passes over the way that would loop; "no arrow" is always reachable.
- Where a ball stands never changes what a line says; lines keep their shape when a ball is moved and moved back. An event's window saved with only its crew or note changed lights nothing (Opus 12).
- A pick begun on one chart (Connect, Merge, a half-drawn line) is dropped when another opens; a picked line is no longer blue after Done.
- "Revert edits only" also drops his drawn lines, bends and letter sizes on that chart (D464: told before "merge live", with the export reminder).
Not changed: every other word, colour and size; marks; the file's format; the stored records' shape (`__derived` is stored empty).

## 3. Part B — Export (his D4670, the approved drawing)
`core.js`: `let copyFill = null`.
- `setCopyOpt('students', true)`: `copyFill = { before: copyPick, touched: false }`, then every syllabus ticked.
- `setCopyOpt('students', false)`: `if (copyFill && !copyFill.touched) copyPick = copyFill.before; copyFill = null`.
- `setCopyPick`, `setCopyPickAll`: `if (copyFill) copyFill.touched = true`.
- `openCopy`, `closeCopy`: `copyFill = null`.
- `copyListForCount()` → `(copyFill && !copyFill.touched) ? copyFill.before : copyPick`: the list as HE last set it.
`components/Modals.jsx`, `CopyModalInner`: `ticks` is built from `core.copyListForCount()`; `opened` stays the window's opening state for its whole visit; nothing else changes. So the list counts as his box only while the list he set himself differs from how the window opened (D3613): one tick then Escape is one box; a list he changed before the tick, or after it, is his second box. "Changed by hand in between" is read as any press on the list after the tick, even one that leaves it all ticked: a reading, to be named to him.
The window's words are untouched. Astra's 12 (both boxes ticked, one syllabus unticked by hand, the window still says "Tick both for a full backup") stays open as D4670 leaves it: any new wording is a picture first.

## 4. Tests
**The four files of the first read pass whole** (`trk-line-link`, `trk-chart-edits`, `trk-chart-halves`, `trk-export-full`), by the redesign's trace and both readers', and so does `trk-chart-keeper` (the second read's finds and D4672). None expects the wrong thing. `trk-chart-strays` holds three faults that are jobs of their own ([TRK-ARROW-SAYS-OTHER], [TRK-NEW-CODE-OLD-MARKS], [TRK-EVENT-RESERVED-NAME]): it leaves this pull request, kept with those jobs, so the run is green without one test weakened.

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
The last one is the order's point 6 ("the refusals pinned today stay as they are") and cannot stay as written under ANY design in which a font change stores nothing before ✓ Save: there is nothing to refuse at the edit. It needs a man moved between squadrons (`man-moved`), so no new gate question is built for it (D4568). The other three cases of that file, all of `trk-refusals` and all of `msq-warfix-trk-refused` pass unchanged, by the redesign's trace.

**Likely to need a look, not read by either reader:** any case in the wider Tracker suite or the smoke that undoes a ball's move and then expects ✓ Save changes or its question; any that reads a `:lay:` row after a line, font or merge edit with no Save; any that presses ✓ Save with nothing unsaved and expects "saved"; `msq-night-press-held`'s drawn-line set-up; any that calls `lineComponents` or reads `L.pts` after a drawing.

**Tests that need another preparation (third read):** the smoke's Save case sets the unsaved flag alone (make a real edit); its Font case reloads without Save (save first, and check apart that an unsaved font is dropped); `trk-restore`'s event taken out goes through the editor; the third grey-words case needs two Undos;
test 3 below needs an event edit before "Revert edits only" is offered. `trk-chart-keeper`'s cases that expect a saved line's prerequisite to go with it turn round (D4673): list each for him (D4503).

**Tests to add** (each fails on today's code or guards the new rule):
1. `keeper.test.ts`, no screen, written BEFORE the module is built and failing on today's code, **its judge a second reader that follows the lines as they are drawn and shares no code with the keeper** (Fable, Astra; the trial's is `seen` in
   `D:/raptor-work/636/mix/fuzz.mjs`): on each of the four shipped charts and a copy of it, one edit at a time, then runs of eight with a fixed seed: every prerequisite out (by the arrow and by the list), every event out, every arrow re-ended, every line deleted, turned,
   re-ended (on an event, a line, an arrow, loose) and put back, every ball moved then any edit. After each: a line edit takes out no saved pair; the list holds nothing that is not saved, typed or drawn; a list edit changes only the pairs it names; every plain road in the picture
   is in the list; every end is on something there; every line put back gives the chart's own list; a Reset loses nothing, and a second one is identical. About a minute: four files of cases, side by side.
2. The same through the real buttons, on shipped 2026: ACG-02 keeps exactly ST-02 by all four roads (Astra 2: the event's window, the arrow deleted, ACG-01 deleted, the arrow's end put elsewhere); T-04 out of TR(S)-1 leaves ST-04, ST-05, OPS-02 and OPS-03 (Opus STOP 1).
3. AVI-06 moved down level with AVI-10, reopened, a letter size, ✓ Save: no prerequisite changed; with Undo, Redo and "Revert edits only" (Astra 1). A ball joined by a new line moved below the joint: the next edit works (Opus STOP 2).
4. After each of the 16 edits, on the small chart and on shipped 2026 after a ball's move: every pair a drawing says is in the list, `__derived` is inside both, every line end names something there.
5. A line drawn then deleted before Save: list and lines as before. The same after Save: its prerequisite stays as a plain arrow, the button names it, one press removes it, Undo brings it back, and it goes away by itself when the line is drawn again.
6. An app line deleted, joined by hand, Reset, Undo, Redo, Save, reopened, Reset again, the line deleted: his prerequisite stays (Astra 3, Opus S2). The same with his own line drawn in its place.
7. Both orders of the third read's find (OPS-04 → T-05 loosened, turned, his own line T-05 → OPS-04, the app line joined again, Reset): his prerequisite stays, 81 lines are there, and the hint names the one left off. A second Reset is the same, with T-04 out of TR(S)-1 and
   ST-04's line put on T-04 first (Astra 2). A line's end put on its own event is refused (Astra 3).
7a. His picture, 2026: the bar under AVI-06 to AVI-09 deleted and drawn again exactly where it was: the two middle lines and the arrow are joined, no arrow is left over. The shared arrow turned on a chart not yet saved turns all eight; on a saved one only its head goes and comes. AVI-07's line let go, the ball moved far
   below, joined again, moved back: nothing changed. Two drawings joined by an arrow gain only the pairs along it. AVI-06's amber dot moved 14 each way: the lines still meet (Opus 4).
7b. A drawing of plain lines alone links nothing; one arrowhead then links every event before it to every event after it; on 2024 the four such drawings go on hiding the 22 arrows they stand for, and a prerequisite taken out between two of their events trims that branch.
7c. An import that brings 2026's own list and no layout, over a chart with a saved line of his own: his line goes, his moved balls stay (Astra 5).
8. A line over ACG-06 → ACG-07, Arrow pressed four times: "no arrow" is reached and nothing turns (Astra 11).
9. A ball moved, then a bend handle dragged; a ball moved, then two lines merged: the line does not jump. ST-02 moved and undone, a letter size, ✓ Save: the stored lines are the shipped ones (Astra 5). A source guard: `linePts`, `allRoutes`, `computeFlow` and `renderBoard` leave the chart's text unchanged.
10. A plain line drawn into a joined drawing, a ball moved past its other end, export, wipe, import: the same prerequisites and picture; `__derived` empty in the file.
11. Undo, a Reset and a chart switch, each after the first half of Connect, Merge and Line; a clean switch from 2026 to 2024 with AAM-12 picked in Connect (Astra 7); a line drawn, Undo, then Delete: the tool comes on (Opus S3).
11a. A pinch whose first finger landed on a drawn line with Delete, on Merge's second line, or as the tap that ends a drawn line: everything as before the finger (D134).
12. A line's end held away, then Font, Arrow, Done, Escape and ✓ Save by the other hand: the end is back where it was, the edit alone is a step (Astra 12).
13. ✓ Save against the saved chart (Astra 4): Reset, Save, reopened, Font 12, ACG-07 moved, Reset, Save, reopened: the Reset holds. A ball moved, Font, Undo, Undo, Save: nothing stored; the same on a newly added squadron, whose adding can still be undone.
14. ✓ Save changes is one saved group holding the chart row AND the layout row; "Save them" at a pick and at Logout stores both. With delayed reads: a second Save pressed meanwhile; a ball of an event being added moved meanwhile; one of an event being deleted (Astra 14). "Save them" at Logout and at a pick goes on; refused, it does not (Astra 8).
15. A ball's drag ended by a redraw is stored where it was dropped. A move finished while a first finger is still counted, then taken back by a second finger: nothing stored, the chart as before. An event called `__practice` moved: its place is stored (Astra 13's part of A5).
16. Reset, Save, Export all, the store emptied, Import: the chart is what the Reset showed (each shipped chart). A file whose layout holds `"__edgeMeta": null` still draws (Opus S5).
17. D4672, on each of the four shipped charts: an app line deleted, one bent out of shape, one of his own drawn, a ball moved, Reset: every line, live crossing and place is the app's, his line is gone, its prerequisite stands, and the deleted app line's prerequisite is back. (Live crossings only: A/G - A/A ships eight that name no line and 2024 two; they are left as they are.) On a copy of 2026: Reset takes all 82 lines and no prerequisite.
18. The loop refusal at each of its places (Line, a line's end dropped), with its hint, the chart unchanged.
19. A source guard: `.prereqs =`, `.prereqs.push` and `__lines` are written only inside an `editChart` change or `keeper.js`.
20. Part B (Astra's cases): None; All when every one is already ticked; "Students & courses" ticked twice; opened again after Cancel; a filled list put back by hand to how the window opened.
Break tests: `follow`, `runOn`, `unhook`, `fit`, the joining of loose ends, the by-product rule and the emptied `__derived` in `keeper.js`; A5, A6, A7's compare with the saved chart and its `saveFlight`, A8, A9, A11, `keepPicks`, `clearPicks` and the empty hand of A4, each taken out: its case fails.

## 5. Order
1. Beside the build: the page of pictures to him (D1625) of the new words of A15 and what each looks like. **The words wait for his answer; what the parts do is built meanwhile only where D4672 or his 9 Sep 26 rule already settles it.** What Reset does is answered (D4672).
2. Part A in one change: A1, A2 and the drawing made read only first (no behaviour change), then `keeper.js` with test 1, then A3 to A8 together (the moment the editors stop writing, ✓ Save must write), then A9 to A12; the turned tests and the added ones; the contract's words in `ui-contracts.md` (what waits: every structure edit, ↺ Reset among them, and the Undo of one; what does not: a moved ball and the Undo of its move), written by Opus and read by a fresh Opus; in `data-schema.md` and `data-model.md`: that `__derived` is stored empty, and that a layout record holds all six keys once ✓ Save, Duplicate, an import or the custom chart's repair has written it, and only places before.
3. Part B in the same pull request, before the walk (its drawing is approved; Astra's 13).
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

## 9. Every find of the second read against this version (28 Dec 26, written in by chat 636)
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
| Opus N1, Astra 9: a loose end touching what it does not join | A3 step 6; the walk looks at each |
| Opus N2 | A3, "Which way a line runs" and step 3 |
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
| Astra 13: reserved names, missing references | the names, [TRK-EVENT-RESERVED-NAME]; `__practice` A5; references to a gone event, A3 step 1 |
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
| Astra, A9's repair and a file with no layout | A0: today's condition stays, said |

## 10. What could still go wrong with it, the likeliest first
1. **An editor does more than it names** (old clean-up left in it), so the keeper reads the extra changes as his. Shown by tests 1 and 19 run through the real buttons.
2. **Something still leans on `L.pts` being the drawn points** once drawing is read only: a handle, a merge, a crossing, the search's landing. Shown by test 9.
3. **The draft and the store drift apart with nothing marked unsaved**, through a road that changes a place in one and not the other: a press ended by a redraw, a move held under a first finger, a group move that includes a ball not yet saved, a refused move while an edit waits. Shown by test 15 and by one long case: Reset, move A, group-move A and B, Undo, draw a line, Undo, Undo, then leave without saving and compare every ball's drawn place with what the screen showed before leaving.
4. **`__derived` reaches the store, or is emptied in a draft that was not saved** (a refused save, a save the chart moved on under): a pair is then taken that was saved, or stays that was only tried. Shown by tests 5, 13 and 14.
5. **A reader or loader still fills by emptiness or truthiness** (the import, the stored-id migration `translate…`, the fold in `src/tracker/fold.ts`, a test helper), so a list emptied on purpose comes back shipped. Shown by test 16, and by emptying every bend and merge by hand, saving and reopening.
6. **The drawing left after a line is deleted can read as something the list has not** (a by-product: the bar over AVI-02 to AVI-04 deleted leaves ST-03's arrow on AVI-01's loose line). Nothing is added; the loose dot and the button's line are all that show it. For the readers and the walk.
7. **Joining a loose end by eye (3 px) joins what only passes by.** For the walk: a line drawn across a busy place.
8. **By eye:** what `follow`, `runOn` and `unhook` leave was looked at in two drawings only. In 49 of 1,112 prerequisites taken out, the app's own arrow runs partly along what is left of the drawing, as two of its arrows already may. The walk looks at each kind.

## 11. The host's notes on the redesign (chat 629)
- **Agreed as written:** the cause, the draft and the saved chart kept apart, the one keeper of a line and its link, a move that names its balls.
- **The Font-box case of `msq-fix2-trksave`** is turned round as §4 says, never held by a new gate question before every edit: a refusal takes a man
  moved between squadrons (`man-moved`), and the rule that a font waits for ✓ Save is older than the case. Told to him with the others (D4503).
- **Found by the redesign, each to be pressed or put in a test before it is believed:** a prerequisite a shipped line stands for, taken out in the
  event's window, comes back with the next line drawn (§4, to add 1); the Undo of a ball's move lights ✓ Save changes with nothing to save;
  Edit events takes a list whose prerequisites loop (not this job: filed); a line joined to a moved ball may be routed differently when the
  chart is opened again (cured here, A3: [TRK-LINE-REROUTED]).
- **Decided, 28 Dec 26:** what ↺ Reset layout does (1A, 2A, D4672; the page he answered: `raptor-port/docs/mock/2026-12-28-tracker-reset/`). **Still to show him
  before they are built (D1625):** A15's button and words, each with its picture. **To ask him with them:** 2024's four drawings with no arrowhead (an arrowhead each, recommended, or left as they are), and Reset keeping the prerequisite of a line not yet saved (the agent's reading of D4672: yes).
- **Settled by the second read:** nothing counts an Undo of the Tracker that a chart edit no longer runs (`trackerWork`): a chart edit and its Undo write nothing, a move writes once and its
  Undo once, a record A5 removes reads as nothing. Both readers traced it; Astra's exception, a needless whole-chart save, is met by A7. Nothing leans on a move's Undo lighting ✓ Save changes.
- **The host's checks of the module:** the design document's §3. Data only: no picture of a cut line has been looked at by the host.

Files it changes: raptor-port/src/tracker/app/keeper.js, raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/Modals.jsx, raptor-port/src/tracker/keeper.test.ts, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-export-full.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/scripts/handpass/trk-line-link-press.mjs, raptor-port/scripts/handpass/trk-line-link-pictures.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md
