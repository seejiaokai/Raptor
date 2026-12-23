# The first code reads of [INTIME-GLUED-TIME] — one list of their finds, then the three reports whole (chat 535, 23 Dec 26)

Read: 475e44a98d, by two Astras (6.3, high) and a fresh Opus 5.6 (high; the security read), blind to each other and to the walk (D4341). **All three want changes before it goes live; Astra 2 says the press rescue's design is wrong, so a fresh Fable redesigns it and Opus builds (D4340).** Nothing is fixed yet. O = Opus, A1 / A2 = the Astras. "Seen" = the host's own failing test, `D:/raptor-work/535/tests/` (`opus-a`, `opus-b`, `host-c`).

## The finds

| # | What goes wrong | From | Live app | Seen |
|---|---|---|---|---|
| P1 | **The press rescue acts on what nobody pressed.** ✕ Wave, a line's ✕ or "+ In-time" held as a box is left, the board closed by Escape or a question opened, then the lift: the wave or line goes all the same; after any changed box, a Mission box too | A2-1 | no | yes |
| P2 | The ✕ of a warning pressed as the box is left hides another warning (the list has moved; its ✕ carries only a place in the list) | O1 | in part | yes |
| P3 | A finger's own click lands on the line that took the number, then the rescue deletes a second line | A2-2 | in part | yes |
| P4 | The right mouse button, or another finger's lift, completes the press | A2-1 | no | yes |
| W1 | "✕ Wave" tapped with the caret still in an In-time box (an iPhone's tap): the words are written over the next wave's | O3, A2-7 | yes, one line; now two | yes |
| W2 | The window switched half way through the second line: the lines join, RU silently gets VL's time | O2 | the break meant nothing there | yes |
| T1 | Pasted words with figures in colour or bold: a time cut in two (`VL 1` + `000`: midnight) or a second line made (`0900/` + `1000`) | A1-1, A2-4 | no | yes |
| T2 | Two lines copied off a read-only page, words first, become one: VL in at 10:00. Kept line ends inside a pasted span the same | A1-2, A2-5, O | yes | yes; whether such a page lets its words be picked at all is to be looked at in a browser |
| T3 | Pasted boxes bring their ✕ along: an iPhone's tap on a ✕ below deletes the wrong line | O5 | yes | yes |
| T4 | A tab between a time and its H becomes a space on the next visit: a phantom change on a published day | A1-10 | no | yes |
| G1 | The colon the box adds makes another time: `VL IN TIME1:0900` is saved `1:09:00` and read 01:09 | A1-3, A2-3 | `WAVE 1:0900` yes; against IN TIME no | yes |
| G2 | The colon makes a callsign: `0900IN TIME` with a formation called 09 (or 00) becomes that formation's alone | A1-5, A2-8 | spaced, yes | yes |
| G3 | A phone's dash in IN–TIME: the time is lost with no note, or RU's time is given to VL | A1-6, A2-10, O | yes | yes |
| G4 | `0900IN TIME2 1100` read 09:00, was 11:00; `2590IN TIME0900` finds no time | A1-7, A2 | the first no | yes |
| G5 | A hard space inside a callsign: the line is everybody's | A2-9 | yes | yes |
| J1 | `8h00` / `VL IN TIME` / `1000` / `RU IN TIME`: VL takes RU's time | A1-8b | no splitting there | yes |
| J2 | `RU IN` over `TIME1000`, and `RU IN TIME09:0` half typed, join VL's line with no note | A1-8a, 8c | no splitting there | yes |
| J3 | Slow on a very long paste (2,000 rows, 20,000 spaces) | A1-12, A2-12 | no | yes |
| R1 | A comma replaced by a break: RU moves to 10:00 and the history has no line | O4, A1-9, A2-11 | no | yes |
| R2 | On a published day the split lines wear no mark while the caret is in the next box | A1-11 | in part | yes |
| S1 | A flying wave made SC now also reads `VL IN TIME0900` for crew rest ([SC-OLD-INTIME-LINE], filed, made wider) | A1-4, A2-6 | spaced, yes | in the code (`seatIntime` falls through where both boxes are blank); A1 and A2 each by a test |
| X | Tests missing: a second line added under an UNCHANGED first (it works), a press slid off a ✕, two buttons alike, the exact words of rows joined by Backspace, `IN  TIME` with two spaces, and the rest of Opus's §6 | O6, A1 | — | — |

**Older, live today, found beside them (A2), not this job's:** a tap that leaves the caret in the box, then Publish, sends out the old in-time; then the plan picker's copy, puts the edit in the new plan. To be filed, or mended with W1 by the same one step (leave the box before anything acts).

**His to decide, none asked yet:** the box's own ✕ with two lines typed takes the first (O, A1 and A2 call it a fair reading); which half-typed times stand alone (J2); a formation called 09, IN or TIME.

## The host's reading of the causes, for the redesign (questions, not decisions)
1. **Presses:** the button is replaced by a redraw while it is held, and the rescue then guesses which button was meant. Can the redraw wait for the lift instead, so the browser's own click reaches the very button pressed, and the guessing goes?
2. **Pastes:** the box takes whatever markup the browser pastes, and the app guesses the lines from it. Can the paste put in only the clipboard's plain words, line ends kept?
3. **The time:** the text is searched again after it has been changed. Can one reader find each time once, for reading, writing, drawing, notes and joining alike?
4. **Taps that leave the caret:** each control saves the box by its own call, or forgets to. Can one place leave the box before any button of the schedule acts?

## The report of Opus, whole

~~~text
READER OPUS: REPORT ON [INTIME-GLUED-TIME]

Copy read: D:/raptor-work/535/read-opus, an exported copy of 475e44a98d with the brief's exclusions.
Brief: first heading "Read brief — [INTIME-GLUED-TIME], the finished code (chat 535, 23 Dec 26)", last heading "Running things".
Withheld things I saw:
- The rules and the start-of-chat commit list that load by themselves from the live checkout. The commit list names handoffs, a reset and a walk split. I found no account of an earlier check's findings in them and used none.
- `raptor-port/docs/file-map.md` in the copy names the walk scripts and the breaks file, and code and test comments name two walk finds. I opened none of those files.
- No handoff block, evidence sheet or other reader's report was read.
I changed no existing file. No hook refused a write to the source. One hook refused a script typed on a command line, and I used the file tools instead. The PC lock held my runs back for long stretches.

"Live app" below means what `change.patch` reversed shows. I read that code and did not run it. No browser was used; every run was in the test page (jsdom).

=== FINDINGS, WORST FIRST ===

1. MEDIUM. The new rescue can hide a warning nobody pressed. CONFIRMED, ran it on the board and the week.
Setup: day 1, first wave, the line `07:00 IN TIME`, the warning list open.
Action: retype the line as `1230 IN TIME`. With the caret still in it, press the ✕ of the 9th warning ("Piston — Misses RU BFM brief…").
What happens: leaving the box adds new red warnings at the top (an in-time later than the brief), so the list moves down. "Saber — Misses VL BFM brief…" is struck out and hidden instead of Piston's. The same happens with two lines typed (`1230 VL IN TIME` over `1230 RU IN TIME`).
Should be: the warning pressed is hidden, or none. This is the brief's own past miss 12, and `ui-contracts.md` says the press goes to "the same button drawn again".
Cause: `ui/textedit.ts`, `movedAlong` and `sameButton`. A warning's ✕ carries only its place in the list (`data-woff="0.8"`) and one of two fixed hover texts. After the list moves, the button drawn exactly alike belongs to another warning. `movedAlong` finds it anywhere on the page.
Live app: partly the same. There, the wrong one is hidden only when the identical button happens to stand under the lift, for example when the rows are equally tall. With a different button or nothing under the lift, the live code does nothing. My week test puts the "+ In-time" button under the lift, and the new code still hides the wrong warning. So this change newly reaches it.
Fix:
 a. At `pointerdown`, if the button has `data-woff`, read that warning from `view.displayedByDay(di).warns[ix]` and keep `view.warnMuteKey(w)`.
 b. Give it a finder like `delAgain`: at the answer, find the index whose warning has that same key and return that page's `[data-woff="di.newIndex"]`, or null if it is gone.
 c. Let `sameButton` use the same finder, so the under-the-lift case is mended too.
Tests: `src/ui/zz-opus.test.tsx` W1 and W1b, `src/ui/zz-opus2.test.tsx` P6.

2. MEDIUM. Switching windows half way through the second line joins the two lines, and RU silently gets VL's time. Ran it with a simulated focus loss; not seen in a real browser.
Lines: box `VL IN TIME 0900`, Shift+Enter, `RU IN TIME`. He switches to another window to read RU's time, comes back and types ` 1000`.
What happens: the box is saved and rewritten while the caret is still in it. RU has no time yet, so it joins VL and the break is gone. He ends with one line, `VL IN TIME 09:00 RU IN TIME 10:00`, and RU is in at 09:00 with no note.
Should be: two lines, RU at 10:00. D4318 says they become two "once the box is left", and he has not left it.
Cause: `routeFocusOut`, the In-time branch. A window losing the focus fires the same event while the box still has the caret. The time boxes above it already guard against this (`document.activeElement !== tx`, with a comment saying why); this branch does not.
Live app: it flattens the box the same way, but there the break never meant anything. It matters only since D4318.
Fix: at the head of the `if (il)` branch, return without saving if `document.activeElement === il` and `boxLines(il).length > 1`. A one-line box can go on saving as now. With both lines already whole, the switch splits them correctly (P5 passes).
Test: `zz-opus.test.tsx` W2.

3. MEDIUM, older, made worse. "✕ Wave" tapped with the caret still in that wave's In-time box overwrites the next wave's line. CONFIRMED.
Setup: the board, an iPhone tap that leaves the caret in. "+ In-time" itself puts the caret there.
 - Nothing typed: the first wave goes, then leaving the box writes `07:00 IN TIME` over the next wave's `1645H: NIGHT WAVE VL IN TIME…` (P4).
 - Two lines typed: the next wave's VL line is replaced and an extra RU line is added (W5). The live app writes one line there; this change writes two.
What a person would get: another wave's crew with a wrong start for crew rest and OIL, and no word said.
Cause: `ui/board.ts boardMbtn`, the `ds.gdel` branch, never leaves the box. The sorts, Undo, the grips, ✕ and "+ In-time" all do.
Fix: call `leaveInTimeBox()` first in the `gdel` branch, before `gw` is read. If you would rather not mend it in this job, file it.

4. LOW to MEDIUM. A split can leave no line in the edit history. CONFIRMED, and new with this change.
Lines: one stored line `VL IN TIME 09:00, RU IN TIME 10:00`, both in at 09:00. He replaces the comma and space with a break.
What happens: it splits rightly, RU moves to 10:00, and the history gets no row. The day's own "changed" mark is still set, because it compares the lists themselves.
Should be: D4318, the whole split is one change.
Cause: `routeFocusOut` hands `markEdit` both lists joined with `', '`. The two texts are identical, so `logEdit` drops them.
Fix: when the lists differ but the joined texts are equal, join the new one with `' / '`.
Test: `zz-opus.test.tsx` W4.

5. LOW, the live app does it too. After pasting In-time lines copied off the schedule, an iPhone tap on a ✕ deletes the wrong line. CONFIRMED in the test page.
Lines: `07:00 IN TIME`, `11:30 WX`, `12:00 NOTAMS`, `12:30 QFI`. Two copied boxes, their ✕ with them, are pasted in the first. With the caret still in, tap the ✕ of `11:30 WX`. `12:30 QFI` is deleted.
Cause: `interactions.ts`, the `data-itdel` branch, counts every ✕ in the block, the pasted ones included.
Fix: count only those not inside a `[data-itline]`, and ignore a press on one that is inside.
Unsure: whether an iPhone keeps the ✕'s address when pasting. A mouse press is safe, because the box is cleaned first.
Test: `zz-opus.test.tsx` W3.

6. TEST GAPS. Breaks I made that no test of this job catches.
 With all four of these made at once in a copy of `textedit.ts`, `intimesplit.test.tsx` (38) and `intimepress.test.tsx` (20) still pass. My own P1 and P2 catch the first two.
 - Drop `typed.length > 1 ||`: a second line added under an UNCHANGED first line is never saved. That is the most ordinary use of D4318. Every existing test changes the first line too. Please add P1.
 - Drop the "still inside the place pressed" check for a ✕: a press slid off a ✕ before the lift still deletes the line. Please add P2.
 - `movedAlong` taking the first of several alike buttons.
 - `pageOf` always the whole document. I think nobody would see this one.
 In copies of the grammar, the split and the box reader, against the cases of `intimesplit`, `intimesadd` and most of the engine cases, retyped by hand:
 - Only one space or dash allowed between IN and TIME: `VL IN  TIME0900` would be lost.
 - `0900IN TIME2` no longer read.
 - The exception looking only at the very next line, not the next timed one: `VL IN TIME 0900`, `RU IN TIME`, `WX`, `1000` would go wrong.
 - The exception asking only that this line names a formation, not that the next one names none.
 - A bare time with an H (`1000H`) counted as words.
 - A span inside a pasted paragraph opening a line.
 - A span opening with any digit opening a line.
 - A pasted `<pre>` losing its breaks.
 - A tab inside a pasted span.
 Three more showed uncaught in my table but are covered elsewhere: an unreadable first time (`intimes.test.ts`), "the next line is only a time" (the no-callsigns test), and a table's own wrapper tags (no effect).

LEAD, not confirmed: lines copied from View-only Sched that open with words. If the browser drops the line boxes there, `<span>VL IN TIME 0900</span><span>RU IN TIME 1000</span>` becomes one line, `VL IN TIME 0900RU IN TIME 10:00`. VL is then in at 10:00, RU has none, and no note shows (W6). By reading, the live app reads it the same way. View-only's spans carry no `itline` class, so only lines opening with their time are recognised. Worth one real copy and paste in a browser.

=== OPEN READINGS ===

(a) Listed in the rows.
D4317:
- Either letter case, hard space, no space: supported, and tested.
- "A dash": supported for the plain hyphen only. `VL IN–TIME0900` with a long dash, or a non-breaking hyphen, is not read and gets no note. Small; adding those dashes to the `[\s-]` in LEAD and TAIL would close it.
- First time in the line counts: supported (D501).
- The box adds the colon and no space: supported.
- Only the whole words IN TIME: supported.
- Figures there that are no clock get the note: supported.
- A break is a space, save where D4318 splits: supported.
D4318:
- Pasted lines split; one table row is one line; more than two lines; order and place kept; one change and one Undo on both pages, a published day's too: supported, except finding 4 for the history.
- Which line joins which: I ran 19 orders and each matches the row. One result to know: with `WX` between VL's timed line and `RU IN TIME` over `1000`, WX goes to RU. The row's words do say that.
- An unreadable time is that line's own: supported for what the app calls an attempt. Not kept for spellings it does not know: `VL IN TIME 9AM` over `RU IN TIME 1000` becomes one line, both in at 10:00, no note. I read the live app the same. The owner's to decide, or file it.
- Two lines for one formation, the earliest counts: supported (D506).
D4319: every reading supported. `09:00IN`, `09:00RALLY` and `09:00VL IN TIME` now get the note.
D4353: built as ruled.

(b) Readings nobody listed.
- The ✕ of the very box holding two typed lines removes only the first; the second stays (P3). A person who sees one box with one ✕ may expect both to go. The owner's to decide. The grip does the same, and a test pins that.
- A clock with a colon against any word now gets the red note: `BRIEF 2:30HRS PRIOR`, `10:00AM`. Supported by D4319's "against any other word". In a line with no readable time, `2:30HRS` is a duration and the note there is false. Rare.
- A remark with three or four figures counts as a timed line: `RWY 360` under VL's line stands alone with the red note. Follows from D4353 and the unreadable-time reading.
- `0900IN TIME0800`: the second time is neither read nor given its colon. Harmless; the first counts.

Where the papers differ: the rulings rows and lines 103 and 104 of the scheduler's page still say "Not built", while `engine-rules.md` and `ui-contracts.md` describe it as built. No difference of meaning found.

=== OLDER FAULTS, NOT WORSENED ===
- `VL0900 IN TIME` (callsign against the time) is lost with no note, while `0900VL IN TIME` gets one.
- `VL IN TIME 09 00` and `VL IN TIME 9AM` alone are lost with no note.
- `VL IN TIME 0900RU IN TIME 1000` on one line puts VL at 10:00 with no note.

=== CHECKED AND FOUND SOUND ===
Who may act:
- With the session turned into a member's between press and lift, leaving the box and the rescue wrote nothing (W8). A given click goes through the ordinary click route, which asks again who he is.
- `leaveInTimeBox` only takes the caret out. The save and the split sit behind the `canEditSched()` check at the top of `routeFocusOut`. The ✕ and "+ In-time" check the right and edit mode before calling it.
- A button on a page no longer in the document cannot be clicked into action.
Typed markup: words such as `<img onerror>` and `<b title>` typed into both halves of a split are drawn as plain words in the box put in at once (W7).
Lost work: a second line under an unchanged one is saved (P1); a press dragged off a ✕ does nothing (P2). By reading, Tab, Enter and Escape keep their places after a split.
Number on another wave: `intimePressed` counts the pressed wave's own lines, so the same number elsewhere cannot mislead it.
Row-number buttons other than the warnings' ✕: by reading, leaving a box re-makes a request's row in place, so I found no second case like finding 1.
Slow lines: 12 strange lines of about 40,000 characters each took 4 ms or less in each of the reader, the fold and the parser. Splitting 2,000 typed lines took 124 ms. I did not time `boxLines` alone; its `\s*\v\s*` step could be slow on a very long run of spaces with no table in it.
Readers of the clock: crew rest, the long day and the SANS seat (`events.ts buildDay`), the wave's header and who is free (`waveInTime`), OIL (`oil.ts fltOilWin`), Auto sort (`reportingSortKeys`) and the note (`reportingIssuesForWave`) all go through `parseReportingLines`. I found no other place reading these lines for itself but the bold time in `html.ts intimeLineHTML`, whose pattern agrees today.
Tests weakened: only `rally-workspan.test.ts` turns an old expectation round. `0800IN TIME + WX/NOTAMS` was told as unreadable and now is not; D4319 allows it, and other spellings took its place in W19 and RF5. In `intimesadd.test.tsx` the patch only adds a test, so against the live app nothing there was reversed. The check that all other lines read as before uses a written-out copy of the old code, not the code under test. The "two rows joined" test in `intimepress` checks only how many lines there are, not their words.

Test files run, one at a time, all passing: `intimes.test.ts` (45), `rally-workspan.test.ts` (27), `intimesplit.test.tsx` (38), `intimepress.test.tsx` (20), `intimesadd.test.tsx` (15). Not run: `rowdrag`, `undo-caret`, `rally-feedback`, `reportnote`, any browser test.
Mine, left in the copy: `src/engine/zz-engine.test.ts`, `src/ui/zz-opus.test.tsx`, `zz-opus2.test.tsx`, `zz-woff.test.tsx`, `zz-mut.ts` and its test, `zz-textedit.ts`, three `zz-m-*.test.tsx`, and the outputs in `zz-scratch/`. Many of my tests fail on purpose, to show a value or a fault.

=== TIDINESS, CHANGED LINES ONLY ===
- `html.ts intimeLineHTML` writes the "what may follow a time" pattern out by hand a second time. Exporting one piece from `reporting.ts` would stop them drifting.
- `docs/file-map.md` says `board.ts` was changed; the patch does not touch it.
- The line choosing `to` in the `pointerup` handler packs four cases into one expression and is hard to follow. Three short `if`s would read better, and finding 1's fix lands there.
~~~

## The report of Astra 1, whole

~~~text
Copy: D:/raptor-work/535/read-astra1
Export: 475e44a98d, with the exclusions specified in the brief.
First heading: Read brief — [INTIME-GLUED-TIME], the finished code (chat 535, 23 Dec 26)
Last heading: Running things
Closing marker: (end of the brief for Astra 1)

Withheld material: I opened none of the withheld documents. The production code and tests themselves contain references to earlier walks and readers, including W7. I encountered those references while reading the changed code. I did not follow them to their reports. No handoff block was supplied after compaction.

Verdict: Changes needed before this goes live.

I found several ways to give a crew the wrong reporting time, including two regressions affecting lines that the live app understands correctly. I also found a genuine edit missing from history, an untouched line creating an amendment, and missing amendment marks while another box holds the caret.

The ordinary split, storage, Undo, Redo and issue paths worked well. The main faults occur before storage, when deciding what constitutes a line or a clock.


FINDINGS

Unless specified otherwise, my test wave is Monday's first flying wave, VL and RU both taking off at 14:00, with no rally entered. The starting lines are “06:00 IN TIME” and “WX 06:30”. I replace the first line in each example. I used freshly entered data throughout.

I wrote and ran failing tests for the findings below. The interface tests used the application in jsdom, as the brief prohibits a browser.


1. HIGH — Pasted styling can turn 10:00 into midnight or give another formation an invented reporting time.

Both Edit Schedule and the Scheduler Board.

Paste this single visible line, with just the last three digits coloured differently.

    VL 1000 IN TIME

The box contents are:

    VL 1<span style="display:inline;color:red">000</span> IN TIME

Actual saved line:

    VL 1 00:00 IN TIME

VL reports at midnight. The unchanged live reader gives 10:00.

A second example is one visible line with 1000 coloured differently.

    VL 0900/1000 BRIEF

The box contents are:

    VL 0900/<span style="display:inline;color:red">1000</span> BRIEF

Clear the other clock by changing WX 06:30 to WX.

The app saves two lines.

    VL 09:00/
    10:00 BRIEF

RU now reports at 10:00. RU should have no instruction from this line.

These contradict D501, D4318 and D4353. Two times in one row of words remain one line. Styling does not create a second row.

Cause: src/ui/textedit.ts, COPIED_LINE and boxLines, lines 66–86. A span beginning with three or four digits, directly following a non-space character, is treated as the start of another row. This is also used by routeReportingInput and routeFocusOut.

The heuristic mistakes a change of styling for a change of line.

Fix:

1. Establish genuine line boundaries when processing pasted content, while its original structure and plain-text alternative are available.
2. Preserve explicit row boundaries, breaks and recognised schedule-line wrappers.
3. Join inline text fragments without inserting anything merely because the next fragment begins with digits.
4. Keep the special handling needed for copied schedule clocks, using evidence that they came from separate rows.
5. Test both examples above alongside the existing clock-first copied schedule cases.

Live comparison: A regression. The previous textContent reading concatenates these inline fragments correctly.

Confidence: High. Reproduced on both pages. The exact clipboard markup produced by a particular external application remains browser-dependent.


2. HIGH — Two lines copied from a read-only schedule can become one, with both formations given the wrong time.

Both editable pages.

Use the read-only schedule rendering of the following two lines.

    VL IN TIME 09:00
    RU IN TIME 10:00

I passed the actual output of intimesInner for those lines into the editable box. I also tested two spans explicitly styled as display:block.

In both cases the saved result was:

    VL IN TIME 09:00RU IN TIME 10:00

The first clock no longer has a valid boundary. RU is no longer recognised as a separate callsign. VL reports at 10:00 and RU takes the other line's whole-wave 06:30.

Expected VL 09:00 and RU 10:00.

There is another form of this failure. A span with white-space:pre-wrap containing the same two lines separated by a literal newline becomes:

    VL IN TIME 09:00 RU IN TIME 10:00

Both formations report at 09:00.

D4318 explicitly includes lines copied from the schedule itself and requires pasted lines to split as typed ones do.

Cause: src/ui/html.ts, intimesInner, lines 1549–1555, emits plain adjacent spans on a read-only face. Their displayed separation comes from styling. src/ui/textedit.ts, boxLines, recognises neither those word-first spans nor the preserved newline outside PRE.

Fix:

1. Give copied schedule rows an unambiguous boundary in both editable and read-only renderings.
2. When copying, supply the corresponding plain text with one newline between schedule lines.
3. Recognise genuine block-level pasted rows, including spans displayed as blocks.
4. Preserve newlines where the source actually displays them, including pre-wrap and pre-line.
5. Keep ordinary source-code wrapping inside a normal paragraph as a space.
6. Exercise whole-row and partial selections from the week, Board, View-only and issued look-back.

Live comparison: The old textContent path also loses these boundaries. This is an expressly promised part of the new job that remains incomplete.

Confidence: High for the supplied DOM and actual read-only renderer output. I did not verify a real browser's clipboard conversion.


3. HIGH — Adding the colon can change 09:00 to 01:09.

A particularly important example is:

    VL IN TIME1:0900

The live reader gives 09:00 before and after its formatting.

The new reader also gives 09:00 while typing. Leaving the box formats it to:

    VL IN TIME1:09:00

The new reader now gives 01:09. Formatting it again produces:

    VL IN TIME01:09:00

I also reproduced this through the real Edit Schedule save path with:

    WAVE 1:0900IN TIME VL

It saves:

    WAVE 1:09:00IN TIME VL

VL reports at 01:09 instead of 09:00.

The first example is a regression on a line that the live app interpreted consistently. The second newly reaches an older ambiguity involving a numeric label followed by a colon.

D4317, D4319 and the first-valid-clock rule require the recognised reporting time to survive the box's formatting. The changed-box contract also requires a stable result on subsequent visits.

Cause: src/engine/reporting.ts, LEAD, TAIL, CLOCK, intimeTime and intimeFold, lines 29–48. Inserting a colon creates an earlier valid clock spanning the preceding single digit and the newly formatted hour. src/ui/html.ts, intimeLineHTML, lines 1486–1488, can then format that new leading interpretation again. routeFocusOut saves the result.

Fix:

1. Identify valid clock positions on the original text.
2. Format those positions without rediscovering new clock starts inside the result.
3. Check that the candidate saved line reads as the same clock and remains unchanged on another formatting pass.
4. Where inserting a colon would create a different earlier clock, retain the original spelling until a safe interpretation is available.
5. Apply the same decision when drawing the leading bold clock.
6. Add before-save, after-save, second-blur and published-day tests for both examples.

Confidence: High. Failing engine comparison against the reversed live code and a failing application save test.


4. HIGH — Changing a flying wave to SC now exposes more crews to the existing hidden-line fault.

On the Scheduler Board, use a VL formation with a crew member, START 14:00, END 16:00, B blank and R blank.

Enter:

    VL IN TIME0900

Leave the box. Change the wave's title to SC.

The SC screen no longer offers the flying wave's In-time lines. Crew rest nevertheless uses 09:00. I obtained 09:00 from both seatIntime and the actual shift event produced by buildDay.

D2064 explicitly requires START, 14:00 here, when both SC boxes are blank.

Cause: src/ui/board.ts, boardChange, around lines 1364–1372, retains the flying lines on conversion. src/engine/events.ts, seatIntime, lines 238–244, tries scReport but falls through to resolveReporting whenever the SC boxes supply no time.

The new grammar makes previously ignored glued clocks effective in that hidden text.

Fix:

1. Make the standalone or SC branch of seatIntime return scReport directly, including its null result.
2. Let buildDay use START when that result is null.
3. Check the shared standalone readers for the same fall-through, particularly window calculations.
4. Retain the flying lines for a later conversion back to flying if that is the intended editing behaviour.
5. Test SC MAIN, spare and the other standalone kinds with blank and filled B/R boxes.

Live comparison: A normal spaced time already exposed [SC-OLD-INTIME-LINE]. The live reader does not recognise this glued spelling. The patch therefore worsens the filed fault and brings it within this review.

Confidence: High. Reproduced by changing the Board's actual title selector and inspecting the resulting crew event.


5. HIGH — Formatting a whole-wave clock can silently remove a formation from its coverage.

Use two formations called VL and 09, both taking off at 14:00. Give the wave just this line.

    0900IN TIME

Before formatting, both formations report at 09:00.

The saved spelling is:

    09:00IN TIME

After formatting, only the formation called 09 has a reporting time. VL has none.

The colon has turned the hour into a separately bounded callsign. The box's own formatting creates a formation-specific instruction that the scheduler did not type.

D500, D504 and D505 preserve callsign scope. D4319 requests a formatting change, with no change of target.

Cause: src/engine/reporting.ts, parseReportingLines, lines 77–96, applies bounded callsign matching to the formatted string. intimeFold creates a new boundary inside the clock.

Fix:

1. Compare the original and proposed formatted line's formation targets as well as their times.
2. Prevent the formatter and leading-clock drawing from creating or removing a target.
3. Decide explicitly whether a numeric callsign occurring inside an already recognisable clock is a callsign at all.
4. Until that is settled, retain the compact spelling where formatting changes scope.
5. Cover numeric callsigns, embedded digits, H/L and punctuation in the round-trip tests.

Live comparison: The equivalent risk exists for older spaced compact clocks. This newly understood glued spelling now reaches it. The previous reader supplied no time for this exact input.

Confidence: High for the engine and save-format comparison. I did not enter the numeric callsign through a separate browser editing gesture.


6. HIGH — A typographic dash can lose an entire reporting instruction without a warning.

Examples:

    VL IN–TIME0900
    VL IN—TIME0900
    VL 0900IN‑TIME

The first two give no clock. The after-label example is also lost without the red note. The before-label example is rejected.

Put the following in one box.

    VL IN–TIME0900
    RU IN TIME1000

The box saves one line:

    VL IN–TIME0900 RU IN TIME10:00

Both formations report at 10:00.

D4317 and D4319's readings say a dash between IN and TIME. They do not restrict that wording to a keyboard hyphen. A phone or copied document can supply these other ordinary dash characters.

Cause: src/engine/reporting.ts, LEAD and TAIL, accept only the ASCII hyphen and whitespace. The separate leading-clock expression in src/ui/html.ts has the same restriction. ATTEMPTS repeats the restricted boundary.

Fix:

1. Define the accepted dash family once.
2. Include ordinary typographic hyphens, nonbreaking hyphens, en dashes and em dashes.
3. Use that boundary for reading, formatting, attempted-clock warnings and leading-clock display.
4. Preserve the scheduler's original dash in the saved text.
5. Test each spelling on both sides of a clock and in a two-line box.

Live comparison: The old reader ignored these glued clocks too. The new job promises the dash reading and presently implements only one spelling of it.

Confidence: High for the behaviour. Restricting “dash” to ASCII would need an explicit owner decision.


7. HIGH — The supposedly whole words IN TIME can end in a digit, and a shared label can hide a valid clock.

First example:

    0900IN TIME2 1100 VL

Live gives 11:00. The changed reader gives 09:00.

Also:

    VL 0900IN TIME2

The changed reader accepts 09:00, although TIME2 is not the whole word TIME.

This contradicts the whole-words qualification in D4317 and D4319.

Cause: src/engine/reporting.ts, TAIL, permits TIME followed by any character other than a letter. A digit is accepted. LEAD uses a different boundary. src/ui/html.ts repeats the permissive ending.

There is a related ambiguity at a shared label.

    VL 2590IN TIME0900

The reader finds no valid time, despite the valid 0900 straight after IN TIME. With:

    0900IN TIME1000

the first time is accepted and the second is left unformatted.

The rulings cover each direction separately. They do not expressly settle a clock on both sides of the same occurrence of IN TIME. My reading is that an invalid first clock must not suppress a valid second one.

Fix:

1. Require complete word boundaries, including digits, unless the following characters constitute an independently valid immediately adjacent clock.
2. Treat the label as context available to both neighbouring clocks.
3. Do not let a failed clock consume the context required by the next candidate.
4. Keep the first valid clock as operative and format all independently recognised clocks.
5. Use the identical rule in the leading-clock renderer and warnings.

Live comparison: TIME2 with a later valid clock is a regression. The live reader ignored both shared-label glued clocks.

Confidence: High for the demonstrated outputs and the TIME2 regression. Owner confirmation is appropriate for the two-sided label case.


8. HIGH — Parts of one instruction can be attached to the wrong timed line.

There are three distinguishable cases.

8a. Breaking the words IN TIME across rows

    VL IN TIME0900
    RU IN
    TIME1000

Saved on both pages:

    VL IN TIME09:00 RU IN TIME10:00

Both formations report at 09:00.

The second instruction is intelligible once its internal break becomes a space. D4317 says that a break that is not a division between instructions is a space. D4318's literal top-down reading, however, does not give either of the last two fragments an independently recognisable clock.

My recommendation is VL 09:00 and RU 10:00. This particular collision between the two readings needs the owner's decision.

8b. An unreadable H clock is treated as a word

    8h00
    VL IN TIME
    1000
    RU IN TIME

Expected under D4318's reverse-order example and its unreadable-clock exception:

    8h00 VL IN TIME
    10:00 RU IN TIME

VL should retain its warning and have no valid instruction. RU should report at 10:00.

Actual grouping:

    8h00
    VL IN TIME 1000 RU IN TIME

Both formations report at 10:00.

The same mistake affects this order before the wave has callsigns defined.

    VL IN TIME0900
    RU IN TIME
    8H00

The first two parts join. The unreadable time stands on its own without RU's words.

D4318 expressly says that a bare time can contain H or L and that an unreadable clock counts as its own line for splitting. The H inside 8h00 should not become an independent word used to assign the neighbouring label.

8c. A visibly incomplete attempted clock inherits another formation's time

    VL IN TIME0900
    RU IN TIME09:0

Actual:

    VL IN TIME09:00 RU IN TIME09:0

Both report at 09:00. There is no warning for RU.

A partly entered colon clock is outside the current attempted-clock pattern. D4318 protects an unreadable clock from inheriting its neighbour's time. It does not specify how incomplete the figures can be before that protection applies. I would refer this boundary to the owner. The present behaviour is particularly misleading after paste.

Common cause: src/engine/reporting.ts, reportingLinesTyped, lines 106–116. Each physical fragment is classified separately. The “has words” test removes only recognised CLOCK matches, while the timed test also considers ATTEMPTS. Those classifications can disagree.

Fix:

1. Recognise a clock-bearing instruction that spans a break inside the IN TIME label before assigning its fragments to the preceding instruction, subject to the owner's answer.
2. Derive “has words” from the same clock and attempted-clock positions used to classify the line.
3. Exclude the H/L belonging to those positions from the word test.
4. Preserve actual formation and activity words.
5. Decide which unmistakably partial clock spellings should stand alone with a warning.
6. Apply the same grouping to typing feedback and the saved record.

Live comparison: The live app never performed the requested multi-line split. These failures arise in the new grouping behaviour.

Confidence: High. Cases 8a and 8c reproduced on both editable pages. Case 8b reproduced directly against reportingLinesTyped and resolveReporting, both with and without defined callsigns.


9. MEDIUM — A real published-day change can disappear from Edit History.

Both editable pages.

First enter and issue this single line.

    VL IN TIME 09:00, RU IN TIME 10:00

RU reports at 09:00 because both times are on one line.

Replace the comma and following space with a line break.

    VL IN TIME 09:00
    RU IN TIME 10:00

RU now reports at 10:00.

The pending count correctly increases by one. The pending list correctly shows the old single line and the two new lines. Edit History receives zero new entries.

D4318 requires one change. D99 distinguishes the net pending list from the history of edits. This is a real change to the schedule and a crew's reporting time.

Cause: src/ui/textedit.ts, routeFocusOut, around lines 381 and 418–419, passes the old and new arrays to markEdit after joining both with comma-space. They become identical strings. src/engine/publish.ts, markEdit, and src/engine/editlog.ts, logEdit, around lines 521–531, consequently discard the history entry.

Fix:

1. Compare the line arrays structurally.
2. Preserve their boundaries in the values passed to history.
3. Render those values unambiguously, for example as numbered lines.
4. Use the same representation for typing, deletion and moving a line in interactions.ts and reorder.ts.
5. Keep the single wave amendment key and single Undo.

Live comparison: The old comma-joined history representation already existed. This newly supported operation makes the collision directly reachable by replacing one separator.

Confidence: High. Reproduced on both pages, including the actual pending words, reporting times and history count.


10. MEDIUM — Visiting an untouched line can create a phantom amendment.

Both editable pages.

Enter a tab between 0900 and H, then issue the day.

    0900<TAB>H VL IN TIME

The stored line is:

    09:00<TAB>H VL IN TIME

Focus it and leave it without typing. The tab becomes an ordinary space. There is now one pending change and an extra history entry.

I also reproduced the unwanted second write after initially pasting:

    <pre>0900<TAB>H VL IN TIME
    RU 1000</pre>

D98 and the changed-box contract require untouched text to remain untouched.

Cause: src/ui/textedit.ts, boxLines, lines 72 and 86. A tab directly inside the editor or inside PRE survives. After saving, intimeLineHTML wraps the leading clock and H in bold markup. On the next visit the same tab is nested inside that markup, so it is interpreted as a cell separator and collapsed.

Fix:

1. Distinguish actual table-cell separators from ordinary text tabs.
2. Recognise the special spreadsheet representation only where there is evidence for it.
3. Preserve tabs nested inside the application's own clock markup.
4. Check repeated blur, Escape, Undo and publication using the saved renderer output.

Live comparison: A regression. The live textContent path preserves that tab.

Confidence: High. Reproduced on both pages, including a newly issued day.


11. MEDIUM — Pending marks are missing while the scheduler moves directly into the next In-time box.

Issue the starting day. In its first line type:

    VL IN TIME0900
    RU IN TIME1000

Click directly into the existing WX 06:30 box and keep the caret there.

The model correctly records one pending change. The screen has three In-time boxes with the correct addresses. Neither changed line has a pending mark.

The actual three data-aln values were:

    null, null, null

Expected:

    1, 1, null

Once the full redraw is allowed, the marks appear.

D2977 and the changed-box contract require the marks under the changed words. This matters while the scheduler is still working down the wave.

Cause: src/ui/textedit.ts, routeFocusOut, lines 421–427. The newly inserted boxes are built without the amendment attributes supplied by itMarks. The original box's attributes are also left unchanged. The caret protection in the day-replacement code correctly preserves that part of the page, so the normal redraw does not immediately repair it.

Fix:

1. After writing and readdressing the lines, obtain their new marks from itMarks.
2. Update the amendment attributes of all surviving boxes directly.
3. Remove obsolete marks as well as adding new ones.
4. Leave the active box and its selection intact.
5. Apply the same refresh after clearing a line.
6. Test both waiting and issued marks while the next box remains focused.

Live comparison: An older held-box repaint could leave the first mark stale. The split introduces additional unmarked boxes through a new insertion path.

Confidence: High. Reproduced on both pages.


12. LOW — A long paste of untimed lines becomes disproportionately slow.

I supplied repeated WX/NOTAMS lines to reportingLinesTyped.

Measured times on this machine:

    250 lines       4.5 ms
    500 lines      14.6 ms
    1,000 lines    52.5 ms
    2,000 lines   198.9 ms
    4,000 lines   761.3 ms
    8,000 lines   approximately 2.1 seconds

The ordinary single-line stress cases, including 50,000-character runs of spaces, marks and hyphens, did not show this problem.

Cause: src/engine/reporting.ts, reportingLinesTyped, lines 106–116. Each iteration reparses the entire accumulated preceding line and constructs and searches the remaining suffix. This happens during input feedback as well as saving.

Fix:

1. Calculate the next timed fragment for every position in a single backwards pass.
2. Carry forward the current group's time, words and targets.
3. Inspect only the newly joined boundary where necessary.
4. Assemble the final strings once per group.
5. Retain a scaling test with long untimed and alternating inputs.

Live comparison: This is new work introduced by splitting.

Confidence: High for the growth pattern. Low practical severity for ordinary scheduler-sized entries. The one-second test threshold was my diagnostic threshold, not an owner requirement.


OPEN READINGS AND GOVERNING RULES

My independent clock rule

A clock has three or four digits, or one or two hour digits followed by a colon and exactly two minute digits. Hours run from 0 through 23 and minutes from 00 through 59. An optional H or L, in either case, may follow, including after whitespace.

Ordinarily a clock is bounded by the start or end of the line, whitespace or punctuation. The complete expression IN TIME provides an additional boundary in either direction. Its case and permitted internal spacing do not affect its meaning.

Use the first valid clock in each instruction. Format recognised clocks with two hour digits and a colon, preserving surrounding words, suffixes and spacing. Formatting must preserve the operative clock and its formation coverage.

An attempted but unreadable clock receives the warning when there is no valid clock in the instruction. Ordinary digits inside words remain words.

My independent joining rule

Read genuine rows in their displayed order. A timed row begins a new instruction after an already timed instruction. A row without a time joins the unfinished instruction above it, or opens the first instruction if there is none.

Where the preceding instruction already has both words and a time, a row without a time opens the following instruction if the next timed row is bare, or if the current row names a formation and the following timed row names none.

An unreadable attempted time stands on its own for this decision. Any timed words qualify under D4353. Formation scope is then resolved independently for each resulting instruction.

D4317 readings

• Either letter case — supported.

• A normal hyphen, hard space or no space between IN and TIME — supported.

• A dash generally — contradicted by the typographic-dash examples in finding 6.

• First valid time is operative, including 1000 VL IN TIME0900 — supported for the ordinary cases. Findings 3 and 7 identify boundary failures.

• Colon and leading zero, with no added gap before the time — supported for ordinary clocks. The formatting must be made stable in finding 3.

• Only complete IN TIME words license the adjacency — contradicted by TIME2.

• Impossible clocks such as VL IN TIME2590 receive the note — supported.

• A break becomes a space where it does not start another instruction — supported for the normal breaks, headings, lists and cells. Contradicted for the clipboard representations in findings 1 and 2. The cross-row label case in finding 8a needs a decision.

• A time immediately before IN TIME does not count — superseded by D4319.

• No altitude or frequency exception in these lines, including 500 FT — supported. FT and FL remain eligible callsigns.

D4318 readings

• Pasted and typed lines split alike — supported for the covered ordinary representations. Contradicted for the specific copied and styled representations above.

• Lines copied from the schedule itself — supported for the tested editable wrappers, Board rows and adjacent clock-first styled spans. Contradicted for the word-first read-only output.

• One pasted table row is one line, with cells separated by spaces — supported for ordinary tables and multi-cell rows.

• More than two instructions split in place, preserving order — supported.

• One split is one change and one Undo — supported in the model, saved rows and normal history. Finding 9 is a history exception.

• Both pages and published days — supported for the normal operation. Findings 10 and 11 remain.

• A timed row starts another instruction unless the preceding group still lacks a time — supported.

• An untimed row normally joins the preceding group — supported.

• Leading untimed words belong to the first timed group — supported.

• An untimed label before a bare clock opens the next instruction when the preceding one is complete — supported for valid clocks, contradicted for the H-form attempted clock in finding 8b.

• An untimed formation label before a timed row naming nobody opens the next instruction — supported for the ordinary cases.

• Callsigns need not already exist for the bare-clock exception — supported for ordinary clocks, contradicted by the unreadable H case.

• VL IN TIME / 0900 / RU IN TIME / 1000 — supported.

• 0900 / VL IN TIME / 1000 / RU IN TIME — supported.

• WX/NOTAMS between two complete formation instructions stays with the first — supported.

• VL IN TIME 0900 followed by RU IN TIME without a clock gives both 09:00 — supported, as disclosed to the owner.

• An unreadable clock keeps its own warning and never inherits a neighbour's time — supported for the explicit 2590 and other complete attempted-clock examples. The broader reading is contradicted by 8b. Partial clocks need the decision in 8c.

• Two instructions for one formation both count, earliest first — supported, subject to previous-evening interpretation under D503.

• BRIEF 1020 and other timed words qualify independently — answered by D4353 and supported. An unnamed instruction covers the formations without specific instructions.

D4319 readings

• A clock immediately before IN TIME counts — supported.

• Either letter case, ordinary hyphen, hard space, no space — supported.

• Typographic dashes — contradicted as above.

• H or L after the time — supported for the accepted clock spellings.

• Insert the colon without an extra space — supported in ordinary cases.

• Other words do not qualify, including IN alone and RALLY — supported for the specified cases. TIME2 is an exception that needs fixing.

• 09:00IN, 09:00RALLY and 09:00VL IN TIME receive the note — supported.

• 2590IN TIME and 25:90IN TIME receive the note — supported.

• First valid time still counts — supported in ordinary cases, with findings 3 and 7.

Additional readings found in the implementation

• Multiple hyphens or combinations of whitespace and hyphens inside IN TIME are accepted. Owner's to decide whether that wider spelling matters. I found no independent harm from accepting it.

• A digit after TIME is a sufficient word ending. Contradicted.

• A clock-shaped span following any non-space character can establish a new row. Contradicted.

• A preserved newline counts as a real break only inside PRE. Contradicted where the text visibly occupies separate rows.

• A single table cell may retain its own internal breaks, while a multi-cell table row is flattened. The multi-cell behaviour is supported by the explicit table-row reading. The single-cell exception is a reasonable additional reading, subject to the owner if a strict one-row rule is intended. I did not count the multi-cell example as a defect.

• Numeric callsigns may be created by inserting a colon inside a time. Contradicted as a formatting consequence. The general treatment of numeric clock components as names needs an owner decision.

• An attempted H clock contains a word for grouping purposes. Contradicted.

• An incomplete colon clock is equivalent to no attempted time. Owner's to decide.

• A break between IN and TIME can prevent recognition of the next instruction. Owner's to decide where the D4317 space rule and D4318 physical-row rule collide.

• Two clocks may share IN TIME between them. Owner's to decide. My recommended reading is that each has an independent opportunity to qualify.

• The original box's own control continues to address the first part after a split. Supported by the in-place ordering reading.

• A cleared box's own delete press becomes a no-op once the blur has already removed it. Supported.

• Tab proceeds to the previously adjacent existing box after a split. Shift+Tab then reaches the inserted instruction. Supported by D550's existing navigation arrangement and consistent with the working gesture I tested.

• Recovering a uniquely identifiable button displaced by the save is reasonable. The new fallback also applies to non-In-time buttons after a text-box blur. That broader reach is an implementation choice warranting coverage outside this feature.

Differences between the written sources

The historical engine grammar still describes older RALLY interpretations. Its later D1995 paragraph expressly replaces them. I used the later rule throughout. Every timed free line is an In-time instruction. The formation's R box supplies rally.

D4317 replaces the stopped D4315/D4316 height treatment. D4318 narrows the break-as-space reading. D4319 answers the before-label question. D4353 answers the timed-words question.

D593's original drag arrangement must be read with D594. The grip belongs on the Scheduler Board alone.

The ruling rows still describe parts of this job as unbuilt. I treated those as the recorded state when the decisions were made. The exported code is the implementation under review.

I found no basis for changing the SC START rule, the existing earliest-time precedence, the previous-evening rule or the existing formation-over-wave precedence.


OLDER FAULTS, APART FROM THE FINDINGS

• [INTIME-LABEL-COLON] A numeric label followed by a colon can already absorb part of a subsequently formatted clock. Finding 3 identifies the additional regression.

• [SC-OLD-INTIME-LINE] A converted SC wave can already read an old spaced flying instruction. Finding 4 identifies the newly affected spelling.

• A numeric callsign can already collide with an older spaced compact clock when that clock is formatted.

• [INTIME-WEEK-STEP-CARET] The separately filed Board navigation problem remains outside this change.

• [INTIME-PUTBACK-MARK] The separately filed put-back mark problem remains distinct from finding 11.

• [VIEWONLY-CHANGE-JUMP] The separately filed View-only jump issue remains separate.

• [INTIME-WORDS-FOLD] The Logic wording exception remains separate.

I found no reason to reopen the disclosed 500 FT interpretation, the untimed trailing RU example or the first-clock example supplied in the brief.


WHAT I CHECKED AND FOUND SOUND

I started with the less commonly used saved and read-only surfaces, then followed the writers and consumers back to the two editors.

Issued versions, saved plans and copies

I checked the original day, current day and issued amendment snapshots, their separate wave lines, the read-only rendering and the reconstruction of the stored week.

For both pages, on ordinary and published days, I entered:

    VL IN TIME0900
    RU 1000IN TIME
    1100 WX

The existing WX 06:30 remained after them in its original relative position.

One Enter produced one history entry and the correct stored array. Two subsequent visits to every ordinary line produced no further history. Undo restored the original stored array. Redo restored the split array.

On a published day the ordinary split produced one pending item with the right before and after words. The changed lines carried their waiting marks after repaint. Issuing the amendment preserved the original version and the new issued version independently. The newly issued lines carried their own published marks.

Rejoining the persisted rows recovered the correct arrays. I also hydrated the saved published Board case and checked the restored working day, original issue and amendment.

A duplicated plan and a saved day template retained independent copies after the original wave was edited again. Applying the template to another day preserved its lines. Selecting the earlier saved plan restored its own lines.

I found no separate duplicate-current-wave command in the inspected paths. Creating a wave from a wave definition is a different operation. It constructs that definition's new wave.

The read-only week, issued look-back, Board and preview renderers should show the appropriate version's lines without editable boxes or working removal controls. The editable week and Board should expose the individual boxes and removal controls. The Board alone should expose the row grips. I found the intended split between those roles and renderers intact.

Editing and control order

I checked ordinary focus loss, Enter, Escape, Tab, Shift+Tab, clearing, splitting, adding, removing, and the Board drag paths.

I found the following sound in the exercised cases.

• The line below a split retains its identity when its delete button was pressed before the save.

• A cleared line's own delete button does not remove its successor.

• A cleared line followed by deletion of another line performs both intended operations.

• A split followed by add or delete can be undone separately, recovering the split first and the original text second.

• The Board's drag targets survive the tested changes in line number.

• The tested caret-retaining click saves the typed lines before adding or deleting.

• The tested displaced Auto sort and add buttons act on their first completed press.

• Dragging a press off the button does not activate it in the tested case.

• Shift+Tab after the forward Tab reaches the newly inserted line. Escape there restores the saved instruction.

• The existing lines below a split retain their correct box, delete and move addresses in the exercised cases.

The relevant production functions were routeReportingInput, routeFocusOut, intimePressed, leaveInTimeBox, routeClick, wireRowDrag, intimeBoxHTML, intimesInner, intimeLineHTML, itMarks, reportNote and refreshWaveReports.

Grammar and downstream use

I compared the independently written reader and grouping rule with intimeTime, intimeFold, intimeLineHTML, parseReportingLines, reportingLinesTyped and resolveReporting.

The generated checks covered 157,872 line evaluations, including repeated cases, and 15,000 generated multi-line boxes. I used punctuation, spaces, hard spaces, tabs, different dash characters, invalid clocks, H/L, adjacent clocks and callsigns including VL, RU, FT, IN, TIME, H, L, a1, A B and W.2.

I separately exercised 2,420 real editor-content and input-feedback combinations using breaks, headings, paragraphs, lists, table rows and PRE. All 2,420 produced the expected notes and left the stored wave untouched during preview.

The independent grouping comparison exposed 225 differences in the generated boxes. These included the attempted-H classification problem. The count represents generated cases, not 225 independent defects.

The comparison with the reversed live reader found these kinds of difference.

• Newly recognised valid glued clocks.

• A newly recognised glued clock becoming the first valid time instead of a later previously recognised time.

• Additional recognised glued clocks being formatted while the operative earlier time stays unchanged.

• Newly warned unreadable clocks next to the recognised label.

• Newly warned colon clocks before other words, as required by D4319.

• The unintended TIME2 acceptance, shared-label and formatting ambiguities described above.

For ordinary single-line strings outside the glued-label family, I found no change in the raw clock or fold result in the generated comparison. The additional warnings for colon clocks against other words are the intended exception.

I found no generated case where a previously non-null raw live clock became null merely by substituting the new raw reader. That is narrower than saying no real time was lost. The saved and rendered paths do lose or change reporting instructions in findings 1–8.

I also checked the generated results for instability after formatting. There were 112 flagged glued cases and 187 other cases, including repetitions and older colon ambiguities. There were 43 leading-display differences after formatting. These counts include older behaviour and overlap. I have reported the concrete harmful classes separately.

I checked formation-specific precedence, a second formation taking a whole-wave instruction, repeated formation times, the evening before, an overnight take-off, a typed R box and timed BRIEF wording.

For a 00:30 VL take-off, 23:30 on the previous evening was correctly earlier than 00:15 and the 23:55 rally. RU retained its own 09:00. The remaining formation received the 10:20 whole-wave instruction.

The exercised waveInTime, reportingSortKeys, fltOilWin and seatIntime results agreed on that example.

I traced the shared reporting interpretation through crew events and rest, the work-span and long-day checks, earned leave, the wave heading and windows, availability, the SANS seat checks, the warning collector, publishing and sorting. I found no additional independent clock reader in those downstream paths that needed the glued-clock expression copied into it.

The main separate clock interpretation that remains exposed is the leading-clock drawing in intimeLineHTML. The SC fall-through is the separate consumer fault described above.

Production test files run

All 43 production test files below passed in their completed runs. I ran one test file per command. Two runs initially lost their place in the machine's shared test booking and passed on retry.

Engine:

    intimes-order.test.ts
    intimes.test.ts
    rally-workspan.test.ts
    rallybox.test.ts
    rulesfirst-1-report-times.test.ts
    rally-consumers.test.ts
    oilworkstart.test.ts

Interface:

    amendretest.test.tsx
    audit-d-rowdrag-stale.test.tsx
    audit-e-halfday-surfaces.test.tsx
    audit-guards-inputs.test.tsx
    bellnotices.test.tsx
    board-heldpanel.test.tsx
    board.test.tsx
    boardkeys.test.tsx
    editlog-writers.test.tsx
    editweek.test.tsx
    fableinp-late.test.tsx
    goesheld.test.tsx
    html.test.ts
    inputs.test.tsx
    intimepress.test.tsx
    intimesadd.test.tsx
    intimesplit.test.tsx
    msq-fix-sched-windows-midnight.test.tsx
    notepub.test.tsx
    odreject.test.tsx
    oilperiod-offer.test.tsx
    oilwait.test.tsx
    peek.test.tsx
    rally-feedback.test.tsx
    reportnote.test.tsx
    reqdoor.test.tsx
    reqrow.test.tsx
    rowdrag.test.tsx
    schedule-tab.test.tsx
    stsaved.test.tsx
    textcaret.test.ts
    tilltick.test.tsx
    tracefocus.test.ts
    unavmark.test.tsx
    undo-caret.test.tsx
    unpublish-button.test.tsx

The test above displayed as odreject is odreject.test.tsx.

Additional throwaway checks

I ran zz-parity.test.ts, zz-grammar.test.tsx, zz-record.test.tsx, zz-consumers.test.tsx, zz-again.test.tsx, zz-storage.test.tsx, zz-drops.test.tsx, zz-reload.test.tsx and zz-finalrows.test.tsx.

The failing independent checks are the evidence for the findings. Early storage checks also exposed mistakes in my own fixture reconstruction and snapshot addressing. I corrected those in new throwaway copies. The final four ordinary/published and week/Board storage round trips all passed.

The additional storage functions exercised included writeSeedRows, wireRows, joinWeek, hydrate, stashGet, daySnapOf, dayCurVer, dayPendingItems, pendItemWords, withDaySnap, commitSetDayApproved, commitPublishALDay, draftDup, draftSelect, addDayTpl and applyDayTpl.

I used a throwaway test configuration importing the project's existing settings, with cache output redirected to the permitted scratch area and default single-file sequencing. This avoided writing through the linked dependencies and a test-loader failure. No production test or assertion was changed.

Test changes

The changed rally-workspan test previously required 0800IN TIME to receive an unreadable-clock warning. It now requires that spelling to be accepted without that warning. D4319 expressly authorises the reversal. The test retains the warning expectation for 0800IN and adds the invalid 2590IN TIME case.

I found no unjustified reversal of an existing expectation.

The large old-reader comparison in intimes.test.ts is useful. Its exclusion pattern also excludes some near-misses containing IN TIME followed by digits. Consequently it cannot establish that TIME2 and all neighbouring boundary cases remain correct.

The join-by-Backspace tests check the number of surviving lines. They would be stronger if they also asserted the exact stored text, the read time and the formation coverage.

The pasted-line tests cover considerable useful ground. Their styled-word example has spaces before the styled clock, so it does not exercise the adjacency that causes finding 1.

The published split tests need the history-separator collision, the held-caret mark check, and the double-blur round trip with the application's own bold clock markup.

Rulings: No new owner decision was made during this review. I have identified the additional readings that need the owner's judgement.

Test guard: I could assess the changed expectations in the exported patch. I could not establish the live trial count or inspect a GitHub guard run from this isolated export.

Walk: Not run, as instructed.

Not checked: A real browser clipboard, actual phone keyboard and touch behaviour, real pointer geometry, a full browser restart, concurrent edits by a second signed-in administrator, and every possible combination of overlapping controls. The stored-row reconstruction and hydration checks cover the saved record. They are not a browser restart. I did not run the whole suite, install anything, open another checkout or change an existing production file.


TIDINESS OF THE CHANGED LINES

The main avoidable repetition is the clock boundary in intimeLineHTML. It already differs in purpose from the engine's matching and is another place that must be kept correct whenever the grammar changes.

The new clock expressions would be easier to follow if one shared operation returned the start, end, validity and suffix of each candidate clock. Reading, formatting, warnings, word classification and leading-clock drawing could then consume that same result.

reportingLinesTyped is short, but its single “opens” expression combines several independent rules and repeatedly rereads the accumulated text. Naming the separate decisions would make D4318 easier to verify and remove the long-paste cost.

boxLines combines recognising pasted structure, guessing schedule boundaries, handling styling and normalising whitespace. Separating those responsibilities would make the distinction between findings 1 and 2 much clearer.

The extraction of intimeBoxHTML is useful. It avoids maintaining two different drawings for a newly inserted line and a fully redrawn one. Its caller should also supply the marks.

Finally, movedAlong searches for an identical button across the containing page after any text-box blur. The job needs displaced-button recovery, but this implementation reaches further than the In-time controls. I would either narrow that reach or add explicit coverage of the other buttons it can now activate.
~~~

## The report of Astra 2, whole

~~~text
D:/raptor-work/535/read-astra2

Exported copy of 475e44a98d, with the exclusions specified in the brief.

First heading: Read brief — [INTIME-GLUED-TIME], the finished code (chat 535, 23 Dec 26)
Last heading: Running things
Closing line: (end of the brief for Astra 2)

Withheld material encountered: The supplied change and its tests contain comments describing earlier observations, including the earlier press and browser checks. I encountered those references in the required code. I did not open the underlying material, any handoff block, evidence sheet, walk, scenario list, other report or skill log. No handoff block was supplied after compaction.

VERDICT — RETURN FOR REPAIR

All 1,100 existing tests across 42 files passed. Additional failing tests exposed two ways to delete something the scheduler did not intend to delete, several ways to give a formation the wrong reporting time, and a missing history entry.

The first finding alone warrants holding this change.

FINDINGS — WORST FIRST

1. Closing the board can still delete a whole wave after it has disappeared from view

High confidence. Reproduced through the mounted application.

Monday, Wave 1, with these lines:

    07:00 IN TIME
    11:30 WX

Replace the first with:

    VL IN TIME 0900
    RU IN TIME 1000

Press down on ✕ Wave. Let the box save and the wave redraw. Before releasing, press Escape to close the board. Release over the ordinary week, within the original button's rectangle.

Wave 1 disappears. Night Wave becomes the first wave.

I repeated this with the second line's ✕. The 11:30 line disappeared after the board closed. With + In-time, a new 09:00H: IN TIME + WX/NOTAMS line appeared after closing.

I also reproduced whole-wave deletion after changing an ordinary Mission box to BVR. The problem extends beyond In-time editing.

Opening the Sort all question between the press and release also allowed the underlying In-time deletion.

Expected under the changed-box control contract and the line-control contract: a dismissed page or a newly opened question must end the outstanding gesture. No concealed control should act.

Cause: ui/textedit.ts, lines 179–234, particularly PRESSED, pageOf, movedAlong, delAgain and the pointerup listener. The saved page can remain connected after being hidden. The replacement lookup accepts its buttons. The In-time deletion path bypasses the release target altogether when the release is inside the original rectangle.

Live comparison: the previous code required the matching button under the release, apart from the special missing-times count. Releasing over plain week content or a question did not invoke the newly introduced search for a hidden replacement.

Repair:

1. Capture the active page, squadron, week, day, plan, wave identity and original action on press.
2. Cancel that press when the page closes, a blocking question opens, the working context changes or Escape dismisses the surface.
3. Restrict replacement lookup to the active, visible, enabled surface.
4. Check that the replacement still represents the captured action and record.
5. Consume the press before dispatching its action.
6. Repeat the test with ordinary boxes, wave removal, line removal, addition, sorting and publication.

Tests: zz-rescue.test.tsx and zz-actions.test.tsx.

I did not reproduce an unintended publication in the equivalent Escape test. I found no evidence of a sign-off being invented by this mechanism.

2. One touch can remove two In-time lines

High confidence in the application's response to the tested event order. Whether a particular phone produces that order remains unverified.

Monday, Wave 1:

    07:00 IN TIME
    11:30 WX
    12:00 NOTAMS

Replace the first line with VL at 09:00 and RU at 10:00. Press the ✕ beside 11:30 WX. Let the touch lift, the box save and the new RU line occupy the old second position. Deliver the browser's click to the replacement second button.

The resulting lines were:

    VL IN TIME 09:00
    12:00 NOTAMS

Both RU and 11:30 WX disappeared.

Expected under D4318 and the changed-box contract:

    VL IN TIME 09:00
    RU IN TIME 10:00
    12:00 NOTAMS

Cause: ui/textedit.ts, sameButton and the click and pointerup listeners, together with ui/interactions.ts, lines 1421–1446. A native click on the wrong replacement proceeds through the normal deletion handler. It does not satisfy the saved press. The delayed recovery therefore issues another deletion. The live line count has also changed again by that point.

Live comparison: the older code already risked acting on a replacement with the old number. The new number-following recovery introduces the second deletion in this split case.

Repair:

1. Associate the native click with the outstanding pointer gesture before ordinary delegated actions run.
2. Resolve the intended line once from the completed text save.
3. If the native click reached another occupant because of that save, prevent its ordinary action and deliver only the intended action.
4. Cancel recovery after any consumed gesture.
5. Exercise the no-click, correct-click, wrong-replacement-click and cancelled-touch sequences independently.

Test: zz-native.test.tsx. The correct replacement receiving its native click passed the separate once-only check.

3. A reporting time can change from 09:00 to 01:09 when saved

High confidence. Reproduced in both the engine and the mounted week.

Monday, Wave 1, VL and RU taking off at 14:00. Enter:

    WAVE 1:0900IN TIME VL

Before formatting, the reader finds 09:00. The saved line is:

    WAVE 1:09:00IN TIME VL

The reader now picks 1:09. VL reports at 01:09.

The same problem occurs with `WAVE 1:0900HIN TIME` and `VL IN TIME1:0900`. In the last example the previous reader found 09:00.

A second formatting pass can also turn the first example into `WAVE 01:09:00IN TIME VL`. Simply visiting the tested saved box did not write that second change. The wrong 01:09 reading was already present.

D4317, D4319 and D501 require the first operative clock to survive the box's formatting.

Cause: engine/reporting.ts, lines 29–47, CLOCK, intimeTime and intimeFold. Inserting a colon creates a new earlier clock across a label and the original time. ui/html.ts, intimeLineHTML, also maintains its own leading-clock pattern.

Live comparison: the plain label-colon problem predates this job. The new grammar newly admits the glued examples and creates a changed interpretation for `VL IN TIME1:0900`.

Repair:

1. Identify complete clock tokens and their original boundaries once.
2. Prevent a label's final number and the following clock's hour from becoming an overlapping clock.
3. Format only when the resulting line retains the same operative clock and formation scope.
4. Use the same token decision for display, preview, saving and subsequent reading.
5. Test the above examples before formatting, after formatting, on a second formatting pass, and after an untouched visit.

Tests: zz-clock.test.ts and zz-history.test.tsx.

4. Ordinary pasted styling can create a new whole-wave reporting instruction

High confidence. Reproduced through an actual In-time box.

Monday, Wave 1, VL and RU taking off at 14:00. Leave no other timed line.

Paste one visible sentence:

    VL IN TIME 0900 BRIEF:1020

Only 1020 is inside a red inline formatting span. There is no break.

The saved result is:

    VL IN TIME 09:00 BRIEF:
    10:20

RU now has a 10:20 reporting instruction. It should have none from this sentence.

Likewise, `VL IN TIME 0900 A` followed immediately by a styled `123` can create a whole-wave 01:23 instruction. A hidden span containing 1020 also contributed a time. Styling the 0900 in `VL IN TIME0900` can insert an unwanted space.

D501 and D4318 retain one operative clock in a single row of words. D4353 applies when there really is a second line.

Cause: ui/textedit.ts, lines 66–88, COPIED_LINE and boxLines. A span beginning with three or four digits can become a line boundary solely because it meets the preceding text without a space.

Live comparison: the former text-content read kept the styled sentence together. This is a new regression affecting lines with no glued clock too.

Repair:

1. Recognise actual line structure and explicitly identifiable schedule rows.
2. Keep ordinary inline styling within its sentence.
3. Exclude concealed pasted content.
4. Preserve clipboard line boundaries when the browser provides them.
5. Test adjacent styled clocks, callsign digits, punctuation, hidden text and genuine schedule copies together.

Tests: zz-paste.test.tsx and zz-history.test.tsx.

5. A copied schedule can lose a real reporting time without a warning

High confidence for the tested markup. Actual operating-system clipboard transformations remain unverified.

Take two read-only schedule lines:

    VL IN TIME09:00
    RU IN TIME10:00

Paste the schedule renderer's own output into the first box of Wave 1, above an existing `WX 06:30`.

The saved result was:

    VL IN TIME09:00RU IN TIME10:00
    WX 06:30

VL reported at 10:00. RU fell back to 06:30. The 09:00 clock ceased to work.

Two explicit block-displayed spans beginning with formation names gave the same result. Two lines in a span preserving newlines became a single sentence instead.

D4318 explicitly includes two lines copied from the schedule itself.

Cause: ui/html.ts, intimesInner, lines 1549–1554, emits ordinary spans for the read-only rows. ui/textedit.ts, boxLines, recognises an editable line class or a clock-leading span, but misses these word-leading rows. It also changes ordinary text-node newlines to spaces except inside PRE.

Live comparison: direct concatenation is an older weakness. This job promises to handle the copy, and its new grammar now gives the joined glued example a plausible wrong reporting time. The ordinary spaced version remains an older fault.

Repair:

1. Give all rendered schedule lines a reliable copy boundary, including read-only lines.
2. Prefer the clipboard's actual row separation over guessing from the first characters.
3. Handle preserved-line-break text separately from source formatting whitespace.
4. Confirm that the week, board, issued schedule and working-copy viewer all copy correctly in both directions.
5. Include formation-first and clock-first lines.

Tests: zz-paste.test.tsx, zz-history.test.tsx and zz-converted.test.tsx.

6. Turning a flying wave into SC newly admits an old glued instruction into crew rest

High confidence. Reproduced through the board's wave picker and the engine.

Wave 1, VL MAIN, 14:00–16:00, B and R blank. Enter `VL IN TIME0900`, leave the box, then select SC.

The old lines remain visible and editable. The + In-time button disappears.

The crew event reports at 09:00. OIL runs from 14:00 to 16:00.

D2064 requires SC MAIN with both boxes blank to start at 14:00.

Cause: ui/board.ts, boardChange, lines 1356–1372, retains the wave's contents on relabelling. engine/events.ts, seatIntime, lines 238–244, falls through to the flying-wave reader when scReport returns no time. buildDay then uses the resulting 09:00.

Live comparison: this is the previously filed SC fault, worsened by this change. The old reader did not recognise `VL IN TIME0900`. Newly typed glued instructions now reach that incorrect fallback.

Repair:

1. Make the standby path return its own B/R result, including a blank result.
2. Let the existing standby START fallback handle blank B/R.
3. Check the same separation in availability, the wave header and SANS.
4. Preserve the owner's decision to retain formations when relabelling.
5. Decide separately whether retained flying instructions should remain editable while a wave is SC.

Tests: zz-standby.test.ts and zz-converted.test.tsx. The meaningful failing observations were the actual 540-minute report and 840-minute OIL start. An exploratory assertion also inspected an event property that is not stored on that event.

7. Removing an earlier wave while the caret remains in another can overwrite the following wave

High confidence in the retained-caret sequence.

On the board, create three waves. Wave 2 has `10:30 IN TIME`. Wave 3 has `12:30 IN TIME`.

While editing Wave 2, type VL at 09:00 and RU at 10:00 in its box. Tap ✕ Wave on Wave 1 without moving the caret. Then leave the box.

The original Wave 2 still contains 10:30. The original Wave 3 now contains both VL and RU instructions. Its 12:30 instruction is gone.

Expected: only Wave 1 disappears. Wave 2 receives its own instructions. Wave 3 stays untouched.

Cause: ui/board.ts, boardMbtn, lines 1065–1078, removes and renumbers waves immediately. ui/textedit.ts, routeFocusOut, lines 370–419, subsequently writes using the old wave number.

Live comparison: the wrong-wave write is older. The split now installs two independently operative reporting instructions on the wrong wave. That is an increased consequence of the new change.

Repair:

1. Finish the active In-time edit before all operations that remove, insert, reorder or replace waves.
2. Capture the intended wave's stable identity before saving.
3. Resolve structural actions against that identity after saving.
4. Refuse a late write when the original wave no longer exists.
5. Repeat with removal above, removal of the current wave, plan replacement and a board held open on a touch device.

Test: zz-actions.test.tsx.

8. The formatting colon can turn clock digits into a formation callsign

High confidence. Reproduced using the board's actual callsign box.

Monday, Wave 1, formations `00` and `RU`, both taking off at 14:00. No other timed instruction.

Enter:

    IN TIME0900

Before saving this is an unnamed whole-wave instruction. After saving `IN TIME09:00`, formation 00 gets 09:00 and RU gets nothing.

D500 and D504 give an unnamed instruction to the whole wave. Formatting the instruction must preserve that scope.

Cause: engine/reporting.ts, parseReportingLines, lines 79–96. The independent callsign search scans the digits of a formatted clock. A colon creates a new callsign boundary.

Live comparison: numeric callsign collisions with ordinary formatted clocks are older. The newly accepted glued spelling now reaches this collision.

Repair:

1. Identify the clock's character range.
2. Exclude its digits and suffix from formation matching.
3. Continue recognising a separately typed numeric callsign.
4. Compare targets before and after formatting and after reopening the box.
5. Include callsigns 00, 09, A1, IN, TIME, FT and names containing spaces and dots.

Tests: zz-baseline.test.tsx and zz-standby.test.ts.

9. A hard space inside a formation name can give its time to everybody

High confidence for the saved result. Whether to normalise callsign whitespace is an owner reading.

With formations `V L` and `RU`, type `V L IN TIME0900`, using a no-break space between V and L. Leave no other timed line.

Both formations report at 09:00. With an existing `WX 06:30` and a separate RU 10:00 line, V L falls back to 06:30 and RU gets 10:00.

The visible callsign appears to name V L. D500's formation-specific scope is lost.

Cause: boxLines preserves that interior space and parseReportingLines compares it with the ordinary space in the callsign literally.

Live comparison: the whitespace mismatch is older. Glued reporting times and multiline pastes newly reach it.

Repair: normalise ordinary and no-break spaces for formation comparison alone, retain the displayed wording, and test specific-over-general precedence with a separate unnamed line.

Tests: zz-history.test.tsx and zz-baseline.test.tsx.

10. A phone-style dash can silently give VL the next line's time

High confidence in the observed behaviour. The precise dash repertoire needs an owner ruling if the written reading was intended to cover ASCII only.

Enter:

    VL IN–TIME0900
    RU IN TIME1000

The first dash is an en dash.

The saved result is:

    VL IN–TIME0900 RU IN TIME10:00

Both formations report at 10:00. There is no red note.

The same clock recognition problem occurs with a non-breaking hyphen, a Unicode hyphen and an em dash in the tested positions.

D4317 and D4319's readings allow a dash. D4318 says an attempted unreadable time should retain its own line and warning.

Cause: engine/reporting.ts, LEAD, TAIL and ATTEMPTS, and the separate leading-clock pattern in ui/html.ts recognise only the ordinary hyphen.

Live comparison: these punctuation variants were already unreadable. The new multiline rule and newly recognised neighbouring clock can now turn them into a convincing wrong instruction.

Repair: agree the accepted dash characters, use one shared word-boundary decision throughout, and ensure an attempted time cannot silently inherit its neighbour's clock.

Tests: zz-clock.test.ts, zz-history.test.tsx and zz-converted.test.tsx.

11. Replacing a comma with a line break can change a published reporting time without a history entry

High confidence. Reproduced on an approved day.

Start with:

    VL IN TIME 09:00, RU IN TIME 10:00
    WX 06:30

RU reports at 09:00 because the first sentence is one line.

Replace the comma and space with a break. Leave the box.

RU now reports at 10:00. The day correctly shows a change. The history still has two entries where the test expected three.

D168, D169 and D99 distinguish the full edit history from pending changes. This is a real edit affecting a crew's report.

Cause: ui/textedit.ts, lines 381 and 417–420, turns both the old and new arrays into the same comma-separated string. engine/editlog.ts, logEdit, lines 521–530, discards the apparently identical before and after values.

Live comparison: the new one-box split makes this possible as a single edit.

Repair:

1. Compare the underlying ordered arrays.
2. Preserve actual line boundaries in the history representation.
3. Format the history wording after determining whether the records differ.
4. Apply the same representation to add, remove, move and sort.
5. Verify the pending list, change history, Undo and Redo independently.

Test: zz-history.test.tsx.

12. Long pasted input can stall the typing check

High confidence in the growth pattern. The measured durations are specific to this busy test machine.

One In-time box containing VL, a long run of spaces and 0900 took approximately:

    5,000 spaces       18 ms
    10,000 spaces      91 ms
    20,000 spaces     408 ms
    30,000 spaces   1,238 ms

Joining repeated untimed WX/NOTAMS rows took approximately:

    500 rows            9 ms
    1,000 rows         35 ms
    2,000 rows        136 ms
    3,000 rows        312 ms

These checks run while typing as well as on leaving the box.

Cause: ui/textedit.ts, boxLines, line 86, repeatedly searches whitespace for a table-cell separator. engine/reporting.ts, reportingLinesTyped, lines 105–113, repeatedly rereads the accumulated sentence and copies and searches the remaining rows.

Live comparison: both expensive operations are new.

Repair: handle table-cell separation during traversal, skip separator cleanup when none exists, precompute the next timed row in a backwards pass, and retain the accumulated line's classification as it grows. Check scaling with ordinary notes and unusually long whitespace.

Test: zz-baseline.test.tsx. The 200 ms assertion was a diagnostic threshold chosen for this review, not a product requirement.

OPEN READINGS

D4317

- Both letter cases — supported.
- IN TIME, IN-TIME, INTIME and an ordinary hard space between IN and TIME — supported.
- Every typographic dash — contradicted by finding 10. Owner to specify the intended repertoire.
- First valid clock wins, including `1000 VL IN TIME0900` — supported in ordinary cases. Contradicted across the formatting collision in finding 3.
- Leading zero, colon and no inserted separating space — supported for ordinary typed text. Contradicted for some styled pastes.
- Whole words only, including rejecting SHOWTIME0900 and FL240 — supported.
- Invalid glued clocks such as IN TIME2590 receive the note — supported.
- A break acts as a space except at an independent reporting line — supported for ordinary structural breaks. Contradicted for the paste cases above.
- Time immediately before IN TIME — settled affirmatively by D4319.
- No special altitude or frequency interpretation — supported. I have not counted the agreed 500 FT behaviour as a fault.
- FT and FL can be formation names — supported by the existing bounded callsign matching.

D4318

- Typed and pasted lines split alike — supported for the ordinary tested structures. Contradicted for the styled and word-first copies reported above.
- Two lines copied from the schedule itself — partially supported. Editable rows and clock-first arrangements work. The actual word-first read-only markup fails.
- A pasted table row is one line, with cells separated by spaces — supported for the ordinary multi-cell rows tested.
- More than two lines split in order — supported.
- New lines replace the original box in place — supported.
- One split is one edit and one Undo on the week and board, including published days — supported for normal edits. History has the separate comma collision.
- Read top to bottom, joining untimed material until an instruction has a clock — supported.
- Untimed material following a complete instruction normally stays above — supported.
- An untimed label preceding a bare time can begin the next instruction without known formation names — supported.
- A named untimed label can begin the next instruction when the following timed material names no formation — supported.
- VL/0900/RU/1000 and 0900/VL/1000/RU arrangements — supported.
- WX/NOTAMS between two complete timed instructions stays with the first — supported.
- A timed VL instruction followed by RU without another time remains one instruction — supported, as already explained to the owner.
- An unreadable attempted clock stands independently and retains its note — supported for the recognised malformed spellings. The unusual punctuation case falls outside that recognition.
- Two instructions for one formation use the earliest applicable time — supported.
- A second timed line stands independently whatever its wording — settled by D4353 and supported.
- The control follows the line through a save — supported for the normal tested press, retained-caret and drag sequences. Contradicted by findings 1, 2 and 7.

D4319

- The time before IN TIME counts in both compact and colon forms — supported.
- Either letter case, ordinary hyphen, hard space and no space between the words — supported, subject to the dash issue.
- H or L after the time, including 0900HIN TIME — supported.
- The box inserts a colon without inserting a separating space — supported for normal typing.
- Other adjacent words remain invalid, including 0900IN, 0900RALLY, 09:00IN, 09:00RALLY and 09:00VL IN TIME — supported.
- Invalid 2590IN TIME and 25:90IN TIME receive the warning — supported.
- The first valid clock still counts — supported apart from the formatting collision.

D4353

Supported. BRIEF 1020 beneath VL IN TIME 0900 becomes an independent unnamed instruction for the remaining formations.

Additional readings found in the code

- `2590IN TIME0900` — owner's decision. The implementation admits digits immediately after TIME when recognising a preceding clock, but does not admit the corresponding preceding digits when recognising the following clock. The tested valid 0900 was missed. I recommend recognising the valid clock after an invalid neighbour.
- Formation names IN and TIME — owner's decision. A formation named IN can be recognised in the spaced sentence and cease to be recognised when 0900 touches IN. The tested unnamed second formation then inherited 09:00. The same boundary question applies to TIME. The product needs to say when the reporting words themselves name a formation.
- Numeric callsigns — formatting must preserve target scope. Finding 8 contradicts that requirement. Whether numeric callsigns should otherwise be restricted is the owner's decision.
- Ordinary and non-breaking spaces inside a callsign — owner's decision, with the practical consequence in finding 9.
- Pressing ✕ on the box that splits removes the first resulting instruction and retains the others — consistent with the original row keeping the first instruction. The precise behaviour is an agent reading.
- Gripping the splitting box carries its first resulting line — the same reading, supported by the supplied tests.
- A one-cell table preserves internal breaks, whereas a multi-cell row flattens them — reasonable reading of D4318. Nested tables and preserved text need an explicit example if a different result is intended.
- A unique identical button anywhere in the saved page may receive a rescued click — contradicted when the page is concealed, dismissed or covered.
- The special missing-times count may be recovered by day and overlapping position — supported for its intended changing wording. It still needs the same active-context protection.

Differences between the written sources

The later rulings resolve most apparent differences.

- D4318 narrows the earlier blanket instruction to treat breaks as spaces.
- D4319 settles the earlier question about times immediately before the words.
- D4353 settles the second line with arbitrary wording.
- D1995 supersedes older passages describing typed RALLY instructions as a separate rally activity. Only the R box now supplies rally.
- D505's separate activity scope remains applicable with that correction.
- D509's later publication treatment distinguishes an out-of-order warning from an automatic publication refusal.
- The older interface description of a routine board header clock is superseded by D947 and D949. The board retains the exceptional previous-day indication.
- The older description of + In-time filling solely from the earliest take-off is incomplete under D510 and D600.
- D593's full original row is archived. D594 supplies the board-only drag boundary and sorting detail.
- The job rows still say “Not built”. The supplied implementation clearly attempts the work.

OLDER FAULTS, SEPARATE FROM THE FINDINGS

- With four valid sign-offs, a retained-caret tap on Publish can issue the previous 06:00 instruction on either page. The subsequent blur leaves the new instructions in the working copy.
- A retained-caret tap on the plan picker followed by copying the plan can put the edit into the new plan while leaving the original unchanged, on both pages.
- A retained-caret tap on the Logic page name can change pages while the schedule model still contains the old words. I did not establish permanent loss in that case.
- Plain number-colon labels can already create an overlapping time when formatted.
- Ordinary word-first read-only schedule spans could already run together on a direct HTML paste.
- The underlying standby fallback, wave-number write and callsign whitespace issues were already present. I have reported their newly reached consequences above.
- I found no separate worsening of the previously disclosed week-step, put-back mark, View-only jump or Logic wording cases beyond the specific findings reported.

WHAT I CHECKED AND FOUND SOUND

Controls and saved records

The ordinary successful route is coherent. The box previews its proposed lines while typing. Leaving it commits the ordered replacement, reconciles the published marks, validates the result, and updates the addresses of the remaining visible boxes and their controls.

- Line ✕ on either page — above, below, cleared own line and following line worked in the ordinary scenarios. The retained-caret tap saves first. A removal gives its removal message.
- Line grip — board only, as D593 and D594 require. Saving before picking up the line, following its changed position and refusing detached drag records worked.
- + In-time — both pages. It saves the active box, uses the earliest applicable typed reporting instruction, otherwise the eligible take-off minus the configured lead, and creates the new line. With no eligible take-off it can create the wording alone. Removing the last line and adding a new one worked.
- + Line — board. Adds one blank formation. In the retained-caret test the original In-time edit survived the subsequent blur.
- Auto sort — board. The active edit is saved before sorting. The early WX instruction moved ahead of VL and RU. Undo restored the original edited order.
- Sort all — board confirmation. The same sequence passed, including one Undo for the sort. Cancellation and read-only refusal are separately guarded.
- Wave ✕ — ordinary focused removal follows the wave's own removal path. The interrupted and retained-caret exceptions are findings 1 and 7.
- Wave drag — both pages. The existing grip path finishes text editing first, checks its source and refuses a detached source or destination.
- Undo and Redo — the split restored the original words and returned both instructions on both pages. Adding or deleting after the split took a separate Undo. D148's own-user restriction remains in the Undo engine.
- Sign-off — a real selection following focus transfer saved the split and the chosen name on both pages. The sign-off is a select control, outside the general button replay.
- Publish — the tested press followed by Escape did not publish. The older retained-caret issue is listed separately.
- Plan picker — ordinary focus transfer saves through the shared path. The retained-caret exception is listed separately.
- Day change — the supplied board test retained the box and then saved its two lines to the day left. The known week-change exception remains outside that assurance.
- ✓ Done — the board closed with both edited lines saved.
- Another box — the receiving box is held during focus transfer. The tests cover pressing through the redraw and keeping later box addresses correct.
- Pucks — a tap followed by leaving the box preserved the edit on both pages. The puck's own placement and removal permissions remain separate.
- Page names — these are outside the general button recovery where rendered as non-buttons. The retained-caret navigation issue is listed above.
- Keyboard — Enter commits, Shift+Enter provides the split opportunity, Escape restores and Tab follows the editable route on both pages. Read-only and issued surfaces remain outside that route. The Tab route does not introduce a new keyboard drag operation.

Press recovery

I checked PRESSED, sameButton, lineAgain, movedAlong, pageOf, delAgain, intimePressed and leaveInTimeBox.

The ordinary replacement, a correct native click, a pointer cancellation, a release outside the press rectangle and ordinary retained-caret additions and removals worked.

I also reproduced a secondary-button release removing a line over otherwise plain week content, and a different pointer's release completing the saved deletion. The listeners do not associate the saved press with one primary pointer. These belong to finding 1's repair.

Native disabled buttons normally suppress programmatic activation. That alone does not protect hidden controls, stale day identities or controls whose permission is represented by surrounding markup. I did not establish a separate disabled-button write or cross-page publication.

Clock consumers

I followed the clock through:

- intimeTime, intimeFold, parseReportingLines, reportingLinesTyped and resolveReporting.
- reportingIssuesForWave, reportingIssuesForDay, flightBrief and reportingSortKeys.
- seatIntime, buildDay, waveInTime and waveWindows.
- validate, workSpan, restIfPlaced and the rest explanation paths.
- fltOilWin and dayOilSpans.
- availByWave, personBusy and slotRules, including sansStart.
- waveHeadTail, sbPrevDay, reportNote, intimeLineHTML, intimeBoxHTML and intimesInner.
- sortDay and the board's section sorting path.

For a normal flying wave, the changed grammar reaches crew rest, long-day calculations, OIL, hours, availability, SANS, headers and sorting.

My independent examples confirmed a 07:00 report, an eight-hour work span, the corresponding OIL window, and an evening-before 23:30 report represented as minus 30 minutes. The latter correctly reached the previous-day indication, SANS, OIL, work span and sort order. A separate crew-rest example produced the expected nine hours against a twelve-hour requirement.

I found no additional independent flying-wave clock reader bypassing the shared reporting interpretation. The special leading-clock drawing and the standby fallback remain the important exceptions described above.

Guards, refusals and notes

- No formation yet — an attempted malformed clock can still produce the red note.
- Formation with no take-off — the malformed-clock note remains available. Chronological comparison waits.
- Cancelled formation — omitted from the normal active-formation timing checks.
- Invalid clock — the reporting line receives the no-recognised-clock explanation for the supported malformed spellings.
- Valid clock elsewhere on the same line — the first valid clock supplies the instruction.
- Timing order — the app identifies the offending stages, distinguishes a suggested brief and points to the R box when appropriate.
- A shared R-box and In-time ordering fault can identify both sources. A fault confined to R is not attributed to the typed lines.
- Reporting-order conflicts are serious warnings. They do not alone constitute an automatic refusal to publish.
- No In-time lines — no line controls appear. A flying wave remains eligible for + In-time. Its other consumers retain their respective fallback rules.
- Standby — ordinary new standby waves lack + In-time and the flying-wave reporting notes. The retained-line exception is finding 6.
- Read-only schedule, issued preview and protected schedule — editing depends on the editing surface and permissions. I directly exercised an issued preview with no editable In-time boxes, add buttons or delete buttons.
- A person losing scheduler permission while typing — the tested blur did not write the proposed lines.
- A changed squadron — the existing entered-on-another-squadron protection rejects the late write and provides its explanation.
- Board sorting, movement and structural actions — role, editing mode and preview checks remain. Sort all rechecks them when confirmed.
- Sign-off — a missing required time is refused first. An outstanding OIL decision can hold the chosen name until Save or Later. A dismissed decision does not acquire an automatic sign-off.
- Publication — the existing checks for required sign-offs, required timings, eligible working state and changed-day conditions remain. These do not guarantee that a retained-caret edit has been committed before the snapshot is taken.
- Undo and Redo — own-user history, intervening edits, unavailable steps and protected operations retain their existing restrictions.
- Already removed lines and detached drag records — refused rather than blindly applied where the corresponding guards exist.

The preview checks depend partly on which controls the renderer supplies. The In-time add and delete handlers themselves check role and editing mode. They do not independently repeat every day-preview check. The replacement mechanism therefore needs the context protection described in finding 1.

What boxLines saves

The following describes the supplied markup fixtures and my own simulated box contents. No browser was run.

- BR — separates candidate lines. Two timed parts become two instructions. A clockless part joins according to D4318.
- DIV and paragraph blocks — separate candidate lines.
- Lists — list and item boundaries create candidate lines. Nested lists and headings worked in the tested example.
- Headings — separate candidate lines. A clockless opening heading joins the following instruction.
- Table rows — separate candidate lines. Adjacent cells become spaces. Multiple cells containing paragraphs stay within their row. A one-cell row retains its internal breaks.
- Nested block structures — traversed recursively. A multi-cell table row flattens internal line breaks, including internal structural breaks.
- Emptied lines — empty candidates disappear. Clearing the entire box removes its stored instruction.
- No-break spaces — retained inside the sentence. They work between IN and TIME. Their treatment inside callsigns is finding 9.
- Ordinary source newlines — become spaces outside PRE. This loses intended breaks when a styled span preserves those newlines.
- Copied grips and removal buttons — excluded from the saved words.
- Copied editable line spans — recognised in the supported structures.
- Copied clock-leading spans — recognised when the preceding arrangement passes the special heuristic.
- Copied word-leading read-only spans — can concatenate, as in finding 5.
- Ordinary adjacent styled digits — can be misidentified as another instruction, as in finding 4.

The supplied comments identify Chromium and WebKit observations behind some fixtures. I did not independently establish the markup generated by Chromium, Safari, Firefox or a physical iPhone. The brief expressly prohibited browser work.

TEST RECORD

All 42 existing files passed, 1,100 tests in total. Each file ran through its own command. Three temporary booking failures were retried successfully.

Engine:

    intimes-order.test.ts                 10
    intimes.test.ts                       45
    rally-workspan.test.ts                27
    rallybox.test.ts                      16
    rulesfirst-1-report-times.test.ts      15
    rally-consumers.test.ts               14
    rally-dated-rest.test.ts               8

Interface:

    amendretest.test.tsx                  45
    audit-d-rowdrag-stale.test.tsx         3
    audit-e-halfday-surfaces.test.tsx      8
    audit-guards-inputs.test.tsx          26
    bellnotices.test.tsx                  47
    board-heldpanel.test.tsx              10
    board.test.tsx                       156
    boardkeys.test.tsx                    22
    editlog-writers.test.tsx              15
    editweek.test.tsx                     22
    fableinp-late.test.tsx                 4
    goesheld.test.tsx                     25
    html.test.ts                          44
    inputs.test.tsx                       75
    intimepress.test.tsx                  20
    intimesadd.test.tsx                   15
    intimesplit.test.tsx                  38
    msq-fix-sched-windows-midnight.test.tsx 8
    notepub.test.tsx                      11
    odreject.test.tsx                     17
    oilperiod-offer.test.tsx               5
    oilwait.test.tsx                      94
    peek.test.tsx                         19
    rally-feedback.test.tsx                7
    reportnote.test.tsx                    8
    reqdoor.test.tsx                      58
    reqrow.test.tsx                       20
    rowdrag.test.tsx                      34
    schedule-tab.test.tsx                 55
    stsaved.test.tsx                       6
    textcaret.test.ts                      3
    tracefocus.test.ts                     2
    unavmark.test.tsx                     33
    undo-caret.test.tsx                    3
    unpublish-button.test.tsx              7

Additional throwaway tests run:

    engine/zz-clock.test.ts
    engine/zz-standby.test.ts
    ui/zz-actions.test.tsx
    ui/zz-baseline.test.tsx
    ui/zz-converted.test.tsx
    ui/zz-history.test.tsx
    ui/zz-native.test.tsx
    ui/zz-paste.test.tsx
    ui/zz-paths.test.tsx
    ui/zz-rescue.test.tsx
    ui/zz-routes.test.tsx

The last ten route checks all passed. They exercised real sign selections, Undo and Redo, puck taps, addition of a formation, Auto sort, Sort all and interrupted publication through the mounted application. The exploratory files intentionally contain failing assertions. I left them in the permitted locations.

The significant interface functions exercised include routeFocusIn, routeReportingInput, routeFocusOut, routeScheduleTab, routeClick, wireRowDrag, boardMbtn, boardChange, boardTab, askSortAll, sortAllCommit, signPick, openScheduler, closeScheduler, globalUndoEngine, markEdit and logEdit, alongside the reporting and rendering functions already named.

Rulings: No new owner ruling received. D4319 authorises the changed expectation for `0800IN TIME + WX/NOTAMS`. It previously received the unreadable-clock note and now counts as 08:00 without that note. The malformed examples retain coverage through `0800IN` and invalid times.

Not checked: Physical mouse and phone event delivery, actual clipboard conversion, focus geometry, the rendered amendment underline under D2977, every combination of device and gesture, and the live checkout. Live comparisons used the supplied removed code, including an independently exercised copy of the original clock expression. The external test-guard flags and current trial count were unavailable in this isolated export. I cannot certify the 10-change trial count.

No existing file changed. No commit or push.

TIDINESS — CHANGED LINES ONLY

The shared clock expression is an improvement. The separate leading-clock expression in the renderer and the numeric-span expression in the paste reader still duplicate important grammar decisions.

The press recovery is now difficult to audit. One nested expression chooses among the current hit, a renumbered line, a missing-times count and a search for an identical button. The intended action, whether recovery remains allowed, and where the replacement may be found should be separate decisions.

The line splitter repeatedly parses the accumulated output and copies the remaining input. Both can be removed with a single backwards classification pass and an accumulated record.

The changed tests are useful, particularly the normal split, published-day and neighbouring-control coverage. The press helper labelled as a mouse uses a MouseEvent without an explicit pointer type and relies on zero-sized simulated rectangles. It does not exercise genuine mouse timing or realistic replacement geometry. The Backspace-related checks should assert the complete saved wording as well as the line count.

The malformed-clock expectation change is justified. I would retain an explicit positive blank-take-off check for `0800IN TIME` alongside the replacement negative example.

The most important simplification is to give each press one intended action, one live context and one opportunity to act.
~~~
