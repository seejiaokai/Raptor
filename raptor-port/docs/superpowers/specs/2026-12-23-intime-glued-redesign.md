# The redesign of [INTIME-GLUED-TIME] — by a fresh Fable, effort extra (chat 538, 23 Dec 26), whole, as handed back

REDESIGN OF [INTIME-GLUED-TIME] (D4340: causes and redesign; Opus builds)

What I did: read only. No file changed, no test, build, browser or helper run. Regex cases are worked by reading, not run. This helper was compacted once mid-task; I re-read the code named below before writing. Working copy: D:/raptor-work/chats/Raptor/distracted-lederberg-7dadda (branch claude/intime-glued-time-532). Browser facts used: D:/raptor-work/538/probe/out.txt (read twice, unchanged: 14 pass, 5 fail).

IN SHORT
- Four causes explain all but a handful of the finds. Each has one change. The result is less code than the branch has now.
- Presses: a third way beats both in the order. The press stops taking the caret out of the box. The click itself leaves the box, then the button acts. No waiting redraw, no stand-in click, no timer, no geometry. About 10 lines replace about 65. The Logic page, the Blue/Red question and the plans window already work this way in this app.
- Pastes: only the clipboard's plain words go in. The box reader shrinks to "a break or a block ends a line".
- The time: one scan in engine/reporting.ts. A fold that would change the time read is refused, so saving can never change a time.
- Bold (D4400): costs nothing extra once the scan exists. Own step. Three traps, below.
- One order is forced: the warning ✕ fix must land before the press change.
- Two questions for him.

1. THE CAUSES

Cause 1. There is no one moment at which the box is left before a button acts.
- With a mouse the box is left at the press. It saves, the day is redrawn, and the button under the pointer is replaced before the lift. textedit.ts lines 171 to 235 then click a look-alike for the person (sameButton, lineAgain, movedAlong, delAgain). That guess is P1, P3, P4.
- On an iPhone the box is not left at all. The button acts on unsaved words, and the box saves later by an address that has moved. That is W1, the host's "wave above", [INTIME-CARET-PUBLISH], [INTIME-WEEK-STEP-CARET], and the live fault "a cleared line's own ✕ deletes the line below".
- Each handler leaves the box itself or forgets: leaveInTimeBox has two callers, the sorts blur, Undo has offCaret, ✕ Wave and Publish do nothing.

Cause 2. A button that carries a place in a list the save works out again. The warning ✕ carries "day.index" (html.ts 1377, board.ts 566); its handler takes warns[index] from the fresh list (interactions.ts 2027 to 2054). That is P2. I found no other such button, but did not check every list (see section 11).

Cause 3. The box takes whatever markup a paste brings and guesses lines from it. boxLines (textedit.ts 68 to 87) has a span rule with its own copy of the time grammar (COPIED_LINE), table cell marks, a PRE case and "a button ends a line". The CSS draws every pasted span as a line of its own (.intimes span{display:block}, 04-pucks-sections.css 365), so screen and reading differ. That is T1, T2, T3, T4 and half of J3.

Cause 4. The time is found by several copies of the grammar, and the fold is trusted to keep the reading. CLOCK and ATTEMPTS in reporting.ts, a second regex in html.ts intimeLineHTML (1486 to 1488), a third in COPIED_LINE. The fold writes a colon and nobody checks the line still reads the same. That is G1, J1, the older [INTIME-LABEL-COLON], and it blocks D4400.

Standing alone: W2 (window switch), R1 (history line), R2 (marks), S1 (engine), G2 to G5, J2, J3.

2. THE CHANGE FOR EACH, AND WHAT CODE GOES

Cause 1: the press does not take the caret; the click leaves the box, then acts. In textedit.ts, in place of lines 171 to 235:

  const CONTROL = 'button,[role="button"],[role="menuitem"]'
  const boxToLeave = (t, sel) => { const a = document.activeElement, box = textBoxOf(a), c = t?.closest?.(sel)
    return box && c && !box.contains(c) && box.closest('#eWeek,#schedBoard') && !c.closest('[data-role-ui],[data-own-leave]') ? a : null }
  mousedown, capture: if (e.button === 0 && boxToLeave(e.target, 'button')) e.preventDefault()
  click, capture:     const a = boxToLeave(e.target, CONTROL); if (a) a.blur()

- mousedown only, never pointerdown: preventing pointerdown would hide the mouse press from the "press outside closes it" listeners (outside.ts, InputsPage, TypeLegend).
- Undo and Redo are left alone: put data-own-leave on the two buttons in topbits.tsx UndoPair. topstate.ts offCaret already leaves the box its own tested way.
- The ✕ handler (interactions.ts 1421 to 1446): drop intimePressed and leaveInTimeBox; keep "position in block"; add: if the ✕ has no block round it and is not connected, return (its own line was cleared and went with it).
- "+ In-time" (1383 to 1420): drop leaveInTimeBox.
- Goes: Press, sameButton, inBox, overlap, lineAgain, movedAlong, pageOf, delAgain, all four rescue listeners, leaveInTimeBox. intimePressed stays for rowdrag.ts only. rowdrag.ts is untouched: the grip is a span, blurs at once, and guesses nothing.
- Neither paint (EditWeek.tsx, SchedBoard.tsx) changes.

Cause 2: the ✕ names its warning. Draw data-wkey with engine/warnhide.ts hideKey(w) (pure; do not call view.warnMuteKey in a builder, it can mint row ids). The handler finds the warning by key in the fresh list; if gone, the words already used at interactions.ts 97: "That warning is no longer raised on this day".

Cause 3: a door and a small reader. A paste into an In-time line takes clipboardData text/plain only. boxLines becomes: text as it stands (a line end inside a text node is a space, as on screen); BR ends a line; a block element (DIV, P, LI, TR and the like) is a line; a table cell adds a space; everything else is invisible. Goes: COPIED_LINE, the cell-mark machinery and its regex, the PRE case, "a button or grip ends a line". One CSS line: .intimes .itline span{display:inline}, so what the box shows is what is read.

Cause 4: one scan, and a fold that cannot change a time. Section 5.

3. PRESSES: THE WAYS WEIGHED

Way A, the redraw waits for the lift. Note the pressed button; both paints (and the crew panel's) write nothing until the click or the lift. Works, and nothing moves under a still pointer. But it adds a hold that can stick (a press with no lift starves the page), needs three effects and their resume timers changed, and still leaves rows that shift at once when an In-time box splits or clears, so a ✕ below would miss.

Way B, keep the stand-in click and tie it to one action, one page, one chance (Astra 2's seven steps). Every guard is another place for the next fault. Rejected.

Way C, chosen: the press does not take the caret; the click leaves the box and then acts.
What decided it:
- Nothing is saved or redrawn between press and lift, so there is nothing to wait for and nothing to re-aim. The browser's own click is the only click.
- Every device gets one order: click, box saved, button acts, redraw. Today a mouse and an iPhone differ, and only the mouse order was ever walked.
- It no longer matters what an iPhone does with the caret at a tap. I could not check that; the design does not lean on it.
- It is already in this app and tested: LogicPage.tsx (logic.test.tsx 297 to 304 and 519 to 527, "the press does not take the keyboard from the box"), mission-role-offer.ts 145 to 146, DraftsModal.tsx 76.
- The note in textedit.ts 174 ("a held block also holds the save's repaint") argued against holding; with C nothing is held.

Tried against the order's list:
- Mouse: press, caret stays; lift; click; box saves; button acts on the page as he saw it. In-time rows that split or clear do so after the click has its target, so the ✕ pressed is the ✕ that acts. "A line cleared, then the ✕ of the line below: both go" holds on every device.
- Finger on Chromium: its mouse-style press is prevented the same way; same order.
- iPhone tap that leaves the caret: the click leaves the box first. Mends W1, wave above, Publish, the plan's copy.
- Keyboard: no mouse press, nothing changes. Enter still leaves the box.
- Escape between press and lift: the caret is still in the box, so Escape puts the old words back and leaves the box (as D1011 says), and the board stays. The lift then completes the press the person is still holding. A second Escape closes the board and the lift lands on nothing. No stand-in click exists to act after it.
- A question opening: nothing is saved at the press, so no question opens before the click.
- Sign-out, another day or week: cannot happen under a held mouse; a second finger makes its own tap.
- A grip's drag: unchanged.
- A press slid off: no click. The caret is still in the box and nothing was saved; he goes on typing.
- A box that adds or removes lines: handled at the click, in place, as today's code already re-addresses the block.
- An ordinary box (e2e/schedule-tab.spec.ts 206 to 234): take-off typed, one press of "+ In-time" or "+ Line". The click leaves the box, the handler reads the new take-off, its own redraw follows, its focus timer finds the new line. Must pass unchanged, mouse and tap.
- A held box (the board's panel after a day change): a tap on any control leaves it first. Swipes keep today's held-panel path.
- Phone smoothness: no timers, no holds. The keys go down when a control is tapped. See section 10 for the one thing to look at.

Costs, said plainly:
- A button acts right after the save and before the redraw, on the page as drawn before the save. So every button must name its thing by something a text save cannot move. The warning ✕ fails that; hence step 1 first.
- A handler must not trust how its button looked. Publish is safe by reading: a locked Publish still carries data-beak, so the refusal lives in commitSetDayApproved and commitPublishALDay, not in the button. Readers should attack this.
- With a mouse, a button pressed while typing no longer takes the keyboard focus (as on Safari today).

4. PASTES: THE WAYS WEIGHED

Way 1, keep the markup and read it better (computed styles, copy boundaries; Astra 1 and 2). More guessing in the same place. Rejected.
Way 2, contenteditable="plaintext-only". Line ends differ by browser, jsdom cannot test it, iPhone unknown. Rejected.
Way 3, chosen: plain words at the door. A paste handler beside the others in Shell.tsx 274 to 280, for a target inside [data-itline]:
- preventDefault; take text/plain; CRLF and CR to LF; tab to a space (a sheet's cells a space apart, as he was told under D4318); hard space to a space; drop empty lines at the ends.
- Insert with document.execCommand('insertHTML') as escaped text with BR between lines, so the browser's own Undo of typing still works. Where execCommand is missing (jsdom), a plain Range insert.
- A drop of dragged text into a line: refused (one line).
What decided it: the source's own plain words already say where its lines end, so nothing is guessed, and the reader loses its three special cases.

Tried: Excel (cells tabs, rows line ends): two rows, two lines. Word paragraphs: two lines; a Word table row: one line. WhatsApp and Notes: line ends kept. Two lines off the schedule: whatever can be selected carries its line ends in plain words; by the probe a mouse cannot pick View-only's lines at all. A paste into the middle of a line: first pasted line joins the left part, last joins the right. Undo of typing: kept by execCommand. A browser that hands over no plain words: nothing is pasted, nothing breaks; with no clipboard object at all the browser pastes as today and the small reader reads blocks and breaks.

5. THE ONE TIME READER

In D:/raptor-work/chats/Raptor/distracted-lederberg-7dadda/raptor-port/src/engine/reporting.ts, engine style, the CLOCK, LEAD and TAIL constants untouched (so no stored line reads differently):
- One scan, every clock-shaped token in order with its place: { at, end (figures and their H or L), text, min or null }.
- intimeTime(s): the first token with a real time. Same results as now.
- intimeFold(s): rebuilt from the tokens; then kept only if the folded line gives the same real times in the same order and folds to itself. Otherwise the line is returned as typed. So `VL IN TIME1:0900` and `WAVE 1:0900` are saved as typed and still read 09:00.
- The counted token (the first real time): its at and end, for the bold.
- "Has words" in reportingLinesTyped: letters outside every clock and every attempted clock. That mends J1.
Who uses it: reading (parseReportingLines, so crew rest, OIL, order checks); writing the colon (the box's save); the bold and the no-change compare (html.ts intimeLineHTML, textedit.ts 417); the red note (ATTEMPTS, built from the same pieces already); which line joins which. Whose line it is stays a callsign match on the words.
The regex in html.ts 1486 to 1488 and COPIED_LINE go.
Branch claude/draft-count-handover-360 rewrites the same lines into eachClock(s, say) plus clocklessWords, on main's old regex. Give the scan a shape its eachClock can sit on, and message that chat before building (shipping rule). Certain conflict at merge either way.

The bold (D4400). What the reader hands back: the counted token's at and end in the saved text. No extra cost. intimeLineHTML becomes: escaped words before, <b>the token</b>, escaped words after; no real time, no bold (so `2590 VL` goes plain, as he ruled). Lines that open with a real time look exactly as today. Traps:
1. Cut the raw text by the token's place first, escape each piece after. Never cut an escaped string. (Opus's W7, typed markup shown as words, must stay green.)
2. The token is shown with its colon only where the line's fold is accepted; otherwise as typed. Else a mere visit reads back a different line and writes a change on a published day. Pin it: for many random lines, what the box shows, read back and folded, equals the stored line folded, and reads the same time.
3. itMarks (html.ts 1509 to 1540) tells changed lines by their drawn form. The drawing must depend on the line's own words alone, never the wave's callsigns or another line. This design keeps that.
Also: the box reader must look through <b> (it does); the CSS for the look exists (.intimes span b). Nothing saved or worked out changes.

6. THE FINDS, EACH RULED

Mended here:
- P1, P3, P4 (the stand-in click). Who: a held mouse with Escape (rare), a finger on a touch Chromium deleting a line (plausible), a slipped right button. By step 2; the code that did it is gone.
- P2 (✕ hides another warning). Who: a scheduler who types a fix and at once hides a different warning; plausible weekly. Step 1.
- W1, wave above, [INTIME-CARET-PUBLISH] (Publish, the plan's copy), the live "cleared line's own ✕". Who: anyone on an iPhone; the last, anyone. Step 2. [INTIME-CARET-PUBLISH] closes with its two tests.
- T1, T2 (kept line ends, words first), T3, T4. Who: anyone pasting from Excel, Word or a chat with colours; the feature's main use. Step 3. T2's read-only half has no route by a mouse (probe); iPhone to walk. T3 and T4 nobody would meet, but the door mends them for nothing.
- G1 and the older [INTIME-LABEL-COLON]. Who: a label colon with no space; rare, but a wrong time saved silently. Step 4. Closes that item for new saves; lines already stored wrong are data (D56).
- J1 (`8h00` over three more lines). Rare; free with the reader. Step 4.
- G5 pasted (hard space in a callsign): free at the door.
- W2 (window switch mid second line joins the lines). Who: anyone who looks up a time in another window; likely. Step 5: in the In-time branch of routeFocusOut, if the box is still document.activeElement, the window was left, not the box: save and redraw nothing. If a browser clears the active element instead, behaviour is as today.
- R1 (a comma replaced by a line break leaves no history line; and VL's time really changes). Who: someone turning "RU 0845, VL 0915H" into two lines; occasional; a hole in a published day's record. Step 5: where the two joined texts are equal but the lines differ, write the new side with " / " between lines. New words a person sees: goes on the drawing page (D1625).

Filed or left as is, with the reason:
- [INTIME-WEEK-STEP-CARET]: its tap routes are mended for almost nothing by step 2b ([role="button"] is in the click rule, so the board's day and week chips leave the box first; the day arrows are buttons). The dots' slide and the calendar's jump (not checked) stay with the item.
- R2 (split lines unmarked while the caret is in the next box): the same for every box in a held block, not this job's fault. No build. File beside [INTIME-PUTBACK-MARK] if wanted.
- S1 stays [SC-OLD-INTIME-LINE]: engine, crew rest, avail.ts too. Note there that glued times widen it.

Named and not built, because nobody would do it:
- G2: needs a formation called 09 or 00.
- G3: needs a long dash typed between IN and TIME against a time.
- G4: `0900IN TIME2 1100`, `2590IN TIME0900`.
- G5 typed: a double space inside a spaced callsign.
- J2a: IN and TIME broken across two rows.
- J3: 2,000 rows pasted. (Its 20,000 spaces half goes with the small reader.)

His to decide: section 7.

Tests still missing (X), written in the steps: a second line under an unchanged first is saved; a press slid off; exact words after two rows are joined with Backspace; IN TIME with two spaces.

7. QUESTIONS FOR HIM

Q1. One box holds two lines not yet left: "VL IN TIME 0900" over "RU IN TIME 1000". He presses that box's own ✕.
A (as built): VL's line goes, RU's line stays. One Undo brings VL back.
B: both go.
Recommend A. The ✕ says "Remove this In-time line", and A keeps what he typed for RU. B needs extra bookkeeping.

Q2. Under VL's line he types "RU IN TIME 09:0" (a slip).
A (as built): no time is read, so it joins VL's line. One line "VL IN TIME 09:00 RU IN TIME 09:0"; RU is in at 09:00 with VL; no red note. With the bold he sees which time counts.
B: such a slip stands alone with the red note. Cost: words like "2:1" in a remark would get the red note too.
Recommend A.

Not a question, to tell him: on an iPhone, tapping a button while typing in the schedule now saves the box and closes the keys first (today the keys stay up and the words can be saved late or in the wrong place).
For the drawing page, with the bold: R1's history words.

8. THE BUILD, IN ORDER (each test failing first)

Step 1. The warning ✕ by its key. Tests: D:/raptor-work/538/tests/opus-a.test.tsx W1, W1b; opus-b.test.tsx P6. Files: html.ts 1377, board.ts 566, interactions.ts 2027 to 2054. May break: tests that click [data-woff] on hand-made markup.

Step 2. Presses, Way C. Tests: host-c.test.tsx PRESS (P-esc x3, P-msn, P-native, P-right) and "wave above"; opus-a W5, W8; opus-b P2, P4, P5; Astra 2's two [INTIME-CARET-PUBLISH] tests on both pages; new: "the press leaves the caret in the box" (the mousedown is defaultPrevented), "a cleared line's own ✕: only that line goes", "on a published, signed day a line is typed and Publish AL pressed: the typed line is never left out of what goes out". In a real browser, both sizes: the pinned schedule-tab case unchanged; a time that clears the day's only warning, then one press of "+ Line"; board boxes save on change, so one press after an <input> box (jsdom does not fire change on blur; the tests must). May break: any test that clicks a control with a schedule box focused and expects the box untouched; Undo (exempt; undo-caret tests must stay green); the Blue/Red buttons (exempt); popups that restore focus to "the button last focused".
Step 2b (separable). The chips: one failing test a route for [INTIME-WEEK-STEP-CARET]'s taps.

Step 3. Pastes. Tests: host-c PASTE (six), opus-a W3, W6, through a real paste event carrying the plain words that source gives; a paste into the middle of a line; no plain words, nothing pasted; a stored line with a tab is not rewritten by a visit. Files: textedit.ts 56 to 88, Shell.tsx, one CSS line. May break: the tests in intimesplit.test.tsx that put rich markup straight in the box (section 9).

Step 4. The reader and the refused fold. Tests: host-c GRAMMAR "saving keeps the time" (three, with `WAVE 1:0900`), JOINING `8h00`; for many random lines, the fold never changes the time read and a second fold changes nothing. Files: reporting.ts only. No change on screen. May break: the branch's written-out old-fold comparison (section 9).

Step 5. W2 and R1. Tests: opus-a W2, W4. Files: textedit.ts, the In-time branch.

Step 6. The bold, after his drawing (phone and desktop; a line waiting and one published in an amendment; two times in a line; `2590 VL` plain with its red note; a line that opens with its time, unchanged). Tests: the four looks; trap 1, 2 and 3 above. Files: html.ts intimeLineHTML only.

Step 7. Records: docs/ui-contracts.md 1010 to 1024 rewritten (the old contract describes the stand-in click); docs/engine-rules.md (the fold); the items closed or narrowed.

9. EXISTING TESTS THAT WOULD CHANGE

Live on main:
- raptor-port/src/ui/timeguard-screens.test.tsx, N3 and both N4 tests. They model a press that empties the box and a redraw before the lift, then a stand-in click. That sequence no longer exists. N3 and the first N4 keep their outcome (time saved, caret on to the next empty box); the step "the save drew a new line before the lift" becomes "the line pressed is still there". The second N4 flips: a press dragged off used to leave no box with the caret; now the caret is still in the box typed in and nothing is saved until it is left. No ruling of his names this. Say it to him before it goes live (D4303).
- raptor-port/src/ui/html.test.ts: the comparison with the original app needs one more declared difference for the bold. Allowed by D4400.
- Any test expecting an unreadable opening time in bold. Allowed by D4400 (his words on `2590 VL`). I found none, but did not search every file.
- With step 2b only: board-heldpanel.test.tsx, if a test there clicks a chip with the caret held (not checked). The week item already names it.

New on this branch, so nothing live is weakened, but the guard will ask:
- intimepress.test.tsx: the press cases rewritten to the new order. Every outcome kept; "a line cleared, then the ✕ of the line below: both go" now holds without the mapping.
- intimesplit.test.tsx, lines 96 to 106 and 126 to 129: shapes only a rich paste could make. Fed through the paste event as that source's plain words; same lines expected.
- intimes.test.ts "every line without it reads and folds exactly as it did": the reading half unchanged. The fold half now expects the old fold unless the old fold changed the time read; then the line as typed. In plain words: `WAVE 1:0900` used to be saved as `WAVE 1:09:00`, which the app then read as 01:09; now it is saved as typed and read as 09:00. That is [INTIME-LABEL-COLON]'s own to-do. No ruling; name it to him.

10. WHAT ONLY A WALK CAN SHOW
- A real mouse on each kind of button after a changed box, both pages, both sizes: one press, one act. Held two seconds, then lifted. Slid off.
- A real finger and his iPhone: ✕, "+ In-time", ✕ Wave, Publish, the plan's copy, a day arrow, with the keys up. The box saves, the keys close without a jump (D1048, D1081), the button acts once.
- iPhone: after "+ In-time" the caret is put in the new line a moment later. Do the keys come back by themselves? If not, it costs one tap; say so to him.
- Pastes on his iPhone and a desktop from Notes, WhatsApp, Excel and Word: two lines make two; into the middle of a line; Undo of typing after a paste.
- Several WhatsApp messages copied with their date and time: the message's own time may be the one that counts. The bold will show it.
- Whether two lines can be copied off any face at all, and what arrives.
- A switch to another window and back mid second line; an app switch on the iPhone.
- The bold beside an amendment's underline, on the board, both week pages and View-only.

11. WHAT THE NEXT READERS SHOULD ATTACK
- A button, other than the warning ✕, whose address a text save can move: any worked-out list with places on its buttons (Personal Inputs, To review, the crew list, the changes list). I checked only the warning ✕, the In-time lines and that Ground rows are drawn in order but addressed by saved place (engine/order.ts groundOrder).
- A handler that trusts its button's look from before the save.
- A button that acts on the press itself, not the click: it would act with the box unsaved.
- A control that must keep the caret, beyond the Blue/Red buttons and Undo.
- Undo and Redo: confirm they are untouched on every device.
- A drag that renumbers waves or rows while an iPhone's caret is held.
- A save that redraws inside the box's own leaving (routeFocusOut's moved-squadron branch calls notify at once): the handler then runs on a button no longer on the page.
- The door: execCommand refusing, a paste whose target is the <b> inside the box, a selection running outside the box.
- The refused fold: a line shown without its colon; a line where what is shown, read back, folds differently.
- W2's skip: any other way the box keeps the focus while "leaving".

12. WHERE A READER OR THE HOST IS WRONG
- The host's cause question 1 ("can the redraw wait for the lift"): it can, but better that the save waits for the lift; then there is no redraw to hold.
- The reads' cure for W1 and Publish (leave the box in each handler) repeats the cause. One place cures the kind.
- Astra 1 and 2's paste cures (copy boundaries, computed styles) are not needed once only plain words come in. Astra 1 tested pasted spans as inline; in the app they are drawn as blocks.
- Astra 2's seven-step repair of the stand-in click is Way B.
- The probe's unsettled P2: by reading, the wrong warning is hidden only when the stand-in click re-aims at a ✕ with the same index; "nothing hidden" in the probe fits a re-aim that found no match. Under this design the fix is required, not optional.
- The handoff's "press again" worry does not arise: with Way C no button moves before the click.

13. NOT CHECKED (ASSUMPTIONS), AND FACTS WORTH MEASURING
- That preventing a mousedown's default on a button keeps the caret in a contenteditable and in an <input>, and the click still fires, in Chromium by mouse and by touch. Standard, and the Logic page leans on it for a mouse. Worth a two-minute probe before step 2, since Way C rests on it.
- That a changed <input> fires change when blurred from inside a click handler.
- iPhone Safari throughout: what a tap does to the caret (the design does not depend on it); that blur inside the click closes the keys smoothly; that execCommand insertHTML works there and its Undo; that a paste event carries plain words.
- That document.activeElement stays the box across a window switch.
- That commitText records the save at once and the later tidy-up is only the redraw (the code's own note at textedit.ts 124 to 131); the button now acts before that tidy-up, as the branch's ✕ and "+ In-time" already do.
- React's timing I took from the code's own measured notes (interactions.ts 604 to 640), not from a run.
- That hideKey is stable between the drawing and the click.

14. LIMITS KEPT
- claude/msq-guard-496 changes textedit.ts line 6 and routeKeyDown about 594 to 602, and html.ts 22, 223, 2830 to 2841. This design touches none of those lines.
- claude/draft-count-handover-360 changes html.ts 36 to 473 and 1860 to 1990 (none touched) and reporting.ts 32 to 49 (the same lines as step 4: tell that chat).
- Nothing new on screen except: the bold (ruled, drawing first), R1's " / " in a history line (on the drawing page), and a pasted or joined span now drawn in line as it is saved.
- Not the export or print. The week step only as step 2b.
- No code and no document changed by me.

## Added by the host: the browser facts of §13, measured (23 Dec 26, about 2:33 am)

A plain page with a typed box, an input and a button (`D:/raptor-work/538/probe-c.mjs`, output `probe/way-c.txt`): Chromium by mouse and by finger, WebKit by mouse and as an iPhone (Playwright's, not a real iPhone).
- The mousedown prevented on a button: the caret stays in the box, the click still fires once, the box is left inside the click, then the button acts. The same in all four.
- A changed input fires its change when it is left inside the click, before the button acts. All four.
- Nothing prevented (today): the box is left before the click, in all four, the iPhone copy included.
- A paste whose handler puts in plain words with `execCommand('insertHTML')`: works, and the browser's own Undo takes the whole paste back. All four; the paste event was made by script.
- For step 2b: a tap on a `div role="button"` in the iPhone copy gave no event at all on this page, not even the box being left. Look at it on the app's own chips before relying on them.

## The host's changes after the two reads (chat 538, 23 Dec 26, about 2:46 am) — these win over the text above

The reads: `docs/superpowers/briefs/2026-12-23-intime-redesign-reads.md`. Both, blind to each other, found change 1.

1. **Way C needs the redraw held for the one click.** A real browser redraws between the box's save and the button's handler, so the button would act off the page: the stores menu in the corner, the board's "+ In-time" caret in the hidden week. So the click's capture listener does three things: set a hold, `a.blur()`, and `setTimeout` 0 to clear the hold and `notify()`. While it is set, `EditWeek`'s, `SchedBoard`'s and the crew panel's paints write nothing. It cannot stick: the timer always comes. The timer is queued before the handler's own ("+ In-time" puts the caret in its new line on a timer of 0), so the redraw lands first. A menu opened by the press stands where its button stood; whether it then follows a scroll as today is to be looked at (`popMenu`'s `place()` lets go of an anchor off the page: give it `locate()`, `sheetfocus.ts`, if not). The ✕ rule "no block round it and not connected: return" rests on this hold.
2. **Step 0, before step 2: a probe on the built app with the change in,** real mouse and tap, week and board: the order of save, redraw and handler; C, + Block, + Wave, Templates and a question card beside their buttons after a changed take-off; the board's "+ In-time" with the caret in the board's new line. These become browser tests: jsdom cannot see this order.
3. **The switched window (step 5).** One line in the box: save as today, but do not rewrite the box while it is still `document.activeElement`. More than one line: save nothing, and remember the box, so that its next focus-in refreshes nothing (today's `routeFocusIn` would put the saved line back over his words). Tests send the focus-out and the focus-in. Cost, to tell him: two lines half typed are lost if the phone drops the page while he is away.
4. **The fold is refused time by time, not line by line,** so a safe time in the same line keeps its colon. `RU IN TIME 09:000`: a test of its own.
5. **D4405 (his "M2 B"):** the one reader counts a half-typed time, one or two figures and a colon with one figure or none after it, in a line that says IN TIME and has no time it can read, as a try at a time: its own line, with the red note. **D4404:** the box's own ✕ takes the first of two only, as built; `opus-b` P3 is flipped to it.
6. **The paste door:** no plain words on the clipboard, the browser pastes as today and the small reader reads it; a dropped piece of text the same, never refused in silence; a sheet's cell wrapped in quote marks is unwrapped, a line end inside it a space where its row has other cells, else a line end.
7. **The warning's key:** drawn and found with `hideKey`, written with `view.warnMuteKey` as now, escaped in the attribute; a warning whose words the save changed answers "no longer raised" (D469), pinned.
8. **R1's history words (" / ") leave step 5** and wait with the bold for his drawing (D1625).
9. **The keys on his iPhone (D1048, D1081, D1412)** are a gate of step 2, not a note: typing, "+ In-time", typing again, on his look.
10. **A list test:** every click address in the week's and the board's drawing is a button, a role "button", a menu item, or on a short named list.

**For him, parked (each with its picture or example in the morning):** (M3) `WAVE 1:0900`: saved as typed with no colon (recommended), or `WAVE 1: 09:00` with a space put in; (M4) a press slid off a button with the caret in a changed box: the caret stays in the box and nothing is saved until he leaves it (recommended), where a live test now expects the box saved and left (`timeguard-screens.test.tsx`, the second N4; D4303 asks him first).

(M5) `RU IN TIME 10` under VL's 09:00 line, one or two figures and no colon, last in the line and straight after IN TIME: the red note too, as D4405 (recommended: the same harm), or joined with no note as today.

**Tests D4405 needs:** the slip below VL's line, above it, by itself; against IN TIME on either side (use the IN TIME pieces of `LEAD` and `TAIL`: `inWord` misses `IN TIME10:0`); beside a readable time; `BRIEF 10:2` and `RATIO 2:1` under VL's line, no note; in a wave that also has a whole-wave line; `RU IN TIME` over `10:0`.

**The order:** 1 the warning's key; 0 and 2 the presses; 3 the pastes; 4 the reader with D4405; 5 the switched window. One fresh Opus checks this section before step 2 is built.

## The host's second changes, after a fresh Opus checked the section above (chat 538, 23 Dec 26) — these win over everything before them

Its report whole: the last part of `docs/superpowers/briefs/2026-12-23-intime-redesign-reads.md`.

1. **No hold. The box is left and the SAME click delivered in one turn** (in place of item 1 above). A browser runs React's redraw between two listeners only when no script is on the stack, so the press stays on the stack:

       window, 'click', capture:
         const a = RELAY ? null : boxToLeave(e.target, CONTROL); if (!a) return
         e.stopImmediatePropagation(); e.preventDefault()
         RELAY = true
         try { a.blur(); e.target.dispatchEvent(new e.constructor(e.type, e)) } finally { RELAY = false }

   No paint, timer or `notify()` changes. On `window`, not `document` (or listeners registered earlier hear the click twice). The event is copied, never `.click()` (its detail 0 reads as "by the keyboard": interactions.ts 1729 and 2257, board.ts 2005, DraftsModal 179). Re-sent to `e.target`. The RELAY guard stays. The mousedown rule and the click rule use the same CONTROL (button, role "button", role "menuitem"), so a mouse press on the week's date after a changed box opens the board.
2. **Step 0 proves it first,** on the built app, real mouse and tap, Chromium and WebKit, week and board: no redraw between the save and the handler; the click arrives once; a file button and a download still work. **If it fails, stop and tell the host:** the fallback is a hold inside `state/store.ts notify()` and `notifyBoard()` (never in the paints: the changes window's "To go out" list and the Traffic list redraw too), ended by the next pointerdown or keydown as well as by a timer (or a second quick ✕ deletes the wrong wave).
3. **`popMenu` (board.ts about 1706) finds its button again:** `const back = locate(anchor)` above `place()`; `place()` uses `const at = back()` and stops only when the box or `at` is gone. One `setTimeout(place, 0)` in `popMenu` and in `openStoresMenu`, since the save can move the button a little.
4. **The switched window (in place of item 3 above).** The box still being `document.activeElement` at the focus-out means the window was left. Exactly one line of words: save as today, but do not rewrite the box. More than one line, or no words at all (a line cleared to be retyped): save nothing. **In every case remember the box: its next focus-in refreshes nothing** (or the caret jumps), and for an unsaved one returns before `ENTERED` is set, so a man whose squadron changed at midnight meanwhile is refused as the note above `enteredOnAnother` says; for a line already saved, if the squadron has changed, refresh and stamp as today. Forget it at the box's next real leave, and when any other box takes the focus. Tests: focus-out then focus-in, then more typing; the same, then left for good by a click elsewhere; the midnight move; an emptied box. An older test that sends a bare focus-out to a focused two-line box blurs it instead (name it).
5. **Browser tests to add with step 2:** C, + Block, + Wave, Templates and a question card beside their buttons after a changed take-off; the board's "+ In-time" with the caret in the board's new line; a line of the changes window's "To go out" pressed after a changed take-off on a published day; two quick presses on two ✕s with the page slowed; "+ Block" on a phone with the page then scrolled; one press after a changed input box.
6. **Noted, not built:** after a prevented press nothing had the keys, so a window opened that way has nowhere to give them back on close (already so today where the block was redrawn).
