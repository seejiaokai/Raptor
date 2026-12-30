# Bug checks over 72 hours: who found, who cured, why cures failed (28 Dec 03:15 to 31 Dec 03:15)

His ask, 31 Dec 26: *"opus can u gather stats on opus vs fable vs astra bug checks and repeats and what was the workflow too like
which models went on finding the problem and fixing it but still failed and which model was the one who fixed it mostly. 3 days
worth of data. See what can we improve for bug checking."* His earlier words: `2026-12-31-astra-fix-his-words.md`.

**How it was made.** 995 helper runs, each run's model read from its own log. Five fresh Opus helpers traced the jobs' sheets, plans and
reports; the host spot-checked about ten quotes, and all held. The lines, the helpers' reports and the scripts:
`D:/raptor-work/interesting-bhabha/bugstats/` (`ledger.json`, `H1-result.md` to `H5-result.md`, `extra.py`, `totals.py`).

**Limits.** Opus helpers judged it. "Why" is a judgement. One bug (Enter) stands twice. Bugs cured at the first try (about 150, an estimate) are
outside the 110, so first tries look worse here than they are. 44 of the 110 are bugs of the checking tools, not of the app.

## The figures
- 110 bugs came back after a cure, or needed a redesign: 334 tries, 3.0 each. 79 cured by the end, 31 not (first written as 82 and 28: three were designs never built, found by Astra).
- First found by: Astra alone 48, Astra and Opus together 21, an Opus reader alone 20, the walks (Opus) 17, others 4.
- First design: Opus 94 of 110. Built by: Opus 309 of 334.
- After a first Opus cure whose bug came back (75): Fable designed next 36 times, Opus again 31, others 8. D4340 asks for Fable.
- The held cure's designer: Opus 45, Fable 26, Astra 4, mixed 3, the owner 2.
- Second and later tries that held: Opus 45 of 105 (43%), Fable 26 of 58 (45%), Astra 4 of 6.
- The try straight after an Opus failure held: Fable 22 of 48, Opus 24 of 60, Astra 2 of 4.
- Failed cures caught: 220. Astra saw 169 of them, the Opus reader 115, the walks 27. Of the 200 a reader caught, the Opus reader missed 85, Astra 31.
- Rounds with one reader each (47): Astra 157 real and 19 false, Opus 101 real and 3 false.
- Opus against Astra, both designing blind (19 decided, the host's own count): Opus picked 17 times, about 5 held; Astra twice, 1 held.
  The one picking was always an Opus chat.
- Why cures failed: a neighbouring case nobody thought of 55, a smaller fix chosen or a known gap put aside 19, wrong cause 13, side effect 8,
  test too narrow 8, the rule misread 4, other 3.
- Longest: the Tracker's drawn lines (11 designs, none held); then four bugs with 7 tries each.
- Astra filled 162 reading seats in the 107 rounds that could be settled.

## Astra's view of these figures and of the five changes proposed (31 Dec 26)
Whole: `D:/raptor-work/interesting-bhabha/astra-view/report2.md` (its first view: `report.md`). In short: missed cases are the biggest problem; too
little evidence that Fable beats Opus after a failure (the app's code alone, the second try after an Opus failure, the host's recount: Fable 5 of 13
held, Opus 9 of 26); its own false alarms cost time. Its one biggest change: show the failure first, test the surrounding cases, keep those tests.

**The plan as it stands, put to him, not yet answered:**
1. Before a fix, show the bug in a failing test; list its related cases from both readers' whole reports; a test for each, kept.
2. After one failed fix a fresh Fable finds the cause (D4340, unchanged), held by a check if one can be made.
3. Orders ask for the simplest COMPLETE fix; a known gap is fixed or told to him.
4. Where two designs truly differ, a fresh Opus judge picks, names hidden, both run against all the tests; it may refuse both. This would change
   D4597, where the chat picks.
5. After two failed redesigns stop: say what defeats us, recommend, and ask him where the feature itself must change.
6. Astra's reports: proof and a catching test before a long fix; suspicions marked apart.

**Changed after his question on bias and Astra's third view (`astra-view/report3.md`), put to him, not yet answered.** Points 4 and 5 become: after the
first failed fix Fable redesigns alone, no Astra beside it; if that fails, a fresh Astra redesigns ALONE, no rival Opus design (this would change D4597); a
fresh Opus first lists, before seeing it, the ways a cure could fail, then accepts or refuses Astra's design on evidence and may not put its own in its
place; Opus builds; if that fails too, stop and tell him. Tried on ten bugs that reach Fable; looked at again at once if two of Astra's first three fail. If Astra
cannot run, a fresh Opus redesigns (as D4597 has it). Figures: after a Fable design failed, an Opus design held 14 of 31 (quick mends and fresh redesigns not
told apart); Astra's alone 1 of 1.
