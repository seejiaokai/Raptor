# The check of the questions, word for word (a fresh Opus, high, 23 Dec 26, chat 554)

It read the host's first draft of three questions; the page as put to him is `2026-12-23-draft-count-step1-questions.md`.

---

**The page is not ready as written.** Every number it gives for today's code is right. But Q1's A, taken as the general rule you gave me, breaks both of his D4313 examples, and Q1 holds two decisions. The rewritten page is in (b).

RUN means run on today's code or by brute force. REASONED means not run. Scripts are in `D:/raptor-work/554/qcheck/`: `page.ts`, `rule.mjs` with `rule-run.mjs`, `wide.ts`, `last.ts`. The project folder was not changed.

# (a) Findings

## 1. His rulings
- **Not already answered:** I found none of the three settled in the nine rows. I did not search the rest of the rulings or the backlog.
- **MUST CHANGE. Q1's tie-break goes against his rulings.** "No new order where one as short does without it" contradicts two things:
  - D4313's rule sentence: match identical wording first, anywhere in the list.
  - D4314's rule sentence: "Traffic line HELO 500 FT 0900H moved and retimed is the same line". Under A it would read "removed, added".
- **MUST CHANGE. "Its two examples still give 3 and 4" is not true of A as a general rule** (see 3).
- **What each A narrows (REASONED):**

| Question | Ruling it touches |
|---|---|
| Q1, reworded line | D4313, "first match identical wording ignoring all clock times" |
| Q1, the slip | D4313 again, for look-alike lines only |
| Q2 | Only agents' readings: D4313's "most alike" and the "in order" borrowed from D3283. D3283 itself (the Traffic window's marks) stands. |
| Q3 | None. It settles what a clock time is under D4313, and D4303 requires his yes because a test's expected value was reversed. |

## 2. The facts (RUN, both ways; every number is the same backwards)

| Example | Today |
|---|---|
| Q1 | 3, worded as the page says |
| The slip | 2, "0900 became 1200" and a new order |
| Q2 | 4, first with first, as the page says |
| Q3 | **3 today.** It was 4 before the fourth round. |

- **MUST CHANGE. Q3 does not say what is built.** A's 3 is already built, and B is the older behaviour.
- **MUST CHANGE. Q3's "HELO 5.540 MHZ keeps its figures" is not true today.** The reader leaves `HELO 5. MHZ`. Two such lines moved together give 3, where it was 4. A needs that mended.
- **MUST CHANGE. "Add row" is the Traffic window's button.** For in-times it is "+ In-time".

## 3. Does Q1's A hold up? Not as a general rule (RUN, brute force)
"Any line may become any" and "same words, or same place" gave the same results on all of these:

| Example | He was told | A as written |
|---|---|---|
| D4313, first | 3: new order, two times | 3, but "VL 06:00 became ST 08:00, RU 07:00 became VL 06:10, ST 08:00 became RU 06:50" |
| D4313, second | **4** | **3**: "VL became ST, RU became BM, ST became HK" |
| D4314, HELO moved and retimed | the same line | "removed, added" |
| D4309 | 2 | 2, right |
| `VL 06:00, RU 07:00` → `RU 05:50, VL 06:10` | 3 by D4313's rule | **2**: "VL became RU" |
| The page's own Q2 | 4: three times, new order | 4, but "TANKER 0600 became HELO" and so on |
| The page's own Q3 | 3: two times, new order | 3, but "1. TANKER became ST" and so on |

**An A that does hold.** Count as built, except where a reworded line kept its place, its time and at least one word. Take that line as the same line if this gives fewer changes. Lines that read the same always stand, and ties stay as built.
- RUN on 24,649 pairs of short traffic lists: it differs from today on 192. Each is exactly one fewer, never more, and each has a reworded line.
- D4313's two, D4309's and both D4314 examples stay as told, and Q1 gives 2.
- Do not brief it as "the shortest explanation". My first narrower version, without the "ties and longer stories stay as built" part, raised the number on 360 pairs.

**The slip is a separate decision.** The version that harms nothing is this: on a tie, no new order where the only lines that passed each other are look-alikes (REASONED).
- Limit (RUN): a slip of two gaps (0900, 1000, 1100 → 1100, 1200, 1300) gives 3 with a new order today. Without the order it would be 4, so it stays.

**Q2's A, nearest time** (totals RUN by script, not built):

| Example | Result |
|---|---|
| The page's own | Right. 30 minutes in total, the clear best. |
| `TANKER 0600, 0610, ST` → `ST, 0710, 0730` | A tie, 150 each. First with first gives the right answer. |
| `SQ 321 0900, SQ 322 1000, ST` → `ST, SQ 322 1010, SQ 355 1100` | **Wrong.** The app reads 321, 322 and 355 as clock times, so it ties at 164 each. First with first says "SQ 321 0900 became SQ 322 1010". |
| 2300, 2350 → 2320, 0010 | Plain minutes pick the crossed pair (1400 against 1440). Measured the short way round the clock it is right (40 against 100). |
| 0600, 0630, 0700 all 40 minutes later, last dragged up | Four ways tie at 120. First with first names it wrongly. |

- For the redesign, not for him: take the pairing that keeps the most figures unchanged first (this fixes SQ 322, REASONED), then the nearest time round the clock, then first with first.
- Ask nearest time only where the list already has a new order. Otherwise it could add one.

**Q3's A, a leftover.** A line that opens with a frequency (`5.540 MHZ HELO`) would still read as line 5 at 05:40. Very rare.

## 4. The words
- **MUST CHANGE:** Q1 asks two things, so I split it. There are now four questions, and none hangs on another.
- **MUST CHANGE:** the title and opening are for agents ("Draft count, step 1", "chat 554", "D4313", "Q6").
- **MUST CHANGE:** "A says" and "B says" read as if a person spoke.
- **Could be better:** the page needs its questions listed at the top, each with its recommendation (D1237).
- **Could be better:** each question should have a picture (D853, D3121). Nothing is on screen yet, so a small Published / Now drawing would do. I made none.
- **Could be better:** "Now and then" and "Rare" are guesses, so I marked them.

# (b) The page, rewritten

# Which line is which: four small questions

Nothing on screen changes yet. This is for the new count of changes on a day ("N pending", "N new") and the list behind it. The app sees only the two lists, Published and Now. It cannot see what was typed or dragged.

1. Words added to a line: is it still that line? **Yes (A)**
2. Look-alike lines slip by exactly the gap between them: say "new order"? **No (A)**
3. Look-alike lines retimed, and one dragged: which became which? **By the nearest time (A)**
4. `1.0900 TANKER`: line 1, at 0900? **Yes (A)**

How often each happens is my guess.

## Q1. You add words to a line. Is it still that line?

**When:** a day is published. The scheduler adds words to an in-time, then adds another in-time for the same formation. Now and then.

**Example.** WX is added to VL's line, then VL 07:30 is added with "+ In-time".
- Published: VL 06:00 · RU 07:00
- Now: VL 06:00 WX · RU 07:00 · VL 07:30

**A (recommended). Yes, if it kept its place and its time: 2 changes.**
"VL 06:00 became VL 06:00 WX" and "VL 07:30 added".

**B. As built now: 3 changes.**
"VL 06:00 became VL 07:30", "VL 06:00 WX added" and "new order", though nobody moved a line.

The examples you have already settled keep their numbers with A.

## Q2. Look-alike lines slip by exactly the gap between them. Should the list say "new order"?

**When:** traffic lines an hour apart all go an hour later. Now and then.

**Example.**
- Published: TANKER 0900 · TANKER 1000 · TANKER 1100
- Now: TANKER 1000 · TANKER 1100 · TANKER 1200

It is 2 changes either way, because TANKER 1000 and TANKER 1100 are on both lists. Only the wording differs.

**A (recommended). No.** "TANKER 0900 removed" and "TANKER 1200 added".

**B. As built now.** "TANKER 0900 became TANKER 1200" and "new order", though nobody moved a line.

A is only for look-alike lines. A HELO line that is retimed and dragged past other lines is still the same line, in a new order. If the lines slip by two gaps, the list still says "new order", because that is the shorter way to say it.

## Q3. Look-alike lines are retimed and one is dragged. Which became which?

**When:** a wave slips, and the scheduler also drags some of its traffic lines. Rare.

**Example.** Everything goes ten minutes later. HELO is dragged to the top, and the last TANKER above the other two.
- Published: TANKER 0600 · TANKER 0700 · TANKER 0800 · HELO
- Now: HELO · TANKER 0810 · TANKER 0610 · TANKER 0710

It is 4 changes either way: three times and one new order. Only the wording differs.

**A (recommended). By the nearest time.** 0600 became 0610, 0700 became 0710, 0800 became 0810.

**B. As built now, first with first.** 0600 became 0810, 0700 became 0610, 0800 became 0710.

If the slip is longer than the gap between the lines, the times may not show which is which. A then goes first with first, and can still name them wrongly.

## Q4. Is `1.0900 TANKER` line 1, at 0900?

**When:** the scheduler numbers the traffic lines and types the time straight after the point, with no space and no H. Rare. With a space or an H it is already read as a time.

**Example.** ST is dragged to the top, and both times go ten minutes later.
- Published: 1.0900 TANKER · 2.1000 HELO · ST
- Now: ST · 1.0910 TANKER · 2.1010 HELO

**A (recommended). Yes, when the number opens the line: 3 changes.**
Two new times and a new order.

**B. No: 4 changes.**
Two lines removed and two added.

The app counted B's way until this week. It now counts A's way, and that needs your yes before it goes live. Either way, a frequency inside a line, such as `HELO 5.540 MHZ`, should not be read as a time. Today it is, and that will be fixed.

**What you do now:** reply "all as recommended", or name the ones you want different, for example "Q2 B".
