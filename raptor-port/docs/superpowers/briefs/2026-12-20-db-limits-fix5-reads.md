# The two fresh reads of fix round 5 — [DB-LIMITS-TEST]'s first look (chat 497, 20 Dec 26)

**What was read:** the diff 16abfcc18d..ec9d8a82fd under `raptor-port/scripts/limits/` (design:
`raptor-port/docs/superpowers/plans/2026-12-20-db-limits-fix5-design.md`), by a fresh Astra and a fresh Fable, each blind in its own
exported copy, high thinking (D4310). Whole reports: `D:/raptor-work/497/read5/out/` (`astra.md`, `fable.md`), the host's runs of their
proofs beside them (`host-*.tap`).

**Result: all six findings of round 4's reads are fixed, no serious fault is left, no old fault is back, the safety stop is
untouched and neither reader says the design is wrong.** So the first look's code is done, on D4310's terms.

**The smaller points, all reproduced by the host:**

| # | Point | Found by | What is done |
|---|---|---|---|
| 1 | C fails to open, then A's stop trips while the windows close: the second line reads `STOPPED INTERNAL A`, not C | Astra | The notes: the letter of an `INTERNAL` line is never relied on. No code change: he stops and tells either way, nothing is saved |
| 2 | The design's note 8 says an `INTERNAL` line's letter is the window it happened in; that holds only for a window that failed to open | Fable | The same note |
| 3 | The notes give no rule for one `STOPPED` line with another code, and "two or more lines" should mean result lines | Fable | The notes |
| 4 | He closes A, and B, still open, meets one of the browser's two closing sentences: only `INTERRUPTED A` shows | Fable | Left as designed: nothing is saved, and a repeat shows a real fault in B by itself |
| 5 | A FAILED sign-in stop with an unconfirmed connection would keep the retry line | Fable | Part two: no path to it in the first look's commands. The fix is one line in the printer's `alone` |
| 6 | S1 in `security-fix4-492.test.mjs` fails in its set-up on a Windows (CRLF) checkout | Astra | Repaired (order R5b), test only |
| 7 | W19's wording check is looser than the sentence the code knows | Fable | Repaired (order R5b), test only |

**For part two, before any acting command is used:** point 5, and round 4's item — `command`'s closing check skips a guard that had
already tripped, so an acting command can print DONE with no line about it. **Added 23 Dec 26:** `limits-acting.mjs` reads 409 as duplicate and 412 as stale, though Microsoft lists duplicates under 412 too (`2026-12-23-db-limits-tries-without-app.md`).

**The host's checks on ec9d8a82fd:** all 87 limits files, 1,800 passed, 0 failed, 0 skipped (W1–W19 in a real browser; W19 fails on
077aeb1a4d with the old fault); harness 51/51; hosting 72/72, the Power Apps build check 2/2. Astra's 63 endings of a command:
63 of 63 once its stand-in page's `goto` was made to return a promise as a browser's does (6 failed before that, the stand-in's
fault): `D:/raptor-work/497/read5/copy-astra/round5/endings-host.test.mjs`, worth taking in when part two opens `command`.

**The seats' count (D4122, D4123):** Astra — 2 reproduced, both alone (1, 6), about 8.03M tokens in (7.85M cached), 15k out. Fable — 5
reproduced, all alone (2, 3, 4, 5, 7), about 298k. The design: a fresh Fable, about 384k. The build: Astra, about 5.93M in (5.77M cached),
14k out. No walk (a test harness; code read).
