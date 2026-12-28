# [TRK-LINE-LOSES-LINK] and [TRK-EXPORT-NOT-FULL] — the design and the build plan

28 Dec 26, chat 628, written by Opus before any app code changed. His word: "yes, fix those two faults in talon". Tier FULL, high
risk (saved data). Part A is built first. Part B waits for his look at its picture (his D1625).

**REDESIGNED 28 Dec 26 by a fresh Fable (D4340, D4597), its whole report `D:/raptor-work/629/readers/redesign-fable-report.md`. NOT TO BE BUILT until
this version is read again (Astra, then a fresh Opus, blind to each other) and the plan check has cleared it.** §2 to §5 are the redesign, word for word;
A10 set to his answers of 28 Dec 26 by chat 630 (D4672); §6 to §8 are what it had to meet; §9 holds each find against it; §10 what could still go wrong; §11 the host's notes on it. The version it
replaces is in git (`3eae201190`).

**HELD AGAIN 28 Dec 26 by its second read (Astra, and a fresh Opus, blind; reports `D:/raptor-work/630/readers/plan2-*-report.md`).** The saving half stands (§2 A0 to
A2, A5 to A9, A11 to A13, §3), with their corrections still to be written in. **A3, A4 and A10 as they stand below are replaced** by the design taken from two blind redesigns
(D4597): `raptor-port/docs/superpowers/plans/2026-12-28-tracker-keeper-design.md`, with the lines of A1, A2, A5, A7, A12, A14 and A15 it changes. It is still to be
written in here, with both reads' corrections to the saving half, then read.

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

**The rule, in one place.** The SAVED chart is the two stored records. The DRAFT is what is in memory (`SYL`, `layout`, `edgeMeta`, `merges`, `unmerges`). While nothing is unsaved the draft is exactly what loading the saved chart gives. A chart edit changes the draft alone. Exactly two things write the layout record of the chart on screen: a finished ball move, which sets or removes only the places of the balls it names; and ✓ Save changes, which writes the whole draft with the event list in one command. Every chart edit passes one keeper (`settleChart`) that holds a line and its link together.

All in `src/tracker/app/core.js` unless said.

### A0. Every writer of a layout record, and its kind
| Writer (function) | Kind | Reads | Writes, when |
|---|---|---|---|
| `storePlaces` (from `finishMove` in `endDrag` / `endGroupDrag` / `releaseFirstFinger` / `endPressesOnRedraw`; from `applyMoveStep` in `step`) | PLACES | the stored record (`mem`) | the named balls' places only, at the drop or the Undo/Redo of a move |
| `persistSyl` (✓ Save changes, and every "Save them") | WHOLE | the draft, once, at the press | the whole draft layout + event list + the marks sweep, one gesture |
| `loadCourseNow` repair (custom chart short of places) | WHOLE | the draft just loaded (nothing unsaved) | once, at that load |
| `dupSyl` | WHOLE, new id | the draft (`draftLayoutCopy`) | the copy's records, one gesture |
| `addSyl` | WHOLE, new id | nothing | `{}` |
| `delSyl`, "Revert edits only" | WHOLE | the stored record | places of shipped events only, in the sweep's gesture |
| `delSyl`, delete | delete | nothing | the record removed, in its gesture (unchanged) |
| `applyCharts` (Import) | WHOLE | the file | the file's layout (unchanged) |
No other function writes a layout record. `saveLayout` is deleted.

### A1. One loader rule — `effectiveLayout(stored, sylId)` (new, synchronous)
Takes the parsed stored record (or `{}`) and a chart id. Returns a NEW object: every key of `stored`, plus, for each of `__lines, __derived, __font, __edgeMeta, __merges, __unmerges` that is ABSENT (`!(k in stored)`), a `structuredClone` of the chart's shipped value (`defaultLayoutOf(sylId)[k]`) or, where there is none, an empty one (`[]`, `[]`, `{}`, `{}`, `[]`, `[]`). A key that is present is taken as written, empty or not.
- `loadLayout`, `trkReloadCurrentFromMem`, `trkWriteRecords`: `layout = effectiveLayout(sParse(…, {}, 'object'), curSylId()); loadEdgeMeta()`.
- `loadEdgeMeta` loses its shipped fallback: `edgeMeta = layout.__edgeMeta; merges = new Set(layout.__merges); unmerges = new Set(layout.__unmerges)`. `loadLineDefaults` is deleted (folded in). `LINES()` and `DERIVED()` keep their bodies but never fire: the draft always holds all six keys.
- Consequence: a stored record with a place and nothing else (`{"ACG-07":{…}}`) still takes the chart's own lines; a record ✓ Save wrote carries all six keys and is read back exactly. A layout already stored with an empty `__edgeMeta` on a shipped chart no longer pulls the shipped bends: stored data, D56.

### A2. The draft's picture
- `draftSnap()` → `saveEdgeMeta(); return { syl: JSON.stringify(SYL), lay: JSON.stringify(layout) }`. The one function that takes the draft's picture: `notePress`, `holdFirstFinger`, `startDrag`, `startGroupDrag` use it.
- `applyDraft(s)` → `SYL = JSON.parse(s.syl); byid rebuilt; layout = JSON.parse(s.lay); loadEdgeMeta(); selEdge = null`. Writes nothing, marks nothing.
- `let clean = null` — the draft's picture at the moment the first edit since the last save began. Set by `editChart`; nulled by `clearDirty`, `loadCourseNow`, `emptyForMove`.

### A3. The keeper — `settleChart(had)` (replaces `deriveLineLinks`)
`had` is the Set of prerequisite pairs (`p▸c`) as they stood before the edit. Works on the draft only. Returns `{ added: ['P → K', …], loop: 'P → K' | null }`. "Implied" is `lineComponents()`' src × dst, as today.
Repeat N1 to N3 until nothing changes:
- **N1, every reference names something on the chart.** A place, a `__font` entry or an `edgeMeta` key of an event not in `SYL` goes; an `edgeMeta` key whose prerequisite is not in the list goes; a line end on a missing ball comes loose (`L[k] = null`); a line end on an arrow (`t:'edge'`) whose prerequisite `p▸c` is not in the list comes loose; a `__derived` entry naming a missing event goes; a merge or unmerge pair naming a missing event or a line that is gone goes. (This is `deleteEvents`' clean-up block, generalised: delete it there.)
- **N2, the list leads.** A pair that is implied now, is NOT in the list now and WAS in `had`: an editor took it out, so the drawing stops saying it. In the component implying it: one source and one destination → delete that component's lines; else one destination → the source-side ends at `p` come loose; else one source → the destination-side ends at `q` come loose; else (several of both) → the destination-side ends at `q` come loose, and every other pair this un-implies is RELEASED: its `__derived` entry is dropped, its prerequisite stays as a plain one.
- **N3, the lines lead.** A `__derived` entry that is no longer implied and was not released: its prerequisite is removed from the list and the entry dropped (today's rule). A `__derived` entry whose prerequisite is not in the list is dropped.
Then once, AFTER N3 (the order matters: turning an arrowhead removes P▸K before K▸P is tried):
- **N4.** A pair implied now, not in the list, not in `had`: if `wouldCycle(p, c)` return `{ loop: 'p → c' }` at once; else add the prerequisite and the `__derived` entry, and name it in `added`. A pair already in the list is never claimed.
The shipped charts hold this rule as shipped (counted by a script of mine from `data/layouts.js` and `data/syllabi.js`: implied-not-linked 0, derived-not-implied 0, bad anchors 0, on all four), so the first edit on an untouched chart changes nothing but the edit.

### A4. The one way a chart edit happens — `editChart(change, before = draftSnap())`
```
const had = linkSet();                 // 'p▸c' of every prerequisite, O(links)
if (change) change();
const r = settleChart(had);
if (r.loop) { applyDraft(before); return { ok: false, loop: r.loop }; }
const now = draftSnap();
if (now.syl === before.syl && now.lay === before.lay) return { ok: true, same: true, made: [] };
if (!sylDirty) clean = before;
pushStep({ syl: before.syl, lay: before.lay });     // a CHART step
markDirty();
return { ok: true, made: r.added };
```
No store write. `markDirty()` is called from here and from a chart step's Undo/Redo, nowhere else in app code. The caller redraws and says its own hint. Each of these becomes `editChart(…)`, its own refusals kept in front as today:
`mergeClick`, `insertBend`, `finishLine`, `deleteLine`, `applyEndSnap` (both branches; its three refusals and their words unchanged, `trk-refusals` pins them), the arrow delete in `wireBoard` (`.edgehit` with the Delete tool), `connectClick`, `addModule`, `saveEdit` (its `saveEventInfo()` stays as it is: details save themselves, D126), `saveSylText`, `arrowClick` (both kinds), `setFont`, `resetLayoutClick`, `deleteEvents`.
Where `r.loop`: `finishLine`, the `.lend` drop and `arrowClick` on a drawn line say `flashHint('That would create a loop.')` (the words `applyEndSnap` already uses) and the chart is as it was.

**The four handle presses** (`.linehandle`, `.endhandle`, `.lvert`, `.lend` in `wireBoard`): each takes `const before = draftSnap()` as the first statement of its pointerdown, before it touches anything. Its lift is `editChart(finalChange, before)`; its cancel is `applyDraft(before); renderBoard()`. The `.linehandle`'s step-at-press and its `meta0 / u0 / r0 / mine` bookkeeping go; the `.lvert`'s and `.lend`'s `pushUndo()` after the change goes (find 2).

### A5. A ball's place — `storePlaces(places)` (new)
`places` is `{ id: {x,y} | null }`; null takes the stored place away. Reads `sParse(memGet(kLayout()), {}, 'object')`. For each id that is on the SAVED chart (`sylSource(curSylId())`) and does not start with `__`: notes `prev[id]` (the stored place, or null), then sets or deletes it. If nothing changed, writes nothing. If the record is left with no key at all it is removed (`delKey`), else `sSet(kLayout(), …)`: one command. While `saveFlight` (A7) is set for this chart, each id written is also noted in `saveFlight.places`. Returns `{ ok: TRK_REFUSED_N unchanged, prev }`. It never adds a `__` key and never looks at the draft.

**A move.** At the first movement (`moveBall`, `moveGroup`, where `pushChartStep(drag.snap)` is today): `mv = { entry: { mv: { was: {id: the ball's own place in the draft, or null}, st: null } }, snap: drag.snap, redo: redoStack, dirty: sylDirty, ids }` and `pushStep(mv.entry)`.
`finishMove(mv)` (from `endDrag` / `endGroupDrag`, in place of `saveLayout()`):
- a first finger still held (`firstFinger`): `firstFinger.move = mv; return` (`releaseFirstFinger` runs `finishMove(f.move)`; a take-back simply drops it). This replaces `firstFinger.save`.
- `r = storePlaces(the draft places of mv.ids)`; ok → `mv.entry.mv.st = r.prev`.
- refused → the press never happened: `applyDraft(mv.snap)`; if the top of the Undo list is `mv.entry`, pop it and `redoStack = mv.redo`; `sylDirty = mv.dirty`; redraw. (`lastPush`, `chartStepIsNoop`, `dropRefusedStep` are deleted: the move knows its own step.)
- `endPressesOnRedraw`: a ball's or a group's press ended by a redraw runs `finishMove` first, so "what it had done stands, as at a lift" is true of the store too.

### A6. The history — one list, three kinds of step
- CHART step `{ syl, lay, t }`: apply = `applyDraft(u); markDirty()`. Stores nothing and runs NO command.
- MOVE step `{ mv: { was, st }, t }`: `applyMoveStep(u, rev)` = `layout = Object.assign({}, layout)` (copy first, so a refusal puts the old object back); each id still on the chart takes `was[id]` or loses its own place; `rev.mv.st = storePlaces(u.mv.st || {}).prev`. Does NOT mark the chart unsaved.
- MARK and GROUP steps: unchanged.
- `reverseOf(u)`: for a move, `{ mv: { was: the draft's own places of the same ids now, st: null }, t }` (its `st` is filled by `applyMoveStep`); for a chart step, `draftSnap()` with `t`.
- `step()`: a chart step, or a move step with nothing to store, applies directly. A move, mark or group step runs inside the one restore command exactly as today (`tracker.undo` / `tracker.redo`, `trkStore` enlisted, refused → everything back, said).
- `whatOf` unchanged (a move still reads "a chart edit").
- `clearDirty`, `parkedHist`, `liveEntry`: unchanged, plus `clean = null` in `clearDirty`.

### A7. ✓ Save changes — `persistSyl()`
```
if (cancelGestures()) { renderBoard(); notify(); }      // a press in the hand never reaches the store
const id = curSylId(), c0 = course;
if (!sylDirty) → exactly today's lines for "nothing unsaved"; the layout is never written here
const at = draftSnap();
if (clean && at.syl === clean.syl && at.lay === clean.lay) { clearDirty(); redraw; 'no changes to save'; return true; }   // find 9
const def = JSON.parse(at.syl), lay = JSON.parse(at.lay);     // the ONE image this save stores
gone = saved events not in def; shipped as today
const flight = saveFlight = { id, places: new Map() };
try { await sweepChart(id, new Set(gone), saved, def, () => {
        customDefs[id] = def (or deleted where it is the shipped list, as today); sSet(kSyls(c0), …);
        for (const [b, p] of flight.places) { if (p) lay[b] = p; else delete lay[b]; }   // a ball dropped while the save was reading (S4)
        sSet(kLayoutFor(c0, id), JSON.stringify(lay));
      }); } finally { saveFlight = null; }
refused (TRK_REFUSED_N moved) → sylDirty = true; notify(); return false;        // as today
if (curSylId() === id && course === c0) {
  const now = draftSnap();
  if (now.syl === at.syl && now.lay === JSON.stringify(lay)) clearDirty();
  else { undoStack = []; redoStack = []; clean = { syl: at.syl, lay: JSON.stringify(lay) }; sylDirty = true; notify(); }   // the chart moved on meanwhile: ✓ Save stays lit
}
```
Marks sweep, event list and layout are one gesture, one saved group. The key is the id taken at the press.

### A8. A refused command — `trkStore.capture` / `restore`
- `capture` adds four references: `lay: layout, em: edgeMeta, mg: merges, un: unmerges`. Nothing copied: as cheap as it is.
- `restore`: as today, then `if (snap.sylDirty) { layout = snap.lay; edgeMeta = snap.em; merges = snap.mg; unmerges = snap.un; }`. With nothing unsaved it is exactly today's (re-read from the store). With an edit waiting, the draft he had is put back by reference, as `SYL` already is. The one caller that changes the draft in place before its command, a ball's move, puts its own change back (`finishMove`).
- `trkWriteRecords`, a layout record of the chart on screen arriving: nothing unsaved → as today; an edit waiting → only the places that differ between the record before and after are laid onto the draft (copy first), nothing else. `LEAVE others-change`: this is the least that does not make it worse, not a design of it.

### A9. Two readers, never mixed (replaces `layoutSnapshotFor`'s `live || saved || own`)
- `savedLayoutFor(sylId, events)` (async; keep the exported name `layoutSnapshotFor` for it): `eff = effectiveLayout(stored record of that chart, sylId)`; each event's place `eff[id] || map[id] || auto[id] || 60,60` (map and auto as today); the six keys cloned from `eff`. Never reads `layout`. Used by `collectCharts` (Export) only.
- `draftLayoutCopy()` (sync): each event of `SYL` at `layout[id] || map[id] || auto[id] || 60,60` (map = `defaultLayoutOf(curSylId()) || bestDefaultLayout(evs)`, auto = `computeFlow(copy).pos`, computed here, not read from `BORROW` / `AUTO`); the six keys cloned from the draft after `saveEdgeMeta()`. Never reads the store. Used by `dupSyl` and the load's repair. `snapshotLayout` is deleted.

### A10. ↺ Reset layout — `resetLayoutClick` (his D4672, 28 Dec 26: 1A, 2A)
On any chart the events go back to the map's places and the prerequisites the deleted lines had made stay, as plain arrows; on a chart the app ships the app's own drawn lines go back as the app drew them and only the lines a person drew are deleted; on a copy, or a chart he made, every drawn line goes.
`cancelGestures()` first; the question, in its new words (below); then `editChart(resetDraft)`. It is now a chart edit: it lights ✓ Save changes and stores nothing until that press; its Undo is a chart step.
```
const dl = defaultLayoutOf(curSylId()); saveEdgeMeta();          // dl is null on a copy or a chart he made
const his = layout, ofLines = mk => mk.split('|').some(isLineKey);
layout = { __edgeMeta: his.__edgeMeta,                            // the arrows he bent keep their bends, as today (no shipped bend belongs to a line)
           __merges:   [...his.__merges.filter(m => !ofLines(m)),   ...shipped __merges that name a line],
           __unmerges: [...his.__unmerges.filter(m => !ofLines(m)), ...shipped __unmerges that name a line],
           __font:     dl's __font cloned, or {},                 // the chart's own letter sizes
           __lines:    dl's __lines cloned, or [],
           __derived:  [] };
```
then, only where `dl`, in this order:
1. **An end on something no longer on the chart comes loose** (the ball deleted, or the arrow's prerequisite taken out): N1's own rule, run here first.
2. **A joined drawing that now says nothing** (`lineComponents()`: no source or no destination left, though it had both as shipped) is left out whole, so no stray stub comes back.
3. **A joined drawing that would close a loop is left out whole:** drawing by drawing in the shipped order, each implied pair not in the list is tried with `wouldCycle` against the list and the pairs already taken; one that loops leaves its whole drawing out. So the Reset is never refused, and `settleChart` cannot answer `loop` for it.
4. **`__derived`** = the shipped list, cut to the pairs that are in the event list AND implied by the lines that came back. (Cut to both: N3 takes away the prerequisite of an entry no line implies, and a Reset takes none.)
`loadEdgeMeta()` last. The keeper (A3) then adds what the lines that came back say and the list lacks: an app line he had deleted returns with its prerequisite (N4), as he was told. A prerequisite his own line had made is in no `__derived`, so it stands as a plain one.
All six keys are written, empty or not, so the saved Reset is read back as it showed (S1, find 7).
**Its question, in new words on a chart the app ships** (written by Opus, adjusted by a fresh Opus, 28 Dec 26; built only once he has seen the picture, D1625). The first line and the blank line stay as today: "Reset this syllabus back to the course-map layout?" Then:
- no line added: "This puts every box back where the map has it. The chart’s own lines come back as they were first drawn."
- one: "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay. The chart’s own lines come back as they were first drawn."
- more: "This puts every box back where the map has it AND deletes the 3 lines added to this chart. Any prerequisites they created stay. The chart’s own lines come back as they were first drawn."
"Added" is counted by id: a drawn line whose id is in no shipped line of that chart. On a copy or a chart someone made both of today's questions stay word for word.

### A11. "Revert edits only" — `delSyl`, the `alt` branch
Inside the sweep's own gesture, beside the event list: `rec` = the stored layout record; keep only the places of events in the shipped list; every `__` key and every other place goes; an empty result removes the record. So the shipped lines, made-list, bends and letter sizes come back by absence, his moved balls stay, and a place of an event the revert removes goes with it (find 11). Reads the store, never the draft. Words unchanged.

### A12. A press in the hand
- `persistSyl`, `dupSyl`, `resetLayoutClick`, `delSyl` and `openCopy` begin with `if (cancelGestures()) { renderBoard(); notify(); }`.
- `loadCourseNow` begins by stopping every live press WITHOUT putting its picture back (stop each, clear `pressSnap`, `firstFinger`, `fingerStop`, `pan`): split that half out of `cancelGestures`. A late lift then finds no listener (find 3's second case). The restoring `cancelGestures` must not run there: it would set the unsaved mark back after the caller cleared it.
- The pinch's take-back (`takeBackFirstFinger`, D134) and Escape's (`escHeld`, D1581) are unchanged; both only ever touched the draft.
- `toggleArrange`, leaving: `selLine = null` (the plan's "found beside them").

### A13. Requirement 5, one by one
| | Reads | Writes | When |
|---|---|---|---|
| ↺ Reset | the draft | the draft only | at the OK; the store at ✓ Save |
| "Revert edits only" | the stored layout, the shipped list | event list back to shipped, layout cut to shipped events' places, the removed events' marks | one gesture, at the choice |
| Duplicate | the draft (`draftLayoutCopy`), after "Yes — save them on both" has saved | the copy's event list, layout, details, catalogue entry | one gesture, after the name |
| Add | nothing | `[]` and `{}` under a new id | one gesture; the unsaved edits were asked about first (`leaveFlowEdits`) |
| Delete syllabus | the stored keys | every record under the id removed | one gesture (unchanged) |
| Import | the file | each chart's layout whole, as the file has it | after `leaveFlowEdits`' Discard (unchanged) |
| Export | the store only (`sylSource`, `savedLayoutFor`) | a file | after its question; "Save, then export" saves first |
| Pick of another squadron, the view switch, sign-out | — | "Save them" = `persistSyl`; "Discard them" = the chart re-read from the store, self-saved places kept | at the answer; the press cancelled first, as today |
| Load's own repair | the draft just loaded | the whole layout, every event placed (`draftLayoutCopy`) | at the load of a custom chart short of places, nothing unsaved |

### A14. What the design deletes
`saveLayout`; `loadLineDefaults`; `loadEdgeMeta`'s shipped fallback; `snapshotLayout` and the three-way mix in `layoutSnapshotFor`; `deriveLineLinks`; `deleteEvents`' clean-up block; `applyHistData`'s write; `lastPush`, `chartStepIsNoop`, `dropRefusedStep`; `firstFinger.save`; the `.linehandle`'s cancel bookkeeping and the `.lvert` / `.lend` own put-backs; `pushUndo` (every caller goes through `editChart`).

### A15. What a person newly meets (no new box or button; new words in Reset's question and the loop hint only)
- ↺ Reset on a chart the app ships brings the app's own lines back at once and takes only the lines a person drew (D4672), and its question says so in new words.
- After ↺ Reset: ✓ Save changes lights, and every leaving question he already knows now asks (another chart or course, Export, Duplicate, Import, Logout, a pick, the view switch, closing the page). A saved Reset on a shipped chart is final.
- After the Undo of a ball's move: ✓ Save changes no longer lights (today `applyHistData` lights it for nothing).
- A prerequisite taken out in the event's window or in Edit events takes its drawn line with it, or leaves that line's end loose where the drawing carries other links.
- A line that would make a loop is not drawn, turned or joined; the hint bar says "That would create a loop."
- "Revert edits only" also drops his drawn lines, bends and letter sizes on that chart (D464: told before "merge live", with the export reminder).
Not changed: every word, colour and size; marks; the file's format; the stored records' shape.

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
**The four files pass whole** (`trk-line-link`, `trk-chart-edits`, `trk-chart-halves`, `trk-export-full`). I traced every case against the design and think none expects the wrong thing.

**Tests whose expectation turns round (D4503).** Each is allowed by the owner's 9 Sep 26 rule in `docs/ui-contracts.md`, "The STORE is the record" (a structure edit waits for ✓ Save changes and is then written to the store), and his word of 28 Dec 26, "yes, fix those two faults".
| Test | Expected | Expects now |
|---|---|---|
| `scripts/tracker/smoke.mjs`, "Reset layout really does clear the lines" / "Undo brings the lines back" | the STORED lines 0 right after Reset, back in the store after Undo | the chart there is one the app ships (A/G - A/A 2026), so by D4672 its 69 lines stay: a line is drawn first (70), Reset leaves the app's 69 ON SCREEN with the drawn one gone, Undo brings the 70 back; then Reset again and ✓ Save changes: 69 stored (order: Reset, Undo, Reset, Save, since Save empties Undo) |
| `trk-restore.test.ts`, "a chart edit (the ball font) taken back: its layout row, one group, one batch" | the Undo of a font change writes the layout row, one group, `tracker.undo` | the Undo of a font change writes nothing (no group); "one group, one batch, its layout row, `tracker.undo`" is held by a ball's move undone |
| `undo-grey-words.test.tsx`, "a chart put back to its first layout counts as a change like any mark" (asserts a step and nothing unsaved after Reset) | Reset leaves a step and nothing unsaved | Reset leaves something unsaved; the case keeps its point with a ball moved (a step, nothing unsaved) |
| `undo-grey-words.test.tsx`, "its chart changed, and that undone on the Tracker…: 151 goes" | Reset on 151 stores at once, so 142's Undo sends him to 151 | the same with a ball moved; with Reset the pick would now ask about unsaved edits |
| `msq-fix2-trksave.test.tsx`, "a refused chart edit that lights ✓ Save changes (the Font box) leaves neither the step nor the button" | a font change on a Tracker that takes nothing is refused at once, said, no step, no button | the font change stands as an unsaved edit (button lit, step kept, nothing stored, nothing said); ✓ Save changes is refused and said, the edit still waits, the corner never reads "saved"; with the refusal lifted the same press saves |
The last one is the order's point 6 ("the refusals pinned today stay as they are") and cannot stay as written under ANY design in which a font change stores nothing before ✓ Save: there is nothing to refuse at the edit. It needs a man moved between squadrons (`man-moved`). Keeping it as written would need a new "may this Tracker be saved into now?" question to the permissions module before every chart edit, built for something nobody can do today; I did not design that (D4568). The other three cases of that file, all of `trk-refusals` and all of `msq-warfix-trk-refused` pass unchanged, by my trace: a refused move is said, stores nothing, lights nothing and leaves no step; the Undo of a move is refused and said; a refused ✓ Save keeps the edit.
The third `undo-grey-words` Reset case ("nothing left on its chart, then a chart saved on 142's own Tracker: 151 goes") passes UNCHANGED, and only because ✓ Save writes nothing when the chart is what it was (A7).

**Likely to need a look, not read by me:** any case in the wider Tracker suite or the smoke that undoes a ball's move and then expects ✓ Save changes or its question (the smoke undoes its ST-01 drag); any that reads a `:lay:` row after a line, font or merge edit with no Save; `msq-night-press-held`'s drawn-line set-up.

**Tests to add** (each fails on today's code or guards the new rule):
1. A prerequisite a shipped line stands for but did not make: chart 2026, take INT(S)-2 out of BFM-1's links in the event's window, draw any line: BFM-1 does not need INT(S)-2 again. (The four files only hold pairs the line made.)
2. A joined drawing: on shipped 2026 take one prerequisite out of a drawing with several sources and destinations (2026 ships one of 4×2, one of 3×2, one of 2×3, one of 4×1, four of 2×1): exactly that one prerequisite is gone, every other stands, and no line implies a pair the list lacks.
3. After each of the 16 edits: every implied pair is in the list, `__derived` is inside both, every line end names something there.
4. ✓ Save changes is one saved group holding the chart row AND the layout row; "Save them" at a pick and at Logout stores both.
5. A ball's drag ended by a redraw is stored where it was dropped.
6. A move finished while a first finger is still counted, then taken back by a second finger: nothing stored, the chart as before.
7. Reset, Save, Export all, the store emptied, Import: the chart is what the Reset showed (each shipped chart).
7a. D4672, on each of the four shipped charts: an app line deleted, one bent out of shape, one of his own drawn, a ball moved, Reset: every line, merge of a line and place is the app's, his line is gone, its prerequisite stands, and the deleted app line's prerequisite is back.
7b. D4672, Reset after an event of a joined app drawing was deleted, after a prerequisite was taken out in the event's window, and after a prerequisite was added that the app's own line would turn into a loop: no prerequisite standing before the Reset is lost, no stub or looping line comes back, and the rest of the app's lines are there.
7c. D4672, on a copy of 2026: Reset takes all 82 lines and no prerequisite.
8. The loop refusal at each of its three places (Line, a line's end dropped, Arrow on a drawn line), with its hint, the chart unchanged.
Break tests: each of A1, A3 (N2, N3, N4 apart), A5, A6, A7's clean check and its `saveFlight`, A8, A9, A10's two explicit keys, A11 and A12 taken out, its case fails.

## 5. Order
1. Now, beside the build: a picture each to him (D1625) of Reset's new question, the loop hint at its three places, and the line that goes with its prerequisite. What Reset does is answered (D4672).
2. Part A in one change: A1 and A2 first (no behaviour change), then A3 to A8 together (the moment the editors stop writing, ✓ Save must write), then A9 to A12; the turned tests and the added ones; the contract's words in `ui-contracts.md` (what waits: every structure edit, ↺ Reset among them, and the Undo of one; what does not: a moved ball and the Undo of its move), written by Opus and read by a fresh Opus; a line in `data-schema.md` that a layout record holds all six keys once ✓ Save has written it and only places before.
3. Part B in the same pull request, before the walk (its drawing is approved; Astra's 13).
4. Pull request → scenarios by Astra and a fresh Opus → the walk (two Opus walkers: saved data) → two Astra reads and one Opus → fixes → his look.
5. Before "merge live": he is told of A15's last line with the export reminder (D464), and of each turned test (D4503).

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

## 9. Every find against the redesign
| Find | Met by |
|---|---|
| Astra 1 / S3, the Undo of a first move, a group move, a move after Reset | A5, A6: a move step carries each ball's stored place or its absence; `storePlaces` writes by name |
| Astra 2, a line's end or bend dragged, then Undo | A4: the four presses take their picture before touching anything |
| Astra 3, ✓ Save with an end in the other hand | A12: `persistSyl` ends the press first |
| Astra 3, another chart picked with an end in the hand | A12: `loadCourseNow` stops every press |
| Astra 4, the event's window, Edit events, the arrow delete | A3 N2, run by A4 from every editor |
| Astra 4, an event taken out in Edit events | A3 N1 |
| Astra 4, a line that would make a loop | A3 N4, A4's refusal |
| Astra 5, a refused move leaves a bend nobody made | A5: `finishMove` puts the whole pre-press picture back. The pinned cases hold. Its cause in the drawing code (`linePts` writes back) is NOT cured: part 6 |
| Astra 6 / S2, a copy after a Reset | A9: `draftLayoutCopy` never reads the store |
| Astra 6, a file after an unsaved Reset | A9: `savedLayoutFor` never reads the draft |
| Astra 7 / S1, Reset loses the made-list; old bends put back | A10 (both lists explicit; bends and merges stay on purpose, said) and A1 (present means as written) |
| Astra 7, which prerequisites Reset keeps | D4672: all of them; A10 |
| Astra 8, what follows a refused save | `LEAVE man-moved`. Not designed. Not made worse: every write still sits in one gesture |
| Astra 9, a stored layout nobody made | A7's `clean` check; A5 stores places only; A6's chart Undo stores nothing |
| Astra 10 / U4, the Export window's count | §3 `copyListForCount` |
| Astra 11, Revert leaves a removed event's place | A11 |
| Astra 12, "full backup" words with a syllabus unticked | not built; open in D4670; a picture first |
| Astra 13 / S6 / S7 / S8, the tests and what he sees | §4's table, A15, §5 |
| Astra 14, [TRK-BACKUP-HIDDEN-CHART] | its own job; §3 claims nothing new and touches neither `collectStudents` nor the import |
| S4, a ball dropped while ✓ Save reads | A7 `saveFlight` |
| S4, a line drawn while ✓ Save reads | A7: one image stored, ✓ Save stays lit |
| S5, a refusal after a Reset | A8 (the draft kept by reference) and A5 |
| S5, `dropRefusedStep`'s exact-text match | deleted: the move owns its step |
| S5, an arriving record | `LEAVE others-change`; A8's last line only |
| S9, Reset keeps prerequisites, pinned | A10, D4672; `trk-chart-halves` "the Reset itself takes no prerequisite" |
| U3 / D464, he is told first | A15, §5 step 5 |
| §8's extra, the blue line left after Done | A12, `selLine = null` |

## 10. What could still go wrong with it, the likeliest first
1. **The keeper cuts the wrong thing on a joined drawing** (A3 N2: several lines meeting, or a line resting on an arrow). A prerequisite he did not remove could be lost, or a line could go on implying one he did remove. Shown by tests to add 2 and 3 on shipped 2026 and A/G - A/A 2026 (which ships a 1×4 and a 4×1), comparing the whole list of prerequisites before and after.
2. **The draft and the store drift apart with nothing marked unsaved**, through a road that changes a place in one and not the other: a press ended by a redraw, a move held under a first finger, a group move that includes a ball not yet saved, a refused move while an edit waits, a move's Undo inside a refused restore. Shown by tests to add 5 and 6, and by one long case: Reset, move A, group-move A and B, Undo, draw a line, Undo, Undo, then leave without saving and compare every ball's drawn place with what the screen showed before leaving.
3. **A reader or loader still fills by emptiness or truthiness** (the import, the stored-id migration `translate…` code near line 1579, the fold in `src/tracker/fold.ts`, any test helper), so a list emptied on purpose comes back shipped, or export → wipe → import differs. Shown by test to add 7 on all four shipped charts, and by emptying every bend and merge by hand, saving and reopening.
A fourth, smaller: the `clean` check and the "moved on" check compare text. A false "changed" only writes a save that was not needed or leaves ✓ Save lit once more; a false "unchanged" cannot happen, since equal text is an equal draft. It does lean on the drawing code leaving an unchanged chart's text unchanged (part 6).

## 11. The host's notes on the redesign (chat 629)
- **Agreed as written:** the cause, the draft and the saved chart kept apart, the one keeper of a line and its link, a move that names its balls.
- **The Font-box case of `msq-fix2-trksave`** is turned round as §4 says, never held by a new gate question before every edit: a refusal takes a man
  moved between squadrons (`man-moved`), and the rule that a font waits for ✓ Save is older than the case. Told to him with the others (D4503).
- **Found by the redesign, each to be pressed or put in a test before it is believed:** a prerequisite a shipped line stands for, taken out in the
  event's window, comes back with the next line drawn (§4, to add 1); the Undo of a ball's move lights ✓ Save changes with nothing to save;
  Edit events takes a list whose prerequisites loop (not this job: to file); a line joined to a moved ball may be routed differently when the
  chart is opened again (`linePts`, not cured here: to file).
- **To settle in the plan's next read:** does anything count the Tracker's Undo commands, now that a chart edit's Undo runs none
  (`state/undo-wire.ts` `trackerWork`, `undo-bridge.js`)? Do the smoke suite or a wider test lean on the Undo of a move lighting ✓ Save changes?
- **Decided, 28 Dec 26:** what ↺ Reset layout does (1A, 2A, D4672; the page he answered: `raptor-port/docs/mock/2026-12-28-tracker-reset/`). **Still to show him
  before they are built (D1625):** Reset's new question, and A15's other lines.
- **The host's own trace of the first question to settle (chat 630, read, not pressed):** `trackerWork` counts a record's writes less the Tracker's own Undos of
  them. A chart edit now writes nothing and its Undo writes nothing, so neither side counts; a move writes once and its Undo writes once, as today; and a record
  A5 removes (`delKey`) reads as nothing, as it was before the move. So nothing there changes. For the readers to confirm or break.

Files it changes: raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/Modals.jsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-export-full.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/scripts/handpass/trk-line-link-press.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md
