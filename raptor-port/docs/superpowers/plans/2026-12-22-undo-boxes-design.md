# An open box follows his own Undo or Redo: the design, version 2 (22 Dec 26)

By reading; nothing run. Lines are `raptor-port/src/` on `claude/msq-faults-486`, window-a joined.

## 0. The challenges, and what stands from version 1
**All fifteen findings are right and are in.** One request of Astra's is refused, "keep the Cinder/Hex question": the owner's D4359 is later and explicit.

- **A squadron's place is not a fault** for an ordinary move: the row opens on TODAY's place, and moves start tomorrow. Section 5 has its small fault.
- **"Give access" man:** probably unreachable (D350). One test, expected green.
- **Redo:** typing saved first empties Redo; that press does nothing, as on a PC.

## 1. The shared part (builder S)
**The mark.** `undo/timeline.ts`: a counter, raised in `globalUndo` and `globalRedo` straight after `applyRestore` succeeds, before `landing?.land()`. `restoresSince(mark)` hands back each step taken since, with its direction, changes and `detail`. Every step is his own (D148). The Tracker's `step()` (`core.js:3577`) raises its own.

**The helper**, new `ui/undofollow.ts`:
```ts
useUndoMark(): number      // useSyncExternalStore(subscribeUndo, restoreMark)
type Part = { saved; mine; put(now, before): void; say?: string }
useUndoFollow(of: string, parts: Record<string, Part>, opt?: { trackerMark?; first?(): void }): base
```
Its contract:
- `saved` is what the box would open with now, from one seeding function that returns every field Save reads. `mine` is what it holds. Compared by JSON.
- One layout effect, before the paint. Mark risen and `saved` moved: `put(saved)`, and that part of `base` moves too. Otherwise it remembers `saved`.
- **`first` runs before any `put`**, at every rise. It drops everything armed or waiting.
- `base` is the "as it opened" copy. Counts and "nothing changed" tests read it.
- `of` names the record (squadron, id, day). When it changes, `base` starts afresh and nothing is put.
- **"Removed" means the record is gone, never that its address is empty.**
- It does nothing while `isCommitting()`.
- A part he had changed reports `say` to the note.

**Following an event or a holiday.** The writers in `leavewar/state/store.ts` (`saveEvent` 4860, `deleteEvent` 4922, `holidayRun` 5019, `holidaysImport`, `moveEvent` 5118) add to the step's note (`detail`) the pairs they changed: `was` and `now`, each a war, row, first day, last day and bar-or-days, or none. New `leavewar/engine/eventfollow.ts` answers, for the event in the window:
- **same:** the step did not touch it;
- **moved:** its new address; the values are read there;
- **gone:** its other side is none;
- **unsure:** the step touched it and does not say how.

One day of a repeated run stays that day while the run covers it, else unsure.

**"Discard what you typed?" before the step.**
- `FormCount` (`state/guard.ts`) gains `lostAt?(step): FormCount | null`: what this step would take from the form. `stepAtRisk` (`ui/guard.ts:745`) asks where that count asks (two boxes). A judge that throws asks.
- It travels on the count, so `Sheet.tsx` is untouched. Discard and Keep editing work as they do now.
- `ui/guard.ts` and `ui/trackerdiscard.ts` also learn where the "Edit events / flow" card stands.

**When it is not his Undo, today's behaviour stays.**

**S's tests:**
1. Undo, Undo, Redo with no pause: the box ends on the live value; the count is right.
2. A box opened by the press that undoes: it opens on the new value, nothing put. A box closed in the same moment: nothing written.
3. A failed save: the store refuses the restore. No rise; box, typing and Undo as before.
4. Undo, then Redo before any other save: the box returns to the later value; Redo was not emptied.
5. `eventfollow`: each answer, both directions, a swallowed neighbour included.

All fail today: there is no signal, and every box holds its opening value.

## 2. The input window (`ui/InputWindow.tsx:446-520`)
Its own loop stays; it takes only the mark. At his Undo:
- **People:** `followPeople` runs as today, so a man just picked stays. Where it reports a dispute, or one already stands, `setPpl(liveP)` and the dispute ends. No "people — X added" line.
- **A field that moved** takes the live value, touched or not; its own dispute ends. For a date, `datesPicked` and `midPick` clear.
- **Questions standing** (`upConf`, `medConf`, `oilConf`, `docConf`, `delAll`, `takeOut`) drop when anything moved. One that owns its window still closes it.
- **The mark is spent** when a comparison completes, even one that finds nothing. It carries over only at `now !== r`, the same record.

**Cinder's remark with Hex back:** nothing asked, the remark in sight, the note names the people.

**Tests that turn round** (D4303), `ui/msq-input-window-people.test.tsx`:
- "the hand-over undone: … Ace is still picked": now Hex.
- "an Undo that takes back the people and a remark together keeps the question": no question; Cinder, "old".
- "…and where he typed a remark too, each is asked": none asked.
- "Hex out, a remark typed for Cinder…: asked, never written on Hex's duty": Hex shown, the remark kept.
- "…'Take theirs'": goes with it.

**New tests, and why they fail or guard:**
- Hex and Cinder saved, Saber picked, Undo: Hex and Saber. Green today; it guards the merge.
- A title undone, new dates picked, the input dragged: the question still stands. Green today; it guards the mark.
- A remark typed over a saved one, Undo, Save, reload: the old remark. Today it asks.

## 3. The places
**Every test:** the real app (7 to 12 and 18 as a phone). Change by the form, save, reopen, type in ANOTHER part, press the bar's Undo. Expect the old value, the typed part kept, the ✕'s count right. Save, reload, read the store. Then once with Redo. **Why it fails today:** the box keeps the value it opened with, and Save writes it back. Other reasons are given in place.

1. **Day title**, `InputsCal.tsx:338,388,1049`. `of`: squadron and day. Leaving writes only if it differs from `base`. Test: Undo, click in and out: old title stored, Redo still there.
2. **Inputs settings**, `InputsSettings.tsx:55-59,78`. Four cut-off boxes and the members switch. Test: untick, save, reopen, Undo: tick on. Untick, Save: off in the store. Today Save skips it.
3. **SANS settings**, `SansSettings.tsx:56-63,87`. Three colours, four boxes. Test: Undo, change yellow only: amber and red stay old.
4. **Default window**, `InputsPage.tsx:275-278`. `of`: `lookUnit`, while open.
5. **A place's name and time zone**, `SquadronsPanel.tsx:164`. Test: rename, Undo, change the zone only.
6. **Change a holiday**, `HolidaysPanel.tsx:303-375`. The form holds its own `line` and follows it by section 1. Kind, name, short form and dates follow; replacing the short form clears `shortTouched`. `first` clears `waiting` and `err`. Unsure, gone, or still there but no longer a holiday: Save and Delete are both refused, with that reason. Tests:
   - 9 moved to 10 Aug; reopen, a new name, a date with no leave period, Save (it waits), Undo: nothing saved, the form open. Green today; following the date alone would press Save.
   - The preset renamed Alpha to Bravo, Undo with Bravo's form open, Delete: refused, Alpha stands. It guards against matching by name.
   - Rename and move, Undo, change the kind, Save: one holiday. Today: refused as gone.
7. **Grant OIL**, `BidPicker.tsx:355-390,470`. Reason, given by, amount (pick and text as one), and the half, which needs a setter. Award gone: `lostAt` counts these boxes only; the step made, they empty. Test: 1 day to a half, Undo, Give: 1 day, one award.
8. **Event window**, `EventSheet.tsx:140-157,234-284,318-343,642`. It holds its own address, not `Matrix`'s `eventEdit`, which would remount it. Name; preset with kind; On grid; day or range; bar or repeat; dates; `orig`, `kindAt`, `openPick`, `evOpened`. Save, Delete and Move use the held address, span and mode. Unsure: all three refused. Gone: asks first at two boxes; then empties. Tests:
   - 3–5 stretched back to 1–5, opened, Undo, rename, Save: one event, 3–5. Today: two bars clash, or a second event.
   - Alpha repeated 3–5, extended over Bravo on the 6th, opened from Events, Undo, Delete: Bravo stands. Today Bravo goes.
   - Moved, Undo, Move: it moves from its old day. Today Move is gone.
   - Added, reopened, two boxes changed, Undo: asked; Discard empties it. Today nothing asks.
9. **Duration**, `BidPicker.tsx:260`. One part. Test: morning LL, reopen, Undo, tap LL: whole day.
10. **Counter form**, `CounterForm.tsx:264-295`. Every draft field, `presence` too. Gone means its id has left the rules in the step's settings record. Tests: Undo, change amber only, Save: old name and rule. Added, two boxes changed, Undo: asked.
11. **Award "Edit…"**, `DayList.tsx:156-168,223`. Reason, giver, days, half. `of`: the award. Gone: asks at two boxes, then closes; `editing` clears, so Redo does not reopen it.
12. **Required row's name**, `ReqNameForm.tsx:20`.
13. **Edit poke-ball**, `Modals.jsx:225-236`. Text, type, number, links; crew and note are not Undo's. Before the step, `doUndo` and `doRedo` (arrows and Ctrl+Z both) look for the open ball in the step's chart. Not there: `closeAsking('editId', …)`; Discard closes the form, then steps, if that step is still the newest. Tests: connect A to B, open B, Undo, change the type, save the chart, reload: no link. Add a ball, change two boxes, Ctrl+Z: asked. Today the form vanishes unasked.
14. **Edit events / flow**, `Modals.jsx:335`. Compare the chart's events before and after. Text untouched: replaced whole. Text that parses: only events whose entry moved are replaced, put back or taken out, by id. Text that does not parse, repeats an id, or has lost an event the step touches: ask first, through `closeAsking`, with a count set for that question only. Discard keeps the window open on the new chart. Tests: delete a link, open, rename ten events, Undo: the link back, ten names kept. A comma removed: asked.
15. **Connect**, `core.js:4707`. `step()` drops `connectSrc` when its ball is gone. Test: + Flight X1, Connect, X1, Undo, ST-05: no "X1" stored. Today the link names a missing ball.
16. **Sheet read in**, `HolidaysPanel.tsx:91-105,142,161-169`. Keep the rows as read; every recheck and the mark run `previewOf` on them. Tests: import, read again, Undo: Add offers them all. The last Event row filled, a holiday read in for that day (rejected), Undo: it is offered. Today its dates are lost.
17. **Stores pop-up**, `interactions.ts:420`. At the mark it closes. Test: right-click inside, Undo: closed.
18. **The OIL tracker's two editors**, `OilTracker.tsx:240-251,458-460,570-576,713-749,796-826`. Award: amount, half, reason, giver. Correction: amount, date, reason. `eOpened` becomes `base`. `of`: the entry. Gone: asks at two boxes (its own part of the window's count), then `editId` clears. Test: 1 day to a half, reopen, type a reason, Undo, Save: 1 day.

**One extra test (O):** an Undo that brings back a second award while Grant OIL holds a typed reason. The day may change to its list and drop the reason. If red, stop and tell the host.

## 4. Nothing armed or waiting outlives an Undo
Dropped at every rise.
- **Bid window:** "Delete also takes…" (`clearAsked`, `clearIds`), the below-zero ask (`confirming`), `moveErr`; "Delete Hex?" in the picker (`delArmed`) and on the Posted out window (`delArm`, `askDate`).
- **Events list:** the armed ✕; its "deleted" note.
- **Counter:** `armDel`. **OIL tracker:** `armDel`. **Grades:** `asking`.
- **Holiday:** `waiting`. **Calendar's day:** `delAsk`.
- **Input window:** section 2. **Admin → Data:** "Clear N", "Discard N edits".

Test (O): award cut to a half, Delete once ("half a day"), Undo, Delete: asked again, "1 day". Today the second tap takes the full day. One test each for the event ✕, counter, grade and calendar; today the question still stands.

## 5. The iPhone, untrue displays, the unsure
**Half typed at Undo.** `offCaret` (`topstate.ts:492`) lets go of any focused text input, textarea or select, not tick boxes or buttons. Both arrows, the Events list's Undo and the Tracker's use it. The save runs first.
- **Save only if changed:** remarks, balance figure, grade name, Quals, Logic, day title, calendar note, store name, preset name.
- **Traffic, fixed first:** `airEdit` (`ui/Modals.tsx:123`) returns when the lines equal `TRWAS`. Today leaving it makes an empty step, which Undo would take.
- **"+ Grade", a new note:** saved if complete.
- **Refused:** the saved value back, the sentence kept. **Grades** (`GradesSheet.tsx:40-61`) needs this. Test: another grade's name typed, Undo: the old name and the reason. Today the refused name stays in sight.
- **Forms with Save, search boxes:** nothing saved.

Tests: caret left in the box, one per kind, typed and untouched. Today the typing lands after the Undo, or never.

**The Required pad** (`FlyEdit.tsx:196`). It saves as at any outside press. `e2e/leavewar.spec.ts:5137`, "Undo landing ignores an unfinished phone pad figure", turns round: Undo now takes the pad's figure back and the leave stays; Redo with digits typed saves them and puts nothing back. A refused figure leaves the pad open, and that Undo must not run.

**Untrue displays:**
- **Lit warning:** match code and key as `warnFocusMap` does (`html.ts:1371`, 1251, 1272, 2929; `board.ts:554`).
- **"Who earns OIL" foot, "Discard N edits":** cleared by `setAvailFoot('')` and `setRestArm(null, null)`, called in `postRestore`.
- **"Also flagged on":** `html.ts:1406` reads `personFlagDays` when drawn.
- **Quals sort:** a missing column sorts by callsign.
- **"Saved: …", "Also added: …":** cleared at the mark.

**Unsure, each a test first:**
- **A place no longer offered:** `MoveEditor` goes back to the squadron's own place, "+ New squadron" to the first; First admin to none. Test: 142 moved to a new place, picked in 149's row, Undo, Save. Today the box shows one place and Save says none is picked.
- **History bubble:** `histBubRecheck()` after `EditWeek`'s redraw. Test: phone, bubble up, Undo.
- **Marking window, Merge pick:** `step()` drops one whose ball, link or line is gone. Test: Ctrl+Z.

## 6. The note's extra sentence
`undo-wire.ts` keeps the note it showed for this mark; `undoNoteReplaced(says)` shows it again with the sentence before the paint, once per Undo, parts joined. Placeholders: "The remark you typed was replaced." "The people are Hex again; your pick was replaced." The Tracker has no note: the sentence alone.

## 7. Builders (no file twice)
**S, first and alone, high:** `undo/*`, `state/undo-wire.ts`, `state/guard.ts`, `ui/guard.ts`, `ui/trackerdiscard.ts`, `ui/topstate.ts`, `ui/undofollow.ts`, `ui/Modals.tsx`, `leavewar/state/store.ts` (notes only), `leavewar/engine/eventfollow.ts`, `state/view.ts` (exports `personFlagDays`).

**Then side by side:**
- **O, high (OIL):** `leavewar/ui/BidPicker`, `DayList`, `OilTracker`.
- **L, high (events decide OIL days):** `leavewar/ui/EventSheet`, `EventsSheet`, `CounterForm`, `ReqNameForm`, `GradesSheet`.
- **W, high (saved inputs):** `InputWindow`, `InputsPage`; `ui/peoplepick-model.ts` read only.
- **P, high (members switch, holidays):** `InputsSettings`, `SansSettings`, `InputsCal`, `HolidaysPanel`, `SquadronsPanel`.
- **T, medium:** `tracker/app/core.js`, `tracker/components/Modals.jsx`.
- **D, high for the stores pop-up:** `interactions.ts`, `html.ts`, `board.ts`, `QualsPage`, `EditWeek`, `AdminPage`.

**F, last, alone:** `leavewar/ui/FlyEdit.tsx` and the test at 5137, once the guard chat's branch is joined.

**`leavewar/ui`: O, L and F; tell the guard chat (530).** Its unjoined commits also change `leavewar/state/store.ts` (S), `GradesSheet` (L), `InputsCal` (P) and `FlyEdit` (F).

## 8. What could go wrong
1. **Typing lost to an unrelated Undo:** only a part whose `saved` moved is put.
2. **Another person's change taken as his:** the mark alone decides.
3. **A refused Undo followed:** the mark rises only on success.
4. **Another squadron's record:** `of` carries the squadron.
5. **An empty step, or Redo emptied:** boxes compare before they save.
6. **An event's note lost by a later writer:** the answer is "unsure", so it refuses, never guesses.
7. **The question asked for the wrong window:** one judge a form; S tests two forms open.
8. **The step changed while the question stood:** the existing re-run asks afresh; the Tracker checks its newest step.
9. **D3167, D4005 broken:** the Users rows and the drag window are untouched. The guard's present tests stay green.
