<!-- [INTIME-ONE-RULE]: a fresh Opus, blind, 24 Dec 26, on commit 30bceba3b0; its lines were run by the host (the evidence sheet, The reads) -->
# Blind read E of the new reading rule, commit 30bceba3b0

## Verdict on the design
**The shape is right. The way it chooses is wrong as it stands, so I would not ship it yet.**

**Right:**
- Every time has words of its own, one door reads the line, and a row is cut only where each part still reads the same.
- It beats the old reader on my own lines: 207 of 243 right against 167. All 1,175 lines I could take from the project's own list file read right.

**Wrong:** the one table counts untidiness and has no notion of the safe side.
- A way that puts a man in later wins by 1 to 3 points, and nothing is said.
- I forced every other way of sharing on 60 silently-late lines. In **40 of them a way with a man in earlier stood 3 points away or less** (0: 2, 1: 5, 2: 15, 3: 18). In 11 no earlier way exists at all.
- On lines read right, such a near way exists in only **56 of 1,305 (4%)**.
- So "too close to tell" is a usable signal. The design brief says it "did not find a use" for one. This is the use: a red note, or the earlier time, when an earlier way is within 3 points.
- The left-over note of section 15 point 5 would not catch finding 1. There the 09:00 is used, for the wrong people.

My late lines come from a few families I hunted on purpose, so 40 of 60 is no population figure. The 4% is broader.

**Second weakness:** the closed word lists (`IDLE`, `SMALL`, `ABOUT`). A word outside them changes who is in, silently (findings 3 and 6).

## Findings, worst first
VL takes off 12:40, RU 13:40. None of these has a red note unless I say so. Line numbers are the commit's `intimeread.ts`.

**1. HIGH, worse than before: an IN TIME loses its own formation to a later remark.**
- `IN TIME 0900 VL SIM 1020` gives VL 10:20 and RU 09:00. It should be VL 09:00, as before this build.
- The same happens with `IN TIME 0900 VL WX BY 0930` (09:30), `0900H IN TIME VL + WX/NOTAMS BY 0930H` (09:30), `REPORT 0900 VL SIM 1020`, `IN TIME 0900 VL SET UP BY 0930, IN TIME 1000 RU` (VL 09:30), and `IN TIME 0900 SIM 1000 VL` (10:00).
- Of 30 such lines, 22 are late now (2 of those with the order warning up). One was before.
- It goes against D4445 (the time beside IN TIME counts) and D4444 (cut only where each has its own in-time).
- Cause: `FAULTS` (355) and `part` (456). "SIM 1020" alone costs `remark` 2 and the name's side costs `turned` 1. Handing VL over costs nothing.
- Cure tried on a copy: 4 points where a name beside a time that says IN TIME is given to a later time that says nothing of itself. Silently late falls from 22 to 14, and all 1,175 held lines still read right. The rest have the comma or the remark first (`VL, SIM 1020`, `SIM 1000 VL`) and need the same rule there.
- No test has it: no made-up form puts a second, plain-word time after `IN TIME t f`.

**2. HIGH: the in-time first, the formation last, written twice.**
- `IN TIME 0900 BRIEF 1020 VL, IN TIME 1000 BRIEF 1120 RU` gives both 10:00. VL is an hour late.
- The same with `;`, `.` or no mark, with STEP or T/O for BRIEF, with REPORT or IN, and with `(VL)`. Typed as two rows it is right.
- Mostly old, but `0900 IN TIME 1020 BRIEF VL. 1000 IN TIME 1120 BRIEF RU.` gave both 09:00 before and gives both 10:00 now.
- Cause: `heads` (544) hands the next unnamed IN TIME to whoever the last brief named, though that brief already followed an in-time of its own.
- Cure: `heads` must skip a brief that follows an unnamed in-time, and that in-time takes the brief's name. My quick version broke 10 held lines (`VL T/O 1240 IN 0900, RU T/O 1340 IN 1000` is the shape to protect), so it needs proper work.

**3. HIGH, unchanged from before: everyone, named after one formation, is lost.**
- `VL IN TIME 0830, ALL IN TIME 0900` leaves RU with no in-time, so the app falls back to 3 hours before take-off, 10:40.
- The same with `0830 VL, 0900 ALL`, `VL 0830, EVERYONE 0900`, `VL IN TIME 0830, WAVE IN TIME 0900`, `VL IN TIME 0830. IN TIME 0900.` and `0830H: VL WX/NOTAMS, 0900H: ALL IN TIME, 1020H: MASS BRIEF`. The other order (`ALL 0900, VL 0830`) is right.
- `WX BRIEF 0830, ALL 0900` puts nobody in.
- Of 24 such lines, 21 are lost and 2 late.
- Cause: ALL and EVERYONE are only small words, so the time goes to whoever was spoken of last (`pieceOut`, 565).
- Cure tried: ALL, EVERYONE and EVERYBODY work as OTHERS does, and an unnamed IN TIME after a named one starts its own piece. 18 of 24 then read right. One held line breaks (`ALL BRIEF 1020. VL 0900. RU 0930.`), and WAVE is still to add.

**4. HIGH, worse than before: a brief's time taken as the in-time, and the note gone.**
- `VL IN TIME 1 HR BEFORE 1020 BRIEF` puts VL in at 10:20. It had the red note before.
- The same with `IN TIME 1HR PRIOR 1020H BRIEF` (everyone), `VL IN TIME BY 1020 BRIEF`, `VL IN TIME TBC, 1020 MASS BRIEF, RU IN TIME 1000`, `RU IN TIME LATER 1020H MASS BRIEF`, and `VL IN TIME 1 HR BEFORE 1240 T/O` (12:40, order warning up).
- It breaks D4458's bold words: a time beside BRIEF is passed over, and IN TIME with no other time gets the note.
- Cause: line 448 parts IN TIME from the brief's time only at a stop, never at words between.
- Cure tried: part there too where a word, a `+`, FOR, BY, TO or TBC stands between. It mends 14 of the 18 lines and costs no held line. **Ready to take.**

**5. HIGH, unchanged: `0900 BRIEF 1020 VL` puts VL in at 10:20.**
- `0900 BRIEF 1020 VL, 1000 BRIEF 1120 RU` puts both at 10:20. `0900 BRIEF 1020 STEP 1155 VL` gives 11:55 (order warning up).
- Cause: `beside` (465) is waived whenever anything stands after the next time.
- Cure: waive it only where another brief's word follows, or where the next time is earlier (`1020 BRIEF 0900 VL`). Not tried. The widened test excuse hides this one (see Tests).

**6. MEDIUM-HIGH, partly worse: a brief or take-off only talked of, in words not on the list.**
- `0900 VL T/O NO CHANGE 1000 RU` puts nobody in. Before, both were at 09:00. So do `T/O ON TIME`, `BRIEF POSTPONED`, `BRIEF VIA ZOOM` and `0900 VL DRAW BRIEF BOARD, 1000 RU`.
- `0900 VL BRIEF CANX`, `VL 0900 STEP LATER`, `VL 0900 T/O SAME, RU 1000 T/O SAME` and `0900 VL PREPS BRIEF` put nobody in, as before.
- Section 15 point 4 mended only the AS PLANNED wording. Cause: `IDLE` (154) and `ABOUT`.
- Cure: where such a line leaves a named formation out and the brief's word has another word after it, give the note, rather than growing the list.

**7. MEDIUM: a take-off or a dash beside the in-time.**
- `VL (T/O 1240) 0900, RU (T/O 1340) 1000` gives VL none and RU 09:00 (nobody in before).
- `VL 0900 - 1240 T/O` and `VL 0900 - 1020 BRIEF - 1155 STEP` give VL none, as before: the dash makes one stretch and the brief takes it all (241).
- `VL 0900/1020 BRIEF` gives VL none. **It was right before.**
- Cure: a stretch whose last time has a brief's word straight after it gives only that last time away.

**8. MEDIUM, worse, but noted: `VL (4) IN TIME 0900 - RU (4) IN TIME 1000`.**
- VL gets the note and no in-time, RU 09:00. Both were right before. The same with `VL (4) 0900 RU (2) 1000` and `VL 1-4 0900 RU 1-2 1000`. VL alone is right.
- Cause: `LATE` (170) takes the 4 for a try at a time.
- Cure tried: a figure in brackets straight after a name is a count. It mends the bracketed ones, no held line lost. **Ready to take.**

**9. LOW-MEDIUM, unchanged:**
- `RU 1000/0900 VL` gives both 10:00.
- `IN TIME FOR 1020 BRIEF IS 0900` gives 10:20.
- `VL REPORT TO BLDG 1010 AT 0900` gives 10:10: `NUMBERED` (63) knows three figures only.
- `VL MSN 1021 0900` gives 10:21 (order warning up).

**10. LOW, new: `IN 0900 B 1020 S 1155 T 1240 VL; IN 1000 …`** gives VL 12:40 (09:00 before). The order warning shows.

## My lines
243, written with their answers before any was run, though after I had read the code, so they are harsher than a hidden set.

| | right | noted | early | extra man in | later | lost |
|---|---|---|---|---|---|---|
| 152 everyday | 141 | 1 | 2 | 0 | 1 | 7 |
| 91 odd | 66 | 2 | 5 | 3 | 7 (2 with the order warning) | 8 |
| all, now | 207 | 3 | 7 | 3 | 8 | 15 |
| all, before | 167 | 5 | 30 | 2 | 18 | 21 |

**Every miss**
- **Everyday, noted:** `VL (4) 0900 RU (2) 1000`.
- **Everyday, late:** `IN TIME 0900 BRIEF 1020 VL; IN TIME 1000 BRIEF 1120 RU`.
- **Everyday, lost:** `VL (T/O 1240) 0900, RU (T/O 1340) 1000`; `VL 0900 - 1240 T/O`; `VL 0900 - 1020 BRIEF - 1155 STEP`; `0830 VL WX, 0900 ALL, 1000 MASS BRIEF`; `0900 VL BRIEF CANX`; `0900 VL PREPS BRIEF`; `VL 0900 PRINT BRIEF PACKS`.
- **Everyday, early:** `0900 VL 1000 RU T/O NO CHANGE`; `VL 0900, BRIEF AFTER RU ARRIVES 1000`.
- **Odd, late:** `IN TIME FOR 1020 BRIEF IS 0900`; `IN TIME FOR 1020 BRIEF: VL 0900`; `RU 1000/0900 VL`; `VL MSN 1021 0900`; `VL REPORT TO BLDG 1010 AT 0900`; `VL IN TIME AT BLDG 1010 0900`; the `IN 0900 B 1020 S 1155 T 1240 VL; …` line.
- **Odd, lost:** `VL 0900 STEP TOGETHER WITH RU`; `0900 VL T/O NO CHANGE 1000 RU`; `0900 VL T/O ON TIME 1000 RU`; `VL 0900 T/O SAME, RU 1000 T/O SAME`; `VL 0900 STEP LATER`; `0900 VL DRAW BRIEF BOARD, 1000 RU`; `0900 VL COLLECT STEP KIT`; `MASS BRIEF 0800 FOR VL. RU 1000.` (VL off 09:00; this one was noted before).
- **Odd, extra man in:** `VL IN TIME 1 HR BEFORE 1020 BRIEF`; `VL IN TIME 1HR PRIOR TO 1020 BRIEF, RU IN TIME 1000`; `VL TO BRIEF RU AT 1000, IN TIME 0900`.
- **Odd, early:** `VL 0900/1000 RU`; `0900 VL 1000 RU BRIEF TOGETHER`; `0900 VL 1000 RU MASS BRIEF BLDG 12`; `VL RU TG 0900 1000 1030`; `1000 RU TG VL 0900`.
- **Odd, noted:** `VL IN TIME 30 MIN BEFORE RU 1000` (RU loses his 10:00 too); `VL TOT 1310 IN 0900`.

A few wants are arguable, such as `COLLECT STEP KIT`. The families in findings 1 to 5 are not.

After that I ran 175 follow-up lines on those families, and 12,000 made-up ones weighted toward the awkward forms. The made-up ones: 8,811 right (7,179 before), 1,894 late (1,860 before), 219 lost (1,011 before). No right line had a needless note.

## What rests on it
- **Fold, cut, join, bold, sort, notes:** the harness's properties run on the commit, 9,000 lines (1,266 cuts, 1,954 joins), no failure.
- **Crew rest, the long day, bands, OIL, sort, "+ In-time", bold:** all go through the one reader. I found no caller that takes a time by hand.
- **Stored and published lines:** a line is read afresh wherever it is shown or counted, so a published day's report time, crew rest and OIL can move with no amendment and no pending mark, because the marks compare words. The only sign is the bold time. Of the held lines, 124 now read later with no note and 44 lose a time. All of those match their wanted answers. The demo's own lines are the plain `0940H: … VL IN TIME` form; I read them through, not run.

## Tests
- **The changed answers in `intimerule.test.ts`** each match D4444, D4445 or D4458. Not weakened.
- **`intimesplit.test.tsx`, "one bold time or none":** not materially weakened. It still ties the bold to the reader, and two bolds pass only as the wave's and VL's own. It never has RU in it, before or now.
- **The excuse after BRIEF, STEP or T/O: weakened.** It skips 389 of 1,881 cases, where the old one skipped 10. Only 29 need it. With no name between, any letter or figure after the time excuses it, so even `0900 BRIEF 1020 STEP 1155` is never asked. Four of the 29 are real faults of finding 5's kind, such as `09:00 AND MASS BRIEF 1000 AT VL`. **Cure:** excuse only where the time after the word is earlier than the one before it, and list any slips by name.

## The cache and speed
- **No stale reading found.** The key is the text plus the callsigns in order. I changed the callsigns, reordered them, emptied them and put them back, and each read right. Callers get copies.
- **Speed is fine for real lines.** Eight formations on one line take 14 ms on first reading. The worst I made, 406 letters with 8 names mixed three times and commas, takes 1.05 s (5 ms before), and would cost that at each keystroke. A pasted page of 8 names takes 1.3 s. Low; a cap on names times times would end it.

## Tidiness (filed, not findings)
1. `shareOne` holds the table's use, the exceptions and the search in one body. Could the exceptions sit beside the table?
2. Five word lists decide who is in. Could they be one table of word and meaning?
3. `EXCEPT` and `LESS` stand in both `SMALL` and `EXCEPT`. Are both needed?

## Not checked
- The app, any screen, the project's test suite, the build and the type check.
- The 8-hour note beyond what my lines touched, and the rally box together with these lines.
- A formation cancelled or renamed in the running app.
- The mends made in the working copy while I read: I judged the commit from my own copy of it.
- The cures were tried on copies against the lists only. Findings 5, 6, 7 and 9 have no tried cure.

Everything is in `D:/raptor-work/567/read-e/`: `lines.txt`, `probe1.txt` to `probe3.txt`, `my.ts` (the scorer), `ways.ts` (how close the ways are), `mkcure.mjs` (the cures), `excuse.ts`, `fz.ts`, `speed.ts`. Nothing in the project was changed.
