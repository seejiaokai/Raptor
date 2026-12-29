# [TRK-LINE-LOSES-LINK]: the saving alone — a chart's edits are saved together or not at all, lines linking as today

30 Dec 26, written by Opus (chat 668). His go for this half: D4677 ("if it fails, only the saving fault is fixed now and lines link as today"). Three designs of the linking failed their reads; none of any of them is built here. Tier FULL, high risk (saved data). No app code is changed yet. **NOT TO BE BUILT until a fresh Astra and a fresh Opus have read it, blind, and he has answered §5's page.**

**This plan stands alone.** It takes from the old plan, `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md` ("the old plan"), only the sections §2 names, with the changes written there. Nothing is taken from `2026-12-29-tracker-line-saving-plan.md` or from any linking design: no `flow`, `facts`, `relink`, `keepStraight`, `importChart`, `keeper.js`, `keep`, `settle`, `left`, `notHis`.

## 1. The fault, and what is not touched
The old plan's §1 and first list of §1a: one working object holds two kinds of fact under two save rules, and one writer, `saveLayout`, stores all of it at every edit. A chart left without ✓ Save changes comes back with the line and without its prerequisite.

**Linking stays word for word:** `deriveLineLinks`, `lineFlow`, `lineComponents`, `lineCoveredPairs`, `DERIVED`, `wouldCycle` are not changed, and run after the same four line edits as today (a line drawn, deleted, turned, an end moved) and after nothing else. So what D4673, D4674, D4677 and D4678 ask of joined lines, and every case where today's linking reaches a prerequisite nobody touched, waits for step two (D4676), the ticking. What is new is that it is never silent: the hint names each prerequisite a line edit linked and unlinked, wherever on the chart.

## 2. What is built
All in `raptor-port/src/tracker/app/core.js` unless said. The code at the end was run; it is built as it stands, with its names.

**The rule.** The SAVED chart is the two stored records. The DRAFT is what is in memory. A chart edit changes the draft alone and is one Undo step. Exactly two things write the layout record of the chart on screen: a finished ball move (or its Undo), the places of the balls it names only; and ✓ Save changes, the whole draft with the event list in one command. Drawing changes neither.

| Old plan | Taken, and changed so |
|---|---|
| §2 "The rule, in one place" | its last two sentences go; the rule above stands |
| A0, the writers | whole. Its Import row: the file's layout as the file has it, `__derived` with it; no layout in the file, or one that is not a record (`isRec`), writes none, as today |
| A1 | where the loader is called, and that `loadLineDefaults` and `loadEdgeMeta`'s shipped fallback go. The function is `effectiveLayout(stored, base)` at the end, `base` = `baseOf(id)`: `__derived` is kept as stored, never emptied. A copy or a chart someone made has no base |
| A2 | `textOf`, `draftSnap`, `applyDraft`, `keepPicks`, `clearPicks`; `left` is nowhere |
| A3 | only its rule that drawing never changes the chart: `linePts` loses its write-back (`if (!depth) L.pts = …`). A line's `pts` are then written only by its own handle after `before` is taken, by the raw changes of §3, by `snapStraight` in a merge, and by `freeEnds` |
| A4 | replaced by §3 |
| A5, a ball's place | whole |
| A6, the history | whole, without `left` |
| A7, ✓ Save changes | whole, without `left`; every phrase that empties `__derived` or rebuilds it at the end goes: it is stored as the draft has it |
| A8, a refused command | whole |
| A9 | `savedLayoutFor`, `draftLayoutCopy`, `placeAll`. Not its Import, `fit`, `__derived` or file-reader parts |
| A10, ↺ Reset | replaced by §4 |
| A11, "Revert edits only" | whole |
| A12, a press in the hand | whole |
| A13 | the table, its Import row as A0's above |
| A14, what goes | `saveLayout`, `loadLineDefaults`, `loadEdgeMeta`'s fallback, `snapshotLayout`, `layoutSnapshotFor`'s mix, `linePts`' write-back, `applyHistData`'s write, `lastPush`, `chartStepIsNoop`, `dropRefusedStep`, `firstFinger.save`, `pushUndo`. **Not** `lineFlow`, `lineComponents`, `deriveLineLinks`, `DERIVED`, nor any editor's own clean-up |
| A3's keeper, A15, §3a, §8 to §11 | nothing |

## 3. The one way a chart edit happens
`editChart(kind, change, before)`, at the end. In order: a press in the hand ends first where no `before` is given (`cancelGestures`); the picture; the raw change; for the four line edits `deriveLineLinks()`; nothing changed, no step and nothing lit; else one step, `markDirty()`, `keepPicks()`. A change that throws puts the chart back. It never refuses and never stores. The caller redraws, says its hint and sets its picks after the call; inside `change` every line and event is found again by its id. In the app `pushStep` is `pushChartStep` without `lastPush`, handed a copy of `before`.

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
| `saveSylText` | listEdit | as today |
| `deleteEvents` | delEvent | as today, but its loosening of line ends goes through `freeEnds` |
| `setFont`, `mergeClick` | font, merge | as today, `snapStraight` within the change |
| ↺ Reset | reset | §4 |

- **The handles** (`.lend`, `.lvert`, `.linehandle`, the arrow's end) take `before = draftSnap()` as their first statement and hand it in at the lift. Their cancel is `applyDraft(before); renderBoard()`.
- **`freeEnds`** writes a line about to lose an end where it is drawn now; else, with drawing read only, it would jump to where it was last stored.
- **One drag of the chart at a time.** A handle, an event or a group is not taken hold of while another press on the chart is live (`liveGestures.size`), and a touch while a mouse holds a line's end is refused before the board takes its picture for a pinch (`holdFirstFinger`): else a second press takes its `before` with the first one's end loose, and its Undo step holds the half. A second finger on the free board is a pinch as today (D134); the old plan's A4 bullet on the pinch stands.
- **One thing is picked at a time:** the old plan's A4 bullet `pick({ line, edge, balls })`, its exceptions with it. `arrowClick` empties the hand, then finds its line, then takes `before`.

**What the person is told.** After a line edit, in this order, each part only where it is so: the press's own words; "Linked …"; "Unlinked …"; "Not linked, as it would create a loop: …". The words are §5's. The other edits say what they say today. A hint with one of the new parts stays six seconds and is never cut: on the short screen (`.foldhint`) it wraps while it stands.

## 4. ↺ Reset layout (D4672)
`cancelGestures()`; the question; after the answer `resetChart(base)`, at the end, one edit and so one Undo step. Nothing is stored before ✓ Save changes.
1. **Every chart:** places go; letter sizes are the chart's own; bends and arrow-with-arrow crossings stay; every prerequisite stays but for 3's.
2. **A copy, or a chart someone made:** every line goes, `__derived` is empty.
3. **A chart the app ships:** the lines are the shipped ones, an end on an event no longer there loose. **What comes back:** each pair the shipped drawing stands for, whose two events are still there and which the list lacks, also where its line can no longer show it (a plain arrow then); one that would loop is named instead (`off`), and a line standing for that pair alone stays off. **What goes** (`back`): a pair a line had made, that the app's drawing does not show, where only app lines at their own places, or with an end loose, join those two events: what an app line turned round had made. **What stays:** all else, among it what a line he drew made, and what an app line he had put on something else made: a plain arrow, no line's any more.
4. `__derived` is then the pairs the lines show and a line had made or Reset brought back. One typed by hand does not become a line's.
5. An event that needs exactly what the shipped one needs takes the shipped order, so the chart does not go on reading "✎ edited".

A second Reset, or one on a chart nobody changed, changes nothing and lights nothing.

## 5. What a person newly meets
**Drawn for him before it is built (D1625), on a phone and a computer; read first by a fresh Opus:**
1. **Reset's question on a chart the app ships.** Its first line stays, "Reset this syllabus back to the course-map layout?", then: no line added, "This puts every box back where the map has it."; one, "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay."; more, "… AND deletes the 3 lines added to this chart. Any prerequisites they created stay." Then: "The chart’s own lines come back as they were first drawn, with the prerequisites they stand for, where that is still possible." "Added" counts the lines whose id is in no shipped line of that chart. On a copy or a chart someone made, today's question.
2. **After a Reset,** only where it is so: "Taken out by Reset: T-05 → OPS-04." and "Prerequisite not brought back, as it would create a loop: OPS-04 → T-05." (more: "Prerequisites not brought back, as they would create a loop: …").
3. **After a line edit:** "Unlinked ACG-05 → ACG-07." after "Linked …". A line deleted: "Line deleted.", then what it unlinked and linked: today's "any prerequisites it created are removed with it" is untrue where another line still shows it. A line drawn that links nothing new, both ends joined: "Line drawn."; with an end loose, today's words. "Not linked, as it would create a loop: AVI-06 → T-02."
4. The short screen's hint, wrapped.

**The one question for him on that page:** at ↺ Reset, when an app line he had put on another event goes back, does the prerequisite it made there stay as a plain arrow? Recommended, and built so: yes. Example: the start of the app's line OPS-04 → T-05 put on OPS-01 and saved; after Reset T-05 needs OPS-04 again and still needs OPS-01. It is D4672's reason, that Reset never quietly lets an event be planned too early. The other answer: it goes, named.

**Told to him, with nothing to draw:** lines, bends, merges, letter sizes, ↺ Reset and the Undo of each wait for ✓ Save changes with the prerequisites; a moved event goes on saving itself, and the Undo of its move no longer lights ✓ Save changes; only an edit that changes something lights it or makes an Undo step; a saved Reset is final; picking a line or an arrow lets go of what was picked before; while one end of a line is held nothing else on the chart can be taken hold of; a pick begun on one chart is dropped when another opens; "Revert edits only" also drops the drawn lines, bends and letter sizes added on that chart (before "merge live", with the reminder to export a copy, D464).

## 6. Tests
**To pass as written:** `trk-line-link` (all 19), `trk-chart-edits` (all 48), `trk-chart-halves` but for the five named below, and of `trk-chart-keeper` "looking at a chart changes nothing", "what is picked, once it is gone", "D4672" and "the same move, then an event added". Each is run against the build; one that still fails is read, never weakened.

**Parked with step two, by name (their linking is not built here):** `trk-chart-halves`, "find 4", its five cases; `trk-chart-keeper`, "an edit takes only the prerequisites it names", its first seven cases (the seventh, an event taken out in Edit events with its name left in others' lists, belongs to [TRK-EVENTS-LIST-UNCHECKED]). They are moved whole to `raptor-port/docs/superpowers/briefs/2026-12-30-trk-line-step-two-tests/`, never skipped or changed. `trk-chart-strays` leaves with its own three jobs.

**Existing tests that turn round (D4503), each told to him:** the seven rows of the old plan's first table in §4, for the reasons given there; its paragraphs "Likely to need a look" and "Tests that need another preparation" but for the file-format case; and any that reads words §5 changes.

**To add**, in `trk-line-saving.test.tsx` and beside those named, each seen failing with its part taken out:
1. **Linking is today's:** on each shipped chart and a copy, every line deleted and turned, and random presses with a fixed seed, against a list frozen from the old code before it is changed (`trk-line-frozen.json`), drags of an event left out (§8.2).
2. **Random runs** of twenty presses on the four charts and a copy (lines, events, prerequisites, drags, Undo, Redo, ✓ Save, Reset, the chart left and opened again): what is opened again is what was last saved, but for the places of balls moved since; the draft and the store are level whenever nothing is unsaved; each edit is one step and its Undo gives the chart back to the last letter; the hint names exactly what the list gained and lost.
3. ↺ Reset: `reset.mjs`'s every case and `resetrand.mjs`'s random ones, judged by the log of the presses; through the button one of each kind, its question, its hint, its Undo and Redo, and OPS-04's line put on OPS-01.
4. Loose ends: an event moved 150, then deleted; a line others rest on moved with its event, then deleted: every loosened end stays where it was drawn, on the four charts.
5. The handles: both ends of one line held, by a mouse and a finger, in both lift orders, one cancelled: the second is not taken, and Undo gives the chart as it was; a line picked, then an arrow, Arrow: only the arrow changes.
6. The old plan's §4 tests on saving: 9, 10 (without `__derived` empty), 11, 11a, 12, 13, 14 (its delayed reads with it), 15, 16. An import whose layout is `[]` keeps the chart's stored layout.
7. The hints of §5, one and several, each beside what the list then holds; on the short screen, whole.
8. A source guard: no function but `storePlaces`, `persistSyl`, `loadCourseNow`'s repair, `dupSyl`, `addSyl`, `delSyl` and `applyCharts` writes a layout record; `linePts`, `allRoutes`, `computeFlow` and `renderBoard` leave the chart's text unchanged.

**Break tests:** the ten broken rules `fix3.mjs` writes (nine caught on the bench; `ends`, `freeEnds` without its writing, is test 4's), and `keepPicks`, the rollback on a throw, A5 to A9 and A11, each taken out: its case fails.

## 7. What was run, on the charts' data only (`D:/raptor-work/668/alone/`)
- **The same presses on today's code and on this** (`same.mjs`): 16,100, no event dragged: the list, the made list and every line's ends the same after each. With events dragged too, 13,455: one run of 673 differs (§8.2). The hint level with the list every time.
- **Reset** (`reset.mjs`): every app line turned once, twice or deleted, with each event of its drawing deleted or none, 4,623 cases; `resetrand.mjs`: 2,658 Resets after twelve random presses, prerequisites typed by hand among them: nothing typed lost, nothing of the app's missing unless named and truly a loop, no circle, a second one changes nothing, one step, Undo whole. No fault.
- **Never run:** the store, Undo's list, the handles, the pinch, a save in flight, the Import. The old plan's A5 to A12 were read four times and held; nobody has run them.

## 8. What could go wrong, the likeliest first
1. **The draft and the store drift apart with nothing marked unsaved** (the old plan's §10.4). Test 2, and its long case.
2. **Something leans on `L.pts` being the drawn points** once drawing is read only. Known and wanted: today a line's stored points creep when its event is dragged, so after a drag today's linking can depend on whether the chart was opened again in between; here it does not. Tests 1, 4 and the old 9.
3. **`before` taken at the wrong moment,** after a handle has loosened its line. Test 5 and the old 12.
4. **An editor's own clean-up lost or done outside its `change`.** `trk-chart-edits`.
5. **A hint too long to read:** one press can name many pairs. Test 7 and the walk.

**Left as today, on purpose:** a line edit can link and unlink prerequisites far from it (an event moved below its bar, one taken out by hand): now named; a line whose prerequisite was taken out by hand stays drawn; an arrow between two bars turned round changes no prerequisite, since only a line that ends on an event says which side it is on; a line with no arrowhead goes by height, though the app's words say "the direction it was drawn in"; Edit events takes a list that loops ([TRK-EDIT-EVENTS-LOOP]) or names an event that is gone ([TRK-EVENTS-LIST-UNCHECKED]); an event named with ▸, a comma or one of the six record names ([TRK-EVENT-RESERVED-NAME]).

## 9. Order
1. This plan read by a fresh Astra and a fresh Opus, blind to each other. Slips are mended and the mends read once.
2. §5's page to him, read first by a fresh Opus. Building starts on his answer.
3. `main` brought in first. Then: A1, A2 and drawing read only (nothing to see); §3 with A5 to A8 together; then §4, A9, A11, A12. `ui-contracts.md`, `data-schema.md`, `data-model.md` and `file-map.md` in the same change.
4. Pull request; scenarios by Astra and a fresh Opus; the walk (two Opus walkers), fixes, then the code read (two Astra, one Opus) (D4692).

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/ArrangeTools.jsx, raptor-port/src/tracker/tracker.css, raptor-port/src/tracker/trk-line-saving.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-line-frozen.json, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md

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
function applyDraft(s) { SYL = JSON.parse(s.syl); byid = {}; SYL.forEach(e => byid[e.id] = e); layout = JSON.parse(s.lay); loadEdgeMeta(); }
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
  let skipped = [];
  try {
    let drew = null;
    if (LINE_KINDS.has(kind)) { const now = draftSnap(); applyDraft(before); drew = drawnPairs(); applyDraft(now); }   /* a handle has already carried its line: what was drawn is read off `before` */
    change(); saveEdgeMeta();
    if (drew) { deriveLineLinks(); const has = listOf(SYL); skipped = [...drawnPairs()].filter(k => !has.has(k) && !drew.has(k)); }
  } catch (e) { applyDraft(before); throw e; }
  const now = draftSnap(), had = listOf(JSON.parse(before.syl)), has = listOf(SYL);
  const r = { ok: true, made: [...has].filter(k => !had.has(k)), gone: [...had].filter(k => !has.has(k)), skipped };
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ...r, same: true }; }
  pushStep(); return r;
}
/* a line about to lose an end is written where it is drawn now, all of them read first */
function freeEnds(test) {
  const hit = LINES().filter(L => ENDS.some(k => L[k] && test(L[k]))), at = hit.map(L => linePts(L));
  hit.forEach((L, i) => { if (at[i].length >= 2) L.pts = at[i].map(p => ({ x: p.x, y: p.y })); ENDS.forEach(k => { if (L[k] && test(L[k])) L[k] = null; }); });
}
function sameAnchor(a, b) { if (!a || !b) return !a && !b; return a.t === b.t && (a.t === 'edge' ? a.p === b.p && a.c === b.c : a.id === b.id); }
/* the joined drawings, each with its lines and its events (today's grouping) */
function drawings(ls) {
  const up = new Map(ls.map(L => [L.id, L.id])), root = x => { while (up.get(x) !== x) x = up.get(x); return x; };
  for (const L of ls) for (const e of ENDS) if (L[e]?.t === 'line' && up.has(L[e].id)) up.set(root(L.id), root(L[e].id));
  const out = new Map();
  for (const L of ls) {
    const r = root(L.id), g = out.get(r) || { ids: [], evs: new Set() }; out.set(r, g); g.ids.push(L.id);
    for (const e of ENDS) { const a = L[e]; if (a?.t === 'ball') g.evs.add(a.id); if (a?.t === 'edge') { g.evs.add(a.p); g.evs.add(a.c); } }
  }
  return [...out.values()];
}
/* the pairs a shipped chart's own drawing shows, whole, of the events still on the chart */
function shippedPairs(base) {
  if (!base) return new Set();
  const keep = [SYL, byid, layout]; SYL = SYLLABI[base]; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = { __lines: structuredClone(DEFAULT_LAYOUTS[base].__lines || []) };
  let out; try { out = drawnPairs(); } finally { [SYL, byid, layout] = keep; }
  return new Set([...out].filter(k => k.split(SEP).every(id => byid[id])));
}
function resetChart(base) {
  let off = [], back = [];
  const r = editChart('reset', () => {
    const dl = (base && DEFAULT_LAYOUTS[base]) || {}, full = structuredClone(dl.__lines || []), ship = structuredClone(full), stock = new Map(ship.map(L => [L.id, L])), whole = new Map(full.map(L => [L.id, L]));
    for (const L of ship) for (const e of ENDS) { const a = L[e]; if (a?.t === 'ball' && !byid[a.id] || a?.t === 'edge' && (!byid[a.p] || !byid[a.c])) L[e] = null; }
    const now = new Map(LINES().map(L => [L.id, L])), claims = new Set(DERIVED());
    const asShipped = id => stock.has(id) && ENDS.every(e => !now.get(id)[e] || sameAnchor(now.get(id)[e], stock.get(id)[e]));   /* a loose end makes nothing: it is not one put elsewhere */
    /* an app line that only lost an end with its event is read as it was shipped: what it made is still its own */
    const groups = drawings(LINES().map(L => asShipped(L.id) ? whole.get(L.id) : L));
    const removed = new Set([...now.keys()].filter(id => !stock.has(id)).map(lkey));
    layout.__lines = ship;
    for (const k of Object.keys(layout)) if (!KEYS.includes(k)) delete layout[k];
    /* `target`: what the shipped drawing says of the events still here; `shown`: what the lines as they come back still show */
    const shown = drawnPairs(), target = shippedPairs(base), holds = k => { const [p, c] = k.split(SEP); return !!byid[c] && (byid[c].prereqs || []).includes(p); };
    /* what an app line only turned round had made goes; what a line he drew, or an app line he put elsewhere, has a part in stays */
    back = [...claims].filter(k => { if (target.has(k) || !holds(k)) return false; const [p, c] = k.split(SEP), gs = groups.filter(g => g.evs.has(p) && g.evs.has(c)); return gs.length > 0 && gs.every(g => g.ids.every(asShipped)); });
    for (const k of back) { const [p, c] = k.split(SEP); byid[c].prereqs = byid[c].prereqs.filter(x => x !== p); }
    const fresh = new Set();
    for (const k of target) if (!holds(k)) { const [p, c] = k.split(SEP); if (wouldCycle(p, c)) off.push(k); else { (byid[c].prereqs = byid[c].prereqs || []).push(p); fresh.add(k); } }
    /* a line from one event to another whose prerequisite cannot come back stays off */
    const rested = new Set(ship.flatMap(L => ENDS.filter(e => L[e]?.t === 'line').map(e => L[e].id)));
    const drop = new Set(ship.filter(L => { const f = lineFlow(L), s = L[f.s], d = L[f.d]; return s?.t === 'ball' && d?.t === 'ball' && !rested.has(L.id) && off.includes(ekey(s.id, d.id)); }).map(L => L.id));
    layout.__lines = ship.filter(L => !drop.has(L.id)); drop.forEach(id => removed.add(lkey(id)));
    /* a prerequisite typed by hand does not become a line's because Reset shows it */
    const mine = k => holds(k) && shown.has(k) && (claims.has(k) || fresh.has(k)), order = (dl.__derived || []).filter(mine);
    layout.__derived = [...order, ...[...shown].filter(k => mine(k) && !order.includes(k))];
    if (base) for (const e of SYLLABI[base]) { const p = e.prereqs || [], q = byid[e.id]?.prereqs; if (q && p.length === q.length && p.every(x => q.includes(x))) byid[e.id].prereqs = p.slice(); }
    layout.__font = structuredClone(dl.__font || {});
    const cross = (cur, def) => { const names = x => (x + '').split('|').filter(isLineKey), plain = new Set([...cur].filter(x => !names(x).length)); return new Set([...def.filter(x => names(x).length ? names(x).every(l => !removed.has(l)) : plain.has(x)), ...plain]); };
    merges = cross(merges, dl.__merges || []); unmerges = cross(unmerges, dl.__unmerges || []);
  });
  return { ...r, off, back };
}
```
