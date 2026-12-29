# [TRK-LINE-LOSES-LINK], step one: a drawn line and its prerequisite are saved together or not at all

29 Dec 26, chat 654, written by Opus before any app code changed. His choice: A, two steps (D4676). This is the first step's own plan. The second, where the app shows what a joined line would link and the person drawing ticks, is designed after it. Tier FULL, high risk (saved data).

"The old plan" is `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md`, stopped. This plan takes from it **only the sections named in §2**, with the changes named there. Where the two differ, this one stands. Nothing of the keeper design (`2026-12-28-tracker-keeper-design.md`) is built.

**NOT TO BE BUILT AS IT STANDS (29 Dec 26, 23:30).** Two blind readers found the saving half sound and §3.1 to §3.5 wrong. Those are replaced by `2026-12-29-tracker-line-linking-design.md`; this plan is still to be rewritten to it and read again. Until then, where the two differ, the design stands.

## 1. Can it be built alone? Yes
The saving design needed the keeper in five places. Each has a stand-in that keeps the app's own way of reading a drawing (`lineComponents`, `lineFlow`), untouched:

| The old plan leaned on the keeper for | Here |
|---|---|
| filling a stored chart's missing keys (`load`) | `effectiveLayout` does it itself, §3.1 |
| linking after a line edit (`edit`) | today's reading, applied as a **difference**, §3.2 |
| turning an arrowhead (`turn`) | today's three states, §3.3 |
| ↺ Reset (`resetWith`) | the same difference, from the app's lines as they stand to the app's lines as shipped, §3.5 |
| cutting an import to its list (`fit`) | left as today, for step two, §6 |

**Why linking changes at all, when joined lines "go on as today".** Today every line edit works out the whole chart again and puts right whatever it finds different. So a line drawn anywhere takes prerequisites nobody touched. Saving that together would only save the loss. Measured on the four shipped charts (`D:/raptor-work/654/run/step1.mjs`, output `step1.txt`), one act, then a loose line drawn far away:

| Before the line | Today: tries that changed other prerequisites | Most lost at once | The difference rule |
|---|---|---|---|
| an event moved below what it leads to | 32 of 833 | 6 | 0 |
| an event deleted | 132 of 833 | 5 | 0 |
| a prerequisite taken out by hand | 304 of 1,112 (it came back) | none lost | 0 |

Every line of the four charts deleted, and turned once and twice, on the chart as shipped: the difference rule gives today's prerequisites in all 975 tries. So what a line links does not change; what it leaves alone does.

## 2. What is taken from the old plan
| Section | Taken |
|---|---|
| §1, §1a | the cause, whole |
| §2, "The rule, in one place" | whole, but its last two sentences (the keeper) |
| A0, the writers of a layout record | whole, but its Import row: as today (§6) |
| A1, `effectiveLayout` | as §3.1 below states it |
| A2, the draft's picture | whole, without `left` |
| A3 | **only** its last block, "Drawing never changes the chart" |
| A4 | replaced by §3.2 to §3.4 |
| A5, a ball's place | whole |
| A6, the history | whole, without `left` |
| A7, ✓ Save changes | whole, without `left`, and `__derived` is **stored as it is**: every line that empties it, or rebuilds it at the end, goes |
| A8, a refused command | whole |
| A9 | `savedLayoutFor`, `draftLayoutCopy`, `placeAll`. Its Import, `fit` and file-reader parts stay out, and `__derived` goes with a copy and a file as today |
| A10, ↺ Reset | replaced by §3.5; its question's words are taken |
| A11, "Revert edits only" | whole |
| A12, a press in the hand | whole |
| A15 | only what §4 names |
| §3a, chart 2024's drawing | not here: its own job, [TRK-2024-TWO-NOT-LINKED] |

## 3. What is new here (all in `src/tracker/app/core.js`)

### 3.1 The loader rule
`effectiveLayout(stored, sylId, events)` returns a new object: the stored record, and for each of the six keys that is absent or not of its kind a clone of the chart's shipped value, or an empty one. A key present and of its kind is taken as written, empty or not. Then `__derived` keeps only the pairs the event list holds, so a pair he takes out and later types by hand is never a line's to take. It reads and adds no place. Called as A1 says; `loadLineDefaults` and the shipped fallback in `loadEdgeMeta` go.

### 3.2 Linking, as a difference
`shownPairs()` = what `deriveLineLinks` calls `want` today, word for word: every pair a group of joined lines stands for, both events on the chart. `deriveLineLinks` goes.
```
/* before = shownPairs() of the chart as it stood before this edit */
function relink(before) {
  const after = shownPairs(), der = DERIVED(), made = [], gone = [], loop = [];
  before.forEach(k => { if (!after.has(k) && der.includes(k)) { take k out of its event's prereqs and out of der; gone.push(k); } });
  after.forEach(k => { if (before.has(k) || the list holds k) return; if (wouldCycle(…k)) { loop.push(k); return; } add k to its event's prereqs and to der; made.push(k); });
  return { made, gone, loop };
}
```
- Removals come before additions, as today, so a turned line does not loop with its own old pair.
- Only pairs in `__derived` are ever taken: a prerequisite made by hand is never a line's.
- A pair shown before and after is not looked at, whether the list holds it or not.
- `before` is worked out on the picture taken before the edit. For a handle that is the picture from its press, not the chart with its end already lifted.

### 3.3 The straight line: always with its prerequisite
A **straight line** has an event at both ends, rests on no line and has no line resting on it. For it the promise is whole: it is never left drawn, by an edit, without the prerequisite it shows.
- **Drawn, or an end dropped, so that its pair would loop:** refused. The chart goes back to before the press; `flashHint('That would create a loop.')`. Both ends on one event: refused, with today's "A link can’t start and end on the same event."
- **Arrow pressed:** today's order (finish, start, none), passing over a state whose pair would loop. If a state was passed over, the hint begins "That would create a loop." and goes on with today's words for the state it stopped at. If no other state is left, nothing changes and only the first sentence shows.
- **Its prerequisite taken out** (the event's window, Edit events, the arrow deleted, an arrow's end put on another event): the line goes too, with its bends, merges and crossings. Only where the list held the pair before this edit and does not after it, so a line stored wrongly by today's app is not touched by an edit elsewhere. A line with no arrowhead counts as showing the pair either way round.
- An end let go in an empty place, or its event deleted, leaves a loose line and takes the prerequisite, as today.

A **joined** line links as today: what would loop is passed over and the rest linked. Whether that is told to him is step two's.

### 3.4 The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (liveGestures.size && cancelGestures()) renderBoard(); before = draftSnap(); }   /* a press in the hand ends first */
  const shown = LINE_KINDS.has(kind) ? inPicture(before, shownPairs) : null;    /* drawLine, delLine, moveEnd, turn */
  change(); saveEdgeMeta();
  let r = { made: [], gone: [], loop: [] };
  if (shown) r = relink(shown);
  else if (LIST_KINDS.has(kind)) dropStraight(before);                          /* listEdit, delLink */
  if (kind === 'drawLine' || kind === 'moveEnd' || kind === 'turn') { the line in hand is straight and (its two ends are one event, or its pair is in r.loop) → applyDraft(before); return { ok: false, … } }
  layout.__derived = only the pairs the list holds;
  const now = textOf({ SYL, layout });
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ok: true, same: true, ...r }; }
  pushStep({ ...before }); markDirty(); return { ok: true, ...r };
}
```
- `inPicture(p, fn)` lends the app's globals (`SYL`, `byid`, `layout`, `edgeMeta`, `merges`, `unmerges`) to a picture, runs `fn`, and puts them back in a `finally`. It writes nothing.
- No store write. The caller redraws, says its hint and sets its picks after the call. Inside `change` every line and event is found again by its id.
- `turn` tries the two other states in order, each from `before`, and keeps the first that is not refused.
- Every editor in A4's table goes through it, with that table's kinds. Their raw changes are **as today**, today's clean-up included: `deleteLine`'s loosening of what rested on the line, `deleteEvents`' block, `saveEdit`'s dropped edge styling. The keeper did that work in the old plan; here nothing else does it.
- `saveSylText` (Edit events) runs `deleteEvents`' clean-up, moved into one helper `forget(ids)`, for each event the typed list has lost, and drops prerequisites naming an event that is not there.
- The four handle presses take `before = draftSnap()` as their first statement and put it back on a cancel (A4). A pinch still takes back what its first finger did (A4, the same bullet, whole).
- Not taken: `pick()` and "one thing is picked at a time"; `snapAnchor`'s new limits. Neither is about saving.

### 3.5 ↺ Reset layout (D4672)
`cancelGestures()`; the question; `before = draftSnap()`; then one edit:
1. **Every chart:** places go; letter sizes are the chart's own; bends and arrow-with-arrow crossings stay; every prerequisite stays, but for point 2's.
2. **A chart the app ships.** `app` = the chart's lines whose id the shipped chart has, `ship` = the shipped lines, an end on an event no longer there made loose. From what `app` shows alone to what `ship` shows: a pair in `__derived` that only `app` showed goes (an app line he had turned or re-ended); every pair `ship` shows and the list has not comes, unless it would loop. The lines are then `ship`. `__derived` = the pairs `ship` shows that were in it before or came now. So what his own lines made, joined to an app line or not, stays as a plain arrow and is no line's to take.
3. **A copy, or a chart he made:** every line goes, `__derived` is empty, every prerequisite stays.
4. A pair that would loop with one of his is not made. If its line is straight the line is left off. Either way the hint names it (§4).
5. An event that needs exactly what the shipped one needs takes the shipped order, so the chart does not go on reading "✎ edited".

Nothing is stored until ✓ Save changes. A Reset that changes nothing makes no step and lights nothing. Measured (`reset1.mjs`): any app line deleted, turned once or twice, and pairs of these, then Reset: the shipped prerequisites, lines and `__derived` exactly, in all 1,923 tries on the four charts.

## 4. What a person newly meets
**Drawn for him before they are built (D1625), on one page:**
1. Reset's question on a chart the app ships, in A10's words, for no line added, one and several. On a copy, or a chart someone made, today's question.
2. The hint after a Reset that had to leave something off: "Left off, as it would create a loop: OPS-04 → T-05."
3. "That would create a loop." where a straight line is drawn, its end dropped, or its arrow pressed. The words are the app's own; the places are new.

**Told to him, with nothing to draw:**
- Lines, bends, merges, letter sizes, ↺ Reset and the Undo of each wait for ✓ Save changes with the prerequisites. A moved event goes on saving itself, and so does the Undo of its move, which no longer lights ✓ Save changes.
- After ↺ Reset, ✓ Save changes lights and every leaving question asks. A saved Reset is final.
- A straight line goes when its prerequisite is taken out by hand.
- A line drawn anywhere no longer changes other prerequisites, nor brings back one he took out.
- A pick begun on one chart (Connect, Merge, a half-drawn line) is dropped when another opens; no line stays blue after Done.
- "Revert edits only" also drops the drawn lines, bends and letter sizes added on that chart. Told before "merge live", with the reminder to export a copy (D464).
- An app line he had turned or re-ended goes back at a Reset, and so does the prerequisite its new way made. **The agent's reading:** D4672 keeps the prerequisites "the deleted lines had made", and this line is not deleted.

## 5. Tests
**To pass, as written:** `trk-line-link`, `trk-chart-edits`, `trk-chart-halves`, `trk-chart-keeper`, but for what §6 leaves out. None of this job's own cases turns round: the old plan's seven turned cases were D4673's, which is step two. `trk-chart-strays` stays out of the pull request, with its three jobs.

**Existing cases that turn round (D4503), each told to him:** the seven rows of the old plan's first table in §4 (two of `smoke.mjs`, one of `trk-restore`, three of `undo-grey-words`, one of `msq-fix2-trksave`), for the reasons given there. Also its paragraphs "Likely to need a look" and "Tests that need another preparation", without the file-format case.

**To add,** in `trk-line-saving.test.tsx` and beside the ones named, each seen failing with its part taken out:
1. On each shipped chart: every event moved below what it leads to, every event deleted, every prerequisite taken out, then a line drawn elsewhere: no other prerequisite changes. The judge is the list before against the list after, never `shownPairs`.
2. On each shipped chart: every line deleted and turned, compared with a list of today's results frozen from the old code before it is changed.
3. The straight line: each refusal and each way its prerequisite goes, with Undo, Redo and Save after. The three states of Arrow, one passed over, all passed over. Random runs of twenty presses with a fixed seed, saves and Undo between: after each press no straight line stands without its prerequisite, `__derived` is inside the list, and the only prerequisites changed are those the press names, makes or takes.
4. ↺ Reset: `reset1.mjs`'s tries, through the button for one line of each kind; his line joined to an app line; an app line re-ended; one that would loop with his; an event deleted first; a copy; twice in a row.
5. The old plan's §4 tests on saving, by number: 2, 3, 9, 10, 11, 11a, 12, 13, 14, 15, 16, each without what it says of `keeper.js`, the button or an emptied `__derived`.
6. A source guard: `.prereqs =`, `.prereqs.push`, `__lines` and a line's `.pts` are written only inside an `editChart` change, `relink`, Reset or the file's reader; `saveLayout` and `deriveLineLinks` are gone.

## 6. Left for step two, on purpose
Known today, unchanged by this step, never made worse:
- What a joined line links, and whether it is right: D4673's button and D4674's rule for a bar.
- Deleting a saved line takes the prerequisites it made, as today, once ✓ Save changes is pressed. D4673 changes that with its button.
- A joined line that shows a pair the list has not: one that would loop, one taken out by hand, one left after an event or an arrow went. Nothing says so yet.
- An import that brings an event list and no layout, over a chart with drawn lines.
- An event whose name holds the separator: [TRK-EVENT-RESERVED-NAME]. An ordinary arrow turned round: [TRK-ARROW-SAYS-OTHER].

## 7. Order
1. This plan read by Astra and a fresh Opus, blind to each other. Changes made, the changed lines checked.
2. The page of §4 to him, read first by a fresh Opus. Building starts on his answer.
3. Build: A1, A2 and the drawing made read only (no change to see), then §3.2 to §3.5 with A5 to A8 together, then A9, A11, A12. `ui-contracts.md`, `data-schema.md`, `data-model.md` and `file-map.md` in the same change.
4. Pull request, scenarios by Astra and a fresh Opus, then the walk (two Opus walkers) and the code read (two Astra, one Opus), in the order §5 of the bug-check order gives; fixes; his look.
5. Before "merge live" he is told §4's list, each turned test and the export reminder.

## 8. What could go wrong, the likeliest first
1. **`before` taken at the wrong moment**, so an edit is compared with itself half made. Tests 1, 3 and 5's 12.
2. **An editor's own clean-up is lost** on the way into `editChart`. Tests 3 and `trk-chart-edits`.
3. **The draft and the store drift apart with nothing marked unsaved**: the old plan's §10.4, with its long case.
4. **Something leans on `L.pts` being the drawn points** once drawing is read only: test 9 of the old plan.
5. **A pair made by two joined groups at once**, or by a line and by hand: `relink` takes it only when no group shows it any more, and only from `__derived`.

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/trk-line-saving.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md
