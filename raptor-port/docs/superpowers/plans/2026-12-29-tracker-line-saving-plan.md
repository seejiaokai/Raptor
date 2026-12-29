# [TRK-LINE-LOSES-LINK], step one: a drawn line and its prerequisite are saved together or not at all

29 Dec 26, written by Opus (chat 654), its linking part rewritten the same night (chat 662) to a fresh Fable's design. No app code is changed yet. His choice: A, two steps (D4676). This is the first step's own plan. The second, where the app shows what a joined line would link and the person drawing ticks, is designed after it. Tier FULL, high risk (saved data).

**NOT TO BE BUILT (30 Dec 26).** The linking part failed its second read: a line in the hand could still stand linked to nothing when its drawing already showed the pair. Redesigned twice, blind (D4597); the host took one: `raptor-port/docs/superpowers/plans/2026-12-30-tracker-line-linking-design-2.md`. **§3.1 to §3.7, and what follows from them in §4 to §6 and §8, are still to be rewritten to it; until then, where the two differ, that design stands.** The saving half, the stored direction and §3.8 stand.

Three documents, in this order where they differ:
1. **This plan.**
2. **"The design"**, `raptor-port/docs/superpowers/plans/2026-12-30-tracker-line-linking-design-2.md` (the names in §3 are still the replaced one's, `2026-12-29-tracker-line-linking-design.md`): how a line and its prerequisite are linked, with the code as it was run (`rule.js`, at its end). §3 says what of it is built and where this plan adds to it.
3. **"The old plan"**, `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md`, stopped. Only the sections §2 names are taken, with the changes named there. Nothing of the keeper design (`2026-12-28-tracker-keeper-design.md`) is built: no `keeper.js`, `keep`, `settle`, `LIB`, `notHis`, `left`, `unlisted`, `fit`.

## 1. The cause, and why linking changes at all
Saving: the old plan's §1 and §1a, whole. One working object holds two kinds of fact under two save rules, and one writer stores all of it.

Linking: every line edit today works out the whole chart again and puts right whatever it finds different, so a line drawn anywhere takes prerequisites nobody touched. Saving that together would only save the loss. Measured on the four shipped charts, one act and then a loose line drawn far away: an event moved below what it leads to, 32 of 833 tries changed other prerequisites, up to 6 lost; an event deleted, 132 of 833, up to 5; a prerequisite taken out by hand, 304 of 1,112 came back.

Beneath it: **the app stores nowhere which way a line with no arrowhead runs.** It reads it afresh from where the events stand, so what a line says changes when an event is moved. The first version compared two such readings and inherited that. So the direction is stored, and a straight line is checked against the list itself.

## 2. What is taken from the old plan
| Section | Taken |
|---|---|
| §1, §1a | whole |
| §2, "The rule, in one place" | whole, but its last two sentences (the keeper): §3's rule stands in their place |
| A0, the writers of a layout record | whole, but its Import row: §3.6 |
| A1, `effectiveLayout` | where it is called and what goes (`loadLineDefaults`, `loadEdgeMeta`'s shipped fallback); the function itself is §3.1's |
| A2, the draft's picture | whole, without `left`; and `keepPicks()` runs after every edit that stands, not only on a restore |
| A3 | **only** its last block, "Drawing never changes the chart", its fifth bullet replaced by §3.4's rule on `.pts` |
| A4 | replaced by §3.3 to §3.5; the pinch's bullet (D134), "One thing is picked at a time" and the empty hand's (Astra 12) stand, whole: §3.8 |
| A5, a ball's place | whole |
| A6, the history | whole, without `left` |
| A7, ✓ Save changes | whole, without `left`. `__derived` is **stored as it is**: every phrase that empties it, or rebuilds it at the end, goes. The branch that finds nothing changed stays: `clearDirty()`, the redraw and "no changes to save" |
| A8, a refused command | whole |
| A9 | `savedLayoutFor`, `draftLayoutCopy`, `placeAll`. Its Import, `fit` and file-reader parts stay out. `__derived` goes with a copy and a file as today |
| A10, ↺ Reset | replaced by §3.7; its question's words are taken |
| A11, "Revert edits only" | whole |
| A12, a press in the hand | whole |
| A13 | the table, its Import row as §3.6 has it |
| A15 | only what §4 names |
| §3a, chart 2024's drawing | not here: its own job, [TRK-2024-TWO-NOT-LINKED] |

## 3. The linking (all in `src/tracker/app/core.js`)
**The rule, in three lines:**
1. A line with no arrowhead carries the way it runs. Heights are read for one line only, the one in the person's hand, at that press, as today. Nothing else about a prerequisite ever looks at where an event stands.
2. A line edit takes the prerequisites the drawing stopped showing, if a line made them, and makes those it began to show.
3. After every edit one check holds each **straight line** (an event at each end, two different events, no line resting on it) to the list. The line in the hand is linked, or the edit is refused. Any other whose prerequisite is not there goes.

Built as the design's code, function by function: `flowNow`, `ownFlow`, `flowOf`, `tidyFlows`, `facts`, `relink`, `keepStraight`, `dropLine`, `freeEnds`, `forget`, `effectiveLayout`, `cutToList`, `resetChart`. `deriveLineLinks` goes. `lineComponents` and `lineCoveredPairs` stay word for word; `lineFlow` keeps its two arrowhead lines and its last part becomes the stored `flow`. `facts` and `lineComponents` must read alike: test 7.

### 3.1 The loader rule
`effectiveLayout(stored, base, events)` returns a new object: the stored record; each of the six keys (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) that is absent or not of its kind takes a clone of the chart's shipped value, or an empty one; a key present and of its kind is taken as written, empty or not. Then:
- `__derived` keeps only pairs the event list holds, so a pair he takes out and later types by hand is never a line's to take;
- each line: with an arrowhead, no `flow`; without one and with no valid `flow`, `ownFlow`, read once off its own stored end points (for all 47 such shipped lines that end on an event, today's reading).

It reads and adds no place. `base` is the shipped chart it draws on, or none: where the old plan hands it a chart's id, hand it `baseOf` of that id.

### 3.2 The one new stored field
`flow: 'ab' | 'ba'` on a line of `__lines` with no arrowhead; none on a line with one. Written by `tidyFlows` at the end of an edit: read from the heights for the line in the hand (drawn, an end put somewhere, Arrow pressed to none); `'ab'` for a line whose arrowhead went because its end came loose, as it ran that way. Everything that copies a layout copies it (Save, Undo, Duplicate, Export, Import). A file or a chart without it opens as 3.1 says. `data-schema.md` and `data-model.md` name it.

### 3.3 The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (liveGestures.size && cancelGestures()) renderBoard(); before = draftSnap(); }   /* a press in the hand ends first */
  const l0 = JSON.parse(before.lay), b = facts(l0.__lines, JSON.parse(before.syl));
  const hand = change();                    /* the raw edit; a line's editor returns the id of the line in its hand */
  tidyFlows(hand);
  const r = LINE_KINDS.has(kind) ? relink(b) : { made: [], gone: [] }; r.dropped = [];     /* drawLine, delLine, moveEnd, turn */
  saveEdgeMeta();                           /* the record is whole before the check reads and cuts it */
  const loop = keepStraight(b, r, hand);
  if (loop) { applyDraft(before); return { ok: false, loop }; }
  loadEdgeMeta();
  layout.__derived = DERIVED().filter(holds);
  const now = textOf({ SYL, layout });
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ok: true, same: true, ...r }; }
  pushStep({ ...before }); markDirty(); keepPicks();
  return { ok: true, ...r };
}
```
- `draftSnap`, `applyDraft`, `textOf`, `keepPicks` are A2's. The design's own `draftSnap` and `applyDraft` are its test bench's and are not built.
- No store write. The caller redraws, says its hint and sets its picks after the call. Inside `change` every line and event is found again by its id.
- `r.dropped` gives each line that went as its pair, `'P → K'`, read before it goes, so that the hint can name it (§4).
- `keepStraight` runs after **every** kind of edit. "Straight" is judged on the drawing after the raw change: an event taken out has loosened its lines by then, so they stay as loose lines and do not vanish.
- A straight line that stood without its prerequisite before the edit (stored so by today's app) is left alone.
- A joined drawing passes over a pair that would loop and links the rest, as today.

### 3.4 Every editor
| Editor | Kind | Its raw change |
|---|---|---|
| `finishLine` | drawLine | push the line; returns its id. `d.pts` as today |
| `deleteLine` | delLine | `freeEnds` for what rested on the line, then remove it |
| `.lend` lift | moveEnd | set `L.pts` and `L[key]`; returns its id. `before` from its press |
| `arrowClick`, a drawn line | turn | below |
| `arrowClick` on an ordinary arrow, `insertBend`, `applyEndSnap` on the same event | bend | as today |
| `.lvert` lift, `.linehandle` lift | bend | the bend as it stands at the lift. `before` from its press |
| `applyEndSnap` to another event | listEdit | move the prerequisite and its bend; its three refusals stay in front |
| `.edgehit` with Delete | delLink | filter the prerequisite; its bend goes as today |
| `connectClick` | addLink | as today, its refusals in front, and one more: its source or its target is no longer on the chart: the pick is dropped, nothing is added, nothing said |
| `addModule` | addEvent | as today |
| `saveEdit` | listEdit | label, type, number, prerequisites, the dropped arrows' bends, as today. **The crew and the note stay outside `change`** and save themselves as today, also when the chart edit compares equal |
| `saveSylText` | listEdit | `forget` for each event the typed list has lost, while it is still on the chart; then the typed list, less any prerequisite naming an event that is not there |
| `deleteEvents` | delEvent | `forget(ids)`: its own clean-up block, in one helper |
| `setFont`, `mergeClick` | font, merge | as today, `snapStraight` within the change |
| ↺ Reset | reset | §3.7 |

- **Arrow on a drawn line** tries the two other states in today's order (finish, start, none), each by `editChart('turn', …, before)` from the one picture, and keeps the first that is not refused.
- **The handles** (`.linehandle`, `.lvert`, `.lend`, the arrow's end) take `before = draftSnap()` as their first statement and draw as they go on the draft. Their cancel is `applyDraft(before); renderBoard()`.
- **A line's `.pts`** are written by nothing but: its own handle after it has taken `before`; the raw changes above; `snapStraight` in a merge; and `freeEnds`, which writes every line about to lose an end where it is **drawn now**, all read first, before the ends are emptied. Drawing never writes them.

### 3.5 What the person is told
`editChart` says nothing itself. Its caller builds one hint from the result, in this order: today's words for the press; "Linked …" as today; then §4's new words for a loop, for a line that went too and for a Reset. A refusal says only "That would create a loop."
**A hint with any of the new words stays six seconds, not 1.8, and is never cut:** on the short screen, whose one line hint (`.foldhint`) cuts long words, it wraps while it stands.

### 3.6 Import, "Replace it", of a chart that brings an event list and no layout
In the import's gesture: `eff = effectiveLayout(stored record, base of the target, events)`; `if (cutToList(eff, events))` store `eff`; else no layout is written. `cutToList` takes out each straight line whose prerequisite the new list lacks, with its crossings. Joined drawings are left (§6). A file with its own layout goes in as today.

### 3.7 ↺ Reset layout (D4672)
`cancelGestures()`; the question; `before = draftSnap()`, taken after the answer; then one `editChart('reset', …, before)`, the design's `resetChart`:
1. **Every chart:** places go; letter sizes are the chart's own; bends and arrow-with-arrow crossings stay; every prerequisite stays, but for point 2's.
2. **A chart the app ships.** `ship` = the shipped lines, an end on an event no longer there made loose. Three readings: `sApp`, what the app's lines as they stand show by themselves; `sTo`, what `ship` shows; `his`, the pairs a line he drew takes part in showing (it starts on one, finishes on one, or only his line joins its two ends).
   - A pair in `__derived` that `sApp` shows, `sTo` does not and `his` has not, goes and is named (`back`): an app line he had turned or re-ended gives back what that made. This is his to decide (§4, question 2); his other answer adds one line, after the app's own are back: each such pair the list can take without a loop returns, as a plain arrow.
   - Every pair of `sTo` the list has not comes, unless it would loop: then it is named (`off`).
   - The lines are then `ship`, less a **straight** line whose prerequisite is off. A joined drawing comes back whole.
   - `__derived` = its pairs in `sTo`. What his own lines made stays, a plain arrow, and is no line's to take.
3. **A copy, or a chart he made:** every line goes, `__derived` is empty, every prerequisite stays.
4. **A crossing** naming an app line is the shipped one again; one naming a line that is not there goes.
5. An event that needs exactly what the shipped one needs takes the shipped order, so the chart does not go on reading "✎ edited".

Nothing is stored until ✓ Save changes. A Reset that changes nothing makes no step and lights nothing. No reading looks at a place, so it does not matter that places go.

### 3.8 The buttons around it
- **One drag of the chart at a time.** A handle, an event or a group is not taken hold of while another press on the chart is live (`liveGestures.size`): the second press does nothing. Else a mouse and a finger can hold both ends of one line, and the second takes its picture of the chart with the first end loose: its Undo step holds the half. The pinch is not touched (D134): a second finger is a pinch before it is a drag.
- **One thing is picked at a time:** the old plan's `pick({ line, edge, balls })`, its whole bullet, its two exceptions with it (a drag with Move is no pick; the pinch puts back its own three). Else Arrow turns the drawn line picked before, not the arrow just picked. `keepPicks` looks at `selEdge` too: an arrow that is gone is not picked.
- **Arrow** empties the hand (`cancelGestures`), then finds its line, then takes `before`.
- **The six record names** (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) are refused as an event's name in + Add and Edit events, before anything changes, and a file that holds one is not opened. `__practice` stays allowed. This closes [TRK-EVENT-RESERVED-NAME] but for the separator in a name.
- **Edit events is checked whole on a copy before anything changes:** every event with a text name, each once; its prerequisites a list of names; none of the six names. A prerequisite naming an event that is neither in the list nor taken out by this edit is refused, as the event's own window does. One naming an event this edit takes out is dropped with it. Only then `editChart`.
- **A change that throws** puts `before` back (`applyDraft`) and rethrows, so no half edit is left to be saved later.
- **Names and helpers:** the design's `holds` is built as `holdsPair` (`holds` is the Undo's); `pushStep` is today's `pushChartStep`, whose `lastPush` goes with its two other assignments; `LINES()` and `DERIVED()` only read. `editChart` gives `made`, `gone` and `dropped` alike as `'P → K'`, each pair once.

## 4. What a person newly meets
**Drawn for him before they are built (D1625), on one page, on a phone and a computer; read first by a fresh Opus:**
1. **Reset's question** on a chart the app ships, in A10's words: no line added, one, several. On a copy, or a chart someone made, today's question.
2. **After a Reset that could not bring a prerequisite back:** "Prerequisite not brought back, as it would create a loop: OPS-04 → T-05." For more: "Prerequisites not brought back, as they would create a loop: OPS-04 → T-05, OPS-03 → T-05." It names prerequisites, so it is true whether the line itself is back or not. All are named. A straight line whose prerequisite is not back stays off with it. Before it, where an app line he had turned or moved gave a prerequisite back: "Taken out, as the chart’s own line is back: OPS-01 → T-05."
3. **"That would create a loop."** where a straight line is drawn, its end is dropped, or its arrow pressed. The words are the app's own; the places are new. Arrow, one state passed over: "That would create a loop." and then the words for the state it reached. No state left: the first sentence alone.
4. **A line that goes with an edit** because no prerequisite stands behind it: "The line ACG-05 → ACG-07 went too: it has no prerequisite behind it." For more: "These lines went too, with no prerequisite behind them: ACG-05 → ACG-07, OPS-04 → T-05." Met when he deletes a line, or takes its end off, and another is left standing alone whose prerequisite was taken out; and when the prerequisite of a straight line is taken out by hand.
5. The short screen's hint, wrapped.

6. **Arrow, no arrowhead:** today's "No arrow — using the direction it was drawn in." is untrue where the line was drawn upwards: it runs from the upper end to the lower. It becomes "No arrowhead: it runs from ACG-07 to ACG-05." where both ends are events, else "No arrowhead: it runs downwards." (level: "No arrowhead: it runs the way it was drawn.").
7. **An event's name the chart needs itself:** "“__lines” is a name the chart keeps for its own records. Give the event another name."

**The questions for him on that page:**
1. When deleting one line leaves another standing alone whose prerequisite he had taken out, does that line go too (recommended, and as written here), or is its prerequisite put back, as today? His other answer changes one line of `keepStraight` for a line edit; it was run too (`rule-other-links-exposed-line.js`).
2. At ↺ Reset, when an app line he had put on another event goes back, does the prerequisite made there go too, by name (recommended: the chart's own lines and what they stand for are then as shipped), or stay as a plain arrow? Example: the start of the app's line OPS-04 → T-05 put on OPS-01 and saved; after Reset T-05 needs OPS-04 again: does it still need OPS-01? D4672 keeps what the *deleted* lines had made, and this line is not deleted; but its page gave as the reason that Reset never quietly lets an event be planned too early, so it is asked. A line turned round must give its prerequisite back either way: both would be a loop.

**Told to him, with nothing to draw:**
- Picking a line or an arrow lets go of whatever was picked before, events too. While one end of a line is held, nothing else on the chart can be taken hold of.
- Edit events refuses a list naming a prerequisite that is not on the chart, as the event's own window does; today it keeps the name.
- Lines, bends, merges, letter sizes, ↺ Reset and the Undo of each wait for ✓ Save changes with the prerequisites. A moved event goes on saving itself, and so does the Undo of its move, which no longer lights ✓ Save changes.
- Only an edit or a Reset that changes something lights ✓ Save changes or makes an Undo step: not the same letter size again, nor an event's window saved with only its crew or note changed. After a Reset that does, every leaving question asks. A saved Reset is final.
- Moving an event never changes a prerequisite, nor which plain arrows show. A line drawn anywhere no longer changes other prerequisites, nor brings back one he took out.
- A line drawn straight from one event to another links by itself, in this step and the next (D4676's row: not told to him yet).
- In this step deleting a saved line still takes the prerequisite it made (D4673 says it stays; that comes with step two's button).
- A straight line goes when its prerequisite is taken out by hand; in an import that brings a list and no layout, the straight lines whose prerequisite the list lacks go.
- When an event is deleted, a prerequisite whose line had rested on it stays, as a plain arrow.
- A prerequisite he took out by hand comes back at a Reset if one of the app's lines shows it.
- An app line back at a Reset whose event he had deleted has that end loose; a straight app line stays off where its prerequisite would loop.
- A pick begun on one chart (Connect, Merge, a half-drawn line) is dropped when another opens or its event goes; no line stays blue after Done.
- "Revert edits only" also drops the drawn lines, bends and letter sizes added on that chart. Told before "merge live", with the reminder to export a copy (D464).

## 5. Tests
**To pass, as written:** `trk-line-link`, `trk-chart-edits`, `trk-chart-halves`, `trk-chart-keeper`. None of this job's own cases turns round: the old plan's seven were D4673's, which is step two. `trk-chart-strays` stays out of the pull request, with its three jobs.

**Existing cases that turn round (D4503), each told to him:** the seven rows of the old plan's first table in §4 (two of `smoke.mjs`, one of `trk-restore`, three of `undo-grey-words`, one of `msq-fix2-trksave`), for the reasons given there. Also its paragraphs "Likely to need a look" and "Tests that need another preparation", without the file-format case.

**To add**, in `trk-line-saving.test.tsx` and beside the ones named, each seen failing with its part taken out. The judge of what a press may change is always the list before against the list after and a log of the presses, never `facts`.
1. On each shipped chart: every event moved below what it leads to, every event deleted, every prerequisite taken out, then a line drawn elsewhere: no other prerequisite changes.
2. On each shipped chart, every line deleted and turned, against a list of today's results frozen from the old code before it is changed; **then the same with each line's event moved past its bar first, against the same frozen list**: a move changes nothing.
3. The readers' presses, each with Undo, Redo, ✓ Save and the chart opened again:
   - a line made straight three ways: a joined end dropped on an event (2026: AVI-08 out of IAT-02's window, then the bar end of its line put on IAT-02: linked); the line that rested on it deleted; that line's end taken off (both: ACG-05 → ACG-07 drawn, ACG-04 joined to it, ACG-05 taken out: the line goes and is named);
   - ST-02 out of ACG-02, then a line drawn ST-02 → ACG-02: linked;
   - ACG-05 → ACG-07 drawn, Arrow to none, saved, ACG-05 moved below ACG-07, the line deleted, turned, re-ended: the prerequisite goes, or turns, with it; the same for a joined branch;
   - each way the prerequisite of a straight line goes (the window, Edit events, the arrow deleted, its end put on another event): the line goes, with its bends and crossings;
   - each refusal, and Arrow with one state passed over and with none left: the chart to the last letter as before, no step, Redo still offered;
   - Connect begun on an event, that event taken out in Edit events, a second event pressed: nothing is added.
4. **Random runs** of twenty presses with a fixed seed on the four charts and a copy: lines drawn, deleted, turned, ends carried; **events moved, added and deleted; prerequisites typed and taken out by hand**; Undo, Redo, ✓ Save, Reset between. After each press: no straight line without its prerequisite; `__derived` inside the list; the only prerequisites changed are those the press names, makes or takes; what was opened again equals what was saved. About a minute, in files that run side by side.
5. **Loose ends** (old test 9 with it): an event moved 150, then deleted; a line others rest on moved with its event, then deleted: every loosened end stays where it was drawn, on the four charts.
6. ↺ Reset: `reset1.mjs`'s tries on the data; through the button one line of each kind, plus: a line's event moved past its bar first; his line joined to an app line; his own line showing the same pair as a re-ended app line, in both drawing orders (OPS-01 → T-05: it stays); one that would loop with his, straight and joined; an event deleted first; a crossing of an app line changed; a copy; twice in a row; one that changes nothing.
7. `facts` and `lineComponents` read alike after random presses (`t8.mjs`'s way), and a ball's move changes neither the pairs shown nor the plain arrows drawn.
8. Import of a list with no layout, over a chart with a saved line of his, one stored with one moved ball only, and one never stored: no straight line without its prerequisite, his moved balls stay, joined drawings stay; the same bytes whichever chart is on screen.
9. `flow`: through ✓ Save, Undo, Duplicate, Export and Import; a chart stored without it opens with today's reading; one with an arrowhead carries none.
10. The old plan's §4 tests on saving, by number: 2, 3, 9, 10, 11, 11a, 12, 13, 14, 15, 16, each without what it says of `keeper.js`, the button or an emptied `__derived`.
11. The hints of §4, by their words, one and several; on the short screen, whole.
12. §3.8: both ends of one line held, by a mouse and a finger, in both lift orders, one cancelled: the second is not taken, and Undo gives the chart as it was; a line picked, then an arrow, Arrow: only the arrow changes, and the other way round, and Delete; each of the six names in + Add, Edit events and a file (`trk-chart-strays`' `__lines` case comes into this pull request); Edit events with a bad prerequisite list after a letter size, refused, then ✓ Save: nothing of the refused list is stored, marks stand.
13. A source guard: `.prereqs =`, `.prereqs.push`, `__lines`, `.flow =` and a line's `.pts` are written only in the named places: the raw changes of §3.4's table, the three handles, `relink`'s `link` and `unlink`, `keepStraight`, `dropLine`, `freeEnds`, `forget`, `tidyFlows`, `snapStraight`, `effectiveLayout`, `cutToList`, `resetChart`, the file's reader and the id migration. `saveLayout` and `deriveLineLinks` are gone.

**Break tests:** each part of §3's rule taken out in turn (the design's twelve broken rules, `mutate.mjs`), and `keepPicks`, `freeEnds`, `cutToList`, `his`, A5 to A9, A11: its case fails.

## 6. Left for step two, on purpose
Known today, and never made worse by this step:
- What a joined line links, and whether it is right: D4673's button and D4674's rule for a bar.
- Deleting a saved line takes the prerequisites it made.
- A joined drawing that shows a pair the list has not: taken out by hand, one that would loop, one whose arrow or event went, one an import's list lacks. Nothing says so. Today the next line edit anywhere silently links it again; here nothing does.
- An event whose name holds the separator, the rest of [TRK-EVENT-RESERVED-NAME]. An ordinary arrow turned round: [TRK-ARROW-SAYS-OTHER].

## 7. Order
1. §3 to §5 read by a fresh Astra and a fresh Opus, blind to each other. If the same fault is found again, D4597: a fresh Opus and a fresh Astra each redesign it. The plan check clears the version that comes out.
2. The page of §4 to him, read first by a fresh Opus. Building starts on his answer.
3. `main` brought in first: the two small fixes changed `core.js` there. Then the build: A1, A2 and the drawing made read only (nothing to see), then §3.2 to §3.7 with A5 to A8 together, then A9, A11, A12. `ui-contracts.md`, `data-schema.md`, `data-model.md` and `file-map.md` in the same change.
4. Pull request; scenarios by Astra and a fresh Opus; the walk (two Opus walkers), fixes, then the code read (two Astra, one Opus): new words on screen, so the walk comes first (§5 of the bug-check order, D4692). Fixes; his look.
5. Before "merge live" he is told §4's list, each turned test and the export reminder.

## 8. What could go wrong, the likeliest first
1. **`before` taken at the wrong moment**, so an edit is compared with itself half made. Tests 3, 4 and the old 12.
2. **An editor's own clean-up is lost** on the way into `editChart`, or an editor writes outside its `change`. Tests 3, 4, 12 and `trk-chart-edits`.
3. **The draft and the store drift apart with nothing marked unsaved**: the old plan's §10.4, with its long case.
4. **Something leans on `L.pts` being the drawn points** once drawing is read only. Test 5 and the old 9.
5. **`flow` missing or stale somewhere a layout is copied**, so a line is read `'ab'` for want of it. Test 9.
6. **`facts` and `lineComponents` drift apart**: two readers of one joining. Test 7. The build may instead give `lineComponents` its lines and events and build `facts` on it.
7. **The handles, the pinch, the Undo list and a save in flight** were read for this design, never run with it. Tests 3, 10 and the walk.

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/app/fileFormat.test.ts, raptor-port/src/tracker/components/ArrangeTools.jsx, raptor-port/src/tracker/tracker.css, raptor-port/src/tracker/trk-line-saving.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md
