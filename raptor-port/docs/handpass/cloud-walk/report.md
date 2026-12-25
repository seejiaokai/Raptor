# Walk W8 — his own Undo and Redo of leave, beside everything that stands there

- **Commit walked:** `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a` · **bundle** `index-CXLurc9K.js` (`index-C18fKb5H.css`)
- **The app's date:** Wed 15 Jul 2026, 09:00 (UTC+08:00), in every world
- **Browsers:** desktop Google Chrome for Testing 159.0.8154.112 at 1536 × 864; phone WebKit 26.5 at 402 × 874, touch, scale 3
- `thinking=high`
- **Start** 25 Dec 2026 04:03 UTC · **end** 25 Dec 2026 04:32 UTC
- Every world was new, on real storage. Ranger held no leave on 20 to 24 Jul in any of them. The presses, and the day as it was read after each, are in `steps.txt`.

## In short

**Every Undo and every Redo pressed went, in all six scenarios, and gave back the whole records.** None said "now holds", "changed this after your action", "Leave was added" or "A later change", and none named another person. No FAIL.

One part of the order could not be walked as written: in W8-1, step 6 takes the waiting Dentist off the day, so step 7 has nothing to refuse. The app says so as it happens. Step 7 was walked from one Undo earlier.

## The scenarios

### W8-1 — PASS (step 7 walked from one Undo earlier)

Steps 1 to 6, 8 and 9 on D (`w81D-…`); steps 7, 8 and 9 again in a second world on D (`w81D-7-…`); steps 1 to 3 on P, without files (`w81P-…`).

| Step | Result | What was seen | Picture |
|---|---|---|---|
| 1 | PASS | Dentist reads "AM · pending" with its remark and A.pdf; Bank stays "10:00–11:00 · approved" with B.pdf. "Approve" beside Dentist is grey; its reason is "LL (AM) holds 24 Jul, so the bid can’t be approved" (read from the button: a screenshot does not show the browser's own hover label). Undo and Redo both go. | `w81D-025-1-waiting-day24.png`, `w81D-026-1-grey-approve.png` |
| 2, 3 | PASS, D and P | Each Undo and Redo goes; the day, the state, hours, remark, file and +LVE are the same each time. | `w81D-049-3-1undo-b.png`, `w81P-024-1-grey-approve.png` |
| 4, 5 | PASS | The remark "Dentist 2" goes and comes back; Bank comes back whole, with its hours and B.pdf. | `w81D-079-5-3undo-day24.png` |
| 6 | PASS for Undo and Redo | Saving Bank at 10:30–11:00 **took the waiting Dentist off the day**. The note said "This replaces Ranger's LL bid on 24 Jul on the Leave War · Input updated", and the day's list then reads "Ranger’s LL (AM) bid was replaced by LL (Saber)" with "Dentist 2", A.pdf and "OK, seen". One Undo put Dentist back whole; Redo took it out again. It did the same in the second world. | `w81D-082-6-hours-b.png`, `w81D-083-6-bank-1030-day24.png`, `w81D-086-6-1undo-day24.png` |
| 7 | PASS (from one Undo earlier) | With Dentist back on the day, "Refuse" Dentist, "Delete" Bank and "Approve" Dentist all went. Dentist is then approved as the whole morning, "LL (AM)", its own hours gone, with its remark and A.pdf. | `w81D-7-059-7b-day24.png`, `w81D-7-062-7c-day24.png` |
| 8 | PASS, both worlds | First world: 11 down and 11 up, twice, the same at each depth. Second world, with step 7 in it: 12 down and 12 up, twice, the same at each depth. One depth holds the pair as it was made, 08:00–09:00 and 10:00–11:00. Blade's LL is the last to go and the first to come back. Under it the arrow still offers "Undo — opening bidding 15 Jul – 31 Jul"; it was left. | `w81D-134-8r1-under-blade.png` |
| 9 | PASS | After the reload the day is as the last Redo left it; both arrows are grey; a press changes nothing. | `w81D-252-9-reloaded-day24.png`, `w81D-253-9-press-grey.png` |
| "Changes" | PASS | 55 presses of the arrows, 55 lines, all on Fri 24; every other day of the week reads "No changes on … yet." | `w81D-245-chg8-fri-item.png` |

### W8-2 — PASS

- **1 to 4, PASS.** Every press goes with the ATT C on that morning. The ATT C reads "C", "AM · change it on the Inputs page". While Bank waits, its "Approve" is grey: "C (AM) holds 21 Jul, so the bid can’t be approved". The reason names the ATT C by its box, "C", not by the words "ATT C". (`w82a-019-0-both-day21.png`, `w82a-027-1-grey-approve.png`, `w82a-085-4r1-undo3-day21.png`)
- **5, PASS.** "Flu" was not touched before this step. It was deleted, undone, redone and undone, and came back at 08:00–09:00. One Redo was pressed first, so that Bank stood approved on the 21st beside it. (`w82a-142-5-3undo-day21.png`, `w82a-143-5-3undo-inputs.png`)
- **6, PASS.** 4 down to Blade's LL, 7 up. The three more on the way up are steps undone earlier and still offered: see remark 1 below.
- **7, PASS.** In the second world, filing the ATT C after Bank left Bank whole, and steps 1 and 2 gave the same. (`w82b-022-0-both-day21.png`, `w82b-033-1-1undo-day21.png`)
- After each press the Inputs list, the Leave War and the schedule's Unavailable list agreed. A waiting or refused bid is on neither Inputs nor Unavailable.
- After a reload the day was the same. (`w82a-205-9-reloaded-day21.png`)

### W8-3 — PASS

- **1, PASS.** The first Undo takes the ATT C away; the second brings Dentist back waiting, with its remark and A.pdf. Twice down, twice up, twice down: the same each time. (`w83a-052-1-2undo-day24.png`)
- **2, PASS.** Filing the ATT C takes the waiting bid out. The list says "Ranger’s LL (AM) bid was replaced by ATT C (Saber)", with "Dentist", A.pdf and "OK, seen". Bank stays, whole. ONE Undo takes the ATT C away and puts Dentist back whole. (`w83a-084-2-attc-day24.png`, `w83a-089-2-1undo-day24.png`)
- **3, PASS.** The whole-day ATT C took Bank and Dentist. The arrow then read "Undo — 2 inputs"; ONE Undo brought both back with hours, remarks and files, and the Redo took the same two again. (`w83b-042-3-1undo-day24.png`)
- The Inputs list, the Leave War and the Unavailable list agreed after each press.
- **RECORD, what tells Saber at the save:** only the passing note, after the save; nothing asks him first.
  - Step 1 (no bid there): no note was seen.
  - Step 2: "This replaces Ranger's LL bid on 24 Jul on the Leave War · Input added". (`w83a-083-2-attc-nodoc-b.png`)
  - Step 3: "Ranger's LL on 24 Jul is cut for the ATT C — that leave goes back to the balance · This replaces Ranger's LL bid on 24 Jul on the Leave War · Input added". It covers the foot of the day's window for a while. (`w83b-034-3-attc-nodoc-b.png`, `w83b-036-3-day-under-note-b.png`)

### W8-4 — PASS

On D whole; on P steps 1 to 3, without files. The Dentist of the 23rd was given the remark "Dentist 23", so that its row could be told apart on Inputs.

- **1, PASS, D and P.** "22–24 Jul", with "All 3 days" picked beside "Wed 22". (`w84D-047-1-tap-22-b.png`)
- **2, PASS, D and P.** "Nothing was decided. Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The lit "Approved" gives the same, each ending "can go back to pending." The window stays open, the line is in sight on both sizes, and nothing changed. (`w84D-049-2-refuse-b.png`, `w84D-051-2-lit-approved-b.png`, and the same names under `w84P-`)
- **3, PASS, D and P.** The Undo took back the refusal of the last Dentist refused (the 23rd): a stopped press made no step.
- **4, PASS.** "Nothing was decided. Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Only the 23rd is named.
- **5, PASS.** All three days were refused in one step and the window closed. One Undo gave back ONE leave, 22 Jul 10:00 to 24 Jul 11:00, with its remark and file. (`w84D-091-5-inputs-one.png`)
- **6, PASS.** 15 down and 15 up, twice; the same at each depth.
- **7, PASS.** With "Thu 23" picked, only the 23rd went back to waiting, with its remark and file; the 22nd and 24th stayed refused. Undo and Redo go. (`w84D-410-7-lit-refused-b.png`)

### W8-5 — PASS

- **1, PASS.** The window read "21–22 Jul · 2 days". After "Refuse": "2 decided. 1 not changed: Open his 22 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." It stays open. Mon, Wed, Thu and Fri still hold Bank approved; Tue is refused; each has its remark and file. A second line stands higher up, about placing leave: "Placing leave replaces Ranger's refused LL (AM) on Tue 21 Jul only. Its remarks and Document won't carry over." (`w85-033-1-dragged.png`, `w85-035-1-refuse-b.png`, `w85-038` to `w85-042`)
- **2, PASS.** It goes. Wed 22's Bank was by then a leave of 22–24 Jul and its window had "All 3 days" picked, so this Refuse took all three days.
- **3, PASS.** All nine presses go. At the bottom Inputs shows ONE Bank, 20 Jul 10:00 to 24 Jul 11:00. (`w85-134-3-bottom-inputs.png`)
- **4, PASS.** The first Refuse is told on 21 Jul (Bank) and 22 Jul (Dentist) alone. After the reload the same. (`w85-163-chg-tue-item.png`, `w85-165-chg-wed-item.png`, `w85-172` to `w85-177`)

### W8-6 — PASS

- **(a), P, PASS.** The remark and the delete each go back and come again; Bank never moves. (`w86Pab-052-a-6undo-day24.png`)
- **(b), P, PASS.** Filing his own ATT C said "This replaces your LL bid on 24 Jul on the Leave War · Input added". The Undo took the ATT C away and Dentist was back, waiting. His list showed no "was replaced by" line for his own filing. (`w86Pab-065-b-1undo-day24.png`)
- **(c), P and D, PASS**, each in a fresh world. The chip reads "Bidding closed". His waiting bid came back though the day is closed; Redo and Undo again go. After the reload it is as it stood and Undo is grey. (`w86Pc-041-c-3undo-day24.png`, `w86Pc-043-c-reloaded-day24.png`, `w86Dc-043-c-reloaded-day24.png`)
- He saw no "Approve" and no "Refuse": his waiting bid has "Move" and "Delete" while open, "Delete" alone once closed; Bank has no buttons.

## THE LISTS DIFFER

No row of this order carries that mark.

## Leads and remarks, not failures

1. **An old Redo is still offered after a new change.** Seen in W8-2 and again in a fresh world: Bank sent back to waiting, Undo, then "Flu" deleted on Inputs. The arrow still offered "Redo — a decision on a bid", and pressing it sent Bank back to waiting. A new change made on the Leave War for another man left an old Redo standing too. The code's own notes say this is meant: an undone step stays unless the new change touches the same record. (`w87-025-A-before-redo-day21.png`, `w87-028-A-after-redo-day21.png`)
2. **The admin's clash line says the same thing twice.** With Dentist waiting beside Bank, the Leave War's amber line on the phone reads "The input is LL (AM), but the bid is LL (AM)". Bank has set hours, 10:00–11:00, which the line does not say. The greyed "Approve" likewise calls Bank "LL (AM)". (`w81P-024-1-grey-approve.png`)
3. **On the phone nothing gives the reason for the grey "Approve".** A tap on it shows no words. The amber line above says only "Two of these can’t both stand on the same time — an admin needs to change one." (`w81P-024-1-grey-approve.png`)
4. **The member's small window leaves out his remark while bidding is open.** With only Bank left, Ranger's window shows an empty "Remarks" box; the day's list just before showed "Bank" in it. With bidding closed the small window does show "Bank". The remark itself is not lost. (`w86Pab-031-a-delete-b.png`; closed: `w86Pc-031-c-delete-b.png`)
5. **The one-day window does not say a leave's set hours.** For Bank alone it reads "LL · Placed Saber …" with "AM" lit, never 10:00–11:00. (`w84D-047-1-tap-22-b.png`)

## Not done, and limits

- W8-1 step 7 exactly as written (straight after the Redo of step 6): NOT DONE, for the reason above.
- The hover label over a grey button: its words were read from the button, not seen in a picture.
- Files on the phone: left out, as the order says. Fit, wrapping and exact looks: not judged.
- Up to six walks ran side by side on one machine, each in its own browser, so the "within 100 ms" pictures may be a little late.
- Runs that stopped on a mistake of the walking script were walked again from the start, and only the full run is here. One such mistake: a tap in the middle of an Inputs card on the phone lands on its "LATE" tag, which explains the cut-off and opens nothing; the name opens the card.
- The two lines marked "DIFF" in `steps.txt` are the first world of W8-1: step 7 found no Dentist to refuse, as said above.
- No finger drag was needed or used. W8-5's drag was by mouse.

**Pictures:** 1825 · **Branch:** `claude/cloud-walk-593-msqguard-w8`

END: 6 of 6
