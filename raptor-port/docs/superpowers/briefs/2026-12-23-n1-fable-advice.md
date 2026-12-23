**N1: my opinion, from a fresh Fable (chat 538, 23 Dec 26)**

Everything marked "ran" went through the app's own time reader from today's build (`D:/raptor-work/538/slip/combo.mjs`). The wave had VL (take-off 12:40) and RU (take-off 13:40). Nothing in the project was changed.

## (a) Examples we missed that matter, worst first

The harm is wider than "a number in the wrong place". Any row about RU that has no readable time joins VL's line, and RU is then in at VL's time under a bold 09:00.

1. **No number at all, typed under `VL IN TIME 0900` in one box** (all ran, all give RU 09:00, no note):
   - `RU IN TIME TBC`
   - `RU IN TIME` (left half finished)
   - `RU IN TIME TEN`
   - `RU IN TIME O900` (letter O for zero)
   - `RU IN TIME T-3`
   - Choices A and D both rest on "has a number", so all four choices leave the first three as they are. For `O900` and `T-3` it depends on how "a number" is built.
2. **The slip typed first, VL's line under it** (ran): `10 RU IN TIME` over `VL IN TIME 0900` becomes one line and RU is in at 09:00. A and D say "never joins the line above". Here it joins the line below.
3. **Under a whole-wave line** (ran): `IN TIME 0900` over `10 RU IN TIME` becomes one line that names RU. RU is in at 09:00 and VL loses its in-time altogether.
4. **No words IN TIME** (ran): `RU 10`, `RU I/T 10` or `RU IN TIMR 10` (a typo) under VL's line all give RU 09:00. No choice catches these, because all key on the words IN TIME.
5. **A number is there but not where the built notes look** (ran, each gives RU 09:00 under VL's line; alone, each is plain with no note):
   - `RU IN TIME 10 00`, `10,00`, `10-00`, `10/00`, `10;00`
   - `RU IN TIME 10 AM`, `10AM`, `NLT 10`, `10 HRS`
   - `RU IN TIME 10000` (one zero too many)
   - `RU IN TIME 231000H` (date and time together)
   - D gives these no note, since the number is not first. B does.
6. **In boxes of their own, with a whole-wave line present** (ran): `IN TIME 0900` and, separately, `10 RU IN TIME` or `RU IN TIME TBC`. RU quietly takes the wave's 09:00, with no note. Only `RU IN TIME 10` gets one today.
7. **A wrong time taken, but bold so it can be seen** (ran, no note on any):
   - `VL IN TIME 0900 RU IN TIME 1000` on one line (a paste with no line break): RU is in at 09:00, and 1000 is plain. This is his "one time to a line" ruling (D501) working as ruled, but it is the same harm.
   - `VL IN TIME 0800 CHANGED TO 0900` gives 08:00.
   - `[23/12/26, 09:15] OPS: VL IN TIME 0940` (WhatsApp's own stamp) gives 09:15.
   - `QNH 1013 VL IN TIME 0900` gives 10:13, and `BRIEF RM 101 …` gives 01:01.
   - `RU IN TIME 100` (stopped one figure short) gives 01:00.
   - `RU IN TIME 1 000` gives midnight.

The ready-made line with its time edited badly behaves as the host's table shows. `10H: FIRST WAVE RU IN TIME + WX/NOTAMS` and `10 FIRST WAVE RU…` under VL's line both join it (ran).

## (b) What I recommend: two rules, neither about numbers

**Rule 1, joining.** A row never joins another when that would put two IN TIMEs, or two different formations, in one line. Everything else joins as he ruled.

**Rule 2, the note.** A line that says IN TIME and has no time the app can read gets the red note, whatever else is in it. This is B without "has a number". The one exception is `RALLY AFTER IN TIME`, which he already ruled gets no note.

Why:
- **Rule 1 stops the real harm** in cases 1 to 5, in either order, with or without a number. A and D stop only part of it.
- **Bold cannot do the whole job.** It tells him which number was taken. A line like `RU IN TIME SAME AS VL` or `RU IN TIME TBC` has no number that could look un-bold, so nothing shows the app took no time.
- **One rule ends the pattern list.** His question was whether we must keep building red notes for every scenario. Chasing patterns never ends, as case 5 shows. The half-typed time and the bare hour become plain cases of rule 2.
- **False alarms should be rare.** "+ In-time" always puts a time in, so a timeless IN TIME line is one somebody made by hand.

I ran a rough model of both rules laid over the app's reader. His rulings' own examples came out unchanged: `VL IN TIME` over `0900`, `0900` over `VL IN TIME`, `BRIEF 1020`, the four-row case, `WAVE 2: VL IN TIME` over `0900`, `+ WX/NOTAMS` on the row below, `VL/RU IN TIME` over `0900`. Every slip in cases 1 to 5 came out as RU's own line. The model is mine, not a build.

What it costs:
- **Honest lines that get the note until a time is typed:** `RU IN TIME TBC`, `RU IN TIME SAME AS VL`, `RU IN TIME + 2 SHIPS`. For "same as VL" the note is true, because the app cannot do that. He would type `VL/RU IN TIME 0900`.
- **Two things that work today by luck stop working:**
  - `VL IN TIME 0900` over `SAME FOR RU` or `WITH RU CREW`: today RU gets 09:00. It would get none, and no note, since the row does not say IN TIME.
  - `VL IN TIME` over `RU IN TIME` over `0900`: today both are in at 09:00. It would be RU only, with the note on VL's row.
- **Rulings it touches:**
  - It narrows D4318's "a line with no time joins the one beside it".
  - It removes D4409's known limit (`RU IN TIME 10 WX`).
  - It folds D4405 and D4409 into rule 2.
  - It must leave D2022 (no note for "rally after in-time") standing.

If he wants no more red notes at all, rule 1 alone is still better than A. It is one sentence, it needs no number, and it covers both orders.

## (c) Where it would still fail

- A row with no IN TIME words in a box of its own (`RU 10`): plain, no note. His "not bold" reading is the only sign.
- Everything in case 7: a readable but wrong time is taken, and bold is the only sign. The one-line paste with two formations and two times is the one I would put to him separately.
- A typo that is still a real time (1900 for 0900). Nothing can catch that.
- In separate boxes, RU still takes a whole-wave time when its own line cannot be read. Rule 2 at least puts the note on it.

## (d) Not checked

- Nothing on screen: no browser, no bold seen, no note seen under a wave. All results are from the reader alone.
- Whether a 00:00 or 01:00 in-time raises some other warning, such as a long day.
- Published days, amendments, Undo, the Scheduler Board against Edit Schedule.
- Three formations, a formation whose callsign is a common word, and standby waves.
- How A, B and D would behave: I worked that out from their wording in the brief.
- Whether any existing test expects today's joins in the two "works by luck" cases.

Scratch files, the only ones made: `D:/raptor-work/538/fable-n1/t1.mjs` (the lines tried) and `D:/raptor-work/538/fable-n1/t2.mjs` (the model of the two rules).