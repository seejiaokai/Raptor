# [DRAFT-COUNT-HANDOVER] His idea for "N new": the copy taken when you leave the day (chat 606, 26 Dec 26)

**Corrected the same evening:** two of the 45 expectations were wrong against his rulings (D4199, D4292). See `chat-606-astra-design.md`, "The host's check".

A trial held in memory. Nothing was built, pushed or drawn; no app file changed; no browser. App code 9540e93caa.

## For him

**Does it work? Not as it stands. It is right while people keep to the schedule page and take turns. It goes wrong in three everyday ways.**

1. **Meetings changed from the Inputs page.** You file a Friday meeting there without opening Friday. Friday then says "1 new", for your own meeting. If Hunter deletes it before you look, Friday says nothing.
2. **A day left open.** You go home with Friday on the screen. Hunter changes three things. You close it in the morning: nothing is new, and no number ever told you.
3. **A glance clears it.** The Edit Schedule week page shows all seven days, so opening it on the way to Monday clears every day.

| What happens | Should read | His idea | Middle way | Middle way, your own changes recorded |
|---|---|---|---|---|
| Hunter adds a line and deletes it | 0 | 0 | 0 | 0 |
| Hunter changes a time; types it back; undoes it | 1; 0; 0 | 1; 0; 0 | 1; 0; 0 | 1; 0; 0 |
| Your In-time line, sorted, you leave, he removes it | 1 | 1 | 1 | 1 |
| He adds a line, you type on it and leave, he deletes it | 1 | 1 | **0** | **0** |
| 14:20 by him, 14:10 by you, 14:40 by him | 1 | 1 | **0** | 1 |
| Meeting retimed, then moved Thursday to Friday | 1 and 1 | 1 and 1 | 1 and 1 | 1 and 1 |
| His remark on a meeting, you then move it to Friday | 1 on Friday | 1 | 1 | **0** |
| …Thursday, where only your own move is left | 0 | **1** | **1** | 0 |
| You file a meeting from the Inputs page | 0 | **1** | **1** | 0 |
| …and he deletes it | 1 | **0** | **0** | 1 |
| Man replaced; new Ground item filled in; man moved | 1 each | 1 each | 1 each | 1 each |
| Your own changes alone, after you leave | 0 | 0 | 0 | 0 |
| Plan A and Plan B, he switches; you switch | 1; 0 | 1; 0 | 1; 0 | 1; 0 |
| He changes Plan A, puts B in front; you find A later and leave | 1 | **0** | **0** | **0** |
| Published day changed; day published; publish taken back | 1; 0; 0 | 1; 0; 0 | 1; 0; 0 | 1; 0; 0 |
| He changes a time while you have the day open, you leave | 1 | **0** | **0** | 1 |
| You open the day and go on without marking | 1 (D170) | **0** | 1 | 1 |
| His one change unmarked, you add two of your own, leave | 1 | **0** | **3** | 1 |

**His one choice, if "new" ever comes back: does a glance clear it, or does it stay until you press "Mark as seen"?** Answered 26 Dec 26: B, it stays (D4586). Recommended: it stays until you mark it. The app would also have to record your own changes as you make them; his idea hoped to do without that, and it cannot.

## For the host

**When the copy is taken**
1. Leaving the day: when the day stops being drawn. The Day Board draws one day, the week page all seven, Inputs, Leave War and Quals none. Other choice: only the Day Board counts.
2. Leaving the page, the week, or signing out: the same moment. An Undo that takes her to another day is a leaving too.
3. Closing the browser: as the page goes, if the save lands. If not, the older copy stays and her own last changes read as new (tested: 1, should be 0). Other choice: save after every change.
4. A second device: one copy a person, the last leaving wins, and it must be what that screen drew. Other choice: a copy a device. Not tested.
5. While the day is open: the number stands as it was on opening (his live changes are missed), or goes on comparing (her own changes count: 2, should be 0). Neither is right without knowing who changed what.

**Random sessions** (24 steps, two or three people, Wednesday to Saturday read after every step, beside a separate plain model; day not open)

| 355 sessions | Readings | With news | Hidden | False |
|---|---|---|---|---|
| Schedule boxes | 22,600 | 2,718 | 0 | 0 |
| Plans and publishing | 5,286 | 616 | 0 | 0 |
| Meetings only | 14,604 | 5,367 | 1,030, in 81 of 100 sessions | 1,582 |
| All mixed | 6,087 | 2,109 | 170, in 17 of 40 | 667 |

- **One cause.** All 1,200 hidden and 2,249 false fall on days she had changed herself from another page. On the other 40,059 readings: none of either.
- **In front of her:** 441 of 3,599 leavings (12%) took in a change of someone else's that no number had told her of. The table above does not count these as hidden: by his rule she saw them.
- **The middle way as asked for** (copy moves only if nothing was new on opening, or she marked) hides the same way on meetings (1,246 and 187) and counts her own changes as new.
- **Middle way with her own changes recorded** (the earlier trial's following): schedule and plans 0 of 27,886; meetings 38 hidden, 71 false of 14,604; mixed 0 hidden, 2 false of 6,087. **His idea with the same:** 0; 26 and 59; 0 and 1. Better, not clean: the plan not in front and the moved meeting's remark stay hidden in the cases.
- **New "pending" groups on:** 80 more sessions, 11,167 readings: the same pattern (341 hidden, all on such days); the 45 cases read the same.
- **Weight of the zeros.** With a true copy, "0 hidden" mostly tests the comparison and the moments of leaving, since the idea is itself a comparison. Control: the count made blind to Ground items was caught in all 15 Ground sessions. Meeting details were thinly drawn on clean days (89 of 910 readings with news).
- **The comparison's own gap:** a Thursday to Friday meeting made to start on Wednesday reads 1 on Wednesday and 0 on Friday, in all four ways. Every detail of a day changed once by hand was counted, but for the weekday name, the "4 X 4 X 0" line, the today mark and two inner fields of a request's row; Ground put in another order counted on one day of three (it is drawn in time order unless set by hand).

**What it saves:** one copy a person a day, 0.5 to 7.5 KB; about 25 KB a person for the demo week. One write per leaving where the day differs: 26% of leavings here (940 of 3,599), random clicking, not real use. **Only the database can answer:** whether the save lands as the browser closes; what an open screen has really drawn when another person saves; the time to fetch the copies on opening a week; two devices leaving close together.

**Rulings it would change, his to settle:** D170 (new until marked: a glance would clear it), D4161 (no personal copies), D4571 (an added item stays new when you edit it before marking: leaving would clear it). D3954 fails for changes made from another page. D4162 waits on the database test. It keeps D4163, D4569, D3462 and D109. D4585 stands: "new" comes back only on his word.

**Not checked:** a real browser or phone, saving and reloading a copy, speed, a second device, leave and OIL lines, members, changes made on the Leave War, the week's total.

**Files, beside this one:** `zz-idea*.txt` (the rule, the plain model, the 45 cases, the random test, the blind-spot test) and `chat-606-tally.txt` (the sums), written against 9540e93caa. To run: copy them into `raptor-port/src/ui/` of a spare copy without the `.txt`; `IDEA_FAM`, `IDEA_FROM`, `IDEA_N` and `IDEA_UNITS=new` choose the sessions. Every run's own output: `D:/raptor-work/606/results/`. `README.md`, in the same folder, is the earlier trial (chat 600).
