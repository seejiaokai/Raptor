# Walk W1 — the second "Refuse", one man, one press at a time

- **Commit:** 09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a
- **Bundle:** `assets/index-CXLurc9K.js`
- **The app's date:** Wed 15 Jul 2026, 09:00, UTC+08:00, set before each world opened and left running
- **Browsers:** installed Chrome 159.0.8154.112 (desktop 1536 × 864, and touch 402 × 874); WebKit 26.5 (phone, 402 × 874, scale 3)
- thinking=high
- **Start and end:** 04:01 – 04:34 UTC, 25 Dec 2026
- **Ranger's 20–24 Jul** held no leave in any world, so no other man was needed. The change of hours kept remark and file every time; no remark had to be put back.
- Each scenario ran at least twice, each time in a fresh world. The pictures and `steps.txt` are the last run of each.

| Scenario | Result |
|---|---|
| W1-1 | **FAIL**: steps 6 and 7 (7 on the phone only), and "no button moved". The refusals themselves are right |
| W1-2 | PASS |
| W1-3 | PASS (D whole, P steps 1 to 8) |
| W1-4 | **FAIL**: the two rows swap places, and the second tap presses "Refuse" on the other leave |
| W1-5 | PASS |
| W1-6 | **FAIL**: Ranger's bell never tells him that Saber refused his leave |

## W1-1 · refuse one, then the other · D, P, and touch Chrome for the files · FAIL

- **2, PASS.** Dentist reads lit "Refused" as "AM · refused", and keeps "Dentist" and its file. `W1-1-D-20-2-refuse-dentist.png`
- **3, PASS.** Amber line: "Delete the refused LL (AM) first. Then this LL can be refused." Bank stays approved, 10:00–11:00, remark and file whole. The line is in sight on both sizes. `W1-1-D-24-3-refuse-bank.png`, `W1-1-P-24-3-refuse-bank.png`
- **4, PASS.** "Delete the refused LL (AM) first. Then this LL can go back to pending." Still approved. `W1-1-D-26-4-lit-approved-bank.png`, `W1-1-P-26-4-lit-approved-bank.png`
- **5, PASS.** The line of step 3 again. Nothing else was pressed. `W1-1-D-28-5-refuse-bank-double.png`
- **6, FAIL (D, P and touch Chrome, the same in every run).** The lit "Refused" on Dentist answers only **"Couldn’t change that"**. Dentist stays refused and nothing is lost, but no reason says what holds the time. `W1-1-D-32-6-lit-refused-dentist.png`, `W1-1-P-32-6-lit-refused-dentist.png`
- **7, D: PASS.** The grey "Approve" cannot be pressed. Its hover text is "LL (AM) holds 24 Jul, so the bid can’t be approved". That text was read from the button: a browser's own hover bubble does not show in a picture. `W1-1-D-33-7-rest-on-approve.png`
- **7, P: FAIL.** A tap on the grey "Approve" does nothing and **says nothing**; the reason exists only as hover text, which a phone never shows. The same on a freshly opened list with no earlier line showing. `W1-1-P-34-7-tap-grey-approve.png`, `W1-1-P-36-7-tap-grey-approve-clean.png`
- **8, PASS.** After closing, reopening and a reload: one refused morning bid and one approved leave, 10:00–11:00, both remarks, both files. `W1-1-D-37-8-after-reload.png`
  - Both files open and show their own words, before and after the reload: six openings out of six in a world of their own (`FILES-D-22-3-after-reload-open-A.png`, `FILES-D-24-3-after-reload-open-B.png`).
  - In the W1-1 run whose pictures are here, the viewer opened with the right title but a broken-page sign instead of the PDF, for both files (`W1-1-D-39-8-open-A.png`, `W1-1-D-42-8-open-B.png`). An earlier run and the six above were fine. Three browsers were running at once at that moment; the cause was not found, so it is not written as a fault of the app.
- **"No button moved", FAIL on every size.**
  - When the amber line first appears, the list grows upward and **every button in both rows jumps up 23 px**. At the pressed point the "Refuse" button is gone and Bank's Remarks box is there instead. This also happens at step 6. `W1-1-D-23-3-refuse-bank-0.png`
  - On the phone the line of step 4 takes two lines, so the buttons move another 16 px, and back again at step 5. `W1-1-P-26-4-lit-approved-bank.png`
  - At step 2 "Move" leaves the refused row and "Delete" slides left into its place. The pressed button itself stays. `W1-1-D-20-2-refuse-dentist.png`
- **THE LISTS DIFFER (+LVE).** Nothing moved, as designer 2 expected. +LVE read 12 with a small 8 under it, War bal 12 and Pending −2.5: before press 2, after 2 and after 3, on every size. `W1-1-D-16-war0.png`, `W1-1-D-22-war2.png`, `W1-1-D-30-war5.png`
- Files: on the phone they were left out as told. Touch Chrome (`W1-1-C-…`) kept both files through the refusals and the reload. Its viewer opened with the right title, but the test browser drew a broken-page sign in place of the PDF, so **the reading of the files on a phone size is NOT DONE**; on the computer it was fine.

## W1-2 · doing what the line says, then Undo and Redo · D · PASS

- **1, 2.** "Delete" takes the refused Dentist away. The day then holds one leave, so it opens its own window instead of the list. "Refuse" on Bank goes at once: a refused bid, "Refused bid’s remarks: “Bank”", with its file. `W1-2-D-18-1-delete-dentist.png`, `W1-2-D-22-2-refuse-bank.png`, `W1-2-D-25-2-bank-after.png`
- **3.** First Undo: Bank approved. Second: the refused Dentist back with remark and file, beside Bank at 10:00–11:00. Third: Dentist approved, 08:00–09:00. `W1-2-D-29-3-undo-1-day.png`, `W1-2-D-33-3-undo-2-day.png`, `W1-2-D-37-3-undo-3-day.png`
  - The one-leave window reads only "LL", without the hours, so after the first Undo the 10:00–11:00 is not on that window. The list after the second Undo shows it.
- **4 to 6.** The same steps forward and back. None was refused, and no line said "Leave was added…". The reload kept the refused Bank. `W1-2-D-75-6-after-reload.png`
- **7, RECORD.** Bank comes back approved as "LL (AM)", its hours gone, remark and file kept, also after a reload. `W1-2-D-79-7-day.png`, `W1-2-D-81-7-after-reload.png`

## W1-3 · only pending, not refused; the Approvals door · D whole, P steps 1 to 8 · PASS

Ranger's meeting that day did not get in the way. On D the Approvals list stood on "All"; on P on "Jul", so that only his line was in it.

- **2, PASS.** Stopped with "*LL request on 23 Jul 26 — decide or clear it before changing the LL". The line does begin with a star. Bank whole. `W1-3-D-20-2-refuse-bank.png`
- **3, PASS.** Dentist is listed, Bank is not. `W1-3-D-22-3-approvals.png`
  - **THE LISTS DIFFER.** "Approve" is refused and the line stays, with "LL (AM) holds 23 Jul, so the bid can’t be approved" under the date, one sentence, no full stop. It says **"LL (AM)"**, not "LL 10:00–11:00" as designer 2 expected. The leave that holds the time is Bank, and the bid being approved is itself an LL (AM), so the reason reads as if the bid held itself. Bank did not vanish. `W1-3-D-24-3-approve.png`
- **4, PASS.** The button was not grey. First tap: "Approve 12 — tap again". Second tap: the note "Approved 11 of 12 bids"; Dentist's line stays with the same reason. On P, with only his line listed, it stayed too. `W1-3-D-30-4-all-first.png`, `W1-3-D-32-4-all-second.png`
- **5, PASS.** The line leaves. The note: "Refused Ranger's LL (AM) · Thu 23 Jul". The tab's count falls by 1 (3 to 2 on D, 14 to 13 on P). `W1-3-D-38-5-refuse.png`
- **6, 7, PASS.** The note's "Undo", the top bar's Undo and Redo each gave back exactly that, and the count agreed each time. Dentist waits with its remark and file (files on D only). `W1-3-D-40-6-note-undo.png`, `W1-3-D-42-6-day.png`, `W1-3-D-49-7-top-undo.png`, `W1-3-D-51-7-top-redo.png`
- **8, PASS.** "Delete the refused LL (AM) first. Then this LL can be refused." Whole after a reload. `W1-3-D-55-8-refuse-bank.png`, `W1-3-D-57-8-after-reload.png`
- The buttons jump up 23 px at steps 2 and 8, as in W1-1.

## W1-4 · the later one refused first · D · FAIL

- **1.** Bank is refused, with "Bank" and its file. **The two rows swap places:** Bank goes to the top and Dentist to the bottom. Dentist's four buttons now stand exactly where Bank's stood (top 722), and the finger rests on Dentist's "Refuse". `W1-4-D-16-1-list.png`, `W1-4-D-18-1-refuse-bank.png`
- **2, PASS.** Undo puts Bank back, approved, and the rows return to their order. `W1-4-D-22-2-opened.png`
- **3, FAIL.** **The second tap pressed "Refuse" on Dentist.** Only the new stop kept Dentist from being refused: its amber line "Delete the refused LL (AM) first. Then this LL can be refused." appeared, though the person pressed only Bank. Dentist stayed approved. `W1-4-D-24-3-refuse-bank-double.png`
- **4, PASS.** Dentist is stopped in the words of W1-1 step 3. Whole after a reload. `W1-4-D-28-4-refuse-dentist.png`, `W1-4-D-30-4-after-reload.png`
- **THE LISTS DIFFER.** Designer 2 is right: the rows swap. The second tap hit "Refuse" on Dentist.

## W1-5 · Undo puts leave back beside a refused bid · D · PASS

A fresh world for each way. Every Undo went. Bank came back approved at 10:00–11:00 with remark and file, the refused Dentist untouched beside it, also after a reload. "Changed this after your action" was never said.

- **(a)** "Delete" in the day's list, then Undo, Redo, Undo. `W1-5-D-a-24-a-undo1-day.png`, `W1-5-D-a-32-a-undo2-day.png`, `W1-5-D-a-34-a-after-reload.png`
- **(b)** Deleted on the Inputs page. `W1-5-D-b-20-b-delete.png`, `W1-5-D-b-26-b-undo1-day.png`, `W1-5-D-b-34-b-undo2-day.png`
- **(c)** Hours changed to 13:00–14:00; Redo gives 13:00–14:00. `W1-5-D-c-26-c-undo1-day.png`, `W1-5-D-c-30-c-redo-day.png`, `W1-5-D-c-34-c-undo2-day.png`
- **(d)** One more Undo: Dentist approved, 08:00–09:00. `W1-5-D-c-38-d-day.png`

## W1-6 · another admin in between · D, and P · FAIL

- **2, PASS.** Hunter's "Refuse" on Bank is stopped in the same words as W1-1 step 3. `W1-6-D-23-2-refuse-bank.png`
- **3 and 6, PASS.** Saber's Undo and Redo are grey after each sign-in; pressing them changes nothing. `W1-6-D-25-3-undo.png`, `W1-6-D-45-6-undo.png`
- **4, the bell: FAIL (D and P, every run).** After Saber refused Dentist, Ranger's bell lists the two leaves added and approved and the two changes of hours. **It has no line for the refusal**, then or at step 7. It rightly says nothing of Bank. `W1-6-D-31-4-bell.png`, `W1-6-P-31-4-bell.png`
  - **Why, as far as pressing shows:** three more worlds, one thing changed in each. Ranger reading his bell first made no difference (`BELL-read-…`). Ten minutes passing before the refusal made none (`BELL-later-…`). But with a single LL (AM) and no second leave in that morning, the bell does say "LL (AM) refused · Saber" (`BELL-whole-…`). So the refusal goes untold when another approved leave of the same half and kind still stands.
- **4, the rest: PASS.** His day's list shows both leaves with remarks and files. `W1-6-D-33-4-day.png`
- **War bal, RECORD.** 12 before; 12 after Dentist alone was refused; 12.5 once Dentist was deleted and Bank refused, on D and P alike. Pending −2.5 throughout. `W1-6-D-15-1-war.png`, `W1-6-D-35-4-my-leave.png`, `W1-6-D-64-7-my-leave.png`
- **5, PASS.** Hunter deletes the refused Dentist, and then Bank is refused. `W1-6-D-41-5-refuse-bank.png`
- **6, PASS.** The day shows Bank refused by Hunter, with remark and file. "Changes", All changes, read on "Week" and "Thu", by Item and by Who: Hunter 2 lines (Dentist deleted; "LL (10:00–11:00) approval taken back — refused"), Saber 7. Each man is named for his own press. `W1-6-D-54-6-all-changes.png` to `W1-6-D-58-6-thu-by-item.png`. The other days were not opened one by one; "Week" lists no line for them.
- **7, the bell: FAIL for Saber's refusal, as at 4.** Hunter's two are told once each: "LL (AM) refused · Hunter" and "LL (AM) bid deleted · Hunter". So Ranger learns that a refused bid was deleted without ever having been told that it was refused. `W1-6-D-60-7-bell.png`
- **7, the rest: PASS.** No "Approve" and no "Refuse" anywhere he looked, and no Approvals tab. `W1-6-D-62-7-day.png`
- Known, seen: My leave says "put back to a bid by …" of a refusal.

## Leads

- **A double tap on "Delete" in the day's list puts a new leave on the day (seen in W1-5 a, then tried on its own; the same in two fresh worlds, D).** Dentist refused, Bank approved, a file on each.
  - The first tap deletes Bank. With one leave left, the list turns into the one-leave window in the same place, and its **"CCL" button now stands under the finger**.
  - The second tap, 0.35 s later, places **an approved whole-day CCL**. No question, no line and no note.
  - The CCL also replaces the refused Dentist, so its remark and file go too. It is there after a reload, and Ranger's CCL falls by one.
  - Undo offers "placing and approving leave".
  - With no files on the leaves, the finger lands on "CL" at −1 instead, and nothing was placed. A quicker second tap, 0.15 s, was tried once, also without files, and placed nothing.
  - Pictures: `LEAD-delete-D-18-1-list.png`, `LEAD-delete-D-20-1-delete-bank-double.png`, `LEAD-delete-D-22-1-after.png`, `LEAD-delete-D-24-1-after-reload.png`

- **Words of the clash (W1-3, step 1).** Once Dentist waits beside the approved Bank, an amber strip over the grid reads "1 clash with the schedule · Ranger · Thu 23 Jul · The input is LL (AM), but the bid is LL (AM). Decide the bid ›". Both are called the same thing, though the approved one is 10:00–11:00, so it does not say what clashes with what. The day's list adds "Two of these can’t both stand on the same time — an admin needs to change one." `W1-3-D-18-1-lit-approved-dentist.png`, `W1-3-P-20-2-refuse-bank.png`

## Not judged here

- Fit, wrapping and exact look: NOT DONE, as the order says.
- "Changes" was read on the computer only.

- **Pictures:** 700
- **Branch:** `claude/cloud-walk-593-msqguard-w1`

END: 6 of 6
