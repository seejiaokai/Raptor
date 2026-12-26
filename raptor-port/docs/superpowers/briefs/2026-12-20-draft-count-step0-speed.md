# [DRAFT-COUNT-HANDOVER] step 0 — the speed harness: the week, its read, the figures (chat 498, 20 Dec 26)

The measurement the build plan's step 0 asks for (`2026-12-15-c406-by-detail/design-v6/build-plan.md`), and the input
for trial N1. Harness: `raptor-port/scripts/handpass/draft-count-speed.mjs` (its week and arithmetic in
`draft-count-speed-lib.mjs`), built by Astra (high), hosted by Opus. No app code is touched.

**State: done for the app’s own side — sizes and times below; one figure open (S1 on a phone, opening a week).**

## The busy week
The host's figures, not his: nobody has given a real count of jets, saves or editors (his own figure is about 60
people). The table at the top of the lib holds each with its reason: 61 people; a weekday of 3 waves, 18 jets, 10 sim
rows (one 8-man), 14 duty, 10 programme (one ALL AVAIL, one 12-name), 12 ground, 4 notes; 60 inputs filed a week (10
over several days, 5 shared, 1 across the weekend); 300 schedule saves and 40 input saves a weekday, 120 as the low
case; Tuesday and Wednesday published with one amendment. The demo's flying day is 2 waves and 8 jets.

## The one review: a fresh, blind Opus (high), of the week — 12 findings, all taken
Verdict: "stands for a real busy week: yes after the fixes". Serious: (1) the extra row was written outside the save's
own group, so its cost read low; (2) a cheap checksum stood for the app's real digest; (3) 120 saves a day too few —
86 names and about 230 typed boxes a weekday; (4) the peak for the number-order test too low — now 10 a second over
two squadrons, 20 as stress; (5) no shared, several-day or long-list input in the week. Smaller: only light saves
timed; a painted figure moves in steps of a frame, so a save is judged on the store's own write time against a fixed
ceiling (4 ms on a PC, 16 ms on a phone — the host's); opening left out the fetch of the version bodies; keep time
quoted at five weeks; 15 issues a week; the stand-in's own parsing taken out; jets' stores and remarks too thin.
Checked by the host in the code before taking them: 1, 2, 5. The fixes are Astra's round 1; its tests 29 of 29.

## Sizes (bytes; worked out from real rows of that week, 300 saves a weekday unless said)
| | S1, the whole record each save | S2, only the changed boxes |
|---|---:|---:|
| one version of a day, middle / largest | 9,199 / 9,226 | 234 / 8,979 (a whole plan switched) |
| one version of an input | 378 / 509 | 212 / 216 |
| a person's printed marks | 225 / 238 | 195 / 198 |
| the day's issue | 813 / 815 | 524 / 847 |
| kept for one week | 13.9 MB | 0.41 MB |
| kept for the five tracked weeks | 69.4 MB | 2.0 MB |
| the same at 120 saves a weekday | 28.0 MB | 0.97 MB |

One person's bookmark row 19.3 KB at its fullest (the positions of 35 days and 300 inputs 7.6 KB, the second position per day
0.65 KB, the seen entries 11.1 KB at their worst). The owed OIL list with five changes 446 bytes. **What it says:** S1
keeps about 35 times as much as S2. The design recommends S1 "if N1's save time and growth pass": growth is the part
most likely to fail, so N1 must try both shapes.
"Largest" totals in the script's output suppose every save is a whole-day switch: a bound, not a forecast.

## Times (thousandths of a second; the app's own side only — the browser's store, not the new database)
Added by the extra row, against the middle of two no-change controls; the stand-in's own parsing taken out. The store's
block is what a save is judged on (ceilings: 4 on a PC, 16 on a phone — the host's).

| The save | PC: S1 / S2 added (6 rounds) | Phone, slowed 4 times: S1 / S2 added (2 rounds) |
|---|---:|---:|
| a flying time | 1.2 / 1.2 | 6.7 / 9.7 |
| a person in a seat | 0.8 / 1.0 | 6.8 / 7.3 |
| a ground remark | 0.8 / 0.9 | 5.7 / 6.5 |
| an input moved a day | 0.1 / 0.1 | 1.1 / 0.6 |
| a person in a shared input | 0.0 / 0.0 | 0.5 / 0.7 |
| a time on an amended day | 0.7 / 1.0 | 4.6 / 4.8 |
| a whole plan switched | 1.1 / 1.0 | 6.3 / 5.2 |
| an amendment published | 0.2 / 0.1 | 0.7 / 0.9 |

**A save: under the ceiling in every kind, both shapes, both devices.** It is measurable (the store's block itself is
0.1–0.7 on the PC), so "no measurable added wait" (D4162's pass mark in the plan) is met only as "none a person could
notice". The phone's column rests on two rounds and its controls differ by more than a tenth: read it as a size, not a
figure. The press-to-screen times swing by 10–60 on the PC and by hundreds on the phone; on the PC three kinds read
outside the two controls' gap (S1's plan switch +90, the shared input +35 and +60, S1's amended day +30) though the
store's block added about 1: not explained, and not claimed to be nothing.

**Opening a week.** PC, 6 rounds: S1 +1, S2 −26, the controls 26 apart: no added wait. Phone, opening alone, 6 rounds
(`D:/raptor-work/498/open-only.mjs`; about 1,800 to open): S2 +7, the controls 70 apart: none. **S1 +372: OPEN.** No
save runs during an opening (counted: none in any arm) and the harness adds no work to it, but single readings of one
arm run from 1,534 to 2,765, so six rounds neither show it nor clear it. A guess, unchecked: S1's stand-in keeps about
3 MB of whole days in the same browser store.

**After the week is on screen,** reading the index and one working day's 340 versions: PC S1 12.6, S2 1.1; phone S1 78,
S2 6.0.

## What goes to N1
- Try both shapes. S2 keeps about a 35th of S1, reads back about 12 times faster and is the one with a clear opening;
  the design prefers S1 "if N1's save time and growth pass". N1 decides; nothing here picks for it.
- Not shown here, N1's alone: the database's own time for a save and an opening with the extra row; the store-wide
  number for saves in the order they land, durable over a reload, never given twice (10 saves a second over two
  squadrons, 20 as stress); the size of rows and indexes as the database stores them.
- If S1 is still wanted after N1, its opening on a phone is measured again first, on a quiet PC with more rounds.
