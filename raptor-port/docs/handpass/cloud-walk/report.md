# Walk S1a: second walker, the second "Refuse" on one man (MSQ-GUARD)

- Commit walked: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`. Bundle: `index-CXLurc9K.js`, `index-C18fKb5H.css`.
- Date the app shows: Wed 15 Jul 2026, 09:00 (UTC+08:00).
- Browsers: D = installed Chrome 159.0.8154.112 at 1536 x 864; P = WebKit 26.5 at 402 x 874, touch, scale 3; touch Chrome 159.0.8154.112 at 402 x 874.
- thinking=high
- Start 04:01 UTC, end 04:30 UTC, 25 Dec 2026.
- Every world was fresh, on real storage, signed in as Saber. The man was Ranger; his 20 to 24 Jul were empty in every world. No page error and no console error in any world.
- P keeps no file, so files were left out there. The file part of the phone was walked in touch Chrome (steps 2, 3, 6 and 7 of W1-1).

## In short

| Row | Verdict |
|---|---|
| W1-1 | **FAIL** on three points (the buttons move at press 3; press 6 gives a reason that names nothing; on a phone the grey "Approve" gives no reason). The rest PASS |
| W1-2 | PASS |
| W1-5 (b), (c), (d) | PASS |
| W2a-2 steps 1, 3, 4 | PASS |
| W2b-1 | PASS, D and P (one lead: the buttons move there too) |
| S1a-X | **FAIL** on one point (Undo pressed with 149 on screen took the file off a 142 leave, and that was saved). The rest PASS |

## The faults, each seen at least twice in fresh worlds

1. **Undo in 149 undoes a step made in 142, and out of turn (S1a-X, D).** In 142 the last step was the "Refuse" on Dentist. With 149 on screen the Undo arrow was live and read "Undo — Ranger's LL (10:00–11:00)". Pressed, it said "Undid: Ranger's LL (10:00–11:00)" over 149's grid, where Ranger does not stand. Back in 142 the file `B.pdf` was gone from Bank, while the newer "Refuse" still stood. After a reload the file was still gone. The note does not say a file was taken off. Pressing Undo and Redo in 142 afterwards did not bring it back. Pictures: `X-sqn-05-pick-149.png`, `X-sqn-06-undo-in-149-a.png`, `X-sqn-07-undo-in-149.png`, `X-sqn-10-back-142.png`, `X-sqn-12-reload.png`; first try `X-sqn1st-07-undo-in-149.png`, `X-sqn1st-10-back-142.png`, `X-sqn1st-19-reload.png`. Against the order's "Undo and Redo take back only the signed-in person's own steps, made with that squadron on screen".
2. **The lit "Refused" on Dentist answers only "Couldn’t change that" (W1-1 press 6; D, P and touch Chrome).** Nothing is lost, but the line does not name what holds the time or say what to do. Pictures: `W11D-11-6-lit-refused-dentist.png`, `W11P-11-6-lit-refused-dentist.png`; second tries `W11bD-09-6-lit-refused.png`, `W11bP-09-6-lit-refused.png`, `W11bT-10-6-lit-refused.png`.
3. **Every button of both rows moves up under the finger when the amber line first appears (W1-1 press 3; D, P and touch Chrome).** The list grows by the line and slides up 22.7 px; a button is 31 px high. At the very spot where "Refuse" was pressed there is then Bank's Remarks box: a second press there landed on the box, not on "Refuse". Nothing was written by it. On P press 4, whose line takes two lines, moves them up a further 16.6 px, and press 5 moves them back down by as much. On D presses 4, 5 and 6 moved nothing. Pictures: `W11bD-03-2-refuse-dentist.png` then `W11bD-06-first.png`; `W11bP-03-2-refuse-dentist.png` then `W11bP-06-first.png`; `W11P-05-3-refuse-bank.png` then `W11P-07-4-lit-approved-bank.png`.
4. **On a phone the grey "Approve" gives no reason (W1-1 press 7; P and touch Chrome).** A tap on it showed nothing at all, and a long press in touch Chrome showed nothing either. The reason sits only in the button's mouse-over text. Pictures: `W11bP-05-grey.png`, `W11bT-05-grey.png`, `W11bT-06-grey-long.png`, `W11P-13-7-grey-approve.png`.

## W1-1 · the day's list: refuse one, then the other · D and P: FAIL (faults 2, 3 and 4), the rest PASS

- Set-up: on D each file went on with its leave; the change of hours kept both remarks and both files. PASS. `W11D-01-pair.png`, `W11P-01-pair.png`.
- 2 PASS. Dentist reads "AM · refused", lit "Refused", with "Dentist" (and `A.pdf` on D). `W11D-03-2-refuse-dentist.png`, `W11P-03-2-refuse-dentist.png`. No button that stayed moved; "Move" went and "Delete" took its place in Dentist's row (x 906 to 771 on D, 293.5 to 204 on P).
- 3 PASS for the words and the record: "Delete the refused LL (AM) first. Then this LL can be refused." Bank stays approved, 10:00–11:00, its remark and file whole. The line is in sight at the list's foot, on P too. FAIL for the buttons (fault 3). `W11D-04-3-refuse-bank-a.png`, `W11D-05-3-refuse-bank.png`, `W11P-04-3-refuse-bank-a.png`, `W11P-05-3-refuse-bank.png`.
- 4 PASS. "Delete the refused LL (AM) first. Then this LL can go back to pending." Still approved. `W11D-07-4-lit-approved-bank.png`, `W11P-07-4-lit-approved-bank.png`.
- 5 PASS. Fast double tap: the line of 3 again, nothing else pressed. `W11D-08-5-double-a.png`, `W11D-09-5-double.png`, `W11P-09-5-double.png`.
- 6 FAIL. RECORD, the exact words: "Couldn’t change that" (no full stop). Dentist stays refused with its words and file. `W11D-11-6-lit-refused-dentist.png`, `W11P-11-6-lit-refused-dentist.png`.
- 7. Dentist was never sent back, so there was nothing to refuse again. The grey "Approve" cannot be pressed: PASS. Its mouse-over text on D is "LL (AM) holds 24 Jul, so the bid can’t be approved": PASS. It was read from the button, since the browser's own mouse-over box does not come out in a picture. `W11D-13-7-grey-approve.png`. On P no reason is shown: FAIL (fault 4).
- 8 PASS. Closed, opened again, reloaded, opened again: one refused morning bid "Dentist" and one approved leave "Bank" 10:00–11:00, remarks and files as they stood. `W11D-14-8-open-again.png`, `W11D-15-8-after-reload.png`, `W11P-15-8-after-reload.png`. On D both files open, each with its own words. `W11D-17-8-file-A.png`, `W11D-19-8-file-B.png`.
- **THE LISTS DIFFER.** Seen: nothing moved, as designer 2 has it. Before press 2, after 2 and after 3 alike: +LVE 12 with 8 under it, War bal 12, Pending 2.5. `W11Df-02-bal0.png`, `W11Df-05-bal2.png`, `W11Df-06-grid2.png`, `W11Df-09-bal3.png`.

What each state shows, from the pictures above:

| State | Button lit | Line at the foot | +LVE | Undo arrow |
|---|---|---|---|---|
| both approved | Approved, Approved | none | 12 / 8 | the hours or the file |
| Dentist refused | Refused, Approved | none | 12 / 8 | "a decision on a bid" |
| after each stopped press | Refused, Approved | the amber words | 12 / 8 | "a decision on a bid", unchanged |
| after the reload | Refused, Approved | none | 12 / 8 | empty |

## W1-2 · doing what the line says, then Undo and Redo to the bottom and back · D: PASS

- 1. "Delete" on the refused Dentist takes it out at once and the list closes. `W12-05-1-delete-dentist.png`.
- 2 PASS. With one leave left the day opens its own window, not a list. "Refuse" goes: "LL (AM) · Refused", the bid's remarks “Bank”, its file still there as a clip with 1. +LVE 12.5 / 7.5. `W12-06-2-open.png`, `W12-08-2-refuse-bank.png`, `W12-09-2-after.png`.
- 3 PASS. First Undo: Bank approved, "Bank", `B.pdf`, `W12-12-3-undo1-day.png`. Second: Dentist's refused bid back with remark and file, beside Bank at 10:00–11:00, `W12-15-3-undo2-day.png`. Third: Dentist approved, 08:00–09:00, `W12-18-3-undo3-day.png`.
- 4, 5 and 6 PASS. The same steps forward, back and forward, none refused, and no "Leave was added…". `W12-21-4-redo1-day.png` to `W12-45-6-redo3-day.png`. After the reload Bank is the refused bid, as the screen said: `W12-46-6-reload.png`. Blade's LL of 8 Jul stood throughout.
- 7 PASS. RECORD: "Approve" brings Bank back as "LL (AM) · Approved", its hours gone, remark and file kept, +LVE 12 / 8; the same after a reload. `W12-48-7-approve-bank.png`, `W12-49-7-after.png`, `W12-51-7-reload.png`.
- NOT DONE: "Changes" for this row. After the reload the page had gone back to the week of 13 Jul, so the picture `W12-50-7-changes.png` shows that week, which is empty.

## W1-5 · Undo puts leave back beside a refused bid · D: PASS for (b), (c), (d)

- (b) PASS. Bank deleted on the Inputs page (it went at once, no question). Undo, Redo, Undo all went. Bank is back approved at 10:00–11:00 with "Bank" and `B.pdf`, and the refused Dentist is untouched beside it, also after a reload. `W15b-07-b-0-taken.png`, `W15b-10-b-1-undo-day.png`, `W15b-13-b-2-redo-day.png`, `W15b-16-b-3-undo-day.png`, `W15b-18-b-reload.png`.
- (c) PASS. Bank changed to 13:00–14:00. Undo gave 10:00–11:00, Redo gave 13:00–14:00, Undo gave 10:00–11:00, words and file whole each time. `W15c-07-c-0-taken.png`, `W15c-10-c-1-undo-day.png`, `W15c-13-c-2-redo-day.png`, `W15c-16-c-3-undo-day.png`.
- (d) PASS. Dentist approved again, 08:00–09:00, both leaves whole, the same after a reload. `W15c-20-d-day.png`, `W15c-21-c-reload.png`.
- Nowhere "changed this after your action". "Changes" lists each Undo and Redo on Fri. `W15b-17-b-changes.png`, `W15c-17-c-changes.png`.

## W2a-2 · a stopped press writes nothing; Approve in that window · D: PASS for steps 1, 3 and 4

- 1 PASS. The drag of the one box opened "Ranger 24 Jul · 1 day". After "No cover" and "Refuse": "1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." "No cover" is still in the box, nothing decided, and the Undo arrow still names the step before, "a decision on a bid". `W2a2-04-1-drag.png`, `W2a2-06-1-refuse.png`. I then emptied the box and closed it: neither leave carried "No cover", nor after a reload. `W2a2-09-1-day.png`, `W2a2-10-1-reload.png`.
- 3 PASS. ✕ with the words still in the box: both leaves then read "No cover". One Undo put "Dentist" and "Bank" back. `W2a2-15-3-close.png`, `W2a2-16-3-day.png`, `W2a2-19-3-undone.png`.
- 4 PASS. "1 not approved: LL (AM) holds 24 Jul, so the bid can’t be approved." Nothing approved or lost, the same after a reload. `W2a2-22-4-approve.png`, `W2a2-25-4-day.png`, `W2a2-26-4-reload.png`.

## W2b-1 · the one-day window on a leave of several days, and one day of it · D and P: PASS

- 1 PASS. Titled "Ranger 21–24 Jul", "All 4 days" picked. `W2b1D-09-1-tap-wed.png`, `W2b1P-09-1-tap-wed.png`.
- 2 PASS. "Nothing was decided. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The four days unchanged; the line is in sight just under the buttons. `W2b1D-11-2-refuse-all.png`, `W2b1P-11-2-refuse-all.png`.
- 3 PASS. The same, ending "can go back to pending." `W2b1D-13-3-lit-approved.png`, `W2b1P-13-3-lit-approved.png`.
- 4 PASS. "Wed 22" alone refused; Bank stands on Tue, Thu and Fri with its remark (and file on D). `W2b1D-18-4-d21.png`, `W2b1D-19-4-d22.png`, `W2b1Dc-04-thu.png`, `W2b1D-20-4-d24.png`; `W2b1P-18-4-d21.png`, `W2b1P-19-4-d22.png`, `W2b1P-20-4-d24.png`.
- 5 PASS. "Changes" has one line for it, on Wed: "LL (10:00–11:00) approval taken back — refused · 22 Jul", with the man's name in the heading by Item and by Who alike. (Wed's own tab also shows the earlier stretch of the dates.) `W2b1Dc-05-week-item.png`, `W2b1Dc-07-wed-item.png`, `W2b1Dc-09-wed-who.png`, `W2b1Dc-11-week-who.png`, `W2b1P-21-5-changes.png`. Undo gave Wed back approved, Redo refused it again. `W2b1D-24-5-undo-wed.png`, `W2b1D-27-5-redo-wed.png`, `W2b1P-24-5-undo-wed.png`, `W2b1P-27-5-redo-wed.png`.
- 6 PASS. After "Delete" on 24 Jul's refused one, "Refuse" on "All 4 days" goes: all four days refused, "Bank" and its file kept, and the same after a reload on both sizes. `W2b1D-33-6-tap-wed.png`, `W2b1D-36-6-d21.png` to `W2b1D-41-6-reload-d24.png`, `W2b1P-37-6-d22.png`, `W2b1P-39-6-reload-d21.png` to `W2b1P-41-6-reload-d24.png`.
- An earlier phone run is not used: my tap on the input's card fell on its LATE chip, so the leave was never stretched. Its pictures begin `W2b1Pmiss-`.

## S1a-X · make it go wrong, one man · D: FAIL (fault 1), the rest PASS

RECORD, the words of every refusal, and what was saved:

- Hours that touch (08:00–10:00 and 10:00–11:00). Second "Refuse": "Delete the refused LL (AM) first. Then this LL can be refused." Lit "Approved": "Delete the refused LL (AM) first. Then this LL can go back to pending." Saved after a reload is what the screen said. PASS. `X-touch-05-2-refuse-second.png`, `X-touch-10-5-reload.png`.
- The same hours twice. The app does not take them, so the pair cannot be made: on the Inputs page "Ranger already has LL on 24 Jul (08:00–09:00) — LL can't overlap it". Bank then stays in the afternoon, and there both can be refused, each with remark and file, saved so. PASS. `X-same-01-input-refused.png`, `X-same2-05-2.png`, `X-same2-06-reload.png`.
- 11:00–13:00 beside the refused morning. The same two refusals; saved as shown. Once Dentist is deleted the refusal goes, and Bank becomes "LL (AM) · Refused" with its remark and file. Two Undos put both back, 11:00–13:00 and all. PASS. `X-noon-05-2-refuse-second.png`, `X-noon-10-5-reload.png`, `X-noon-15-7-day.png`, `X-noon-20-8-day.png`.
- A remark of 200 letters. All 200 kept through the refusals and the reload. PASS. `X-long-05-2-refuse-second.png`, `X-long-10-5-reload.png`.
- A file named `réçu-à-voir.pdf`. Name and file kept through the refusals and the reload, and it opens. PASS. `X-accent-05-2-refuse-second.png`, `X-accent-10-5-reload.png`, `X-accent-12-open-accent-file.png`.
- A switch of man. With Ranger's list open, a press on Warden's row only closed the list. The next press, where Ranger's "Refuse" had stood, fell on the grid and opened Warden's empty 20 Jul. Nobody's leave changed. Then "Refuse" in Warden's own list changed only Warden's leave. Saved so. PASS. `X-man-06-other-day-a.png`, `X-man-08-refuse-same-spot.png`, `X-man-09-ranger.png`, `X-man-10-other.png`, `X-man-15-ranger-reload.png`, `X-man-16-other-reload.png`.
- A switch of squadron, Undo pressed only once back in 142. It took back the "Refuse", Redo put it back, the second "Refuse" was stopped with the usual words; saved so. PASS. `X-sqn2-09-back-142.png`, `X-sqn2-12-undone.png`, `X-sqn2-15-redone.png`, `X-sqn2-18-reload.png`. The arrow was already offering 142's step while 149 was on screen, on the Leave War and on Edit Schedule: `X-sqn2-06-149-editsched.png`.
- A switch of squadron, Undo pressed while 149 is on screen: **FAIL** (fault 1).
- No refused bid lost its remark or its file anywhere in this row. The file lost in fault 1 was on the approved leave.

## Leads, not judged

- The one-day window (W2b-1, press 2) moves in the same way as fault 3: its buttons go up 39 px when the two-line reason first appears, on D (594 to 555) and on P (640 to 601). `W2b1D-09-1-tap-wed.png` then `W2b1D-11-2-refuse-all.png`; `W2b1P-09-1-tap-wed.png` then `W2b1P-11-2-refuse-all.png`.
- "LL (AM) holds 24 Jul, so the bid can’t be approved" calls Bank by its half, though Bank has set hours and every other line calls it "LL 10:00–11:00". On the same screen the thing marked LL (AM) is the refused Dentist, so it can read as if the refused bid held its own day. `W2a2-22-4-approve.png`.
- The Undo note for a file or for hours says only "Undid: Ranger’s LL (10:00–11:00)", never which of them was taken back. `W15b-09-b-1-undo.png`, `X-sqn-07-undo-in-149.png`.

## Not checked

- "Changes" for W1-2 (above), and for the S1a-X worlds other than the 149 one. For W1-5 and W2a-2 it was read on "Week" by Item only.
- Files on the phone engine. On touch Chrome only W1-1's steps 2, 3, 6 and 7 were walked with files, and none was opened there.
- Fault 1 with any step but a file: only the file was the step 149's arrow took back. After it the arrow offered "Ranger’s LL (08:00–09:00)", which was not pressed.
- Fit, wrapping and exact looks: NOT DONE, as ordered.

Pictures: 436. Two short set-up trials of my script, before the first row, are not among them.
Branch: `claude/cloud-walk-593-msqguard-s1a`.

END: 6 of 6
