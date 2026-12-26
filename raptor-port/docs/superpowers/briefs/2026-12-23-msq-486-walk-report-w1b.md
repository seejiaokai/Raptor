# Cloud walk 536, part w1b: Save writes what is shown

- Commit walked: `731b1d6e018a985e4b307082ec3eab6aac6a48ad`. Bundle: `index-BSBSaAtN.js`, served locally from its own build.
- The app's date: Mon 13 Jul 2026, 09:00 at UTC+08:00, the clock left running (its list opens on "13 Jul → 27 Jul", new inputs are stamped "13 Jul 26, 09:00").
- Browsers: desktop, installed Chrome 159.0.8154.112 at 1536 by 864. Phone, WebKit 26.5 at 402 by 874, touch, scale 3. Finger drags (S9 and S36 on the phone) by real touches in Chrome 159 at the phone's size, because WebKit's driver cannot swipe.
- Real storage in a fresh browser each time, demo sign-ins only. Two people took turns in one tab.
- Started 22 Dec 2026 23:27 UTC. Finished: see the last lines.
- Page errors, console errors and failed requests: none in any run.
- Picture names: `<script>-<d or p>-<step>.png`; "-tap" is the picture taken straight after the press. `steps.txt` holds what every step read.

## The 11 scenarios

| No. | Size | Verdict | What was seen | Pictures |
|---|---|---|---|---|
| B36 | D, P | PASS | Appointment "Dental", Attach to "145 Sqn" and Other under Unavailable, each to LL and back: LL shows no Title, "To" or "Goes to"; back again every box is as saved and Save writes nothing. Saved on LL: the window after a reload, the list, the schedule's Unavailable row and the Leave War all show a plain LL. That saved leave turned back into its first kind has no old title or "To", and Other goes to Ground Programme, where it lands. | `b36-d-Appointment-LL`, `b36-d-Attach-back`, `b36-d-Other-LL2-reopened`, `b36-d-Other-LL2-lw`, `b36-d-Other-turned`, `b36-p-Attach-LL`, `b36-p-Attach-back`, `b36-p-Other-LL2-lw` |
| B37 | D | PASS | New medical (OML) with 09:00–13:00, to Upchit and back: the window shows All day and All day is saved (see oddity 2). Board "+ Add" SANS Availability, OFT ticked, 10:00–14:00: saved as shown; to Training and back changes nothing; saved on Training it keeps 10:00–14:00 and carries no F/O/A in the window, the list or the schedule row. A saved medical is not offered Upchit at all, so that half was walked on a new one; N3 walks Upchit and back on a saved timed Duty, hours kept. | `smallb37-d-upchit`, `smallb37-d-med-back`, `smallb37-d-med-reopened`, `smallb37-d-board-sans-saved`, `smallb37-d-board-training`, `smallb37-d-training-reopened` |
| B38 | D, P | PASS | Bolt and Jester, Fly and OFT, 09:00–12:00: both boxes reopen on the saved values, the 15th counts F 4, O 2 (from F 2, O 0 for pilots). Changed to OFT and AMT, 10:00–15:00, Jester taken off: the same after a reload, he is gone from the day's window, the counts drop back, and Wednesday's crew list shows "O/A · 10:00–15:00" for Bolt and no offer for Jester. Run 15–19 Jul for Vapor, SANS from Fri 17: "Saved Fri 17 – Sun 19 Jul. Wed 15 – Thu 16 Jul were left out because Vapor is SANS from Fri 17 Jul." | `sansb38-d-two-day`, `sansb38-d-changed-reopened`, `sansb38-d-crew`, `sansb38-p-crew`, `b38run-d-run-saved`, `b38run-p-run-saved` |
| B39 | D | PASS | A shared Meeting: kind and back, a man out and in, dates away and back. ✕ closes with no question; Save closes. The stored input is letter for letter the same, also after a reload; Undo and Redo name the same steps as before; the LATE mark and "Placed by" line do not change. The change-history page itself was not opened. | `smallb39-d-kind-x`, `smallb39-d-man-save`, `smallb39-d-date-away`, `smallb39-d-date-save`, `smallb39-d-reloaded` |
| B40 | D | PASS | The browser's own time box never holds "99" (typed in it, 08:00 stayed), so a refused box was made by emptying the start: Save says "Give the input a start and end time, or tick All day". All day ticked: it saves with no refusal, is all day after a reload, and unticked shows 06:00–18:00, no "99" and no blank. | `smallb40-d-99`, `smallb40-d-99-saved`, `smallb40-d-99-unticked`, `smallb40-d-empty-refused`, `smallb40-d-empty-allday`, `smallb40-d-empty-unticked` |
| N1 | D, P | PASS | (a) all day off, a time typed, on again; (b) the kind's own name typed as its title; (c) Fly off and on. ✕ closes at once, Save closes and says nothing, "last changed" as before, Undo still names the step before and the waiting Redo is still there. | `n1-d-a-x-tap`, `n1-d-a-save`, `n1-d-b-x`, `sansn1-d-c-save`, `n1-p-a-x`, `n1-p-b-save`, `sansn1-p-c-x` |
| N2 | D, P | PASS | Title, hours, start, end, remark, till-date tick (off, then on), person, "Goes to", "To", Fly, OFT, AMT, each changed and put back: ✕ asks every time, and each of the 24 saves is there after a reload, at both sizes. Unticking a SANS offer's only letter is refused: "Tick at least one of Fly / OFT / AMT". | `n2-d-till-back-x`, `n2-d-till-back-reloaded`, `n2b-d-start-there-reloaded`, `n2b-d-who-back-reloaded`, `sansn1-d-Fly-back-reloaded`, `n2c-p-till-back-reloaded`, `n2b-p-start-there-x` |
| N3 | D | PASS | Tick turned, Upchit, Duty: the tick is as saved, ✕ closes at once, Save writes nothing, Undo and Redo as before. Then tick, remark and title changed, and Undo of an earlier step: "Undid: Hex's Duty. Your change to Remarks was replaced." The window shows the undone remark and tick, the typed title stays, nothing is asked; Redo likewise. See the note under the table. | `smalln3-d-tick-x`, `smalln3-d-tick-save`, `moren3-d-undo-tap`, `moren3-d-undo`, `moren3-d-redo`, `moren3-d-undo-hours` |
| S5 | D, P | FAIL | One step only, F1 below: the filer can no longer change the remark once the admin has added a third man. The rest passes: the add is saved with the OIL answer standing; another participant can press nothing in the form, sees no OIL button, no Delete and no Save; Take me out asks, says "You are out of this input" and removes only him. | `s5-d-admin-reloaded`, `s5-d-filer`, `s5-d-viewer-tried`, `s5-d-takeout`, `s5-d-after-viper`, `s5-d-filer-end`, `s5-p-filer`, `s5-p-viewer-tried`, `s5-p-takeout` |
| S9 | D, P | PASS | From the week and from the Board: a man added, another taken off, the only man of a second Meeting replaced. The two-day input holds the new people on both days, in the Inputs window and after a reload; the old holders are gone. Ranger's bell lists each change: "You were added", "Hex taken off". | `s9week-d-add`, `s9week-d-off`, `s9week-d-swap`, `s9week-d-thu`, `s9week-d-win-many`, `s9week-d-bell`, `s9board-d-swap`, `s9week-p-add`, `s9week-p-thu`, `s9week-p-bell`, `s9board-p-swap` |
| S36 | D, P | PASS | 14–15 Jul changed to 21–23 Jul, and to 22 Jul alone with the range half picked, for one man and for two, then carried to Edit Schedule (and View-only, desktop). There the title reads "21 Jul → 23 Jul" or "22 Jul", no calendar shows, the people picker he used is kept, and Save writes exactly those days. With nothing picked, the dates stay 14–15. | `s36a-d-onemananewrangeEditSchedule-carried`, `s36b-d-sharedanewrangeEditSchedule-carried`, `s36b-d-sharedonedatepickedEditSchedule-reopened`, `s36c-d-onemananewrangeViewonly-carried`, `s36a-p-onemananewrangeEditSchedule-moved`, `s36a-p-onemananewrangeEditSchedule-carried`, `s36b-p-sharedonedatepickedEditSchedule-carried` |

N3, what could not be shown: a tick has two states, so an Undo that changes the tick always lands on what he had just turned it to. With the tick the only thing changed, the note says only "Undid: Hex's Duty" (`smalln3-d-undo-behind`), because nothing of his was replaced.

## The FAIL

**F1 (S5, both sizes). The member who filed a shared Meeting is shut out of it once an admin adds someone. Already known, by the project's own notes, and waiting to be built.**
- What a person did: Ranger, a member, filed a Meeting for himself and Viper. Saber, an admin, added Hex. Ranger opened it to change the remark for everyone.
- What he saw: the whole form grey, no Save and no Delete, and "A scheduler has changed who is in this — ask an admin to change it for everyone."
- What he should have seen: the form live. The ruling of 13 Dec 26 (D4239) lets whoever filed it go on changing it. `docs/engine-rules.md` and `docs/ui-contracts.md` say it is still to build and that the app keeps the old rule until then, so this is the app as documented, not something this change broke.
- Cause checked: before an admin touches who is in it, Ranger changes the remark and it is saved (`mores5-d-s5-own-reloaded`); after an admin changes only the remark he still can (`mores5-d-s5-after-admin-remark`). Only a change of people shuts him out. It is the app, not the script; seen in three fresh worlds.
- Pictures: `s5-d-filer`, `s5-d-filer-end`, `s5-p-filer`.
- To repeat: (1) as an admin, Admin → Users, add a member Viper with a sign-in; (2) as Ranger, Inputs, + Input, Meeting, Several people, Ranger and Viper, 17–18 Jul, Add, answer OIL Yes; (3) as Saber, open it, press Hex, Save; (4) as Ranger, open it.

## Oddities (not judged as faults)

1. On the Inputs page, the title of a SAVED input's window keeps the old dates and the old name while new ones are picked: the calendar shows 13–16 Jul and the title still says "14 Jul → 16 Jul" (`n2-d-start-there-x`, `n2b-p-start-there-x`). Save writes the picked days. The brief says both "Dates picked where no calendar shows stand in the window's title" (kept) and "The title's dates are the days Save will write" (not so here until the window is carried to the schedule). A new input's title does follow the picks. For the host to judge which sentence rules.
2. Hours typed in a NEW medical input are lost by going to Upchit and back: 09:00–13:00 became All day with nothing said (`smallb37-d-med-back`). What shows is what is saved. A saved input keeps its hours.
3. On the schedule's pop-up the line "The dates are changed on the Inputs page." still stands under a title that already carries newly picked dates (`s36a-d-onemananewrangeEditSchedule-carried`). Nothing there says the days in the title are not saved yet.
4. A two-day Meeting has its Ground Programme row on the first day only. Thursday's fold says "3 on programme" while Thursday's Ground Programme shows one; opened, the fold says "Reject · Wed" (`s9week-d-thu`). View-only shows the Meeting on Wednesday only (`morethu-d-viewsched-3`). The bell, too, names only "Wed 15 Jul".
5. Saving a change from the Inputs list shows no note, while the same Save on the SANS calendar and on the schedule says "Input updated". In the list the window closing and the row's new words are the sign.
6. After Take me out, a member's own list, filtered to himself, is simply empty; "Clear filters" shows the input again (`s5-d-viper-list`, `s5-d-viper-everyone`).
7. All day saved over 08:00–12:00 and unticked later offers 06:00–18:00, not the old hours (`smallb40-d-99-unticked`).
8. On a phone the input's window covers the ☰ menu. To carry it to the schedule (S36) it has to be dragged down by its title first (`s36a-p-onemananewrangeEditSchedule-moved`).

## Not done, and why

- R1 to R5: not met in these 11 scenarios as briefed, so nothing is recorded for them.
- B39: the change-history page was not opened; "no history line" rests on the stored input and the Undo and Redo steps being unchanged.
- B37, B39, B40 and N3 are desktop scenarios and were not repeated on the phone.
- S9 and S36 on the phone were walked in Chrome with real touches, not in WebKit.
- A drag by touch was used for S9's adding and replacing on the phone; pressing a person and then the place did not add him in the script's tries, and that way was not settled. It is not claimed as a fault.
- Fit, wrapping and exact looks: left for the PC.
- Not every picture was opened one by one: those that decide a verdict were; the rest are evidence of the steps in between. A few steps failed because of the script (a wrong button, a phone window in the way) and were run again; `steps.txt` holds the final run of each script.
- The six N2 lines marked FAIL in the `steps.txt` block n2-d (start, end, who) are the script comparing the window title of oddity 1, not a lost save; run again with that corrected as n2b-d, all pass.

## Hand-back

- Pictures: 513.
- Finished: 23 Dec 2026 00:06 UTC.
- Branch: `claude/cloud-walk-536-msq-w1b`.

END: 11 of 11
