# Walk S2a, second walker: "Changes" and a man between two squadrons

- Commit: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`. Bundle: `index-CXLurc9K.js`.
- The app's date: Wed 15 Jul 2026 09:00, UTC+08:00, set before each world opened and left running (one extra world was run on to Thu 16 Jul 09:00, said where it counts).
- Browsers: desktop, the installed Chrome 159.0.8154.112 at 1536 × 864. Phone (P), WebKit 26.5 at 402 × 874, touch, scale 3. Playwright 1.62.1.
- `thinking=high`
- Start 04:01 UTC, end of walking 04:25 UTC, 25 Dec 2026. Several worlds ran side by side, each in its own browser.
- Every press and every line read is in `steps.txt`. In a picture's name: the world, a running number, the step; `-press` is the first frame, taken about 60 to 100 ms after the press; `-d` desktop, `-p` phone.

| Scenario | Verdict |
|---|---|
| W3-4 | PASS (D and P) |
| W4-1, steps 3 to 7 | PASS (D and P), one RECORD |
| W6a-1 (planted) | PASS (D) |
| W6a-2 (planted) | PASS (D), one RECORD asked for |
| S2a-X | PASS (D), several RECORDs |

No FAIL. No page error in any world.

## W3-4: a man put into and taken out of a shared input. PASS

Three worlds on D, three on P, and one more on each for ALL AVAIL.

- **Lines.** "Ranger · Sync 22 Jul–24 Jul · taken out", then "Ranger · Sync 22 Jul–24 Jul · added"; the same with LL and with OD. Each stood once on "Week", Wed, Thu and Fri. By Who listed the same number of lines as by Item wherever both were read (118 readings over the whole walk, no difference). `W3-4a-025-chg-1-out-Wed-d.png`, `W3-4b-073-chg-3-back-Thu-d.png`.
- **Meeting, "taken out".** Led to the meeting's own row on the day picked, though Ranger was out of it. On Wed the mark is drawn round Hunter's name on that row, not round the whole row; on Thu and Fri it is round the whole row under Personal Inputs. `W3-4a-024-tap-1-out-Week-0-p.png`, `W3-4a-084-tap-3-back-Thu-0-p.png`.
- **Meeting, "added".** Led to Ranger's place on it. `W3-4a-090-tap-3-back-Week-0-d.png`.
- **LL and OD, "taken out" while he was out.** Plain text, with "This change has no place on this page to go to". `W3-4b-057-chg-2-redone-Thu-d.png`.
- **LL and OD, "added".** Led to Ranger's own row on each day, never Hunter's. `W3-4b-090-tap-3-back-Thu-0-d.png`.
- **Undo and Redo.** After Undo "taken out" led to Ranger again; after Redo it was as before Undo (meeting row, or plain text).
- **Step 4.** The picker does not offer ALL AVAIL for three days ("ALL AVAIL is for one day"), so the meeting was cut to Wed 22 first. "ALL AVAIL · Sync 22 Jul · added" was told once and led to the ALL AVAIL puck. `W3-4aa-023-chg-4-allavail-Week-d.png`, `W3-4aa-032-tap-4-allavail-Week-0-d.png`.
- **Step 5.** All older lines stayed listed, none a button, and none led anywhere. `W3-4a-127-chg-5-deleted-Week-d.png`.
- **Saved.** After a reload the lines were the same and the saved men, days and kind matched them; the Leave War (D) agreed.
- RECORD: after the delete the heading reads "Input · Hunter · Sync", though Cutter was in the meeting too; the line under it names both ("Cutter, Hunter · Sync deleted"). Same picture.

## W4-1, steps 3 to 7. PASS

The set-up and steps 1 and 2 held what the rest needs: Hex's remark cleared the four names, "2 pending" became "3 pending", and only Hex's row was dotted on the week, the board and the working copy. `W4-1m-016-2-hex-remark-week-d.png`, `W4-1m-018-2-hex-remark-view-d.png`. (While the caret still stood in the next box of the same section, the week had not yet drawn the dots; they came as soon as it was left. `W4-1-016-2-hex-remark-week-d.png`.)

- **3.** "remarks dentist", "OD added" (Hex's own) and "Hex · … · taken out" each lit Hex's own row, from "Week" (on Mon) and on Mon, Tue and Wed. The window stayed open; on P it became the bar "History on · 14 changes · Show ▴". The line in "To go out", "Hex · OD … his own now — 06:00–18:00", lit Hex's row too. `W4-1-042-tap-3-Tue-0-d.png`, `W4-1r-026-tap-3-Week-0-p.png`, `W4-1-059-togo-3-0-d.png`.
- RECORD for step 3: the first line, "Cutter, Dash, Hex, Scope · OD added · 20 Jul–22 Jul", names Hex with the others and lit **Cutter's** row. It is the filing of the whole input, and he is the first left in it. I read it as the known "goes to the input's first row", though this line does name the four. `W4-1-048-tap-3-Tue-3-d.png`.
- **4.** After Undo the "taken out" line led to Hex's row in the shared input, and the two lines about his own input were plain text; the mark was gone. After Redo all led to his own row and the mark was back. `W4-1-070-tap-4-undone-Tue-12-d.png`.
- **5.** Dash taken out: "Dash · OD 20 Jul–22 Jul · taken out" was plain text on "Week" and each day.
- **6.** Dash put back: both lines were buttons and lit Dash's row on each day. `W4-1-130-tap-6-Tue-0-d.png`.
- **7.** Hex sick on Tue alone (ATT C): its line lit the sick leave's row on Tue; his OD lines lit his OD row on Mon, Tue and Wed, never the sick leave. `W4-1s-052-tap-7-Tue-0-d.png`, `W4-1s-054-tap-7-Tue-1-d.png`.
- **8, looked at only as the "saved" check.** AL1 published, then a reload: Hex's two rows wore the mark, the row above and below did not, the same before and after the reload. `W4-1s-071-8-AL1-week-d.png`, `W4-1s-074-8-reloaded-week-d.png`.
- Step 9 was not mine and was not walked.
- One run of mine went wrong at step 7 (my script pressed a button it took for an answer); steps 7 and 8 were walked again in a fresh world. The pictures of both are here (`W4-1-…` and `W4-1s-…`).

## W6a-1: Ranger's own things across his move. PASS, planted

Asserted first: on 142's Leave War he stands to Wed 15 and is hatched from Thu 16; on 149's he is hatched to Wed 15 and stands from Thu 16. `W6a-1a-010-assert-142-d.png`, `W6a-1a-011-assert-149-d.png`. 142 was read by Saber, 149 by Kestrel. As a change of person empties Undo, the cut, its Undo and its Redo each had a world of its own.

- **1, planted.** 142: "Physio · dates 14 Jul–17 Jul → 16 Jul–17 Jul", on Tue 14 and Wed 15 only, no word of "Room 5", plain text. 149: that line and "Physio 16 Jul–17 Jul · remarks Room 2 → Room 5", on Thu 16 and Fri 17 only, both leading to the entry. `W6a-1a-023-chg-1-cut-u142-Wed-d.png`, `W6a-1a-037-chg-1-cut-u149-Thu-d.png`.
- **Undo and Redo, planted.** "Undo — Ranger's Physio" and "Redo — Ranger's Physio" in both squadrons, on those same days. What was saved went back and forth with them. `W6a-1au-021-chg-1-undone-u142-Week-d.png`, `W6a-1au-032-chg-1-undone-u149-Week-d.png`, `W6a-1ar-023-chg-1-redone-u142-Week-d.png`, `W6a-1ar-030-chg-1-redone-u149-Week-d.png`.
- **2, planted.** 142 on the 15th only: "LL 15 Jul · remarks Trip → Trip home". 149 on the 16th and 17th: "LL 16 Jul–17 Jul · remarks Trip → Trip home". `W6a-1b-020-chg-2-remark-u142-Week-d.png`, `W6a-1b-035-chg-2-remark-u149-Week-d.png`.
- **3, planted.** The same for the medical (ATT C). `W6a-1c-020-chg-2-remark-u142-Week-d.png`, `W6a-1c-035-chg-2-remark-u149-Week-d.png`.
- **4 and 5, planted.** "Huddle added · 15 Jul–17 Jul", then "Huddle deleted · 15 Jul–17 Jul": in 142 on the 15th only, in 149 on the 16th and 17th. After the delete no line was a button. `W6a-1d-014-chg-4-filed-u142-Week-d.png`, `W6a-1d-025-chg-4-filed-u149-Week-d.png`, `W6a-1d-040-chg-5-deleted-u142-Week-d.png`, `W6a-1d-047-chg-5-deleted-u149-Week-d.png`.
- **No edit on another man's row, planted.** On 15 Jul in 142, Blade's leave opened with "Only Blade or an admin can change this." and no Save or Delete; a press on Hunter's and Blade's days on the Leave War opened nothing. For the 149 side I ran the clock on to Thu 16 Jul at the sign-in card: Ranger then stood in 149, Osprey's meeting opened with "Only Osprey or an admin can change this.", and Osprey's and Kestrel's days opened nothing. `W6a-1e-013-other-open-d.png`, and the `W6a-1f-…` pictures.
- **Saved.** The same lines and values after a reload. Undo was greyed after the change of person.
- Seen beside it, from the planting and not from the app: lines of things made before the move stand in 142 on 16 and 17 Jul too, as plain text.

## W6a-2: a meeting both squadrons hear of. PASS, planted

- **1, planted.** "Ranger · Sync 15 Jul–17 Jul · taken out" in 142 on 15, 16 and 17, and in 149 on 16 and 17, the same words, once each; "· added" the same. In 142 the line opened the meeting on each day. In 149 it was plain text while he was out, and opened the meeting once he was back. `W6a-2A-040-tap-1-out-u142-Week-0-d.png`, `W6a-2A-053-chg-1-out-u149-Thu-d.png`.
- **Undo and Redo, planted.** Told in both, on those days. Their own words differ: 142 says "Undo — Hunter's Sync", 149 "Undo — Sync for 2 people". RECORD.
- **2, planted.** 149 heard one line only, "Ranger · Sync 15 Jul–17 Jul · taken out", by the old name; nothing of the new title, hours or remark. 142 heard all four. `W6a-2C-041-chg-1-out-u149-Thu-d.png`, `W6a-2C-019-chg-1-out-u142-Week-d.png`.
- **3, planted.** Lines as in 1. **The RECORD asked for:** 149's "taken out" line **is a button and leads to the meeting** (its row under Personal Inputs on Thu 16 and Fri 17, holding Cutter and Hunter), from "Week" and from each day, before and after Undo and Redo. `W6a-2B-058-tap-1-out-u149-Week-0-d.png`, `W6a-2B-060-tap-1-out-u149-Thu-0-d.png`.
- **4, planted.** "Take yourself out of this input? It stays for the other person." → "You are out of this input". Told in both, with Ranger as the one who did it. `W6a-2D-015-takeme-d.png`, `W6a-2D-017-takeme-yes-d.png`, `W6a-2D-020-chg-4-self-u142-Week-d.png`, `W6a-2D-034-chg-4-self-u149-Week-d.png`.
- **Saved.** The same after a reload in all four worlds.

## S2a-X: make it go wrong. PASS

No tap landed on another man's input or in another squadron, no line was told twice, none was lost, and what was saved after a reload agreed with "Changes" in all three worlds.

- **Men out one by one.** Each told once. The last man cannot be taken off: the press leaves him picked, and Save then changed nothing and wrote no line. `S2a-Xa-021-last-off-d.png`.
- **The same man twice.** Two fast presses on Hunter left him out, a third put him in once; one "added" line, one man saved.
- RECORD: the very same OD filed for Ranger a second time was taken without a word, and he then stood on two OD rows for the same days. Each input's line led to its own input's row. `S2a-Xa-052-chg-2-twice-Week-d.png`.
- **A remark of spaces only** was saved as empty: "remarks Room 1 → —". Spaces over an empty remark wrote no line.
- RECORD: **a title of spaces only** was taken; the meeting lost its title and reads "title Hunter → Meeting". `S2a-Xb-096-chg-5-title-Week-d.png`.
- **A title that is another man's callsign.** A meeting titled "Hunter" for Ranger and Cutter: its lines led to that meeting every time, never to Hunter. "Ranger · Hunter 22 Jul–24 Jul · taken out" is hard to read, but that is the title given.
- **"Changes" open, then 149 picked.** The window closed by itself. A press where the line had been landed on what then lay there, the "ALL" name in the crew list, which lit; the second press put it out. 149's "Changes" listed nothing afterwards. `S2a-Xc-019-spot-149-d.png`, `S2a-Xc-021-spot-149-again-d.png`.
- **Another week picked.** The window closed too; the press again fell on the "ALL" name in the crew list. `S2a-Xc-031-spot-otherweek-d.png`.
- **Undo with "Changes" open on Sunday.** It took back the right step, the window stayed open on Sunday and rightly listed nothing there; Wed to Fri told the Undo. `S2a-Xc-036-undo-sunday-d.png`.
- RECORD, **plain lines I had expected to be buttons:** one. After a three-day meeting was cut to Wed 22 alone, on Thu and Fri the line "Sync added · 22 Jul–24 Jul" is plain text while "dates 22 Jul–24 Jul → 22 Jul" beside it is a button that leads to Wed. `W3-4aa-027-chg-4-allavail-Thu-d.png`.

## Lead: Undo with 149 on screen took back a change made with 142 on screen

The legend says Undo takes back only steps "made with that squadron on screen". In W3-4 (three worlds, D) Saber put Ranger back into the input with 142 on screen, picked 149 and pressed the lit Undo. It offered "Undo — LL for 2 people" and did it: "Undid: LL for 2 people". Back in 142 Ranger was out of the leave, and still was after the reload. 142's "Changes" told the Undo. The code's own comment says this is meant for a request, a person or an account ("everyone's, whatever schedule is on screen"), so I write it as a lead, not a FAIL: the legend and the app differ, and in 149 nothing on that page shows what was taken back except the short note. `W3-4b-101-in149-d.png`, `W3-4b-103-undo-in149-d.png`.

## THE LISTS DIFFER

No row of mine carried this mark. The one point the designers left open is the RECORD under W6a-2, step 3.

## Not walked, or not judged

- W4-1 step 9 (not mine); fit, wrapping and exact looks (judged elsewhere).
- W6a-1, W6a-2 and S2a-X are D only, as ordered. On P the Undo from 149 and the Leave War reading were left out.
- Files: none were attached; "No document" was answered where asked. No finger drag was needed.
- My first phone try at W3-4 pressed the LATE tag instead of the card, so its steps never acted. It was thrown away and walked again; its pictures are not here.
- The `probe-…` pictures are a trial of the script, before the walk.

Pictures: 2415, cut to 256 colours, not cropped. Branch: `claude/cloud-walk-593-msqguard-s2a`.

END: 5 of 5
