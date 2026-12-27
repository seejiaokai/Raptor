Group G3, build 4a3c1370c9, port 4600. The server is stopped (nothing listens on 4600) and the port is released. No browser or script of mine is running. I changed no app file and ran no git command.

Scope: not all 24 scenarios were walked. F7, A25, A38, A39, A35, F6 and A27 are partial or have a half not exercised; F17 and A40 are only partly covered. F13, F29, A22, A26, A36, A37, A40 and A38's other halves were not exercised (reasons below). I walked what I could and say where each stops.

## People mapping
- Eagle = Hunter (`ad2`), a 142 admin with nothing of 149 at the start. Saber made him Plan of 149 where a scenario needs it.
- Viper and Ace (View of 149) = Ranger, given View of 149 by Saber.
- Ace = the 142 roster man Ace (no sign-in). Finch = Osprey and Kestrel's 149 men.
- Heron = a new sign-in `heron`, who asked for 149 as "Heronx". A second asker, `swift` ("Swiftx"), was used for the bell.
- Hawk and Falcon were not used.
- Each run was a fresh browser context. Two people in turn shared that context, signing out and in between. No developer tools were used to make a right.

## Results

| id | result | what happened | pictures (under `D:/raptor-work/441/walks/g3/`) |
|---|---|---|---|
| A1 desktop and phone | PASS | Heron after asking: only the waiting card and Sign out. No top bar, bell or burger. Reload returns to the sign-in card; signing in again shows the waiting card. Back leaves the app (a blank page). Reopening shows no second request form. | A-d/d-A1-*, A-p/p-A1-* |
| A2 desktop and phone | PASS | Hunter (no Plan) typed `heron` onto roster man Ace and onto Ranger's existing sign-in: both refused with "He asked to join 149 — only an admin of 149 can answer it." Ranger's sign-in stayed `us`. Heron stayed waiting. After Saber gave Hunter Plan of 149, Hunter's bell line "Given Plan of 149" took him to 149's Users. The Give access form's Role "Admin" was off. Kestrel approved Heron as a member. Heron signed in to 149 with the seven member pages and no Heronx on 142's Quals. | A-d/d-A2-*, A-p/p-A2-* |
| F25 desktop and phone | PASS on the screens; the bell reading is below | Waiting person, 142 admin refused, Kestrel approved: all as expected. Bell: see "Open readings". | A-d/d-F25-*, A-p/p-F25-* |
| F4 desktop and phone | PASS, narrow | There are no URL routes in this build, so an old link or Back cannot reach a page (Back leaves for a blank page). The route I could press: an admin left standing on Edit Schedule, then on Admin, then Logout, and Ranger signed in in the same tab. He landed on View-only Sched, offered viewsched, inputs, quals, logic, leavewar, tracker and help, with no admin page drawn. A bell line landing on an admin page was not exercised. | K4-d/d-F4-*, K4-p/p-F4-* |
| F14 and A36 (member part) desktop and phone | PASS | Ranger's own CAT (IP to A), Tracker-flight cell and SANS saved after reload. Management and Scheduler refused with "Only an admin can tick Management" and "Only an admin can appoint a scheduler"; the cells are unchanged. The callsign cell has no input. Ace's row refused with "You can only edit your own row" and is unchanged. Both sizes. | B-d, B-p (see the pictures note) |
| F6 and A27 | PARTIAL (desktop only; phone not exercised) | Ranger's own sheet showed no Grant OIL and no Auto-approve; his "⋯" holds only Attach. Saber gave Ranger an FO on Sat 19 Dec with a reason, and "OIL 0" became "OIL 1". Ranger saw the award as a box. Tapping it showed "Awarded by hand by an admin", the reason, "Entered by Saber" and "a day", with no Grant, Move or Delete. The OIL tracker lists the credit under Ranger. The award's own Move was not tried. Phone: the log shows no Grant OIL, no Move and no Delete, but the phone's award-card and tracker views were not read. | C-d/d-F6-* (cited: d-F6-member-award-tap) |
| F15 and A37 (member side) | PARTIAL: desktop PASS; phone only the sheet words | Ranger's tabs are Grid, Balances, OIL: no Approvals tab and no Auto-approve. Bidding was opened for 16 to 31 Dec. Ranger's LL on Mon 21 Dec saved and persisted ("pending" 5 to 6). Yesterday and a past closed day opened a sheet saying "Bidding is closed. To change your leave, seek management's approval, then file it on the Inputs page…" with no picker, and nothing saved. A tap on Ace's open cell opened nothing and changed nothing. | C-d, C-p |
| A39 | PARTIAL (desktop only) | Unlocked, Ranger has boxes only in his own row; others have none. He typed CCL 7 and the box showed 7 with no note. Saber's "Lock for members" gave "Locked by admin" and no boxes for Ranger. A box left open as the lock lands needs two live tabs, so it was not exercised. OIL is a button that opens the tracker, not a box. Phone: the balance figures are not boxes there; not judged. | C-d/d-A39-* |
| F12 and A34 | PASS (desktop only) | Hunter filed LL and HL for Ace and a Duty for Ranger. Ranger saw all of them with Everyone and All dates. Ace's leave and medical open as plain text with only Close and "Only Ace or an admin can change this." Typing into the remark box showed no refusal at the time; Close saved nothing and the list was unchanged after reload (see open readings). Ranger changed the admin-filed single-person duty's remark and it persisted; Hunter sees it. The phone run stopped (filter select hidden); not exercised. | F-d/d-F12-*, d-A34-* |
| A35 | PARTIAL (desktop only) | The members' switch is ticked by default. On: Duty and Meeting give Ranger a person choice with 63 names and a "Several people" toggle; LL and HL give none. Hunter unticked it: no person choice for any kind. Hunter re-ticked it afterwards. A SANS posting, Hunter's 149 + Input and + Commitment were not exercised. | F-d/d-A35-* |
| F18 desktop and phone | PASS | Hunter (a plain admin) and Ranger each filed a report. Each saw only "YOUR REPORTS" with their own. Saber's Help showed "BUG REPORTS 2 reports" (Ranger's and Hunter's), 142 only. Saber's bell stayed lit with 149 off by default. | E-d, E-p |
| F17 | PARTIAL | Member's flex gear opens a window saying "Flex settings only an admin can change these". File shows Import and Export for the member. The Export dialog opens (charts and students ticks); the file never arrived (no download event in 8 s), so chart import is not exercised. A member with View of 149, with 149 picked, is offered only View-only Sched and Help: no Tracker (PASS, both sizes). Hunter's unsaved-chart question is not exercised. | D-d, D-p, E-d, E-p |
| F7 | PASS (desktop) | A Duty for Ranger on Fri 17 Jul; Saber declared the day a public holiday; Hunter chose "Later". CUR CK on Edit Schedule opens the OIL list ("Hunter waiting for your answer") and the name was not recorded. Pressing its ✕ left the box empty and closed the list. Picking again asked again. | G-d/d-F7-* |
| A25 | PARTIAL (desktop) | Later on CUR CK recorded Hunter (box shows Hunter). The next box (SKED CK) asked again. "Yes to all" then Save kept CUR CK and SKED CK signed, and PLANNED BY could then be signed with no further question. Changing an answer before and after publication was not exercised. | G-d/d-A25-* |
| A38 | PARTIAL | Hunter has the Approvals tab and an Auto-approve tick on the bid sheet. With 12 pending, "Approve all 12" became "Approve all 1" under the Dec filter and "Approve all 11" under All. Approving Ranger's one line dropped the count to 11. Ranger's bell read "LL approved · Hunter"; the cell shows LL; no Approvals tab for him. Not exercised: changing the selection before confirming, refusing a request, a double press, a Delete posting. | I-d |

## Not exercised
- **F13:** needs a scheduler's "→ Unavail" mark by dragging on Edit Schedule.
- **F29:** Undo clears at sign-out, so Saber's Undo cannot survive while Hunter works. It needs two live tabs (D4182).
- **A22:** needs a published 149 day with a member's late input; not built in time.
- **A26:** the shared duty with one OIL answer was not built in time.
- **A36:** Hunter's part on 149 and 150, and the Edit-quals columns, were not walked. The member part is under F14.
- **A37:** a drag across dates, Move/Delete on an approved card, an Inputs filing on a closed date, and Undo across closure.
- **A40:** the Tracker marking and Import (no file arrived); Hunter's chart question; the bell choices for several squadrons.
- **A39:** a box open when the lock lands (two tabs).
- **F12, F17 and A34 on the phone:** the Inputs filter select is not shown at phone width, so the run stopped; the phone Tracker run stopped at the Export dialog.

## Open readings and observations (for the host to rule)
1. **A lit bell and a waiting request.** For Kestrel and for Hunter (with Plan of 149) the bell lights when a 149 request waits, but the first tap opens no list. It takes the admin to Admin → Users with the words "2 waiting for access to 149" and the bell goes out. Hunter's tap switched his bar to 149. There is no "request" line in the bell list. That matches D216's reading (agent's reading, not his rule), not "bell lines ring" literally. I did not call it a FAIL.
2. **Remark box in another man's leave window.** The window shows plain text with Close only, but a script typing into the remark box was not refused. Close saved nothing. I judged this PASS; it may be only a hidden control.
3. **Award sheet "Given by: Not given"** while "Entered by Saber" shows. It is a wording oddity on the member's read-only award card, not a rights fault.
4. **Ranger's CCL box:** typed 7 over 3 and saved with no note. Not checked against a rule that the box edits official balance.
5. **The members' filing switch** is ticked by default. I changed it during the walk and put it back.
6. No other change to demo data was made outside the context's own storage.

## Refusal words, quoted
- "He asked to join 149 — only an admin of 149 can answer it." Seen by Hunter, desktop and phone.
- "Only an admin can tick Management"; "Only an admin can appoint a scheduler"; "You can only edit your own row." Seen by Ranger.
- "Bidding is closed. To change your leave, seek management's approval, then file it on the Inputs page. Your approved leave updates here by it…" Seen by Ranger.
- "Only Ace or an admin can change this." Seen by Ranger.
- "Flex settings only an admin can change these." Seen by Ranger.
- "Locked by admin." Seen by Ranger.
- Each refusal's reader is named in the table row it comes from.

## Console and network
No page error, console error or HTTP 4xx/5xx was logged in any of my runs.

## Pictures note
- I opened d-F7-a-asks, d-F6-member-award-tap, x5/x6 bell pictures and the Heron-in page. I did not open every cited picture. Pictures cited from runs I did not open are named but unchecked.
- The B-d and B-p runs write only rows and logs; their pictures are in B-d and B-p.
- A mid-walk file-name clash overwrote `g3-h.mjs` for a few minutes and broke the first phone runs of D, E and F. I restored the helper and re-ran those phone runs. The first-run phone logs for D, E and F were overwritten by the re-runs. The earlier A-p run (before I put each run in its own folder) is kept in A-p-old/.
- Scripts are in `raptor-port/scripts/handpass/l441/g3/` (g3-lib.mjs, g3-h.mjs, g3-A to g3-G, g3-I, g3-K4, g3-explore*.mjs).
- Logs and pictures are in `D:/raptor-work/441/walks/g3/`. `g3/report.md` was not written because my write tool refused it, so this message is the report.

## Cost
I cannot read my own token figure.