# [INTIME-NOTE-LINES] — a line for each red note under a wave's In-time lines (D4552)

**LOOK**, low risk, 25 Dec 26, chat 577 (Opus 5.6, high). One join and one style line; no in-time, warning or saved record can change.

- **Seen** in the built app (`npm run build` of d08d7969c9; the app code is the same since), week and board, phone (402 wide) and desktop (1536): `VL IN TIME 10:00 CHANGED TO 09:00` and `RU IN TIME TBC` on Monday's night wave give three red notes, each starting at the left on a line of its own, inside the box, a long one wrapping under itself; the same while a line is being typed; no console error. Before, all ran on in one paragraph.
- **Pictures:** `raptor-port/docs/img/handpass/2026-12-25-intime-note-lines/`: `before-phone.png`, `after-week-phone.png`, `after-board-desk.png`; the rest, `D:/raptor-work/577/look4552/`.
- **The script's own mistake:** its 12 checks gave 6 PASS and 6 FAIL. All six fails were what it expected: two notes, where that wave flies at 19:45, so an in-time of 10:00 rightly has the "more than 8h" note too (D4456). What was seen was read line by line and in the pictures; the script was not run again.
- **Read** by one fresh Opus in Astra's seat (out until 27 Dec): the app code right; five expected lines in `intimequiet.test.tsx` and `intimehide.test.tsx` still wanted a space between two notes: mended. What they expected changed because of D4552 (D4503). It checked the words of D4552 and D4553 too, its mends taken.
- **Tests:** `reportnote.test.tsx` 9 (two failing before the change), `intimequiet.test.tsx` 16, `intimehide.test.tsx` 45, all passing; the full run on GitHub: pull request 1064.
- **Not looked at:** his own iPhone; a wave with a single note on the screen (a test holds it).
