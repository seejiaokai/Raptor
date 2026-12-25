# Walk W9 (job MSQ-GUARD): every day named, back to pending, everybody else's rows, an Undo that is refused

- Commit: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a` (checked with `git rev-parse HEAD`)
- Bundle: `assets/index-CXLurc9K.js`, styles `assets/index-C18fKb5H.css`
- The app's date: Wed Jul 15 2026 09:00, GMT+08:00 (W9-6: Wed Jul 22 2026 23:40, run on to Thu Jul 23 2026 00:03)
- Browsers: installed Chrome 159.0.8154.112 at 1536 × 864 (D); WebKit 26.5 at 402 × 874, touch, scale 3 (P); touch Chrome at 402 × 874 for the one finger drag
- thinking=high
- Start: 25 Dec 2026 04:02 UTC. End: 04:26 UTC
- Pictures: 872. In each pair `-0` is at once after the press and the one without it is settled. Set-up steps have one picture, not two.
- Branch: `claude/cloud-walk-593-msqguard-w9`

## In short

| Row | D | P |
|---|---|---|
| W9-1 | PASS, with other words than the row quotes in step 2 | PASS, the same |
| W9-2 | PASS | not asked |
| W9-3 | PASS | PASS (step 5) |
| W9-4 | PASS | not asked |
| W9-5 | (a) PASS; (b) hard line PASS, step 2 RECORD | (a) PASS |
| W9-6 | **RECORD: Undo gets stuck** and Blade's older LL cannot be taken back | not asked |

**The one to look at first is W9-6.** After the midnight posting, Undo comes to a step it can never take or pass, and says the same words at every press.

## W9-1 · every day that stops it is named

**D: PASS. P: PASS.** Runs `w1D`, `w1P`; steps 2 and 8 walked again in fresh worlds, `w1Db` (D) and `w1Pc` (P). No files on P.

- **Step 1.** "All 5 days" was picked; the lit "Approved" sent Bank back to waiting on all five days. `w1D-W9-1-06-s1-lit-approved.png`
- **Step 2.** Ranger has **one** line, "Mon 20 – Fri 24 Jul, AM". "Approve" left it there with red words under it. The count stayed 14. A second press gave the same words, not added to. `w1D-W9-1-10-s2-approve.png`, `w1P-W9-1-10-s2-approve.png`
  - **The words differ from the row.** On screen: "LL (AM) holds 22 Jul, so the bid can’t be approved. LL (AM) holds 24 Jul, so the bid can’t be approved." The row quotes "LL 08:00–09:00 holds …". Both days are named, each once, so it is passed on who, what and which day; but the approved leave has set hours and is called by its half.
  - Nothing was approved in part.
- **Step 3.** "Approve" for all five days is grey. Its mouse words, read from the control: "LL (AM) holds 22 Jul, so the bid can’t be approved". They name the first day only, not the 24th. The browser's own hover label does not show in a picture (`w1D-W9-1-14-s3-mouse-on-approve.png`). With "Mon 20" alone picked it can be pressed.
- **Step 4.** The whole line went, with the foot note "Refused Ranger's LL (AM) · Mon 20 – Fri 24 Jul" and "Undo". Its Undo brought the whole line back and the count to 14. `w1D-W9-1-24-s4-refuse.png`, `w1D-W9-1-26-s4-note-undo.png`
- **Step 5.** Only "LL (AM) holds 22 Jul, so the bid can’t be approved" stood there. `w1D-W9-1-33-s5-approve.png`
- **Step 6.** Two Undos brought back Bank approved on five days with its hours and both Dentists. Then the words exactly as in the row, both days once, one full stop between; the lit "Approved" the same with "can go back to pending." No day changed. `w1D-W9-1-45-s6-refuse-all.png`, `w1D-W9-1-47-s6-lit-approved.png`, `w1P-W9-1-43-s6-refuse-all.png`
- **Step 7.** "Nothing was decided. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Only the 24th. `w1D-W9-1-51-s7-refuse-all.png`
- **Step 8.** "Pick a range" is **not** on Mon 20's window: "All 5 days" and "Mon 20" stand in its place, and it does not come when "Mon 20" is picked. It was reached from the empty Sun 19, range set to 20–24. Then: "4 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." 20 to 23 Jul were refused, the 24th kept, and the same after a reload. `w1Db-W9-1-28-s8-refuse.png`, `w1Pc-W9-1-28-s8-refuse.png`
  - In the first runs the range came out as 24 Jul alone, because the calendar opens with its first day already picked. My mistake, so walked again.
- **Reach on P.** Both buttons stay in sight and on top. With another man's line below, that line moved down (411 to 529 on P, 327 to 380 on D) and was not covered. `w1Pc-W9-1-08-s2-approve.png`, `w1Db-W9-1-08-s2-approve.png`
- **How the long words wrap:** NOT DONE (judged elsewhere); pictured above.

## W9-2 · back to pending, a refused morning and two leaves

**D: PASS.** Run `w2`.

- **1.** "Delete the refused LL (AM) first. Then this LL can go back to pending." Nothing changed. `w2-W9-2-06-s1-lit-trip.png`
- **2.** Late waits; Early keeps its remark and its file. `w2-W9-2-08-s2-lit-late.png`
- **3. THE DESIGNERS WERE NOT SURE which bid is named: it is the waiting Late.** The exact words: "LL* request on 24 Jul 26 — decide or clear it before changing the LL". Nothing changed. `w2-W9-2-10-s3-lit-trip.png`
- **4.** Late deleted; the lit "Approved" on Trip then gave the words of step 1. `w2-W9-2-14-s4-lit-trip.png`
- **5.** Two Undos and two Redos all went. Each time the day (state, hours, remark, file) and +LVE were the same as at that moment on the way there; the same after a reload.
- **RECORD.** No control was found that sends two leaves of one day back in one press. The "Selected days" window over the 24th offers "Approve", "Refuse", "Move", "Delete"; they were not pressed. `w2-W9-2-23-s6-drag-one-day.png`

## W9-3 · everybody else's rows

**D: PASS. P (step 5): PASS.** Runs `w3a` and `w3ac2` (World A), `w3b3`, `w3b63`, `w3b73` (World B, steps 5, 6, 7, each in its own fresh world), `w3bt3` (step 5 by finger, touch Chrome), `w3bp2` (step 5 on the phone engine by "Pick a range", no files).

"Whole" below means: the entries of each day, their state, hours, remark and file, and +LVE.

- **World A, 1.** Refusing Wed 22 alone; Undo and Redo went, each whole. `w3a-W9-3-08-a1-refuse.png`
- **World A, 2.** "Move" of Fri 24 to Mon 27; Undo and Redo went, each whole. `w3a-W9-3-22-a2-tap-day.png`
- **World A, 3.** ATT C on Tue 21; Undo ("Undid: 2 inputs") and Redo went, each whole. `w3a-W9-3-34-a3-undo.png`
- **World A, 4.** The same after a reload.
- **World B, 5.** "3 decided. 1 not changed: Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." On the grid: Bank refused on the 22nd and 24th, Dentist refused on the 23rd, Bank approved on the 23rd. Undo, Redo, Undo went, each whole. The finger drag gave the same words and days, and so did "Pick a range" on the phone engine. `w3b3-W9-3-10-b5-line.png`, `w3bt3-W9-3-10-b5-line.png`, `w3bp2-W9-3-16-b5-refuse.png`
- **World B, 6.** The grid has no "Move" for Cutter's LL ("change it on the Inputs page"), so its date was changed on Inputs. Undo, Redo, Undo went, each whole. `w3b63-W9-3-06-b6-day.png`
- **World B, 7.** Bank refused on Thu 23 alone, then Fri 24 alone; no refused bid was in the way. Both Undos and both Redos went, each whole; the same after a reload. `w3b73-W9-3-08-b7-refuse-23.png`, `w3b73-W9-3-12-b7-refuse-24.png`
- **Everybody else's rows.** After every press the other rows read the same words in the same order with no new "changed by", and their saved rows were the same to the letter: 46 rows in World A, 46 to 48 in World B. "Changes" had no line about them beyond their own filing in the set-up.
- **Runs that do not count for World B:** in `w3b`, `w3b7`, `w3b62`, `w3b72`, `w3bt` and `w3bt2` Hex's meeting had not been filed (my script pressed a date below the window's edge), so those steps were walked again with it there. `w3bp2` also lacks the meeting; it is kept because it is the only one on the phone engine. In `w3bt` my script also counted Ranger's own rows among the others.

## W9-4 · a medical split, and a leave cut

**D: PASS.** Run `w4c`.

- **1.** The app asked "ATT C 27 Jul – 31 Jul · both cover 29 Jul", "OML replaces" the only choice; "Keep them" was picked for the days left over. Cutter then had the ATT C on 27–28, the OML on the 29th, the ATT C on 30–31. One Undo gave one ATT C of five days; Redo gave the three back. `w4c-W9-4-08-s1-replaces.png`, `w4c-W9-4-12-s1-save.png`, `w4c-W9-4-16-s1-undo.png`
- **2.** The ATT C on Thu 23 left Bank on the 22nd and the 24th, each 10:00–11:00 with its remark and `A.pdf`. One Undo gave one leave of three days; Redo went. `w4c-W9-4-28-s2-undo.png`, `w4c-W9-4-31-s2-redo.png`
- **Others.** After every press, and after the reload, everybody else's rows read the same in the same order, and their saved rows were the same to the letter (50 rows in step 1, 49 in step 2). "Changes" held no line about them beyond their own filing in the set-up.
- **3.** Hunter's remark was saved; his Undo went ("Undid: Hunter’s LL") and the box was empty again. `w4c-W9-4-39-s3-undo.png`
- Two earlier runs do not count: `w4` compared against a list whose newest row the app had put on top (its "ORDER differs" lines come from that), and `w4b` was cut off by my own time limit.

## W9-5 · his own later step, met with the other squadron on screen

**(a) D: PASS, P: PASS** (runs `w5a`, `w5ap`; no files on P). **(b) hard line: PASS** (runs `w5b`, `w5b4`).

- **(a) 2.** With 149 on screen both Undos said "A later change touches the same thing — undo that first." Back in 142 nothing had changed. `w5a-W9-5-11-a2-undo1.png`, `w5a-W9-5-14-a2-undo2.png`, `w5ap-W9-5-11-a2-undo1.png`
- **(a) 3.** All six went: approved as "Bank two", then "Bank", forward twice, back twice. Each moment was the same whole, and the end was the same after a reload. `w5a-W9-5-20-a3-undo1.png` to `w5a-W9-5-30-a3-undo4.png`
- **(b) 2. RECORD.** Undo in 149 said "A later change touches the same thing — undo that first." Mon 20 in 142 then held only "New", waiting; no Bank. `w5b-W9-5-16-b2-undo.png`, `w5b-W9-5-21-b-day20.png`
- **(b) hard line.** Bank approved and New waiting never stood together: not then, and not after the reload of (b) 4 (`w5b4`: only "New", waiting; nothing of Bank saved). `w5b4-W9-5-17-b4-day20.png`
- **(b) 3.** The first Undo took New away, the second brought Bank back approved. There was still something to undo; a third took Bank's own placing back. `w5b-W9-5-23-b3-undo1.png`, `w5b-W9-5-26-b3-undo2.png`

## W9-6 · an Undo that is refused

**D: RECORD, neither pass nor fail, as the row asks when Undo is stuck.** Walked twice in fresh worlds with the same result: `w6`, and `w6c` with more presses.

- **The posting's questions.** After "Delete": "On 23 Jul the app deletes him automatically, with his account. Days he flew keep his puck." After "Post out": "Delete Ranger?" with the same line. Yes was pressed. `w6-W9-6-09-delete.png`, `w6-W9-6-11-post-out.png`
- **1.** The clock was moved on from 23:41 to 00:03 with the page open. The posting ran: Ranger's 23rd onwards reads PO and his leave of the 24th was gone. No bubble said so; the bell did: "Ranger Thu 23 Jul · Posted out · deleted", "Meeting Thu 23 Jul · Ranger taken off", "LL Fri 24 Jul · Deleted". `w6c-W9-6-23-bell.png`
- **2.** What Undo said, press by press:
  1. "Undid: Blade’s LL": his remark "Trip" was taken back. The refusal on Ranger's 24th, the newest step, had been passed over without a word. `w6c-W9-6-26-undo1.png`
  2. "The app changed this after your action (a posting out ran) — it can’t be undone now. Press Undo again for: placing and approving leave." `w6c-W9-6-28-undo2.png`
  3. "A later change touches the same thing and can’t be undone." `w6c-W9-6-30-undo3.png`
  4. to 7. The same words at every press. `w6c-W9-6-32-undo4.png` to `w6c-W9-6-38-undo7.png`
  - **The step it names:** the button reads "Undo — placing and approving leave" throughout. It does not say whose leave, so I cannot tell from the screen which step holds it.
  - **Not as expected:** Blade's LL of 8 Jul was never taken back, so an older step was out of reach.
- **3.** The first Redo put "Trip" back ("Redid: Blade’s LL"). The second had nothing: the button was grey, since only one of Blade's two had been undone. `w6c-W9-6-40-redo1.png`, `w6c-W9-6-42-redo2.png`
- Nothing of Ranger's deleted leave came back on or after the 23rd, at any press or after the reload (`w6-W9-6-37-reload.png`).
- `w6b` stopped at midnight on a mistake in my script and does not count.

## Leads (seen in passing, not judged)

1. **Approvals: the buttons move under the finger.** When the red words come, Ranger's own "Approve" and "Refuse" slide down by 59 px on P and 26 px on D. A second press at the same spot misses them. `w1P-W9-1-08-approvals-tab.png` beside `w1P-W9-1-10-s2-approve.png`
2. **"LL* request on 24 Jul 26"** (W9-2 step 3): the star is there for a reader to puzzle over. `w2-W9-2-10-s3-lit-trip.png`
3. **The clash bar says nothing useful** while Bank waits beside the Dentists: "Ranger · Wed 22 Jul · The input is LL (AM), but the bid is LL (AM)." `w1D-W9-1-14-s3-mouse-on-approve.png`
4. **On a phone a grey "Approve" gives no reason:** pressing it did nothing and said nothing. `w1P-W9-1-15-s3-approve.png`
5. **Redo stays on offer after a new change.** In W9-1, after the foot note's Undo and then a Delete, the button still read "Redo — a decision on a bid". It was not pressed. (`steps.txt`, W9-1 step 6)
6. **"Changes" puts Saber's name on what the posting did at midnight:** "Ranger taken off", Saber, 23/7 00:03. `w6-W9-6-38-end-changes.png`

## Not done

- Fit, wrapping and exact looks: pictured only, as ordered.
- Files on the phone engine: left out, as ordered.
- The browser's own hover labels cannot be pictured; their words were read from the controls.

END: 6 of 6
