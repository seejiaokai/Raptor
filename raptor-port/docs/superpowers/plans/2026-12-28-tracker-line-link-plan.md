# [TRK-LINE-LOSES-LINK] and [TRK-EXPORT-NOT-FULL] — the design and the build plan

28 Dec 26, chat 628, written by Opus before any app code changed. His word: "yes, fix those two faults in talon". Tier FULL, high
risk (saved data). Part A is built first. Part B waits for his look at its picture (his D1625).

**NOT TO BE BUILT AS IT STANDS (28 Dec 26, 14:40).** Both readers, blind to each other, say the rule is right and the way §2 enforces it is
wrong. By his D4340 and D4597 a fresh Fable finds the cause and redesigns it, then Opus builds. §6 and §7 are what the redesign must meet.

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

## 2. Part A — the design
**One rule in one place: while a structure edit waits, the stored layout keeps its last saved lines, bends, merges, fonts and list of
made prerequisites, and takes only the places of the balls that were moved. ✓ Save changes stores the whole layout in the same one
write as the event list.** All in `core.js`.

- **A1. `saveLayout`.** With nothing unsaved (`sylDirty` false) it stores the layout whole, as today. With something unsaved it reads
  the stored record, sets on it the place of each ball that is in the SAVED event list, still on the chart on screen, and has a place of
  its own there, and stores that. Nothing else on the record changes. Where the result is what is stored already, it writes nothing. So:
  a ball deleted and not saved keeps its stored place; a ball added and not saved is not stored; a ball that has no place of its own on
  screen (after ↺ Reset layout) keeps its stored one.
- **A2. `persistSyl`** (✓ Save changes) stores the layout, whole, inside the same gesture that stores the event list. The layout's text is
  taken at the same moment as the event list's, before the sweep's reads. Refused, neither is stored and the edit still waits.
- **A3. A refused save** (`trkStore.capture` / `restore`). Today a refusal reads the layout back from the store, which was right while the
  store held every edit. Now that would drop his unsaved lines from the screen and leave their prerequisites. So where an edit waits,
  `capture` also keeps the layout on screen with its bends and merges (references, not copies), and `restore` lays them back, each saved
  ball's place read from the store: the refused move goes back, the unsaved edit stays. `trkWriteRecords` does the same for a layout
  record that arrives while an edit waits. With nothing unsaved, both are as today.
- **A4. `layoutSnapshotFor`** (Export, Duplicate). It reads the chart on screen. It gets a third argument, `onScreen`: Duplicate and the
  load's own repair pass true; Export does not, so while an edit waits the file is made from what is stored. With nothing unsaved the two
  are the same.
- **A5. ↺ Reset layout becomes a structure edit.** It deletes every drawn line, yet it stored itself at once and lit nothing. It now lights
  ✓ Save changes and stores nothing until that press. Its question, its words and its Undo are unchanged. Left without saving: lines,
  links and places as they were. This is the one change in what a person sees: the button he already knows lights after a Reset.
- **A6. "Revert edits only"** ("throw away your edits and keep the shipped version") also takes the `__` names off the stored layout, inside
  the same gesture, so the shipped lines, bends and fonts come back with the shipped events. The balls' places stay: they save themselves.

**Not changed:** every word, colour and size; what Undo takes back; marks; the file's format; a chart already stored with a line and no link
(demo data, his D56). **Left as found, named:** an edit made during the moment ✓ Save changes is reading (`clearDirty` drops the mark
over it), which is so today for the event list as well.

## 3. Part B — Export, after his look
**His answer, 28 Dec 26: "ok tick them all" (D4670).** The approved drawing: `raptor-port/docs/mock/2026-12-28-tracker-export/index.html`.

Ticking **Students & courses** also ticks every syllabus. Unticking it puts the list back as it was, unless he has changed the list since.
The window opens as today (Charts on, Students off, the chart on screen ticked) and its words stay, now true. The one press changes two of the
window's three boxes, so the list is counted against what the window itself last set (`useTrkFormCount`): one tick, then Escape, still
closes without asking (his D3349, D3613; pinned in `msq-guard-discard-tracker.test.tsx`).

## 4. Tests
- `trk-line-link.test.tsx`: the 18 cases there (13 fail today); and, for part B, one tick ticks all, untick puts back, a list he changed is
  left, one tick then Escape asks nothing, the file is called a full backup.
- `scripts/tracker/smoke.mjs`, "Reset layout": it expected the stored lines gone at once after ↺ Reset, and back in the store after Undo. It
  will expect: gone on screen at once, gone from the store only after ✓ Save changes, back on screen after Undo. By the 9 Sep 26 rule above.
- Every Tracker test file, and the whole set on GitHub. Break tests: each of A1 to A6 taken out, its case fails.

## 5. Order
Part A, its tests, the contract's words in `ui-contracts.md` (with what waits and what does not) → pull request → scenarios by Astra and a fresh
Opus → the walk → two Astra reads and one Opus → fixes → part B on his yes, in the same pull request and check.

## 6. What its first reader asks (28 Dec 26), to be worked into the sections above before anything is built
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

Files it changes: raptor-port/src/tracker/trk-restore.test.ts, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/undo-grey-words.test.tsx, raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/Modals.jsx, raptor-port/src/tracker/trk-line-link.test.tsx, raptor-port/src/tracker/trk-chart-testkit.ts, raptor-port/src/tracker/trk-chart-edits.test.tsx, raptor-port/src/tracker/trk-chart-halves.test.tsx, raptor-port/src/tracker/trk-export-full.test.tsx, raptor-port/scripts/tracker/smoke.mjs, raptor-port/scripts/handpass/trk-line-link-press.mjs, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md
