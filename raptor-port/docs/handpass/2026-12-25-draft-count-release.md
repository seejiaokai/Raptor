# [DRAFT-COUNT-HANDOVER]: the FULL check of what is released first (his D4567), chat 595, 25 Dec 26

Branch `claude/draft-count-handover-360`, pull request 965, the exact count's switch OFF. It takes the place of the sheet of 13 Dec (`2026-12-13-draft-count-handover.md`: its results mostly blank, its rows on D3955, D3957 and sign-offs overtaken), whose reproduced findings stand there. The night's two steps have a sheet of their own: `2026-12-25-draft-count-affects-schedule.md`. A blank cell is a place not yet walked.

## The eight answers: FULL, high risk

| Question | Answer |
|---|---|
| 1 Money, or how many count as present | NO: it counts changes. Who last changed an OIL setting is kept, no OIL figure moves |
| 2 The published record | YES: "N pending", "To sign" / "To publish", a withdrawal's "1 new" |
| 3 Saved data | YES: on every history line `pl`, `pv`, `page`, `affects`; who changed each OIL setting |
| 4 A shared drawer | YES: one heading and one count, drawn on three pages, the window, the top clock, the pucks |
| 5 A new gesture or mode | YES: the History button; "Affects schedule · Everything" |
| 6 A new surface | NO: the heading's parts in fixed places, the window's new choice |
| 7 Roles | YES: a member's door from View-only Sched's issued face; each person's own "seen" |
| 8 The warning list | NO |

## Rulings that apply, each checked on the running build

| Ruling | In the app's words | Carried by | Result |
|---|---|---|---|
| D3466, D3462, D3461, D3954 | What you saw and another put back is 1; what you never saw and is put back, nothing; your own put back by another, 1 | walker 1: 1, 4 | held; walked again with the fixes (part 2) |
| D4569 | You change the same place: theirs is settled; the place it left still counts | walker 1: 3 | held for what she changes herself; **finding 24 breaks it after her own Undo: open** |
| D109, D113, D118, D170 | A move 1, a swap 2, one seat's replacement 1; only "Mark" clears, for you alone | walker 1: 2, 12 | held |
| D3956, D736 | One input 1, its row included; on a known one, 1 a person in or out | walker 2: 5, 6 | held; findings 17 and 18 mended |
| D4192, D4296 | No sign-off counts; publishing adds nothing | walker 3: 1 | held |
| D4292, D4202 | Another's withdrawal of the issue you marked seen, or issued: 1 while it stands | walker 3: 2 to 5 | held |
| D4296 | Inputs calendar notes, documents, the LATE mark and day titles add nothing, never NEW | walker 2: 1 to 4, 9 | held |
| D338, D3501, D3964, D3502 | One place for the count: pending, else new, else the clock alone; "N new" in "N pending"'s look | walker 4: 8 | held |
| D4290 | Which list each count and clock opens | walker 4: 2, 3 | held |
| D3959, D3962, D171, D4561 | The member's doors; the issued face has the clock alone; no "Read only" foot | walker 4: 1 | held; findings 22, 28 |
| D3494 to D3498, D3493 | Fixed places, one height; "To sign" / "To publish" on the line of amendments | walker 4: 8; walker 3: 7; the host's fit look | held after finding 11's mend |
| D4204, D4293, D4295 | "Affects schedule · Everything" | walked 25 Dec; walker 4: 6 | held |
| D4567 | "N pending" counts as in the live app | walker 3: 8 | held: 61 readings, then 11 more, the same as `main` |

## Roll-call: every place that shows the count, the History button or "new"

| Place | Must show | Walked |
|---|---|---|
| Edit Schedule's heading, desktop, phone | one count or the clock | has it: walkers 1 to 4, the fit look |
| View-only Sched, draft day; published day's working draft, desktop (count on the line of amendments), phone | one count in sight | has it: walker 4 |
| View-only Sched, issued face | the clock alone | has it, the clock alone: walkers 3, 4 |
| Scheduler Board's strip, desktop, phone; its History button | the week's count; the button never a number | has it: walker 4, the fit look |
| Edit Schedule's top clock, admin only | the week's number | has it: walkers 1, 2, 4 |
| ⓘ Day details | "N new" when nothing is pending; what is pending otherwise (reading below) | has it: walkers 2, 4; "For him" 2 |
| The window: day dots, three tabs, NEW, Mark | as ruled | has it; finding 27 open |
| OG tag on a draft day's puck, three pages | on what is new | has it: walkers 1, 2 |
| History bubble and its dots | while the window is open | has it: walkers 1, 4; finding 23 mended |
| Amendments box, "To go out", "Discard N edits", the plan-switch note | "N pending" as live | has it: walker 3, beside `main` |
| A look at an older version or a saved plan; the next-week preview; the printed page | must not have a count: a look reads a kept version | has none: walker 4 |
| The bell, the hints | must not have it: they open no changes window | has none: walkers 4, 5 |

## Sizing (D607)

1. **Type:** A, C, D, E, G, H.
2. **Only a walk can find:** a page drawing its own copy of the count and disagreeing; a change made by a real control that writes no line; a door on the wrong list; two people's "seen" through sign-out and reload; "N pending" drifting from the live app. **Carried by tests:** the count's own arithmetic (`changes-fresh.test.ts`), the commands and the heading (`draft-count-fresh.test.tsx`), the doors (`changes-doors.test.tsx`), the kinds of line (`histclass.test.ts`, `changes-view.test.tsx`), "N pending" held to the live count byte for byte (`testing/pendbefore.ts`).
3. **The ledger:** the same count's walk of 11 Dec found 4 faults with five walkers, in the orders of publish, sign-off and Undo; the two walks of 25 Dec, two walkers each, 3 faults of the change and 3 older; the reads found the others. So the weight goes on ordinary counting, on orders, and on the comparison with the live app, which no walk has made.
4. **Chosen:** 5 fresh Opus walkers in Claude's cloud at once, 45 scenarios (`raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-release-walk.md`), desktop and phone. Walkers 1 to 4 sign off their parts; walker 5 is the second, the plain-user round and the breaker (D4342). On the PC the host: heading fit at 402, 1229, 1536 at 125% and 2560, a window list in a browser started at 125%. Expected 30 to 45 minutes each, side by side.
5. **After:** the ledger's row.

**Scenarios:** two fresh, blind Opuses (Astra out of allowance until 27 Dec, 5:58 am: her seat owed, [NO-ASTRA-LIST]): list 1, 34; list 2, 35. All 69 are in the order but these: the ▲/▼ and Auto sort lines (list 1's S3 in part, list 2's 4 and 28 in part) are recorded, not judged, the missing line being older (finding 1); list 2's 19 and list 1's S28 are one scenario; list 2's 11 rides in walker 2's 1.
**Lessons (the order's §7.11), each covered:** 1, 8, 9, 23b, 27: walker 4's 8 and the fit look. 2, 20, 26: walker 1's 2. 3, 23: walker 4's 2. 4, 5, 28, 30: walker 4's 5. 10: walker 4's 9 and walker 3's 10. 11, 31: the fit look. 12, 17, 19: walker 4's 9. 14: walker 4's 7. 15, 24: walker 4's 5. 16: walker 3's 7. 22: every picture of a dot or OG tag. 25: walker 1's 5 and 6. 29: walker 4's 10. 32, 33: walker 3's 7, walker 4's 1 and "For him". Cannot apply: 6, 7, 21 (no gesture handed to the phone), 13 (no pinch), 18 (the printed page has its own heading, no count).

## For him, with each one's cost (his D4567: a wrong number on an ordinary day)

1. **"New to you" can say 2 beside a heading that says nothing is new.** Hunter retimes and puts it back before Saber looks; or she changes the same time herself. Reproduced: a test holds it (`draft-count-fresh.test.tsx`, "the window still marks both lines new"), and last night's walk saw it (oddity 3 of walker A). His D3958 chose it, his D4130 and D4296 ruled the two numbers the same, parked by D4567.
2. **The ⓘ panel** names what is pending and never says something is new too, where the heading has its gold dot. Open since 12 Dec (reading (e)).

## Findings

1. **One section's Auto sort writes no line in the history** (`ui/board.ts`, the `sortsec` branch), for a wave, a duty block, sims, Ground and the programme; "Sort all" writes one. Older: `main` has it. Its words are ruled, "Ground · Auto sorted" (D4078). Shown failing by the host for the Common Programme and the Ground Programme, the rows moved and no line kept (`D:/raptor-work/595/autosort-probe-595.test.tsx`); the other three read in the code only.
2. **An Undo of a change that wrote no line is NEW beside a heading with no number** (a row moved by its arrows, a bid placed, a man's initials, flight or remarks). The code read and the builder; shown failing by the host. Older. With "For him" 1: the same gap between the number and the list.
3. **A withdrawal is not counted once the issue's own publish line has left the history** (edit history cleared, or 2,000 newer lines). The code read; shown failing by the host. Rare; the withdrawal is still listed. For the backlog.
4. **An account made after an issue went out gets "1 new" when that issue is withdrawn,** though he never marked it seen (D4292, T4). The code read; not run. Rare, hides nothing. For the backlog.
5. **A withdrawal by Undo reads "Undo — publishing a day" as its NEW line** where D4292's example says "AL1 withdrawn". The count is right, the words are not his. To tell him.
6. **ORDINARY, of the change: your own edit on a new row you have not marked seen makes the number jump.** Hunter adds PLANNING and fills name, start, end and remarks: Saber reads "1 new". She types a new end: 3. She puts a man on it: 4. Walker 5 met it by a cancel: 1 to 6. Reproduced by the host with the real commands (`D:/raptor-work/595/ownedit-probe-595.test.tsx`). Cause: her edit proves she knew the row (`observed`, A25, D3954, `ui/changesmodel.ts newPlaces`), so the row is no longer "added" and stops covering its cells, which then count one by one. Pressed again on the real screen by the host: "1 new", then "3 new" after her new end. For him, recommended: it stays 1. The mend must keep A25 (the row's later deletion by someone else is 1).
7. **A cancelled line is listed as "The day: CX DUE WX, this line"**: it does not say which line, and a press on it goes nowhere. Walker 5, ORDINARY. Pressed by the host here and in the live app: the same in both, so older. For him: name the line.
8. **A day withdrawn, published again and withdrawn a second time counts 0** for someone who marked the first withdrawal seen. Walker 5. As ruled, not a fault: she never pressed Mark while the second issue was out (D4292, T4).
9. **Not a finding (D56):** a time put back on the demo week's own rows still reads "1 new": the demo stores "0600", a typed time is "06:00" (`engine/data.ts` alone).
10. **"To go out" does not scroll with the mouse wheel over its lines**, on the week and the Board, at eight window heights, in fresh Chromium and Edge; 18 waiting, 8 in sight. ORDINARY once about 9 wait. The fit helper, measured; pressed by the host here and in the live app, 14 waiting, the same in both. Cause: `.cw-out .pl-list` (`ui/scheduler/03-week.css` line 485) is its own scroll box inside the window's, and keeps the wheel; with that rule off it scrolled. Older: `main` has the same rule. Picture `D:/raptor-work/595/walks/2026-12-25-release-fit/pics/go-msedge-over-a-line.png`. For him: mend it with this release, recommended.
11. **View-only Sched's heading has two heights:** a draft day with no saved plan 36.8 on a PC and 59 on a phone, every other day 40.4 and 73 (the plan selector makes it taller, as D3962's drawing has it). ORDINARY where drafts and published days stand together. The 13 Dec claim A15, now measured. The Board's strip is 4.4 shorter on a PC, 2 on a phone, with nothing to publish. D3498 asks for one height whatever the day's state. For him, small.
12. A plan name of 24 capitals is cut with "…", the full name on its hover: on purpose, RARE. Left.
13. **A member reads a scheduler-only note's words.** View-only Sched hides the note from Ranger, but his heading says "1 new" and his changes window prints it whole. ORDINARY. Walker 1, seen on screen (`s7b-006` to `s7b-008`). As ruled, not a fault: D169 gives members the FULL change history, for transparency (D211 the same for medical changes). Told to him, no change recommended. Not pressed in the live app.
14. **OIL Earn taken off and put back by hand, neither seen, reads "2 new"**; by Undo, nothing. RARE. Walker 1. Known since 12 Dec (an OIL switch names no place). For the backlog.
15. **By keys, the window a count opens is hundreds of Tabs away** on Edit Schedule and View-only Sched (the Board was mended on 25 Dec). Walker 4. Pressed by the host here and in the live app: 400 Tabs do not reach it in either, so older. RARE. For the backlog.
16. **Small, for the backlog or his list:** a new person signs in to "1 new", his own adding (the live app too); an Undo's line does not name the item; "To go out" says "Day note added" without the note or who (the live app too); a day template's line does not say what it took away; the Board's arrows leave the window on the day before.
Finding 7 seen by walkers 1 and 5 alike: every cancelled or restored row says "this line", "this duty", "this sim", "this item". `main` passes the same words (`ui/board.ts`, `askCx`).

17. **On the Leave War, Balances and Quals a change and its put-back by hand do not cancel.** Walker 2; pressed by the host (`D:/raptor-work/595/host/r4.mjs`): a leave placed approved reads "1 new", its approval taken back, or the leave deleted there, "2 new"; D3461 and D3462 make it nothing. By Undo it cancels, and so does a leave filed and deleted on the Inputs calendar (walker 2). Cause: those lines name no place, so each counts for itself (`ui/changesmodel.ts`, "a line with no place is its own"). The mend saves a place on each such line: saved data, high risk. ORDINARY for an approval, a refusal or a placing taken back; the moves, a balance and a CAT put back RARE. For him, question 8, recommended: not in this release.
18. **As ruled, or as built and left:** a day title and a note put above another write no line ("Skip day titles and pure reordering of notes", the scheduler page). A leave over two weeks whose last day moves in next week reads 1 on each day of this week it covers: one input, one change, on each day it stands. For the backlog, small: a moved calendar note's line shows raw dates ("2026-07-15 → 2026-07-16"); a leave moved on the Leave War stands as two groups of one title.
19. **An input someone else filed loses its "1 new" when you edit it or cancel its row, unmarked** (D4571 makes it stay 1). ORDINARY. The host saw it before the read and the reader too; shown failing on ce5d65f562 (`D:/raptor-work/595/reader/reader-claims.test.tsx`, 1a and 1b); a change that passes both is in hand.
20. **Your own delete and its Undo break "stays 1 new"**: a filled item 1 to 4, a new empty wave 1 to nothing (the live app: 5, and 1). ORDINARY. The reader; shown failing by the host (2a, 2b). The first fix did not hold whole, so a fresh Fable finds the cause and redesigns the piece: `raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-own-edit-redesign-brief.md`.
21. **A change undone before you look is marked NEW beside the same person's next change of that box**: the number is right (1), three lines are NEW, not one. RARE, older than this branch's fixes. The reader; shown by the host (3).
22. **On View-only Sched a press on a cancelled line, or on most other changes, says "That detail is not shown on this page"**, the row in plain sight; a member and an admin, desktop and phone. ORDINARY, older: [VIEWONLY-CHANGE-JUMP], pressed by the host of chat 532. The breaker in the cloud (its check 13); the host opened its picture. D4572 promises the press lands, so it is built in this job: `raptor-port/docs/superpowers/briefs/2026-12-25-viewonly-change-jump-order.md`. **Mended and walked:** last walk B, every kind.
23. **The small History card on a cancelled or restored row said its words twice** ("DUTY · SDO · CX DUE MX", then the same). ORDINARY, small, from the fix of finding 7. Part 4 in the cloud (its check 18), the picture opened by the host. Mended in e131394f32 (the row's name, then "CX DUE MX"); not walked yet. **Walked: held** (last walk B).
24. **Your own edit (or delete) and its Undo hide someone's unseen move of an input to another day**: Hunter moves Ranger's Meeting from Thursday to Friday, "1 new" on both; Saber types a remark and presses Undo; Friday reads nothing. ORDINARY, a hidden change. The second read; shown failing by the host (`D:/raptor-work/595/reader3/raptor-port/src/ui/r3claims.test.tsx`, A1, A2, A4). Finding 20's fault again after Fable's redesign, so a fresh Opus on extra thinking redesigns the piece (D4551): `raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-undone-redesign2-brief.md`.
    **STOPPED for his word, 26 Dec 26 (D4551).** That second redesign was built apart (`claude/count-redesign2-598`, never joined here) and cures this, but a fresh blind reader showed it hides another everyday change, reproduced by the host: a meeting she knows, moved from Thursday to Friday with a man added in the same Save, the man then taken off: Friday reads nothing, 1 expected. This branch keeps the code from before. A two-line trial cure passes the reader's 3 tests, 298 others and 310 random runs; not built, no third patch without his word.
25. **Rare, of the same piece:** her change, his change and his Undo on top, then her Undo: a number for a thing that is gone, or his standing cancel hidden (B1 to B3; needs both people's Undo alive, not possible in one browser today); "1 new" on a day an input reached only by her own undone move (C1). Shown failing by the host. **Open, with 24.**
26. **His unmarked new item, deleted by her on a second plan of her own, reads "4 new" once she goes back to the first plan**, 1 expected; a flying line too. RARE. Last walk A (its FAIL B), the picture opened by the host. Given to the redesign of finding 24. **Open, with 24.**
27. **An unseen input moved to another day stands in the week's list under its old day, NEW**, while the number and the gold dot are on the new day. ORDINARY, small. Last walk A (its FAIL A), the picture opened by the host. Given to the same redesign. **Open, with 24.**
28. **The changes window can hide the item a press lands on (desktop)**: at 1229 wide 7 of 28 landings wholly hidden, 6 partly; Edit Schedule too. ORDINARY: the press seems to do nothing. At 1536 the one tried was clear. Last walk B (5), the picture opened by the host. In hand: `raptor-port/docs/superpowers/briefs/2026-12-25-change-landing-in-sight-order.md`. **Three builds; the landing's own part below.**
29. **On a phone the ring round a remark is cut at its sides**, View-only Sched and Edit Schedule alike; a jet's remark is whole. ORDINARY, small, older. Last walk B (9), the picture opened by the host. In the same order. **Mended and walked:** whole on both pages, phone and desktop.

**The eight questions against his rulings** (he asked, 25 Dec about 19:45; the host had not searched for 2 and 6 before): 1 is answered by D4130 and D4296 (a new item is 1) with D4569 and D4297 (your edit settles that box alone). 2: "a long list scrolls inside the window" (the scheduler page). 3: the words, D4078; a reorder counts once a list, D4293 T3 and D4210 P2. 4: D4296. 5: D4195, and D4204 with D4293 name the same kinds as "Everything" only. **6 goes against D346 (1), his answer of 28 Sep: a cancelled line's reason sits under "The day"; the page now says so.** 7: D3498, where D3494 asks for lesser height; D3962's drawing is the taller one. 8: D3461, D3462, D4297; only whether to mend it now is open. And finding 18's raw dates are ruled: "Mon 13 Jul → Wed 15 Jul" (D4293 T14), so mended with this release if he agrees.

**The host's own presses, 25 Dec, 19:13 to 19:19:** `D:/raptor-work/595/host/` (`r1.mjs` for 7, 10 and 15, on the frozen build and the live link; `r2.mjs` for 6; `r3.mjs` for the pictures of how a choice would look).
**His list:** eight questions, by finding: 8 = 17; 1 = 6, 2 = 10, 3 = 1, 4 = "For him" 1 with 2, 5 = the kinds no schedule prints, 6 = 7, 7 = 11.

## Walks

Walker 2's start in the cloud was refused by the app's auto mode; it walks on the PC. Walkers 1, 3, 4 and 5 in the cloud. All on 385f09b7b3.

| Walker | Done | Pictures | What came of it |
|---|---|---|---|
| 1 a day's planning (cloud) | 12 of 12, 4 finger steps in WebKit left for the PC | 798 | findings 7, 13, 14; the six places never disagreed, no change missing but Auto sort's |
| 2 inputs, notes, documents, leave (PC) | 11 of 11, 18:20 to 19:32 | 154 | findings 17, 18; no number wrong in its other ten scenarios; the headings, the panel, the dots and the clock agreed at every look |
| 3 publishing, signing, withdrawing (cloud) | 10 of 10 | 645 | **"N pending" the same as the live app in 61 readings**; finding 16's new person |
| 4 the places, the doors, the member, the phone (cloud) | 10 of 10 | 318 | no number and no first tab wrong; findings 11 (heights again), 15 |
| 5 the plain user, then the breaker (cloud) | 21 of 21 | 74 | finding 6 (seen as far as 13), 7, 8; every change listed |

Cloud walkers: Opus 5.6, thinking=high, 28 to 45 minutes, all opened 18:21. Copies: `D:/raptor-work/595/walks/2026-12-25-release-1` to `-5`.

### The walk of the seven fixes, on ce5d65f562

Order: `raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-release-rewalk.md`. Five parts in the cloud, start 20:45; the wheel and the heights on the PC. The scripts were first run on the old build, where the faults he saw showed.

| Part | Done | Pictures | What came of it |
|---|---|---|---|
| the wheel and the heights (PC) | 2 of 2 steps, 94 checks | 135 | **findings 10 and 11 mended.** "To go out" with 18 waiting: the wheel over a line, the edge and the heading reaches the last at 125%, heights 420 to 1000, week and Board; by finger on the phone size too; the page behind still. Headings one height in every state: View-only 42 / 73, Board 25 / 48, Edit Schedule 70 / 97 as before; at 125% 40.4, 25.6, 69.8; nothing cut, no part moving. Left: next week's preview days on View-only (PC only) stay 37, five shorter than the week's own, dimmed and labelled. |
| 1 her own edits (cloud) | 68 of 68, 14 extras | 157 | no fault: a new item, line and wave stay 1 through her own edits, cancel and restore, desktop and phone; marked first, nothing of her own counts and his next change is 1. Noted: after her own Undo of a change, his line for that box is not NEW, the number right (given to the redesign of finding 20) |
| 2 put-backs, marking (cloud) | 17 of 19 | 178 | no fault: a change put back by hand or by Undo, in many shapes, leaves nothing; Mark clears every place at once; no number opens an empty list |
| 3 what counts and what does not (cloud) | 141 of 143 | 200 | no fault: a balance, a grade, the lock, the grades' list, OIL by hand, NVG, a plan just made and a refused bid read 0 in every place; a CAT, a leave approved and a plan switched read 1. Recorded: an approval put back by hand 2 (question 8); an SXO tick 1, a SANS tick 1 |
| 4 Auto sort, cancelled lines, dates (cloud) | 21 of 24 | 170 | finding 23; Auto sort one line and 1 new in all five sections, both kinds of sim, a second wave and duty block, by finger; "N pending" the same as `main` built beside it after 11 presses; a cancelled line named and reached on Edit Schedule and the Board; the note's dates right |
| 5 the breaker (cloud) | 13 of 15 | 130 | finding 22; no other fault through reloads, sign-outs, two tabs, long names and switches of day, week, plan and page |

Of the PC part, not reached: the finger ran in the desktop browser's touch, not on an iPhone; at 125% the signed and look-back states were not measured. The host opened the smallest wheel picture, the phone's Board list and Sunday beside the preview days.

### The last walk, on 2a4f82c49e

Order: `raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-release-walk3.md`. Two fresh Opuses in the cloud, 22:03 to 22:39.

| Part | Done | Pictures | What came of it |
|---|---|---|---|
| A "1 new" through your own changes | 27 of 27 | 300 | findings 19 to 21 held on every kind of item, an input too, desktop, parts on the phone; findings 26, 27. It did not try finding 24's case (an input she knew, moved by him) |
| B the press on View-only, the History card | 15 of 16 | 363 | finding 22 held: every kind lands, a member and an admin, draft, published, issued and Plan B, desktop and phone; nothing given away or editable; finding 23 held; findings 28, 29 |

### The landing of a pressed change (findings 28, 29), 26 Dec 26, chat 598

Rule and its story: `raptor-port/docs/ui-contracts.md`, "Where it comes to rest"; code `src/ui/changeland.ts`. All walks by fresh Opuses in Claude's cloud, beside a build of `main`.

| Build | Walked | What came of it |
|---|---|---|
| 1, 0541e98726 | 8 of 8, 352 pictures kept, about 1,500 presses | findings 28 and 29 cured; **new:** an In-time line on the Board flush under the top bar, its ring cut (ordinary); a phone's Desktop layout never goes sideways (rare); three rare ones more. Pictures opened by the host. One failed fix, so a fresh Fable measured the cause and redesigned it (D4340) |
| 2, a3f305994e | 9 of 9, 1,728 pictures, 1,100 presses | both cured, nothing worse than `main` in the everyday pages. **Left:** a phone's Desktop layout swiped across to the crew list, a press stays off the left side (ordinary there; the blind reader's failing test, the walk and the host's reading of the code agree); a hidden warning's line there never goes across; two quick presses, and the window at the left edge over a day note (rare). The same kind of fault after a Fable's redesign, so a fresh Opus on extra thinking redesigned it (D4551) |

**Build 3, 6b0c4572ff: it holds.** After each press the page now looks where the change came to rest and puts it right if more of it could show; the redesign: `raptor-port/docs/superpowers/briefs/2026-12-26-draft-count-landing-redesign3.md`.

- **Walked:** 11 of 11, 759 pictures, about 2,190 presses, desktop at 1229 and 1536 and phone in Chrome and Safari's engine. Every ordinary press lands in sight, quick pairs, day arrows, the crew list and the phone's Desktop layout from every side included; most rare ones better than `main`. The page never pulled back against the walker's own hand. A scroll in the first 0.6 seconds, while the page still glides, is ignored, on `main` too: the browser's own doing.
- **Read:** one fresh, blind Opus, about 1,900 real presses and 80,000 random layouts: nothing left out of sight that could be shown, nothing left behind. Two low finds, filed.
- **One rare case is worse than `main`,** its pictures opened by the host: on the Board, the window dragged to the middle and stretched to about 640 by 675 over the remarks, a remark pressed. No place can show it; `main` keeps its row in the middle, the new page slides the row to the screen's foot for a sliver. Not patched (D4551: no further round without his word), filed with its likely cure in [LANDING-LEFTOVERS]; told to him.
- **New for him to see:** on a phone a crew list pulled out goes back to its tab when a change is pressed, as the changes window goes to its bar (the agent's reading of D167).

| Picture, in `kept/2026-12-25-draft-count-release/` | What it shows |
|---|---|
| `1-first-build-in-time-under-the-bar.jpg` | build 1: the In-time line flush under the top bar |
| `2-third-build-in-time.jpg` | build 3: the same press, the line at rest in the middle, its ring already faded; also the everyday picture |
| `3-phone-crew-list-out.jpg`, `4-phone-crew-list-back.jpg` | a phone: the crew list out, and after the press |
| `5-large-window-remark-new.jpg`, `6-large-window-remark-main.jpg` | the one rare case, beside `main` |

### "N new", the last try (his D4580, D4583), 26 Dec 26, chat 600

Built: the second redesign with its two-line cure (09185a8755), and a wave's In-time line cut in two (dc9a99257b), which both scenario designers found from the code, a test showed and a presser pressed on the real app and the live one (`D:/raptor-work/600/walks/press`).

**Sizing (D607).**
1. **Type:** A (one shared calculation), G (its answer after a publish, an Undo and a reload).
2. **Only a walk can find:** a change made by a real control that writes no line, or one the count cannot read; the places disagreeing; two people's "seen" through sign-out and reload. **Carried by tests:** the arithmetic (`draft-count-fresh`, `changes-fresh`, `draft-count-fix4`), every kind of box through seven orders (`new-to-you.kinds.test.tsx`), 3,500 made-up two-person sessions (`new-to-you.random.test.tsx`).
3. **The ledger:** this count's five earlier walks each found something real, and the breaker's part and the orders of publish and Undo found the most; the code readers found what no walk had thought to try. So the breaker has a third of the time.
4. **Chosen:** 2 fresh Opuses in Claude's cloud, blind to each other, 14 steps (`raptor-port/docs/superpowers/briefs/2026-12-26-draft-count-new-walk.md`): A signs off, B is the second walker and the breaker. Desktop, and 8 steps again at phone size. About 45 minutes each, side by side. Nothing drawn has changed, so no fit look on the PC.
5. **After:** the ledger's row.

**Lessons (the order's §7.11):** 1 every step's "every place"; 2, 26, 28 A3; 3, 23b every Mark; 10 B4; 12 "every place"; 25 A1; 32, 33 "Judging". The rest concern gestures, layout, print or the keyboard, which this change does not touch.

**The walk, on 8066c4cb41, 16:40 to 17:40.** Two fresh Opuses in the cloud (Opus 5.6, thinking=high), their pictures in `D:/raptor-work/600/walks/2026-12-26-new-A` and `-B`; `main` built beside each, the live link refused.

| Walker | Done | Pictures | What came of it |
|---|---|---|---|
| A planning, inputs, seats; signs off | 7 of 7, desktop; 5 again at phone size | 741 | **no ordinary change read nothing**; the cut In-time line right by every way of cutting, on drafts, published days and a phone; one rare hidden change (a below), three too high (b) |
| B publishing, plans, weeks, leave; the breaker's 54 handovers | 7 of 7, desktop; 3 and 9 handovers again at phone size | 452 | **no ordinary change read nothing**; three too high (b); the rejected meeting (c) |

- **(a) RARE, hides a change, reproduced by the host in a test (`D:/raptor-work/600/work/zz600-slash.test.tsx`), not mended (D4583): his to say.** A line that holds a typed " / ", cut in two exactly there in two steps (shortened, then "+ In-time"), or two lines joined so, reads nothing. The history itself spells both alike, so no count can tell them. Shift+Enter there reads 1. On `main` the heading and the clock read nothing either; its "New to you" lists it.
- **(b) Too high, every change listed as NEW, `main` higher or the same; backlog (D4567):** the put-back title of a moved meeting stays on Friday after Thursday is marked (D4190); a meeting moved, retitled and given a man, then moved back, 2; the same, with her own remark on it, 2 on Friday while the clock says 1; the Original loaded back by Hunter, then her change made by him, 2; a plan switched there and back with a change between, 3 for none; a Plan B timed, then Plan A changed, 2.
- **(c) A rejected meeting moved to another day reads nothing on its new day: as ruled (the host's reading of D4195).** It is on no programme; on published days the same press leaves "pending" at 0 (B's g16, g17). "All changes" lists it; accepted there it reads 1.
- The old fault that a man dragged on the week from Tuesday to Thursday left a line on Tuesday alone ([DRAFT-COUNT-PREEXISTING] 5) no longer hides anything: 1 on each day, onto five kinds of place (a host's test, and A's A3).

## Reads

080b750432 and ee2b1a3723 together: one fresh, blind Opus (`raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-simple-new-read-opus.md`), the security side with it: no fault on an ordinary day, findings 2 to 5. Astra's two seats owed from 27 Dec.

The seven fixes, ba344d1a8c to ce5d65f562: one fresh, blind Opus (`raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-release-fixes-read-brief.md`): findings 19 to 21; 300 random runs on Ground Programme rows matched its own model; "N pending" and the exact count untouched; each reversed expectation has its ruling. The redesign after it is read afresh.

What came after, ce5d65f562 to 2a4f82c49e: one fresh, blind Opus, code and security (`raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-release-read3-brief.md`): findings 24 and 25. **Security: no fault.** The day drawn a second time for a press on View-only never joins the page, holds no scheduler-only note, and its addresses go off again even after a failure; nothing there becomes editable or draggable; about 2 ms a press.

The second redesign of finding 24, apart: one fresh, blind Opus: the hidden change above. The landing, builds 2 and 3: a fresh, blind Opus each, above. Astra's seats on all of it: owed, [NO-ASTRA-LIST].

"N new", the last try, 26 Dec 26 (`raptor-port/docs/superpowers/briefs/2026-12-26-count-last-reads/`): Seat 1 a fresh Opus, the security side with it (**security: no fault**), Seats 2 and 3 Astra (GPT-6.3 Astra, high) on his second ChatGPT account, all blind; then a fresh Fable at his ask. **It does not pass: an In-time line put in order by Auto sort, then taken off by someone else, reads nothing.** Pressed on both builds. The number comes out (D4580).

## Fit, on the PC (a fresh Opus helper, browsers started at 125%, and WebKit 402)

Edit Schedule's heading one height in every state asked for: 69.8 on a PC, 97 on a phone, the same at 1229, 1536 and 2560. Nothing overlaps or runs past the side. The changes window's list of 40 to 45 lines passes at every height from 420 to 1000. Departures: findings 10 to 12. Not reached: "· Today" on another day than Monday, Unpublish's confirm, a look at an older version, a finger's scroll, a real iPhone. Figures and pictures: `D:/raptor-work/595/walks/2026-12-25-release-fit/`.

## Checks

GitHub's full run on 6b0c4572ff, the last commit with app code: green, every check. On this PC: the build; `changeland.test.ts` 23, `changeland-dom.test.ts` 31, `histjump.test.tsx` 69, `warnjump.test.tsx` 26, all pass; the rule check, the code check and the document check pass. The designer's own: the changes window's browser file, 56 of 56.

**Reversed expectations (D4503):** seven of D4531, four of "ORIG AL1", D4290's and D4191's, and those named in the messages of 080b750432, ee2b1a3723, ce5d65f562 and e131394f32, each with its ruling. In tests of the landing's own first build, never live and no ruling behind them: two cases of `changeland.test.ts`.

**Walk:** 18 walks by fresh Opuses and one fit look, desktop and phone: the release in five parts, the fixes in six, the last two, the landing's; the places of the roll-call above, all filled. MISSING: findings 24 to 27 open, waiting for his word.
**Guide:** `docs/find-your-way.md`: "See what changed on the schedule, and who changed it" corrected, and "See every other change too" added; GitHub's run presses both.

## Not checked

- A real iPhone: the pages were pressed in test browsers, Chrome's and Safari's engine; on a phone the page behind "To go out" moves in the test browser, before and after alike.
- The live app beside it: the cloud cannot open it; `main`, built there, stood in.
- "· Today" on another day than Monday, Unpublish's confirm and a look at an older version at 125%.
- Astra's reads and her scenario seat: she is out of allowance until 27 Dec 26, 5:58 am. Nothing of this job goes live before them.
