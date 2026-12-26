<!-- Chat 488: a Sonnet walker's report, part S9 to S17, 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/sb/ -->

# Walker sb — S9 to S17 (chat 488 walk, 20 Dec 26)

Build `index-CgVoaMxr.js`, port 4600, desktop 1536 at 125%, Chromium only. Every lane printed `errs []`: no page error, failed request or console error. All my browsers and scripts are closed.

- Files are in `D:/raptor-work/488/w/sb/`. Pictures are in `D:/raptor-work/488/w/sb/<run>/`, written `<run>/<name>.png`.
- I did not create squadron 150 in my worlds; no step of mine reads it. The base world has Hunter with Plan of 149, the Scheduler tick for Saber, Hunter and Kestrel, and Lark with post-in Fri 17.
- The shared driver writes its log under the project's `.tmp/l441-host`. I could not avoid that.

## Verdicts
| Step | Verdict | The value read |
|---|---|---|
| S9 | PASS | See below |
| S10 | PASS | See below |
| S11 | **FAIL on the Mon 20 look-back** | Wed 15 reading passes |
| S12 | PASS | See below |
| S13 | PASS | See below |
| S14 | PASS, with two notes | See below |
| S15 | PASS (Wren and the flown days) | See below |
| S16 | RECORD (no verdict) | See below |
| S17 | PASS, except one NOT WALKED part | See below |

**S9.** Hunter cannot post Saber out: the sheet says "Only a master admin can do that". Saber therefore posted himself overseas from Fri 17.
- Saber was offered on Thu 16 and not on Fri 17 or Sat 18. This held in all four boxes of 142 and in SKED CK, PLANNED BY and APPROVED BY of 149 ("Saber · 142"). He was never in 149's CUR CK.
- Hunter, posted overseas from Fri 17 by Saber, gave the same on 142 and 149.
- A SANS posting from Fri 17, for Saber and for Hunter, left each offered on Thu, Fri and Sat in every box of both squadrons.
- Run `s9` (B, C, D) and `s9b` (A). Pictures: `s9b/S9A-149-sat.png`, `s9b/S9A-149-thu.png`, `s9/S9B-149-sat.png`.

**S10.** Setup: Piston and Ranger got an OD on Sat 18 and Later was pressed. Ranger was picked in CUR CK for Sat 18, which opened the OIL list with him held ("waiting for your answer"). Ranger was then posted overseas from Fri 17 while the list stayed up.
- The held line and the foot line "Later: Ranger signs…" vanished from the list on their own.
- **Save** (Yes to all): toast "OIL answered for 2 inputs"; CUR CK Sat still "— name —".
- **Later**: list closed, nothing recorded, CUR CK still blank. Picking Echo next asked the list again (held "Echo"). After Save it asked nothing and wrote Echo.
- Control, posting dated Mon 20 instead: the hold stayed, and Later or Save wrote Ranger.
- Run `s10` and `s10c`. Pictures: `s10/S10Q-4-before-press.png`, `s10/S10P-5-after.png`.

**S11.** Setup: Lark joins Fri 17, Reaper is posted overseas from Sat 18 (last normal day Fri 17), and ALL AVAIL duties are filed Thu to Sun. The four places read are the crew list, the Leave War row, the war's Available P/W counts, and the ALL AVAIL window ("Who's available"). The window lists the men free on the day.
- At clock Wed 15: all four agree for Lark (out Thu 16, in from Fri 17) and for Reaper (in on Thu and Fri, out from Sat; the war row is "pofin bx-last" on Fri, "gone" on Sat).
- At clock Mon 20 looking back: **crew list and the other three disagree for Reaper**. See FAIL 1.
- Lark agrees in all four places in both lanes.
- Run `s11w` makes the world, then `s11`. Pictures: `s11/wed15-crew-thu.png`, `s11/mon20-crew-thu.png`, `s11/wed15-window-thu.png`, `s11/mon20-window-thu.png`, `s11/mon20-war.png`.

**S12.** Lark's post-in was moved on the Leave War and I came back to Edit Schedule each time. I read crew list, Available crew, Free all day and CUR CK on Thu and Fri.

| Post-in | Thu 16 | Fri 17 |
|---|---|---|
| Fri 17 (start) | out; Free all day 29 | in; Free all day 51 |
| Thu 16 (back by the nav) | in; Free all day 30, Available all day 22, pilots 15 | no change |
| Mon 20 (back by the nav) | out in all four; Free all day 29 | out in all four; Free all day 50 |
| Thu 16 again (after an Undo landing) | in | in |

- The Undo landing: a CUR CK name signed, then the date moved on the Leave War, then top-bar Undo pressed there. It lands on Edit Schedule, the name is undone, and the lists were already right.
- The post-in date itself is not on the top bar's timeline: the Undo left it at Thu 16.
- A reload kept Thu 16. "Undo post in" offers Lark everywhere and persisted after a reload.
- The bell: no line exists for a posting set ahead. After a posting has run, its line "Reaper · Posted out · archived" opens Admin → Users, not Edit Schedule. I walked that route (clock Mon 20, line pressed, then the nav to Edit Schedule) and it read right. No bell line lands on Edit Schedule in this build.
- Run `s12` and `s12bell`. Pictures: `s12h/B-nav.png`, `s12h/D-undo-landing.png`, `s12bell/bell-back.png`.

**S13.**
- List ‹ › Thu→Fri→Sat→Sun and back: head always matched the day, and Lark showed from Fri. › is disabled on Sunday; the list does not cross the week.
- Week tab Jul 20: Finch present (Mon 20). Back to Jul 13: Lark and Finch absent on Mon 13.
- Week calendar: Sun 2 Aug had no Tern, Mon 3 Aug had Tern.
- Board chips Thu to Sun, Mon and Sun in the next week, and the board's week arrows (‹ ›): the list matched the day each time.
- Seat picked on Thu: "Tap a name to plan · Thursday", with Lark and Finch not offered. Seat picked on Fri: "… · Friday", Lark offered, and still so after the week was scrolled two steps. A week-tab change drops the pick. Escape releases it.
- Pictures: `s13h/board-next.png`, `s13h/a-sun.png`, `s13h/c-aug3.png`, `s13h/d-picked.png`.
- Not walked in S13: planting Finch or Tern on a flight. No flight stands on Fri, and the planting road is the programme rows (see S17).

**S14.** Thu and Fri were signed and published. Then I added Newt (post-in Fri 17), posted Reaper overseas from Fri 17, and moved Lark's post-in Fri 17 to Mon 20. Lark had signed CUR CK on Fri.
- On View-only Sched (the issued face), Free all day stayed 51 on Fri and 29 on Thu.
- The SIGNED line stayed "CUR CK Lark … SKED CK Hunter … PLANNED Saber … APPROVED Hunter" after Lark's date moved.
- No day read "unpublished edit" after any of the three saves.
- A real change afterwards (Cinch planted on Thu and Fri) read "1 unpublished edit" on both days.
- Run `s14`. Picture: `s14d/S3-fri-edit.png`.
- Note 1: on Edit Schedule the published day's ⓘ pop shows the live working copy. Its Free all day went 51, 52, 51, 50 across the three saves. The status stayed "Published — APPROVED" with no pending. I took this as design for the live copy, since the issued face stayed frozen.
- Note 2: a published Friday still draws a second "SIGN-OFF … 4 to sign" row with empty boxes under its SIGNED line (see the picture). I do not know if that is the next-amendment sign-off, so I am flagging it.

**S15.**
- Wren (added post-in 1 Jul, archived today Wed 15, restored with post-in Fri 17): Mon 13 and Tue 14 offered in crew list, CUR CK and ALL AVAIL; Wed 15 and Thu 16 absent in all three; Fri 17 present. The Leave War row reads in, in, gone, gone, in. This is the RECORD for the earlier stint.
- Not walked: Quals "Restore as" under a new callsign.
- Archived and deleted men: I used Thu 16 flown with clock Fri 17, because Mon 13 cannot be signed and published (the `selectOption` timed out when the script tried to sign it on Mon). One man was archived and one deleted, both from Fri 17.
  - Their pucks stayed on Thu on Edit Schedule.
  - Neither was offered in the Thu or Fri crew list.
  - Users shows "Archived · 1" and neither man in People.
  - Archive alone reads "1 unpublished edit" on Thu in Edit Schedule (the named-man pending, D321 (7)). Delete alone reads no pending.
  - Test-script miss: my check for the pucks on View-only Sched read false both before and after the change. Its selector does not match that page's markup, so I give no verdict on View-only pucks; only Edit Schedule's pucks are verified.
- Run `s15` (Wren) and `s15x`, `s15y` (flown days). Pictures: `s15a/W3-fri.png`, `s15x2/XB3-crew-thu.png`.

**S16 RECORD** (pictures cited are in the runs named). What each did, no verdict:
- Lark planted on Fri SODB, puck dragged Fri→an empty Thursday row (`a:3.0.+`): lands, no word, no toast. `s16b/Aa-1-after.png`.
- Puck dragged onto Ace's puck on Thu: a swap. Lark moved to Thu (`a:3.1.0`) and Ace to Fri (`a:4.0.0`), no word. `s16c/Ab-1.png`.
- Dragged from Friday's Available crew to a Thursday duty line: nothing landed, and no new words appeared (the toast was stale from an earlier Undo).
- Save Friday as a day template ("Template 1"), then apply on Thursday: toast `Applied "Template 1" to Thursday`. Lark was not carried (he stayed on Fri only; the template holds no people). `s16c/B1-thu-after.png`.
- "+ Alt Plan" on Friday: toast `Friday — "Plan B" is now the live day, edit over it`. A saved plan onto a week before his date: **NOT WALKED**, because a plan lives on its own day and no control carries it to another.
- Lark seated on Fri, post-in then moved to Mon 20: his seat stays, no warning line names him, and the crew list stops offering him on Fri and Sat.
- Reaper posted from Fri 17 with seats elsewhere: his seats stayed, no warning read.
- A man seated on Sat 18 with a posting dated Fri 17 was only partly walked: the Sat duty seat could not be planted by tap (see S17), so I used Reaper's existing seats.
- Insights window ("Week insights · Jul 13 – Jul 19"): its "not flying" list was not reached. The window scrolls inside itself, and my last wheel scrolls returned only the heading. **NOT WALKED**. `s16a/D1-insights.png`.
- An Input filed for Lark on Thu 16: the people picker offers him (64 names). It saved without a word and lands on Thursday's ground programme (`g:3.3.+`) and the calendar bar "Lark · Duty". `s16a/E3-thu-schedule.png`.

**S17.**
- Pip (pilot, post-in Fri 17, sign-in "pip"): toast "Pip added — pip can sign in now". He shows under Admin → Users › Incoming (count 2, with Lark) and in Quals. `s17a/1-users.png`.
- Seat picked Thu: "Tap a name to plan · Thursday", Pip not offered. Seat picked Fri: "… · Friday", Pip offered. Tap plants him: toast "Pip planned".
- Undo took him off, Redo put him back.
- Friday's four boxes signed with Pip as CUR CK, published: toast "Friday published and approved". Reload kept it.
- Ranger (member) sees Pip's puck on View-only Sched Fri; the Friday pop reads Published, tasked 6, Free all day 51.
- Pip signs in early as "Pip · Member" on View-only Sched.
- **NOT WALKED: planting on the Saturday duty desk by tap.** Every duty row holds one man. A press on the desk's "+ add" and on its seat arms no seat (head stays "Aircrew · ‹Friday›"), while programme rows (`a:` rows) arm fine. Dragging a name from the crew list onto the desk seat does replace him, and Undo and Redo work (Lark in, Fable out and back). Pictures: `x17d/desk-dragged.png`. **A note for sa's S3**, which asks for a duty desk by tap.
- Run `s17`.

## FAILs, worst first

**1. S11, the look-back from Mon 20: the crew list drops an archived man on days before his posting date.**
- What a person did: set Reaper overseas from Sat 18 on Wed 15, then opened the app on Mon 20 (page clock moved) and looked back at Thu 16 and Fri 17.
- What he saw:
  - Crew list: Reaper absent on Thu 16 and Fri 17 (Pilots 23 free and 27 listed on Thu, against 14 free and 28 listed on Wed 15; Pilots #28 on Fri, against 29).
  - Leave War row: Thu 16 "in" and Fri 17 "in" (not "gone"). The Available P counts did not change.
  - ALL AVAIL window: lists him on both days.
- What he should have seen (F16 and F24 on the combined page): the same in-or-out answer in every place, "looking back from Monday changes nothing", and "after midnight every day's list reads as it did the evening before".
- Why I call it the app: the same saved world, opened at clock Wed 15, agrees in all four places. Opened at Mon 20, the posting has run (Reaper is archived) and only the crew list changes. It repeats in `s15x`, where an archived man (clock Fri 17) is not offered on Thu 16, the day before.
- Why the host must rule: this contradicts F63 in the same list ("neither [archived nor deleted man] is offered anywhere"). Its source is D327 and D297, and D327 speaks only of the crowd. It also contradicts A14's "an archived man's earlier crew membership follows the day". The two expectations cannot both hold for the crew list. This is a "reading" case (lesson 32); I did not rule it. The host should settle it and ask him if needed.
- Pictures: `s11/mon20-crew-thu.png` against `s11/wed15-crew-thu.png`; `s11/mon20-window-thu.png`; `s11/mon20-war.png`.
- Run: `bash D:/raptor-work/488/w/sb/run.sh s11w s11w` (makes world `s11` from world `base`, made by `w1`), then `bash D:/raptor-work/488/w/sb/run.sh s11 s11`. Read the `mon20 …` lines.

There are no other FAILs.

## Notes and what I did not walk
- Lessons 1, 22, 25, 33, 46, 48 are covered: every kind of seat and posting made through the controls, a day past each posting date at Mon 20, a re-entry after a bell line, and the words on the OIL list read as their reader.
- Not walked, by design or by cost: lessons 3 and 10 are partly covered (the date change with Edit Schedule open and the Undo landing; no phone, no 100 ms pictures, as this is the desktop part).
- Note (lesson 3): when a posting removes a held man from the open OIL list, the line and the foot words disappear with no word about why.
- Note: the Edit Schedule header reads "Monday Jul 13 · Today" at page clocks Wed 15, Thu 16 and Mon 20, so its "Today" is not the page clock.
- Note: my S12 bell step: bell lines for a posting only exist after it has run.
- The base-world scripts are `w1` (base, saves world `base`), `s11w`, `s13w`, and the runner `run.sh <script> <run>`. A run needs a free place and prints "WAIT" until it has one.
