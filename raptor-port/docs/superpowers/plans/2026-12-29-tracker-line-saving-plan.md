# [TRK-LINE-LOSES-LINK], step one: a drawn line and its prerequisite are saved together or not at all

29 Dec 26, written by Opus (chat 654); its linking part rewritten three times, the last on 30 Dec 26 (chat 668) to the way he reads a chart. No app code is changed yet. His choice: A, two steps (D4676). This is the first step's own plan. The second, where the app shows what a joined line would link and the person drawing ticks, is designed after it. Tier FULL, high risk (saved data).

**THE LINKING FAILED ITS READ, §3 NOT TO BE BUILT (30 Dec 26). By his go (D4677) there is no redesign: only the saving fault is fixed, lines linking as today, a line edit naming what it linked and unlinked. That plan stands alone: `raptor-port/docs/superpowers/plans/2026-12-30-tracker-saving-alone-plan.md`. This document is the record.** Why it failed: the head of the design. What it was: His go (D4677): the linking follows the way he reads a chart, the arrow first, then the chart's last event, no height; and where an earlier event's line joins makes no difference to what the events after the bar need (D4678). A fresh Astra and a fresh Opus read it, blind to each other. **If it fails: no redesign, §2 alone is built and lines link as today, a line edit naming what it linked and unlinked.** The version before it failed because a plain line kept the way it ran by height before its event was moved; no height is read now.

Three documents, in this order where they differ:
1. **This plan.**
2. **"The design"**, `raptor-port/docs/superpowers/plans/2026-12-30-tracker-line-linking-design-3.md`: how a line and its prerequisite are linked, with the code as it was run (at its end). §3 says what of it is built and where this plan adds to it. The two designs it replaces (`2026-12-29-tracker-line-linking-design.md`, `2026-12-30-tracker-line-linking-design-2.md`) are the record only.
3. **"The old plan"**, `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md`, stopped. Only the sections §2 names are taken, with the changes named there. Nothing of the keeper design (`2026-12-28-tracker-keeper-design.md`) is built: no `keeper.js`, `keep`, `settle`, `LIB`, `notHis`, `left`, `unlisted`, `fit`.

## 1. The cause, and why linking changes at all
Saving: the old plan's §1 and §1a, whole. One working object holds two kinds of fact under two save rules, and one writer stores all of it.

Linking: every line edit today works out the whole chart again and puts right whatever it finds different, so a line drawn anywhere takes prerequisites nobody touched. Saving that together would only save the loss. Measured on the four shipped charts, one act and then a loose line drawn far away: an event moved below what it leads to, 32 of 833 tries changed other prerequisites, up to 6 lost; an event deleted, 132 of 833, up to 5; a prerequisite taken out by hand, 304 of 1,112 came back.

Beneath it, two things:
- **The app stores nowhere which way a line with no arrowhead runs.** It reads it afresh from where the events stand, so what a line says changes when an event is moved. So which side of the joined lines its event stands on is stored, and worked out from the arrows and the list, never from a height.
- **What a line must link cannot be found by comparing the drawing before and after a press.** A pair the drawing already showed may be missing from the list, and then the line just drawn links nothing. So the line in the hand is held to the list itself, joined or straight.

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
| A10, ↺ Reset | replaced by §3.7 and §4 |
| A11, "Revert edits only" | whole |
| A12, a press in the hand | whole |
| A13 | the table, its Import row as §3.6 has it |
| A15 | only what §4 names |
| §3a, chart 2024's drawing | not here: its own job, [TRK-2024-TWO-NOT-LINKED] |

## 3. The linking (all in `src/tracker/app/core.js`)
**The rule. After every edit that stands, three things are true:**
1. Every prerequisite a line claims (`__derived`) is in the list and shown by the drawing.
2. Every pair shown **through the line in the hand** is in the list, or would loop. A straight line in the hand that would loop is refused.
3. Every **straight line** (an event at each end, two different events, no line resting on it) has its prerequisite. One that has none goes, by name.

**What the drawing shows, and which side a plain line's event stands on:** the design's §2, whole. In short: along the arrows, never against one, from the exact point of each join; an event never in a circle; then the arrow; under a bar with an arrow in and out, after; no arrow, the chart's last event. A side is read only at a line edit, in the drawing of the line in the hand, for a line that has linked nothing yet or that changed; one that has linked keeps its side. So nothing about a prerequisite ever looks at where an event stands.

**"Through" a line:** the drawing shows the pair, and there is a way along the joined lines from the one event's line to the other's that uses that line and visits none twice. A second way between bars already joined counts; a dangling stub does not. A line whose side was read in this edit counts as in the hand.

A line edit takes out what a line had made and no drawing shows any longer, and links a pair passed over before for a circle once the circle is gone. An event or list edit that takes away the drawing only ends the line's claim: the prerequisite stays as a plain arrow, unless the edit itself took it out.

**Built as the design's code, function by function:** `flowOf`, `ownFlow`, `sameAnchor`, `sameEnds`, `piecesOf`, `onOwnStretch`, `waysOf`, `nextOf`, `reachOf`, `lastEvent`, `standsBefore`, `groupOf`, `tidyFlows`, `partsOf`, `facts`, `loopsIn`, `sideFromList`, `holdsPair`, `loops`, `link`, `unlink`, `pairText`, `dropLine`, `keepStraight`, `relink`, `freeEnds`, `forget`, `effectiveLayout`, `cutToList`, `importChart`, `restoreCrossings`, `resetChart`. **Not built, they are its test bench's:** `draftSnap` and `applyDraft` (A2's are), its `editChart` (§3.3's is), the alias `holds`, and the switch `LEG_OWN` with what it guards (D4678 settled it).

**Run:** the design's §3, on the charts' data only.

**Goes:** `deriveLineLinks`, `lineFlow`, `lineComponents`. `lineCoveredPairs`, which plain arrows are drawn as lines, is written on `facts`: its `shown`, less each arrow a line's end rests on. On the four charts as today; where an arrow is in the way of a pair, that pair is no longer hidden, as the drawing does not show it. So one function reads the lines for everything.

### 3.1 The loader rule
`effectiveLayout(stored, base, events)` returns a new object: the stored record; each of the six keys (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) that is absent or not of its kind takes a clone of the chart's shipped value, or an empty one; a key present and of its kind is taken as written, empty or not. Then:
- each line: with an arrowhead, no `flow`; without one and with no valid `flow`, the way under which the drawing shows more of what the list holds (`sideFromList`); level, `ownFlow`, once, off its own stored end points (all the shipped ones come out as today);
- `__derived` keeps only pairs the event list holds and the drawing shows, so a pair he takes out and later types by hand is never a line's to take.

It reads and adds no place, and takes no line out: opening a chart changes nothing. `base` is the shipped chart it draws on, or none: where the old plan hands it a chart's id, hand it `baseOf` of that id; Import, §3.6.

### 3.2 The one new stored field
`flow: 'ab' | 'ba'` on a line of `__lines` with no arrowhead; none on a line with one. Written by `tidyFlows(hand, was, wasEvs, kind)` at the end of an edit:
| The line | Its `flow` |
|---|---|
| one event on it, in the drawing of the line in the hand, and it has linked nothing yet, or it is the line in the hand and was drawn, turned to no arrowhead, or an end put on something else | `standsBefore` |
| the same, when Arrow was pressed and all it had linked ran through the turned line | `standsBefore` |
| an event at both ends, in the hand: drawn, turned to no arrowhead, an end put on another event | `'ab'`, the way it was drawn |
| in the hand, an end put on another port of the same event or another point of the same line, and it has linked | kept |
| its arrowhead went because its end came loose with an event | `'ab'`, as it ran |
| any other | untouched |

`tidyFlows` compares with the lines and the list as they stood in `before`, taken before an end was lifted. Everything that copies a layout copies the field (Save, Undo, Duplicate, Export, Import). A file or a chart without it opens as 3.1 says. `data-schema.md` and `data-model.md` name it.

### 3.3 The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (liveGestures.size && cancelGestures()) renderBoard(); before = draftSnap(); }   /* a press in the hand ends first */
  let r;
  try {
    const id = change(), hand = HELD.has(kind) ? id : null;     /* HELD: drawLine, moveEnd, turn; their change returns the line's id */
    const was = JSON.parse(before.lay).__lines;
    const wasEvs = JSON.parse(before.syl), w = facts(was, wasEvs);
    const waited = new Set([...w.shown].filter(k => !w.list.has(k) && loopsIn(k, wasEvs)));
    const read = tidyFlows(hand, was, wasEvs, kind);
    saveEdgeMeta();                                             /* the record is whole before the check reads and cuts it */
    if (kind === 'delLine') for (const L of was) if (!lineById(L.id)) dropLine(layout, L.id);     /* its crossings with it */
    r = relink(kind, hand, read, waited);                       /* after EVERY kind of edit */
    if (!r.ok) { applyDraft(before); return r; }
    loadEdgeMeta();
  } catch (e) { applyDraft(before); throw e; }
  const now = textOf({ SYL, layout });
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ...r, same: true }; }
  pushStep({ ...before }); markDirty(); keepPicks();
  return r;
}
```
- `relink(kind, hand, read, waited)`, the design's: for the four line edits (`LINE_KINDS`: the three and delLine) it takes out each claimed pair no longer shown; then it links each pair through the line in the hand, or a line read now, that the list lacks, and each of `waited` that no longer loops; then `keepStraight`. It returns `ok`, `made`, `gone` and `skipped` (pairs as keys: `pairText` turns them into words where the hint is built), `dropped` (words), each pair once, and `nothing`: the line in the hand joins two events or more and shows no pair. `skipped`, what a joined line passes over because it would loop, is told (§4).
- A refusal (`ok: false`) comes only from a straight line in the hand.
- No store write. The caller redraws, says its hint and sets its picks after the call. Inside `change` every line and event is found again by its id.
- "Straight" is judged on the drawing after the raw change: an event taken out has loosened its lines by then, so they stay as loose lines and do not vanish.
- **There is no exception for old data.** A straight line that today's app stored without its prerequisite goes at the first edit of that chart, whatever the edit, and is named. Undo brings it back with that edit.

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
| `saveSylText` | listEdit | `forget` for each event the typed list has lost, while it is still on the chart; then the typed list, checked before (§3.8) |
| `deleteEvents` | delEvent | `forget(ids)`: its own clean-up block, in one helper |
| `setFont`, `mergeClick` | font, merge | as today, `snapStraight` within the change |
| ↺ Reset | reset | §3.7 |

- **Arrow on a drawn line** tries the two other states in today's order (finish, start, none), each by `editChart('turn', …, before)` from the one picture, and keeps the first that is not refused. One state passed over and the next taken is an edit like any other, with its Undo step. Both refused: the chart as before, no step, Redo still offered.
- **An end put back where it was** still counts as in the hand: what the line shows and the list lacks is linked, and said.
- **The handles** (`.linehandle`, `.lvert`, `.lend`, the arrow's end) take `before = draftSnap()` as their first statement and draw as they go on the draft. Their cancel is `applyDraft(before); renderBoard()`.
- **A line's `.pts`** are written by nothing but: its own handle after it has taken `before`; the raw changes above; `snapStraight` in a merge; and `freeEnds`, which writes every line about to lose an end where it is **drawn now**, all read first, before the ends are emptied. Drawing never writes them.

### 3.5 What the person is told
`editChart` says nothing itself. Its caller builds one hint from the result, each part only where it is so, in this order: a state passed over; the words for the press; "Linked …"; "Unlinked …"; the lines taken off. The words are §4's. A refusal says only "That would create a loop."
An edit that says nothing today (a letter size, an event's window) says something only when it took a line off.
**A hint with any of the new words stays six seconds, not 1.8, and is never cut:** on the short screen, whose one line hint (`.foldhint`) cuts long words, it wraps while it stands.

### 3.6 Import: every chart brought in
For each chart of the file, in the import's gesture and before anything of that chart is written, the design's `importChart(incoming, stored, base, events)`:
- `base = isBuiltinSylId(target) ? builtinBaseOf(target) : null`, never `baseOf`: a shipped chart he had deleted has no entry in the list of charts yet.
- The layout is the file's, or where the file brings none the stored record's, completed as 3.1 says (an empty `__lines: []` in the file stays empty).
- Each straight line whose prerequisite the chart's new list lacks is taken out, with its crossings.
- It is stored if the file brought a layout, a line was taken out or a line's claim ended (else a second import wakes the claim); else no layout is written.
- The chart's list and its layout are written together, in the import's one gesture. A list with a circle in it is refused, as the file reader does.

So a chart written by the app comes in as it is, and no road brings in a straight line without its prerequisite. Joined drawings are left (§6).

### 3.7 ↺ Reset layout (D4672)
`cancelGestures()`; the question; after the answer the design's `resetChart(base, stay)`, which is one `editChart('reset', …)` and so takes its picture then. `stay` is his answer to §4's question 2, written in as a constant, not a setting.
1. **Every chart:** places go; letter sizes are the chart's own; bends and arrow-with-arrow crossings stay; every prerequisite stays, but for point 2's.
2. **A chart the app ships.** The lines become the shipped ones, an end on an event no longer there made loose.
   - **What goes** (`back`): a pair a line made, that the shipped drawing does not show, and that is shown by the app's own lines alone. A pair any line he drew takes part in showing stays. With `stay` (recommended), a pair shown through an app line he had put on something else stays too, so only a line that was turned round gives back what it made.
   - **What comes:** each pair the shipped drawing shows and the list lacks, unless it would loop: then it is named (`off`).
   - **No event is left short because the app's own could not come back.** The two are tried together. If a shipped drawing has lost an event, or a pair of it cannot return, what goes through its lines today is kept and the whole is tried again. Each try keeps at least one pair more, so it ends. `back` and `off` are the last try's.
   - A **straight** app line whose prerequisite is `off` stays off. A joined drawing comes back whole.
   - `__derived` = its pairs the shipped drawing shows, in the shipped order. What his own lines made stays, a plain arrow, and is no line's to take. One typed by hand does not become a line's.
3. **A copy, or a chart he made:** every line goes, `__derived` is empty, every prerequisite stays.
4. **A crossing** naming a line is the shipped one again, also the ten the app ships that name no line; one naming a line this Reset takes away goes.
5. An event that needs exactly what the shipped one needs takes the shipped order, so the chart does not go on reading "✎ edited".

Nothing is stored until ✓ Save changes. A Reset that changes nothing, on an untouched chart or a second time, makes no step and lights nothing. No reading looks at a place, so it does not matter that places go.
Its hint names `back` and `off` and never `dropped`: a line that stays off is one of `off`.

### 3.8 The buttons around it
- **One drag of the chart at a time.** A handle, an event or a group is not taken hold of while another press on the chart is live (`liveGestures.size`): the second press does nothing. Else a mouse and a finger can hold both ends of one line, and the second takes its picture of the chart with the first end loose: its Undo step holds the half. The pinch is not touched (D134): a second finger is a pinch before it is a drag.
- **One thing is picked at a time:** the old plan's `pick({ line, edge, balls })`, its whole bullet, its two exceptions with it (a drag with Move is no pick; the pinch puts back its own three). Else Arrow turns the drawn line picked before, not the arrow just picked. `keepPicks` looks at `selEdge` too: an arrow that is gone is not picked.
- **Arrow** empties the hand (`cancelGestures`), then finds its line, then takes `before`.
- **An event's name may not hold the ▸ sign or a comma,** at + Add, in Edit events and in a file: the app keeps a pair as two names with ▸ between, and an event's window reads its prerequisites split at commas, so such an event links the wrong two, or loses its prerequisites when its note is saved. None of the four charts has one. The event's window keeps the list as it is when its field was not touched.
- **A touch while a mouse holds a line's end** is refused before the board takes its picture for a pinch (`holdFirstFinger`), not only at the handle: else the pinch puts a half-finished line back. A pinch of two fingers on the free board stays as it is (D134).
- **An end let go** is not offered the arrow that its own line hides: only arrows drawn before the lift.
- **The six record names** (`__lines, __derived, __font, __edgeMeta, __merges, __unmerges`) are refused as an event's name in + Add and Edit events, before anything changes, and a file that holds one is not opened. `__practice` stays allowed. With the ▸ sign above this closes [TRK-EVENT-RESERVED-NAME].
- **Edit events is checked whole on a copy before anything changes:** today's refusals first (an id and a type; a code deleted and not yet saved, D124); then every event with a text name, each once; its prerequisites a list of names; none of the six names. A prerequisite naming an event that is neither in the list nor taken out by this edit is refused, as the event's own window does. One naming an event this edit takes out is dropped with it. Only then `editChart`. (`main` since 29 Dec turns a code typed as a number into text first: kept, on the copy.)
- **A change that throws** puts `before` back and rethrows (§3.3), so no half edit is left to be saved later.
- **Names and helpers:** the design's `holds` is built as `holdsPair` (`holds` is the Undo's); `pushStep` is today's `pushChartStep`, whose `lastPush` goes with its two other assignments; `LINES()` and `DERIVED()` only read.

## 4. What a person newly meets
**Drawn for him before they are built (D1625), on one page, on a phone and a computer; read first by a fresh Opus:**
1. **Reset's question** on a chart the app ships. Its first line stays: "Reset this syllabus back to the course-map layout?" Then:
   - no line added: "This puts every box back where the map has it." and the closing words;
   - one: "This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay." and the closing words;
   - several: "This puts every box back where the map has it AND deletes the 3 lines added to this chart. Any prerequisites they created stay." and the closing words.

   The closing words: "The chart’s own lines come back as they were first drawn, with the prerequisites they stand for, where that is still possible." "Added" is counted by id: a line in no shipped line of that chart. On a copy, or a chart someone made, today's question.
2. **After a Reset:** "Taken out by Reset: T-05 → OPS-04." for what an app line he had turned round (or, by his other answer, moved) had made. Then "Prerequisite not brought back, as it would create a loop: OPS-04 → T-05."; for more, "Prerequisites not brought back, as they would create a loop: OPS-04 → T-05, OPS-03 → T-05." All are named. It names prerequisites, so it is true whether the line itself is back or not.
3. **"That would create a loop."** where a straight line is drawn, its end is dropped, or its arrow pressed. The words are the app's own; the places are new. Arrow, one state passed over: "That would create a loop." and then the words for the state it reached. No state left: the first sentence alone.
4. **A line taken off** because no prerequisite stands behind it: "The line ACG-05 → ACG-07 was taken off: it has no prerequisite behind it." For more: "These lines were taken off, with no prerequisite behind them: ACG-05 → ACG-07, OPS-04 → T-05." Met when he deletes a line, or takes its end off, and another is left standing alone whose prerequisite was taken out; when the prerequisite of a straight line is taken out by hand; and at the first edit of a chart stored with such a line.
5. **What a line edit linked and unlinked, by name.** "Linked …" as today, then "Unlinked ACG-05 → ACG-07." wherever a line drawn, deleted, turned or moved took one out. So:
   - deleting: "Line deleted.", with "Unlinked …" where there is one. Today's "any prerequisites it created are removed with it" is untrue where another line still shows it;
   - drawing: "Linked …"; nothing new linked, "Line drawn."; with an end loose, today's "Line drawn. Loose ends stay unlinked until you connect them."
6. **Arrow, no arrowhead.** Two events: today's "No arrow — using the direction it was drawn in." is true now, and stays. A joined line: "No arrowhead: AVI-08 comes before the line it joins." or "No arrowhead: AVI-08 comes after the line it joins."; a line with no event: "No arrowhead: it runs both ways."
   **The Line tool's first hint** says "everything meeting there flows top to bottom", which is untrue now: "a line without an arrow joins the lines it meets; the arrows say what comes first".
   **A line that joins events and links nothing** (new, never silent): "Line drawn. It links nothing: no arrow leads from one of its events to another." After Arrow or an end moved the same second sentence follows that press's own words.
   **A pair passed over for a circle:** "Not linked, as it would create a loop: AVI-06 → T-02."
7. The short screen's hint, wrapped.
8. **An event's name the chart cannot keep:** "“__lines” is a name the chart keeps for its own records. Give the event another name."; "An event's name can't hold a comma or ▸."

**The questions for him on that page:**
1. When deleting one line leaves another standing alone whose prerequisite he had taken out, does that line go too (recommended, and as written here), or is its prerequisite put back, as today? His other answer adds to `relink`, before `keepStraight`, that a line this line edit left straight is linked where it can be; that addition is run before it is built.
2. At ↺ Reset, when an app line he had put on another event goes back, does the prerequisite made there stay as a plain arrow (recommended), or go too, by name? Example: the start of the app's line OPS-04 → T-05 put on OPS-01 and saved; after Reset T-05 needs OPS-04 again: does it still need OPS-01? Staying makes one sentence true everywhere: Reset never takes out a prerequisite, but for a line that was only turned round, where both would be a loop. It is also the reason his page gave for D4672, that Reset never quietly lets an event be planned too early. Going leaves the chart exactly as shipped. Shown beside it, the same in both answers: OPS-04 deleted first (T-05 keeps OPS-01), and OPS-04 made to need T-05 (T-05 keeps OPS-01, the app's line stays off, named).

**Told to him, with nothing to draw:**
- Picking a line or an arrow lets go of whatever was picked before, events too. While one end of a line is held, nothing else on the chart can be taken hold of.
- Edit events refuses a list naming a prerequisite that is not on the chart, as the event's own window does; today it keeps the name.
- Lines, bends, merges, letter sizes, ↺ Reset and the Undo of each wait for ✓ Save changes with the prerequisites. A moved event goes on saving itself, and so does the Undo of its move, which no longer lights ✓ Save changes.
- Only an edit or a Reset that changes something lights ✓ Save changes or makes an Undo step: not the same letter size again, nor an event's window saved with only its crew or note changed. After a Reset that does, every leaving question asks. A saved Reset is final.
- **A plain line now goes by the arrows, not by height.** A new event joined to the bar above IAT-02 and AVI-10 comes after AVI-06 to AVI-09 wherever it stands; to put it before, turn its arrow to point at the bar. An arrow between two bars turned round turns everything it carries. Between events with no arrow and no way on, nothing links until an arrow is drawn, and the app says so. On an arrow, a line joined past the point where another leaves brings nothing to the one that left.
- Wherever T-02's line joins the drawing of the two bars, IAT-02 and AVI-10 both need it (D4678), and so for any event's line: the agent's reading.
- Moving an event never changes a prerequisite, nor which plain arrows show. A line drawn elsewhere no longer changes other prerequisites, nor brings back one he took out.
- **A prerequisite he took out comes back when he draws, turns or re-ends a line whose drawing shows it**, also by putting an end back where it was. "Linked …" names it.
- Putting a line's end on another port of the same event no longer turns its prerequisite round. A pair passed over for a loop is linked when a line edit takes the loop away, as today.
- **A straight line that today's app stored without its prerequisite goes at the first edit of that chart, by name.** Told before "merge live" (D464), with the reminder to export a copy.
- A line drawn straight from one event to another links by itself, in this step and the next (D4676's row: not told to him yet).
- In this step deleting a saved line still takes the prerequisite it made (D4673 says it stays; that comes with step two's button).
- A straight line goes when its prerequisite is taken out by hand; in an import, the straight lines whose prerequisite the chart's list lacks do not come in.
- When an event is deleted, a prerequisite whose line had rested on it stays, as a plain arrow.
- A prerequisite he took out by hand comes back at a Reset if one of the app's lines shows it.
- An app line back at a Reset whose event he had deleted has that end loose; a straight app line stays off where its prerequisite would loop.
- A pick begun on one chart (Connect, Merge, a half-drawn line) is dropped when another opens or its event goes; no line stays blue after Done.
- "Revert edits only" also drops the drawn lines, bends and letter sizes added on that chart. Told before "merge live", with the reminder to export a copy (D464).

## 5. Tests
**To pass, as written:** `trk-line-link`, `trk-chart-edits`, `trk-chart-halves`, `trk-chart-keeper`. None of this job's own cases turns round: the old plan's seven were D4673's, which is step two. `trk-chart-strays` stays out of the pull request, with its three jobs, but for its `__lines` case.

**Existing cases that turn round (D4503), each told to him:** the seven rows of the old plan's first table in §4 (two of `smoke.mjs`, one of `trk-restore`, three of `undo-grey-words`, one of `msq-fix2-trksave`), for the reasons given there. Also its paragraphs "Likely to need a look" and "Tests that need another preparation", without the file-format case; and any case that reads the words §4 changes.

**The judge of every test below** is the list before against the list after, the lines as stored, and a log of the presses, never `facts`. It walks the raw lines point by point by its own rule and never calls `facts`, `waysOf`, `piecesOf` or `standsBefore` (`D:/raptor-work/668/run/judge7.mjs`, brought into `trk-chart-testkit.ts` with `first.mjs`, `all-four.mjs`, `extra.mjs`, `last-two.mjs`, `reset9.mjs`, `covered8.mjs` and `import10.mjs`). After every press that leaves a line in the hand it asks: **is every pair with a way through that line in the list, or would it loop?** And: was a line that links nothing said? Did drawing a line take one away, or turn a line that had linked? A side it takes from the stored line is held to his words by the named cases (D4674, D4677, D4678), as the last judge agreed with its design on the direction and missed its fault.

**To add**, in `trk-line-saving.test.tsx` and beside the ones named, each seen failing with its part taken out:
1. On each shipped chart: every event moved below what it leads to, every event deleted, every prerequisite taken out, then a line drawn elsewhere: no other prerequisite changes.
2. On each shipped chart, every line deleted and turned, against a list of today's results frozen from the old code before it is changed (`trk-line-frozen.json`). The turns differ from today where the arrow says otherwise (72 of 650): that list is frozen from the design's own run, each line of it read once. Then with each line's event moved past its bar first: the same again, for every press. Turned right round, each gives back its links.
3. The readers' presses, each with Undo, Redo, ✓ Save and the chart opened again:
   - **the line in the hand, its pair taken out first and saved**: on the four charts, each prerequisite of a joined drawing whose event has its own line onto another line; then a second line drawn there, the line put on another port, its other end slid along the bar, Arrow (2026: AVI-08 out of IAT-02, a line from AVI-08 to the bar: "Linked AVI-08 → IAT-02"): each time linked and no other changed;
   - **two bars joined twice**: the pair taken out comes with the second join, stays when the first is deleted, and does not come with a dangling stub or a line that leaves a bar and returns to it (`bridges.mjs`);
   - a line made straight three ways: a joined end dropped on an event (2026: AVI-08 out of IAT-02's window, then the bar end of its line put on IAT-02: linked); the line that rested on it deleted; that line's end taken off (both: ACG-05 → ACG-07 drawn, ACG-04 joined to it, ACG-05 taken out: the line goes and is named);
   - ST-02 out of ACG-02, then a line drawn ST-02 → ACG-02: linked;
   - his four pictures and his three steps (D4678, D4674), T-02 dragged up and down first; two events on a loose bar, moved past it or not, then the bar led to AVI-15; ACG-05 → ACG-07 drawn, Arrow to none, saved, ACG-05 moved below ACG-07, the line deleted, turned, put on another port, put on another event: the prerequisite goes, turns, stays, moves with it; the same for a joined branch (2024: AVI-03 below its bar, its line on another port: nothing changes);
   - each way the prerequisite of a straight line goes (the window, Edit events, the arrow deleted, its end put on another event): the line goes, with its bends and crossings; two lines for one pair: both go, named once;
   - each refusal, and Arrow with none left: the chart to the last letter as before, no step, Redo still offered; Arrow with one state passed over (a line over ACG-06 → ACG-07): a step, its words, Undo;
   - a chart stored with a straight line without its prerequisite: opened, nothing changes and nothing is unsaved; a letter size: it goes, named; Undo brings it back;
   - Connect begun on an event, that event taken out in Edit events, a second event pressed: nothing is added.
4. **Random runs** of twenty presses with a fixed seed on the four charts and a copy: lines drawn, **branched onto bars, joined twice**, deleted, turned, ends carried and **put on another port or point**; events moved, added and deleted; prerequisites typed and taken out by hand; Undo, Redo, ✓ Save, Reset between. After each press: the judge's question; no straight line without its prerequisite; `__derived` inside the list and the drawing; the only prerequisites changed are those the press names, makes or takes; what was opened again equals what was saved. About a minute, in files that run side by side.
5. **Loose ends** (old test 9 with it): an event moved 150, then deleted; a line others rest on moved with its event, then deleted: every loosened end stays where it was drawn, on the four charts.
6. ↺ Reset, each a whole picture compared: the design's 1,923 single deletions and turns, each back to the shipped chart; untouched, on all four charts: nothing changes; twice in a row. Then OPS-04's line put on OPS-01, with: nothing more; OPS-04 deleted; OPS-04 made to need T-05; his own line showing the same pair, drawn before and after; the same pair typed first. And a pair that cannot come back blocking another one's return (`cascade.mjs`); a line's event moved past its bar first; his line joined to an app line; a crossing of an app line changed; a copy. Through the button, one of each kind, its hint and its Undo and Redo.
7. **The plain arrows drawn** (`lineCoveredPairs`, on `facts`) against a list frozen from today's code: the four charts, and each after every single line deleted. A ball's move changes neither the pairs shown nor the plain arrows. `facts`' `through` against the judge's walk on random drawings with rings.
8. Import: a list with no layout, over a chart with a saved line of his, one stored with one moved ball only, one never stored, and a shipped chart deleted first; a file whose layout holds one moved ball only, one with an empty `__lines`, one whole. No straight line without its prerequisite; his moved balls stay; joined drawings stay; an untouched export comes back the same; the same bytes whichever chart is on screen.
9. `flow`: through ✓ Save, Undo, Duplicate, Export and Import; a chart stored without it opens with the list's reading; one with an arrowhead carries none; each row of §3.2's table.
10. The old plan's §4 tests on saving, by number: 2, 3, 9, 10, 11, 11a, 12, 13, 14, 15, 16, each without what it says of `keeper.js`, the button or an emptied `__derived`.
11. The hints of §4, by their words, one and several, each beside what the list then holds; on the short screen, whole.
12. §3.8: both ends of one line held, by a mouse and a finger, in both lift orders, one cancelled: the second is not taken, and Undo gives the chart as it was; a line picked, then an arrow, Arrow: only the arrow changes, and the other way round, and Delete; each of the six names in + Add, Edit events and a file (`trk-chart-strays`' `__lines` case comes into this pull request); Edit events with a bad prerequisite list after a letter size, refused, then ✓ Save: nothing of the refused list is stored, marks stand; an edit made to throw half way: the chart as before.
13. A source guard: `.prereqs =`, `.prereqs.push`, `__lines`, `.flow =` and a line's `.pts` are written only in the named places: the raw changes of §3.4's table, the three handles, `link`, `unlink`, `keepStraight`, `dropLine`, `freeEnds`, `forget`, `tidyFlows`, `snapStraight`, `effectiveLayout`, `importChart`, `resetChart`, the file's reader and the id migration. `saveLayout`, `deriveLineLinks`, `lineFlow` and `lineComponents` are gone.

**Break tests:** the design's twelve broken rules (`D:/raptor-work/668/run/parts9.mjs`), the last design's for Reset and the loader that still apply, and `keepPicks`, `freeEnds`, `importChart`'s base, the rollback on a throw, A5 to A9, A11, each taken out: its case fails.

## 6. Left for step two, on purpose
Known today, and never made worse by this step:
- What a joined line links, and whether it is right: D4673's button and D4674's rule for a bar.
- Deleting a saved line takes the prerequisites it made.
- A joined drawing that shows a pair the list has not: taken out by hand, one that would loop, one whose arrow or event went, one an import's list lacks. At a line edit it is said for the line in the hand only. Today the next line edit anywhere silently links it again; here it comes when a line it runs through is next in the hand, and is named.
- An ordinary arrow turned round: [TRK-ARROW-SAYS-OTHER].

## 7. Order
1. §1, §3 to §6 and §8, with the design, read by a fresh Astra and a fresh Opus, blind to each other. **If it fails: no redesign; §2 alone, lines linking as today (D4677).** The plan check clears the version that comes out.
2. The page of §4 to him, read first by a fresh Opus. Building starts on his answer; one fresh reader checks what the answers changed. D4672's full row then takes how an app line comes back (§3.7) in place of the agent's older reading there (D201).
3. `main` brought in first: the two small fixes changed `core.js` there. Then the build: A1, A2 and the drawing made read only (nothing to see), then §3.2 to §3.7 with A5 to A8 together, then A9, A11, A12. `ui-contracts.md`, `data-schema.md`, `data-model.md` and `file-map.md` in the same change.
4. Pull request; scenarios by Astra and a fresh Opus; the walk (two Opus walkers), fixes, then the code read (two Astra, one Opus): new words on screen, so the walk comes first (§5 of the bug-check order, D4692). Fixes; his look.
5. Before "merge live" he is told §4's list, each turned test and the export reminder.

## 8. What could go wrong, the likeliest first
1. **An event put on the wrong side of a bar,** the fault that came back three times in other clothes, or "through" read wrongly where joined lines close a ring. Tests 3, 4 and 7, by a judge that walks the ways itself, and his own named cases.
2. **`before` taken at the wrong moment**, so an edit is compared with itself half made, or `previous` already has its end off. Tests 3, 4 and the old 12.
3. **Two failures at one Reset**: a pair that cannot come back blocks another's return. Test 6.
4. **An editor's own clean-up is lost** on the way into `editChart`, or an editor writes outside its `change`. Tests 3, 4, 13 and `trk-chart-edits`.
5. **The draft and the store drift apart with nothing marked unsaved**: the old plan's §10.4, with its long case.
6. **Something leans on `L.pts` being the drawn points** once drawing is read only. Test 5 and the old 9.
7. **`flow` missing or stale somewhere a layout is copied**, so a line is read `'ab'` for want of it. Test 9.
8. **`facts` hides or shows a plain arrow today's reading did not.** Test 7.
9. **The handles, the pinch, the Undo list and a save in flight** were read for this design, never run with it. Tests 3, 10 and the walk.

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/app/fileFormat.test.ts, raptor-port/src/tracker/components/ArrangeTools.jsx, raptor-port/src/tracker/tracker.css, raptor-port/src/tracker/trk-line-saving.test.tsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-line-frozen.json, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-chart-keeper.test.tsx, raptor-port/src/tracker/trk-chart-strays.test.tsx, raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/data-model.md, raptor-port/docs/file-map.md
