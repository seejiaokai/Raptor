<!-- [DRAFT-COUNT-HANDOVER] step 2, read 1, seat 1 (a fresh Fable in Astra's place): the saved record, off unchanged, 24 Dec 26, word for word. -->

**Seat 1 report — [DRAFT-COUNT-HANDOVER] step 2**

Model: Fable 5.2 (claude-fable-5-2), thinking level high. Copy: `D:/raptor-work/581/read1-seat1`, an export of 5e79cd27e0. Brief's first heading: "Read brief: [DRAFT-COUNT-HANDOVER] step 2, "N pending" able to count in the new unit, behind a switch that ships OFF (chat 581, 24 Dec 26)"; last: "Your copy". Withheld material seen: none (I saw `HANDOFF.md` only as a file name and did not open it; of the build plan I read "Rules for every step" and Step 2 only).

**Verdict on my main job: with the switch OFF nothing moved, and what is stored ON is right. One finding, ON only.**

**The shape asked**
- 4a holds, but the design (§7) asks for "a constant in the code"; the build reads `VITE_UNITS_V2` when the app is built. See finding 2.
- 4b holds. The old count's body is byte for byte the old one (166 lines compared; only its name changed). The discard half was cut out of `dayDiscardCount` into `loadEditsBefore` rather than moved whole, and shares `staysAsIs` with the new body; it gives the same numbers on every day I ran.
- 4c holds (the builder's doors test; my day head, details panel and preview pictures matched before and after).
- 4d holds on every case I made by hand (47 hand-made days, OFF and ON).
- 4e holds for the number and the fold, but the fold's words are lost on a person's line. See finding 1.
- 4f holds: 260 of my own made-up weeks and 2,400 new seeds of the builder's generator, never 0 beside a stored entry, in either state.
- 4g holds: the patch only adds lines after `inpDetailKey`; the two parts together cover each of its fields once.
- 4h holds on what I ran (head and discard moved together in my probes).
- 4i holds, through the app's own doors (below).
- 4j holds, except finding 1.

**The builder's readings**
- R1 right (design §2.2 puts "till" with the input's times; D189). Consequence: turning the date tick on or off counts as "times".
- R2 right (D760). R3 right (D114, as today's split). R4 right (D109, D4165; same as step 1's "into a new row: 2").
- R5 right (D4166: "neither person moves elsewhere" in a replacement). R6 right (D114). R7 right (D755, D4166).

**Findings**

1. **ON only: a change to what the day earns can go out unseen.** Ran it; written as a failing test (`src/engine/zz-finding1.test.ts`: OFF passes, ON fails). Sure.
   - The two days: a Wednesday that earns OIL goes out with Ranger alone at the Dentist; Ledger then replaces him.
   - It gives: 1, one line "Dentist — Ledger replaces Ranger". The stored comparison holds an `oil:` entry, folded onto that line, which says nothing of it.
   - Asked: the same 1, the line saying "what the day earns changes with it", as OFF does today (D45, "he sees it"; 4e).
   - Cause: `ui/pendlist.ts unitWords`, the `u.aspect === 'who'` branch returns before `it.oilFold` is read; only the input's own line adds the words.
   - Fix: in that branch add `{ said: 'what the day earns changes with it' }` to each of the three `say(...)` lists when `it.oilFold`.
   - A scheduler would do this on any weekend duty. The builder's twin test checks only the item's flags, never the words.
   - Before, apart: OFF and ON alike, a line for one person put in, taken out or moved on an input never says the fold either (one of three replaced, a man dragged in from a jet, a man taken out).

2. **Low, OFF as it ships: "off" rests on a variable not being set on the build machine.** Read, not built. Any build made in a shell with `VITE_UNITS_V2=1` ships ON; the test that guards it reads files, not the machine. Design §7 asks for a constant that is turned once in code. Fix: a constant `false` in `unitswitch.ts`, kept with the test setter. Nothing sets it today (I searched the whole copy).

**What I checked and found sound**

OFF, before against after. I put `publish.ts`, `pendlist.ts` and `weekrows.ts` back as they were before the patch and ran the same days on both codes.
- `pendbefore.ts` is honest: regenerated on the un-patched files, all worked cases and all 1,200 days are the same.
- 462 made-up weeks of my own, about 62,700 output lines, identical before and after. Each week: published, changed, first amendment, more changes, a saved plan and a switch between plans, a load of an older version (41 of the first hundred), second amendment, Unpublish, issued again, and for a quarter another week and back.
- Compared whole at each stop: the items, the list's HTML, the split, the head count, the Unavailable marks, `dayDelta`, the signature's binding, the discard count to every version and plan, the day head, the details panel, each older version's preview, the whole stored book, the saved week, its rows and the rows joined back.
- These included days that earn OIL, hidden warnings (148 door states), a changed CAT (390 states with the warnings entry) and a changed Logic value.

Stored, ON, through the app's doors on a saved store (`zz-stored-on.test.ts`, passes).
- AL1 issued OFF: 3, no `uv` key. AL2 issued ON on top: 2, split as counted, `uv: 2`. Each read in the other state keeps its number.
- Saved and reloaded: AL2 byte for byte. AL3 ON on a stamped one. Unpublish: the withdrawn entry and its kept record carry `uv`, after a reload too.
- Undo of the Unpublish and Redo, made with the switch OFF: the book comes back whole, nothing recounted. Undo and Redo of a publish with the switch turned between: the same record. An amendment issued OFF on top of stamped ones: no stamp.
- `uv` reaches every place the record is copied (`alIssue`, `retiredEntry`, `issuedFromRetired`; rows keep the record whole). Nothing reads it and nothing invents it.
- ON against OFF on 260 weeks: `dayDelta`, the signature's binding and the marks are identical; every stored amendment holds the number its day head showed.

Not checked: the built app (no build, no browser, no type-check run); squadrons other than the one in view. My 462 weeks change the day directly and use the app's own landing; only the stored test presses real doors.

**Tidiness, changed lines only**
- `data-schema.md`: "A retraction (`rx:`) carries it with them" is wrong; the same page says that row holds only who and when. The stamp rides the issued row.
- `unitswitch.test.ts`: `list.every(x => x.unit && pendListHTML)` names the function and never draws the list. The test titled "…an Unpublish and its Undo" presses no Undo.
- `inputs.ts`: the promise that a new field of the detail key lands in one of the two parts is held by a test whose field list is typed by hand.
- About 86 KB of source (`units.ts`, `listmatch.ts`, `lineup.ts`, `penditems.ts`) now ships in the app unreached while off.

My throwaway files are left in place: 28 `raptor-port/src/engine/zz-*` files and `scratch-seat1/`. No existing file was changed; nothing committed or pushed.
