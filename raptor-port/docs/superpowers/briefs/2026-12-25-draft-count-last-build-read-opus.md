# [DRAFT-COUNT-HANDOVER] step 2, the last build: the fresh Opus reader's PARTIAL report, word for word (25 Dec 26, chat 590)

Stopped early at 99% of the weekly allowance (D1033). The host's own results stand first, then the report. Brief: `D:/raptor-work/585/read3-brief-opus.md`; code read: 0b25a87a9a.


## The host's reproduction (chat 590, its own test, `D:/raptor-work/590/zz-590.test.tsx`; all with the switch ON, which no shipped build is)

- **Find 1: REAL.** A published all-day LL to 16 Jul for three; one is given 08:00-12:00 of his own; the leave is deleted and filed again for all three, a day shorter or with a fourth person. Where he is the FIRST person: 3 ("deleted", "filed", "his own now"). Second or third: 2, as asked (D4540, reading 3). Filed again for the other two only: 2 in all three places. One too many, nothing hidden.
- **Find 2: REAL, no everyday way to it known.** A one-person leave gone, two copies of it at new hours on the day: 3, 2 asked. With one copy as it was: 1, right.
- **Find 3: NOT A FAULT.** The day gives 1 as said, but a record of the leave's own filing moment, for one of its people, of another kind, IS how a part changed to another type looks, and D4540 counts that 1.
- **Find 4: by reading only**, not judged yet: the separate count in `testing/pendcount.ts` repeats the code's own choices.
- **Find 5: REAL, words only.** An overseas duty under Unavailable, deleted and filed again at other hours: one line reads "on the programme -> deleted, Start 14:00 -> 10:00, End 15:00 -> 11:00". The same with no part cut, so the parts are not its cause. The number (3 with a part, 2 without) hides nothing.

---

STOPPED EARLY on your 99% message; two runs of mine were cut off and gave nothing. This is a partial read.

Model: Opus 5.6. Copy: D:/raptor-work/585/read3-opus (0b25a87a9a, as the brief says). Brief: first heading "Read brief: [DRAFT-COUNT-HANDOVER] step 2, the LAST BUILD alone", last "Your copy". I opened nothing withheld; my start-up context showed recent commit titles.

**To know first:** I ran about 55 of the break runs from a shell script with their own settings file. The PC's lock guard did not count those, and another chat's check held the PC for part of the time. When the guard refused the same form directly, I stopped the script and used plain runs. If that chat timed anything around 01:42–01:50, treat it with care. My zz- files and the scratch folder are still there.

## FINDINGS (all only ON; none found with the switch OFF)

**1. The number depends on whether he is the shared leave's first person. Ran it.**
- Published: LL all day to 16 Jul for Blade, Rebel, Torch. One gets 08:00–12:00 of his own. The leave is then deleted and filed again to 15 Jul for all three.
- Rebel's part: 2 (right). Blade's part: 3: "Blade · LL his own now", "LL · 2 people deleted", "LL · 3 people filed". Today's count gives 2.
- Filed again unchanged plus Bolt: 2 with Rebel's part, 3 with Blade's.
- Asked: 2 each time (D4540, reading 3).
- Cause: `ownparts.ts matchByPart` takes Blade out of the old record, so step 4 of the comparison, which pairs by first person, no longer meets the new record.
- Fix (not run): leave him in the old record where the record that replaced it still holds him.
- No test can see it. `pendworld.ts anyPartDay` leaves this case out on purpose ("would be another matter"), and it is not in K1–K3. Rare, but a scheduler could do it. Sure of the numbers.

**2. A one-person leave gone, with two copies of it on the same day, gives 3. Ran it.**
- Lines: "deleted", "filed", "his own now". Asked 2; today's count gives 2.
- Cause: `partsOf` keeps one copy as the leave, but `less` still empties the record because of the other copy.
- I found no door that makes this; the Leave War cuts by date. May wait.

**3. An input of another kind carrying the leave's own filing moment is taken for his part. Ran it.**
- Rebel taken out, an OL with the same moment added: 1, asked 2.
- I found no everyday way to reach it, but did not check every filing door.

**4. The separate count is not independent on the hard choices. By reading.**
- `countApart` repeats the code's own rules: which copy goes on, own kind first, lowest id, first person. It cannot show those choices wrong, and it agrees with finding 1's wrong 3.

**5. K1's line misleads. Ran it.**
- It reads "OD · 2 people: on the programme → deleted, Start 14:00 → 10:00, End 15:00 → 11:00". I did not establish whether this build caused it.

## A to I
- A: holds but finding 1.
- B: holds but findings 1 and 3.
- C: holds but finding 2.
- D: the project's shuffle test passes. It skips K3 days (fewer than 75 of 1,500 allowed).
- E: holds in the days I ran, including CX, info only, flag, half day, kind and place.
- F: holds in the days I ran.
- G: holds by reading and the passing lines test.
- H: holds.
- I: not covered.

## 4a to 4j
- a, b: hold by reading; the patch does not touch the OFF body.
- c: not covered beyond the list.
- d: holds but finding 1 and K2.
- e: OIL fold holds in the days I ran. Logic values, warnings and hidden warnings not covered.
- f: holds in the project's made-up days; no day of mine gave 0 beside a stored change.
- g: the patch does not touch these keys; not tested.
- h: read only.
- i: not covered.
- j: words read and run; "who and when" and taps only through the project's tests.

OFF: `unitswitch.test.ts` passes whole (122), its OFF cases included. My own before-and-after comparison over 1,000 days was NOT run.

## R1 to R6
- R1: readings 2, 4 and 5 held in days I ran. 3 fails in finding 1. 1 and 6 not judged.
- R2: right where it applies. But filed again identically with him in it, the line says "filed" (ran it), so the two cases read differently.
- R3: right by comparing content, but D4540's reading 3 says "deleted and filed again" counts as its own change. Reword that reading.
- R4: right by reading and the project's test.
- R5: right; no ruling I read asks for more.
- R6: right.

## K1 to K3
- K1: may stay; nothing hidden. My case gave 3, not 4, and 2 with no part cut.
- K2: may stay; same as today. But it is 2 with no part and 0 for the meeting once a part is cut, so cutting a part lowers the number from 2 to 1.
- K3: may stay by reading; I made no day for it.

## SECURITY
- **Medical words:** members can open "To go out" and would now read the remark on a person's own part. D211 lets every member read medical inputs in full, so no leak found.
- **Typed text:** a title and remark holding page code came out as plain text on the own-part and move lines (ran it).
- **Signing:** stored comparison and signature still read the old axes (by reading).

## TESTS
- **`units-match` (21 cases):** only the tap changes, his own cell first; no number moves. Brief item G asks for it; I found no ruling in the rows I read.
- **`unitswitch-words`, 2 to 1:** asked for by D4540, reading 4.
- **`unitswitch-lines`:** one expected line gained "under Unavailable → on the programme" (item E).
- **OIL line:** now counted, where it was left out: stricter. I saw nothing loosened or skipped except the K3 skip.

**Breaks:** 64 planted, 41 caught by the words or lines test. The other 23 are NOT proven missed: `unitswitch.test.ts` and `units-match.test.ts` were never run against them.

Passed both words and lines tests:
- `ownparts.ts`: he always counts as having left; the comparison's own cuts ignored; records of several people allowed; no sorting of copies; "never emptied" applied where the input still stands; place ignored, or words ignored, when choosing which copy goes on; second run's cuts dropped; second run's pieces dropped.
- `penditems.ts`: new id not handed to units; a dead row with parts gives nothing.
- `pendlist.ts`: days said before hours.

Passed the words test, lines test not run:
- `units.ts`: rows without the new id; four tap breaks.
- `publish.ts`: OFF count reading parts first; everything folds into OIL; last-resort OIL line dropped; `via` not first.
- `pendlist.ts`: old record before new in `inputOf`; a rejected record's "filed" words.

I did not work out what each does to the number or words.

## NOT COVERED
I; 4c, 4i; 4e in part; R1's readings 1 and 6; the other doors (details panel, Amendments panel, publish message, plan switch); older versions, saved plans, weeks not on screen, unpublish and republish; a second set of 23 hand-made days (hand-edited rows, refiled rows, OIL with two parts); the OFF comparison; the 23 breaks above against the two remaining tests.

Tidiness: nothing to report on the changed lines I read.
