# Cloud walk 536, part w1a: who an input is for (msq-faults-486)

- Commit: `731b1d6e018a985e4b307082ec3eab6aac6a48ad`, built here. Bundle: `index-BSBSaAtN.js`.
- Date the app shows: Mon 13 Jul 2026, 09:00 (UTC+08:00), clock left running. No scenario needed a later day.
- Browsers: desktop, Chrome for Testing 159.0.8154.112, 1536 by 864. Phone, WebKit 26.5, 402 by 874, touch, scale 3. B1 and S8 on the phone ran in the same Chrome with real touch, because the window has to be pulled down by its grip to reach what is under it.
- Start 22 Dec 2026 23:23 UTC; end 23:52 UTC.
- Real storage throughout. Two people = one tab, signing out between them.
- Page errors, console errors, failed requests: none in any run.
- Pictures are under `pictures/<run>/`, saved in 256 colours to keep them small. A name ending `-tap` was taken straight after the press, its partner once settled. `steps.txt` holds every run's log.

## Result by scenario

| No. | Size | Result | What was seen | Picture |
|---|---|---|---|---|
| B1 | D, P | **FAIL, one clause** | After Undo the window shows Hex only, no box, note "Undid: Duty for 2 people". It is NOT the one-person form: "Several people" stays on with "1 picked". Save and reload: Hex alone on the List and Edit Schedule; nothing against Cinder on the Leave War. The dangerous case (window says Hex, Cinder saved) did not happen. | `b1/b1d-6-after-undo`, `b1/b1d-8-after-reload`, `b1/b1d-sched`, `c1/b1p-6-after-undo`, `c1/b1p-8-after-reload`, `c1/b1p-sched` |
| B2 | D, P | PASS | Hex + Cinder + Ace, switch off: Person reads Hex, and Hex is what is saved. Switched on again with Cinder: "2 picked", title "Cinder +1", both on the List and on the schedule row. No dropped man left behind. See oddity 2 on the title before Save. | `b2/b2d-2-several-off`, `b2/b2d-3-sched`, `b2/b2d-7-after-reload`, `b2/b2d-8-sched`, `b2/b2p-2-several-off`, `b2/b2p-8-sched` |
| B3 | D, P | PASS | Question headed "OIL: Cinder, Duty", nothing chosen, its Save greyed. Back: window still open, List still Hex. Save again, Yes. With the day published: +1 for 18 Jul under Cinder on the tracker and FO on the Leave War, none under Hex. | `b1/b3d-3-save`, `b1/b3d-4-back`, `b3/b3pubd-1-tracker`, `b3/b3pubp-1-tracker` |
| B4 | D | PASS | Hex answered Yes, Cinder added: no question; day published, both men have +1 for 18 Jul. Unanswered: the question comes at Save, headed "Cinder +1", that is both. | `b2/b4d-1-save`, `b2/b4d-4-tracker`, `b2/b4ud-2-save`, `b2/b4ud-3-after-reload` |
| B5 | D, P | PASS | Hex taken out, "Answer…" before Save: headed "OIL: Cinder, Duty". The question's own Save writes people and answer together. One Undo brings back Hex and "Not answered yet: 17 Jul"; Redo and a reload give Cinder with 2 of 2 days. | `c1/b5d-3-answer`, `c1/b5d-7-after-undo`, `c1/b5d-8-redone-reloaded`, `c1/b5p-3-answer`, `c1/b5p-7-after-undo` |
| B6 | D, P | PASS | Ranger adds Ace; the question is headed "Ace +2" and covers both days. After reload: three men, 2 of 2 days. Hex, signed in: no OIL button on the List, no "Answer…" or "Change…" in the window, only "Take me out" and Close. Checked also with the day still unanswered (desktop): Hex reads "Not answered yet: 17 Jul" and has no button. | `b6/b6d-3-save`, `b6/b6d-7-hex-opens`, `b6/b6p-6-hex-list`, `b6/b6p-7-hex-opens`, `c4/b6ud-2-opens` |
| B7 | D | PASS (Saber); Ranger NOT REACHABLE | Edit Schedule comes to the front with the same input as a pop-up, Ace, Cinder and Hex all drawn in the picker. Saved, reloaded: exactly those three. Ranger has no Edit Schedule page; his Undo kept him on Inputs. | `b7/b7d-1-unavail`, `b7/b7d-5-after-undo`, `b7/b7d-7-after-reload`, `b7/b7rd-3-after-undo` |
| B8 | D | PASS | CSE: refused, "ALL AVAIL is for Training, Meeting, Personal, Appointment, Duty, Event and Other". Two days: refused, "ALL AVAIL is for one day". "Take ALL AVAIL out" leaves Hex; the saved row is Hex, 21 to 22 Jul. | `c1/b8d-2b-save`, `c1/b8d-3b-save`, `c1/b8d-5-taken-out`, `c1/b8d-7-reload` |
| N7 | D, P | **NOT DONE** | SANS Availability is not among the kinds a "+ Input" window offers, nor a saved ALL AVAIL duty's window, nor the Scheduler Board's Ground and Unavailable add windows. The Board's SANS add has it as a fixed kind. So the change cannot be made by hand. Nearest case walked instead, ALL AVAIL changed from Duty to OL: the Person box still names ALL AVAIL, Add is refused with its reason. | `n7/n7d-2-changed-to-OL`, `n7/n7d-3-add`, `n7/n7p-3-add` |
| S3 | D, P | PASS, reached by another door | In 142 the picker cannot be emptied (oddity 3). With 149 in view a new input starts with nobody: Add says "Pick at least one person", in the one-person form and in the several form. One man picked and Add pressed at once: only he is saved. The man was Condor, since Cinder is not in 149. In 142, Cinder left alone and Add gave Cinder alone. | `c5/s3cd-2-add`, `c5/s3cd-4-add`, `c5/s3cd-5-add-tap`, `c6/s3keptd-2-reopened`, `c5/s3cp-4-add`, `c6/s3keptp-2-reopened` |
| S4 | D, P | PASS | Leave: "You can file leave only for yourself". Medical: "You can file a medical entry only for yourself". Add is refused each time. "File it for me only" leaves Ranger; Saber then finds only Ranger's entry. Members' switch off: Person is fixed at Ranger, no "Several people", and his Duty saves for him alone. | `s4/s4d-a-3-add`, `s4/s4d-b-5-me-only`, `s4/s4d-d-1`, `s4/s4p-b-5-me-only`, `s4/s4p-d-1` |
| S8 | D, P | PASS | Ace added only. Same bar, same List row: the window stays, pick kept. Another bar, the other day's card, "+ Input", another List name: "This input has unsaved changes…"; Keep editing keeps all three men each time. Discard opens the other input once, right people, and ✕ closes it at once. No "Changed while this window was open". After a reload nothing had been saved. On the desktop the List's own "+ Input" lies under the open window, so the day's "+ Input" was pressed instead; the phone did both. | `s8/s8d-3-other-bar`, `s8/s8d-6-day-plus-input`, `s8/s8d-11-discarded-other-opens`, `s8/s8p-3-other-bar`, `s8/s8p-5-day-card`, `s8/s8p-9-list-other`, `s8/s8p-11-discarded-other-opens` |

## The FAIL

**B1: after Undo the window keeps the several-people form (small; nothing wrong is saved).** The app, not the script: the same at both sizes, and in a fresh world with nothing touched before Undo (`p7/ctlundo-nothing-touched`).
- What a person did: opened a duty of Hex and Cinder and pressed Undo, which took Cinder off.
- What he saw: "People, 1 picked", the "Several people" switch on, all the pucks, Hex ringed.
- What the scenario says he should see: the one-person form (Person: Hex, switch off). Closing and opening the input again gives that form (`p7/ctlreopened`).
- To repeat: Saber, Inputs, List, "+ Input", Duty, Hex, 18 Jul, Add, Yes. Open it, "Several people", Cinder, Save. Open it, tap Hex, tap Hex again, press Undo.
- For the host: the list of promises given to me does not say which form should show, only the scenario's SEEN line does.

## Oddities

1. **To check: the title keeps the old dates while the calendar shows new ones (both sizes).** The promise says "The title's dates are the days Save will write". Hex's saved Duty of 21 Jul, opened, 22 and 23 picked: the title still reads "Hex · 21 Jul", the line under the calendar reads "Jul 22 → Jul 23", and Save writes 22 to 23 Jul. A NEW input's title does follow. The other promise speaks only of windows with no calendar, so this may be meant; it was outside my 12 scenarios. `c4/titled-1-dates-22-23-picked`, `c4/titlep-1-dates-22-23-picked`, also `c1/b8d-5-taken-out`.
2. The title keeps the saved names until Save. With the switch off in B2 it reads "Ace +2" while Person reads Hex.
3. The several picker never lets go of its last man, and says nothing. Tapping the only ringed man does nothing. Pressing a group's "All" off when only that group is picked leaves its first man ringed (Basher), whom nobody chose singly; Add would file him. He is drawn, not invisible. `c4/s3bd-1-emptied`.
4. B3 on a day already published: after the hand-over the credit stays with Hex until the amendment is published, then moves to Cinder. It read as intended. `b3/b3d-2-edited-tracker`, `c6/b3al-3-tracker`.
5. On the phone a just-saved input's day stands at the top of the List, above earlier days, until the page is opened again. `c1/b1p-6-after-undo`.
6. On the phone the open window covers Undo. It is reached by dragging the window down by its grip.
7. Undo of the input's own filing, with a pick in the open window, asks "Discard what you typed?" first. `p8/pl-undo`.

## RECORD (the owner's to decide)

- **R1:** an input of several people with every day answered has NO OIL button on the List; one man's has "OIL". `b2/b4d-1-save`, `b6/b6d-4-answered`.
- **R5, first half:** Ace, just added in the window, stayed beside the people an Undo went back to. `b7/b7rd-3-after-undo`. The rest of R5, and R2, R3 and R4, did not come up in this part.

## Not done, and why

- N7 as written: no window offers that change of kind.
- B7 for Ranger: he has no Edit Schedule for Undo to carry him to.
- S3 on the phone: the second place (Edit Schedule) was not read. The phone's schedule does not draw 21 Jul in the week in view, and I did not turn to that week. The List and the reopened window were read.
- The mixed answer and the Founders Day set of short, long, Personal, cancelled and information-only duties: described in the words given to me, but none of my 12 scenarios uses them. Only a one-day Friday "Founders Day" was made.
- Fit, wrapping and exact looks were not judged. Nothing looked broken.

## Runs and pictures

- Judged runs: `b1`, `b2`, `b3`, `b6`, `b7`, `c1`, `c2`, `c4`, `c5`, `c6`, `n7`, `s4`, `s8`.
- Runs that only learned the controls: `p1` to `p10` and `c3`. Of these, `p7` is the control for B1 and `p8/pl-undo` is oddity 7.
- Script's mistakes, not the app's: "ERROR" lines in `steps.txt` in `b1` (phone Undo under the window), `b2` (Save looked for after the question had already saved), `c1` (Personal Inputs was folded), `c2` (the picker could not be emptied) `c4` (a two-day question has other buttons) and `c6` (a day the phone does not draw). Each was put right and run again, save the last, listed above. The S8 steps in `c5` are replaced by run `s8`: its "day 22" press landed on the window's own calendar.
- Number of pictures: 472.
- Branch: `claude/cloud-walk-536-msq-w1a`.

END: 11 of 12
