# The walk's scenarios for [INTIME-BOX-HEIGHTS], by a fresh Opus (22 Dec 26; high; blind; an exported copy of 9a44dfef97), word for word

I read only the exported copy, D:/raptor-work/526/des-opus. No handoff block, other designer's list or reader's report appeared in my context.

**Disclosures**
- §7 of the design spec summarises what its two earlier plan reads changed. The brief sent me to §2 to §4; I printed the whole file, so I saw §7. I did not open the plan-reads file it links to.
- `HANDOFF.md` is in the copy. I did not open it.
- I did not run the app, a build or a test. I did copy the text of three pure functions (`withoutHeights`, `intimeTime`, `intimeFold`) into a throwaway Node one-liner to see what they return. Results marked **[computed]** come from that. They are predictions about the reader, not walked facts.
- I created one empty scratch file in the shell's temp folder and deleted it. Nothing in the copy changed.

---

# 0. Look here first (computed, each needs the running app)

| Typed line | Reader says | Box would store | Why it matters |
|---|---|---|---|
| `VL 121.500MHZ IN TIME 0900` | **01:21** | `VL 01:21.500MHZ IN TIME 09:00` | A frequency with its unit touching is not recognised; `121.500 MHZ` with a space is. The promise covers "a radio frequency, 100 to 399 with a decimal". |
| `VL 500 FT IN TIME 0900`, in a wave that also has a formation **FT** | **05:00** | `VL 500 FT IN TIME 09:00` | VL is misread, not only FT. The box now looks right (500 FT, 09:00) while the engine uses 05:00. Before the change the box at least showed 05:00. |
| `VL FL 240 IN TIME 0900`, with a formation **FL** | **02:40** | `VL FL 240 IN TIME 09:00` | Same. |
| `VL FL 100 / 250 IN TIME 0900` | **02:50** | `VL FL 100 / 02:50 IN TIME 09:00` | D4315's row says one mark "covers both numbers of a range". Only a slash without spaces is taken. |
| `VL FL 240, 250 IN TIME 0900` | **02:50** | `VL FL 240, 02:50 IN TIME 09:00` | A list of levels under one mark. |
| `VL 500 FT - 1000 IN TIME 1100` | **10:00** (was 05:00) | `VL 500 FT - 10:00 IN TIME 11:00` | The mark is on the first number of a feet range. |
| `VL 500 OR 1000 FT IN TIME 0900` | **05:00** | `VL 05:00 OR 1000 FT IN TIME 09:00` | Two heights, one mark. |
| `1345 FT VL SHOW`, `VL REPORT 1000-1500 FT`, `VL RALLY 1000-1500 FT` | **none** (were 13:45, 10:00, 10:00) | unchanged | A time lost with no note: the note needs the words IN TIME, but D1995 makes every typed line an in-time whatever its words. |

---

# 1. Roll-call

Paths are under `raptor-port/src`. "Same reader" means it goes through `parseReportingLines`, so through `withoutHeights`.

## Draws the line

| Place | Shows it | Usable there | What else is painted there |
|---|---|---|---|
| Edit Schedule week: `ui/html.ts dayHTMLBody` → `itMarks`, `intimesInner`, `intimeLineHTML` | YES | YES: typed, ✕, "+ In-time". NO drag, because D594 | red note, amendment line on the words, wave header's "(prev day)" clock, history bubble anchor |
| Scheduler Board: `ui/board.ts boardHTMLBody` → the same three | YES | YES: typed, ✕, "+ In-time", six-dot grip, wave ⇅, Sort all | red note, amendment line, small "(prev day)" (`sbPrevDay`) |
| Board read-only (version look, `mvRO`) | YES | NO, because read-only | amendment line, no red note |
| View-only Sched, member and admin: `dayIssuedHTML` / `dayHTML(di,false)` | YES | NO, because read-only | amendment line, no red note (`intimesInner` with no edit key). Whether the member's warning list names the line: RECORD |
| Look back at an issued version (`withDaySnap`) | YES | NO, because read-only | that version's own marks |
| Saved plan's preview: `EditWeek.tsx` → `dayPreviewHTML` | YES | NO, because a preview | RECORD whether any mark shows |
| Next-week peek: `ui/peek.ts mountPeek` | YES expected (I saw it mounted, not its body) | NO, because a preview | RECORD |
| Line being typed: `ui/textedit.ts routeReportingInput` | YES, live text | YES | live red note from the unfolded text |
| Line redrawn after commit, Escape, and Tab-in: `routeFocusOut`, the Escape branch, `refreshTextDestination` | YES, all through `intimeLineHTML` | YES | **missing from the host's list:** the Tab-in redraw is a fourth draw |
| CSV and printed PDF: `ui/export.ts schedRows`, `ui/printpdf.ts` | NO, because neither carries the in-time lines (Rally and Brief columns only) | – | – |
| Traffic window ("… / FL240 / 1300H") | NO, because it is separate text this reader never sees | – | – |

## Writes it

| Writer | Reaches the new grammar? |
|---|---|
| Enter, Tab, click elsewhere: `routeFocusOut` → `intimeFold` | YES |
| Escape | YES, puts the stored line back through the drawing |
| "+ In-time": `interactions.ts` (`data-itadd`) | YES for the fill time. NO for the words, because Logic's text is written unfolded ([INTIME-WORDS-FOLD]) |
| ✕ (`data-itdel`), clearing the text | no grammar needed. The ✕ toast prints the raw line |
| Drag: `reorder.ts moveInTime` | no grammar needed |
| Wave ⇅ and Sort all: `sortInTimes` ← `reportingSortKeys` | YES |
| Sort all's order of the waves themselves: `sortWaves` | NO, because it reads take-offs only |
| Undo, Redo, week change, copied day, plan load | whole text carried. No refolding seen |
| Wave template: `wavetpl.ts` | NO, because it always starts with no lines |
| **Missing from the list: renaming a formation to or from FT or FL** | the line's meaning changes with no write to the line |

## Reads its clock (all on the same reader)

- `events.ts buildDay` (report), `seatIntime`
- `waveInTime` → `html.ts waveHeadTail`, `sbPrevDay`
- `waveWindows` → `avail.ts availByWave` → free-crew strip and day summary
- `avail.ts slotRules` (the SANS seat check when picking) and `validate.ts` (the SANS warning)
- `validate.ts workSpan` → long-day warning and `insights.ts` hours
- crew rest and its wording, `insOf`; "Busy before a standby shift" uses the B and R boxes, not these lines
- `oil.ts fltOilWin`, `dayOilWork` → OIL on the Leave War (`leavewar/sync.ts`)
- `reportingIssuesForWave` → red note, warning list (`REPORT_ORDER`, `REPORT_UNRESOLVED`), frozen into a published version
- "+ In-time"'s fill
- `ui/logic-html.ts` states the rule in words ("its first clock is used", "The app cannot read the clock on an In-time line"). **It says nothing of heights.** A words gap, not a fault

## Records it

| Record | Shows the line's text? |
|---|---|
| Changes window, "To go out": `pendlist.ts reportingLineWords` | YES, only the lines that differ, or "order changed" |
| Change history and bubble: `markEdit('it:…', was, now)` | YES, all the wave's lines joined with ", ". A height with a thousands comma reads ambiguously there: RECORD |
| "N pending" and net counts: `changesmodel.ts netRows` | compares the joined text |
| Amendment marks: `html.ts itMarks` | compares the **drawn** form, so `500 FT` and `05:00 FT` now differ (they were drawn alike before) |
| Undo words: `undo/describe.ts` | "an In-time line", no text |
| Bell | RECORD whether an amendment's bell line names the line |

---

# 2. Scenarios, ranked

Demo week of 13 Jul 26, signed in as an admin on Edit Schedule unless said. Both formations are VL and RU in every demo wave. "BOTH" means phone 402 and desktop 1536.

**S1. A frequency with its unit touching (BOTH).**
- Setup: Tuesday WAVE 1, VL take-off 08:40.
- Action: replace the VL line with `VL 121.500MHZ IN TIME 0600`, Enter. Repeat with `121.5MHZ`, `121.500 MHZ`, `VHF 121.500`.
- Expected: `121.500…` stays as typed and VL reports 06:00 (design §2.3).
- Disproved by: `01:21` anywhere in the box, or a crew-rest warning, header or hours using 01:21.

**S2. A formation called FT beside VL (BOTH).**
- Setup: Tuesday WAVE 1, change RU's callsign to `FT`.
- Action: VL's line: `VL 500 FT IN TIME 0600`.
- Expected: VL in at 06:00 (D4315). The design's "in that wave `500 FT` reads as today" is accepted for FT, never said for VL.
- Disproved by: the box shows 500 FT and 06:00 while the crew-rest warnings, Insights' hours or the Leave War use 05:00.
- Repeat with a formation `FL` and `VL FL 240 IN TIME 0600`. Then cancel the FT line and see if VL's reading changes: RECORD.

**S3. One mark over two numbers, spaced or listed (BOTH, one line at a time).**
- Action: `VL FL 100 / 250 IN TIME 0600`; `VL FL 240, 250 IN TIME 0600`; `VL 500 OR 1000 FT IN TIME 0600`; `VL 500 FT - 1000 IN TIME 0600`; `VL 500/1000/1500 FT IN TIME 0600`; `VL FL200-220-240 IN TIME 0600`.
- Expected: the first and fourth are ranges, so heights, by D4315's row ("one FT, FL or A covers both numbers of a range"). The rest: RECORD, with the time used.
- Disproved by: a colon put into any height, or a report other than 06:00.

**S4. An in-time lost with nothing said (BOTH).**
- Setup: Tuesday WAVE 2 VL, take-off 14:40.
- Action: `1345 FT VL SHOW`; then `VL REPORT 1000-1500 FT`; then `VL RALLY 1000-1500 FT`; then `VL 1200 FT IN TIME`.
- Expected: the last draws "VL: reporting line 1 has no recognised clock. Check the time." The first three: RECORD (the design's own aim is "a time lost to §3 is said"; D1995 makes any words an in-time).
- Disproved by: no note on the last. Show the first three to him.

**S5. The main case through crew rest (BOTH).**
- Setup: Casper and Shrek land Monday 20:45 in WAVE 2; Casper flies Tuesday VL. Write down Tuesday's warnings first.
- Action: Tuesday VL line to `VL 500 FT LOW LEVEL, IN TIME 0600`.
- Expected: every warning reads word for word as before, on 06:00 (D4315; two screens must agree).
- Disproved by: any 05:00, a rest figure one hour shorter, or a new warning.

**S6. OIL and the long day on a flying Saturday (desktop; result also on phone).**
- Setup: Board, Saturday 18 Jul, add a wave, formation VL, take-off 14:00, landing 15:30, two crew. "+ In-time".
- Action (a): `VL 500 FT LOW LEVEL IN TIME 1200`. Publish. Read OIL on the Leave War.
- Expected (a): day runs 12:00 to 17:30, 5h30, a **half** day, no long-day warning (D592).
- Action (b): amend to `VL 500 FT`. Publish.
- Expected (b): the usual 11:00 start, 6h30, a **full** day (D592 (2)).
- Disproved by: (a) a full day or a 12h30 long-day warning (05:00 read), or a day starting 11:00 (the time lost); (b) a start at 05:00.

**S7. Click in and out of a height (BOTH).**
- Setup: publish Monday.
- Action: WAVE 1 line 1 → `500 FT`, Enter. Tap in, tap out. Tab in, Tab through, Shift+Tab back. Tap in, Escape. Do it on the week, then the board.
- Expected: always `500 FT`; "1 pending" throughout; no new history line. Reload: the same.
- Disproved by: `05:00 FT`, a bold 500, "2 pending", or a second history line.

**S8. The plain user's day (BOTH, pictures after each press).**
- Action: Monday WAVE 1: "+ In-time" → type ` VL FL100-250` at the end → Enter → edit to `FL100-300` → ✕ → Undo → publish → open View-only Sched → amend the line to `A100-250` → publish AL1 → put back → publish AL2.
- Expected: text as typed at every step; the ✕ toast names the line; only the changed line is marked (D2977); View-only shows the issued line.
- Disproved by: any colon in a height, the wrong line marked, or View-only differing from the issued version.

**S9. Undo, Redo, reload, switch of person (BOTH).**
- Action: day published; line → `VL FL 240 IN TIME 0930`; Undo; Redo; reload; sign out; sign in as a second admin; second admin edits the same line; first admin back, presses Undo.
- Expected: Undo and Redo restore exact text; the reload keeps it; the first admin's Undo list is clear after sign-out (D148).
- Disproved by: any height rewritten after Redo or reload.

**S10. "+ In-time" after a line holding only a height (BOTH).**
- Setup: Monday WAVE 1, earliest take-off 12:40, both lines removed.
- Action: "+ In-time", replace its text with `500 FT`, Enter, "+ In-time" again.
- Expected: the second line reads 09:40H, take-off less three hours (D510): a height gives no clock to copy (D600).
- Disproved by: 05:00H. Then type `VL 500 FT IN TIME 0900` as line 1, remove line 2, press again: expect 09:00H.

**S11. The evening before, falsely claimed (BOTH).**
- Setup: Tuesday WAVE 1, VL 08:40.
- Action: `VL 1500 FT, IN TIME 0600`.
- Expected: no "(prev day)" on the week's wave header or the board (D503, D949).
- Disproved by: "15:00 (prev day)" or the board's "(prev day)".
- Then the true case: take-off 01:00, `VL FL 240 IN TIME 2230`: "(prev day)" must show, with 22:30 on the week.

**S12. The free-crew strip and wave order (desktop, then phone).**
- Setup: Monday; note who is free by wave.
- Action: WAVE 2 VL → `VL FL 240 IN TIME 1645`.
- Expected: the strip's names and bands unchanged (RU's 16:20 still leads).
- Disproved by: WAVE 2 listed as the first band, or names moving.

**S13. The SANS seat check, both doors (desktop).**
- Setup: a SANS person available from 08:00 on a day with take-off 12:00; the line `VL 500 FT IN TIME 0900`.
- Action: drag them to a VL seat; also pick them from the list.
- Expected: allowed, no warning, on both. RECORD if the demo needs an availability filed first.
- Disproved by: a refusal or warning naming 05:00, or the picker and the warning list disagreeing.

**S14. The red note's two spellings (BOTH).**
- Action, one at a time: `HELO 500 FT`, `HELO 500FT`, `VL IN TIME 500 FT`, `VL IN TIME 500FT`, `VL IN TIME FL 530`, `VL IN TIME FL530`.
- Expected: no note for the first two. By the design's words `500 FT` and `FL 530` are told, `500FT` and `FL530` are not.
- Disproved by: a note on the first two. Picture the rest side by side: one space decides whether he is warned (reading R6).

**S15. The note while typing, and after Escape (phone first).**
- Action: type `VL IN TIME 1200` slowly, then ` FT`, watching the note at each key; then Escape. Repeat with `VL 1500 FT IN TIME 0600`.
- Expected: the note appears once FT is complete, goes on Escape, and never flashes an order fault that stays.
- Disproved by: a note left behind, or a caret jump.

**S16. Rename a formation and watch an untouched line (BOTH).**
- Setup: Wednesday WAVE 1 (take-off 10:35), remove RU's line, then set the other line to `0900 IN TIME`, add `1000 FT IN TIME`.
- Action: change RU's callsign to `FT`, leaving by Tab. Then back to `RU`.
- Expected: as FT, that line is FT's own 10:00 and the note goes; as RU, FT is a height again, RU takes 09:00 and the note returns (D500, D505). No edit to press.
- Disproved by: a stale note, or the header, warnings and note disagreeing.

**S17. Sorting and dragging with a height-only line (desktop and phone board).**
- Setup: Monday WAVE 1 lines `500 FT`, `VL FL 240 IN TIME 1000`, `RU IN TIME 0900`.
- Action: wave ⇅. Then drag `500 FT` to the top. Then Sort all.
- Expected: 09:00, 10:00, then `500 FT` last (D594); the drag changes no time; "To go out" reads "order changed" on a published day; sorting again adds no change.
- Disproved by: `500 FT` first, or a second sort adding a change.

**S18. A height amended to a real time and back (BOTH).**
- Setup: publish with `500 FT`.
- Action: change to `05:00 FT`; look at the mark and "To go out"; put `500 FT` back.
- Expected: `05:00 FT` is marked as changed and reads `500 FT` → `05:00 FT`; after putting back, nothing pending, no mark.
- Disproved by: a change counted with no mark, or a mark left behind.

**S19. A second amendment on another line (BOTH).**
- Setup: publish; AL1 changes line 1 to `FL 240`; AL2 changes line 2 to `A100-250`.
- Expected: line 1 wears AL1's mark, line 2 AL2's (D2977). A look back at AL1 and at the Original shows each version's own text.
- Disproved by: both marked alike, or a look back drawing a height as a time.

**S20. Every number that must stay a time (BOTH).**
- Action, on a VL line for a 14:40 take-off: `0900 FT IN TIME`, `FL 0900 IN TIME`, `FL 900 IN TIME`, `1030-1500 FT`, `1000 - 1500 FT`, `1030-500 FT`, `A330 - 1300 IN TIME`, `0900/121.500`, `500 FEET`, `A 200`.
- Expected: read and given a colon "as on `main` today" (D4315's row).
- Disproved by: any left without its colon, or no in-time used.

**S21. The iPhone's own typing (phone; his real phone for the last two).**
- Action: `500 - 1000 FT` and `FL100–250` with the long dash the keyboard substitutes; two spaces after FL (the phone turns them into `FL. 240`); paste `500 FT` from Notes; autocorrect on.
- Expected: heights kept. `FL. 240` is read 02:40 by the reader: RECORD.
- Disproved by: a height rewritten, or a doubled line after paste.

**S22. A pilot's ordinary remark (BOTH).**
- Action: `VL CLOUD 800 FT VIS 2000, IN TIME 0600`; `VL QNH 1013, 500 FT, IN TIME 0600`; then the same with the in-time first: `VL IN TIME 0600, CLOUD 800 FT VIS 2000`.
- Expected: the last is 06:00. The first two take 20:00 and 10:13, because an unmarked number is not an altitude (D4315): RECORD and show him.
- Disproved by: the in-time-first form reading anything but 06:00.

**S23. The Logic words hold a height (desktop).**
- Setup: Logic, In-time words → `500 FT CEILING, IN TIME`.
- Action: "+ In-time" on Monday WAVE 1 with no lines, then on a new wave with no take-off. Click in and out of each. Restore the words.
- Expected: `09:40H: 500 FT CEILING, IN TIME`; the second holds the words alone, with the note.
- Disproved by: `05:00`, or a click in and out changing the text.

**S24. Whole-wave and own lines together (BOTH).**
- Setup: Wednesday WAVE 1: `0700 IN TIME` and `VL FL 240`.
- Expected: VL and RU both 07:00: a line of height only does not replace the whole-wave one (D505, D2017). Then `VL FL 240 IN TIME 0800` and a second `VL IN TIME 0730, 500 FT`: VL 07:30 (D506), RU 07:00. Add an R box of 07:15 for VL: VL reports 07:15.
- Disproved by: VL at 02:40, or VL with no report time.

**S25. The rest of the draws, and the last press after a switch (BOTH).**
- Action: type `VL FL 240 IN TIME 0930`, and without leaving the box press, in turn: the day arrow, the next-week arrow, the board's open button, the page tab, Sort all. After each, come back and reload.
- Also save the day as a plan and preview it; view this week from the week before (the peek); open it as a member on View-only.
- Expected: the line saved once, `VL FL 240 IN TIME 09:30`, the same on every view; a member has no ✕, no "+ In-time" and no typing.
- Disproved by: the line lost, doubled, or written into another wave or day; any view drawing `02:40`.

**Lessons of §7.11 covered:** 1 (S14, S16, S19), 3 (S8), 14 and 16 (S7, S15), 21 (S21), 22 (S7, S18), 25 (S6, S16), 27 and 30 (S8, S15 on the phone), 32 (S3, S4, S14, S22), 33 (S4, S14). The others concern gestures, windows, scrolling and print, which this change does not touch.

---

# 3. Readings to question

- **R1. "typed with FT", in a wave that has a formation FT.** One side: `1200 FT IN TIME` is FT's in-time (D500). Other side: `VL 500 FT IN TIME 0900` in that wave is plainly a height, and VL loses 09:00. The build applies the first side to every line of the wave.
- **R2. "covers both numbers of a range".** One side: `FL100/250` is held. Other side: `FL 100 / 250`, `500 FT - 1000` and `FL 240, 250` are not, yet the row makes no exception for a spaced slash or for the mark on the first feet number.
- **R3. "a number with none of these is not an altitude".** One side: in `500 OR 1000 FT` the 500 has no mark of its own, so it is 05:00. Other side: a reader sees two heights.
- **R4. A tight range that starts on the hour.** `1000-1500 FT` is a height; `1000 - 1500 FT` and `1000 TO 1500 FT` are 10:00. Two spaces change a man's report time.
- **R5. "A" only against the number.** `A100-250` is kept; `A 100-250` becomes `A 01:00-02:50`. His own words gave only "A".
- **R6. "An altitude by itself draws no note".** `VL IN TIME 500FT` draws none, `VL IN TIME 500 FT` does.
- **R7. "FT" as a word.** `500 FEET`, `500 FTR` and `FT 500` are times. `FEET` is known and kept; `FT 500` (mark first, as FL is written) is not named anywhere I read.
- **R8. The frequency.** He never ruled on it. If it stands, does `121.500MHZ` count? And `100.30` is now a frequency where it was 01:00.
- **R9. "doubtful is read as before".** `FL 240 L` (L for low or left) is still 02:40, and `FL 610` is 06:10.

---

# 4. Explicit negatives (by reading, not by running)

- I found no reader of the line's clock outside `parseReportingLines`. Crew rest, OIL, the wave windows, the SANS check, the sort, the note and the fill all go through it.
- All four redraws of a line use `intimeLineHTML`, so none folds a leading height on its own.
- `intimeFold` finds clocks with the heights masked and changes only the typed text's own figures. In every sample I ran, folding twice gave the same text as folding once.
- Callsigns are still looked for in the full text, so masking a height cannot hide which formation a line names.
- A line of height only is not an in-time, so it does not displace the whole-wave line.
- The new note is not a publishing block (`blocking:false`), as D509 requires.
- `sortWaves`, the CSV, the PDF, wave templates, traffic lines, the B and R boxes and standalone waves do not use this grammar.
- Both writing buttons check for an admin in edit mode, and the typed path checks for a scheduler.
- The existing tests cover `500 FT`, `FL 240` and `FL100-250` on a published day on the **week** only. I saw no height test on the board, in a look back, or through the SANS check and the free-crew strip, and no test of `itMarks` with a height.
