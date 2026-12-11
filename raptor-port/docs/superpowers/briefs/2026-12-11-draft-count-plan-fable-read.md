# [DRAFT-COUNT-AFTER-UNDO] plan — a fresh Fable reader (11 Dec 26, chat 343), saved from its hand-back unedited

## Plan read: [DRAFT-COUNT-AFTER-UNDO] — sound in shape, four things to fix before building

Read only, nothing changed. Repo `C:/Users/User/projects/Raptor-trial329`, paths below under `raptor-port/src/`. Nothing was run; every finding is from reading the code.

### Findings, worst first

**F1. Several everyday steps write their line AFTER their command, so their Undo names nothing.**
- **Sequence:** on a day not yet published, cancel a flying line (CX with a reason), then press Undo. The chip reads "1 change"; the rulings want none.
- **Cause:** `ui/board.ts` `cxCommit` calls `afterSchedMutate()` first and `logAction` after. The line is held, no command adopts it, and `flushHeld` sends it through the `elog.line` door, where `activeEnvelope().seq` is -1. The Undo line gets `of: []`, so the CX line still counts.
- **Same shape:** day template applied (`board.ts` ~1835), the OIL day switch and per-person OIL toggles (`act()`, ~959, 1500, 1572), plan switch (~1893), `interactions.ts` ~1792.
- **The plan's "known limit" understates this.** It is not a rare toggle.
- **Fix:** log before the save at each site (the pattern `board.ts` already states at ~883). As a backstop, file a door-flushed line under the last user step finalized in the same turn. Add a test that walks each line-writing board action and fails on any line kept with no step.

**F2. Netting a place across a publish loses the gold dot on a published day.**
- **Sequence:** A puts X on P1, the day is published, B takes X off P1. Today the chip reads "1 pending" with a gold dot. Under step 3, P1's first `from` (—) equals its last `to` (—), both rows drop and `fresh` is 0, so the dot goes, in the window's day picker too. D338 (2) requires the dot.
- **Cause:** `html.ts` ~1932 takes the dot from `chgDayCounts(di).fresh` on published days as well.
- **Fix:** step 3 nets only rows after the day's newest "Published —" line, or is skipped on published days. Add a test.
- **Also unstated in the plan:** a published day with 0 pending falls through to "N new / N changes" from the same count (`html.ts` 1937–1940), so it changes too (for the better). Say so and test it.

**F3. Netting across the viewer's own "seen" point hides a real change. This needs his reading or a rule change.**
- **Sequence:** B moves X from P1 to P2; I mark all as seen; B later drags X back. The plan gives no "1 new", no dot and no OG tag, though the schedule differs from what I last saw (D170).
- **Why it matters:** D3462 covers a change and its put-back that I never saw in between, not this.
- **Fix:** work out `fresh` and `ogSet` by netting only the rows new to me (my seen position as the baseline). Keep `all` netted over everything. Otherwise put the case to him as a reading.

**F4. The 500-command map can forget a step Undo can still reach.**
- **Cause:** `timeline.ts` `entries` is never trimmed, and `logReversed` would read the map again at every Undo and Redo.
- **Effect:** an evicted step gets `of: []`; its Undo line is dropped from the count but its change still counts.
- **Fix:** copy the ids onto the `UndoEntry` at its first Undo, and clear the map at `endUndoSession` instead of a count cap.
- **Also:** skip `seq < 0` in the hook (door lines, and a no-op command that adopted a held line). Call the hook even when `u !== UNIT`, since `keep` only pushes to `ELOG.rows` for the unit in view.

### Smaller points for the builder
- Marks must be a set by id, not a counter: a step on two non-adjacent days writes two Undo lines, each with the full list.
- Group step 3 by date and key, filtered to the dates first. Note keys and positional keys repeat across weeks (`onLoadedDay`'s comment).
- Treat `''` and `'—'` as the same empty value in the comparison.
- Do the mark pass once per memo, not once per day.
- `LineAt` and `logAction` must pass `rv` and `of` through; `rowValue` then saves them unasked.
- `_resetCommandEngine` resets the sequence to 0, so tests must clear the id map (`LINE_UNIT` has the same latent problem).
- Add to "Known limits":
  - a row added then deleted by hand counts 2;
  - an input's times or a Quals detail typed back counts 2 (keyless lines are not netted);
  - two edits to one box count 2 until typed back to the start;
  - a people-only step on men of two squadrons leaves the other squadron's line counted, since its Undo is filed in one.

### A simpler thing to store (worth weighing, not blocking)
- **What:** stamp every line with its step id (`<page>.<seq>`, one short string, taken in `keep`), and have the Undo / Redo line carry `rv` plus the step ids (root and folded children, usually one).
- **Gains:** no in-memory id map, so F4 goes away; a bounded field instead of a list that can run to hundreds of ids, repeated on every run of days; a plain column filter on Dataverse instead of a JSON list.
- **Cost:** one field on every line.
- **Unchanged:** door lines (F1) are the same problem either way.
- The plan's version is workable, with precedent in `iids`, `days` and `seen.extra`, as long as `lineId` stays a stored key at the database step.

### Checked and found sound
- **The key:** `activeEnvelope().seq` at keep is final and equals the undo entry's `seq`. Lines kept in the reducer or adopted from held run at phase 8 after `finalize`. `changeLinesFor` lines defer during delivery and run in the second `releaseLatch`, same envelope. A joined child shares the envelope. A projection child's lines sit under its own seq, reached through `rootOfSeq`.
- **The Undo line's own id** files under the restore's seq, never the step's; `changeLinesFor` skips restores.
- **Undo → Redo → Undo** marks, unmarks, marks.
- **An abandoned redo tail** stays marked, which is right.
- **Own steps come off newest first**, and another person's later change on the same day record blocks, so a place's from/to chain stays consistent once undone lines drop.
- **Reload, sign-out, unit switch:** marks rebuild from stored lines; `endUndoSession` clears entries, so no stale lookups.
- **The 2,000 cap** removes the change before its Undo, harmlessly.
- **The history sweep** is as the plan says.
- **The write guard** (`perms.ts` `elogWriteProblem`) judges only `u`, so the new fields pass.
- **Counts that come out right** (given F1's fix): drop + Undo 0; Undo then Redo 1; drag put back 0; three changes with one undone 2; someone else's change and Undo, nothing and no dot; A→B→A 0; time typed back 0; a two-day step 0 on both days; "N pending" unchanged.
- **Readers:** the five named are all there are (`html.ts` 1930 and 2871, `Shell.tsx` `weekNew`, `ChangesWindow.tsx` `dayCounts`, `publish.ts` 1404 through `HOOKS.newToMe`).
- **Brief the walk on one by-design gap:** the window's New tab and "Mark all as seen" can still show 2 NEW lines while the chip and the clock show nothing (D3462's reading). History-mode dots and bubbles still mark an undone place.
