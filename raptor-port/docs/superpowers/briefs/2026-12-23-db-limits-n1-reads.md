# N1's draft design: its reads — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**Never give this page to a blind reader.** The design: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-n1-design.md`.

**First read, on version 1:** a fresh Opus, blind: "sound with corrections". The host checked its claims about the code (T2, T3, T4) and found them true. The designer answered each finding and wrote version 2. **Second read, open:** Astra, from 27 Dec, on version 2, with the same brief.

---

# The designer's answers

Each was judged against the code and Microsoft's pages, 23 Dec 26. Nothing was run.

- **N1, agree.** Round b now has its own expected result for each way. For way 3: L is refused whole, never shown, then lands with a higher number. That a long save keeps losing is reported as a cost.
- **N2, agree.** The rule is now "no two different saves carry the same position".
- **N3, agree.** The sending order is planted in `talon_pos` in round a and must be caught. A database that is right by itself is a finding and voids nothing. Added by me: way 1 is still never chosen, as Microsoft's pages promise no such order.
- **N4, agree.** One clock, fixed in §1: from the first request a save needs to its final good reply, with the count's reading, refusals and retries inside.
- **N5, agree.** Both ways do the burst of ten at the end of step 1 and the way is chosen there, in a written order. Added: no switching later; a miss at full size is "slower, tell him".
- **N6, in part.** The fault is real. Not "the highest number among rows sharing the save's id", which needs every row of a save read together. Plainer: the history row is written last, its number is the save's position, and a bookmark is always a position. Each row then compares rightly by itself. Tested with saves of three versions.
- **N7, agree.** S landing first with the lower number in round c is not valid and is repeated.
- **N8, agree.** L's filler, version and history rows hang on a day S never touches or links to. The text says c, set beside a, proves the queue, and b does not.
- **N9, in part.** The fix is taken: row ids chosen before sending, and the save's own row read before any new try. Not the way of testing it: no dropped reply is needed. Round e sends the same group twice while the first is still running, which is the harder case and needs no new part.
- **N10, in part.** The real replies are recorded in step 0. But no code is read at all to decide: every unclear or refused save is settled by reading the save's own row. One rule instead of two.
- **T1, agree.** Text, 40, `{SEQNUM:10}`, compared as a number, one count for each table.
- **T2, agree.** Checked in `cleanIds`. Fingerprints and ids are written in a form that is not hex; the guard is not loosened.
- **T3, agree.** All four gaps checked in the code and added to §9. Bookmark and filler rows now have a day.
- **T4, agree.** Checked in `readAll`: also around every change, not only after creates. N1's rows are checked by their own ids, which the app picks, and only after a block, never between timed saves.
- **T5, agree.** Step 8 ends with every N1 row removed and counted at zero, before G1.
- **T6, refused as asked; the need is met more plainly.** No new column. Every N1 title starts "n1 " and the run's number, the committed scan already finds rows by the start of the title, and the record of made rows holds every id. So `talon_run` is gone from the other two tables as well.
- **M1, agree.** A growth mark is added: the plain saves and the plain opening, full against empty and cleared, at most 0.1 s in the middle. To pay for it, the empty state now times the plain arms only.
- **M2, agree.** Step 8 pretends the date is Monday 5 Oct 2026 in the made-up weeks: weeks one to three go, about 5,100 versions for each shape. "For each record" is added. The other versions then go, which gives a truly cleared state.
- **M3, agree.** The order is balanced for neighbours too. Four arms at a time, not six, so a sitting is 32 blocks.
- **M4, agree.** All fixed in §1: the guard's clock, sittings pooled, the middle of the differences, one rerun, and when the slow end is "not shown" (plain arms more than 0.25 s apart there, or fewer than 60 saves).
- **M5, agree.** The opening asks for every version after the bookmark, my own included, with who made it. Its time is reported as "at least this long".
- **M6, in part.** Two room readings, not four; a third only if a day is free. The last useful start is then about 3 Jan, not 2 Jan. The text also says this leaves no days for the other 13 tries.
- **M7, agree.** Page opened: large values are cut to about 5 KB in the log. Now "about 400 MB a year at most" for whole versions.
- **R1, agree.** "Fails" is kept for the number, the rebuild and a half-landed group. A missed time mark is "slower, tell him", and what follows is his.
- **R2, agree.** Question 2 now shows all four waits in one recommendation.
- **R3, agree.** A verdict is added: "the database can do it; the app not shown".
- **L1, agree.** The least set keeps a small step 8 for boxes and drops whole versions altogether. It says what stays "not shown": the slow end, the burst with full tables, and whole versions.
- **Remark, seeding before G1's rate: agree.** Step 0 measures the rate on one group of 100.
- **Remark, a and b together: agree.** One line in §4.

**Found while mending, not in the read:** the "late row" rule covered every read of the trial. Plain saves do not take the queue, so they could have failed a good way. It now covers numbered saves only, with a test.

**What pays for the additions:** saves with versions are no longer timed on empty tables, the opening has three arms instead of four, and steps 1 and 7 share the bursts. In all about 4¾ hours without the app (5 before), 6¾ with it (7 before), 2½ for the least set. All guesses.

---

# The report, whole

**VERDICT: sound with corrections. Do not build from it, or make the tables, until the "serious" ones are in.**
The core holds: a queue row or checked count, and proof only by what a reader saw. But some rules would fail a good way, void a good database, or pass a mark that cannot fail.

I read the code and Microsoft's pages and ran nothing. Cases marked (reasoned) follow from those pages and were not seen live.

## 1. The number (§4)

**N1. Serious. Round b cannot come out as written for way 3.**
- Case (reasoned): L reads 41 and leaves. S reads 41, lands, and makes it 42. L reaches the queue row with the old mark and is refused whole. The table expects "L lands last with the higher number", so all 10 rounds go wrong and way 3 falsely fails.
- Fix, round b: "Ways 2 and 3 … L must hold the higher number" -> "Way 2: L lands last and holds the higher number. Way 3: L is refused whole, nothing of it is ever shown, it reads the count again and lands with a higher number than S."
- Report this too: under way 3 a long save keeps losing to short ones.

**N2. Serious. "No number is given twice, across all rows" fails way 3 every time.**
- Case: §4 puts 42 "on its rows", so one save's history row and version row both carry 42.
- Fix: "no number is given twice, across all rows" -> "no two different saves (`talon_save`) carry the same number".

**N3. Serious. If way 1 never shows a wrong order, everything is void, even if the database is right.**
- Case: the database numbers at landing after all. Way 1 is then always right, and the rule marks ways 2 and 3 "not shown". The best result becomes a dead end.
- Fix: plant a wrong order that does not depend on the database. In round a the app writes 1 on L and 2 on S in `talon_pos` as they are sent. S lands first, so the checker must flag it.
- "way 1 was caught at least once. If never … 'not shown'" -> "the planted send-order number was caught in round a. If way 1's own number is never wrong, report that as a finding. It voids nothing."

**N4. Serious. Way 3's added wait is measured too low.**
- Case: §3's clock starts when "the save leaves". Way 3 must first read the count, and after a refusal read and send again. None of that is inside the clock.
- Fix: for numbered arms the clock runs from the press (before the count is read) to the final good reply, retries included. Show the read and the retries as separate figures as well.

**N5. Serious. The way is chosen before the test that decides it.**
- Case: §3 says "numbered" uses the way that "did best in step 1". §4 says way 3 is taken "if its burst passes", and the burst is step 7. If way 3 fails there, the numbered times of steps 2, 4, 5 and 7 belong to a way nobody will use.
- Fix: run the burst of ten for both ways at the end of step 1, and choose there by §4's written order. Delete "did best".

**N6. Serious for the draft count. Way 2 numbers rows, not saves.**
- Case: the history row gets 101 and the version row of the same save gets 100. Saber's bookmark is 100. The history line then reads as new although she marked that save seen. The draft-count design (§5.1) wants one number on every row of a save.
- An auto number also counts per column, so `talon_item` and `talon_event` would run two unrelated counts.
- Fix: for way 2, define a save's position as the highest number among rows sharing `talon_save`, and test it with a save of several versions. Or say plainly that way 2 does not give one number per save.

**N7. Medium. Round c can call a right order wrong.**
- Case: L is a big request and is slow to be unpacked. S reaches the queue row first, lands first and holds the lower number. That is correct. But "No read may ever show S without L" makes it a failure.
- Fix: add "if S lands first with the lower number, the round is not valid (L had not taken the queue) and is repeated".

**N8. Medium. The wait in round c could come from another row, and round a could be blocked.**
- Case: today's code hangs every item and event row on one fixture day (`create()` in `limits-acting.mjs`). If S changes the day L's rows hang from, S may wait for that day, not the queue. Way 1 is then never caught, and way 2 "waits" for the wrong reason (reasoned).
- Fix: "a filler row of its own" -> "a filler row, history row and version row hung on a day that S never touches or links to".
- Round b proves nothing about the queue: L's version row is written last anyway. Only c, set beside a, proves it. Say so.

**N9. Medium. A lost reply is only a stand-in test (test 9), with no rule for how.**
- Way 3 holds only if the app re-sends with the **same** old mark, and on a refusal looks for its own `talon_save` before taking a new number.
- Case: the save landed as 42 and the reply was lost. The app reads 42, thinks someone else landed, and saves again as 43.
- Way 2 has no guard at all. If the first save is still running, a read shows nothing, the app re-sends, and both land.
- Fix: the app chooses the version row's id from the save's id, created only if absent, so a repeat is refused whole. Add one live lost-reply round for each way.

**N10. Small. 412 may not carry a usable code.** Microsoft's conditional-operations page shows an **empty** code for both the stale mark and the duplicate; only the words differ. §9 "it must read the error's own code" -> "record the real reply for each first; if the code is empty, decide by reading the queue row and the save's own id".

**Settled in its favour:**
- Changing the queue row should make the next save wait. "Scalable Customization Design: Database Transactions" says an update takes a write lock, held until the whole transaction ends.
- Order inside a group is kept ("Execute batch operations"; "Execute messages in a single database transaction").
- SQL Server's `rowversion` page puts the number at each insert or update: the start of the row, not the group or the landing.
- So Apart item 2 can read "documented; step 1 confirms it".
- The evidence rule (S's reply in, one read shows S and not L) is sound.

## 2. The tables (§2)

**T1. Serious, because the tables are made once. `talon_serial` has no format.**
- An auto number is a **text** column and starts at 1000 by default ("Create autonumber columns"). With a four-digit format, "10000" sorts before "9999". N1 seeds about 17,000 rows, so it crosses that line and shows a false wrong order.
- Fix: "the database's own auto number" -> "text, 40, format `{SEQNUM:10}`, nothing else in it; compared as a number; one separate count per table".

**T2. Serious for the build. The guard refuses the fingerprints and ids as they would naturally be written.**
- `cleanIds` in `limits-guard.mjs` stops any 32 hex characters in a row that are not an approved id (`UNKNOWN_ID`). A normal digest in `talon_digest`, or a fresh id in `talon_save` or `talon_stamp`, is stopped.
- Fix: write them in a form that is not hex. Do not loosen the guard.

**T3. Medium. §9's list of missing code is short.** Also needed:
- `pageData` writes only title, contents, the day link and owner, so none of the new columns can be sent;
- `practiceRecord` refuses a row without contents, so "ask which versions … without their contents" fails;
- it also refuses an item or event row with no day, so bookmark and filler rows need one;
- the `lengths` read covers text columns only, so a long-text size cannot be checked; it needs its own reviewed read in `limits-shapes.mjs`.

**T4. Serious for time. The guard reads a whole table after each save that creates rows.**
- `limits-guard.mjs` (`readAll`) reads every row, all columns, to find the new ones, and again around each change. At five weeks of whole versions that is roughly 70–80 MB per save, between the timed saves.
- Step 5's hour cannot hold, and the database is never quiet.
- Fix: verify N1's rows by their own ids only. Add it to §9.

**T5. Medium. Clash with the other tries.** No step removes N1's rows before G1, whose job is the base timings. G1 would run beside whatever is left of 17,000 rows. Fix: end N1 with its rows removed and counted at zero, or have G1 say what was left.

**T6. Small.** `talon_day` has no `talon_run`, so N1's days and queue row cannot be picked by run. Add it.

Otherwise the kinds and lengths are possible, and I found no clash with the tries' own columns. The kit's file is unread by both of us, so the check of all 14 tries against it stays a must.

## 3. The times (§1, §3)

**M1. Serious. "Nothing added before the week shows" cannot fail.**
- Case: all four opening arms make the same reads until that clock stops. They differ only afterwards. A full table that doubled the opening would slow all four alike and still pass. This is the half of D4162 he cares about most.
- Saves have the same hole: the plain arms write into the same full event table, so slowing by growth cancels out.
- Fix: add a mark for the plain arms, full (steps 4 and 5) against empty (step 2 or 3) and cleared (step 8). Fix its size now.

**M2. Serious. Step 8 may clear almost nothing.**
- Case: the data is the five tracked weeks, so no week is "more than two weeks past". One person who never marked anything holds back every version. "Cleared" then equals "full", and M1's only check is gone.
- Fix: step 8 pretends the date has moved on, and names how many weeks and rows must go.
- Also "the one at or just before it" -> "for each record, the one at or just before it".

**M3. Medium. The arm order still carries over.** Moving on one place each block keeps the same neighbour: "Boxes" nearly always follows "Whole". If the big save leaves work behind, Boxes always pays. Fix: use a balanced order for six arms, where each arm follows every other equally often. It fits 30 blocks.

**M4. Medium. Marks still open to bending:**
- which of the two timers decides (say: the guard's own, around the request);
- whether the two sittings must each pass or are pooled;
- whether "middle" is the middle of the differences or the difference of the middles;
- how many times a void sitting may be run again (say: once, and report both);
- the void rule covers the middle only. With 60 saves, "slowest 1 in 20" is the third slowest. If the two plain arms differ there by 0.4 s, a 0.25 s mark means nothing. Add: "if the plain arms differ by more than the mark, that mark is *not shown*".

**M5. Medium. The opening asks too small a question.** Step 2 asks only for versions "by someone else". Under D4163 your own later edit settles the box you change, so your own versions after the bookmark are needed too. The draft-count design's known fault 4 also says other sources must be asked. Fix: ask for all versions after the bookmark, with who made them, and label the time "a lower bound until the comparison is redesigned".

**M6. Medium. The dates do not add up.** §5 wants room readings before seeding, after boxes, after whole and after clearing. Microsoft evaluates storage about every 24 hours ("Dataverse capacity-based storage details"). That is three waits, not "one day". A start on 4 Jan ends after the environment does. Fix: last start about 2 Jan, or cut to two readings.

**M7. Small. The 720 MB a year is likely too high.** "Manage Dataverse auditing" says large values are capped at about 5 KB in the audit log. Say "at most", and give the capped figure.

## 4. His rulings

**R1. Serious. "Else N1 fails" decides something that is his.**
- Case: boxes adds 0.12 s with a safe number. §1's last line says N1 fails, which under D4163 sends "new" to the history way. D4162 says he is told, and dropping "new" is his call alone.
- Fix: "else if that passes, else N1 fails" -> "else, if the number is safe and only a time mark is missed, *slower, tell him*. N1 fails only on the number, the rebuild or a half-landed save."

**R2. Medium. Question 2 shows him one mark of four.** He is asked about a tenth of a second. He is not told of 0.25 s in 1 save in 20, up to 1 s at a busy moment, or the count arriving up to 1 s later. Add one line for each.

**R3. Medium. The verdict words can claim too much.** §0 says the best result without the app is "the database can do it". §1's verdicts offer only "passes". Add a fifth: *the database can do it; the app not shown*.

No break found of D3402 (three tables), D4305 (first in round 1), D4027 (B and C race, not A) or D4198 (two weeks, once M2 is fixed). It is right that D4100 does not cover practice rows, and right to ask.

## 5. The least set (§8)

**L1. Serious. It does not "answer §1 for boxes".**
- It leaves out step 8, so the clearing mark is unanswered and nothing shows whether growth slowed anything (M1).
- One sitting gives 30 saves an arm, so "slowest 1 in 20" rests on one or two saves.
- One hundred burst saves with no fault still allow about 3 in 100.
- Fix: keep a small step 8 for boxes, and mark the slowest-1-in-20 figure *not shown* in the least set.
- **Can go instead:** the one week of whole versions. It cannot choose whole, and the byte sizes are already known.

## Looked for and not found
- A way for a round to look valid when L had really landed first: none, if the read is one page and sent after S's reply.
- A read showing part of a save: nothing on the pages suggests it, and step 0 tests for it.
- A step that needs a fourth table, or the admin as a racer.

## Not checked
- Anything live; the kit, its table file and the app's library; the barred folders.
- Whether a list can be filtered by version number (I found no page either).
- Whether ordinary reads wait behind an unfinished save. "Optimize performance using FetchXml" says only that the no-lock setting is no longer needed. If they do wait, no round could ever show S without L, and step 1 would show that at once.
- The 40,000 allowance per account by a full count. At 200 changes a long save it looks safe. If L needs 500 or more to last 5 s, recount before the run.
- The older plan files beyond the sections named, and the draft-count design beyond §3 and §5.

## Remarks (no case)
- Seeding comes before G1 has measured the safe rate, which plan v2 §3 item 5 expects first.
- Say how rounds a and b together answer "when is the number given": a wrong and b right means at the row.
