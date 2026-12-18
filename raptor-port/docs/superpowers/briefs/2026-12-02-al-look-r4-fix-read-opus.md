CODE-READ-Opus (round 4, fix read)

A fresh, blind read of two fix commits on claude/al-look-build-229: bfe8d6b63 (a cancelled item's strike as a real line
through the words, and the board's cleared area at 1.5px) and 3ea7c7a37 (the board's request box lightens only its
ground under the mouse). I read only the diffs and the code around them. Nothing was built, run or edited. Weights are
written as (ids, classes, types).

## Short answer

Both fixes are right for the findings they answer, and I found no fault that a person would meet in the cases the
rulings name. Every earlier finding they answer is closed:
- Astra 1 / Opus 4 (a cancelled request's name): closed by the `.inp-cx` branch of the new rule.
- Astra 2 / Opus 3 (an emptied remark's short mark covered on the board): closed. Nothing is laid over the background
  any more, and `:not(:placeholder-shown)` / `:not(:empty)` keep the rule off a box showing its hint.
- Astra 3 / Opus 2 (one band across a wrapped name): closed. A text decoration is drawn on every line of the words and
  stops where they stop, in an inline-block (`.ntx`), a block remark and a textarea alike.
- Opus 1 (History on removes the band): closed. The strike is no longer a background, so History's
  `background-image:none` and its `::before` dot (absolutely placed, so no line runs through it) do not touch it.
- Opus 5 (the mouse takes an unmarked cancelled request's strike away): closed by the new hover rule, (0,6,1) over the
  click hint's (0,5,0).
- Opus 6 (the board's cleared area 1px): closed. `:is(#eWeek,#schedBoard) [contenteditable]:empty:is(...)` is (1,3,0),
  over the word rules' (0,10,1), and only the board's area and area-time boxes are typed spans there.
- Opus 7 / D3073 (the board's box brightening its line): closed. `filter` is gone; an inset shadow sits over the box's
  own ground and under its words, so neither the words' colour nor the line's changes.

What I worked through and found holding:
- The new rule `:is(.cx :is(.ntx,.t,…,.nts),.form.cx .fcell :is(i,b),.inp-cx):is([data-aln],[data-alc]:not([data-alo])):not(:empty):not(:placeholder-shown){text-decoration-line:underline line-through !important}`
  changes the line's kind only. The colour, style and thickness still come from the amendment rules that already won
  (the word rules for span/b/i/div/textarea, `button.inpedit[data-aln]` / `button.inpedit[data-alc]:not([data-alo])`
  for Edit Schedule's request name, `.sbi-ty[data-aln]` / `.sbi-ty[data-alc]:not([data-alo])` for the board's pill and
  the read-only board's span). So it is dotted in the amendment's colour while waiting and solid once out, as D3074
  says. No other `!important` rule sets `text-decoration-line` anywhere in the stylesheets, so nothing contends with it.
- Every element the rule can match also gets an amendment decoration. Edit Schedule's typed boxes are all spans
  (`ted()`), the board's struck boxes are the `.nts` textarea and the `.areacell` / `.timecell` spans, and requests are
  buttons or spans. None of them is an `<input>`, which would always count as `:empty` and be silently skipped. So no
  element is left with a red solid underline-plus-strike mixed in.
- Once older (`data-alo`), the new rule and every amendment line drop out, and `.cx …` / `.inp-cx` red line-through
  (0,2,0) / (0,1,0) is the decoration again. Nothing else sets a line on `[data-alo]` words.
- A board remark textarea is built as `<textarea>\n{value}</textarea>` (board-html.ts boxHTML), so `:empty` follows the
  built value: one with words is not empty, and one emptied by the amendment is empty and also shows its hint. Both
  ends are right.
- D3068 holds after both commits. A marked request's name has no hover rule at all on Edit Schedule (both hover rules
  carry `:not([data-alc]):not([data-aln])`). On the board the pill's hover sets only `box-shadow`. An unmarked request
  keeps its click underline. A cancelled one now gets the underline and the strike together.
- The board pill's hover shadow replaces no other shadow. No rule sets `box-shadow` on `.sbi-ty` / `.inpty`; the fresh
  box, the red box and the late edge sit on the row. The pill's `border-radius` and `overflow:hidden` clip the shadow
  to the pill.

## Findings, ranked (none high)

### 1. LOW-MEDIUM — D3074's "the struck times stay red throughout" does not hold for a time that was itself changed
- Where: 12-schedule-editing.css, the new rule's branches `.cx .t` and `.cx .timecell` (and `.areacell`, `.sub` and the
  rest, for the same reason).
- What a person meets: on a published day, Saber moves an item's start time, then cancels the item (weather) before the
  amendment goes out. The item's name and its changed time are both waiting. The name is struck dotted in the
  amendment's colour, as ruled. The changed time is also struck dotted in the amendment's colour, not red, while an
  unchanged time beside it stays struck red. The same happens to the newest amendment once it is out. Question 19's
  text said "the CX tag, the red edge and the struck times stay red", and its pictures show only times the cancel did
  not change.
  The same limit applies in a rarer case: a cancelled item whose name is edited in a later amendment is struck in the
  later amendment's colour, although the cancel is older and the ruling says red.
- Cause: one box draws its lines in one colour (the reason for D3074 itself). A changed time in a cancelled row has the
  same conflict as the name, and the rule treats it the same way. Before this commit that time lost its strike
  entirely (the C9 fault on a time).
- Fix: no stylesheet change can give a changed time both a red strike and an amendment-coloured line on one box. That
  is option B of question 19. Keep the code. Tell him in one line that "the struck times stay red" means times the
  cancel did not change, and that a time changed in the same amendment is struck in that amendment's colour like the
  name. If he wants otherwise, it is option B's job.

### 2. LOW — the tests do not hold most of what the fix promises
- e2e/amendbatch.spec.ts's C9 test checks one Edit Schedule name, waiting and newest. It reads the line's kind and style,
  and that no background is laid over the box. It does not check:
  (a) a cancelled request's own name (`.inp-cx`) while waiting and newest, on Edit Schedule, the board and View-only.
  That was the earlier reads' first finding, and the new `.inp-cx` branch has no test.
  (b) the red strike coming back once the amendment is older (D3074's last clause). Nothing pins
  `textDecorationLine === 'line-through'` with the red colour after a second amendment.
  (c) the new hover rule (an unmarked cancelled request's name keeps `line-through` under the mouse; Opus 5's failing
  test was never added).
  (d) the board's `.nts` remark in a cancelled line, and History on.
- Fix: extend the C9 test. Cancel an Unavailable request on the published day through its dialog and read
  `#eWeek button.ntx.inp-cx` and `#schedBoard .sbi-ty.inp-cx` for `underline line-through` and the dotted style. After
  `publishAL` twice, read `[data-txt="ap:0.0.prog"]` for `line-through` and `rgba(240, 85, 95, 0.85)`. In the D3068 hover
  test, add an unmarked cancelled name (class `inp-cx`, no mark), hover it, and expect `textDecorationLine` to contain
  `line-through`.

### 3. LOW — the History half of the new D3073 test checks a state the app never produces, and the comment's reason is wrong
- Where: 14-input-editors.css, the comment on `button.sbi-ty.inpedit:hover` ("History's gold dot is the box's background
  image (20-changes-quals.css [data-histdot])"); e2e/amendbatch.spec.ts, the D3073 test sets `data-histdot` on the pill
  by hand.
- Fact: the gold dot goes only on cells matched by histbubble.ts `CELL_SEL`. The board's request pill carries none of
  those attributes (`data-inpedit` is not in it). Its row does (`data-inprow`, board-html.ts, both the read-only and
  working rows), so with History on the dot is the ROW's background image, never the pill's. The pill's hover never
  touched the row, under the old filter or the new shadow, so the dot was never at risk.
- What a person meets: nothing. The result on screen is right.
- Fix (tidiness): correct the comment to say the dot sits on the row. In the test, either drop the hand-set History
  half, or turn History on by its control and read the row's (`[data-inprow]`) `backgroundImage` while hovering its
  pill.

### 4. LOW (noted, keep) — an unmarked cancelled request's click underline is drawn in red under the mouse
- Where: 12-schedule-editing.css, `button.inpedit.inp-cx:not(.sbi-ty):not([data-alc]):not([data-aln]):hover`.
- What a person meets: on Edit Schedule, the mouse over an unmarked cancelled request's name draws a red underline and
  the red strike. An uncancelled name's click underline is in the name's own colour. Because it uses the
  `text-decoration` shorthand, the thickness also resets to the font's own (`auto`), the same as the plain click hint
  does.
- One box draws one colour, so red for both lines is the only way to keep the strike. Red is not one of the amendment
  colours, so the underline cannot be read as a "newest" line. I recommend keeping it. Mention it only if he asks why
  the underline is red there.

### 5. VERY LOW — the 1.5px rule also thickens the red strike through an emptied dash, once older, in a cancelled row
- Where: 04-pucks-sections.css, `:is(#eWeek,#schedBoard) [contenteditable]:empty:is([data-alc],[data-aln])` matches an
  older box (`data-alc` with `data-alo`) as well.
- What a person meets: on the board (new with this commit) and on Edit Schedule (since the earlier D3069 change), take a
  formation that is cancelled and whose area an older amendment emptied. Its grey "—" carries the row's red strike,
  which comes through to the dash because the dash is the box's own `::before`. The strike is drawn 1.5px, where an
  unmarked emptied dash in a cancelled row gets 1px. Only an older emptied box has any line besides the strike (its dot
  is separate), so the rule has no work to do there.
- Fix (optional): `:is(#eWeek,#schedBoard) [contenteditable]:empty:is([data-alc]:not([data-alo]),[data-aln]){…}`.

## Checked and found right (beyond the list above)
- No `<input>` carries `.t`, `.ntx`, `.sub`, `.itxt`, `.nts` or `.inp-cx`. The board's times are `input.tm` / `.atm`,
  which were never in the strike list, so they are not changed by this commit. Edit Schedule's typed boxes are all spans
  (html.ts `ted`).
- `.inp-cxtag` (the CX tag) is not matched by `.inp-cx`: class selectors match whole names. The tag is a sibling of the
  name, not inside it, so the amendment-coloured strike never crosses the red CX.
- Specificity of the hover rules: `button.inpedit.inp-cx:…:hover` (0,6,1) beats `.inpedit:…:hover` (0,5,0), whatever the
  file order. `button.sbi-ty.inpedit:hover` (0,3,1) sets only `box-shadow`.
- The read-only board and View-only Sched: their request names and pills are spans with no hover. Their marked
  cancelled names get under-and-through from the word rules and `.sbi-ty` rules plus the new rule.
- Phone and print: no `@media print` exists. On a phone, a tap opens the request dialog, so a hover that stays after
  the tap only adds a 7% fill. A long name wrapped on a phone gets a strike through every line (decoration, not a
  background).
- Out of scope, as briefed: screen readers, colour blindness, a scheduler who is not an admin, and data already stored.

## TIDINESS (filed, not fixed)
1. The strike's red `rgba(240,85,95,.85)` is now typed in five rules (`.cx` strike, `.inp-cx`, the hover rule, and the
   Inputs calendar's two). One custom property would hold it.
2. The leaf-class list (`.ntx,.t,.itxt,.sub,.rmk,.areacell,.timecell,.ah-note,.nts`, plus the form's `i,b`) is
   repeated between the red strike and the new rule. They can drift apart. `.rmk` and `.ah-note` still match nothing
   marked, as the last read noted.
3. The 14-input-editors.css comment about History's dot (finding 3).
