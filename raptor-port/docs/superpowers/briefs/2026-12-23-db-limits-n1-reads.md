# N1's draft design: its reads — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**Never give this page to a blind reader.** The design: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-n1-design.md`.

**First read, on version 1:** a fresh Opus, blind: "sound with corrections". The host checked its claims about the code (T2, T3, T4) and found them true. The designer answered each finding and wrote version 2. **Second read, on version 2:** a fresh Fable, blind, in Astra's place (D3464): "sound with corrections", three serious (F1, F2, F14). The designer answered each finding and wrote version 3. F14 brought a third question for him. **The score (D4122):** the Opus found N1 to R3 alone, the Fable F1 to F18 alone, on different versions. Tokens: Opus 328k, Fable 282k.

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

---

# The second read: the designer's answers

Each was judged against the code and Microsoft's pages, 23 Dec 26. Nothing was run.

- **F1, agree; one extra timing refused.** Worked through both orders. *Queue row later:* X holds Tuesday and waits for the queue; Y holds the queue and its new version waits for Tuesday. They block for ever. *Queue row first:* nothing is held before it, so two numbered saves cannot. The numbers hold in both orders, because every numbered row is written after the queue row. So it goes first. Price: held for the whole group, and every numbered time includes that. Round b stays, its filler standing for a save slow to reach the queue; round c is now the real order. New round g shows the block live (4 rounds). Every burst mixes day changes and input moves on the same day. Not timed: the later order, since it will not be used.
- **F2, agree, further than asked.** The version number is struck as a choice. SQL Server's page already says any update gives a new number, so no live check is needed, and Microsoft also says to read no order into it. It is still noted as evidence in round a. Consequence: way 2 now needs the auto number, so the table step must first find out whether the kit can make one.
- **F3, in part.** The count from one's own last save is refused: with several people saving it is nearly always stale, and stale costs a refusal, a reading and a second sending. Timing both forms is dropped with it. Taken: the guard's own checking time is left out of the clock, logged and shown, so way 3 is not punished for the test tool. The reading and each refusal are shown apart.
- **F4, agree, more plainly.** New round f: the save lands and the script itself throws the reply away. C4's lost-reply tool is not needed.
- **F5, in part.** Three repeats at most, then step 1 ends "not tested: the store made S wait by itself". The ten extra creates in step 0 are refused: round a shows the same thing.
- **F6, agree.** The same read is sent twice; a read while L runs must show nothing of L; S is sent before L's reply and answered after it.
- **F7 and F8, agree, solved together.** The queue row, its two columns and the auto number all sit on the event table only. A same-table trial then runs there with nothing added, and the other tries' item rows never draw an auto number. The day table needs no new column and the item table only its kind.
- **F9, agree.** Ordered groups of single creates, never the bulk call; numbers read back and checked; bookmarks last, a set for each shape. A mismatch voids the seeding only.
- **F10, agree, kept small.** One control change opens each block, outside the balanced order, so it adds one request a block and no new arm. Growth is measured against it. Cleared is only reported.
- **F11, agree.** Middle of the ten bursts, each against the plain burst just before it; the worst reported; a burst counts only if all its requests left before the first reply.
- **F12, agree.** 4th slowest of 64, 7th slowest of 128. Dropped blocks are replaced by rule, four at most.
- **F13, agree.** The marks judge the numbered arm.
- **F14, agree.** The three changes to the safety stop are set apart in §9, and question 3 asks for them.
- **F15, agree.** The plan's own words are used. "Works as today" cannot come out, and the text says why. "Not shown" is kept for a single mark only.
- **F16, agree.** From a window alone: "whole, phone not tested".
- **F17, agree.** Licences are recorded in step 0 and the days planned on them, with what 6,000 a day would mean.
- **F18, agree.** The least set keeps both boxes sittings and the bursts of ten at full size, and drops the calendar clearing. It can now earn any verdict for boxes.

**Remarks**
- "a wrong and b right": taken.
- Check and change in one step: taken; no page says so, round c and the bursts show it.
- Auto number across several servers: taken, under "no way proves".
- Filter on the auto number: taken, tried in step 0; the text now says ten digits with zeros keep text and number order the same.
- One log entry a save for the queue row: taken.
- Marks set by his answer before step 2: taken.
- Removal after an early stop: taken.
- The other two "slow down" limits: taken.
- Different days of equal size, in turn: taken, as ten spare days.

**Found while mending, not in the read:** timed saves changed the same days that the rebuild walks back from, so the boxes rebuild would have failed by itself. The 35 tracked days are now never changed.

**Hours (guesses):** 4½ without the app (4¾ before), 6½ with it (6¾ before), least set 2¾ (2½ before). Paid for by fewer rounds of kinds a to d, and bursts that do two jobs.

---

# The second report, whole

BLIND READ OF THE N1 DESIGN (D:/raptor-work/541/n1-design.md) — one round, nothing changed, no test run, no helper started.

VERDICT: sound with corrections.
Why: the proof for the number is built right (rounds a, b, c tell "at the row", "at the group's start" and "at landing" apart, and a landing is proved by reads). But way 2 as ordered can make two saves block each other for ever, three time marks can pass or fail by a choice made afterwards, the tables lack two columns for a route §2 promises, and §9 changes the safety stop without saying his yes is needed.

FINDINGS, in the brief's order

1. The number (§4)

F1. SERIOUS. "Every save takes it last" is not true: the version and history rows are written after the queue row.
- Case: X changes a day (holds that day), then waits for the queue. Y moves an input on the same day, holds the queue, then adds its version linked to that day and must wait for the day. Each waits for the other. The database kills one. The design itself assumes a link can make a save wait for a day ("Otherwise S could wait for that day"). The trial never meets it: bursts use "each save on a different day" and one kind of save. So way 2 would pass as "never refused" and then refuse saves in ordinary mixed use.
- Basis: my memory of SQL Server (a link check locks the parent row). No Microsoft page opened for it. Cheap to show live.
- Fix: "The queue row comes near the end of the group, so it is held briefly. Every save takes it last, so two saves should not block each other for ever." -> "The queue row is the first write of every numbered group, so nothing is held before it and two numbered saves cannot block each other for ever. It is held for the whole group; step 1 measures that cost against queue-after-the-live-record." Arm table: "the live record changed + the queue row changed + …" -> "the queue row changed + the live record changed + …". Way 2 "Expected": "never refused" -> "step 1 shows whether one is ever refused". Add one burst kind: half the saves change a day, half move an input on that same day. Keep the real reply of a save the database killed.

F2. SERIOUS for choice 3 (way 2 with the version number). Any later change to a version row gives it a new, higher version number.
- Case: Hex is posted out and his rows go to another owner (the event table is user-owned). Every version he ever saved jumps above every bookmark. Saber sees them all as new, and a rebuild applies old changes after newer ones. The auto number and `talon_pos` do not move.
- Fix, §4 choosing, item 3: add "and only if step 1 shows an old version row keeps its number when changed: B changes the title of an old version row, the number is read before and after. If it moves, choice 3 needs version rows nothing ever changes or re-owns; that goes to the draft-count job."

F3. MEDIUM. Way 3 is timed with a read before every save. That is two requests against one, each also paying the guard's own time. It will likely miss the 0.1 s mark for a reason the app need not have, and the design then falls to the undocumented way.
- Fix, way 3 row: "The app reads the count (say 41) and sends…" -> "The app sends with the count and version mark it last saw (returned with its own last save); it reads afresh only after a refusal." Time both forms. §1 clock: add "the guard's own checking time is logged per request and reported beside each arm".

F4. MEDIUM. No live round loses a reply. Round e only sends twice. The lost-reply tool is C4's, and G1 (after N1) is where it is first shown to work.
- Case: S lands, its reply is dropped. Nothing live shows the rule finds it by id and does not save again under a new number.
- Fix: add round f, ways 2 and 3, 2 each: S's reply dropped after landing, then a refused S's reply dropped. Exactly one landing, one position, the next save one above. Or say plainly it rests on the stand-in test only.

F5. MEDIUM. Round a can repeat for ever. "A round is not valid, and is repeated" has no cap.
- Case: the auto number or a link makes every new row wait for L even without the queue row. S never lands first. Round a is never valid, so "nothing in step 1 is shown", with no stop and no name for it.
- Fix: "is repeated" -> "is repeated, three times at most. If S still cannot land while L runs with no queue row, step 1 ends *not shown: the store made S wait by itself*, and that is reported as a finding." Step 0 adds: ten overlapping creates timed with the auto number filled.

F6. LOW. Proof wording. "a new read shows both" -> "the same account sends the same read again and it shows both" (else a narrow read could hide L). Rounds c and d: add "one read while L runs shows nothing of L" (a read that sees unfinished rows would otherwise pass d). "S took clearly longer than it does alone" -> "S was sent before L's reply and S's reply came after L's".

2. The tables (§2)

F7. MEDIUM. §2 says the columns exist so the same-table save can be tried later "all in `talon_item`". But the queue row lives in `talon_day`, and `talon_count` and `talon_stamp` are on `talon_day` only. The tables are made once, so that trial cannot run.
- Fix: give `talon_count` and `talon_stamp` to the table the same-table trial would use too, or strike the sentence.

F8. MEDIUM. `talon_serial` on both tables makes every create of the other 13 tries draw an auto number: G1's base times, V1's 20,000 rows.
- Fix: put it on `talon_event` only and run any same-table trial there. G1 can then compare a create on item with one on event and so price the auto number itself.

F9. MEDIUM. Seeding order. Way 2's numbers are given by the database in the order rows are written. A one-call bulk create does not promise the order inside the call.
- Case: two seeded changes of one box get swapped numbers. The rebuild's fingerprint fails and the verdict reads *Fails*, though only the seeding was wrong. Bookmark rows for way 2 can only be written after the seeded numbers are read back; the design does not say so.
- Fix, steps 4 and 5: "A seeds in ordered groups of single creates, never the one-call bulk create; reads the numbers back; checks their order equals the seed's order; then writes the bookmarks. A mismatch voids the seeding, never the rebuild." For way 3, the seed sets `talon_pos` and leaves `talon_count` at the last one.

3. The times (§1, §3)

F10. MEDIUM. The growth mark cannot see 0.1 s. Empty, full and cleared are hours or a day apart, and the allowed gap between empty and cleared equals the mark.
- Case: empty 0.40, full 0.52, cleared 0.48. Gap 0.08, allowed. Baseline 0.44, growth 0.08, pass. Against empty it is 0.12 slower and clearing did not give it back.
- Fix: add a control arm to every plain sitting: one change to a row in a table that holds no versions. Growth = (plain less control, full) less (plain less control, empty). Cleared is reported beside it, not averaged in. "differ by more than 0.1 s" -> "0.05 s".

F11. MEDIUM. The burst mark names no statistic, and nothing proves a burst overlapped. The guard today allows one action at a time (`need(!active…)` in `createGuard`).
- Case: nine bursts +0.3 s, one +2.5 s: pass or fail by choice. Or the guard queues the ten saves, they never meet at the database, and the burst shows neither the queue's wait nor a wrong order.
- Fix: "for each numbered burst, its slowest save less the slowest of the plain burst just before it; the mark judges the middle of the ten; the worst is reported. A burst counts only if the guard's log shows all ten requests left before the first reply."

F12. LOW. The slow end names no rank. With 64 saves, "1 in 20" is the 3rd or 4th slowest. Fix: "the 4th slowest of 64; of the 128 plain saves, the 7th". A save with no good reply ranks slowest. A block with a missing time is dropped whole and one block is added at the end, by rule.

F13. LOW. §1 does not say which arm the marks judge. Fix: "the marks judge the numbered arm; the unnumbered arm is reported to show what the queue adds."

4. His rulings

F14. SERIOUS (process). §9 changes the safety stop: `practice` (which grouped saves and chosen ids pass), and inside `createGuard` the whole-table read and the one-action rule. D4310: "Ask him first if the safety stop must change. All four read the change." D4245's row: its yes is spent, "a later change to the safety stop needs a new yes". §0 and §11 say two questions.
- Fix: add Question 3 (may the stop change for N1, what changes, all four seats read it), or state that these changes wait until D4310 is spent and why no yes is then needed. Do not leave it unsaid.

F15. MEDIUM. The verdict words are not the plan's (§6: works as today / works with a named workaround / not possible / not tested). A pass by queue row or checked count is a named workaround. D3402 (3) and (7): such a design goes to him with that mark before it is built.
- Fix: "Passes" -> "Works with a named workaround (the queue row, or the checked count)", and say it goes to him with that mark.

F16. LOW. "whole if it meets every mark at five weeks' size" would choose the app's shape from a window, while the whole shape's opening on a phone is unsettled (§6 says only a phone closes it). Fix: add "from a window alone the word is *whole, phone not shown*".

F17. LOW. "40,000 requests a day for each paid account" holds for a Power Apps per-user kind of licence. Microsoft's page gives 6,000 for Microsoft 365 licences and per-app, and no figure for a trial licence. Seeding 17,000 rows by A in a day would then be about three days' allowance. Fix: record each account's licence first and plan the days on it.

5. The least set (§8)

F18. MEDIUM. The least set cannot earn any §1 verdict: slow end and full-table peak are "not shown", and §1 says every mark must be met. It also cuts the second sitting (the 1-in-20 figure Question 2 puts to him) and keeps the calendar clearing, which §7 lists as "not for the choice".
- Fix: keep both boxes sittings (about ¼ hour more), drop the calendar checks of clearing part 1 from the least set, keep parts 2 and 3. Say which words the least set can earn.

REMARKS (no concrete failing case)
- "If b is then right, the number is given at the row" needs "and a's own number was wrong".
- "Way 3 rests only on documented behaviour": the page does not say the check and the change are one step. Round c shows it. Say so.
- The auto number is "generated by SQL", so no per-server blocks are expected, but one web server cannot show it. List it under "no way proves".
- A server filter on the auto number is a text comparison. It holds because `{SEQNUM:10}` pads with zeros (Microsoft's page). Test it in step 0. The "passes 10,000" worry does not arise.
- The queue row adds one audit entry per save. Count it in the log's growth.
- Fix the marks by his answer to Question 2 before step 2 runs.
- An N1 that stops early still runs the removal before G1.
- The "slow down" stop should also name the other two limits: 20 minutes of run time in five minutes, and 52 requests at once.
- All arms of a block should change different days of equal size, rotated.

LOOKED FOR, NOT FOUND
- A fourth table, a race using the admin, direct saves assumed allowed, a clock or reply time used as proof of landing order.
- One read showing half a save (one statement, one page: no).
- Position reuse after reopening unchecked; an unbalanced block order; D4198's dates wrong (they hold if the five Mondays run 31 Aug to 28 Sep).
- §9's claims about the scripts: spot-checked true in `limits-acting.mjs`, `limits-shapes.mjs`, `limits-perms.mjs` (Talon basic gives all rights on all three tables, so B can read C's rows), `limits-lib.mjs`, `limits-guard.mjs`.
- Microsoft's pages bear out: groups run in the order sent; a change locks its row until the group lands; the auto number is picked when the row is started; 412 with an empty code for both a stale mark and a repeated id; one web server on a trial; rows in a group count toward the allowance.

MICROSOFT PAGES I OPENED (Learn, 23 Dec 26)
Scalable Customization Design: Database transactions; the same series, Concurrency issues; Execute batch operations using the Web API; Autonumber columns; Create autonumber columns; Requests limits and allocations; Perform conditional operations using the Web API; Service protection API limits.

NOT CHECKED
- The kit and its table file (barred); the draft-count design and its harness on the other branch.
- SQL Server's own pages on row versions and locking: F1 rests on memory, F2 on how a row version works.
- Trial environments, auditing and bulk-operation pages; whether the code-app library can send a group.
- `limits-guard.mjs`, `limits-live.mjs`, `limits-tries.mjs` in full; every time guess in §8.
- Whether a new yes is strictly owed under F14 once D4310 is spent: I report the wording, the call is the host's and his.

Files read: D:/raptor-work/541/n1-read-brief.md, D:/raptor-work/541/n1-design.md, and in C:/Users/User/projects/Raptor-trial329 the three plans named in the brief (N1's row and lines; plan §3 to §7; v3 §2, §7, §13.5), the rulings' full rows (D4305, D4100, D4027, D3402, D4310, D4245, D4126, D4080, D4033; D4161, D4162, D4163, D4198 from the other branch), and the scripts above.
