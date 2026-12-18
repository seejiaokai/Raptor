# [DRAFT-COUNT-AFTER-UNDO] — the day's count from the net change (plan, 11 Dec 26, chat 343)

Backlog item: `OUTSTANDING.md` [DRAFT-COUNT-AFTER-UNDO]. Rulings: D3461 (a change and its Undo, or a move put back by
hand, leave a day not yet published with no count; the changes window still lists both lines — D338), D3462 (the same
when someone else made them: no "N new", no gold dot), D118 and D170 (a move counts one, a thing put back nothing).
Nothing new on screen. Diagnosis: `HANDOFF.md`, the CHAT 341 block.

## Why it reads "2 changes" today

The day chip (`src/ui/changesmodel.ts` `chgDayCounts` → `dayCounts` → `linesFor`) counts the day's history LINES.
An Undo writes its own line (`src/state/changelines.ts` `logReversed` — no key, `sect: 'day'`, words "Undo — …") and
nothing links it to the lines it took back; the restore itself writes no place line. A move put back by hand writes a
second move line. So a change + its Undo = 2, a move + its put-back = 2.

## The fix

### 1. The stored link (the one part that adds to the saved history — checked by a fresh Fable before it is built)

- Every Undo / Redo line records which lines its step wrote: two new optional fields on the stored row
  `settings/elog:<lineId>`: `rv: 'undo' | 'redo'` and `of: string[]` (the step's own lines' `lineId`s; may be empty).
- Where the ids come from: a line is kept inside its command's latched effects (`engine/editlog.ts` `push` → `keep`,
  run at the command's phase 8/9, `activeEnvelope()` set, its `seq` final). A new hook `HOOKS.elogKept(lineId)` is called
  from `keep`; the state layer files the id under `activeEnvelope().seq` in a bounded in-memory map (500 commands, the
  `LINE_UNIT` pattern beside it). Never stored, never read after a reload — an Undo reaches only this page life's steps.
- `logReversed(entry, dir)` gathers the ids of `entry.seq` and of every projection child folded into it (the
  timeline's `rootOfSeq` — a new read-only export `stepSeqs(entry)`), and writes them on each Undo / Redo line it writes
  (one per run of days — every one carries the full list).
- `elogLoad` reads both fields back (`rv` only 'undo'/'redo'; `of` only strings); `docs/data-schema.md` §Edit log and
  its EditLog table row gain the two columns.
- Not stored: anything about the count. The count is worked out from the lines every time.

### 2. The count (no stored part)

A new `netLinesFor(dates, isNew)` beside `linesFor`, read by every COUNT (never by the window's lists):
1. Walk the whole history oldest first: an `rv: 'undo'` line marks each id in its `of` undone; an `rv: 'redo'` line
   unmarks them. (Over the whole history, not one day: an Undo is filed on the step's days, but marking is by id.)
2. Drop the Undo / Redo lines that carry `rv` (counted nothing — the step they reverse is counted, or not, by step 1),
   and every line currently marked undone.
3. Of the place lines left on the day (a line with a key), group by key: a place whose first `from` equals its last
   `to` (compared as `elogVal` reads them, so a man stored by id or callsign is one man) had no net change — all its
   rows drop out (a move put back by hand, a time typed and typed back).
4. Pair what is left as `linesFor` does today (a man off one place and on another, neighbours, same person, same day =
   one move) and count lines. A line is new to you if any row left in it is (D3462: someone else's change and its Undo
   leave no "N new", no gold dot).
- Read by: `dayCounts` (the week's day chip, the Board's day line, the changes window's day-picker gold dots),
  `weekNew` (the admin's clock number), `ogSet` (the OG tag on pucks — a change undone or put back leaves no tag).
- Unchanged: `linesFor` and every list in the changes window (every line still listed — D338 (4)); a published day's
  "N pending" (its count is `dayDelta` against the issued version, not the history).
- Lines kept before the fields existed (demo data only, D56): an Undo line with no `rv` counts as today.

### Not chosen

- Reading each place's live value against the first `from`: covers men on places but not times, words, rows added,
  nor an Undo of those.
- Linking by timestamps or words: an Undo's words are its step's label, not its lines.

### Known limits, said plainly

- A line no command claims (kept through the door, `elog.line`) has no step seq — its step's Undo cannot name it, and it
  counts as today. Which edits do that: a toggle's line written after its own command.
- A man moved A → B → C on one day by two drags counts 2 (B's rows net to nothing; A-off and C-on are not neighbours
  so they do not pair). Today it also counts 2.
- An admin's history sweep that deletes an Undo line but keeps the change it took back makes the change count again.

## Tests that fail first (each names D3461 / D3462)

- A drop, its Undo, a redraw → no count (`src/state/corelines-sched-day.test.ts` drives `applyDrop` and `globalUndo`).
- Undo then Redo → "1 change".
- A drag put back by hand → no count.
- A mixed day (three changes, one undone) → "2 changes".
- Someone else's change and its Undo → no "N new", no gold dot.
- The window still lists both lines.
- A published day's "N pending" unchanged; the Board's day line the same as the chip.
- The two fields survive a save and a reload (`elogLoad`).

## As built, after the fresh Fable read (11 Dec 26 — `docs/superpowers/briefs/2026-12-11-draft-count-plan-fable-read.md`)

- **Stored (Fable's simpler shape, replacing §1's in-memory id map):** every line kept inside a step carries `step`
  (`elogStepId` — `<page>.s<seq>`); an Undo / Redo line carries `rv` and `steps` (the step and its folded children,
  `undo/timeline.ts stepSeqs`). No in-memory map, so F4 (a forgotten step) cannot happen.
- **F1 (lines kept just after their step — a cancel's reason, a day template, OIL switches):** a line kept through the
  `elog.line` door belongs to the person's last step of the same turn (`state/changelines.ts elogStepNow`, `TURN_STEP`,
  cleared at the next task). Proved by a test that fails with it switched off (a cancelled item and its Undo).
- **F2:** a place is netted only after the day's newest publish line; a published day's gold dot stands.
- **F3:** "new to you" is the net change over the lines new to you alone; `all` over every line.
- **A place that changed is ONE change**, first `from` to last `to` (a man put on, moved off and dragged back on counts
  one) — needed by the drag-back test.
- **The count's room is kept** (found by GitHub's run of c0a7e91fa, `e2e/board-undo-land.spec.ts`, 7 phone cases): on a
  phone the chip sits on a line of its own, so a count going back to nothing at an Undo moved the board 26 px. A day
  that holds any history line keeps the chip's room, unseen and untouchable (`chgDayHasLines`; `ui/html.ts` the day
  head and the board's day line) — a day that never changed looks as before. Red without it on his PC (7 failed), green
  with it (36 passed). For the walk: check the kept room looks like nothing on the phone and the desktop.
- Known limits kept (Fable's list): a man moved A → B → C by two drags counts 2; a row added then deleted counts 2;
  keyless lines (an input's times, a Quals detail) are not netted; a people-only step on two squadrons' men leaves the
  other squadron's line counted; an admin's sweep that deletes an Undo line but keeps its change makes it count again.
  By design (D3462's reading): the window's New tab may still list two NEW lines while the chip and clock show nothing.

## Then

The bug check by `docs/bug-check-checklist.md`: roll-call (week day chip, Board day line, admin clock number, OG tag,
the window's day-picker dots), a WALK of Edit Schedule and the Board (scenarios by Astra and a fresh Fable, blind), the
reads.
