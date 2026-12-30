# [TRK-EVENTS-LIST-UNCHECKED]: any name an event may have is kept apart from the app's own words, and a list is drawn before it is taken

30 Dec 26, chat 668. **Third design.** The first (Opus, a longer list of refusals) was stopped by Astra. The second (a fresh Fable, one rule for a readable chart asked at three doors) was cleared as V-c0510b7d and built on this branch; its code read, two Astra and a fresh Opus, blind, found the same fault still there by other names, each claim run by the host. So D4597: a fresh Opus and a fresh Astra, both on extra thinking, each redesigned it blind to the other, on top of the second design. **Both came to the same cure; the Opus's is built.** High risk: saved data. Tier: FULL, two walkers. Fixed on its own: it harms people now (D490).

## 1. The fault, and why two designs left it
Edit events or Import takes a list, and the app is blank from then on, or cannot draw. The second design closed what the lists had wrong: prerequisites typed without brackets or left out, a label typed as a record, a code twice, a circle, the 12 words every browser table carries (`constructor`…). Still there on it:
- An event named `__lines`, or one of five more words: a chart's layout is one record, each ball's place under its event's name beside the chart's own six settings under those words. The chart never draws again, at each opening too. + Sim named so on a shipped chart takes its 93 drawn lines to 0, stored at once.
- `constructor-1`: Show All files events under the part before the dash in a table that already holds that word, and blanks the page.
- A code holding a comma, `▸` or `|`: codes are joined with those marks and split again, so Edit poke-ball saves other prerequisites than the event had, and a drawn line links the wrong events.
- New with the second design: an imported label or number the app cannot show was left out of the next export and ✓ Save changes; a circle told at the wrong event.

**The cause:** the fault was never the name. The app files free text among its own words, joins it with marks it may hold, and changes the chart before it knows the chart draws. A list of bad names closes one meeting place at a time.

## 2. The design
What the second design does stays (its rule `chartFault`, `openable`, `respeltNumbers`, the refusals and their one line). Added:

| Place | Now |
|---|---|
| **A layout's places and letter sizes** | One road from a code to its key, `placeKey`: a code beginning with two underscores is filed with a `~` before it. Every other key is as today, so no stored layout or exported file changes, save that a ball already stored under another name beginning with two underscores loses its place (stored data only, D56) |
| **Arrow and crossing keys** | `ekey` and `mkey` join, `ends` and `halves` split, nothing else does either; a `▸` or `|` inside a code is written apart. Every other key byte for byte as today |
| **Show All; the chart's index of events** | Tables with no words of their own |
| **Edit events** | The rule, then the list is drawn out of sight and everything put back (`undrawnAt`); a list that will not draw, for whatever reason, is refused at the first event it stops at, in the window's own line, before anything changes. A label typed `1.10` is refused as a respelt number, as the second plan said. A code deleted and not saved is still told last |
| **+ Acad and its four sisters** | Take every name but the browser's 12 words, a code holding a NUL and half of a two-part character; those are refused in the sentence the button has today for a name it cannot take |
| **Edit poke-ball** | The links box untouched leaves the links untouched, and more typed after what it showed adds to them; the ones it had are never read again. Typed otherwise: each stretch is read as the longest code on the chart it spells; what spells none is "No such event", as today, the browser's words too |
| **Import** | Takes what it took under the second design, less a code or prerequisite holding a NUL or half a character; stored as it came |
| **Export, ✓ Save changes, ⧉ Duplicate** | A value the app cannot show stays on its event (`fileable`, `keepUnshown`) |
| **Opening a stored chart** | `openLayout`, the twin of `openable`: a setting that is not what the drawing reads is left out of the copy in hand |
| **The last net** | A chart that will not draw for a reason nobody thought of is an empty sheet; a side panel or window that fails on it draws nothing (`ChartNet`). The bar and Edit events stay, to mend it. **The same where places are worked out before the drawing** (`layoutSnapshotFor`: the opening of his own chart that shares a code with a shipped one, so Import too, Export and ⧉ Duplicate): a chart that cannot be laid out keeps the places it has, the events without one are laid out afresh once it is mended |

Also: a circle is told at its real first event; a selected group is dragged by its balls, not by a page search with the code in it.

## 3. What was weighed
- **A list of names not allowed** (the code read's own idea: refuse every code beginning with two underscores): left out as the cure. It closes one meeting place at a time, Import and stored charts cannot use it, and it needs a sentence no door has.
- **Astra's design, same parts:** passes the chart tried through every drawing function and rewrites how the automatic places are worked out (about 500 lines changed in `core.js` against about 200), and allows the 12 words. Not taken: more to go wrong, and it rewrites the functions the line fix ([TRK-LINE-LOSES-LINK]) must change next. Its tests were run against the design taken: 21 of 34 pass; 13 stop at a name this design refuses on purpose (6), at Astra's own way of building or of keeping a damaged file (6), at the 150,000 prerequisites (1). The four that a refused name had stopped were run again without it, to their end, 80 of the worst names among them: all pass. Each one's reason goes on the evidence sheet with the build.
- **Storing layouts another way:** left out; every chart and file he has is stored as now.

## 4. On screen
Nothing new to press and no new sentence. Where the app used to go blank for a stored chart that cannot be drawn, the chart's place is empty and the rest of the app works. Only a file made by hand and brought in by Import reaches that sheet today (§6). A sentence on it ("This chart can't be drawn. Open Edit events to mend it.") would be new: it goes to him, drawn, on the page with the clearer refusal lines, and is built only on his answer (D1625, D4568). Both wait for him.

## 5. Tests
**Added:** `trk-any-name.test.ts` (every claim above; 40 fixed seeds of the worst names through every door, then draw, Show All, Find, open a ball, draw a line, delete, Undo, Redo, save, export, import, open again; it also fails if `core.js` files or splits a code by hand anywhere else), `trk-chart-net.test.tsx` (the last net in the whole app; 43 of the worst codes and 8 types through the real windows; a file whose chart will not draw, sharing a code with a shipped chart and not, taken, opened again, exported, copied and mended: it failed on the design as first tried, found by this plan's check), `trk-chart-random.ts` (added to). On the second design all 32 of its engine and window tests fail; one, + Acad given a browser's word, holds today's behaviour and passes alone.
**Break tests:** 24 pieces taken out one at a time, a test failing each time (the designer's run; the host runs them again after the build, with the two mends made since: the places worked out at opening, the links added to).
**As written, none turned round:** the second design's 79 tests and every Tracker test.
**The same bytes:** 27 fingerprints of the four shipped charts drawn, edited, saved, exported and brought back are the same as before (the designer's run).
**Then GitHub's full check,** with the 35 test files the designer could not get the PC's turn for.

## 6. Left as they are, and why
- **A prerequisite repeated 150,000 times** cannot be drawn: Edit events now refuses it; in a file, the sheet is empty. Nobody types it.
- **A chart already stored with `▸` or `|` in a code** may lose a merged crossing or an arrow's shape, never a link or a mark. Stored data only (D56).
- **Links typed over in Edit poke-ball on a chart that holds both `A`, `B` and `A,B`:** what is typed anew is read as the longest code, so `A,B` is that one event. Nobody names events so; the box shows what was saved.
- **One code twice through Import:** his to decide, [TRK-IMPORT-CODE-TWICE].
- **A stored event named one of the 12 words** is left off the chart when opened, its marks kept, as in the second design.
- Filed apart: [TRK-DRAFT-MARK-STAYS], [TRK-DRAFT-LAST-FLOWN], [TRK-EVENTS-READ-FINDS].

## 7. Order
Checked by a fresh helper (`plan-gate.mjs check`). Build from the tried code, `raptor-port/docs/superpowers/briefs/2026-12-30-trk-events-redesign-2.diff.txt`; its tests, the break tests, the host's main route in a real browser. Pushed as a draft, GitHub's checks. The code read again by fresh readers, two Astra and one Opus, blind (D4341, D4692: before the walk, as there is nothing new to press). Fixes. Scenarios by Astra and a fresh Opus, blind; the walk sized, its order cleared; two Opus walkers. `raptor-port/docs/ui-contracts.md`, `raptor-port/docs/data-schema.md` and `raptor-port/docs/file-map.md` in the same change. The line fix brings this in first and uses `ekey` and `ends`. If the same fault is found again, by the read, a test or the walk, the work stops and he is told (D4597). [TRK-EVENT-RESERVED-NAME], filed on the line fix's branch, is cured by this: its item says so. No merge without his "merge live".

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/app/eventOrder.js, raptor-port/src/tracker/App.jsx, raptor-port/src/tracker/components/ChartNet.jsx, raptor-port/src/tracker/trk-any-name.test.ts, raptor-port/src/tracker/trk-chart-net.test.tsx, raptor-port/src/test-support/trk-chart-random.ts, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/file-map.md
