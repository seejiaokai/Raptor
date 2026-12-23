Fable 5.2 (claude-fable-5-2), fresh reader in the fresh Opus seat, thinking level as the host set it (the brief names high). I read only the exported copy `D:/raptor-work/478/r/fable`, opened none of the `2026-12-19-spent-lines-step2-*` or `2026-12-19-sans-lines-*` files (none are in the copy), nothing else under `D:/raptor-work/`, and no other reader's report. Nothing changed, nothing committed, no helpers, no test suites run — the "true of the app" points below are from reading the source and the test titles, not from running them.

## Verdict

No live rule is lost outright and every "built" / "not built" claim on the five new lines (106-110) and in B13 holds against the source, tests and backlog. Six findings: one medium, five low. All are wording fixes to `.claude/rules/decisions/scheduler.md`; B13's corrected passage is right as it stands.

## What I checked and found sound

- **Built, as the lines now say:** the change line's words and when it is owed (`sansunfiled.ts sansTakeBack`, `notices.ts sansBackWords`; `sans-words-156.test.tsx` "D2391" A–E, "his own untick tells him nothing"); every SANS man gets the reminder, "Your SANS availability is needed." (D2394 2b tests); relight only for an unseen day, a seen day put back listed but read (`readOf`, `sans-reads-r3.test.tsx` D2560 block); the "hidden" sentence going (Q6 tests); flying seat or sim only, untimed counts, cancelled never, though an armed cancelled seat still strikes (`avail.ts daySansSeats`, `sans-planned-r5.test.ts`); standby lines never count, flying or not (`sans-standby-sim.test.ts` D2584 Q4); own filing deleted lights an unseen day (words-156 "a filing deleted brings into the line a day he never saw there: lit").
- **Not built, as the lines say:** no "told on his bell", "on the schedule on", "changed his SANS availability" or "deleted his SANS availability" anywhere in `src` outside a test comment; [SANS-INFO-LINE] and [SANS-SCHED-BELL] are open in `OUTSTANDING.md`.
- **Quoted words:** each built sentence is what `notices.ts` writes ("You were added" included); the unbuilt ones match D2590, D2751 and register row B1s.
- **"Someone else changes"** (line 106) is not a new rule: D1693 and D1710 say the one who made the change is told nothing, and the app does that (`if (pid === by) return`).
- **Demo-week gap** (line 107): matches question 8 of the 23 Nov page ("a demo week is saved only once someone opens or edits it"), his "Q8 leave".
- **The split of old line 108 into 108 and 109** loses no citation: all twelve numbers are still on one or both lines.
- **B13:** the corrected passage agrees with line 108, D2568, D2576, D2578, D2584 Q4 and the code. Dropping "and an armed seat ask it of" is right, since the armed seat is the one place that differs (cancelled rows). No other part of B13 still says a standby line counts.
- **Size:** the page is 138,691 bytes against a limit of 139,700.

## Findings

**1. Medium — line 107, "Within the same stretch of SANS" is a condition no full row states, and it is not quite what the app does.**
- Cause: D2560's row says the reminder relights "only for a day not in it when he last read it", with no exception. The phrase comes from the build (`sansunfiled.ts dueBase`: the reminder's id counts the change lines marked `ended`, so "the same posting made again is news"), a fix from the code reads. No ruling, archive row or backlog item records it; the page's own header (line 77) says readings are never stated there as his rule.
- It is also inexact: the reset happens only when a change line marked `ended` was written. A man who unticks and re-ticks himself, an archive and restore by hand, or an ended SANS with nothing read-and-standing or hidden writes no such line, so the reminder stays read across a new stretch.
- Failure: a chat rebuilding the reminder (the database step) or judging a walk reads this as his rule, resets reads at every new stretch, and either relights days he saw after his own re-tick or files the app's present behaviour as a fault. A chat asked "did he rule this?" answers yes.
- Fix: delete "Within the same stretch of SANS, " and start the sentence "Once read it lights again only for a day he has not seen in it." If the built exception should be on the page, say it as built, not as rule: "As built, after another person's change ends his SANS and it starts again, the reminder comes back unread."

**2. Low — line 108 narrows "a flying AVALON or BB needs nothing" to the reminder alone.**
- Cause: the old line ended "a flying AVALON or BB needs nothing" (D2578: "still needs no SANS availability"), which covered the crew list's strike and the warning too. The new line says only that it never counts for the reminder. The neighbour that covers strike and warning (line 113) says "Standby never strikes, warns or reminds him", and line 103 on the same page defines standing by as "an AVALON or BB line not flying".
- Failure: a chat working on a flying AVALON or BB row (the code already treats one as "a jet like an SC MAIN" for other checks) reads 103 + 113 as leaving a flying row outside "standby", and makes it strike or warn a SANS man with nothing filed. The app today does not (`avail.ts`: "never a standby line, flying or not"; `sans-standby-sim.test.ts` holds it), so a test would catch it, but the page no longer says it.
- Fix: end line 108 "…SC MAIN, SC SPARE, BB and AVALON need no SANS availability and never count, even a BB or AVALON that flies."

**3. Low — line 106, "affects a reminder he has read" is looser than the row's "or he had read the reminder".**
- Cause: D2391's row: "A line comes only when something he filed was hidden or he had read the reminder." The code follows that (`read` is whether the reminder standing before the change was one he had read). "Affects" is new wording no row uses.
- Failure: his date moved earlier with nothing hidden — the reminder he read stands with the same days, still read (words-156 "D, his date moved earlier, the reminder read: the title alone, and the live reminder stays"; "his date moving, by itself, is no news"). A chat reading "affects" may judge the title-alone line "Your SANS date moved to Wed 15 Jul. · Saber" a fault, or leave it out of a rebuild, because the reminder was not changed.
- Fix: "…his bell tells him only if the change hides a filing or he had read the reminder." The app's two exceptions (same date kept; a tick taken off beside a posting that stands) are in B13 and need not come onto the page.

**4. Low — line 110, "tells only the other schedulers" adds an "only" the rows do not have.**
- Cause: D2751: "a scheduler's delete tells the other schedulers, naming who did it"; question 4: "none to the one who pressed Delete". The old line said "tells the others". "Only" can now be read as "and not the SANS man".
- Failure: the chat building [SANS-SCHED-BELL] takes it that Ranger is not to be told when Saber deletes his filing, and suppresses the existing "Deleted" line to the people in the input (register B1), which D2588's row notes is what tells him today.
- Fix: "A scheduler's delete names who did it and tells the other schedulers, never the one who pressed Delete."

**5. Low — the name "the SANS reminder" is gone from the lines that define it.**
- Cause: old lines 107 and 108 both began "The SANS reminder". New 107 says "the reminder", 108 "A SANS man's availability reminder on his bell", 106 "A reminder no longer due". Yet lines 494 ("the SANS reminder: below") and 499, `people-accounts.md` 117 and 127, `leave-war.md` 129 and the full rows' last cells ("the SANS reminder's line", "the SANS reminder's flying-and-sims line") all still point by that name.
- Failure: a chat sent by one of those pointers runs `grep "SANS reminder" .claude/rules/decisions/scheduler.md` and now gets only the two take-back lines, not the rule. Before the change the same search returned 107 and 108. Line 107 also no longer says "bell" at all.
- Fix: 107 "Every SANS man planned with nothing filed gets the SANS reminder on his bell (…)"; 108 "The SANS reminder — his availability reminder on his bell — counts a day only if…"; 106 "The SANS reminder, once no longer due, simply goes…".

**6. Low — line 109, "the standby crew list" names a list the app does not have and may be read as leaving out SC MAIN.**
- Cause: the note is the crew list's note on four kinds of line (D2584 Q4: SC MAIN, SC SPARE, BB, AVALON). Line 103 defines "only standing by" without SC MAIN.
- Failure: the chat building [SANS-INFO-LINE] gives the "SANS — told on his bell" note to SC SPARE, BB and AVALON seats and not SC MAIN, or looks for a separate list.
- Fix: open "The separate bell line for a SANS man's other planned events and the crew list's note on SC MAIN, SC SPARE, BB and AVALON are not built yet." and close "Only once his bell has told him does the crew list say "SANS — told on his bell" there."

## Outside the two changed passages — for the host's call, not findings against this change

- **The full rows still say "not built" of what the page now says is built.** D2391, D2394 and D2390 carry "**NOT BUILT** — OUTSTANDING [FABLE-READ-FAULTS] (x)" in their last cell; D2560, D2564, D2565 and D2578 say "not built" in the rule sentence. The page tells a chat to open the row before acting on a detail, so the fault this job corrects is still one step away. A dated "BUILT 22–25 Nov 26" mark in each last cell (as D1710's row carries) would close it without rewording any row.
- **B13 still calls "a seat or box with no times typed yet still counts" "the builder's reading, told to the host"**, though D2568 (his "both as recommended", now in B13's ruling cell) made it his ruling. A chat could put a settled point back to him. Adding "— his ruling since D2568" would fit the scope "history left as it is".
- **Line 123** (untouched) quotes D2341's sentence "Your SANS availability for Sat 18 Jul is hidden while you're not SANS that day." as what the take-back tells him. Since D2391 the app writes the A–E words on every fresh line and the permissions check refuses one without them; that older sentence shows only on a stored line from before. It sits just outside the 98-121 range the brief named.
- **Line 107's "A "hidden" sentence goes once untrue"** still sits in the reminder's line, though the sentence belongs to the change line of 106. It was so before the change; moving it to 106 with D2394 cited there would read better alone.

## Files

- `D:/raptor-work/478/r/fable/.claude/rules/decisions/scheduler.md` (lines 106-110; neighbours 103, 113, 123, 494, 499)
- `D:/raptor-work/478/r/fable/raptor-port/docs/notifications-register.md` (rows B13, B1s)
- `D:/raptor-work/478/r/fable/.claude/decisions-full/scheduler.md` (rows D2391, D2394, D2560, D2564, D2565, D2566, D2568, D2576, D2577, D2578, D2584, D2588–D2590, D2751, D1693, D1699, D1710)
- `D:/raptor-work/478/r/fable/raptor-port/src/leavewar/sansunfiled.ts`, `src/state/notices.ts`, `src/engine/avail.ts`, and the six tests the brief names
- `D:/raptor-work/478/r/fable/raptor-port/docs/superpowers/briefs/2026-11-23-sans-questions-fable.md` (question 8 only)
