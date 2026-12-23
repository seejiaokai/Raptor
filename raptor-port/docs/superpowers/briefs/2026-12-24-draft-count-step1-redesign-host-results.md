# What the host's own checks gave (written before either design was seen; run on both finished prototypes, 24 Dec 26)

The host's check (D4470's and D4471's rows, every way of matching two short lists tried) is ONE reading. It is stricter than the rows in places: in a new order it counts whole numbers kept over all pairs, not only
look-alikes; it takes a line's own number alone (`12.`) as "a word kept" for Q1; it takes the number of VIPER 101 as a word, where the app's reader takes it for a clock. A difference there is not by itself a fault. Judge it.

**His seven worked examples, as told to him:** X all seven, Y all seven, number and names.

**Beside the host's check, five kinds of list, both ways (7,000 to 13,000 pairs each).** Differences:

| Kind | X | Y |
|---|---|---|
| traffic | not nearest 30 | not nearest 32; number too high on a Q1 day 6; an order nobody made 2 |
| in-times | not nearest 26; number too low 4; an order nobody made 2 | not nearest 26; number too high on a Q1 day 20; an order nobody made 4 |
| flight numbers (SQ 321) | not nearest 22; an order nobody made 14 | not nearest 22; an order nobody made 24; number too high on a Q1 day 2 |
| numbered lines, frequencies | not nearest 18; number too high 4, and 2 on a Q1 day | not nearest 18; number too high 4 |
| VIPER 101 / 102 | 374 in all | 370 in all |

**X beside Y on the same lists (200,208 different pairs, both ways):** they differ on 198. Neither gives another number backwards, ever.

| Kind | pairs | differ |
|---|---|---|
| traffic | 54,031 | 43 |
| in-times | 21,557 | 22 |
| flight numbers | 50,590 | 60 |
| numbered | 54,211 | 23 |
| VIPER | 19,819 | 50 |

Some of them, shortest first (judge each against the rulings, and how likely a scheduler is to type it):
- `TANKER 0630, TANKER, JET` to `TANKER, JET, TANKER 0610, JET`: X 3, no new order (0630 removed, 0610 and JET added); Y 3 with a new order (0630 became 0610, JET added).
- `SQ 322, SQ 0850, ST 0600, ST 0800` to `ST 0600, SQ 322, SQ 0850, ST 0740, ST 0600`: X 3, no new order; Y 3 with a new order.
- `TANKER 0620, HELO 0820, JET 0610, TANKER 0620` to `TANKER 0620 WX, HELO 0820, JET 0610, TANKER 0620, TANKER`: X 2 (0620 became 0620 WX, TANKER added); Y 3 with a new order.
- `TANKER 0630 LOW, JET 0620 LOW` to `JET 0630 LOW, TANKER 0630`: X 2 (JET 0620 LOW became TANKER 0630, TANKER 0630 LOW became JET 0630 LOW); Y 3 (one removed, one changed, one added).
- `ST 0630, ST/VL 0620` to `ST/VL 0630 WX, ST 0640` (in-times): X 2 (ST 0630 became ST/VL 0630 WX, ST/VL 0620 became ST 0640); Y 3 with a new order (ST 0630 became ST 0640, ST/VL 0620 became ST/VL 0630 WX).
- `RU 0820, RU 0600 BRIEF, RU STEP` to `RU 0820, RU, VL 0600 BRIEF, RU 0700 BRIEF` (in-times): X 4 with a new order; Y 3.
- `ST, 2.0950 HELO` to `2.1050 HELO, 2.0950 TANKER`: X 3; Y 2 (the line's number alone taken as the word kept).
- `TANKER 0650, TANKER 0840, JET 0600, TANKER 0650` to `TANKER 0840, TANKER 0650, JET 0700`: X 3 with a new order; Y 3, no new order (JET 0600 removed, JET 0700 added).
- `RU/VIPER 101 0950, VIPER 101 BRIEF` to `VIPER 101, VIPER 102` (in-times): X 2; Y 3.
- `VIPER 102 0850, VIPER 101 0930, VIPER 101 0800` to `VIPER 101 0800 WX, VIPER 101 0930` (in-times): X 2 (0800 removed, VIPER 102 0850 became VIPER 101 0800 WX); Y 3 with a new order (0800 became 0800 WX, VIPER 102 removed).

**The older checks** (the rule before his answers): what each flags is what Q1, Q2 and Q3 ask for, in both. The reader of clocks: both read 621,600 made-up lines alike.

**Speed, 100 lines a list, middle of 12 runs, in ms (a busy PC):**

| Shape | X | Y | today |
|---|---|---|---|
| look-alikes in a new order | 3.7 | 5.5 | 4.7 |
| look-alikes slipped by their gap | 2.5 | 30.3 | 4.2 |
| all reworded in place | 37.7 | 11.4 | 4.4 |
| ten wordings reworded, look-alikes at the foot | 2.4 | 5.8 | 2.2 |
| all the same | 12.4 | 4.5 | 4.5 |
| nothing shared | 38.5 | 16.1 | 20.4 |
| mixed, new order | 5.6 | 10.7 | 5.1 |

**Size:** `listmatch.ts` today 342 lines, X 442, Y 531.
