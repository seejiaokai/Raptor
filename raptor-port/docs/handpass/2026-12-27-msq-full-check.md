# The one full check of the multi-squadron build (pull request 826), 27 Dec 26 — evidence sheet, in the making

Walked and read at `4bb4f20913` (bundle `index-6G1nOxk6.js`), chat 614. Plan, briefs: `docs/superpowers/briefs/2026-12-27-msq-full-check-*`. The finish line: D4612, D4613.
Raw reports and pictures, not in the project: `D:/raptor-work/614/walks/` (W1 to W12), `614-s1`, `-s2`, `-s4`, `-s7` (Astra), `614/reads/1` to `7.md`, the host's presses `614/host/` with its `shots/`, the numbered log `614/cloud.md`.

**Size:** FULL. 53 scenarios, 12 fresh Opus 5.6 in the cloud (all `thinking=high`, about 3,300 pictures), seven second walks by Astra on his PC (S2 with 47, S4, S1, S7; then S8, S3 and S5 on his word, "Astra’s last three walks" below), seven code readers (Astra twice, Fable, four Opus, one of them security).

## A. To fix in the one round (new in this build; each pressed by the host unless marked)

| No | What is wrong | Found by | Host's press | Where |
|---|---|---|---|---|
| A1 | "Move…" on one squadron's Leave War event stays armed after a pick; the next tap moves the other squadron's holiday, saved, no question | reader 6 | `host/warmove.mjs`: 149's 1 Jan holiday on 8 Jan, there after a reload | `leavewar/ui/Matrix.tsx` 705 (and 710): add `worldUnit()` |
| A2 | View or Plan taken away, the man archived (or posted overseas), one Undo: he holds the right again, live once restored (D2311) | reader 4 | `host/arch.mjs arch`: Plan of 149 back after Restore and a reload | `state/perms.ts restoreLeavesOut` 2744: also refuse an archived man |
| A3 | Undo or Redo with a man's row open on Admin → Users goes through, but says "…row changed while it was open, so nothing was saved"; pressed again, an older change goes | W1, W4, W11, W12, Astra S1 | `host/rowopen.mjs`: role undone, that note, then the day note taken | [UNDO-RECEIPT-REPLACED]; `ui/UsersPanel.tsx` about 1093; words by D4345 |
| A4 | Two places of one name: "Already undone. 142's place is still set to Home base, not Home base." while the move stands | reader 1 | `host/arch.mjs place`: word for word | `state/undo-ended.ts` placeSaid, thingOf, same |
| A5 | After a pick, the Leave War's Approvals bar counts by the other squadron's last visit and misses "New 1" | reader 2 | `host/apprbar.mjs`: August opened, Ranger and Osprey each bid; after the pick the bar reads "1 pending" alone, Back shows "1 pending · 1 new", New 1 | `leavewar/ui/ApprovalsPage.tsx` SlimBar, VISIT |

## B. Host leans to mend with them (small, in the same places)

- B1: a squadron number takes 12 characters, D3330 says 5; nothing on screen renames or removes a squadron (readers 3, 7; the test fails on the host's run). [NEW-SQN-NUMBER-TEXT]
- B2: right after all: "Hunter has View of 149 now." is his approved row for a man who had nothing before he was given Plan; "only View" is the row for a change between View and Plan (the approved table, `docs/superpowers/briefs/2026-12-27-undo-notes-words.md`). The scenario's line was wrong (W7). E.

- B3: the "Osprey is back — quals and CAT as he left them" band stands on the other squadron's Quals, and "Check his quals" there loses the reminder (W2, Astra S1: C6). `ui/QualsPage.tsx`: show it only on his own squadron's page.

## C. The twelve that were open, sorted (27 Dec, evening)

"Same code" means compared with `main` by the host, not pressed on the live app.

- C1, "deleted" beside the wrong man's name after two admins change one leave on a published day (W8): same code on the live app (`ui/pendlist.ts ofInput`). D.
- C2, the lost first press on an empty PEOPLE box: older, filed as [SCHED-PRESS-ODDITIES] 3. D.
- C3, "+ Note" typed without clicking the box: pressed here on 142 and 149 and on the live app (`host/note.mjs`), alike: the new box is not ready for typing, so the letters go nowhere. D.
- C4, Undo stuck behind a deleted man: older, filed as [UNDO-LIST-MOVES-ON]. D.
- C5, "Quals saved" after a refused callsign: same code on the live app. D.
- C6: mend it, B3.
- C7, a posted-out man left on seats: ruled, not built, D4592, [ARCHIVE-SEATS-EMPTY]. D9.
- C8, a pick made while an attachment saves never goes through: new, a second press works, nothing lost. D.
- C9, a new squadron opens with the exercise week, past bidding dates and two students: the demo's sample year and course (`leavewar/engine/seed.ts`), copies of its own, gone with the demo data. D, with a line for the database step.
- C10, 150's only admin cannot be made a master admin until another plans there, though 149's only admin can: new, a way round exists, the note says it. D.
- C11, "Discard them" keeps a moved ball and empties the Tracker's Undo: a move saves itself, so it was never an unsaved edit. D.
- C12, "Suspended" and "Plan of 149 ended: archived" with no name on his own bell: RIGHT, word for word D2319 (no name on "Suspended" is an overseas posting's). E.

## The one round of fixes, 27 Dec, evening (built by chat 614)

Each with its test seen failing first on `4bb4f20913` (the tests named in `docs/file-map.md`, chat 614):

- A1 `Matrix.tsx`: a pick ends a move, and closes a sheet, as an Undo does. A2 `perms.ts restoreLeavesOut`: an archived man is left out. A3 `UsersPanel.tsx`: his own Undo keeps its note; what he had typed is said after it, "Your unsaved change to Hex’s row was lost."; somebody else's change says what it said before. A4 `undo-ended.ts placesSaid`: two places of one name carry their city. A5 `ApprovalsPage.tsx`: the bar is drawn again when the page's counts change. B1: five at most, at the door, in the box and at the first set-up. B3: on his own squadron's Quals alone.
- **Pressed again by the host on the fixed build** (`index-rUmb0hGZ.js`, the same scripts as before, `host/fx-*.txt`): A1 the move ends at the pick, 149's holiday where it was after a reload; A2 "Something else changed this after your action — it can’t be undone now.", 149 None after Restore and a reload; A3 "Undid: Ranger’s role", and the next press "Undid: a day note"; A4 "Can’t undo that, because you’ve changed a place on 149 since. 142’s place is still set to Home base (Darwin), not Home base (Perth). Change it back on Admin → Squadrons."; A5 "1 pending · 1 new". B1 and B3 by their tests alone so far.
- New words, reviewed by a fresh Opus (D4345: A3's sentence replaced, the city and the number's refusal kept), then to his look: A3's sentence, A4's city.
- With it, GitHub's long test parts first (D4632, `.github/workflows/deploy.yml`). Before: run 52070012642, 06:38 to 07:00, 21 minutes; four unit parts waited 2 to 5 minutes for a machine.

## The short check of the fixes, 27 Dec, evening (seven blind readers on the fix alone, one cloud walk)

**His yes, 27 Dec about 20:20 (D4636): S1 to S5 mended and the 14 older tests turned, in one last small step.** Each mend had a failing test first; the readers' own ten failing test files pass on it; all five pressed by the host on the built app (`host/mend.mjs`, `shots/mend-*.png`).

- S1, made by B1 (Astra 1): a number pasted too long is cut to five in the box and saved so, where D3330 wants it refused with a note. Mend: no limit on the box; the door refuses in words.
- S2, made by A4 (Astra 1): with a place literally named "Camp (Darwin)" beside a "Camp" in Darwin, the note can still call a standing move undone. Mend: compare name and time zone, not the finished words.
- S3, made by A3 (Astra 1): where what he had picked is exactly what the Undo put back, the note calls it lost. Mend: count against what stands now.
- S4, there before the fixes, new in this build (Opus 3): a pick made with the Approvals bar up counts as his visit to the other squadron, so its new bids read "New 0" later. Mend: write the visit only while the page shows.
- S5, there before (Opus 3): a row put out of sight on Admin (Data opened over it) with one box typed: an Undo of that man drops it with no word.
- Met again: S2 by Astra 2, S4 and S5 by Opus 2, S5 by Astra 2 too, "Give access" the same. Smaller, there before, for D: " A123" with a space is taken as A123 (Astra 2); an event added on 142 rings 149's for six seconds after a pick; two dates picked by Shift and an arrow on the Inputs or SANS calendar stay picked over the other squadron (Astra 2); after an archive the refused Undo says "Something else changed this after your action" where "Hunter is archived now" is written already (Fable); a man made a member, then archived, stops the Undo list, live too (Fable).
- **GitHub, run 52102984647: red, 14 older tests,** all holding the old words after his own Undo (`msq-s2-rejudge4`, `-6`, `-7`, `msq-s2-u2-row`; D2730 Q13): turned by A3 on purpose, on his word alone (D4503). The host ran ten near files, not these four. Timing: 20 minutes from start to end; every unit part had a machine at once. Run 52110144647 on the last small step (`be73219b94`): every test green, the 14 among them; red only on the code check, a reason comment a line out of place, mended (`158a825d7e`).
- S6, made by A2, rare (security, Opus 1): D13 below.

**The cloud walk of the fixes, W13** (one fresh Opus 5.6, 10 scenarios, 21 minutes, commit `dfe35a1d5a`; report and 356 pictures on `claude/cloud-walk-614-w13`): **9 of 10 pass, every scenario that presses a fix among them**, scenario 5 and 8 on the phone engine too. Its one FAIL, a single box typed on Admin → Users going quietly at a pick, is right by D3349 (one question from two boxes on): the order's expected line was wrong, the host's. Its leads: D15 to D19.

**The step's own reads:** one Astra and one Opus on the changed lines. Opus YES, no fault made by it. Astra NO, two rare cases where the note still said "lost" and nothing was (a sign-in name in other capitals; a request given just as picked): mended. Read again, the last fifteen lines alone: Astra NO, the request's new line judged the form whole and could stay silent over a choice that was lost; now judged box by box, and Astra's own failing tests pass on it. The final lines, by the Opus reader: YES; D21 is its one find, left there by the finish line. Reports `D:/raptor-work/614/reads-mend/`.

## D. For his later list (the live app does the same, or rare and harmless)

- D1, live too, near the top: a Tracker pace typed within two seconds of an Undo leaves Redo alive, and Redo overwrites it (reader 1). The host ran its test, not the screen.
- D2, live too, near the top: a half-typed afternoon bid's attachment is dropped with no question when the morning bid is shown at ✕ or Escape (reader 2).
- D3, live too: after an Undo of a publish, four Undo presses read "Undid: a sign-off" and change nothing seen, the next takes a real change (W1; `host/so.mjs`, the same on the live app).
- D4, live too by the reader: a 149 man deleted from 142: his calendar note's line filed under 142 (reader 5), his seats leave no line in 149's history (reader 7).
- D5: "Rearrange the grid" stays on after a pick (reader 6): his to decide, end at a pick or Done alone.
- D6: View or Plan taken, the man archived and restored, then Undo: the right comes back (reader 4): his to decide, its advice is that it stays ended.
- D7: a click on a Tracker line's bend that moves nothing ends Redo (reader 1, live too).
- D8: two Unpublish presses take a whole day back to draft, no question (W5, Astra S4).
- D9: ruled, not built, all filed: D4215, D4217, D4218, D4219, D4221, D3331, D2620 with D2642 (the number's fade at a pick).
- D10, small: the bell opens on 142's lines while 149 is on screen; the Leave War opens past today after a pick; a figure typed in the Inputs or SANS gear, or a remark, goes without a question at a pick; "Undid" does not say which kind; a member's row order after a reload.

- D12, his to decide, found by the words' reviewer in the code: two places of one name stand alike in the Place list of a squadron's move and of "+ New squadron"; its advice is the city after each, as the note now says.
- D13, made by the fixes, rare, found blind by two readers: a man suspended first, then in one Save his sign-in name changed and View or Plan of 149 taken, then archived; Undo rightly puts back the name alone, but its note names both. The saved record is right.
- D14, his to decide, NEW WITH THIS BUILD (said "live too" until 28 Dec: the code is on `main`, but the live app’s Role box has no "Master admin" to give; pressed by chat 617 on both, `D:/raptor-work/617/host/master.mjs`, `liveusers.mjs`): an Undo can make an archived man a master admin again (made one, suspended, taken off, archived, Undo: "Undid: Master admin taken off · Hunter — the later archive stays; it isn’t undone here."), and a Restore then gives him full access. Only the master admin who took it off can press that Undo, so nobody gives a right he may not (D2817). D2311 speaks of View and Plan only; by D2903 a restored man returns with the role he had.
- D15, live too, W13's lead 2, pressed by the host on both: on the Scheduler Board a man pressed first and then a duty's empty box places nobody and says nothing; the box first, then the man, works.
- D16, W13: a note said on one squadron still stands for a few seconds after another is picked.
- D17, W13: a new squadron is made while "Type the squadron number…" from the press before still stands, and no note says it was made.
- D18, W13: an Undo of a moved holiday reads "Undid: the war’s dates or name"; it does put the holiday back.
- D19, W13: "the later archive stays; it isn’t undone here" is said of an archive that has nothing to do with the day note taken back.
- D20, the step's Opus reader: an Undo of a callsign goes to Quals, and one box typed in that man's open row goes with no word (quiet by D3349).
- D21, the final read (Opus, YES), rare, words only: a request that opens on New person, given on the roster instead, taken back, "On the roster" alone pressed again, then Redo: the note says that choice was lost, though it stands. Its one-term cure, not tried: `linked` in `giveLost` without the man.
- D22, from the short check of the fixes ("met again" above), all there before the fixes: a space typed before a squadron’s number is taken off, not refused; an event added on 142 rings 149’s event for six seconds after a pick; two dates picked with Shift and an arrow on the Inputs or SANS calendar stay picked over the other squadron; after an archive the refused Undo says "Something else changed this after your action" where "Hunter is archived now" is written already; a man made a member, then archived, stops the Undo list (live too).
- D23, made by this build, found again by chat 617 in [MSQ-NIGHT-153-OPEN] (a blind Opus read of 24 Nov, its F1) and pressed on both builds: on the Tracker, Edit chart layout, Ctrl+Z pressed while a ball is still being dragged ends the drag AND takes back the change before it; the live app takes back the drag alone. Redo brings the earlier change back. `tracker/app/core.js endPressForStep`; the reader’s fix: where ending the press moved the chart, that was the Undo.
- D24, live too, pressed on both: in the same place, another tool chosen by the keyboard with a ball still being dragged leaves the move drawn, never saved, and nothing says so (`endPressesOnRedraw`; the same reads, Opus F3 and Astra 1).
- D25, his to decide: 142 reads "People · 61" on Admin → Users and "60 people" on Admin → Squadrons in a fresh world: Users counts every name listed, Squadrons leaves out a man whose posting-out date has passed with no outcome (D3100, U6’s fix round 3). Recorded on 3 Dec as a card for him; no sign it was ever put.
- D11, from C: C1, C2, C3, C4, C5 (the live app too), C8, C9, C10, C11.

## E. Reported as failed, and right by his rulings (the expected line was wrong)

11 and 12 (the grey Redo names 149, which holds one: D4248), 15 (the window stays open, so nothing is asked: D3413), 22 ("awarded" and "earned" never stood side by side; the two credits read apart), 5 step 2 (B2 above), 52 ("Kestrel replaces Osprey" is the app's form for one replacement: D4166), 44 and 35 to be held against D3613 and the Tracker's own rules, 39 (his own bell: D2319), 37 and 41 step 1 (the refusal has a tail, the posting its own waiting sentence).

**Everything else passed:** see each report's table.

## Owed before the closing report

Done, 27 Dec, evening: **the drawing check of the Undo notes** (drawings 1 to 4 of `docs/mock/2026-12-27-undo-notes/` pressed on the final build in WebKit at 402 wide: word for word, amber, whole, nothing cut; the older change named last reads "a change to the schedule" where the drawing's was a day note, as the press made it; drawing 5's words by `undo-access-words.test.ts`), **fit** (the two new notes at 1536 and 402, these four at 402), **13p** (the grey arrow with three squadrons, tapped on the week: "Undo your changes on 150 first.", since adding 150 was his last step on 142); `host/draws.mjs`, `host/fit.mjs`, `shots/`. **The click guide’s step** (D4634): read by Astra and a fresh Opus, both NO on the same two lines (when the route or the reason is due; the walker’s brief still quoting the replaced ruling), mended in their words and read again. **The ledger row** and a score line for each cloud walk: written. **Lessons 66 to 69** in the bug-check order §7.11, from A1, A2, A4 and A5, which the readers found and no scenario tried. **D4635**, this check’s one-off, recorded and archived as spent. **The later list** is [MSQ-LATER-LIST] in the backlog.

**Astra’s last three walks (S8, S3, S5), on his word of 27 Dec about 23:05** (the risk told: high-risk scenarios walked once only). Run by chat 617 on the finished build (`index-BAofMZy2.js`), 27 Dec 23:23 to 28 Dec 00:38, one after another, desktop; thinking high; reports and 4,220 pictures in `D:/raptor-work/614-s8`, `-s3`, `-s5`, the main ones opened by the host. **Nine of nine scenarios right, no fault that holds the build.**

- Before they went, the nine EXPECTED lines were held against his rulings’ full rows and the orders corrected (`D:/raptor-work/617/host/correct_orders.py`): 24 cannot be pressed on Sat 18 (an input filed on an off day has no "Later"), 40’s bell has no line for one asker, 20 needs Kestrel’s Plan to Hunter first, 26 counts him in three places in two ways, 18’s fuller words (D2402) are not built.
- S8 (4, 18, 40): PASS. Its one lead is D16.
- S3 (16, 26, 28): two lines marked FAIL, both the host’s wrong words. 16: the Input window’s own "Close it and lose them?" is right (D1622, kept by D3413). 26: the bell’s name and date stand with no dot between, as his approved drawing has it (D1690, `docs/mock/2026-11-05-postout-bell/img/2b-bell-manfirst-desk-close.png`).
- S5 (20, 23, 24): PASS, no lead.
- Beside them the host read [MSQ-NIGHT-153-OPEN], which still said "fix before merge live": D23 and D24 come from it; D25 from the second walk’s figures.

**His look:** a page of its own (`D:/raptor-work/614/lookpage/`): the two new messages with pictures, D1 and D2 first, his choices, every other entry of the later list in plain words, what is ruled and not built, what was not checked. Made true again by chat 617 after the last three walks (D23 to D25 added, the three walks no longer among what was not checked).

**The closing records’ own run, 52117836634: one test red of 1,838, by a slow machine** (a double-tap test counting its half second on the real clock; [LW-DOUBLETAP-LEFTOVERS] 5). The app’s bundle was the one that had passed. The test is now on a clock of its own, no expectation changed; read by Astra (`D:/raptor-work/614/reads-mend/clock-astra.md`).

**A lapse of the host’s, no new rule:** after A3 changed what a note says, only the ten nearest test files were run; the bug-check order’s wording roll-call (§6) already says to search every test folder for the old words. GitHub’s run then met 14 older tests holding them, an hour later. Given to chat 616 as a case for its standard.
