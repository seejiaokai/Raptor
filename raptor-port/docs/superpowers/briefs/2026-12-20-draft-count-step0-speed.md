# [DRAFT-COUNT-HANDOVER] step 0 — the speed harness: the week, its read, the figures (chat 498, 20 Dec 26)

The measurement the build plan's step 0 asks for (`2026-12-15-c406-by-detail/design-v6/build-plan.md`), and the input
for trial N1. Harness: `raptor-port/scripts/handpass/draft-count-speed.mjs` (its week and arithmetic in
`draft-count-speed-lib.mjs`), built by Astra (high), hosted by Opus. No app code is touched.

**State: the sizes are in; NO TIMES YET.** Hand nothing to N1 but the sizes until the table "Times" below is filled.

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

## Times
NOT MEASURED. The one-minute run of 20 Dec 26 spent the minute setting up (the week 15 s to build; each of four pages
6–7 s to prepare) and gave no complete round; it said so and gave no verdict. An earlier run of the first version was
stopped, its figures not used. **Owed, fix round 2:**
1. build the week once and keep it in a file, so a run starts from it (`buildWorld`'s result is plain JSON: shown);
2. the PC and the phone as two separate runs, each with its own time, set-up not counted against the rounds;
3. the per-edit sizes keep the last day's (Sunday's) row — take the weekdays' middle figure.
