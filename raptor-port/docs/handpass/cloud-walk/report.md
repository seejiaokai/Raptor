# Walk S3, MSQ-GUARD: second walker

- Commit walked: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`
- Bundle: `assets/index-CXLurc9K.js`, style `assets/index-C18fKb5H.css`
- The app's date: Wed 15 Jul 2026, 09:00 when each world opens (the Leave War marks Wed 15 Jul; entries are stamped "Wed 15 Jul, 09:00")
- Browsers: Chrome 159.0.8154.112 at 1536 × 864 (D); WebKit 26.5 at 402 × 874, touch, scale 3 (P)
- `thinking=high`
- Start 04:03 UTC, end 04:38 UTC, 25 Dec 2026
- Pictures: 1241. Every press and every state is in `steps.txt`, under the name each picture starts with.
- Branch: `claude/cloud-walk-593-msqguard-s3`

## In short

- **7 PASS, 2 FAIL, 0 NOT DONE.** The two FAILs are small and lose no data.
- No Undo or Redo of Saber's own steps was refused in 142, and none named another person. Every one gave back the whole records: state, hours, remark, file, +LVE.
- Everybody else's saved rows stayed the same to the letter.
- FAIL 1 (W8-1): a new step does not empty Redo, so Redo can still bring back an old step he had undone.
- FAIL 2 (W9-1): Approvals names the leave in the way as "LL (AM)", not by its hours.
- Strongest lead, outside the rows: the clash band says the sick leave is the bid and the leave is the input. It is the other way round.

## The scenarios

### W9-5: PASS (D)

- (a) 2: with 149 up, both Undos said "A later change touches the same thing — undo that first." Nothing changed in either squadron (`W9-5a-D-012-undo-in-149-1-0.png`, `W9-5a-D-015-undo-in-149-2.png`).
- (a) 3: back in 142, Undo, Undo, Redo, Redo, Undo, Undo all went. First Bank was approved again as "Bank two", then it was "Bank". The same after a reload.
- **RECORD** (b) 2: Undo in 149 said "A later change touches the same thing — undo that first." Mon 20 then held only "New", waiting (`W9-5b-013-undo-in-149.png`, `W9-5b-016-mon20.png`).
- (b), the hard line: the day never held "Bank" approved and "New" waiting together, on screen or in what is saved, before or after the reload (`W9-5b-reload-014-day-after-reload.png`).
- (b) 3: the first Undo in 142 took "New" away, the second brought Bank back. The same after a reload.
- As its reader: in 149 "undo that first" does not say that the later change waits in 142.

### W8-1: FAIL, on the count in step 8 only (D; steps 1, 2, 3, 5, 8 once, 9)

- Steps 1, 2, 3 and 5: every Undo and Redo went and gave back the whole records, Dentist with its remark and `A.pdf`, Bank with its hours and `B.pdf`.
- Step 1: Bank was untouched. The greyed "Approve" says "LL (AM) holds 24 Jul, so the bid can't be approved". The leave that holds the time is Bank, 10:00–11:00, and the waiting bid is itself an LL (AM), so the words do not say which (see W9-1).
- Step 8: 9 steps down, and the same picture at each of those depths on the way up. The pair stood as made, with both hours, on the way down; Blade's LL was the last to go and the first to come back. Under it the arrow offered "opening bidding 15 Jul – 31 Jul", which was left alone.
- **What failed:** at the top Redo was still lit and a tenth Redo went, 10 up against 9 down. It refused Dentist, a step undone before Bank was deleted (`W8-1-deep`).
- Seen again in a fresh world: refuse Dentist, Undo, delete Bank (a new step). Redo stays lit, "Redo — a decision on a bid". Pressed, it refuses Dentist, and that is saved (`W8-1-redo-pair-016-arrows.png`, `W8-1-redo-pair-019-day-after.png`, `W8-1-redo-pair-022-reload.png`).
- It is not only this pair. Place an LL for Ranger, Undo, place an LL for Cutter: Redo still puts Ranger's back (`W8-1-redo-plain-007-arrows.png`). If keeping Redo after a new step is as meant, this row is a PASS.
- Step 9: the day is as the last Redo left it, that tenth one. Both arrows are grey and pressing them changes nothing.
- "Changes" on Fri 24: each Undo and Redo has its own line, on that day only (`W8-1-steps-049-changes-Fri-Item.png`).

### W8-2: PASS (D; steps 1, 2, 4, 5)

- Every Undo and Redo went with the ATT C standing on that morning. None said the ATT C holds the day.
- While Bank waits its "Approve" is grey: "C (AM) holds 21 Jul, so the bid can't be approved" (`W8-2-013-bank-waits.png`).
- Step 4 needs three steps, so "Delete" was pressed once as the third.
- Step 5: "Flu" went only when deleted, came back with 08:00–09:00, went on the Redo and came back again.
- The Inputs list, the Leave War and the schedule's Unavailable list said the same wherever all three were read: at the start, with Bank waiting, after its Undo, with Bank refused, and after every press of step 5. After the other arrow presses only the Leave War and what is saved were read.

### W8-3: PASS (D; all three steps)

- Step 1: the first Undo took the ATT C away, the second brought Dentist back waiting, with remark and file.
- Step 2: the day says "Ranger's LL (AM) bid was replaced by ATT C (Saber)", with "Dentist", `A.pdf` and "OK, seen". Bank stayed whole. One Undo took the medical away and put Dentist back (`W8-3-step2-012-after.png`).
- Step 3: one Undo brought back Bank with its hours and the waiting Dentist, both with their files. The Redo took the same things and nothing more.
- After a reload the same whole records, in all three.
- **RECORD**, what tells Saber at the save. Step 2: "This replaces Ranger's LL bid on 24 Jul on the Leave War · Input added". Step 3: "Ranger's LL on 24 Jul is cut for the ATT C — that leave goes back to the balance · This replaces Ranger's LL bid on 24 Jul on the Leave War · Input added" (`W8-3-step3-011-note-at-save.png`).
- "Changes" was read for steps 1 and 3. For step 2 it was opened on the wrong week, so it is not judged there.

### W9-3: PASS (D; World A 1, 3, 4; World B 5, 7)

- After every press compared, everybody else's rows on Inputs had the same words in the same order, and their saved rows were the same to the letter: 69 rows in World A, 70 in World B. In World B the last Redo and Undo of step 5 were compared through Ranger's own records only.
- "Changes" has no line about the others but the ones for their own leave being placed.
- Step 5: "3 decided. 1 not changed: Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Bank refused on the 22nd and 24th, Dentist refused on the 23rd, Bank still approved on the 23rd (`W9-3-B-007-refuse-3.png`).
- Every Undo gave the leave back as one row, not pieces.
- Step 7: no refused bid was in the way, because step 5 ends undone.

### W8-4: PASS (D; steps 2, 4, 5, 6 once)

- Step 2: "Nothing was decided. Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." For the lit "Approved" the same, with "can go back to pending." No day changed (`W8-4-012-refuse-all3.png`).
- Step 4: only 23 Jul is named.
- Step 5: all three days went in one step. One Undo returned one leave, 22–24 Jul, 10:00–11:00, with remark and file.
- Step 6: 15 down, 15 up, the same whole records at each depth.
- The reload was walked in a second world, without step 2: the same after it (`W8-4-reload`).

### W8-5: PASS (D)

- Step 1: "2 decided. 1 not changed: Open his 22 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The window stayed open. Mon, Wed, Thu and Fri still held Bank approved; Tue was refused (`W8-5-010-refuse-2.png`).
- Step 2 went. Step 3: all went, and at the bottom Inputs showed one Bank, Monday to Friday.
- Step 4: the first Refuse is told on 21 and 22 Jul alone. After the reload the same.

### W9-1: FAIL, on the words only (P; steps 1, 2, 4, 5)

- Step 1: "All 5 days" was picked, and the lit "Approved" sent all five back to waiting.
- Step 2: Ranger has one line for the five days. Both days are named, each once, nothing was approved in part, and the count stayed 14 before and after.
- **What failed:** the words are "LL (AM) holds 22 Jul, so the bid can't be approved. LL (AM) holds 24 Jul, so the bid can't be approved." The row asks for "LL 08:00–09:00". The line refused is itself Ranger's "LL · 20–24 Jul AM", so the reason seems to name the bid itself, while the day's list calls the same leave "08:00–09:00" (`W9-1-P-023-after-approve.png`).
- Step 4: the whole line went as one, "Refused Ranger's LL (AM) · Mon 20 – Fri 24 Jul", and the note's Undo brought all five days back.
- Step 5: only 22 Jul is named and the old words are gone. With one day the sentence has no full stop; with two it has.
- **RECORD:** when the red words come, "Approve" and "Refuse" move down, 59 px with two days and 29 px with one. Both stay in sight and in reach. With "Jul" picked there was no line below, so its push down was not seen.
- How it reads: the two sentences run on in a narrow column of about nine short lines (`W9-1-P-023-after-approve.png`). How they wrap is NOT DONE, as ordered.
- After a reload: still waiting on all five days, as the screen said.

### S3-X: PASS (D)

- 1, hours that touch, 08:00–10:00 beside 10:00–11:00: Delete, Undo, Redo, whole records. After the reload `A.pdf` opened and showed its own words (`S3-X-data-touch-021-open-file.png`).
- 1, an ATT C 11:00–13:00 across noon: it took the approved morning and the waiting afternoon, and the note said so. One Undo brought both back.
- 1, a waiting bid with no remark and only a file: Delete, Undo, Redo, whole records, the file still on it after the reload.
- 2, a fast double tap: Undo took two steps, Redo two steps, and the day and the notes said so.
- 2, two Undos on the Inputs page for steps made on the Leave War: both went.
- 2, **RECORD** the only refusal: in 149, "A later change touches the same thing — undo that first." Back in 142 one Undo went.
- 2, Undo with January on screen: it went and brought 24 Jul into sight.
- 3: after every one, what is saved was what the screen said.

## THE LISTS DIFFER

No row of this order carried that mark.

## Leads, outside the rows

1. **The clash band has it the wrong way round.** With an ATT C filed on Tue 21 Jul and Bank waiting beside it, the band over the Leave War reads "1 clash with the schedule · Ranger · Tue 21 Jul · The input is LL (AM), but the bid is C (AM). Decide the bid ›". The ATT C is the input and the LL is the bid. Seen in two worlds, and again after a reload (`LEAD-clash-band-004-band.png`, `LEAD-clash-band-008-band.png`). For the PAIR it reads "The input is LL (AM), but the bid is LL (AM)", which tells the reader nothing.
2. **Redo's refusal speaks of undoing.** Place an LL on a day, Undo, place an OL there, Redo: "You changed this somewhere else after this action — it can't be undone now." He pressed Redo, and the change was on the same day (`W8-1-redo-plain`, second world).
3. **"Undo — a decision on a bid" names neither the man nor the leave**, on the arrow, in the passing note and in "Changes". "Undo — 2 inputs" is the same. "Undo — removing Ranger's bid" does name him.
4. An ATT C of 11:00–13:00 stands on the Leave War as "C · AM" alone, though it runs past noon and took the afternoon bid out (`S3-X-data-noon-010-after.png`).
5. When the clash band appears, the whole grid under it moves down about 15 px on D.

## What was not walked, and limits

- Left out because the order gives them to others: the steps not named above, and every P part but W9-1's.
- A control out of sight was scrolled to by the script before the press; each time is marked "(out of sight or covered …)" in `steps.txt`. In almost every case it was a far-down row, or the month button after coming back to a scrolled page.
- On P no files were attached, as the brief says.
- The Inputs rows were read from the whole list on the page. Their pictures show only the top of that list, so July is not in sight in them.
- The first pictures come straight after the press and hold whatever the app had drawn by then.
- Left out of the folder: five scripts that only learned where the controls are, and tries stopped by a mistake of my own script. Among those was a phone try that pressed Ranger's January line in Approvals; it was walked again on the right line.
- No page error or console error was seen in any run.
- Pushed once, at the end, not after every three or four scenarios.

END: 9 of 9
