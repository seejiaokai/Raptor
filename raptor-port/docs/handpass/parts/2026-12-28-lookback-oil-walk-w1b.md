# Walk w1b — a holiday and a published day whose only people are ALL AVAIL

## 1. What was walked

- Commit `3ab3ff5ed7bf0854066cdbf9337d2527607c3d6c`; bundle `index-CFp7oKBn.js`.
- The app's date: Wed 15 Jul 2026, 10:00, UTC+08:00, in every world (the page's own clock, written at each sign-in in `steps.txt`; the changes window stamps 15/7 10:00).
- Desktop (D): Chrome 159.0.8154.112, 1536 × 864. Phone (P): WebKit 26.5, 402 × 874, touch, scale 3.
- `thinking=high`. Start 19:58, end about 20:35 UTC, 27 Dec 2026.
- Every scenario was walked at least twice in fresh worlds, with the same result each time. The pictures and `steps.txt` here are the last run's. Page errors and console errors: none in any run.

**The question of the walk: nobody got OIL they should not, and nobody lost OIL they were owed, in anything pressed here.** Each time, the 46 people behind the puck were compared by name with every person's cell on the Leave War (49 people).

## 2. The scenarios

| | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| C6 | D | PASS | `C6-D-3-week-DECIDES`, `C6-D-4-board-DECIDES`, `C6-D-6-war-DECIDES` | After the holiday: "1 pending", the four names gone, one line "What this day earns · changed", the amber line word for word; no HO. Unsigned, Publish AL1 did nothing. After AL1: 0 pending and HO for exactly the 46 behind the puck; the other 3 (Cotter, Ratchet, Widget) empty. The same after a reload. Ranger saw their own HO, OIL 0.5 in MY LEAVE, and their credit in the OIL tracker. |
| C6 | P, steps 1 to 5 | PASS | `C6-P-3-week-DECIDES`, `C6-P-4-board-DECIDES`, `C6-P-5-war` | The same readings. The amber line is folded behind "1 issue" and opens with one tap. |
| C7 | P whole | PASS | `C7-P-2-war-DECIDES`, `C7-P-3-war-DECIDES` | PH from the Leave War: 1 pending, HO only with AL1. PH deleted: 1 pending, all 46 HOs stay, the withdraw line stands. AL2: all gone. PH again and AL3: 46 back. Turned into an Off day: 1 pending, 46 stay; AL4: all gone. After a reload: none. |
| C7 | D, steps 1 to 3 | PASS | `C7-D-2-war-DECIDES`, `C7-D-3-war-DECIDES` | The same. |
| C8 | D | PASS | `C8-D-1a…1k-…-DECIDES`, `C8-D-count-4-al1-DECIDES`, `C8-D-count-4-orig-DECIDES` | Every place that gives a number gave 1, and later 2. After the course for Vector: working copy 45 without Vector, issued day 46 with Vector. AL1 45 without, ORIG still 46 with. War: 45 HO, Vector reads CSE and no HO. |
| C8 | P: headings, i window, count | PASS | `C8-P-1a…1k-…-DECIDES` | The same number, 1, in each. |
| C9 | D | PASS | `C9-D-2-war-DECIDES`, `C9-D-3-day-one-left-DECIDES`, `C9-D-3-day-none-left-DECIDES-issues` | Holiday first: 46 HOs at once, 0 pending, no amber line. Second PH taken; one deleted: nothing changed. The last deleted: 1 pending, the 46 HOs stay. Saturday (`C9-sat-D-4a-war` to `4d-war`): 46 HOs, half a day each, unchanged with the PH, without it and after a reload. |
| C9 | P, steps 1 and 2 | PASS | `C9-P-2-war-DECIDES` | The same as the desktop. |
| C10 | D | PASS | `C10-D-a-DECIDES`, `-b-`, `-c-`, `-d-`, `C10-D-f-DECIDES-issues` | After Undo, after Delete, after the Off day and its delete, and after the date change, Wed read 0 pending and Blade, Piston, Saber, Sidewinder stood again. (d) Thu 1 pending. (e) Thu 0, Wed 1. (f) both 1 pending; Wed's 46 stayed until its AL2, Thu's 46 came only with its AL1. After a reload: Wed none, Thu 46. |
| C10 | P, (a) and (e) | PASS | `C10-P-a-DECIDES`, `C10-P-e-DECIDES`, `C10-P-e-thu` | The same. (e) needs the event on 30 Jul first, so Redo and (d) were pressed on the phone too. |

## 3. RECORD

**C6**
- The holiday form's green line: "Already published as a working day: Wed 29 Jul. Publish it again so the crew on it earn OIL for the holiday." (`C6-D-2-hol-form`)
- What Ranger sees while the change waits: "Original — as issued", the clock with no number, no "pending", their own 29 Jul empty, and an amber "1 issue" that opens to "Became a holiday after publishing — republish for its OIL" / "Publish this day again so OIL is earned. The PH was set after the day was published." (`C6-D-5-ranger-issues`, `C6-P-5-ranger-issues`). See lead 1.
- Publish AL1 pressed unsigned: no note. The button is locked; its hover words are "Sign off CUR CK, SKED CK, PLANNED BY, APPROVED BY before publishing AL1", and the amber "4 to sign" line stands beside it. (`C6-D-6-refused`)

**C7**
- The Leave War's event form said only "Public holiday · work on it earns OIL" (Off day: "Off day · no OIL"), nothing about the published day.
- Step 4, PH turned Off day: "No longer a holiday — republish to withdraw its OIL" / "Publish this day again to withdraw the OIL. The PH was removed after the day was published." (`C7-P-4-day-off-issues`)

**C8, what each place said after the holiday**

| Place | Words | Picture |
|---|---|---|
| Edit Schedule heading | "1 pending"; also "AL1 WAITING", "To sign" | `C8-D-1a-week-DECIDES` |
| Amendments panel (D) | "1 day with changes to publish · Wed · 1 change · what this day earns changed", button "Publish AL1" | the same |
| i window | "1 unpublished edit" | `C8-D-1b-i-DECIDES` |
| the count | "Published · 1 change waiting to go out as AL1"; "To go out · AL1 1" | `C8-D-1c-to-go-out-DECIDES` |
| All changes | 11 entries: the publish, the signings and so on. **The holiday is not among them** | `C8-D-1d-all-changes` |
| the clock | "To go out 1"; "Wednesday 1 waiting to go out as AL1" | `C8-D-1e-clock-to-go-out` |
| the bell | "Nothing new" | `C8-D-1f-bell` |
| board heading | "1 pending" | `C8-D-1g-board-DECIDES` |
| plans menu | "Plan A ● live now — differences from Original go out as AL1". No number | `C8-D-1h-menu-DECIDES` |
| the board's look at Original | no count; the amber line still stands | `C8-D-1i-board-orig` |
| View-only Sched as it opens, which is its look at ORIG | no count; the amber "1 issue" | `C8-D-1j-view-DECIDES` |
| View-only's Working draft | "1 pending", "AL1 WAITING", "To sign" | `C8-D-1k-view-working-DECIDES` |

- **Places that say nothing at all is waiting to go out:** the bell, and (as issued) View-only and the look at Original, which give no number. The bell's "Nothing new" speaks of notifications, so it was not judged a FAIL.
- Step 2: the count opens "To go out". The line "What this day earns" does nothing when pressed: no jump, no note. Its hover words are "This change has no place of its own on the schedule to go to". (`C8-D-2-line-pressed`)
- Step 3: filing the course asked "This input falls on Wed 29 Jul, a non-working day (weekend/PH). Does it deserve FO, a full day of OIL?"; **No OIL** was pressed. Then "2 pending": "Vector · CSE … not on the programme → under Unavailable" and "DUTY · who it stands for · Vector → no longer free". The earlier line "What this day earns" is no longer listed (the order names this as not a finding); the amber line stays. (`C8-D-3-week-to-go-out`)

**C9**
- Step 1: with the day signed and not yet published, declaring the PH from the Leave War's settings **did** empty the four boxes: "4 to sign". (`C9-D-1-boxes`)
- Step 3: the app took the second PH on the other Event line and said nothing. (`C9-D-3-second-ph`)
- Step 4: the day's heading showed no count each time (0 pending), and the puck's count was 46.

**C10**
- Undo's words: "Undo — a public holiday on 29 Jul", then "Undid: a public holiday on 29 Jul"; Redo: "Redid: a public holiday on 29 Jul". On a desktop, Move takes effect with the press on the new day; on a phone it asks "Move this event here?" with Confirm.

## 4. Leads, and my own paths

**Lead 1. A member is told to publish the day.** Ranger, View-only Sched, week of 27 Jul, press "1 issue" on Wed 29: "Publish this day again so OIL is earned." Ranger has no Publish button, and nothing there says the OIL will come once a scheduler has done it. Seen on D and P, every time. No OIL is gained or lost. Whether he should see this line is not mine to say.

**Lead 2. Two figures for who is free.** The i window says "Free all day 57" on a day where ALL AVAIL counts 46 and the crew list says 28 pilots and 18 WSOs free, SANS AVAIL 0 free. The 57 equals those 46 plus the 11 SANS people the crew list greys out. Seen on D and P, and on an empty day too, so it is not from this job. No OIL depends on it here.

**Lead 3. The holiday is not in the day's history.** "All changes" lists who published and signed, but not that a PH was set, though that is the one thing waiting. **Everything** does not list it either, for Wed or for the whole week (`own-history-1-D-wed-everything`, `-week-everything`; tried twice). The reason stands only in the amber line. Someone asking "who changed my day?" finds no name there.

**My own paths, each tried twice in fresh worlds, all on D**

| Why | Presses | Seen |
|---|---|---|
| The mend is for ALL as well as ALL AVAIL | The C6 day with **ALL** instead; publish; PH on Inputs; AL1; delete the PH on the Leave War; AL2 | The same as ALL AVAIL: 1 pending and no HO; 46 HOs after AL1; 46 stay; none after AL2. `own-all-1-D-placed`, `-war-al1`, `-war-al2` |
| Unpublish is another way out of a waiting change | (1) PH waiting, **Unpublish**, sign, Publish day. (2) Delete the PH, publish AL1, **Unpublish** AL1 | (1) Draft with no HO, then 46 HOs with the reissued Original. (2) None after AL1; with AL1 withdrawn the Original's 46 come back, "1 pending" and the withdraw line with them. `own-unpub-1-D-war-again`, `-unpub-al1`, `-war-unpub-al1` |
| Could one person be paid twice on one holiday? | PH first, publish the crowd (Vector HO), file a course for Vector and press **Yes: credit FO**, sign, AL1 | Before AL1: the HO only. After AL1: one FO in place of the HO, balance 4 → 4.5. Never both. `own-cse-1-D-course-filed-oil`, `-after-al1-oil` |

## 5. Where I had to look for a control

- Ground Programme **+ Item** is below the foot of the board on both sizes; the four sign-off boxes are then above the top. Both need a scroll.
- The amber line is folded behind "1 issue" on Edit Schedule and View-only (both sizes) and on the phone's board. Only the desktop's board shows it open.
- On a phone JUL opens the Leave War at the 1st, so 29 Jul is off the screen to the right.
- From a Saturday in August, the calendar button opens on August and 29 Jul is not on it.
- In the holiday form a changed date takes two presses: the first makes a range 29 to 30 Jul, the second makes it 30 Jul alone.

## 6. What I did not look at, and why

- **How things were scrolled:** out-of-sight controls, and the phone's grid to 29 Jul, were brought into view by the script, each time noted in `steps.txt`. No finger scroll or swipe was tried.
- **The Leave War's lower rows:** all 49 cells were read from the page; the pictures show only the rows that fit on the screen.
- **At-once pictures** were taken for Publish, Unpublish, Save, Delete, Move, Undo and Redo in C6 to C10, not for every small press, and not for my own paths. Those compared side by side showed only the passing "Saving…" and the note.
- **Earlier runs:** their pictures and logs are not here. In the first phone runs 29 Jul was out of the picture, so they were walked again. Three first tries stopped on my script's own mistakes, not the app's.
- Fit, wrapping and exact looks: NOT DONE, as ordered.
- The push after every second scenario was not made: everything was pushed once, at the end.
- 149, HO against FO by length (only 0900 to 1300 was used), and midnight: not in these scenarios.

## 7. Count

552 pictures. Branch `claude/cloud-walk-623-oil-w1b`.

END: 5 of 5
