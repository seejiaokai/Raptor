# Walker 3 of 5, chat 595: publishing, signing, withdrawing, "N pending" beside the live app

- Commit 385f09b7b3798dd376f014b188a96fe0ea80dc26, bundle index-g2r35yVk.js. The live app: 438b4d747b6bcec04869c9e3b530ceca787bf0f8, bundle index-Dip1GA6c.js.
- The app's date: Mon 13 July 2026, 09:00, running, GMT+08:00.
- Desktop: Google Chrome for Testing 159.0.8154.112, 1229 wide. Phone: WebKit 26.5, 402 wide.
- thinking=high
- Start 10:26 UTC, end 11:05 UTC, 25 Dec 26.
- Hunter already has a second-admin sign-in in the demo, so none was made for him.
- Every press and every reading, run by run, is in steps.txt. A picture's name starts with its run: "s2ad" is scenario 2a on the desktop, "s2ap" the phone.

**In short:** 7 scenarios PASS, 1 FAIL (5, to the letter only; the live app does the same), 1 RECORD (9), and 10 PASS. Scenario 8 found no difference from the live app in 61 readings.

**AGREE:** 126 full readings on this build, checked by a script as well as read. Each time the headings on Edit Schedule, View-only Sched's working draft and the Scheduler Board, the gold dot, the panel, the window's day dots and the top clock said the same. The issued face of a published day showed only the clock. "New to you" was never lower than the heading. No change made in these scenarios was seen missing from "Everything". The OG tags read 0 every time: nothing here put a person on a draft day, so the tags themselves were not tried.

## Scenarios

**1. PASS, desktop and phone.** Four signed, PLANNED BY cleared and signed again as Forge, Tuesday published: Saber and Ranger see the clock alone, "New to you 0", the Mark button grey. After his Undo and after his Redo of the publish (his tab kept open): still nothing. Wednesday signed, then one start retimed: all four boxes clear, and it is exactly "1 new" for both.
Pictures: s1d-03, s1d-08, s1p-03, s1p-08, s1udS-01, s1upS-01, s1rd-02, s1rp-02.

**2. PASS, desktop and phone.**
- AL1 with a new start, marked by Saber while out, then Unpublish: "1 pending" with its dot, one NEW line, "AL1 withdrawn". Mark takes the dot away and leaves "1 pending". Hunter, who withdrew it, sees nothing new.
- The same, but put out again before she looks: nothing.
- The same with the Original: "1 new", no pending, the line "The Original withdrawn".
Pictures: s2ad-03 to s2ad-18, s2ap (the same steps), s2bd-02, s2cd-02, s2cp-02.

**3. PASS, desktop.** His Undo of the publish: "1 pending" with its dot, 1 new. His Redo: nothing. RECORD, the words of the NEW line: **"The day: Undo — publishing an amendment"**, where Unpublish says "AL1 withdrawn". ORDINARY.
Pictures: s3dS-01, s3dS-06, s3dS-09.

**4. PASS, desktop.**
- Saber puts AL1 out, Hunter withdraws it: 1 for her ("AL1 withdrawn"), nothing for him. In a first run he still had a dot: it was her new start, which he had not seen, not his withdrawal. Repeated with her start marked first, he has nothing.
- She marks AL2; he withdraws AL2, then AL1: 1. "AL2 withdrawn" is the only NEW line, beside "2 pending".
- An issue she only looked at, nothing to mark, withdrawn: nothing.
Pictures: s4ad-01 to s4ad-16, s4a2d-01, s4a2d-09, s4bd-02, s4cd-01.

**5. FAIL to the letter, desktop: the first sign-in is not empty. The live app does the same.** ORDINARY: it meets every new person.
- On Tuesday, which went out before the account was made, the new person sees nothing new. That part holds.
- On Monday, today, he sees "1 new": **"Quals · Walkone, added to the roster"**, his own adding, by Saber.
- The presses: Tuesday published by Hunter. Saber: Admin, Users, Add a person, Callsign/Name, Initials, Pilot, a CAT, a Sign-in, a Role, "Add person and sign-in". Log out, sign in as the new person: Monday's heading reads "1 new". Repeated from fresh browsers, as a member and as an admin, and once on the live app: the same.
- RECORD, Tuesday then withdrawn: the new member and the new admin each see "1 new", the line "The Original withdrawn", though neither had pressed Mark. ORDINARY.
Pictures: s5bmemberd-03, s5bmemberd-05, s5badmind-03, s5bmemberlive-03, s5d-05 to s5d-28.

**6. PASS, desktop and phone.** "3 pending" with its dot for Saber, for Hunter and for Ranger (working draft). Pressed, it opens "New to you": Hunter's one change for Saber, her two for him. After Mark the dot goes and "3 pending" stays, and the press opens "To go out", 3 changes.
Pictures: s6d-02, s6d-10, s6d-18, s6d-19, s6d-27, s6d-28, s6d-37, and s6p for the phone.

**7. PASS, desktop.** The tag comes straight after "AL1 waiting" on the Board, Edit Schedule and View-only Sched's working draft, and never on the issued face:

| When | The tag |
|---|---|
| Nothing waiting | none |
| One change, nobody signed | To sign |
| Three signed | To sign |
| Four signed | To publish |
| Another change after that | To sign |
| Published | none |

Measured on the Board: "AL1 waiting" ends at 641.3, the tag runs 661.3 to 708.4, their middles level at 170.5. On Edit Schedule: 145.5, then 165.5 to 212.6, both at 399.7.

A greyed Publish pressed, RECORD:
- With names missing: the press does nothing and no note comes up. The reason stands under the boxes ("1 to sign · APPROVED BY") and in the hover words ("Sign off APPROVED BY before publishing AL1"). ORDINARY.
- With a named item missing its times: "Blocked: 1 item is missing a time, outlined in red. AL1 was not published." The boxes are greyed too, and pressing one says "Type the missing time, then sign."
- A blank new row, no name and no times, is not counted as missing a time, but does count as 1 pending.
Pictures: s7d-05 to s7d-29, s7bd-01 to s7bd-03.

**8. PASS, desktop: no difference from the live app in 61 readings.** Tuesday published, the same presses on both builds, and Undo after each. The table is at the end.

**9. RECORD, desktop.**
- *A version loaded back.* AL1 is out with Hunter's new start, unseen by the others; Hunter's end and Saber's remark are pending. Hunter loads the Original: "Discard 2 edits & load — confirm", then "Tuesday is back to the Original. Viewers still see AL1."
  - Hunter: "1 pending", no dot. "New to you" still lists Saber's remark, which he put back himself.
  - Saber: "1 pending" with its dot, top clock 1. "New to you" 3: the load's line, his end, his start.
  - Ranger: "1 pending" with its dot. "New to you" 4: the load's line, the remark, the end, the start.
- *Why Ranger has a dot when everything he had not seen was put back.* Taken apart in fresh browsers with a third admin who made none of it: loading a version counts as **1 for everyone but the person who loaded it**, whatever it puts back. It showed "1 new" even when the only thing put back was one remark he had never seen. The same remark cleared by hand counts nothing for him, and 1 for Saber, whose remark it was. So a load and a put-back by hand do not count alike. RARE.
- *One publish with two people's changes* (Hunter's start, Saber's end; Saber publishes AL1). Saber: "1 new", his start. Hunter: "1 new", her end. Ranger: "2 new". Hunter then marks and withdraws it: Saber "2 pending" with its dot, top clock 2 ("AL1 withdrawn" and his start, never marked); Hunter "2 pending", nothing new; Ranger "2 pending" with its dot, the two changes and no line for the withdrawal. ORDINARY.
Pictures: s9ad-01 to s9ad-25, s9bd-01 onward, val1d, vremarkd, vremarkhandd.

**10. PASS.** After a reload, after signing out and in, and after next week and back, the numbers and lists were the same: after 2 (all three parts) and 4 (all three) and 6 on the desktop, and after 2 and 6 on the phone.

## Not done, or not covered
- Judging fit or wrapping by eye: for the PC. None of these scenarios needed a swipe or a finger's drag; the move, swap and replacement in 8 were dragged by mouse.
- Scenarios 3, 4, 5, 7, 8 and 9 were walked on the desktop only, as ordered.
- In 8, Load was not pressed where nothing was pending, except once at the end (both builds: "Tuesday is already at the Original.").

## Oddities
- To go out names a new day note only as "Day note added", without its words or who wrote it. Both builds say the same. ORDINARY.
- The walk's own mistakes, none the app's: one first comparison in 10 read View-only Sched on its working draft instead of the issued face, one replacement press did not land, and two phone runs were cut off by the script's time limit. Each was corrected and run again; the logs and pictures here are the later runs.

## OLDER
- A new person's own adding to the roster is new to him at his first sign-in (scenario 5).
- With only a member's input waiting, the heading says "1 pending" but Load onto working copy does not ask, because a load never puts back an input: "1 change to a member's input stays pending." With an input just filed, no such note was seen on either build.

## Errors
No page error, console error or failed request in any run, on either build.

## Scenario 8, every reading
The number on each place on this build, then the live app's. Where only a member's input is waiting, Load does not ask, so "Discard" has no number.

| Step | Heading | Board | Amendments box | To go out | Discard | Live app |
|---|---|---|---|---|---|---|
| published | 0 | 0 | 0 | 0 | not pressed | same |
| seat | 1 | 1 | 1 | 1 | 1 | same |
| seat undone | 0 | 0 | 0 | 0 | not pressed | same |
| start and end | 2 | 2 | 2 | 2 | 2 | same |
| start and end undone 1 | 1 | 1 | 1 | 1 | 1 | same |
| start and end undone 2 | 0 | 0 | 0 | 0 | not pressed | same |
| move | 1 | 1 | 1 | 1 | 1 | same |
| move undone | 0 | 0 | 0 | 0 | not pressed | same |
| swap | 2 | 2 | 2 | 2 | 2 | same |
| swap undone | 0 | 0 | 0 | 0 | not pressed | same |
| replacement | 1 | 1 | 1 | 1 | 1 | same |
| replacement undone | 0 | 0 | 0 | 0 | not pressed | same |
| published | 0 | 0 | 0 | 0 | not pressed | same |
| note | 1 | 1 | 1 | 1 | 1 | same |
| note undone | 1 | 1 | 1 | 1 | 1 | same |
| note undone again | 0 | 0 | 0 | 0 | not pressed | same |
| scheduler only note | 1 | 1 | 1 | 1 | 1 | same |
| scheduler only note undone | 0 | 0 | 0 | 0 | not pressed | same |
| ground row added | 1 | 1 | 1 | 1 | 1 | same |
| ground row named and timed | 1 | 1 | 1 | 1 | 1 | same |
| ground row filled | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed | 0 | 0 | 0 | 0 | not pressed | same |
| ground row removed undone 1 | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed undone 2 | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed undone 3 | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed undone 4 | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed undone 5 | 1 | 1 | 1 | 1 | 1 | same |
| ground row removed undone 6 | 0 | 0 | 0 | 0 | not pressed | same |
| cancel | 1 | 1 | 1 | 1 | 1 | same |
| cancel undone | 0 | 0 | 0 | 0 | not pressed | same |
| published | 0 | 0 | 0 | 0 | not pressed | same |
| input filed | 1 | 1 | 1 | 1 | loaded without asking | same |
| input retimed | 1 | 1 | 1 | 1 | loaded without asking | same |
| input retimed undone 1 | 1 | 1 | 1 | 1 | loaded without asking | same |
| input retimed undone 2 | 1 | 1 | 1 | 1 | loaded without asking | same |
| input off the programme | 0 | 0 | 0 | 0 | not pressed | same |
| input off the programme undone | 1 | 1 | 1 | 1 | loaded without asking | same |
| input deleted | 0 | 0 | 0 | 0 | not pressed | same |
| input deleted undone | 1 | 1 | 1 | 1 | loaded without asking | same |
| filing undone | 0 | 0 | 0 | 0 | not pressed | same |
| issued input off the programme | 1 | 1 | 1 | 1 | 1 | same |
| issued input off the programme undone | 0 | 0 | 0 | 0 | not pressed | same |
| issued input deleted | 1 | 1 | 1 | 1 | 1 | same |
| issued input deleted undone | 0 | 0 | 0 | 0 | not pressed | same |
| published | 0 | 0 | 0 | 0 | not pressed | same |
| one man out of a shared input | 1 | 1 | 1 | 1 | loaded without asking | same |
| one man out of a shared input undone | 0 | 0 | 0 | 0 | not pressed | same |
| sort all | 2 | 2 | 2 | 2 | 2 | same |
| sort all undone | 0 | 0 | 0 | 0 | not pressed | same |
| published | 0 | 0 | 0 | 0 | not pressed | same |
| plan made | 0 | 0 | 0 | 0 | not pressed | same |
| change on the plan | 1 | 1 | 1 | 1 | 1 | same |
| plan switched back | 0 | 0 | 0 | 0 | not pressed | same |
| plan switched back undone 1 | 1 | 1 | 1 | 1 | 1 | same |
| plan switched back undone 2 | 0 | 0 | 0 | 0 | not pressed | same |
| plan switched back undone 3 | 0 | 0 | 0 | 0 | not pressed | same |
| published | 0 | 0 | 0 | 0 | not pressed | same |
| issued input retimed | 1 | 1 | 1 | 1 | loaded without asking | same |
| issued input retimed undone 1 | 1 | 1 | 1 | 1 | loaded without asking | same |
| issued input retimed undone 2 | 0 | 0 | 0 | 0 | not pressed | same |
| after loading with nothing pending | 0 | 0 | 0 | 0 | not pressed | same |

Pictures: 645. Branch: claude/cloud-walk-595-release-3.

END: 10 of 10
