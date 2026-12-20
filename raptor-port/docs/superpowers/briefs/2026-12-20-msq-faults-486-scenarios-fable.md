<!-- Chat 486: the walk's scenarios, a fresh blind Fable, 20 Dec 26, as handed back -->

# Walk scenarios — four faults and the crew lists (chat 486) — blind designer's list

**What I read.** The scenario brief, whole. The full rows of every ruling it names (D782, D804, D2195, D2197, D2201, D2310, D2621, D2622, D769, D308, D2328, D2243, D2245, D4247, D306, D44, D45, D2313, D2329, D2340, D327, D297, D2630, D785) plus D2203. The People & accounts page's lines on postings and lost rights. The checklist's one-line lessons. The look-back's fault list (from `claude/astra-look-back-386`). The five red tests in `raptor-port/src/lookback/`. The head of the job's evidence sheet (tier and red-first only; its other sections are empty). His C1 answer in `2026-12-19-undo-refresh-postings-answers.md`. Source code for orientation only.

**What I did not read.** The plan brief, anything under `D:/raptor-work/486/out`, `HANDOFF.md` (any line), or any other designer's report. **No handoff block was pasted into my context**, so none was used. I changed no file and ran nothing.

---

## 0. The world every scenario uses (made through the app's own controls)

- **Clock:** Wed 15 Jul 26, running (the fixture's week Mon 13 – Sun 19 Jul; "next week" starts Mon 20). **J = Fri 17 Jul** is the joining day and **J−1 = Thu 16**. If the walk's clock differs, shift every date by the same amount.
- **Squadrons:** 142 and 149 seeded. Add **150** on Admin → Squadrons ("+ New squadron"), then give it its own admin "Mako" (D2630).
- **Sign-ins:** Saber (master admin, 142), Hunter (142's second admin), Ranger (142 member), Kestrel (149's only admin), Osprey (149 member).
- **Rights in several:** Hunter holds **Plan of 149 and View of 150** at once.
- **New people**, each by Admin → Users › New person on 142 unless said:
  - **Lark** — pilot, post-in J.
  - **Wren** — pilot, added with post-in 1 Jul, archived today, then Restored with post-in J.
  - **Swift** — pilot, post-in J, then ticked SANS on Quals.
  - **Finch** — WSO, post-in Mon 20.
  - **Gull** — ground crew, post-in J.
  - **Heron** — pilot added to 149 (Saber with 149 picked), post-in J.
- "Schedules menu" means the "149 ▾" squadron pick.
- "Crew list" means the Aircrew list on Edit Schedule and on the Scheduler Board.

## 1. Roll-call — where the sign and the working gesture should exist

| # | Thing | Where it is seen | Working gesture | Promise |
|---|---|---|---|---|
| a | Crew list: Pilots and WSOs columns and their "· N free" heads | Edit Schedule side panel (desktop), its phone drawer; the Board's panel and phone drawer | tap a name with a seat picked; drag a name; the list's own ‹ › day step; the left-most day in view | 4, 5 |
| b | Crew list: **SANS Avail** section | same four places | same | 4, 5; D2313 must stay |
| c | Crew list: **Personnel** band (ground crew) | same | same | 4, 5 |
| d | Crew list with a seat picked ("Tap a name to plan"): flying seat, duty desk, sim seat, ground row, "+ add", SC slot | same | tap to plant | 4, 5 |
| e | "Available crew" panel: per-wave rows, "Available all day · N", folded head "N all day · … · n SANS offering" | Edit Schedule's day and the Board (edit only) | drag a puck from it | 4, 5 |
| f | Day panel's "Free all day" row | every role, View-only Sched too; a published day draws its frozen roster | read only | 4, 5; D44, D45 |
| g | CUR CK box | the day's sign-off row | pick a name | 4, 5 |
| h | SKED CK, PLANNED BY, APPROVED BY | same | pick a name | D2245 must stay |
| i | ALL AVAIL window, Leave War count, "Who's available" | their own pages | — | already right; compared only |
| j | Writers that put a man on a day without the list: drag a puck day to day, swap, drag from (e), day template, saved plan, day swap, an input landing | Edit Schedule, Board | drag / load | 4, 5 (RECORD) |
| k | The one OIL list: its rows, "Yes to all", "No to all", Save, Later, ✕ | over the Leave War; also from a holiday's save, the bell's holiday line, a sign-off box, the put-back bar | each button | 1 |
| l | Doors that file work for several men on the Leave War | the dragged day sheet; the Select sheet | file Course, OD, Other, Attach | 1 |
| m | Top-bar Undo and Redo after the list's Save | every page | press | 1 |
| n | The bell: lit or not, tap, its list, a line's tap | every page's top bar, the Board's bar; phone full-width panel | tap | 2, 3 |
| o | The Inputs page (calendar, list, day): the input's card and its "OIL?" button | his own squadron's page; the picked squadron's for a Plan holder or master | open, answer | 2 |
| p | Downstream of an OIL answer | that squadron's OIL page, each man's balance, the input's "OIL?" tag, the answerer's bell, the schedulers' holiday line | read | 1, 2, 3 |

**Roles:** master admin, admin, Plan holder, View holder, member, admin in member view, the new man himself signed in early. **Overlays:** OIL list over the Leave War; the own-question window; the bell's list; "Discard what you typed?". **Orders:** which holiday was made first; holiday before or after the right is lost; date changed after a man is seated; post-in changed after a day is published.

---

## 2. The ranked scenarios

Each gives: surface and size · role · setup · action · EXPECTED (source) · what would disprove it · browser or unit.

### Tier A — walk these first (most specialised surfaces, likeliest missing call sites)

**1. CUR CK on the day before and the day of joining** · Edit Schedule, desktop · Saber.
Setup: Lark, Wren, Swift as in §0.
Action: open CUR CK on Thu 16, then on Fri 17.
EXPECTED: none of the three is offered on Thu 16; all three are on Fri 17 (D308, D2328; D2243 Q2 "sign-off boxes offer that day's people").
Disproof: any of them in Thursday's choices, or missing from Friday's.
Unit is enough for the list; one browser picture of each open box.

**2. The Leave War's OIL list on a plain weekend while another squadron's holiday line covers exactly those dates** · Leave War over 149, desktop · Hunter (Plan of 149).
Setup: Ranger files his own Duty on Sat 18 (142). Hunter, 142 in view, makes Sat 18 a 142 holiday and presses Later, so 142's line waits on his bell. No 149 holiday.
Action: pick 149 in the Schedules menu, open the Leave War, drag over Kestrel and Osprey on Sat 18, file Course.
EXPECTED: the list that opens holds 149's open inputs for Sat 18 (the two just filed) and not Ranger's Duty (D2195, D782, D2201). Then "Yes to all" and Save: both 149 inputs lose "OIL?" and show their award on 149's OIL page. Ranger's Duty still shows "OIL?" on 142's Inputs page and Ranger's bell stays lit.
Disproof: one row, Ranger's; or after Save the two 149 inputs are still unanswered; or 142's OIL page gained anything.
Browser.

**3. Plan withdrawn (None): the 149 duty he filed no longer lights, asks or opens** · bell, desktop and iPhone · Hunter.
Setup: Kestrel gives Hunter Plan of 149. Hunter picks 149 and files a Duty on Fri 17 for Osprey and one more 149 man on the Inputs page. Kestrel sets Hunter's access to 149 to None, makes Fri 17 a 149 holiday and presses Later.
Action: Hunter signs in, reads any "your access changed" line, then looks at the bell and taps it.
EXPECTED: the bell is not lit by the duty. The tap opens no OIL question and no input window. The page stays 142's (D2310, D2621, D2622). Kestrel's bell carries 149's line and its list holds the duty.
Disproof: bell lit with nothing else waiting; the toast "Weekend/PH work — confirm your OIL"; the duty's window opening under a bar reading 142.
Browser.

**4. Plan cut to View: the same, and the schedule stays read-only** · bell plus 149's View-only Sched · Hunter.
Setup: as 3, with access set to View instead of None, on a different date so 3's duty cannot take the tap.
Action: tap the bell. Then pick 149 in the Schedules menu and tap the duty where 149's day shows it.
EXPECTED: the bell as in 3. On 149's schedule the duty opens read-only at most, with no way to answer OIL (D2310; View is read only, D2201's row).
Disproof: an OIL answer saved by a View holder; the bell tap opening the question.
Browser.

**5. Another squadron's holiday line must not hide his own question — the everyday case** · bell, desktop and iPhone · Saber (master admin).
Setup: Saber files his own Duty on Sat 18 (142, plain weekend, no 142 holiday). Kestrel files a 149 duty for two men on Sat 18, makes Sat 18 a 149 holiday and presses Later, so Saber's bell has 149's "Inputs need an OIL answer" line.
Action: Saber, 142 in view, taps the bell.
EXPECTED: his own question opens straight away — its window and the OIL question (D769, D2195). He answers. The next tap opens the bell's list with 149's line. A tap on that brings 149 into view and opens 149's list (D782, D2621).
Disproof: the first tap opens the list, or nothing, while his own "OIL?" still waits.
Browser.

**6. SANS Avail section for a SANS man not yet joined** · crew list, Edit Schedule and Board · Saber.
Setup: Swift.
Action: list Thu 16, then Fri 17, with no seat picked.
EXPECTED: on Thu 16 Swift is nowhere in the list — not Pilots, not SANS Avail. On Fri 17 he is under SANS Avail with the usual "no availability filed" words (D2328 "a SANS man named on our programme included"; D2313).
Disproof: Swift under SANS Avail or Pilots on Thursday.
Unit plus one browser picture.

**7. Personnel band for a ground-crew man not yet joined** · crew list · Saber.
Setup: Gull.
Action: list Thu 16, then Fri 17.
EXPECTED: no Gull puck in "Personnel" on Thursday and the "· N free" count is the same as before he was added. On Friday he is there and the count is one higher (D2328).
Disproof: Gull drawn on Thursday, or Thursday's count risen.
Unit plus a picture.

**8. A seat picked: the list under "Tap a name to plan"** · Edit Schedule, desktop · Saber.
Setup: Lark, Gull, Swift.
Action: on Thu 16 pick in turn a front seat, a rear seat, a duty desk, an SC row, a sim seat, a ground row and a row's "+ add". Repeat on Fri 17 and tap Lark each time.
EXPECTED: Thursday — Lark is absent from every one of these lists (not merely struck through; if he is struck with words, RECORD exactly what they say). Friday — Lark is there, the tap plants him, and the head counts include him (D308, D2328).
Disproof: any picked-seat list on Thursday offering him, especially the SC-cut list or "+ add".
Browser.

**9. Another squadron's schedule while his own squadron's Leave War is the one loaded; and a cold start** · day panel and crew list · Hunter (View of 150), Saber, Kestrel.
Setup: Mako adds a pilot to 150 with post-in J.
Action (a): Hunter picks 150 in the Schedules menu and opens Thu 16's and Fri 17's day panel on View-only Sched.
Action (b): Saber picks 149, then 150, and reads each crew list for Thu and Fri.
Action (c): reload the browser straight onto Edit Schedule, without ever opening the Leave War, and read Thursday's and Friday's lists at once.
EXPECTED: 150's "Free all day" leaves the newcomer out on Thursday and counts him on Friday. Every long-standing 150 man is still counted on both. Each squadron's list holds only its own people of that day. The first paint after reload is already right (D2328, D2622).
Disproof: the newcomer counted on Thursday in a squadron whose Leave War is not the one open; a list empty or missing its regulars; a list that is wrong until the Leave War page is visited.
Browser.

**10. Nobody else falls out** · every surface of §1 a–h · Saber, Kestrel.
Setup: none beyond §0.
Action: read the lists for a day this week, a week a month back and a week two months ahead, in 142, 149 and 150.
EXPECTED: every man with no post-in date ever set is offered on every day. So is a SANS man hidden on the Leave War ("+ SANS" off), the ground crew, and a roster-only man added with no account (D2328 reading 2: the date is asked whether or not the Leave War shows a row). Placeholders are still listed.
Disproof: a column shorter than before the build on any day; "0 free"; placeholders gone.
Unit sweep plus one browser picture per squadron.

**11. The last admin whose posting waits** · 149's crew lists, free all day, CUR CK · Saber (149 picked), then Kestrel.
Setup: Kestrel is 149's only admin.
Action: post Kestrel out (overseas) dated Fri 17. Read the sheet's wait warning and his row's reason. Then list Thu 16, Fri 17, Sat 18 and next week. Then sign in as Kestrel.
EXPECTED: Thursday — offered everywhere. From Friday — absent from the crew list on both pages, from "Available crew", from "Free all day" and from CUR CK. The Leave War count and "Who's available" also leave him out from Friday, as before the build — all agree (D4247, D306). Kestrel still signs in and still has his Quals row. Then make Osprey an admin: the posting finishes by itself and the lists do not change again.
Disproof: Kestrel still under Pilots on Fri 17; or the Leave War count changed by this build.
Browser.

**12. Posted out ahead, by each outcome, read by the day listed** · crew lists · Saber.
Setup: four ordinary 142 men, each posted out dated Fri 17, one per outcome: archive/overseas, Delete, SANS, Transfer to 149.
Action: list Thu 16, Fri 17, Sat 18 and Mon 20 on Edit Schedule and the Board. Open CUR CK and "Free all day" too.
EXPECTED: archive and Delete — offered Thursday, gone from Friday on (D4247 "a man posted out ahead the same, by the day listed"; D2328). SANS — in his seat column on Thursday, under SANS Avail from Friday with the D2340 note (D2313, D2329 — must stay). Transfer — 142's man on Thursday, in 149's lists and CUR CK from Friday and in none of 142's (D2243).
Disproof: any of them under Pilots or WSOs in 142 on Friday; the SANS man missing altogether; the transferred man in both squadrons or neither.
Browser, with a unit table.

### Tier B — the rest of each promise

**13. The Board's crew list** · Scheduler Board, desktop · Saber.
Setup: Lark.
Action: board day Thu 16, then Fri 17, with a seat picked and with none.
EXPECTED: the same answer as Edit Schedule for the same day — one drawer, two pages (D2328).
Disproof: the two pages differ for one day.
Browser.

**14. "Available crew" rows and counts** · Edit Schedule and Board · Saber.
Setup: Lark, Finch.
Action: note Thursday's per-wave "N can fly", "Available all day · N" and the folded head before adding Lark and after. Do the same for Friday. Fold and unfold the panel.
EXPECTED: Thursday's figures are unchanged by adding Lark. Friday's rise by one. Each figure equals the pucks drawn under it (D2328; lesson 9).
Disproof: Thursday's count risen, or a figure that does not match its pucks.
Browser.

**15. "Free all day" on the day panel, every role** · View-only Sched, desktop and iPhone · Ranger (member), Saber in member view, Lark himself signed in early.
Setup: Lark given a sign-in; his account works before J (D308).
Action: each opens Thursday's and Friday's day panel.
EXPECTED: the same figures for everyone. Thursday does not count Lark, Friday does. Lark can sign in on Wed 15 and is not shown as free on Thursday.
Disproof: a role seeing a different figure.
Browser.

**16. The edges agree across four places** · crew list, Leave War row, "Who's available", ALL AVAIL window · Saber.
Setup: Lark (post-in J) and a man posted out with the Leave War's Post out sheet.
Action: for J−1, J and J+1, and for the posting's last normal day and first away day as the Leave War row itself draws them, read all four places. Then move the clock to Mon 20 and look back at Thu 16 and Fri 17.
EXPECTED: all four give the same in-or-out answer for every day. Looking back from Monday changes nothing — the day listed decides, not today (D2328, D2329 "whenever that day is looked at").
Disproof: the crew list a day early or late against the Leave War row.
Unit table plus two pictures.

**17. Planned far ahead** · Edit Schedule, week changed · Saber.
Setup: Finch (joins Mon 20) and one more man joining three weeks ahead.
Action: go to each joining week, list the day before and the joining day, and plant him on a flight on the joining day and on a later day.
EXPECTED: offered from his date however far ahead; the plant lands; nothing calls him absent (D308, D2328; his example of 13 Dec: "today 5 Dec, he joins 10 Dec — the scheduler still plans him on 10 Dec and every day after").
Disproof: not offered on a future joining day until that day arrives.
Browser.

**18. Week changed and back; the list's own day step** · Edit Schedule · Saber.
Setup: Lark, Finch.
Action: on Sun 19 step to next week (swipe, arrow and week calendar), then back. Use the list's ‹ › from Thursday to Friday and back. Scroll the week so the left-most day changes.
EXPECTED: the list always matches the day its head names.
Disproof: Thursday's list shown under Friday's name, or the reverse.
Browser.

**19. A restored man and the gap between his stints** · crew list, CUR CK · Saber.
Setup: Wren.
Action: list Wed 15 and Thu 16 (the gap), Fri 17, and Mon 13 and Tue 14 (his earlier stint). Repeat with Quals › "Restore as" under a new callsign.
EXPECTED: absent in the gap, present from Friday (D308, D320, D2328). For Mon 13 and Tue 14, RECORD exactly what each surface shows and set it beside the ALL AVAIL window (D327 keeps him in the crowd on days before his archive).
Disproof: offered on Wed 15 or Thu 16.
Unit plus a picture.

**20. The date changed afterwards, on another page** · Edit Schedule kept open · Saber.
Setup: Lark.
Action: on the Leave War use "Post in" to move his date to Thu 16. Come back to Edit Schedule by the nav, by the bell and by an Undo landing — no reload. Move it to Mon 20. Undo and Redo each change. Reload.
EXPECTED: the crew list, "Available crew", "Free all day" and CUR CK follow each change at once and after reload (lesson 10; two surfaces must agree).
Disproof: a stale list until reload.
Browser.

**21. Every door a man arrives by** · crew list · Saber, Kestrel.
Setup and action: New person with an account; New person without; an access request approved "as New person"; Quals Restore; Restore as; a transfer in from 142 to 149; a man added to 150. Each with a post-in J.
EXPECTED: each is absent on J−1 and present on J in the right squadron (D308 reading 1; lesson 25).
Disproof: any door whose man is offered early.
Unit for the table; browser for two of them.

**22. Writers that go round the list** · Edit Schedule week, desktop and iPhone · Saber.
Setup: Lark planted on a Friday flight.
Action: (a) drag his puck to a Thursday seat; (b) drag it onto a Thursday man to swap; (c) drag him from Friday's "Available crew" onto a Thursday line; (d) on the phone at ordinary speed.
EXPECTED: RECORD exactly what the app says. By D2328 he is not ours on Thursday, and the app already refuses a drop of a man who is not the squadron's that day, so the same refusal is expected with nothing written.
Disproof: he lands on Thursday without a word.
Browser.

**23. Whole-day movers** · day template, saved plan, swapping two days · Saber.
Setup: Friday holds Lark.
Action: copy or swap Friday's programme onto Thursday; load a saved plan that names him onto a week before his date.
EXPECTED: RECORD exactly what each does and says. Set it beside 22.
Disproof: silent landing with no mark or warning.
Browser.

**24. "Undo post out", and the posting's own midnight** · posting sheet, crew list · Saber.
Setup: scenario 12's archive man.
Action: press "Undo post out", then list Friday. Set the posting again. Move the clock past midnight into Fri 17 with Edit Schedule open. Reopen the app.
EXPECTED: after the undo he is offered on every day again. After midnight every day's list reads as it did the evening before. His pucks on days before the date stay (D321, D297, D2328; lesson 29).
Disproof: a list that changes at midnight, or a day before the date losing his puck.
Unit for the clock plus a browser reopen.

**25. A held last admin and the three scheduler boxes; a master admin as last admin** · sign-off row · Saber, Kestrel.
Setup: scenario 11. Then, separately: make Hunter a member, so Saber is 142's last admin, and post Saber out.
Action: open SKED CK, PLANNED BY and APPROVED BY on days from the posting date.
EXPECTED: RECORD exactly who is offered. Two rulings meet here: D4247 ("every screen that plans or counts people treats him as gone") against D2245 ("a master admin always" in the three boxes). Mark one case on each side to show him (lesson 32). What must hold: Hunter (Plan) and Saber (master) are still offered after the day's own people in 149's three boxes, and never in CUR CK (D2245).
Disproof: a Plan holder or master admin missing from the three boxes of an ordinary day.
Browser.

**26. Names already signed, and published days** · Edit Schedule · Saber.
Setup: publish Thu 16 and Fri 17 with all four boxes signed — Kestrel-style: a man who is later posted out signs CUR CK on Sat 18. Note each day's pending count and its "Free all day".
Action: (a) add a new man with post-in Fri 17; (b) save a posting out dated Fri 17 for a man who is free on published Friday; (c) move Lark's post-in from Fri to Mon after Friday went out counting him.
EXPECTED: the published days' faces, their "Free all day" as issued, their sign-offs and their pending counts are unchanged by each of these saves. The signed CUR CK name still shows and is still selected (D44, D45; the brief's must-stay). Where a man is named on a seat and his posting later runs, RECORD what the day reads.
Disproof: "1 pending" or wiped sign-offs straight after saving a posting or adding a man; a signed name blanked.
Browser.

**27. Seated first, date moved after** · Edit Schedule · Saber.
Setup: Lark planted on Fri 17 and Sat 18, unpublished.
Action: move his post-in to Mon 20. Also save a posting out dated Fri 17 for a man seated on Sat 18.
EXPECTED: RECORD exactly what the seat, the warning list and the crew list show. No source says the puck must go.
Disproof: none set; this goes to him as a picture if anything looks wrong.
Browser.

**28. Phone size, the crew drawers** · iPhone size, Edit Schedule and Board · Saber.
Setup: Lark, Swift.
Action: open the crew drawer on Thursday and Friday, with a seat picked and with none, taking a picture straight after each tap and again once it has settled.
EXPECTED: as scenarios 6, 8 and 13 (lessons 28, 30).
Disproof: the phone drawer offering him on Thursday.
Browser.

**29. Promise 1, the full case — both squadrons' holiday lines waiting** · Leave War over 149 · Hunter.
Setup: Ranger's own Duty on Fri 17. Hunter makes a 142 holiday on Fri 17 (Later). Hunter picks 149 and makes a 149 holiday on Fri 17 (Later). Both lines wait on his bell.
Action: drag Kestrel and Osprey on Fri 17, file Course. "Yes to all", Save. Top-bar Undo. Redo.
EXPECTED: the list holds 149's rows only. Save answers the two 149 inputs and nothing of 142's. Undo clears exactly those two. Redo restores exactly those two (D782, D804, D2195, D2201).
Disproof: Ranger's Duty in the list, or its answer changing at any step.
Browser.

**30. The same as a master admin, with the holidays made in the other order** · Saber (home 142, 149 picked).
Setup: as 29 on another date, with the 149 holiday made first and the 142 holiday second.
EXPECTED: as 29 (D2197).
Disproof: the result depends on which holiday was made last.
Unit for both orders; browser once.

**31. Three squadrons** · Saber.
Setup: holidays on the same date in 142, 149 and 150, each with an open input.
Action: file for two men in 150's Leave War, then for two in 149's.
EXPECTED: each list is its own squadron's. Each Save, Undo and Redo touches only that squadron (D2630, D2195).
Disproof: any other squadron's row or answer.
Browser.

**32. The other direction** · Hunter at home.
Setup: a live 149 line on the date.
Action: on 142's Leave War file for two 142 men.
EXPECTED: 142's list.
Disproof: 149's rows.
Browser or unit.

**33. Several days** · Hunter over 149.
Setup: a two-day 142 holiday Sat–Sun with its line. Then again with a 142 holiday on Sat only.
Action: drag two 149 men across Sat–Sun and file.
EXPECTED: 149's list for the days asked, in both cases.
Disproof: the result depends on whether the other squadron's holiday dates match the drag exactly.
Unit plus one browser.

**34. One man only, and a mixed drag** · Leave War over 149 · Hunter, Osprey.
Action: (a) file for Kestrel alone; (b) drag three men where two already hold a Course that day; (c) Osprey, a member, files his own OD on the Saturday.
EXPECTED: (a) and (b) — one input, so its own question opens in its own window over the war and the answer lands on that 149 input. (c) — his own question. Never another squadron's list (D782; D804 "asked wherever it is filed").
Disproof: the list of 142 opening; nothing asked.
Browser.

**35. Both filing doors and every kind** · desktop drag sheet and the Select sheet, desktop and iPhone · Hunter.
Action: file Course, OD, Other (half day) and Attach for two 149 men by each door. File leave and medical too.
EXPECTED: each work kind opens 149's list. Leave and medical ask nothing (D804; lesson 25).
Disproof: one door or one kind opening the wrong list or none.
Browser.

**36. The list's own ways out** · Hunter.
Action: Later; ✕; Escape; Save with only one row picked. Then tap the bell.
EXPECTED: Later, ✕ and Escape save nothing in either squadron. A partial Save writes only the picked 149 row. The foot's "What is left goes to the schedulers' bells" shows only when 149's own holiday line exists. The Leave War under the list is as it was left (lessons 3, 19).
Disproof: a 142 answer written; the foot's promise shown on a plain weekend.
Browser.

**37. The page behind the open list** · Hunter.
Setup: 149's list open with picks made.
Action: pick 142 in the Schedules menu; tap the bell; press the top-bar Undo.
EXPECTED: the list closes, or stays 149's. It never turns into 142's rows holding the earlier picks, and nothing is saved to 142 (lesson 4; D2622).
Disproof: the same window now listing Ranger's Duty with "Yes" still picked.
Browser.

**38. Undo, Redo, reload, in order** · Hunter.
Action: after Save — reload and check. Then Save again on a new date; Undo twice (the answers, then the filing); Redo twice. Pick 142, then press Undo.
EXPECTED: answers survive reload in 149 only. The two Undos remove the answers and then the two filed inputs; Redo brings them back in order. With 142 in view, RECORD exactly what Undo says and does; whatever it says, 142's inputs are untouched.
Disproof: any 142 input changed by any step.
Browser.

**39. What follows the answers** · Hunter, Kestrel, Ranger.
Action: after scenario 29, read 149's OIL page and each man's balance, the two inputs on 149's Inputs page, Kestrel's bell, 142's OIL page, Ranger's bell and Hunter's bell.
EXPECTED: 149's places agree with the list's Yes count. 142's are untouched. 142's holiday line still waits on Hunter's bell and still opens 142's list with Ranger's Duty (two surfaces must agree).
Disproof: any mismatch.
Browser.

**40. The other doors to the one list still open the right squadron's** · Hunter, Saber.
Setup: another squadron's holiday line live on the same date.
Action: save a holiday (the list its save opens); tap a holiday's bell line; press a sign-off box on a day with an open question; press "Answer OIL" on the "Not filed — OIL not answered" bar.
EXPECTED: each opens the list of its own squadron (D2195, D782).
Disproof: any of them changed by this build.
Browser, one each.

**41. Roles at the Leave War door** · Kestrel; Hunter with View only; Saber in member view.
EXPECTED: Kestrel, with no other rights — 149's list (the control). A View holder of 149 cannot reach 149's Leave War, so there is no door. In member view only his own single question appears.
Disproof: a View holder answering; member view meeting the list.
Browser.

**42. The list's words** · Hunter over 149.
Action: read the list's head and foot as their reader.
EXPECTED: RECORD exactly what it says and whether it names the squadron (lesson 33; D2622 "clear throughout the app which squadron one is looking at").
Disproof: none set.
Browser.

**43. The other ways a right ends** · bell · Hunter, Saber.
Setup: for each, a shared 149 duty he filed, made to need an answer.
Action: (a) Hunter is made a member; (b) Saber's master admin is taken off, after Saber filed a shared 149 duty; (c) Hunter is moved to 150, read after his move day starts; (d) a transfer set ahead — read before its date and after midnight into it.
EXPECTED: in each, from the moment the right ends, the duty no longer lights, asks or opens (D2310 "as recommended for all"; D2203; D2243 Q4). In (d) it is still his before the date.
Disproof: any case still opening it.
Unit for all four; browser for (a) and (c).

**44. The question was already waiting when the right went** · Hunter.
Setup: the 149 holiday is made first, so the duty's question and 149's holiday line are both on Hunter's bell, one read and one unread. Then Kestrel withdraws Plan.
EXPECTED: both leave his bell at once, read or not. Lines about himself stay (D2310).
Disproof: 149's holiday line still listed, or its tap doing anything.
Browser.

**45. Kinds of input he filed** · Hunter.
Setup, in 149 while Plan holds: (a) an ALL AVAIL-only meeting on a weekend; (b) a Duty for Osprey alone; (c) a shared Duty for two. Also (d) a shared Duty in his own 142.
Action: withdraw Plan, then read the bell.
EXPECTED: (a) and (c) are no longer his (D2310; D2243 Q1 — a placeholder-only input belongs to the squadron it was filed in). (b) was never his question — it is Osprey's, before and after. (d) still lights and opens.
Disproof: (d) lost; (a) still asking.
Unit plus one browser.

**46. Bell lines about the duty** · Hunter.
Setup: while Plan holds, Kestrel changes and then cancels the shared duty, so Hunter's list has lines about it. Also one line where Hunter himself is named.
Action: withdraw Plan, then open the bell's list.
EXPECTED: 149's lines are gone. The line about himself stays and opens (D2310).
Disproof: a 149 line still listed, or the line about himself gone.
Browser.

**47. The Inputs page after the loss** · Hunter, 142 in view, desktop and iPhone.
Action: look at the calendar, the list, the day and the search for the 149 duty and any "OIL?" button.
EXPECTED: not listed anywhere on 142's page (D2622, D2621).
Disproof: the duty or its button on 142's page.
Browser.

**48. Plan given back** · Hunter.
Action: Kestrel gives Plan again while the duty is still unanswered.
EXPECTED: RECORD exactly whether the question returns to his bell. D2310's own row has an open reading about a right given back, so mark this case to show him (lesson 32).
Disproof: none set.
Browser.

**49. A moved man still meets and answers his own question** · bell, desktop and iPhone · Ranger.
Setup: (a) Ranger files his own Duty on Sat 18; Saber moves him to 149 from Thu 16. (b) Today is made a 142 holiday and Ranger files his own Duty today; then the same move. (c) His own Duty 14–17 Jul across the move, with a day off on each side of it.
Action: after his move day starts he signs in and taps the bell.
EXPECTED: he lands on 149. The bell is lit. The tap opens his own question and window where he is. His answer saves and the bell clears. In (c) both days can be answered (D2621 "a man who has moved … still sees his old inputs where he is, so he can answer them"; D2310 "lines about himself stay").
Disproof: the fix for scenario 3 also silences his own question; the window refusing his answer.
Browser for (a) and (b); unit for (c).

**50. A moved admin's shared duty in his old squadron** · Hunter.
Setup: Hunter files a shared 142 duty, then is moved to 149.
EXPECTED: after the move it is no longer his to answer and does not light his bell (D2310 "matches D2203's move rule"). RECORD the words of anything shown.
Disproof: it opens under a bar reading 149.
Unit plus one browser.

**51. The look-back test's own shape** · Ranger.
Setup: Ranger files his own Duty on Fri 17. Saber makes a 142 holiday (Ranger is a member, so has no line). Ranger is then made an admin and given Plan of 149. Kestrel files a 149 duty and makes a 149 holiday on Fri 17.
Action: Ranger taps the bell.
EXPECTED: his own question opens (D2195, D769).
Disproof: the list opens instead.
Unit holds it; browser once.

**52. Both squadrons' lines live** · Hunter.
Setup: his own squadron's line and 149's line both cover the date. He has a shared 142 input he filed on it.
Action: tap the bell.
EXPECTED: the bell's list opens. 142's line opens 142's list, which holds that input (D782 — the list's own job stays).
Disproof: the fix sends every question straight past the list.
Unit plus browser.

**53. Three squadrons, and the other direction** · Saber; Kestrel given Plan of 142.
Setup: (a) 149's and 150's lines both on the date of Saber's own 142 question. (b) Kestrel's own 149 Duty with only a 142 line on its date. (c) Hunter's shared 149 duty (Plan still held) with only a 142 line on its date and no 149 holiday line — make its day a plain weekend.
EXPECTED: in each, the tap goes straight to the question (D2195).
Disproof: any other squadron's line hiding it.
Unit plus one browser.

**54. A two-day input with the other squadron's holiday on one day** · Saber.
Setup: his own Duty Sat–Sun. A 149 holiday on Sunday only.
Action: tap and answer Saturday. Tap again.
EXPECTED: Sunday's question opens too.
Disproof: Sunday hidden behind 149's line.
Unit plus browser.

**55. An input whose days belong to two squadrons** · unit only.
Setup: a moved man's own input across his move, with a holiday line of each squadron on different days.
EXPECTED: a line hides only a day that is its own squadron's (D2195; the app already splits such an input's days by squadron).
Disproof: a line of one squadron hiding the other squadron's day.
Unit.

**56. Member view and members** · Saber in member view, Ranger.
Action: tap with 149's line present. Switch member view off and tap again.
EXPECTED: own question both times. Ranger, a member, has no lines and goes straight to his.
Disproof: the admin view falling to the list.
Browser.

**57. From every page, and with another squadron picked** · Saber.
Action: tap the bell from Edit Schedule, the Board, Inputs, the Leave War, the Tracker, Quals and Admin, and with 149 picked — once with unsaved typing.
EXPECTED: his own 142 question each time. With 149 picked, 142 comes into view first and then the window opens. With typing, "Discard what you typed?" comes first (D2621, D2627; lessons 12, 23).
Disproof: a page from which the tap opens the list.
Browser.

**58. Close without answering; lit and unlit** · Saber.
Action: close the question unanswered and tap again. Then answer everything.
EXPECTED: the question again. RECORD how 149's line is reached while his own question waits. Once all is answered the bell is unlit and the list says "Nothing new" (D769).
Disproof: a bell left lit with nothing to open.
Browser.

### Tier C — plain-user rounds and must-stays

**59. Plain-user round, the scheduler's week** · desktop and iPhone · Saber.
Action: add a pilot joining Friday. See him under Incoming on Admin → Users. Plan Thursday without him and Friday with him — a flight, and a duty desk on Saturday. Undo and Redo the plant. Sign Friday's four boxes with him as CUR CK. Publish. Reload. Look as a member.
EXPECTED: every step works and every other place that shows him agrees. Pictures of each (D1557).
Browser.

**60. Plain-user round, weekend work in another squadron** · Hunter.
Action: scenario 29 end to end as everyday work, on a phone as well — file, answer, check 149's OIL page, Undo, Redo, reload.
Browser.

**61. Plain-user round, the bell on a phone** · Ranger; Hunter after losing Plan; Saber.
Action: open the bell, tap every line, "Mark all read", close by each of its ways.
Browser.

**62. Must stay — SANS by the day** · crew list · Saber.
Setup: a WSO posted out as SANS from Mon 20.
EXPECTED: on Sat 18 he is an ordinary WSO in the list. From Mon 20 he is under SANS Avail with the exact note "SANS from … : no availability filed. File it on the Inputs page's SANS tab." (D2313, D2329, D2340).
Unit plus a picture.

**63. Must stay — archived and deleted men's past days** · Saber.
Setup: archive one man and delete another, each of whom flew Mon 13 on a published day.
EXPECTED: their pucks on Mon 13 stay. The ALL AVAIL crowd there is as issued and not pending. Neither is offered anywhere (D327, D297).
Browser.

**64. Must stay — squadrons apart, and the scheduler boxes** · Saber, Hunter.
Setup: Heron (149, post-in J).
EXPECTED: Heron is never in 142's or 150's lists. Hunter is never in 149's crew list or CUR CK. Hunter and Saber are still offered, after the day's own people, in 149's SKED CK, PLANNED BY and APPROVED BY (D2245, D2622).
Browser.

**65. A Plan holder who is himself posted out ahead** · Hunter.
Setup: Hunter's posting out of 142 (overseas) dated Fri 17, his Plan of 149 still on.
EXPECTED: out of 142's lists from Friday (D4247). For 149's three boxes on days from Friday, RECORD and set beside "archived or posted overseas, View and Plan end" (D2311).
Browser.

**66. Insights' "not flying" list** · Saber.
Setup: Lark (joins Fri) and Finch (joins next week).
EXPECTED: RECORD who this week's list names. It should agree with the week's own days.
Browser.

**67. Filing an input for a man on a day before he joins** · Inputs page, the Board's add-input · Saber.
Action: file a Duty for Lark on Thu 16.
EXPECTED: RECORD exactly what the people picker offers and what lands on Thursday. Not in the promise; compare with the crew list.
Browser.

---

## 3. Lessons at the foot of the checklist — which apply

- **1** — yes. A state table for the crew list: seat picked or not, and SC × the man's status (before post-in, on it, after; before posting out, on it, after; SANS; ground crew; held last admin; restored) × each reading (columns, heads, SANS Avail, Personnel, Available crew, Free all day, CUR CK). A second for the bell: own or filed-for-several × no line, own squadron's, another's, both × Plan, View, None, moved. Scenarios 1, 6–8, 11, 12, 16, 51–55.
- **3** — yes: 29, 36.
- **4** — yes: 37.
- **9** — yes, lightly: "· N free" and "Available all day · N" against the pucks drawn. 7, 14.
- **10** — yes: 20, 9(c).
- **12** — yes: 57.
- **16** — yes for the drag refusal in 22: tap away and try again.
- **19** — yes: 36.
- **22** — yes: "absent" is judged by what is drawn, not only what is in the page. 6–8.
- **23** — yes, strongly: 3, 5, 49, 57 assert what a bell tap opens by the rulings, not by the build.
- **25** — yes: 21, 12, 35, 45.
- **28, 30, 23b** — yes on every phone scenario and every screen pictured: 28, 61.
- **29** — yes: 24, 43(d), 16.
- **32** — yes: 25, 48, 19, 27.
- **33** — yes: 42, 62, 11 (the sheet's and row's wait words).
- **2, 20, 21, 26** — only the phone drag in 22(d).
- **8** — applies only if the D4247 drawings (`docs/mock/2026-12-19-undo-refresh-postings/`) show a crew list; I did not open the pictures, so the host should check at sizing.
- **5, 6, 7, 11, 13, 14, 15, 17, 18, 24, 27, 31** — cannot apply: no new layout, scroll, zoom, keyboard, print or pinned bar is in this work.

## 4. Negatives I checked

- There is no door that types a callsign onto a seat. A name reaches a seat only by a tap from the list, a drag, or a whole-day mover — covered by 8, 22, 23.
- Only one Leave War door opens the list for several men, reached from two sheets (35). The single-man path opens the input's own window (34).
- Problems that exist only in stored data are left out (D56): men seated before their date under the old build, old notices, old sign-offs. Where the app would do it again to new data (27, 26c) it is listed as RECORD.
- A scheduler who is not an admin: no scenario (D785).
- The Leave War's count and "Who's available" are compared only, never expected to change (D4247).
- The other look-back faults (R6-5 View's ALL AVAIL crowd; R6-1, R6-2, R6-6, R6-7; R3-4; R5-4) are not this job's. A walker who meets one should name it as known, not as new.
- Undoing his own 149 step after losing Plan cannot be reached in a one-browser walk, because signing out clears the Undo list. Unit only, if at all.
- The crew list is never printed or exported, so there is no print scenario.
- Admin → Users (Incoming, Outgoing), Quals and the SANS calendar keep their own rules (D3081). Not asserted beyond 59.

## 5. Readings of his words I relied on — each the host may overrule

1. **"CUR CK"** in promise 4 is taken literally. For the other three boxes before a man's post-in date I wrote RECORD (25), with D2243 Q2 beside it.
2. **The posting-out edge.** The Leave War's own sheet calls its date "their last day in the squadron", while D4247 and D2328 say "from his posting date". I did not pick one: 16 requires the crew list to agree with the Leave War row day by day.
3. **"That squadron's duty he filed"** is read as an input he filed for several people, or for a placeholder only. That is what the app treats as the filer's question. An input for one other man was never his (45b).
4. **"Withdrawn or cut to View"** is widened to made a member, master admin taken off, and a move, by D2310's "as recommended for all" and D2203 (43, 50).
5. **"His own OIL question"** in promise 3 is read as any question that is his to answer whose input belongs to a different squadron from the line's — including a shared 149 duty a Plan holder filed (53c). His own squadron's line still sends the tap to the list (52), as built under D782.
6. **"By the day listed"** is read with D2329's "whenever that day is looked at": today's date never changes a day's list (16).
7. **A restored man's earlier-stint days** and **a held last admin or a master admin in the three scheduler boxes** have no clear source. They are RECORD, to be shown to him (19, 25).
8. Dates assume the fixture's clock (Wed 15 Jul 26).
