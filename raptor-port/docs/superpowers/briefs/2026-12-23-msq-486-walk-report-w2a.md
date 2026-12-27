# Live walk of the running app: OIL answers (chat 536, part w2a)

- Commit: 731b1d6e018a985e4b307082ec3eab6aac6a48ad. Bundle: index-BSBSaAtN.js, from this commit's own build.
- Date the app shows: Mon 13 Jul 2026, 09:00 (UTC+08:00), the clock left running. No scenario started later.
- Browsers: installed Chrome 159.0.8154.112 at 1536 by 864; WebKit 26.5 at 402 by 874, touch, scale 3. The phone's calendar drags by finger were sent as touches in the installed Chrome at the phone's size.
- Started 23:26, walking ended 23:59, 22 Dec 2026 (UTC).
- Real storage throughout. Page errors, console errors, failed requests: none in any run.
- Pictures are beside this file: `D-` desktop, `P-` phone. `-tap` is the frame straight after the press.

**Result: 12 of 12 PASS, no FAIL. Two shapes inside them were reached another way or not at all; both are named below.**

## Each scenario

| No. | Size | Result | What was seen | Pictures |
|---|---|---|---|---|
| N10 | both | PASS | Every answer was saved at the first press; "That input changed…" never appeared. Doors for one man and for two, as Saber: new input, edit onto Sat 18, hand-over, "Answer…", "Change…", the calendar's drag, the bell, Accept ("→ Ground"), and on the desktop List "OIL?" (one and two) and "OIL" (one). As a member (Ranger): new input, edit, "Change…", drag, bell, "OIL?" and "OIL" (desktop), "Answer…" (phone). For two men a hand-over of one of them asked nothing: see oddity 2 | D-n10-edit-two, D-n10-hand-one, D-n10-drag-one, D-n10-belllist-two, D-n10-accept-two, D-n10-member-bell, P-n10-drag-two, P-n10-bellsaved-one, P-n10-accept-two, P-n10-member-bell |
| B9 | both | PASS | "credited on 1 of 2 non-working days" + "Change…"; "Not answered yet: 17 Jul" + "Answer…". The question named Fri 17 Jul only. After No and a reload: Sat still Yes, Ace still signed on Sat. The input already wore LATE when filed (inside the 14-day cut-off), so the LATE part was judged on a second input, 31 Jul – 1 Aug: not LATE before, not LATE after | D-b9-window, D-b9-question, D-b9-answered, D-b9-sat, D-b9-far, P-b9-question-tap, P-b9-reload, P-b9-sat |
| B10 | desktop | PASS | One button only: "OIL?", asking Fri alone; then "OIL", which opened "This input covers 2 non-working days (weekend / PH)". Column widths the same before and after | D-b10-before, D-b10-answered, D-b10-oil |
| B11 | both | PASS | Window, question, "OIL?" note and day card agreed in every shape walked: (a) 16 and 17 Jul; (b) in a stand-in shape, 14 and 16 Jul; (c) 16 to 19 Jul; (d) all 4 non-working days; (e) 4 of 6 non-working days; (f) 31 Jul and 1 Aug. Where every day is unanswered the question itself says "This input covers N non-working days" | D-b11a-window, D-b11a-question, D-b11a-day, D-b11b-window, D-b11c-question, D-b11d-window, D-b11e-question, D-b11f-window, P-b11a-window, P-b11a-day, P-b11d-window, P-b11e-window, P-b11f-question |
| B12 | both | PASS | "no OIL on 1 of 3 non-working days" plus "Not answered yet: 16 and 17 Jul"; then "no OIL on its 3 non-working days", the same after a reload | D-b12-allno, P-b12-allno |
| B13 | both | PASS | Only 16 and 17 took a tap; 18 did nothing. 16 ticked and saved; after a reload 16 Yes, 17 No, 18 still Yes. On the phone the whole calendar was in view with no scroll | D-b13-16, P-b13-some, P-b13-16, P-b13-check |
| B14 | desktop | PASS | The same Yes: four names stay, day's change list and the Undo button's words unchanged. "Full day of OIL" moved from 6h01 to 8h (a 7-hour Duty): moving the line itself cleared the four names, so they were signed again; the same Yes then changed nothing. No cleared all four, also after a reload | D-b14-sameyes2, D-b14-no |
| B15 | desktop | PASS | Ace, signed on Fri with "Later", stayed through Yes, through No and through a reload | D-b15-no |
| B16 | both | PASS | 0900–1200: asked again at "HO, half a day", nothing chosen beforehand. Back left the window open with the new hours. Saved as Yes. A remark-only edit asked nothing | D-b16-asked, D-b16-back, D-b16-day, P-b16-asked, P-b16-back |
| B17 | desktop | PASS | The cancelled Duty, the ⓘ-only Duty, Personal and LL: no "OIL?", no "Answer…", no row in the holiday's list; the bell counted only another man's input. Un-cancel asked the question before anything was restored | D-b17-list, D-b17-bell, D-b17-restore, D-b17-restored |
| S16 | both | PASS | Ace (signed with Later) stayed; Anvil (signed over the Yes) cleared on No. The same on a published day. The issued version stayed named with its four signers ("SIGNED ORIG", then AL1, AL2). With No not yet published the Leave War still showed FO; after AL2 it was gone | D-s16-no, D-s16p-no, D-s16p-pending, D-s16p-war-pending, D-s16p-al2, P-s16-no, P-s16p-two, P-s16p-no, P-s16p-pending, P-s16p-war-pending, P-s16p-war-al2 |
| S19 | both | PASS | Nothing before publishing. Published: short duty (Hex) HO, +0.5; long duty (Cinder) FO, +1; shared duty (Dash, Echo) FO, +1 each; the tracker, the person's window and the Leave War agreed. Echo switched off in OIL Earn: nothing moved until AL1 was published, then only Echo's went, 1 to 0. The other four people read were unchanged | D-s19-war1, D-s19-person-rocky (Hex), D-s19-tracker1, D-s19-earn, D-s19-war2, D-s19-tracker2, D-s19-person-freak (Echo), P-s19-war1, P-s19-person-rocky, P-s19-tracker1, P-s19-earn-tap, P-s19-pending, P-s19-al1, P-s19-war2, P-s19-tracker2 |

## RECORD

- **R1** (desktop): the shared input of Hex and Cinder showed "OIL?" while Fri was unanswered. Once every day was answered its row showed **no OIL button at all**. Its window still said "credited on 1 of 2 non-working days" with "Change…". Picture: D-r1-after.
- R2 to R5 belong to no scenario of this part and were not met.

## FAILs

None.

## Oddities (not judged as faults)

1. **An answer for several people is saved without a word.** "Answer…" or "Change…" in the window of a one-man input closes it and says "OIL answer saved". For two people it closes with no message; the row is only ringed blue. The answer is saved. Seen for Saber on both sizes, and for the member on both sizes. To repeat: file a Duty for two on a working day, make that day a holiday, Later, open it, "Answer…", Yes, Save. Pictures: P-n10-answered-two, D-n10-mem-changed-two.
2. **Swapping one of two men asks nothing.** Hex and Cinder's Duty, answered Yes, with Cinder replaced by Dash: saved, no OIL question, still "credited" for the new pair. Handing a one-man Duty to another man does ask. The rules page read while looking for the reason says a man added to a shared input follows its answer, so this was taken as intended.
3. The same Yes given again closes the window with no message (B14). Nothing changed, but nothing says so.

## Mistakes of the script, not of the app

- First runs failed at the Leave War's own input window, the CX reason box, a closed Personal Inputs list on the phone, and the ✕ of a person's balances. Each step was corrected and run again to the end. `ERR-` pictures are from those runs.
- On the phone the Leave War stood at January after the script opened a person's balances. A plain tap on a name did not move it, so this was the script's own scrolling.
- `steps.txt` holds every run, the failed first ones included.

## Not done, and why

- **B11 (b) as written** (Fri–Sun with only Sat answered): no way was found in the app to leave Sunday alone unanswered. Walked instead as Tue–Thu, the middle day answered and both outer days open, which is the same wording case.
- B11 (c) and (f) used an OD filed on the Leave War with its question left by "Back", because a Duty over a weekend cannot be filed on Inputs without an answer.
- N10: the member did not try an Accept (a scheduler's control) or a hand-over; his new input, edit, drag and bell were walked for one man only. The phone's List has no OIL button, only a mark, so that door is the desktop's.
- B9's and B11's "OIL?" note was read from the button's own note text, not by hovering.
- Not every one of the pictures was opened; every picture named in this report was, most of them reduced in size.
- Fit, wrapping and exact looks: left for the PC. Nothing looked wrong here.

Pictures: 316. Branch: claude/cloud-walk-536-msq-w2a.

END: 12 of 12
