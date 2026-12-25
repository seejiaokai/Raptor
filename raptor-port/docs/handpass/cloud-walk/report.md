# Cloud walk 590, step 7, "Affects schedule · Everything" — walker B

- Commit: c3a4d959f6770595b280dcdc6c546a0353423cc7
- Bundle: `assets/index-CBDqS7vM.js` (styles `assets/index-_vILtTsv.css`), served by `vite preview` on port 4610
- The app's date: Monday, "Jul 13 · Today" (Mon 13 July 2026, 09:00, GMT+8), clock left running
- Browsers: Chrome 159.0.8154.112 at 1229 wide; WebKit 26.5 at 402 wide
- thinking=high
- Start 24 Dec 2026 23:28 UTC, end 25 Dec 2026 00:08 UTC
- Branch: `claude/cloud-walk-590-step7-b`

**Result: no FAIL. No line was seen in the wrong view, no Undo or Redo away from its change's view, and no count different from its list.** Scenario 14 could not be done as worded (there is no control for it); it was walked another way. Scenarios 6 and 8 each have a small part not done. Scenario 3 is a question for the owner.

AS = Affects schedule. EV = Everything. "Both" = listed in AS and in EV. "EV only" = not in AS. The pictures named are in this folder (`.png` left out). At each step the script read the two lists as drawn and compared the tab's number, "N entries this week" and each group's own number with the lines under them.

## Scenarios

**1. Undo and Redo — PASS.** Each was done, undone and redone.

| Change | Its line, its Undo and its Redo | Picture |
|---|---|---|
| Seat (put on, taken off, dragged) | both | s01-seat, s01-seat-redo |
| Start (Board, and Edit Schedule) | both | steps.txt |
| CAT | both | s01-cat, s01-cat-redo |
| Day template applied | both | s01-template, s01-template-redo |
| Sign-off | both | s01-sign, s01-sign-redo |
| Warning hidden | both | steps.txt |
| Posting out | both; see the note below | s01-posting, s01-posting-undone |
| NVG | EV only | s01-nvg, s01-nvg-redo |
| + Alt Plan (plan created) | EV only | s01-altplan, s01-altplan-redo |
| Leave balance | EV only | s01-balance, s01-balance-redo |
| Grade | EV only | s01-grade, s01-grade-redo |
| OIL given by hand | EV only | s01-oilgiven, s01-oilgiven-redo |
| Calendar note added | EV only | s01-note, s01-note-redo |
| Calendar note moved | EV only | s01-notemove, s01-notemove-redo |
| Document on an input | EV only | s01-doc, s01-doc-redo |
| LATE mark | EV only | s01-late, s01-late-redo |

Note on the posting: the top bar's Undo does not take a posting back; it offers the step before it. Its own way back, "Undo post out" on the posting sheet, wrote "posting out taken back": both. There is no Redo of a posting.
Reload and sign in: the same lines in the same order, AS 23 and EV 26 (s01-all-before-AS, s01-all-after-AS).

**2. One Save of two kinds — PASS, with one difference from the brief.** An input's time and a document in one Save: time both, document EV only, the single Undo and Redo both (s02-input, s02-input-undo). CAT and NVG in one Quals edit: CAT both, NVG EV only (s02-quals). There is no single Undo there: Quals saves each press as a step of its own and "Done" only ends the editing. The first Undo took back the NVG (EV only), the second the CAT (both); each is right for what it reversed (s02-quals-undo, s02-quals-undo2).

**3. Undo of a bid — RECORDED, for the owner.** Ranger placed LL on Tue 14 July. Placing it writes no line in either view. "Undo — Ranger's bid" and "Redo — Ranger's bid" each show in BOTH views, for Ranger on View-only Sched and for Saber on Edit Schedule (s03-placed, s03-undo, s03-redo, s03-saber-AS). In comparison, the Undo of an admin's refusal of a bid is EV only (scenario 16).

**4. The Leave War by hand — PASS.** Both: LL approved (s04-approve), approved leave moved (s04-moveapproved), approval taken back (s04-takeback), approved leave refused (s04-refuseapproved), OIL day off approved (s04-oildayoff), posting out (s04-posting). EV only: a bid refused (s04-refuse), deleted (s04-delete), moved (s04-move), changed in type (s04-type); a balance typed; carried forward (s04-carried); a grade; a grade added to the list (s04-gradeadd) and one renamed; balances locked (s04-lock); OIL by hand (s04-oilbyhand).

**5. An input over a bid — PASS.** "ATT C added": both. "LL 16 Jul: bid taken away — an input covers it": EV only (s05-medical, s05-AS, s05-EV).

**6. Quals — PASS for everything a person can change; two parts NOT DONE.** Both: CAT (s06-cat), SANS (s06-sans), SXO (s06-sxo), DAAR with its instructor state (s06-daar-next-press, s06-daar-tick-again), NAAR (s06-naar), SC DAY (s06-sc-day), SC NIGHT (s06-sc-night). EV only: NVG (s06-nvg), IMC (s06-imc), TF (s06-tf), Management (s06-management), Scheduler (s06-scheduler), a column added for the walk and ticked (s06-own, s06-own-redo). All under Monday, also a CAT changed while Tuesday was being planned; Tuesday holds none of them (s06-monday-AS, s06-monday-EV).
NOT DONE: "seat" and "ground crew". They are chosen only on the form that adds a person; I found no control that changes them afterwards.

**7. People — PASS.** Renamed (with Undo and Redo), added, archived, restored, deleted: both, under Monday (s07-rename, s07-added, s07-archived, s07-restored, s07-deleted).

**8. The schedule's own lines — PASS; one part done another way.** All both: seat, start, area (s08-area), in-time (s08-intime), traffic (s08-traffic), sim, duty, Ground Programme line, scheduler-only note (s08-note), note made public (s08-public), wave added (s08-wave), line added, row deleted (s08-rowdel), line cancelled with a reason and restored (s08-cx, s08-uncx), sort (s08-sort), person dragged (s08-drag), warning hidden and flagged again (s08-flagged), OIL earn for a person, an item and a day (s08-oilman, s08-oilday), mission role answered (s08-role-line, s08-role-line-redo).
The Board and Edit Schedule show the same Thursday: AS 20 and 20, EV 20 and 20, line for line (s08-board-window). The Board starts on Affects schedule. The choice holds across a change of tab and starts over once the window is closed and opened.
NOT DONE as worded: a role answered on Insights itself. Insights shows only the figures; I found the answer only beside the line, by the Remarks box.

**9. Plans — PASS.** + Alt Plan EV only (s09-altplan); an edit in it both; switched back both (s09-switchback). A plan renamed `Published — AL1`: the rename writes no line, making it is EV only, switching to it is both (s09-named-switch). Day notes `Edit history cleared — x` and `Leave grades · x`: both (s09-daynote). A meeting with the remark `Warning · x`: both. Calendar notes `Published — AL1` and `Signed · CUR CK · x`: still EV only (s09-calnote).

**10. Inputs — PASS.** Both: leave (s10-leave), meeting (s10-meeting), medical, course, overseas duty; on one meeting its dates (s10-dates), times, title, remarks, people (s10-people), OIL answer (s10-oil), cancelled (s10-cancel, s10-cancel-redo), deleted (s10-deleted, s10-deleted-redo). EV only: document (s10-doc), LATE (s10-late, s10-late-redo). The item's own number: "· 7" over 7 lines in AS, "· 8" over 8 in EV, by the week and by the day (s10-item-AS, s10-item-EV, s10-item-wed-AS, s10-item-wed-EV).

**11. Publish, amend, withdraw — PASS.** Both: the four signatures (s11-signed), the Original published (s11-published), a seat changed (s11-seat), signed again, AL1 published (s11-al1), AL1 withdrawn (s11-withdrawn), the Original loaded back (s11-loaded), an edit after signing, sign-offs cleared by the Clear button (s11-clear). EV only: the document (s11-doc). Undone and redone, each beside its change: the seat, the document, the withdrawal, the load and the clearing. A publish was undone but not redone: "Undo — publishing a day" is both (s11-undo-publish). "To go out" read the same under either view before AL1, after it and after the withdrawal (s11-togoout). An edit that clears the signatures writes no line of its own for the clearing; the edit's line is there.

**12. Reload, then another person — PASS.** Reloaded and compared line for line, in the same order, grouped by person and by item:

| After | AS | EV |
|---|---|---|
| Scenario 1 | 23 | 26 |
| Scenarios 3 to 5 | 13 | 36 |
| Scenarios 6 and 7 | 28 | 62 |
| Scenario 11 | 24 | 27 |
| Scenarios 8, 11 and more, at the end | 67 | 70 |
| Scenario 16's deletions | 4 | 7 |

A second admin and the member Ranger then saw the same lists (s12-admin2-s4702, s12-member-s4702, s12-admin2-s4705, s12-member-s4705, s12-member-s4). An admin added on Admin → Users for the walk saw the same after scenario 10, 48 and 86 (s12-added-admin). View-only Sched starts on Everything for the member.

**13. The history cleared — PASS.** AS: "No changes this week affect the schedule. Show everything", and its button works (s13-cleared-AS). EV: "Edit history cleared — 2 entries…" (s13-cleared-EV). Old clutter cleared: EV only (s13-clutter).

**14. Two squadrons — NOT DONE as worded; the part that can be reached: PASS.** With the first squadron in view, the master admin has no control that changes a grade, CAT or NVG of a person of the other squadron: Quals and the Leave War list only the squadron in view, and Admin → Users offers sign-in, role, archive and delete. The squadron in view changes only by signing in as someone else. Walked instead:
- The master archived and restored a person of 149: both lines are in 149's list, both views, and none in 142's (s14-142-archive).
- 149's own admin changed one person's CAT, NVG and grade, each with Undo and Redo: CAT and its Undo both (s14-cat, s14-cat-redo), NVG and grade and theirs EV only (s14-nvg, s14-nvg-redo, s14-grade, s14-grade-redo).
- Signed in to 142: 0 and 0. Back in 149: AS 5 and EV 11, unchanged (s14-149-after).
Not covered: the master's own Undo of a change to the other squadron's grade, CAT or NVG.

**15. Past midnight — PASS.** A CAT changed at 23:59 stands under Monday, one at 00:01 under Tuesday, both in AS (s15-exact). The clock was moved forward between the two. The window closes when the page changes to Quals, so it was opened again rather than left open.

**16. My own orders — PASS.** The last press of each was a switch of view.
- a. Six steps of mixed kinds (seat, NVG, CAT, calendar note, plan created, edit in that plan), all undone, all redone, three undone again: 21 lines, each in its change's view, AS 10 and EV 21, counts right throughout (s16a-end).
- b. Things removed after their change: a person archived after their CAT and NVG had changed, a row deleted, a plan deleted. The older lines kept their views, also after a reload (s16b-end, s12-admin2-s4706).
- c. Another week: LL approved (both) and a bid refused (EV only) on the week of 20 July; back to this week, the lists unchanged (s16c-next-week, s16c-back). Undo pressed while this week showed, for next week's refusal: its line went to next week, EV only (s16c-undo-this-week, s16c-undo-next-week, s16c-undo-next-week-EV).
- d. LL placed with Auto-approve on: line, Undo and Redo both. Bids of LL and OIL refused, with Undo and Redo: EV only.
- e. A duty named `Leave grades · x` whose item then stopped earning OIL: still both, with Undo and Redo and after a reload (s16-typed-oil, s16-typed-oil-redo).
- f. A three-day medical over a bid on its middle day: the medical both, the bid taken away EV only, the single Undo and Redo both (s16i, s16i-redo).

**The phone (WebKit, 402 wide) — PASS.** The choice fits. AS: tab 1, "1 entry this week". EV: tab 3, "3 entries this week". The slim bar reads "History on · 1 entry" and "History on · 3 entries", and opening it keeps the choice (phone-AS, phone-EV, phone-bar-AS, phone-bar-EV). Only this part was checked on the phone; the scenarios were walked on the desktop.

## Oddities (nothing in the wrong view)
- Some changes write no line in either view: a member's bid placed, a plan renamed, a saved plan deleted (nor do its Undo and Redo: s16f-plan-deleted, s16f-undo), a Quals column added.
- A bid's Undo writes a line though placing it wrote none, while a deleted plan's Undo writes none.
- After an input with several people changes title or people, its older lines are shown again under the new title or person.
- In steps.txt a "BAD" mark is a script's label, not a finding. Each was read by hand. The causes: a step expected to be mixed, a press that had not acted (repeated after), a line shown again under a new title, or a change that writes no line. One "COUNT-MISMATCH" was the script reading the time as part of the number; it was corrected and none came after.

## OLDER (nothing to do with this change)
- After a posting out, the top bar's Undo stays lit and offers the step before the posting, without saying that the posting itself cannot be undone there. Seen twice, the second time from a fresh start (s01-posting-undo-button, older-posting-undo). Ruling D350 speaks of a greyed button that says why; whether this counts is for the project to judge.

## Not checked
- Finger swipes: no scenario needed one.
- An approved LL changed to another kind of leave: one try, my script stopped, not repeated.
- The remark of an input already filed changed to the app's own words (a new input with such a remark was checked).

## Errors seen
Page errors: none. Console errors: none. Failed requests of the app: none.

## Hard to find
- Adding a grade to the list: its empty row has to be filled before it counts; the first try renamed an existing grade instead.
- Posting out sits behind "⋯" in the day's box.
- Mission role: it appears beside a line only once Blue and Red tracking is switched on in Logic.
- Deleting a plan: under "Manage plans" in the plan menu; the live plan cannot be deleted, and the button says so (s16g-live-plan).

Pictures: 189

END: 15 of 16
