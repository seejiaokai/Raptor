# Live walk R1: the Leave War's four small fixes (MSQ-GUARD)

- Commit walked: `7814d86da795028ff4c1c690e4d490be6a560538` (checked with `git rev-parse HEAD`)
- Bundle: `assets/index-Di_z6p5X.js`
- The app's date: Wed 15 Jul 2026, 09:00, UTC+08:00, set before each world opened and left running. The Leave War marks Wed 15 Jul.
- Browsers: desktop and touch Chrome 159.0.8154.112; phone WebKit 26.5
- `thinking=high`
- Start 25 Dec 2026 05:46 UTC; walking ended 06:24 UTC; report written 06:26 UTC

**Sizes.** D = desktop 1536 × 864. P = phone WebKit 402 × 874, no files on it. C = touch Chrome 402 × 874, with files.
**Pictures.** The name gives the run, a number and the step. `…-0.png` is the one taken straight after the press; the same name without `-0` is the settled one. `steps.txt` holds every press and every line read, in the same order.

## In short

| Row | D | Phone | Touch Chrome |
|---|---|---|---|
| R1-1 | PASS | PASS (P), one thing to judge: the order after Undo | not asked |
| R1-2 | PASS | PASS (P) | not asked |
| R1-3 | PASS | not asked (seen on P too) | steps 3 and 5 PASS; the fast second tap of 1, 2 and 4 NOT DONE |
| R1-4 | PASS | PASS (P) | not asked |
| R1-5 | PASS by the lit "Approved"; "Back to pending" over a drag NOT DONE, no such button | not asked | not asked |
| R1-6 | PASS | not asked | not asked |

No FAIL. No "THE LISTS DIFFER" row was in this order. Two leads and four smaller notes are at the end.

## R1-1 · the later leave refused, twice fast · D PASS, P PASS

1. **"Refuse" on Bank, once: PASS.** Dentist stayed on top, Bank below. No button of Dentist moved (0 px). On Bank's own row "Refuse" became the lit "Refused" in the same place. Its "Move" left, so its "Delete" slid left into that gap (135 px on D, 90 px on P). Pictures `r11Da-007-s1-refuse`, `r11Pa-007-s1-refuse`.
2. **Double tap on "Refuse", 0.15 s and 0.35 s (fresh world): PASS.** The second click landed on Bank's own lit "Refused" each time, on D and P. Dentist stayed approved, with its remark and (on D) its file; the rows kept their places. Pictures `r11Da-015-s2-twice`, `r11Db-007-s2-twice`, `r11Pa-015-s2-twice`, `r11Pb-007-s2-twice`.
   - RECORD, which of the two: it was **stopped**, all four times, with "Fri 24 Jul is now taken at that time — clear it first". Bank stayed refused.
3. **"Delete" on the refused Bank, Undo, Redo: PASS, with one thing to judge.**
   - **With the list still open** (three entries, P): Dentist > Bank > the PM leave; after Delete, Dentist > PM; Undo with the list up brought Bank back **between them**, its old place; Redo took it out; Undo put it back in the same place. Pictures `r11Pd-017-undo-open`, `r11Pd-019-redo-open`.
   - **With the pair only,** Delete leaves one entry, so the list gives way to the one-day window. On P, Undo pressed with that window up drew the list again as **Bank > Dentist**; before the Delete it was Dentist > Bank. Seen in two fresh worlds (`r11Pa-019-s3-undo-list-open`, `r11Pc-011-undo-open`). I took this as a list opened afresh, which may order itself anew. If the entry is meant to return below Dentist here too, this is a FAIL on P.
   - On D the open window covers the Undo arrow, and Ctrl+Z with the list open did nothing, so on D the order could only be seen after closing: Bank > Dentist (`r11Da-024-s3-after-undo`).
4. **Closed and opened again: PASS.** The order is Bank (refused) > Dentist, the same each time. Pictures `r11Da-034-s4-again`, `r11Pa-031-s4-again`.
- RECORD, the amber line: it comes in at the foot of the window and lifts every button of both rows by **23 px**, the same on D and P. Pictures `r11Da-009-s1b-lit`, `r11Pa-009-s1b-lit`.
- After a reload: Dentist approved 08:00–09:00, Bank refused, remarks (and files on D) kept, +LVE 12 as before, Blade's 8 Jul untouched. Pictures `r11Da-036-reloaded`, `r11Pa-033-reloaded`.
- "Changes": Bank's refusal and the deletion are each one line, on Fri 24 Jul (`r11Dc-014-chg-Week-Item`, `r11Pc-014-chg-Week-Item`).

## R1-2 · the lit "Refused" that cannot go back says why · D PASS, P PASS

1. **PASS.** "Fri 24 Jul is now taken at that time — clear it first", in sight in the list. Dentist and Bank as they stood. "Couldn't change that" never came. Pictures `r12Da-007-s1-lit`, `r12Pa-007-s1-lit`.
2. **PASS.** RECORD, the words:
   - D, a drag over 23 to 24 Jul: "1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. 1 skipped (no bid, or filed on the Inputs page)." True of both days; each reason once; nothing changed. Picture `r12Da-011-s2-refuse`.
   - P, by "Pick a range" 23 to 24 Jul instead of a drag: "Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." It says nothing of the 23rd, which holds no leave. Picture `r12Pa-013-s2-refuse`.
3. **PASS, set up another way.**
   - As the order has it, the app did not let the two stand together: the new approved morning LL, placed with "All 3 days" picked as the window opens, replaced the whole refused leave with an approved LL (AM) on all three days (`r12Db-010-s3-am` and after).
   - Instead: an approved LL 08:00–09:00 on 20 to 22 Jul and an approved LL 10:00–11:00 on 21 Jul, then the three-day one refused. The lit "Refused" with "All 3 days" picked says "Nothing was decided. Tue 21 Jul is now taken at that time — clear it first." All three days stayed refused and the 21st's other leave approved. Pictures `r12xD-030-s3-lit`, `r12xP-032-s3-lit`.

## R1-3 · "Delete" pressed twice fast · D PASS; touch Chrome in part

1. **0.15 s: D PASS.** The second click landed on "CCL" in the window that had come up, and placed nothing. Only Bank went; Dentist's refused bid stayed with its remark and file; +LVE went from 12 to 12.5; one Undo brought Bank back with its file. "Changes" has one new line, "LL (10:00–11:00) approved leave deleted on the Leave War · 24 Jul". Pictures `r13Da-009-s1-twice`, `r13Da-012-s1-chg-Week-Item`.
2. **0.35 s: D PASS,** the same (`r13Da-021-s2-twice`).
3. **D PASS, C PASS.** One slow Delete, a second's wait, one slow press on "CCL": CCL was placed at the first press, and stood after a reload. Pictures `r13Da-029-s3-ccl`, `r13Ca-029-s3-ccl`, `r13Da-033-s3-reloaded`.
4. **D PASS** at 0.15 s and 0.35 s. Only the middle entry went. The second click landed on "Delete" of the refused morning LL and deleted nothing. The other two stood with their words, also after a reload. Pictures `r13Db-011-s4-twice`, `r13Db-017-s4-twice350`.
5. **D PASS, C PASS.** RECORD: no press had to be made twice. Settings, "+ Counter" and out, "Events…", a row of the list, Ranger's name and out, the day, "PM", "LL" all worked at the first press. Runs `r13Dc-…`, `r13Cc-…`.
6. **D PASS.** The second Enter deleted nothing else and placed nothing, on the pair and on a day of three entries. RECORD, where the keys are: after the first Enter they are on no button at all (on the page itself), and still so after the second. Pictures `r13Dk-010-s6-enter2`, `r13Dk3-014-s6-enter2`.
- **Touch Chrome, the fast second tap of 1, 2 and 4: NOT DONE.** The second touch reached the page, but the test browser sent no click after it: at 0.15 s, at 0.35 s, and by raw touches about 0.35 s apart (`r13tC-005-raw`; the events are in `steps.txt`). What was seen is right (only Bank went, nothing placed), but it does not prove the guard for a finger. The phone engine did the same here (`r13Pa-009-s1-twice`).

## R1-4 · the bell and two leaves of one morning · D PASS, P PASS

1. **PASS.** One new line for Ranger: "Your leave Fri 24 Jul LL (AM) refused · Saber". Nothing of Bank. `r14Da-007-s1-bell-ranger`, `r14Pa-007-s1-bell-ranger`.
2. **PASS.** Two new lines, one for each act: "LL (AM) bid deleted · Saber" and "LL (AM) refused · Saber". With step 1's there are now two lines of the same words, "Fri 24 Jul LL (AM) refused", for the two different leaves. `r14Da-017-s2-bell-ranger`, `r14Pa-017-s2-bell-ranger`.
3. **PASS,** by the "Move" on Dentist's own row. "Your leave Thu 23 Jul LL (AM) moved to Wed 22 Jul · Saber"; no "deleted". On P the app asks "Move 1 entry here?" with Confirm; on D the tap on the 22nd moved it at once. `r14Db-024-s3-bell-ranger`, `r14Pb-026-s3-bell-ranger`.
4. **PASS.** One new line: "Your leave Tue 21 Jul LL (AM) refused · Saber". The 20th and the 22nd stayed approved. `r14Dc-030-s4-bell-ranger`, `r14Pc-032-s4-bell-ranger`.
5. **PASS.** After the Undo, no line of it (the same five lines as before); after refuse, Undo, Redo, exactly one new line. `r14Dd-011-s5-bell-after-undo`, `r14Dd-021-s5-bell-after-redo`, `r14Pd-011-s5-bell-after-undo`, `r14Pd-021-s5-bell-after-redo`.
- Saber's own bell said "Nothing new" each time it was opened.

## R1-5 · "Back to pending" names what stood in the way · D PASS by the lit "Approved"

Set-up: the three stand together on Tue 21 Jul. "Whole" had to be placed on another day, given its hours and moved in; "Late" was given 16:00–17:00 first and then refused, which made it the refused LL (PM).

1. - **"Back to pending" over a drag: NOT DONE.** The drag window over 21 to 22 Jul offers only Approve, Refuse, Move and Delete, none of them lit (`r15D-017-s1-drag`, `r15bD-021-s1-drag`).
   - **The lit "Approved" over both days: PASS.** With "Whole" a leave of two days, 21 to 22 Jul, and "All 2 days" picked. RECORD, the words: "Nothing was decided. Open his 21 Jul and delete the refused LL (PM). Then the LL 08:30–15:30 can go back to pending." It names the refused LL (PM), not a bid. `r15bD-025-s1-lit`.
   - The lit "Approved" of "Whole" in the day's list: "Delete the refused LL (PM) first. Then this LL can go back to pending." `r15D-041-s2-lit-whole`.
   - Not reached, because no button does it: one press that sends "Early" back **and** meets "Whole". Done as two presses, "Early" went back to pending, and "Whole" then said "*LL request on 21 Jul 26 — decide or clear it before changing the LL" (`r15bD-033-s1b-whole`). That bid was made by the press before, not by the same one.
2. **PASS.** The press over both days changed nothing. After "Early" had gone back to pending, one Undo gave all three back as they stood, hours and remarks too. `r15bD-037-s2-21`.

## R1-6 · refusing over what cannot be decided · D PASS

Ranger placed both waiting LLs himself.

1. **PASS.** The first time: "2 decided. 2 skipped (no bid, or filed on the Inputs page)." The second time: "2 not changed: Already refused by Saber. 2 skipped (no bid, or filed on the Inputs page)." The reason stands once; nothing changed; Undo still offered only the first decision, and one Undo put both back to waiting. `r16D-012-s1-first-refuse`, `r16D-020-s1-second-refuse`, `r16D-034-s2-17-after-undo`, `r16D-036-s2-20-after-undo`.
2. **PASS.** Over 27 to 28 Jul, both empty, the window has no "Refuse" to press. `r16D-030-s2-drag`.

## Leads and notes, not judged

- **Lead 1. A remark typed for a new leave over a drag also overwrote the remarks of leaves already there.** D: 22 Jul held "Dentist" and "Bank". A drag over 21 to 22 Jul, "Late" typed in Remarks, PM, LL: all three entries of the 22nd then read "Late". Seen in two fresh worlds; nothing on the window says it will happen. On P, by "Pick a range" from the empty 21st, Dentist and Bank kept their remarks. Pictures `lead1-drag-before`, `lead1-list-after`. It is close to the known "a remark typed with one Refuse of two leaves", but here a new leave is placed.
- **Lead 2. "*LL request on 21 Jul 26 — …"** (R1-5) begins with a star and says "request", where the other refusals say "LL (PM)" and "bid".
- The four small notes: the amber line's 23 px (R1-1); the keys on no button after "Delete" (R1-3, 6); the two bell lines with the same words (R1-4, 2); the move that asks on P and not on D (R1-4, 3).

## Not checked, and how to read the steps

- Reloads were made in R1-1 and R1-3. In R1-4 the sign-outs stood in for them. R1-2, R1-5 and R1-6 were not reloaded at their end, so nothing there is claimed as saved.
- Fit, wrapping and exact looks: NOT DONE, as ordered.
- "no day button Week" in the runs `r11Da`, `r11Db`, `r11Pa`, `r11Pb` is the walker's script, not the app: it marked a button with a name the app uses for its own week buttons. "Changes" was read again for row 1 in `r11Dc` and `r11Pc`.
- In some readings of "Changes" a line that leads somewhere shows as an empty line in `steps.txt` (`r13…`, `r15D`, `r16D`); the script missed it, the picture has it.
- `r12Db` is the first try at R1-2 step 3, `r12xD` and `r12xP` the second; `r15D` and `r15bD` are the two set-ups of R1-5.
- Folded groups in "Changes" were opened by the script, not by a pointer.

Pictures: 864, all in this folder.
Branch: `claude/cloud-walk-593-msqguard-r1`

END: 6 of 6
