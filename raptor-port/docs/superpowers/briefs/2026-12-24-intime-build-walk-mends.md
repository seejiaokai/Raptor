All three mends are done and committed on `claude/intime-n1-n2`, not pushed. Thinking level: high. No helper started.

Status: READY FOR INDEPENDENT REVIEW
- `4360185a76`: M1 and M2 in one commit, because both sit in the same function (`lineNotes`).
- `846f6959cf`: M3.

## The mends

**M1. A formation's own line wins over the wave's time.**
- **Cause:** the reader gives RU the wave's 09:00 on `IN TIME 0900, RU ACM 1000`, and that reading carried RU's name. `resolveReporting` counted it as a line of RU's own, so the earliest time won.
- **Cure:** such a reading is now marked `lent` (`engine/intimeread.ts`). `resolveReporting` counts it among the wave's times (`engine/reporting.ts`).
- **Result:** with `RU IN TIME 1000` in another box, RU is in at 10:00 with no note, 10:00 is bold beside RU, and VL stays at 09:00. The same holds for:
  - SIM, WX and BFM in place of ACM;
  - either order of the boxes;
  - RU's own time earlier or later than the wave's (`RU IN TIME 07:00` clears the note);
  - three formations, rows of one box, and night.
- **Two effects to know:**
  - A second wave line such as `IN TIME 0830` now has RU in at 08:30 with the others. Before, RU alone stayed at 09:00.
  - A doubt about the words beside a time is no longer raised when another line of his says the same time plainly. So `IN TIME 0900 || RU ACM 1000 || RU IN TIME 1000` no longer tells him of the 09:00.

**M2. One "no in-time" note a man.**
- **Cause:** each line was judged alone, so nothing knew that RU's own line was already being told of.
- **Cure:** the doubts are gathered over all the lines first. "Can't tell who the 09:00 is for" is left out where a line of his own is told of, or may itself hold his time.

**M3. A note pressed on Edit Schedule is no focus on View-only Sched.**
- **Cause:** the pressed note stayed the focus on a page that does not show its line.
- **Cure:** a new `shownFocus()` in `state/view.ts` gives no focus for the three notes on View-only Sched. The readers in `ui/html.ts` and `ui/highlights.ts` that light, grey, mark a line or offer "Clear focus" now ask it.
- **Kept as before:** back on Edit Schedule the note is still pressed, and an ordinary warning's focus is carried.
- **The board never had this fault:** ✓ Done already lets go of what was pressed there, as walker W1 also saw. A test now holds that.

## Tests that failed first
- **M1 and M2:** 13 tests failed for the right reason: the new own-line list (22 lines wrong), two made-up-combination tests (672 wrong in each), and 10 note cases.
- **M3:** 7 tests failed with the cure switched off: the three notes, a day with only notes (116 pucks greyed), the member view, picking a man and letting go, and the wrong line wearing the mark. They go through the real pages.
- The three board tests and the ordinary-warning test pass either way. They only guard against a later break.

## Pinned answers that changed
One, and only its note: `VL 1-4 0900 RU 1-2 1000` now has one note for VL, not two (from M2). No in-time of a pinned line moved.

## Scores
- **`cmp2`:** identical to `cmp2-b4.txt`.

| Set | Everyday right (of 100) | Awkward right (of 50) |
|---|---|---|
| A | 100 | 45 |
| B | 98 | 44 |
| C | 100 | 47 |
| D | 99 | 46 |

- **`repro5`, `repro6`:** unchanged.
- **`w-repro`:** only the lines meant to change did.
- **Neighbours:** M1 and M2 had well over twenty cases each, with the answers written first. A few of those answers were wrong by your brief, not by the code; for example, I had not expected a TBC line to keep its note. M3's neighbours are the page tests above.
- **Wider sweep, before against after:** 53,424 pairings of pinned lines with a second line. No time moved without a lent one, nobody lost his last note, and nobody got more.

## Checks (from `raptor-port/`)
- **GitHub:** PASS, 1,649 tests in 33 files (run 51577932224). That covers the engine reader files, every `intime*` page test and every test file naming the focus code.
- **`intimehide.test.tsx`:** I changed only this file after that run, and it passes on this PC, 42 of 42.
- **`npx tsc -b`, `npm run -s lint:changed`:** both clean on the final files.
- **`npm run docsize`:** OK.
- **Documents:** `engine-rules.md` and `ui-contracts.md` are updated in the same commits.

## Still wrong, or for you to settle
All of these are today's behaviour, left alone:
1. On one line, `IN TIME 0900, RU ACM 1000. RU IN TIME 1000` still has RU at 09:00, with its note.
2. RU stays at 09:00 (the earliest, D506) under both of these. D4473's last sentence may say otherwise for the first. Changing either would move a man later with no note.
   - `VL IN TIME 0900 JOIN RU FOR LUNCH || RU IN TIME 1000`
   - `IN TIME 0900 VL AND RU, SIM 1020 || RU IN TIME 1000`
3. `IN TIME 0900, RU SIM 1000 || RU IN TIME TBC` says nothing about the TBC. Your brief keeps today's answer, but under a plain `IN TIME 0900` he is told.
4. `IN TIME 0900 || RU ACM 1000 || RU IN TIME 1100` uses 10:00, with a note.
5. Two notes for one man can still show in three cases:
   - two own lines, each with no time;
   - two lines, neither naming him, each asking whose its time is;
   - the wave's own `IN TIME TBC` beside a "who" note.
6. A day list left open still lights its own men on View-only Sched, as it does with nothing pressed.

## Not checked
- The mends in a real browser, on a phone or a desktop. The page tests have no layout, so M1 to M3 still need the re-walk.
- The full unit suite and the browser tests.
- The sealed files, which I did not open.

My scripts and outputs are in `D:/raptor-work/577/mend3/`.

Readings: none new; item 2 rests on how D506 and D4473 are read together.