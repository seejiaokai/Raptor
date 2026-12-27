# Walk W12 — scenarios 1, 3, 14d, 45, 34d

## 1. What was walked

- Commit `4bb4f209137d5fe0e114ac14823e135ddd973611` (checked after checkout). Bundle `assets/index-6G1nOxk6.js`.
- The app's clock: Tue 14 Jul 2026, 09:00, UTC+08:00, running. The Leave War marks TUE 14 as today.
- Browser: Google Chrome for Testing 159.0.8154.112, 1536 × 864. No phone part in this order, so WebKit was not installed.
- `thinking=high`
- Start 27 Dec 2026 09:48 UTC, end 10:10 UTC.
- No console error or page error in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 1 | PASS | `1-3-DECIDES.png`; step 7: `1-7-7-DECIDES.png`, `1-7-b-7-DECIDES.png` | The first Undo on 142 changed nothing and said the "Already undone…" words; the note "one" still stood on Fri 17. The second took the note. The arrow then went grey with the short words, and a click did nothing. Undo on 149 gave Hunter Plan again, and 142 then read the "[149 ACCESS]" words. Step 7 ended 142's change in the same way, twice. After a reload Hunter reads Plan on both squadrons' Users pages. |
| 3 | PASS | `3b-6-DECIDES.png` | After every page, an empty save, spaces on Quals, a colour, the Show row, the member view and a note on 149, the first Undo on 142 said "Undid: Plan of 149 given · Hunter". Redo gave it back. Two Undos took the Plan, then the note. 149's Undo took only "nine". After a reload Hunter has no Plan, the boxes are empty and 149's Fri has no note. In the first world Hunter's row stood open at the Undo and other words came: lead 1. |
| 14d | PASS | `14d-3-DECIDES.png`, `14d-b-3-DECIDES.png` | In the member view nothing moved and nothing was spent, lit or grey. Back in the admin view Undo and Redo worked, and after the change on 149 the arrow read the "[149 ACCESS] Hunter still has Plan of 149…" words. 149 read "View only" and the picker still offered 142. The squadron never changed at a switch. Twice. |
| 45 | PASS | `45-1-DECIDES.png` (question), `45-2-DECIDES.png` (Nova on 149), `45-3-DECIDES.png` (142), `45-4-DECIDES.png` (Nova signed in) | Keep editing brought back Nova, NV and Pilot, in sight, on 149, from Squadrons too. After Discard nobody was added on either squadron and 142's form was empty. Nova was made once, on 149; on 142 he shows only under the "149" heading. Another row over two changed boxes asked. Nova landed on 149. Twice. |
| 34d | PASS | `34d-2-DECIDES.png` (Hunter's bell with the Show row) | Hunter's lines for Cutter and Gannet begin with 142 and 149 in their colours; his own two lines have no number. The tap picked 149 and ringed Gannet's row; no second ring after Quals and back. The unsaved slide went with no question. Reset took at the press. Kestrel saw 149's lines with no numbers, and no report. Saber's bell began with 142 only, yet Osprey's report reached him. Twice. |

## 3. Records

**Scenario 1**
- The lit arrow at rest in step 3: "Undo — Plan of 149 given · Hunter", although that Plan had already been ended from 149 (`1-05-rest-lit.png`).
- First press: "Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note."
- Grey after it: "Already undone. Hunter no longer has Plan of 149." (`1-08-grey.png`)
- 142 after step 4: "Can’t undo that, because you’ve changed access on 149 since. Hunter still has Plan of 149. Change it back on Admin → Users."
- Step 7: "Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users."
- Step 5, both squadrons: "Nothing to undo." and "Nothing to redo."
- Hunter's bell holds one line only: "Hunter Tue 14 Jul / Given Plan of 149: full access to 149 · Saber" (`1-23-6-hunter-bell.png`). His squadron list reads "142 Your squadron", "149 Full access" (`1-22-6-hunter-picker.png`).
- The other squadron: 149's Fri 17 never held 142's note (`1-21-149-friday.png`).

**Scenario 3**
- Save can be pressed with nothing changed. The row closes with no note, and Undo on 149 stays grey: "Pick 142 to undo your last change there." (`3-03-empty-save.png`)
- A single space typed in Initials, Flight or Remarks vanished on leaving the box. Done still said "Quals saved".
- The note "nine" on 149 made two Undo steps: "a day note", then "a change to the schedule" (`3-18-7-undo1.png`, `3-19-7-undo2.png`).
- "Edit on 149 →" opened Osprey's row on 149, ringed (`3-11-edit-on-149.png`).

**Scenario 14d**
- A switch from Admin lands on View-only Sched, which has no arrows. They were read on Inputs.
- A lit arrow at rest in the member view still names the step: "Undo — Plan of 149 given · Hunter", "Redo — Plan of 149 given · Hunter". The words "Switch back to the admin view to undo that." and "…to redo that." come at the press (`14d-b-05-1-press.png`, `14d-b-16-2-redo-press.png`).
- A grey arrow reads "Switch back to the admin view to undo that." at rest.
- 149 in the member view offers only View-only Sched and Help. The badge reads "SABER · VIEW ONLY" (`14d-b-08-149-member-viewsched.png`).
- Beside the badge: in the member view on 142, Edit Schedule and Admin leave the page names and come back at the switch (`14d-01…` to `14d-02…`).

**Scenario 45**
- The question reads "Discard what you typed?" with "Add a person" (or "Nova" for his row), then Discard and Keep editing.
- "+ Add a person" is not in sight while the form is open. Going to Squadrons asks nothing; the question comes at the squadron switch.
- After the add: "Nova added — nova can sign in now". The button read "Add person and sign-in" once a sign-in name was typed.
- 149's crew list shows Nova from Tuesday, his post-in day, not on Monday (`45c-17-149-crew.png`). Squadrons counts 11 for 149.

**Scenario 34d**
- Hunter's lines: "142 Cutter Tue 14 Jul / Posted out · archived", "149 Gannet Tue 14 Jul / Posted out · archived", "Hunter Tue 14 Jul / Given Plan of 149: full access to 149 · Saber", "Hunter Tue 14 Jul / Given Plan of 150: full access to 150 · Saber".
- With 149 switched off, Gannet's line goes and Hunter's own line about 149 stays (`34d-08-149-off.png`).
- **"Opens the man's row":** the tap opened the Archived fold and brought Gannet's row into sight, ringed, but the row itself stayed closed. One more press showed Restore, Delete and Cancel. Kestrel's tap on the Hunter line did the same (`34d-c-01-gannet-tap.png`, `34d-c-02-gannet-row-pressed.png`, `34d-c-03-kestrel-hunter-tap.png`). I read this as passed; if "opens" means the row's buttons in sight, this one line fails, every time.
- Kestrel's lines: "Gannet Tue 14 Jul / Posted out · archived" and "Hunter Tue 14 Jul / Given Plan of 149 · Saber".
- Saber's first press of the bell opened Help with the note "1 new bug report"; his second opened the list.
- After a reload Hunter kept 150 off, his own colour for 149 and everything read (`34d-b-19-hunter-reload.png`). Saber's bell kept the starting colour for 149 (`34d-b-23-saber-bell-149.png`).

## 4. Leads

**Lead 1. An Undo or Redo pressed while that man's row is open on Admin → Users works, but the note says nothing was saved.**
- Saber on 142: NOTE Fri "one"; give Hunter Plan of 149, Save; press Hunter's row open; press Undo.
- Stands: "Hunter’s row changed while it was open, so nothing was saved. Open it again." The words "Undid: Plan of 149 given · Hunter" never show.
- In truth the Plan was taken back: "also plans 149" left his row, and the line reads None when reopened.
- A person who believes the note and presses Undo again takes back his older change. Here the day note went, and the app moved to Friday saying "Undid: a day note". Redo stood lit.
- The same on 149 with Osprey's role, and with Redo.
- Seen in five worlds. Pictures: `ownA-01-row-open.png`, `ownA-02-first.png`, `ownA-03-second.png`, `ownA2-02-first.png`, `ownA2-03-second.png`, `3-6-DECIDES.png`, `14d-b-12-2-undo.png`.
- The project's own backlog appears to hold the lost "Undid…" words already. I met that line afterwards, while searching for the note's wording.

**My own paths**
- A. Undo with the man's row open: lead 1. Tried because it happened by chance in scenario 3. Twice on purpose.
- B. A man added on 149, then one archived there, after giving Hunter Plan on 142: 142's Undo stayed lit and took the Plan back. Once. Found nothing.
- C. View given and undone on 142, then Osprey suspended on 149: Redo on 142 went grey with "Can’t redo that, because you’ve changed access on 149 since. Ranger still has no View of 149. Change it on Admin → Users." Once. Found nothing (`ownC-02-redo-rest.png`).
- D. A half-typed new man on 142, then 149's line in the bell, then Logout: both asked first, Keep editing kept the typing, and after Discard nobody was added. Once in full; an earlier try stopped because an archive by his own hand gives no bell line. Found nothing (`ownD2-01-bell-question.png`).
- E. Users on 142 says 61 people and Squadrons says 60. The likely reason is Torch, whose row reads "POSTED OUT 13 JAN" while he is still listed. That is demo data, so not counted as a find.

## 5. Where I had to look for a control

- Fri 17 on Edit Schedule stands off to the right: four turns of the wheel sideways.
- The Undo and Redo arrows after a switch to the member view: open Inputs.
- Gannet's and Cutter's rows on the Leave War: a short scroll down.
- A Remarks box on Quals: only ground crew have one, and 149 has none. In the second world I first added a ground-crew man, Rocket, to 149 and used the Personnel tab.
- Osprey's row on 149 after typing in Nova's: one turn of the wheel.

## 6. Not looked at, and why

- The words of a resting arrow are not visible in the pictures: this browser does not draw them there. They were read from the button itself.
- Scenario 3's first world had no Remarks box; that part was done in the second world only.
- The first 14d world stopped on my script's own error (it looked for Inputs in 149's member view, which rightly has none). Two full worlds followed. Its steps are in `steps.txt`, its pictures were replaced.
- The second world of scenario 3 stopped at its last picture (149's Fri after the reload); the words were read, and the first world has that picture.
- Scenario 1's steps 1 to 6 were walked once; step 7 twice.
- Fit, wrapping and exact looks: NOT DONE, as ordered.
- 14p, 34p and every phone part: not in this order.
- I opened a few of the project's rulings, and met one backlog line, to judge "opens the man's row" and lead 1. That was after the scenarios were walked. No report, sheet or scenario list was read.

## 7. Count

289 pictures, cut to 256 colours, none cropped. Branch `claude/cloud-walk-614-w12`.

END: 5 of 5
