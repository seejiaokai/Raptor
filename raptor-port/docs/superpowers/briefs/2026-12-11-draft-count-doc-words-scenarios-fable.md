# Fable's blind scenario design (chat 345, 11 Dec 26) — a fresh Fable 5.2 helper, read only, in the exported copy D:/raptor-work/345/scn-copy of eb6360188 (this branch's handoff block taken out); blind to Astra. Saved from its transcript unchanged.

Model: Fable 5.2 (claude-fable-5-2).

Read only; nothing built, run or written. No handoff block was pasted into my context or read. All paths below are under `D:/raptor-work/345/scn-copy/raptor-port/src/` unless said otherwise. Nothing here was run: every "predicted" is from reading the code and is for the walk to prove or disprove.

---

## PART 1 — Enumeration (★ = not on the host's list)

### The count — writers
- **Every history line** — `engine/editlog.ts` `keep` stamps `step` from `HOOKS.elogStep` (`state/changelines.ts elogStepNow`). A line kept by a command whose origin is neither the person's nor a folded app change, or kept in a LATER turn than its step (after a confirm sheet, an await), gets no `step`, so its Undo cannot take it out of the count. ★ (the per-action sweep, C6/C7)
- **The Undo / Redo line** — one call site only: `undo/timeline.ts` → `state/undo-wire.ts reversed` → `changelines.ts logReversed`. Top bar, board bar and keyboard all go through `ui/topstate.ts`. ★ `logReversed` writes NO line when it finds no day and the step is not roster / ledger / posting (`if (!sorted.length) … if (wrote)`), so such a step can never be marked undone.
- **The publish line** "Published — …" (`changelines.ts boundaryLines`) — the netting's cut-off. ★ A publish can itself be taken back by Undo; the cut-off does not look at that (Part 4, M1).
- **"Mark all as seen"** (`state/changes.ts markSeen`) — changes what is new to you.
- ★ **Admin → Data "Clear edit history…" / the sweep** — removes lines, so removes the kept room too.

### The count — renderers and doors
1. Edit Schedule week, day heading chip — `ui/html.ts dayStatHTML` (~1930). On the list.
2. View-only Sched day heading chip — same function. On the list.
3. Scheduler Board's heading chip (`ui/board.ts:498`, `.sb-pub`, also `dayStatHTML`). ★ if the host's "Board's day line" means item 4 only.
4. **Day details panel** (press the day's name or the ⓘ; `ui/html.ts dayInfoHTML` ~2875, drawn by `ui/Modals.tsx`) — its "N new / N changes" line and its own hidden room. ★ (the host names "the Board's day line"; this panel opens from the week pages too, for a member and an admin.)
5. Admin clock number on Edit Schedule — `ui/Shell.tsx` `weekNew()`; its hover words and screen-reader label carry the number too ★.
6. Changes window day-picker gold dots — `ChangesWindow.tsx:144 dayCounts()`. On the list.
7. OG tag on a puck — `changesmodel.ts ogSet` → `engine/publish.ts:1404`. On the list.
8. The kept room — `chgDayHasLines` (html.ts 1943 and 2902). On the list; ★ the Day details panel's copy.
9. ★ **Changes window's own numbers that still count raw lines**: the week subtitle "N changes this week", the tab counts, and the **phone's slim bar "History on · N changes"** (`ChangesWindow.tsx` ~183–186). After a change and its Undo the heading says nothing and this bar says "2 changes". By the ruling the lists keep both lines; whether these numbers should is unruled — record.
10. ★ **The member's door into the window.** A member's only way in is a day's chip (Shell.tsx comment, D171 (1)); the clock is admin-only and Edit-Schedule-only. With the chip now hidden on a net-zero day, a member (and an admin on View-only Sched) has no door to "the window still lists both lines" for that day, unless another day has a chip and they use the day picker. The Board's History button is the other door, on Edit Schedule's board only.
11. ★ History-mode dots and bubbles on places (`ui/histbubble.ts`) — still mark an undone place; a tap on an undone line jumps to a place now empty.
12. Published day "N pending" (+ gold dot) — unchanged path (`dayDelta`), but ★ a published day with nothing pending falls through to the same net count ("N new / N changes").
13. Version look / saved-plan look — guarded by `PV` in all three renderers (no chip, no room).

### The count — memo / who is looking
- ★ `changesmodel.ts memoKey` = next line number | line count | seen version | week | person. **No squadron in view.** The new room memo and the OG memo share the gap (Part 4, M2).

### The document note — writers
- `state/docs.ts docAdd` (four failure shapes: store never opened; store still opening; write refused; write silent for 3 s) and `docPick` (one pick, one note).
- `boot.ts:60` fallback `docWarning([])` — has **no live caller left**: the only other `docAdd` caller is the demo seed, which is quiet. (Negative, Part 3.)

### The document note — doors
- Inputs → an input's window, Document / Add button (`ui/InputWindow.tsx DocField`, the one `<input type=file multiple>` in the app). On the list. ★ the same window opened from the week and the board's "+ Add" (same component, different page behind the note).
- Leave War leave window: full rows and compact row (`leavewar/ui/ReqWords.tsx` 91 and 125). On the list. ★ the compact row's **read-only-documents** case: the pick still stores the file and can still raise the note, but no chip is added (line 91).
- ★ The chip's ✕ and the window's Cancel before a late note arrives (the note still comes for a file no longer attached).
- ★ The note being replaced by the next note ("Input added" on Save) inside its reading time.

### The document note — readers / consumers
- `ui/toast.ts` — grey "blocked" look, bold lead cut at the first colon; time on screen = 60 ms a character + 1.2 s, floor 4.2 s, **ceiling 12 s** ★ (the brief and logout.ts say "about 4.2–7 s"; the two-file note is about 170 characters ≈ 11 s).
- `ui/logout.ts reloadOnceRead` — sign-out's wait (top bar button and phone drawer both). On the list.
- ★ **The sign-in screen BEFORE the reload**: the session is ended first, so the note is read over the sign-in screen for its whole time, now with file names in it.
- ★ **The next person signing in during the wait**: `if (SESSION) return` — no reload at all, and a late note can arrive after their sign-in (Part 4, M5).
- `storage/savewait.ts` (Retry on a failed page, "Leave site?") — on the list. ★ Retry's reload does not wait for the note to be read.
- Demo seed's certificates at start-up — on the list.

---

## PART 2 — Ranked scenarios

Sizes: phone 402; desktop 1536 at 125%. "A" = an admin, "B" = a second admin, "M" = a member. Fresh world unless said. Day = a Monday not yet published, on the Edit Schedule week, unless said.

### The count

**C1 · Publish taken back by Undo, then a put-back by hand** (suspected fault, M1)
- Setup: A, Edit Schedule, desktop, Monday never changed.
- Action: drag Comet from the crew list onto Monday's SODB row → Publish day → press Undo once (the publish comes back; Monday is a draft again) → drag Comet off SODB back to the crew list by hand → make any redraw (start a drag and let go over the top bar).
- EXPECTED: no count on Monday's heading, Board heading or Day details (D3461, D118: a move put back counts nothing); window lists every line.
- Disproves: any "N changes". Predicted: "2 changes" (the put-on before the undone publish is no longer netted). Also record the count straight after the Undo of the publish (should be "1 change").

**C2 · Member has no way in once the count is nothing** (M3)
- Setup: B on Edit Schedule makes one drop on Monday and presses Undo; no other day of the week has any change. Then M signs in, View-only Sched, phone and desktop.
- Action: M looks at Monday's heading; tries every control on the heading, the Day details panel, the top bar.
- EXPECTED: no "N new", no gold dot (D3462). "The changes window still lists both lines" (D3462) and "every day's heading count stays the per-day way in, for everyone" (D171 (3)) — RECORD exactly how M can open the window for Monday; if there is no way, that is the finding.
- Disproves: M can never reach the two lines. Repeat for A on View-only Sched (no clock there).

**C3 · Someone else's change put back by ME by hand** (M4)
- Setup: B drags Comet onto Monday SODB. A signs in (does not mark seen).
- Action: A drags Comet off SODB by hand. Look at the heading, the clock number, the picker dot.
- EXPECTED: no count (D3461: a move put back by hand leaves the heading with no count; the day's net change is nothing). RECORD exactly what it says.
- Disproves / predicted: "1 new" in gold with a clock number 1, although "All changes" nets to nothing. Mirror case, **C3b**: A puts Comet on, B takes him off by hand, A looks → predicted "1 new" for A. This is an open reading (Part 2 foot, R1).

**C4 · Seen in between, then THEIR Undo — against seen in between, then their put-back by hand**
- Setup: B puts Comet on Monday SODB. A opens the window, "Mark all as seen". B (same page life) then (i) presses Undo; in a second world (ii) drags Comet off by hand.
- EXPECTED (ii): "1 new" for A (the plan's F3, "a change you have seen, then put back by someone else, is still new"). (i): RECORD — predicted no count and no dot, while the New tab lists the Undo line as NEW. The two ways of putting the same thing back give A different headings.
- Disproves consistency: (i) and (ii) differ. **C4b**: B change, B Undo, A marks all seen, B Redo → RECORD (predicted a quiet "1 change", no gold, no OG tag, though Comet now stands on a place A last saw empty).

**C5 · Every line-writing action, then Undo** (the missing-call-site sweep; M6)
- Setup: A, Edit Schedule board and week, desktop. A fresh draft day for each.
- Action, one at a time, each followed by Undo and a redraw: cancel a flying line with a reason; apply a day template; create a plan / switch plan; the day's OIL switch and one person's OIL toggle; Sort all sections; add then nothing else: Aircraft, Line, Wave, Note, Programme item, Duty row, Duty block, Sim row, AMT block, Ground item; delete one of each; hide a warning; type a time; type a callsign box; sign the day (if Undo takes it); "+ Add" an input from the board.
- EXPECTED: no count after each Undo (D3461); "1 change"/the action's own count after Redo.
- Disproves: any action whose Undo leaves "1 change" (its line has no step) or "2 changes" (its Undo line is not marked). RECORD the list of offenders.

**C6 · Inputs saved through a second sheet, then Undo**
- Setup: A, board "+ Add" on Unavailable: an Upchit (save-time summary sheet), a medical that clashes (clash sheet), a leave that raises the OIL ask.
- Action: confirm on the second sheet → note every day's count across the input's span → Undo.
- EXPECTED: no count on any day of the span (D3461).
- Disproves: a day keeps a count — the line was kept in a later turn than its step.

**C7 · The base case, both sizes**
- Setup: A, Edit Schedule; desktop, then phone board.
- Action: drop Comet on SODB ("1 change") → Undo → cancelled drag over the top bar → Redo → Undo → Redo.
- EXPECTED: none / none / "1 change" / none / "1 change" (D3461; plan's tests). Window "All changes" lists 2, then 3, 4, 5 lines (D338 (4)).
- Disproves: "2 changes" at any redraw; the window losing a line.

**C8 · Put back by hand, then Undo and Redo of the put-back**
- Action: drop Comet on SODB → drag him off by hand (none) → Undo (the put-back comes back: "1 change") → Undo (none) → Redo, Redo.
- EXPECTED: none, "1 change", none, "1 change", none (D3461, D118).
- Disproves: any other number.

**C9 · Mixed day**
- Action: three different drops on Monday → Undo the last → redraw. Then a fourth drop.
- EXPECTED: "2 changes", then "3 changes" (D3461's reading). The Redo is gone after the fourth.
- Disproves: 4, 5 or 3 after the Undo.

**C10 · A move across two days**
- Action: drag a man from Monday's row to Tuesday's (each day "1 change") → Undo. In a second pass, drag him back by hand instead.
- EXPECTED: both days none, clock none (D3461, D118; D109 one change on each day).
- Disproves: one day keeps a count.

**C11 · Swap and replace**
- Action: swap two men on Monday then swap them back by hand; drop Y onto a place holding X, then drop X back.
- EXPECTED: no count (D118).
- Disproves: 2 or 4. RECORD the count after the first swap (D109: 2).

**C12 · A time and a text box typed and typed back**
- Action: a wave's time 07:00 → 07:30 → 07:00; a note's words changed and typed back; a callsign box.
- EXPECTED: none for boxes with a place (plan step 2). An input's times typed back = 2 (known limit) — record only.
- Disproves: a schedule box counts 2.

**C13 · Someone else's change and Undo — every sign**
- Setup: B on Monday: one drop, Undo; on Tuesday: three drops, Undo one. A signs in; Edit Schedule, then the Board, phone and desktop.
- EXPECTED: Monday no "N new", no gold dot, no OG tag; Tuesday "2 new"; clock number 2; picker dot on Tuesday only (D3462 and its reading). Window, Monday, New to you: both lines listed NEW (by design). "Mark all as seen" → Tuesday "2 changes", clock none.
- Disproves: any gold on Monday; clock 4 or 5; "Mark all as seen" greyed while NEW lines show.

**C14 · Reload and sign-out / sign-in**
- Action: after C7's Undo: reload → look; sign out, sign in → look. After a Redo: reload → look. After a reload (Undo list empty), take the man off by hand.
- EXPECTED: none, none; "1 change"; none (D338: the history outlives a sign-out and a reload; saved `step`/`rv`/`steps`).
- Disproves: "2 changes" after a reload.

**C15 · Two tabs**
- Setup: A in two tabs, both on Edit Schedule.
- Action: tab 1 drop + Undo; look at tab 2 without reloading, then after any action there. Then tab 2 changes the same place and tab 1 presses Undo of an older step on it.
- EXPECTED: tab 2 never reads "2 changes" — RECORD when it catches up. A refused Undo writes no Undo line and the count stays (changelines.ts: "never on a refusal").
- Disproves: tab 2 shows 2; a refused Undo lowers the count.

**C16 · The kept room — phone**
- Setup: A, phone 402, week and board; Monday changed-and-undone, Tuesday never changed, Wednesday "1 change".
- Action: picture each heading; measure the first row's top before the drop, after it, after Undo, after Redo; tap where the room is; Tab through the heading.
- EXPECTED: nothing moves at Undo or Redo (the builder's reading; `e2e/board-undo-land.spec.ts`); the room takes no tap, no focus, no hover words, is not read aloud. RECORD whether Monday's heading is visibly taller than Tuesday's (a blank line) — "looks like nothing" is the claim.
- Disproves: a shift at Undo; a tap opening the window; a visible gap he would notice.

**C17 · The kept room — desktop, and widths**
- Action: the same at 1536/125% on the week, the board heading and Day details; also from "12 changes" and from "3 new" (gold) down to nothing.
- EXPECTED: heading's other parts (Templates, plan selector, Publish day) do not jump; RECORD any sideways move (the room is the width of "1 change" and a plain label, not a button).
- Disproves: Publish day moving under the pointer at an Undo.

**C18 · The publish boundary**
- Setup: draft Monday whose history nets to nothing (put on, taken off by hand).
- Action: Publish day → look at Edit Schedule, View-only Sched (issued face and Working draft), the Board. Then on the published day: one drop ("1 pending") → Undo; B makes a change on it and A looks.
- EXPECTED: "N pending" as on main today; gold dot when B's change is new (D338); pending 0 after the Undo. Right after publishing with nothing pending: RECORD exactly what the chip says (predicted "3 changes": on, off, Published).
- Disproves: "N pending" differing from main; a lost gold dot.

**C19 · A look at a version or a saved plan**
- Action: on a day with a count, a day with the room, and a published day: open a version look and a saved plan; leave it.
- EXPECTED: no count, no gold, no OG tag, no room in the look (html.ts `PV` guard; plan's P4); all back on leaving. RECORD any jump of the board on a phone when entering the look.
- Disproves: a count or tag in a look.

**C20 · OG tag**
- Setup: B, then A looking at week and board.
- Action/EXPECTED: B on + Undo → no tag. B on P1 then dragged to P2 → tag on P2 only. B on, off, on again → one tag, "1 new". B moves P1→P2, A marks seen, B drags back → tag on P1 and "1 new" (F3). B puts X on P1, A replaces X with Y → RECORD whether Y (A's own) wears the tag.
- Disproves: a tag on an empty-net place.

**C21 · Day details panel and Board heading agree with the chip**
- Action: at each stage of C7 and C13 open Day details (day name and ⓘ) from Edit Schedule, View-only and the Board.
- EXPECTED: the same words as the chip (dayInfoHTML's own rule, D118 "in a second place").
- Disproves: the panel says "2 changes" or differs.

**C22 · The window's own numbers and the phone bar**
- Action: after change + Undo, open the window from the clock; phone: press Hide.
- RECORD exactly: the week subtitle, both tab counts, the slim bar ("History on · 2 changes" predicted). EXPECTED only: both lines listed (D338).
- Disproves: a line missing. The numbers go to his look.

**C23 · History mode on an undone place**
- Action: window open on Edit Schedule after change + Undo; tap each of the two lines; hover the place.
- EXPECTED: no error, the day comes on screen — RECORD what the dot and bubble show on the now-empty place.

**C24 · Two squadrons, same line count** (M2)
- Setup: an admin with two squadrons, fresh world, same week.
- Action: in squadron 1 one drop on Monday; switch to squadron 2, one drop on Tuesday; switch back to 1; switch to 2.
- EXPECTED: each squadron shows its own day's "1 change" (as each history holds).
- Disproves: squadron 1 shows the count on Tuesday (stale memo). Also check the room and OG tag.

**C25 · Undo from another page and another week**
- Action: an input added on the Inputs page over Mon–Wed → Undo there → Edit Schedule. A Leave War leave → Undo on the Leave War → Edit Schedule. A drop in week 1, step to week 2, Undo.
- EXPECTED: none on every day touched; clock none; rooms only (D3461).
- Disproves: a day of the span keeps "1 change".

### The document note

**D1 · Next person signs in during the wait** (suspected, M5 — for the security read)
- Setup: document store made to hang (the earlier walk's HANG script); A on Inputs, new medical input.
- Action: attach `scan1.jpg` → within 1 s Sign out → at once sign in as M (under 2 s) → wait to second 4.
- EXPECTED: M never reads of A's file (D3459: "never… where the next person at that computer would read of a file not theirs").
- Disproves: the grey note appears in M's session; and RECORD that the page never reloaded (logout.ts stops when someone is signed in).

**D2 · Sign-out with the save unconfirmed — the plain case, both sizes**
- Setup: HANG; attach one file; Sign out at once (top bar; phone drawer).
- EXPECTED: the note "Couldn't save that document: it may be gone after a reload. Keep your own copy." comes, stays its normal time, then the page reloads to a sign-in screen with no note (D3459, D3463). No "Leave site?" box.
- RECORD: what is behind the note while it waits (the sign-in screen, before the reload), and the seconds from note to reload.
- Disproves: reload before the note can be read; the note on the fresh sign-in screen; no reload at all.

**D3 · The long note's wait**
- Setup: HANG; one pick of `scan1.jpg` + an over-8 MB `photo2.jpg`; Sign out at once.
- EXPECTED: "a few seconds" (D3459). RECORD the seconds — predicted about 11 (toast.ts allows up to 12), with two file names readable on the sign-in screen meanwhile.
- Disproves: much longer than a few seconds — put to him.

**D4 · One pick, lost + refused — store failed outright**
- Setup: FAIL script; Inputs window; pick `scan1.jpg` (small) + `photo2.jpg` (9 MB). Phone and desktop.
- EXPECTED: ONE grey note: "Couldn't save that document: scan1.jpg may be gone after a reload. Keep your own copy. · photo2.jpg is over 8 MB — attach a smaller photo or PDF" — warning first, each file named, not amber (D3463, D3457). RECORD the exact words and that it is fully readable at 402.
- Disproves: two notes; amber; refusal first; "your browser storage may be full" (D3458).

**D5 · The same pick when the warning comes late** (M7)
- Setup: HANG (3 s) and, separately, a write that is refused.
- Action: the same two files.
- EXPECTED: one grey note saying both (D3463). RECORD the sequence: predicted an amber "That file is over 8 MB…" (unnamed) at once, replaced within 3 s by the grey combined note.
- Disproves: the amber note alone; the refusal lost.

**D6 · Two and three lost files**
- Action (FAIL): pick two; pick three; pick two + one refused.
- EXPECTED: "…scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies." (D3463); three: RECORD ("a, b and c").
- Disproves: two notes; "copy".

**D7 · Two files with the same name** (M8)
- Action (FAIL): pick two files both named `image.jpg` (what an iPhone's camera roll often gives).
- EXPECTED: two lost files said once, "copies" (D3463). RECORD — predicted "it may be gone… Keep your own copy.", as if one.

**D8 · One lost file alone; a healthy store; a refusal alone**
- EXPECTED: alone, "it", no name (D3463); healthy, no note; over 8 MB alone, the amber "That file is over 8 MB — attach a smaller photo or PDF" as on main today; a non-photo (forced past the picker) "That file is not a photo or a PDF". Two refusals in one pick: RECORD (the second replaces the first).

**D9 · Leave War door — full rows, compact row, read-only documents**
- Action (FAIL, then HANG): D4's pick in the closed-day window (two labelled rows), the bid window's one row, and a leave whose documents cannot be changed.
- EXPECTED: the same one note (D3463); on a held request the file saves at once. Read-only: RECORD — predicted the note appears for a file that was never attached.

**D10 · The file removed, or the window cancelled, before the late note**
- Action (HANG): attach, press the chip's ✕ (or Cancel) within 1 s; wait.
- RECORD: whether the note still comes for a file no longer on the input. Unruled.

**D11 · The note replaced inside its time**
- Action (FAIL): attach, then Save within 2 s.
- RECORD: "Input added" replaces the warning? As on main today — but then the warning was not read.

**D12 · Sign-out when the warning was already up**
- Action (FAIL): attach (note up) → Sign out 1 s later.
- RECORD: note wiped at once and reload immediate (D3459 speaks of an unconfirmed save; this one is already told). Then an ordinary sign-out with nothing wrong: reload at once, both sizes (as on main today).
- Disproves: an ordinary sign-out now pausing seconds.

**D13 · Failed-page Retry while a document save waits**
- Action (HANG): attach; break a page's download; press Retry inside 3 s, and again just after the note appears.
- EXPECTED: no reload while the save waits (savewait.ts). RECORD whether Retry's reload wipes the note unread once it is up (Retry has no reading wait).

**D14 · Start-up with the store broken**
- Action: FAIL and HANG from the first load, fresh world and a stored world; sign in.
- EXPECTED: no document note on the first screen (docs.ts `quiet`); the seed's certificates open in the viewer this session.
- Disproves: "Couldn't save that document" to a person who attached nothing.

### Open readings the build had to take
- **R1 "put back by hand" — by whom?** Built: netted over everyone's lines for the plain count, but "new to you" is netted over the other people's lines alone. Case one side: B moves and B puts back → nothing. Other side: B moves and A puts back (C3), or A moves and B puts back (C3b) → "1 new".
- **R2 "made by someone else… leave no count" — seen in between?** By hand after seen → "1 new"; by Undo after seen → nothing (C4).
- **R3 "a day not yet published"** — a day published and then un-published by Undo (C1).
- **R4 "its normal time on screen, a few seconds"** — 4.2 s to 12 s by length (D3).
- **R5 "one grey note says both"** — when the warning is late, an amber refusal comes first (D5).
- **R6 "two lost files"** — two files of one name (D7).

---

## PART 3 — Explicit negatives

- **Other Undo call sites:** checked `globalUndo` / `globalRedo` — one caller (`ui/topstate.ts`) and one `reversed` hook. Nothing to design for a second Undo door (the Tracker's Undo is its own engine and writes no schedule line).
- **Readers of the count:** searched every use of `chgDayCounts`, `chgDayHasLines`, `weekNew`, `dayCounts`, `newToMe`, `linesFor`. Five readers plus the Day details panel; no export, bell, print or Leave War reader.
- **Step ids clashing across reloads or tabs:** the id carries the page life's own random part; an Undo reaches only its own page life. Nothing to design.
- **Undo → Redo → Undo marking, an abandoned Redo, a step on two far-apart days:** marks are a set by id, walked oldest first. Covered by C7/C10 only.
- **Other upload doors:** one file input in the whole app; no drag-and-drop or paste of a file. The Tracker's import is a different thing.
- **`boot.ts`'s fallback warning:** no production caller reaches it now (every attach goes through the one Document button; the seed is quiet). Nothing to walk beyond D14.
- **A file name carrying code:** the note is written as plain text (`textContent`), never as markup. Nothing to design.
- **Power Apps build:** has no sign-out (`logout.ts` returns at once). Change 3 does not apply there.
- **A scheduler who is not an admin; problems only in lines stored before the new fields:** excluded as briefed (D785, D56).
- **A published day's "N pending":** its count does not read the history at all; only C18's check that it did not move.

---

## PART 4 — Suspected missing call sites

- **M1 — the netting's cut-off ignores a publish that was undone.** `ui/changesmodel.ts netRows`: the `cut` loop reads every "Published — " line in the history, without the `undone` test the row filter two lines above applies. Steps: C1. Expected none; predicted "2 changes".
- **M2 — the memo key has no squadron.** `ui/changesmodel.ts memoKey` (and the `OG` memo, and the new `LINES` memo). `elogLoad` renumbers, so two squadrons with the same number of lines give the same key. Steps: C24.
- **M3 — no door for a member when the count is nothing.** `ui/html.ts` ~1941–1944: the room is an untouchable label; `Shell.tsx` gives the clock to admins on Edit Schedule only. Steps: C2.
- **M4 — "new to you" nets only other people's lines.** `changesmodel.ts netLines` (`fresh: netRows(…, isNew)`): my own put-back is left out, so their change still counts as new; and their put-back of my change counts as new. Steps: C3, C3b. May be intended (F3) — a reading for him.
- **M5 — a late warning is tied to the page's start-up, not to who is signed in.** `state/docs.ts docAdd fail()` checks only `boot === bootCount`; `ui/logout.ts reloadOnceRead` gives up when someone has signed in. Steps: D1.
- **M6 — a step with no day writes no Undo line, and a line kept outside its step's turn has no step.** `state/changelines.ts logReversed` (`!sorted.length` branch) and `elogStepNow` (`TURN_STEP` cleared at the next task). Steps: C5, C6.
- **M7 — the refusal is said at once, amber and unnamed, when nothing is lost yet.** `state/docs.ts docPick`, last lines (`else bare.forEach(m => say(m, 'warn'))`) — the late warning then replaces it. Steps: D5.
- **M8 — lost files are counted by name.** `docPick`: `lost.includes(rec.name)` and `names` as a set. Steps: D7.
- **M9 — the Leave War's read-only row stores the file and warns, but attaches nothing.** `leavewar/ui/ReqWords.tsx:91`. Steps: D9.
- **M10 — Retry's reload has no reading wait.** `ui/pageload.tsx` ~99–104 uses `saveWaiting()` only. Steps: D13.
- **M11 — the changes window's own counts and the phone bar count raw lines.** `ui/ChangesWindow.tsx` ~183–186, ~196. Steps: C22. Not clearly a fault under D338; for his look.
