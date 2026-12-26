<!-- The mend, seat 1, a fresh Fable (high), 24 Dec 26, word for word. -->

SEAT 1 REPORT — [DRAFT-COUNT-HANDOVER] step 1, the mend after the blind reads

Model: Fable 5.2 (claude-fable-5-2), a fresh reader. Copy: D:/raptor-work/566/fixread-seat1, an export of 0dd0e87a12 (the copy's own git shows one commit, "copy"). Brief's first heading: "# Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend after the blind reads (chat 566, 24 Dec 26)"; last heading: "## Your copy". Withheld things: none read. I saw HANDOFF.md by name in the root listing and the other file names in the design-v6 folder, and opened none of them. Finished about 05:08 by the clock.

Changed no existing file (git status shows only my zz-* files and scratch-seat1).

=====================================================================
F1 TO F6
=====================================================================
F1 — FIXED. VL/RU changing times is 3 written bare, "VL IN TIME 06:00" and in the app's full wording; HELO 500 FT / TANKER 5000 FT exchanged is 3; two "1 X … / D15HOH / FL240 / …" lines exchanged is 3. His Q1 stays 2 in bare, short, full (with the word WX too) and on an app-worded traffic line. Both ways each. One corner of it is finding 1.
F2 — FIXED for lists of a real size. Seven in-times given a word + one typed again: 8; my own "7 of 8 different lines given a word and each typed again": 14; ALL lines of an 8 to 40 line list given a word with 1 to 6 typed again: right in all 96 runs, a few ms. The new limit takes its place on long lists: finding 2.
F3 — FIXED. 4, both ways, in the bare and an app wording. On 3,052 random days where Q2 decided, the number equalled my own count wherever I had one (1,342) and every line named was a line of its list.
F4 — FIXED. "TANKER 0900 became TANKER 0930", both ways, also with H and heights. Number unchanged (3).
F5 — FIXED BUT BROKE SOMETHING ELSE. Speed: the 61-line case takes 47 ms (best of three, quiet machine; 75–125 ms on a first cold run). But see finding 2: the answer in that very case is 73 with a new order nobody made (72 by hand), and its neighbour, six wordings of ten lines, went from 66 (right, before the patch) to 67 with a new order.
F6 — STILL BROKEN IN ONE CORNER. Tests in the app's wording now exist and pass. But the same edit does not count the same in every wording when the word typed is one the app's wording already carries (WX, NOTAMS, FIRST, WAVE, IN, TIME): finding 1. The new wordings test never types such a word (its remarks are HOLD, STEP, LATE).
Untouched files: the patch names only count.ts, listmatch.ts, units.ts and four test files; reporting.ts, lineup.ts, trafficmarks.ts, canonical.ts are not in it, and the units.ts hunk is the two lines of the call in waveLines.

=====================================================================
FINDINGS, WORST FIRST
=====================================================================

1. A word CHANGED passes as "only taken off" when the new word is already on the line — so the app's own wording counts differently from the bare one. (Ran it; failing test; sure.)
Earlier: "0830H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD", "0900H: FIRST WAVE VL IN TIME + WX/NOTAMS"
Later:   "0830H: FIRST WAVE RU IN TIME + WX/NOTAMS WX", "0900H: FIRST WAVE VL IN TIME + WX/NOTAMS", "0930H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD"
Gives 2, no new order: "…HOLD became …WX" and "0930 … HOLD added". Backwards 2.
Asked: 3 — the HOLD line became the 0930 HOLD line, the WX line added, new order. That is what the same edit gives written "RU 08:30 HOLD | VL 09:00" (3) and "RU IN TIME 0830 HOLD | …" (3), what the brief lists as settled ("a word CHANGED where a line stands while the old line is typed again elsewhere is 3"), and D4470's open reading.
Same class: "0600H: FIRST WAVE VL IN TIME + WX/NOTAMS" made "0600H: FIRST WAVE IN TIME + WX/NOTAMS WX" with VL typed again at 0730: 2 in full, 3 bare and short. Traffic: "1 X G550 / D15HOH / FL240 / 1300H - 1715H TEXACO" with TEXACO changed to G550 and the old line typed again: 2; changed to SHELL: 3.
Before the patch this day was 2 in every wording; the patch made the wordings part.
Cause: listmatch.ts, sameLines — `spoken` makes a Set and `within` asks only whether each word is there, so a word typed a second time is not a word added. count.ts (`worded`, `inside`) does the same, so the tests' own count agrees with the code (past miss 13).
Exact fix: count words copy by copy — `spoken` returns the list, `within = (x, y) => !without(few, many).length` (few the shorter). Tried in zz-fix-listmatch.ts: my tests pass; his Q1 with WX in the full wording stays 2; units-match 496, units-wordings 2 and units-count 11 pass against it; on 62,566 random pairs the wordings no longer differ. Do the same in count.ts and put WX among the wordings test's remarks.
Would a scheduler type it: seldom. It needs a word changed to one the line already says AND the old line typed again. But WX is the word of his own Q1 and stands in every in-time the app fills in. The cost is one fewer change and no new order — which is the other answer he is being asked about.

2. The room of 20,000 places bites where the page says it does not, and once where the old limit did not. (Ran it; hand-made sizes only; sure.)
a) Six wordings of ten lines (60 lines + BUS), every line given HOLD, the first of each wording typed again 700 minutes later below BUS: before the patch 66 (right); now 67 with a new order, six lines said retimed that were given a word. Needs 27,683 places.
b) F5's own day (twelve wordings of five): 73 with a new order, 72 by hand — as before the patch. The patch's test pins `toHaveLength(73)` under a title that speaks only of time, so nobody reading it learns that 73 holds a new order nobody made. Its time bound is 1000 ms, not "well under a tenth".
c) Rule page and the PLACES comment: "a hundred lines ALL given a word, one typed again: 19,800 (still asked)". With the FIRST line typed again at the foot it needs 20,402: not asked, and it says 200 with no new order (101 by hand: one "became", 100 added, 99 removed). 99 lines leaves exactly 0 room. With the last line typed again it is right. So above the limit Q1 can cost double, not "more lines and perhaps a new order".
d) A list of a real length: ten wordings of two lines (21 lines), all given a word, one of each typed again: 31 with a new order, 30 by hand (23,431 places; the same before the patch). Eleven of 30 different lines given a word and each typed again: 23 with a new order, 22 by hand (the page measured eleven on a list of eleven only).
Cause: listmatch.ts, sameLines — `room`/PLACES, counted for every state reached and shared by Q1 and Q2.
Fix: no single exact one. (i) Correct the page and the comment: 99 lines, and say which line; say the cost can be double. (ii) Say in the F5 test that 73 includes a new order, and pin the 6×10 neighbour. (iii) If wanted, a larger room: 30,000 would cover a, c and d at about 0.1–0.2 s cold for those lists (measured with a copy at 5,000,000); the twelve-by-five case needs about 500,000 places and 1.5 s, so it stays the tests'. Not chosen for you.
Would a scheduler type it: no — 60 to 100 lines in one list, or ten lines each retyped.

No other finding. Nothing unexplained between old and new.

=====================================================================
THERE BEFORE THE PATCH, NOT WORSENED (one line each)
=====================================================================
- VIPER 101 / VIPER 102 (and SQ 321 / SQ 322): the line reader takes a three- or four-figure callsign number for a clock time, so the two are look-alikes. Changing their times is 2, where VL/RU is 3; and the formation test is refused: "07:30 | VIPER 101 09:00 HOLD | FL 09:00 WX | RU 07:00 WX HOLD" made "RU 06:00 WX HOLD | VL 07:30 HOLD | VIPER 101 08:30 | VIPER 102 07:30 | FT 07:00 WX" says 8 and no new order where the row's words give 6 with one. The rule page's "a callsign's number counts as a word" holds for VIPER 1, not VIPER 101; the patch's test uses VIPER 1 and VIPER 2. Old code the same. A scheduler would type this.
- The page's limit (b), rule 3 asked once: met 8 times in about 129,000 in-time pairs, both ways round (code 3 where asking again gives 4 with a new order; code 4 where asking again gives 3), in the numbered and full wordings. Old the same.
- His Q1 beside a slip on one list: "TANKER 0900 | 1000 | 1100 | HELO 1200" made "TANKER 1000 | 1100 | 1200 | HELO 1200 WX | HELO 1300" is 4, the right number, but says "HELO 1200 became HELO 1300, HELO 1200 WX added". Old the same.
- design.md §2.2a point 7 still says "a line given other words"; the rule page's narrower reading wins, as the brief says.

=====================================================================
WHAT I CHECKED AND FOUND SOUND
=====================================================================
- The twelve named test files, one to a command: all pass (units 120, units-match 496, units-count 11, units-wordings 2, listmatch 17, pendunits 22, trafficmarks 45, intimes 206, intimes-order 11, canonical 6, canonical.wire 4, inputcount 66).
- My own count (scratch-seat1/oracle.ts): written from D4470, D4471 and the rule page, every way of saying which line is which tried, sharing no code with count.ts. Beside unitsOf, both ways, on lists of 1 to 6 lines in the wordings bare, "IN TIME", the app's full wording, "1 X … / D15HOH / … 0900H - 1315H", "500 FT 0900H", "123.450 MHZ" and numbered lines, with formations FL, FT, VIPER 101, VIPER 102:
  traffic: 74,597 different pairs — the number equals mine on every one;
  in-times: 129,417 different pairs — it differs on 108 runs, all of the two "there before" classes above (old code gave the same wherever I recorded it), plus 50 wording differences, all finding 1. Without numbered callsigns and without the word WX: none at all.
- Longer lists, 6 to 13 lines, 126,000 different pairs: old beside new, every named line a line of its list, the wordings against each other, both ways. No fault.
- Both ways: the number never differed, on any run.
- Old against new, whole lines, by kind (runs, both ways): F1 number up 17,846; F1 number down 584 (a line that is only a time given words, as the page's table says); F1 lines only 102; F4 lines only 440; unexplained 0. F2 and F3 kinds did not arise on random days; they show on the tests' own days (10 and 2) and by hand.
- Crew, notes, Ground and every other kind: every call the four counter test files make (209,787 calls, 45,094 of them with lines that are no wave line) run through the code as it was and as it is: every line that is not a wave's line is the same, whole and in order. 903 calls differ in wave lines only, all of kinds F1 to F4. No stored entry lost: 305,686 wave-list entries each have a line, and no call had entries and no lines. By reading too: notes call pairLines without places, where the new `whole` changes nothing; `match`, `pairOff`, `replaced` are untouched.
- Past misses 1 to 13: boxes checked whole against the two lists on every run (a wave line carries one box, and item, jump and keys are the list's, so two lines cannot swap them); 2, 3, 9 by the dense lists of copies and look-alikes; 5 above; 7 is finding 2; 8 by the wordings; 10 is finding 2a; 11 above; 12 by hand on F3, F4 and the tie cases; 6 and 13 are finding 1.

=====================================================================
NOT DONE
=====================================================================
- Read only the rows D4470, D4471, D4309, D4210, D3283, D3336 and design.md §2.2a; the other rows named, the rest of §2 and build-plan §Step 1 were not opened.
- Lists over 6 lines have no count of my own beside them.
- Crew, notes and Ground rest on the tests' own days; I made no random days of my own for them.
- The first 68 in-time differences were not marked old/new (the 12 I opened were all VIPER); the later 40 were, all "old the same".
- Finding 2a is shown by a run beside the old code, not written as a test.

=====================================================================
TIDINESS, CHANGED LINES ONLY
=====================================================================
- `whole` means two things in sameLines: the Ask's "may the way end here" and the returned "these are every line that stood".
- `room` is changed inside `walk` and read by the next walk: whether Q2 is asked hangs on what Q1 used, visible only in the comment above PLACES.
- Q3: `Math.max(old.length, live.length) ** 3 + 1` and `PLACE = size ** 3 + 1` are one formula under two names.
- pairLines: `changed.filter(differs)` filters a second time when `whole` is false.
- The line "// READING D4470: …" stands alone above the Q1 comment and reads as a stray note.
- count.ts: `inside`/`worded` repeat `within`/`spoken`, and `worded` there is not the `worded` of units.ts.

=====================================================================
FILES LEFT (all throwaway)
=====================================================================
D:/raptor-work/566/fixread-seat1/scratch-seat1/ — notes.txt; oracle.ts (my count); run1.ts (random days); hand.ts with cases1.json and cases2.json; big.ts, big2.ts and handbig.ts with cases3.json (long lists); result files r-*.json, x-*.json, both-*.json, *.out, *.log.
D:/raptor-work/566/fixread-seat1/raptor-port/src/engine/zz-seat1-findings.test.ts — the findings as tests: 4 fail on the real code (full-wording WX, traffic G550, 100 lines, VIPER 101/102).
Same folder: zz-old-*.ts (the three files as before the patch), zz-new-*.ts (as now, saying which rule decided), zz-fix-*.ts and zz-fixed-*.test.ts (the mend of finding 1), zz-big-*.ts (limit 5,000,000), zz-both.ts and zz-both-*.test.ts (old beside new on the tests' own days; in those copies one test times out and two likeness counters read double, because both codes run).
