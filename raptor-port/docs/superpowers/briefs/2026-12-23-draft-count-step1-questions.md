# Draft count, step 1: three questions for him (chat 554, 23 Dec 26)

Where this shows: once the new count is built, "N pending" and "N new" on a day, and the list of changes behind them. Nothing on screen uses it yet.

## Q1. When two lists can be explained in two ways, which one should the app tell?

**When it happens:** a scheduler changes the words of an in-time line where it stands, and adds another line for the same formation at the foot. Now and then, on a day already published.

**Example.** Tuesday is published. Wave 1's in-times are VL 06:00 and RU 07:00. The scheduler adds WX to VL's line, then uses Add row and types VL 07:30.
Published: VL 06:00 · RU 07:00. Now: VL 06:00 WX · RU 07:00 · VL 07:30.

- **A (recommended). The shortest explanation, and no "new order" where one as short does without it: 2 changes.** "VL 06:00 became VL 06:00 WX" and "VL 07:30 added".
- **B. As built now: 3 changes.** "VL 06:00 became VL 07:30", "VL 06:00 WX added" and "new order", though nobody moved a line.

The same choice settles a wave that slips by exactly the gap between its lines. TANKER 0900, 1000, 1100 all go an hour later: 1000, 1100, 1200. Either way it is 2. A says "TANKER 0900 removed, TANKER 1200 added". B says "TANKER 0900 became TANKER 1200" and "new order". The app sees only the two lists, so it cannot know that all three were retimed.

**What A changes:** your Q6 answer (D4313) stands, and its two examples still give 3 and 4. A is about lists where matching the words first makes the story longer.

## Q2. When look-alike lines are retimed and a line is dragged, which one became which?

**When it happens:** a wave slips, and the scheduler also drags one of its lines. The number is the same whatever you choose; only the wording of the list differs.

**Example.** Traffic TANKER 0600, TANKER 0700, TANKER 0800, HELO. Everything slips ten minutes, HELO is dragged to the top and the last TANKER above the other two.
Now: HELO · TANKER 0810 · TANKER 0610 · TANKER 0710. That is 4 changes: three times and one new order.

- **A (recommended). By the nearest time.** 0600 became 0610, 0700 became 0710, 0800 became 0810.
- **B. As built now, first with first.** 0600 became 0810, 0700 became 0610, 0800 became 0710.

**What A changes:** where the times cannot tell, first with first still holds.

## Q3. Is `1.0900 TANKER` line number 1 with a time of 0900?

**When it happens:** a scheduler numbers the traffic lines and types the time straight after the point, with no space and no H. Rare.

**Example.** `1.0900 TANKER`, `2.1000 HELO`, `ST`. ST is dragged to the top and both times go ten minutes later.

- **A (recommended). Yes, but only when the number opens the line: 3 changes.** Two new times and a new order. `HELO 5.540 MHZ` keeps its figures as a frequency.
- **B. No: 4 changes.** Two lines removed and two added.
