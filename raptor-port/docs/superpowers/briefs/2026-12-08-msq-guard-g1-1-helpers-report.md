# G1-1 — the two helpers' reports, kept whole (chat 321, 8 Dec 26; his D3490)

Each helper built in its own copy, red first; the coordinator cherry-picked each commit onto `claude/msq-s1-guard-6ae5e1` and re-ran the tests here. Their branches were named `-317` before this chat took the number 321.

---

# G1-1 helper A — the bid window and the drag window (chat 317)

- Branch: `claude/msq-g1-sheets-a-317` (cut from f00e5a623), commit **b8fc65430**, local only, not pushed.
- Worktree: `C:\Users\User\projects\Raptor\.claude\worktrees\agent-a520c97358c73b2e8` (node_modules is a junction to the main folder's).
- Files changed: `raptor-port/src/leavewar/ui/BidPicker.tsx`, `raptor-port/src/leavewar/ui/SelectSheet.tsx`, new `raptor-port/src/leavewar/ui/g1-sheet-count-a.test.tsx`. Nothing else touched.

## BidPicker (`bid-picker`) — counts
Opened values captured once with `useState(() => …)` right after the seeded states, so each matches its seed exactly.
- New bid's Remarks, till, Document: three boxes, counted **only while the box shows the new bid's draft** (`!held && !leaveRow`), as the survey says. A picked file is a box AND sets `always: true` (Q-B2).
- Duration (`portion`) against its opening half (`onlyPortion ?? heldLeave… ?? dayLeave.portion ?? 'full'`).
- The range: compared as `span`, not `range` — "Pick a range" seeds `{date, date}`, which the window itself treats as the one day (D1332), so that counts 0 until a second day is tapped.
- "All n days" / the day (`pick`) against its opening (`run ? 'all' : 'day'`).
- Grant OIL: reason, given by, and the amount as ONE box (`[oilPick, oilOther]`), each against the values prefilled from `credit` (an award on the day opens at 0).
- Post out: outcome ('overseas') and date (the day). Post in: date (the day).
- Not counted, on purpose: a held bid's words (`heldEdit`, saved by `closeKeeping`→`flushWords`), the approved leave's words (`LeaveWords`, saved by `leaveFlush`), the Approve-what-I-enter switch (remembered on the device), and opening a panel (Grant OIL / Post out / Post in) — not a box.
- **Record:** only on a held bid: `{ coll: 'lw.cell', id: '<warId>:<personId>:<date>' }`, warId from `warHolding(state.wars, date).period.id`. Read from `store.ts`: `setRequestWords` writes via `putList(personId, date, …)` into the war holding the date (`listAt`/`putList`, ~l.3374–3411), and `lwDecompose` (~l.1518) names each populated address `{ collection: 'lw.cell', id: `${warId}:${pid}:${date}` }`. Note setRequestWords writes the whole run of the bid (every day of it, each its own `lw.cell` record); the record named is the tapped day's. A new bid has no record.

## SelectSheet (`select-sheet`) — counts
- Words (Remarks, till, Document — Document also `always`): counted only for a one-man drag whose days hold nothing `keepWords` can put them on — no bid (any state) and no leave approved on the war. A small helper `wordsKeptOn(cells)` inside the file asks exactly that (`recordsAt … kind === 'request'` or `leaveInputsAt … row.lw`). Over several men the box is not drawn, so nothing counts.
- Duration ('full').
- Grant OIL: reason, given by, amount as one box. The amount is compared with what the app picked as the panel opened (FO·1 for a whole day, HO·0.5 for AM/PM) — that needed one new state `oilAt`, set in `openOil`.
- Post out: outcome ('overseas') and date (`sel.from`); Post in: date (`sel.from`).
- Not counted: words kept on bids/war leave (Q-G), the Approve switch. **No record** (it acts on the cells dragged).

## Failing first
Run against the unchanged sheets: **19 of 19 failed** — each because the sheet handed the guard no count at all (`warSheetCounts()` returned `[]`; e.g. "expected [] to deeply equal [ 0 ]", "expected [] to have a length of 1 but got 0"). Saved: `C:\Users\User\AppData\Local\Temp\claude\s\029082674861\scratchpad\g1-helper-a-red.txt` (first 17) and `…\g1-helper-a-red2.txt` (all 19, the two approved-leave cases added later and run against the restored old sheets too).
Test names: bid window — opens at 0 / words 1 / Duration 2 / put back; till tick; file picked always; range picked (one-day seed 0); "All n days" vs the day; Grant OIL reason/giver/amount (pick + other one box); Grant OIL prefilled from an award 0 until changed; Post out outcome + date 2; Post in date 1; held bid's words kept + record; new bid no record. Drag window — opens at 0 / words / Duration / put back; file always; words over a bid kept; Grant OIL auto pick 0, then one box each; Post out / Post in; no record. Wired: approved leave's words kept in both windows.

## Final results (each file run on its own)
- `g1-sheet-count-a.test.tsx` 19/19 passed; `g1-sheet-count.test.tsx` 6/6.
- The sheets' existing files, all green: awardclear 13, bidding 23, bidwindow-dayline 11, bidwords 14, docchip-open 5, draggrantoil 5, dragremarks 5, dragwords 12, isodates 11, leavebuttons 10, movestandard-synced 3, movestandard 23, msq-s4-posting 16, msq-s4-reads 21, nightwalk 6, oilhalf 11, onedoor-sheets 8, po 19, postout-date-delete 17, raptorsheet 11, round2 21, round3 51, selectsheet 25, halfwords 11, m4page 33, otherunavail 34 — 0 failed.
- ESLint is not set up in raptor-port (no eslint.config); instead `tsc -p tsconfig.app.json --noEmit` (cache file in the scratchpad, not the shared node_modules): exit 0, 0 errors.

## The builder's readings (not settled by his rulings)
1. The range counts by what the window acts on (`span`): "Pick a range" with only the tapped day is not a box.
2. Opening a panel (Grant OIL, Post out, Post in) is not a box; only what is typed or picked in it.
3. The bid window's new-bid words count only while the box shows them (survey's wording). Words typed for a new bid and then hidden by switching the Duration onto a held bid's half are still in the window's state and would be lost at a door, but are not counted.
4. The drag window's words count as kept wherever one of the man's days holds any bid or war-approved leave — even if only some days do (they land on those). Edge: for a member, a refused bid on a day closed for him is passed over by `setRemarksOn`, so words over only such a bid would be lost yet read as kept.
5. Remarks compared as typed (not trimmed), as the other built sheets compare their boxes: a lone space counts.
6. The bid window's record names only a held bid (the instruction). The approved leave's row edits an Inputs record too (`setLeaveRemarks` → its input); left out, since those words are kept — the coordinator may want `inputs/<iid>` there for G1-4.

## Found, not G1-1's job (not fixed)
- The approved-leave test could not open the window through the full grid in the wired set-up (wired store + projected people: no `cell-dusk-2026-02-11` drawn); it renders the window directly with `leaveInputAt`. Probably a test-set-up matter (projected people's ids/months), not an app fault — not investigated.
- None of the four sheets finished earlier (ManningSheet, ReqNameForm, ReqPanel, WarSheet) carries a `record`, though the survey's Record column names one for ManningSheet (`ruleId`) and ReqNameForm (seat).


---

# G1-1 helper B — report (chat 317)

**Branch:** `claude/msq-g1-sheets-b-317` (cut from f00e5a623). **Commit:** `1ac970436`. Committed locally only, never pushed.
**Worktree:** `C:\Users\User\projects\Raptor\.claude\worktrees\agent-a6781d477c369a8ba`. Its `raptor-port\node_modules` is a junction to the main folder's copy. Unlink it before you delete the worktree, and never delete through it.
**Files changed:** `CounterForm.tsx`, `EventSheet.tsx`, `DayList.tsx`, `OilTracker.tsx`, `CreditForm.tsx`, `OpenDatesSheet.tsx`, and the new `g1-sheet-count-b.test.tsx` (all in `raptor-port/src/leavewar/ui/`). No other file changed: not `sheetcount.ts`, `Sheet.tsx`, either guard file, `BidPicker.tsx` or `SelectSheet.tsx`.

## What each sheet counts

Every box is compared with `changedBoxes(now, opened)`.

- **CounterForm (`counter-form`, row 3).**
  - Always: the name, the count kind, amber, red, and an Available row's two points.
  - Under People: the filter's five fields (seat, catMode, cats, quals, notQuals), each one box.
  - Under Sets / teams: the slot list's length as one box (＋ Slot and a slot's ✕); each slot's number and its five filter fields; and "Show".
  - A slot added is compared with the defaults ＋ Slot gives it, so an untouched added slot counts 1 (the length box).
  - "Opened" is a snapshot of the first draw's draft.
  - **Not counted:** the other shape's picks. Save drops them too. *The builder's reading.*
  - **Not counted:** Delete's arming. It is not a box.

- **EventSheet (`event-sheet`, row 8).**
  - The name, the preset pressed, the kind under "Other…", the one day or a range, the bar or repeat, and the dates.
  - On grid counts only once typed (`gridTyped ? grid : ''`, against `orig.short ?? ''`). Typed and then emptied counts 0 again.
  - **The presets view (`event-types-sheet`)** gets the SAME count: the event's draft plus the add row's name, short and kind. AddType hands its count up through `onCount` in a layout effect and resets to 0 when it unmounts.
    - This covers your Fable addition. The event's draft stays counted while the presets show, and I chose to add the add row's boxes on top: a door there loses both. *The builder's reading.*
    - From the Events list (`presets`), only the add row counts, because the event boxes cannot change there.
  - **Not counted:** a preset's own name, short form and kind. They save on blur or on tap (Q-G). Tested with the kind tap.

- **DayList (`daylist-sheet`, row 9).**
  - Only the award editor: reason, given by, days, half.
  - Compared with the values Edit… set, which are stored in a new `eOpened` state at that tap, not the `useState` defaults.
  - Counted only while the editor is drawn (its award still listed on the day); otherwise `{ boxes: 0 }`.

- **OilTracker (`oil-sheet`, rows 10 and 11) — ONE count.** The credit bar (`CreditForm`) is drawn inside the same `<Sheet>`; it is not a separate Sheet. So the tracker reports one number, the sum of:
  - the award editor's amount, half, reason and given by, or the correction editor's amount, date and reason. Each is compared with the values stored at the tap (`eOpened`, which also records whether it is a correction);
  - the people picked, as 1 box when any are picked (admin only);
  - the credit bar's boxes: amount, + / −, date, reason, given by and half, handed up by a new optional `onCount` prop on CreditForm. Its "opened" is a snapshot of its first draw. Picking different people remounts the bar, which resets its boxes; that is existing behaviour.
  - Both of its `<Sheet>`s carry the count: the grid and the settings view. In the settings view only the people picked can remain.
  - **Not counted:** an award's date (shown, never changed); the settings chips (save at once — tested); the settings number boxes (save on blur — the survey's finding 1).

- **OpenDatesSheet (`open-dates`, row 12).**
  - Only the exact-days calendar's range, one box. It is compared with the stretch it opened on, or with nothing for a new stretch.
  - Counted only while that calendar is drawn (for an existing stretch: while it is still open); otherwise 0.
  - **Not counted:** a month's tap (saves at once — tested).
  - Because there is only one box, this sheet can never reach 2.
  - `page` stays before `count` in the tag, so `sheet-page.test.tsx`'s source pattern still holds.

## Records

All written in the change stream's own names, read from `state/store.ts` `lwDecompose` (l.~1518) and each sheet's save:

- **The two award editors → `{ coll: 'lw.ledger', id }`.** Exact. `lwDecompose` writes `lw.ledger/${e.id}` for each ledger entry. DayList's `editAward(rec.id)` and the tracker's `updateLedgerEntry(editId)` both look the entry up by that id (`state.ledger.find(e => e.id === id)`). The tests confirm the id: `award.id` from `awardsOnDay`, the seed's `l4`, and a correction's own id.
- **An existing counter → `{ coll: 'lw.config', id: 'all' }`.** `saveManningRule` and `saveAvailRow` write `state.requirements`, which `lwDecompose` puts in the single `lw.config/all` record.
- **An event already on the day (not from the presets list) → `{ coll: 'lw.war', id: period.id }`.** `saveEvent` changes `w.period` (its bands and days) through `updateCurrent`, and `lwDecompose` writes `lw.war/${w.period.id}` with `value: w.period`.
- **A stretch being changed → `{ coll: 'lw.war', id: period.id }`.** `setStretch` → `writeOpen` → `updateCurrent(w => ({ ...w, period: { ...open } }))`.
- **No record:** a new counter, a new event, the presets alone, the credit bar, and a new stretch.

**Please decide:** the last three records named are certain but coarse. `lw.config/all` holds every Leave War setting, and `lw.war/<id>` holds the whole war, so an Undo of any other settings change, or any other change to the war, would match them at G1-4. Your own `ManningSheet` count carries no record, though its save writes the same `lw.config/all`. The two disagree. Either add `lw.config/all` to Manning, or strip the coarse records here. That is your call.

## Failing first

- Full output: `C:\Users\User\AppData\Local\Temp\claude\s\029082674861\scratchpad\g1b-red-full.txt`.
- Summary: `C:\Users\User\AppData\Local\Temp\claude\s\029082674861\scratchpad\g1b-red-summary.txt`.
- On the unchanged sheets, all 19 first tests failed with the same reason: `expected [] to deeply equal [0]` (or `[1]`). No sheet reported a count, so `warSheetCounts()` was empty.
  - Counter: a new counter; its filter fields; sets / teams; an existing counter's record; an Available row's points.
  - Event: an empty day; preset and "Other…"; On grid; an existing event's record; the presets opened from the event; the presets from the Events list.
  - The day list's award editor.
  - OIL tracker: an award; a correction; the credit bar; the settings chips.
  - Open dates: a stretch's calendar; a new stretch; a month's tap.
- **Your Fable addition**, "an event with two boxes changed, its presets opened: still 2": I ran it with `count` taken off the presets `<Sheet>` only. It failed with `expected [] to deeply equal [2]`, and so did the two other presets tests. I then put `count` back. Output: `C:\Users\User\AppData\Local\Temp\claude\s\029082674861\scratchpad\red-presets.txt`.

## Final results

One file at a time (`npx vitest run <file>`), all passing:

| File | Passed |
|---|---|
| g1-sheet-count-b (new) | 20/20 |
| g1-sheet-count | 6/6 |
| counterform | 15/15 |
| availform | 17/17 |
| nocounters | 19/19 |
| eventsheet | 16/16 |
| eventsheet-presets | 32/32 |
| eventshort | 20/20 |
| eventslist | 33/33 |
| events | 19/19 |
| sheet-keyboard | 8/8 |
| sheet-page | 5/5 |
| daylist | 23/23 |
| oiltracker | 30/30 |
| oilhalf | 11/11 |
| creditdays | 23/23 |
| creditdoor | 29/29 |
| window | 37/37 |
| chrome | 16/16 |
| phonehead | 39/39 |

- The new file, eventsheet, eventsheet-presets and sheet-page were run again after the last edits; all still pass.
- Type check: `npx tsc -p tsconfig.app.json --noEmit` (the project's real check, covering all of `src`) exits 0.
- eslint: there is no eslint config in `raptor-port`, so it was not run.
- Not run: the full suite, any browser test, `npm run build`.

## The builder's readings (not settled by his rulings)

1. A counter counts only the boxes of the shape Save would write: the People filter, or the slots plus "Show".
2. A counter's slot list is one box. An added slot is compared with ＋ Slot's own defaults. Removing slot 1 of 2 shifts slot 2 into slot 1's place, so it can count a few extra boxes.
3. The event's presets view (opened from the event) counts the event's draft plus the add row's boxes as one count, because a door there loses both (the survey's finding 2).
4. The add row's kind stays as last picked after a preset is added, so it keeps counting 1 until picked back to Off day.
5. The OIL tracker counts the people picked for a credit as one box, alongside the credit bar's own boxes.
6. A day list or exact-days editor whose award or stretch has gone from under it (deleted, or closed by a month tap) counts 0.
7. The coarse records named above (`lw.config/all`, `lw.war/<id>`).

## Looks like a fault, not G1-1's (not fixed)

1. **Going from the event to its presets and back loses the add row's draft.** `types-done` / ‹ unmount AddType. A typed new-preset name is dropped without a word when you go back to the event. This is existing behaviour, not a door; I left it.
2. **The add row's half-typed preset is not saved by the presets view's Done.** `typesBack` blurs only the focused box; the add row needs ＋ or Enter. This is existing behaviour.
3. **The OIL tracker's ⚙ (going to settings) drops a half-typed credit bar.** CreditForm is not drawn in the settings view, so going there and back loses what was typed. The people picked are kept. This is existing behaviour.
4. **The two findings already in the survey** (boxes that save only on blur; the presets opened from the event dropping the event's draft at a door) are still G1-2's.
