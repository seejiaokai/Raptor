# Three more new history lines — the host's draft words (chat 414, 15 Dec 26)

Added to the design after a separate check found three more changes on the Inputs calendar that write no history line
(`D:/raptor-work/414/design/design.md` §5, W15–W17). The six lines already reviewed are in `final.md` beside this file;
these three should sit with them and with the calendar note's existing lines.

The calendar note's existing lines (`raptor-port/src/state/changelines.ts`, `noteLines`): `‹note› · added`,
`‹note› · taken away`, `‹note› · words` (old → new), `‹note› · moved` (old day → new day), `‹note› · ‹callsign› added`,
`‹note› · ‹callsign› taken off`.

| # | Change | Draft words | Example |
|---|---|---|---|
| L7 | A calendar day's remark set, changed or cleared (the day popover on the Inputs calendar) | `‹day› · remark` with old → new (`—` for none) | `Mon 21 Dec · remark   — → "Stand-down PM"` |
| L8 | The people on a calendar note put in a new order, with no one added or taken off | `‹note› · order of people changed` | `Ranger's brief · order of people changed` |
| L9 | A day's calendar notes put in a new order | `‹day› · order of notes changed` | `Tue 22 Dec · order of notes changed` |

Choices: L7 follows the note's `· words` line; L8 and L9 follow L3's `· order changed`, naming what was reordered so
the two cannot be confused with each other or with a schedule list's L3.
