# Evidence sheet — a time typed against IN TIME counts, and two lines in one box are two ([INTIME-GLUED-TIME], D4317, D4318, D4319, 22 Dec 26)

Branch `claude/intime-glued-time-532`, built by chat 532 (the time after the words) and chat 533 (the time before them, two lines in one box); the faults at a press fixed by chat 534. A blank cell is a thing nobody has walked yet.

## The eight answers and the tier — FULL, high risk

1. Money — YES: OIL runs from the in-time. 2. The published record — YES: a line typed on a published day goes out in its amendment. 3. Saved data — NO: the lines are the same text; no shape changed.
4. A shared drawer — NO: nothing drawn differently. 5. A new gesture or mode — NO. 6. A new surface — NO. 7. Roles — NO. 8. The warning list — YES: `IN TIME2590` now gets the "no recognised clock" note.

## What changed

1. `VL IN TIME0900`, `VL IN TIME09:00` are VL in at 09:00; the box writes `VL IN TIME09:00`. On the live app both give no in-time and no note.
2. `0900IN TIME`, `09:00IN TIME` are in at 09:00 (D4319). On the live app the first gets the red note, the second is lost with none. `09:00VL IN TIME` (a clock against another word) now gets the note `0900VL IN TIME` always had.
3. Two lines typed or pasted in one box, each with a time, become two In-time lines on leaving it (D4318): one change, one Undo, both pages, a published day too. A line with no time joins its neighbour; `reportingLinesTyped` says which. On the live app `VL IN TIME 0900` over `RU IN TIME 1000` is saved `0900RU`, VL in at 10:00.
4. What a real browser leaves in the box was looked at first for eleven ways of typing and pasting (`D:/raptor-work/533/probe-paste.mjs`): two lines copied off the schedule itself arrive with no line break at all, so the app looks for the bold time standing against the words before it.

## The roll-call

Every reader goes through `reporting.ts parseReportingLines`; every typed write through `textedit.ts` and `intimeFold` (searched 22 Dec 26). The drawing is unchanged.

| Place | Shows the line as saved | Usable there | What else is painted there | Scenario, picture |
|---|---|---|---|---|
| Edit Schedule's week, desktop | YES | YES | the amendment's marks, the note: right | W1, W3–W6, W8–W10; desk-W3-3-week |
| Edit Schedule's week, phone | YES | YES | the same | the same, phone-W3-8-week |
| Scheduler Board, desktop | YES | YES, once W7 was fixed | the grip, the landing line: right | W1–W10; desk-W2-slow-typed1-WX-settled |
| Scheduler Board, phone | YES | YES | the same | W1–W10, X4; phone-W2-slow-typed1-NOTAMS-settled |
| View-only Sched, member and admin | YES | NO, because read only | marks: right | W3, W10, X8; desk-W10-18-member |
| A look back at an issued version | YES, its own lines | NO, because read only | nothing waiting shown | W3, X5; desk-W3-5-original |

| Reads the clock | The same as `VL IN TIME 0900` | Scenario |
|---|---|---|
| Crew rest and its warning | YES | X1 (no case found where the in-time itself decides the next day's rest; the tests hold it) |
| The long day, Insights' work hours | YES | X1, X6 |
| OIL Earn and the Leave War | YES, before and after publishing, AL1, Undo, a reload | X2 |
| The wave header, the free-crew strip, the SANS check | YES | X1 |
| Auto sort, Sort all | YES | W7 |
| The red note and the warning list | YES | W8 |
| "+ In-time"'s fill | YES | W4, W9 |

| Records it | Right on screen | Scenario |
|---|---|---|
| "N pending", the changes window, the history | YES, 1 pending naming the old line and both new | W3, X3 |
| Undo, Redo, a reload | YES, one step | X3 |

## The tests and the breaks

Failing first: 12 of the engine's new tests and the box's one on the live app's code (`D:/raptor-work/532/red-engine.txt`, `red-box.txt`); 22 of the split's on the code before it (`D:/raptor-work/533/red-split.txt`). Green after. The breaks: `scripts/handpass/breaks/intime-glued-532.json`, 43; on f41f22643c every one caught but "a line's own box copied opens a line", which has a test since.

**Tests that now expect the opposite (D4303):** `0800IN TIME + WX/NOTAMS` expected the "no recognised clock" note (`rally-workspan.test.ts`, W19 and RF5) and now expects none: it is 08:00, by his D4319. Two lines in one box, each with a time, expected one joined line (`intimesadd.test.tsx`, this branch's own) and now expect two, by his D4318.

## The host's own look, before the walk (chat 533, 22 Dec 26)

`scripts/handpass/its-host.mjs` on index-CunQmbyX.js, desktop only: typed with Shift+Enter and left by Enter, two lines saved and drawn, one Undo, Redo, a reload; two lines copied off Edit Schedule's own boxes and pasted in one box, two lines; the board, `0900IN TIME VL` over `RU IN TIME1000`, two lines at 09:00 and 10:00; no errors. View-only Sched lets nobody select its words, so nothing can be copied from there. The phone half has NOT run: the script stopped on its own mistake, since mended. Not the walk. Output and pictures: `D:/raptor-work/533/host/`.

## The faults both designers predicted, reproduced and fixed before the walk (chat 534, 22 Dec 26)

`scripts/handpass/its-press.mjs`, each control pressed 100 ms with two lines typed and the caret still in the box, both pages, desktop and phone. Before: `D:/raptor-work/534/before/`, `before2/`; after: `after/`, all as wanted.

| Pressed | Before | Now |
|---|---|---|
| A neighbour's ✕ below | the press was lost, nothing deleted | that line goes |
| A neighbour's grip below, slow and quick | the new RU line was carried | the line pressed |
| A CLEARED line's own ✕ (the live app does it too) | the line below was deleted as well | only the cleared line |
| A cleared line, then the ✕ below (the live app too) | lost | that line goes |
| ✕ and "+ In-time" by an iPhone's tap, the caret staying in (seen in a test only; no iPhone here) | the typed lines lost, or written over a neighbour | saved first |
| Two pasted rows joined with Backspace | could still split (what both engines leave was looked at) | one line |

The board's day arrow with the caret left in: the box is held and saved on its own day once the caret leaves, as before. Found beside it, older, filed: [INTIME-WEEK-STEP-CARET]. Right before and after: a ✕ above, the desktop's day chips, a bold time cut or retyped. The box's OWN ✕ with two lines typed takes the first and leaves the second: no ruling, put to him.

Failing first: 14 of `ui/intimepress.test.tsx`'s 17 (`D:/raptor-work/534/red-press.txt`); the cleared line's own ✕ was failing in the browser only, its test given the browser's layout since.

## The sizing (the order's §7.0)

1. **Type:** A (a rule inside one shared calculation), C (a box that splits, controls pressed with the caret in it) and G (publish, Undo, a reload).
2. **Only a walk finds:** real presses with the caret still in the box, real paste, WebKit's taps, and readers left on the old joined line. The tests cover each way of pasting, the readers' arithmetic and the published day's count.
3. **The ledger:** the heights walk beside this one (28 scenarios) found faults no test had; presses held like a hand's found the five faults above in two minutes.
4. **Chosen:** 18 scenarios, `docs/superpowers/briefs/2026-12-22-intime-glued-walk.md`, from both lists: walker 1 on his PC, ten, phone and desktop, signs off; walker 2 in Claude's cloud, eight, desktop and WebKit's phone. About 45 to 75 minutes each, side by side.
5. **After:** its row in the ledger.

**The lessons (D4057), checked once:** 1, 25, 32: X1, X2, X6, W3. 2, 20, 26: W2. 3, 27, 28, 30: W1, W4, W10. 4, 12, 17, 19, 23: W3, W10. 5, 15, 22, 23b, 24, 31: W10 (no bar or page height is touched). 6, 10, 14, 21: X4, W4, and the look on his iPhone. 8, 9: no approved drawing and no table changed; the pictures of W10. 16, 33: W8. Cannot apply: 7 and 13 (no scrolling or pinch), 11 (nothing depends on what fits), 18 (no print or download changed), 29 (nothing reads today's date).

## The walk's finds

Both walkers walked 399724f101 (index-BwtqKuoX.js), Opus 5.6. **Walker 1** (his PC, high, signs off; 23:14–23:51, about 9 min of it waiting; 449,000 tokens): 19 of 20 rows PASS, 1 FAIL. **Walker 2** (Claude's cloud, its level not shown; 26 min): X1–X8 PASS, 205 pictures. Reports and pictures: `D:/raptor-work/534/walks/`.

1. **W7, FAIL, older, fixed (chat 534):** a time of the evening before puts "(prev day)" in the wave's heading as the box is left; its buttons slide along under the mouse and the press (Auto sort, "+ In-time", "+ Line") was lost, one line retyped the same. Failing test first (`intimepress.test.tsx`, "moves along"); `textedit.ts movedAlong`. Re-walked by the host with real presses, both pages and sizes, and every ✕ again: 54 checks, all right (`D:/raptor-work/534/after2/`, index-RQzonjGF.js).
2. **For him:** the box's own ✕ with two lines typed takes the first and leaves the second; Tab goes from the box past the new line to the next old one.
3. **Left, each the same for lines typed separately:** `09:00VL IN TIME` over `RU IN TIME 1000` names VL and also says "RU: reporting line 1 has no recognised clock"; two rows joined with no space (`VL IN TIME 0900RU IN TIME 1000`) keep 0900 unread, with no note; Publish pressed with a line still being typed saves it, which clears the four names, and only "4 to sign" says so; 5,000 pasted spaces are kept.
4. A mouse cannot select across two boxes, so "two lines copied off the schedule" can be done only by the browser's own selection handles, if at all.

## The code reads

**Round 1, 23 Dec 26 (chat 535), on 475e44a98d:** Astra 1 (the saved record), Astra 2 (every press), a fresh Opus (the security read), each 6.3 or 5.6 on high, blind. All three: changes needed. About 20 finds, every one reproduced by the host (32 of its tests fail on this code; the SC one read in the code); the list, what the live app does today and the reports whole: `docs/superpowers/briefs/2026-12-23-intime-glued-reads.md`. No find lets anyone act who may not. Found by one reader alone: Opus the warning's ✕, the switched window, the pasted ✕; Astra 1 the tab, TIME2, the joining of `8h00`, the missing marks; Astra 2 the closed board, the double delete, the hard space. By all three: the lost history line, the read-only copy. **The walk missed them** because no scenario closed the board in mid press, pasted words with a figure in colour, or typed a number and a colon before the time.
Astra 2 calls the press rescue's design wrong, so a fresh Fable redesigns (D4340): the order, `docs/superpowers/briefs/2026-12-23-intime-glued-redesign-order.md`.

## The redesign (chat 538, 23 Dec 26): what changed, and its walk

**Why:** round 1's reads (above) called the press rescue's design wrong. A fresh Fable redesigned it, a fresh Fable and a fresh Opus read that blind (his D4403), a fresh Opus checked the host's mend; Opus built it, each fault's test failing first. The design, the reads and the check: `docs/superpowers/specs/2026-12-23-intime-glued-redesign.md`, `…/briefs/2026-12-23-intime-redesign-reads.md`.

1. **A press on any button with the caret in a changed schedule box** leaves the caret in; the click leaves the box (its save) and the same click then does the button's job, in one turn, before anything is redrawn. The stand-in click and its guesses are gone. Left alone: Undo, Redo, the bell (D4258), the Blue/Red question.
2. **A warning's ✕** names its warning by its key. 3. **A paste** brings plain words only. 4. **One scan** finds a line's times; a colon that would make another time is not written; a half-typed time stands alone with the red note (D4405); `09:000` is no clock and gets the note. 5. **Another window** looked at half way through a line leaves the words and the caret.

**Step 0, the browser facts on the built app** (`scripts/handpass/itr-oneturn.mjs`; `D:/raptor-work/538/build/step0.txt`): Chromium and WebKit, mouse and tap, seven controls each: one click, no redraw between save and button, menus at their buttons. Not re-run after the bell and the store chip were changed.

**GitHub's run of the first build (78f728aa97)** found what no reader had: the bell took the caret away (three of D4258's tests), mended at once.

**The rows to walk again** (the roll-call above stands: nothing new is drawn): every control of both pages pressed with a changed box is a new route, so the walk's R1 to R7 and Q1 to Q10 cover the pages, and the list test in `ui/intimepress.test.tsx` names each click place the rule does not reach.

### The sizing (§7.0)
1. **Type:** C (every button pressed with the caret in a box), A (the time reader), G (publish, Undo, a reload, another window).
2. **Only a walk finds:** the real order of press, save, redraw and act on each surface; native lists; real windows; a finger. The tests carry the spellings, the paste shapes and every button beside every box in jsdom.
3. **The ledger:** the walk above passed 19 of 20 rows and the reads then found about 20 faults: it closed no board in mid press, pasted no coloured figure, hid no warning. All three are rows now (R3, R8, Q4).
4. **Chosen:** 20 scenarios, `docs/superpowers/briefs/2026-12-23-intime-redesign-walk.md`, from both designers' lists (Astra 18, Opus 18, every one placed): walker 1, ten, signs off; walker 2, ten. Both in Claude's cloud (each over 15 minutes, D4370), desktop and phone. About 45 to 75 minutes each, side by side.
5. **After:** its row in the ledger.

**The lessons (D4057), checked once:** 1, 25, 32: Q8, R9. 2, 20, 26, 30: R2, R3, R4. 3, 27, 28: R1, R5. 4, 12, 17, 19, 23: Q3, R10. 5, 15, 22, 23b, 24, 31: R1, R10. 6, 14, 21: R4, R8, and his iPhone. 10: Q7. 16, 33: R7, R9, Q2. Cannot apply: 7, 13 (no scrolling or pinch), 8 (the bold's drawing is not built), 9 (no table changed), 11 (nothing depends on what fits), 18 (no print or download changed), 29 (nothing reads today's date).

### The walk (23 Dec 26, both in Claude's cloud, on fdd8a0eaf3, index-BvqLFgZL.js)
**Walker 1** (signs off; 05:02–06:28): 10 of 10, no FAIL, eleven oddities, none new against the live app where compared; 1,419 pictures. **Walker 2** (05:06–06:00): 10 of 10 walked, three FAIL rows; 518 pictures. Reports and pictures: `D:/raptor-work/538/walks/`.
1. **Q10, FAIL, fixed (dcb3229a7f):** moved to another squadron at midnight with a line half typed, a press on the old squadron's Monday, still on screen, acted on the new squadron's: ✕, "+ In-time" and Make public new with this job, Publish day on the live app too. Now a press on a week drawn for the squadron left is no press: the box is left, its words refused, the week drawn again (`ui/msq-oldpage-press.test.tsx`, 21 tests). **Left, older, by reading:** a list already open at midnight (plans, + Wave, Templates, stores), and a puck in the hand as it passes.
2. **Q9, the bell by mouse** takes the caret and saves the line: the live app the same, nothing lost, D4258's tests stand; the walk's brief claimed too much. Left.
3. **Q4, two quick ✕ on warnings:** the list moves up after the first, so the second takes the next one; older (the live app loses the first press as well). Filed with the other older oddities: [SCHED-PRESS-ODDITIES].
4. **To tell him:** a WhatsApp message pasted with its stamp counts the stamp's time; an Excel cell of two lines copied with its neighbour is one line, RU then in at VL's time with no note. The live app reads both the same.

### The re-walk of the midnight fault on this PC, and the code reads (23 Dec 26, 07:40 to 09:16)
**Reproduced** in a real browser by a fresh Opus, mouse, desktop 1536: nine presses changed 149's day on fdd8a0eaf3 and none on 6d39ea2f6b (`D:/raptor-work/538/walks/rewalk-1.md`). The finger, the right button and the ordinary presses were not walked: the PC was another chat's.
**The code reads (D4403), on 6d39ea2f6b, blind:** a fresh Fable, and a fresh Opus in Astra's seat (its allowance is out until 27 Dec, D3464: nothing owed). Neither could run a test file (the PC held).
1. **Both: a section's or a wave's grip still reached the new squadron's day.** The first mend had failed, so a fresh Fable found the cause and redesigned (D4340): the week's own paint puts down what he holds and draws the new squadron's week whole, at once; no check at any button. Built smaller than designed, from one place (`ui/pagemove.ts`, 6de989009d, e96e797356; `ui/msq-move-putdown.test.tsx` replaces `msq-oldpage-press.test.tsx`).
2. **Both, two halves of one: a row joining a line took its red note away** (`IN TIME RU 10:` over `WX/NOTAMS`): fixed, 2ea47e073d.
3. **The Opus: a duty role picked by mouse left the caret nowhere:** fixed, 597dc98fb1; to be looked at in a browser.
4. **The Fable: a press might skip the OIL question raised by leaving a box:** could not be made to happen (those boxes raise none, D739, D740); nothing changed.
5. **The builder: a time half typed on the Scheduler Board at midnight is saved into the new squadron's day** (`board.ts boardChange`; older): mended.
Also: the Leave War's flash test looked once a second for a flash of 0.7 seconds; it now looks ten times a second (fce6246a59).

### The breaks
`scripts/handpass/breaks/intime-glued-532.json`: 135, every one caught (GitHub, 51182145334, 51193616536, 51195782813). The first run left 31 uncaught: 29 rules had no test and have one now; 2 were taken out, another line doing the same job. 1 to 74 were not run again after the midnight mend, which touches none of their lines.

### Tests that now expect the opposite (D4303), for him before it goes live
- `timeguard-screens.test.tsx`, the second N4 (live): a press slid off a button used to leave the time saved and no caret; now the caret is still in the box and nothing is saved until it is left. **His M4 allowed it (D4408, 23 Dec 26).** N3 and the first N4 are one test in the new order, same outcome.
- On this branch only: `intimepress.test.tsx`, "a press dragged off", the same; `intimes.test.ts`, the old colon expected only where no time changes (`WAVE 1:0900`: his M3, since answered: saved as `WAVE 1: 09:00`, D4407, built); a line with `09:000` left out of "reads as it did".

### The second fix read and re-walk 2 (23 Dec 26, 10:00 to 10:52, on 9038b0baaf)
**Re-walk 2** (a fresh Opus on the PC, mouse and finger): every midnight case PASS; the build before showed the fault. Two older faults met: a lit store does not come off by finger (he then met it on his iPhone: [STORE-CHIP-FINGER]); a right click lost after two rows typed ([SCHED-PRESS-ODDITIES] 9).
**The reads** (a fresh Fable, a fresh Opus in Astra's seat): the four fixes held. New, older: "Cancel line" and "Sort all?" open at midnight wrote to the new squadron (the Opus, by failing tests), and so did the stores list: mended in fbff41bad7, f156ffb2cd, d822f6e6f8.

## The last batch (23 Dec 26, from 11:00): his answers, the older faults, the finger's tap — FULL, high risk
One walk, one set of reads, one merge (the host's call, D1087). **What it adds:** the bold time (D4423), a split told in "All changes" (D4406), `WAVE 1: 09:00` and `W1: 09:00` (D4407), a bare hour's red note (D4409); [SC-OLD-INTIME-LINE]; [INTIME-PUTBACK-MARK]; the windows at midnight; [STORE-CHIP-FINGER]: a jet's lit store and a sim row's empty "+" are real buttons.
**The finger's fault:** an iPhone's browser gives a finger's tap to the nearest thing it knows takes a press; a word the page listens for from above is not one. **Why the earlier walks missed it (D4057):** each pressed a store by mouse, or by a finger in Chrome, which has no such fault, or by a scripted press sent straight to it; none tapped every small control in the iPhone's own kind of browser. The kind of gap: a control checked with another device's finger. Measured before: 21 of 28 stores missed on the week, 43 of 43 on the board, 12 of 12 sim "+".

**The roll-call, the places the batch touches**
| Place | The bold | The buttons | Old lines on SC, AVALON |
|---|---|---|---|
| Edit Schedule's week | has it | has them | drawn plain, count for nothing |
| The Scheduler Board | has it | has them, the sim "+" too | the same |
| View-only Sched, a member's page | has it | must not: words, only read | the same |
| A saved plan, a look back, both pages | has it | must not: only read | the same |
| The next-week peek | must not: it draws no In-time lines (as live) | must not | must not |
| Crew rest, long day, SANS window, bands, "Busy before", Insights | reads the same one time | — | go by START, or a typed B or R |

**On the PC, by the host** (cb01ce7af6, then b790c468fa): every store and empty "+" tapped in WebKit at 390, 90 of 90 land; 413 stores, seats and boxes measured before and after: 7 were 3px shorter, mended, then none different; the drawing check of the bold, 26 parts, none different; a store pressed with a man lit, a highlight on, History on, a "+" armed: as before.
**The walk** (18 scenarios from two fresh Opus's lists, blind; two fresh Opus in Claude's cloud, 12:37 to 13:46, on cb01ce7af6; reports `D:/raptor-work/538/walks/cloud-batch-1.md`, `-2.md`; 468 and 530 pictures):
1. **Walker 1** (signs off): V1 to V8 PASS. V9, the everyday round: one FAIL, **older, the live app the same**: the first press on an empty seat, or on a name, straight after typing in a box is lost ([SCHED-PRESS-ODDITIES] 3, now first in line).
2. **Walker 2:** X1 to X9 PASS. On the live app the same scripts fail at X1, X2, X3, X4 and X7, so they can fail.
**The reads** (blind, on cb01ce7af6: two fresh Opus in Astra's seats, a fresh Opus for security and the rulings, a fresh Fable; Astra out of allowance, nothing owed):
| Find | By | What was done |
|---|---|---|
| With History on, a lit store's gold dot stood on its letters | the three Opus, each alone | real, this batch's; fixed, seen failing first |
| `WAVE 1:09:0` and its kin read 01:09 with no note | an Opus, the Fable | real, older; fixed (D4407 with D4405, the agent's reading) |
| `RU IN TIME 10,` had no note and joined VL's line | the Fable | real; fixed (D4409) |
**The last fixes read again** (a fresh Opus, a fresh Fable, blind, on 51f1beb69d): both found that the second mend took `WAVE 12:00: VL IN TIME` from 12:00 to no time, and had turned an older expectation round (`WAVE 12:30:00`): this batch's, never live; cured by telling a slip only after a one-figure number, shown on the three versions side by side.
That cure read once more (a fresh Opus, a fresh Fable, on e41e2c46a4): ready; its limits named (`WAVE 9:00: VL IN TIME` gets the note).
**S1 A (D4425)** and the last fixes in the real app (the PC, the joined build index-CQ3yd1gg.js, 14:40): the four last spellings typed on the week and the board, desktop and phone, 9 of 9 each, and the same after a reload; a wave turned SC and AVALON from the title list: no line, no "+ In-time" on the board, Edit Schedule or View-only, kept through a reload, back and bold with the flying title; the build of the night before drew them (`kept/2026-12-23-intime-glued-time/s1-sc-hides-lines-phone.png`). Met beside it, older, the old build the same: the title list pressed straight after a line is typed and left with Tab loses the press ([SCHED-PRESS-ODDITIES] 3).
**S1 read** (a fresh Opus, a fresh Fable, blind, on eb00b902b3; by reading, the PC being held at every try): no fault. Both named one gap, a wave published as SC and turned back, with no test: `ui/intimes-hidden-standby.test.tsx`, first written by the Opus. To tell him: lines that come back in an amendment carry no mark, only the wave's title.
Nothing wrong found in what is saved, counted or published. The dot and the 3px are ours: a change of element loses every style rule that names the old one.

### Who found what (D4122), the last batch and the reads after it
| Seat | Real finds, reproduced by the host | Found by it alone | Cost, tokens |
|---|---|---|---|
| Opus, saved record (Astra 1's seat) | 1 (the dot) | 0 | not noted |
| Opus, routes (Astra 2's seat) | 2 (the dot, `WAVE 1:09:0`) | 0 | not noted |
| Opus, security and rulings | 1 (the dot) | 0 | not noted |
| Fable | 2 (`WAVE 1:09:0`, `RU IN TIME 10,`) | 1 (the comma) | not noted |
| The last fixes: Opus, Fable | 1 each, the same (`WAVE 12:00:`) | 0 | 230,000 and 313,000 |
| That cure: Opus, Fable | none; limits named | 0 | 183,000 and 219,000 |
| S1: Opus, Fable | none; the same missing test | 0 | 239,000 and 237,000 |
| The two cloud walkers | 1, older (the lost first press) | 1 | not shown |

### The breaks, at the close
`intime-glued-532.json`: every one caught on GitHub, in more than one run (51254010908 the whole list; 33, 36, 52, 59 and 66 ran out of time there and were caught when run again; 182 after a new row; those D4425 touched, 204 to 226, in 51269087142; 207, 208, 209 and 211 had lost their subject and drop the bold in each place now). `intime-older-538.json`: 19 of 19 (51261055028).

### Tests that now expect something else (D4303), the last batch
| Test | Before | Now | His decision |
|---|---|---|---|
| `intimes.test.ts`: `WAVE 1:0900` and four lines like it | saved as typed | a space and a colon put in: `WAVE 1: 09:00` | D4407 |
| `intimes.test.ts`: `RU IN TIME 10` | no note | the red note, a line of its own | D4409 |
| `timeguard-screens.test.tsx`, the second N4 | a press slid off left the time saved | nothing saved until the box is left | D4408 |
| `standby-old-lines.test.ts`: Sort all on an SC wave (this branch only) | put its lines in time order | leaves them alone | D4425 |
| `intimesplit.test.tsx`: a wave turned SC (this branch only) | its lines drawn plain | not drawn | D4425 |

## What was not walked, and why

Two schedulers at once, one turning a wave into SC while the other has the caret in one of its lines. A real iPhone: its keyboard's second row, a paste from Notes or WhatsApp, a tap that leaves the caret in the box (his look). ✕ Wave and Traffic with the caret in a line; Publish AL1 with the caret in.

Known limits, not faults (for the closing report):
- With no callsigns typed on the wave yet, `VL IN TIME 0900`, `RU`, `IN TIME 1000` on three lines keeps `RU` with VL: nothing says it is a formation.
- A single figure copied off the schedule and pasted into the middle of a time (`0|00`) may break that time in two; it shows broken on screen at once.

## The gates
GitHub, the pull request's own run: fully green on 9458e1b5e2, cb01ce7af6, e41e2c46a4 and f3d2f445ed (51269060646), the app as he looks at it; the last push adds one test and records.
