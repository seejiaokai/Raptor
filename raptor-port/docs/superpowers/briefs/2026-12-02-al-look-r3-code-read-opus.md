CODE-READ-Opus

Fresh, blind read of round 3's three changes on [AL-LOOK] (D3068 hover, D3069 1.5px emptied line, the C9 strike band) in
D:/rc233c. Read only; nothing built or run. Each finding is from the stylesheets' weights and the builders' markup, worked
by hand — every one wants a failing test reproduced by the host before it counts. Specificity is written (ids, classes,
types).

## Findings, ranked

### 1. HIGH — with History on, a cancelled item loses its strike again (the C9 fault comes back)
- Where: `12-schedule-editing.css`, the band rule `.cx :is(.ntx,.t,…,.nts):is([data-aln],[data-alc]:not([data-alo]))`,
  weight (0,4,0); against `20-changes-quals.css` `:is(span,b,i)[data-histdot]:not(.seat):not(.sb-slot):not(:empty){…;background-image:none}`,
  weight (0,4,1).
- What a person meets: on a published day, cancel a Common Programme item (or any Ground / flying item) and turn History
  on (the gold dots). Every week box is a history cell (`histbubble.ts` CELL_SEL includes `[data-txt]`), and a cancelled,
  changed item has history, so it gets `data-histdot`. The heavier gold-dot rule sets `background-image:none`, so the
  red band is gone. The word line still replaces the decoration strike, so the item reads only as "changed", not
  cancelled — exactly what C9 fixed, back whenever History is on (and History is what a scheduler turns on to look at
  changes).
- The reverse, same cause: on an EMPTY marked box in a cancelled row (an emptied time `.t`), the band (0,4,0) beats the
  gold dot's own background rule `[data-histdot]:not(.seat):not(.sb-slot)` (0,3,0), so that box loses its gold dot and
  gets a red line through its "—" instead.
- Fix: limit the band to boxes with words (`:not(:empty)`), and make it weigh more than the History rule for boxes with
  words — e.g. a branch `.cx :is(…)[data-histdot]:is(…):not(:empty)` (0,6,0), or repeat an attribute as the D-fault-2
  rule does. Where both are wanted on one box, list both layers
  (`background-image:<band>, none` is enough here, because a box with words draws its gold dot by `::before`).
- Failing test first: in the C9 test, after the cancel, turn History on by its control, then expect
  `[data-txt="ap:0.0.prog"]`'s computed `backgroundImage` to contain `rgba(240, 85, 95, 0.85)` — it is `none` today.

### 2. HIGH — the band is one line through the whole box, not a strike through the words
- Where: the same band rule. Its targets are mostly not inline boxes: `.ntx{display:inline-block;min-width:30px;overflow-wrap:anywhere}`
  (12-schedule-editing.css, every item name and remark); `.plist .pl-row .rmk .ntx{display:block}` and
  `.allhands .ah-row .rmk .ntx{display:block}` (04-pucks-sections.css, the remarks); `.allhands .ah-row>.nm .sub{display:block}`.
  `box-decoration-break:clone` works only on a plain inline box broken across lines. It does nothing for an inline-block
  or a block, so the comment's promise ("carries it across a name broken over lines") does not hold for these.
- What a person meets, cancelled while the cancel waits or is the newest amendment:
  (a) a name or remark that wraps to two lines (common on a phone; these boxes are the wrapping ones, by the
  overflow-wrap rule's own comment) gets ONE red line at 55% of the two-line box: near the top of the second line or in
  the gap, and the first line is not struck. The decoration strike it replaces struck every line.
  (b) a short remark in a Ground or Common Programme row is a full-width block, so the band runs across the whole
  remark column under nothing. A two-letter name gets a band 30px wide past its last letter. This is the "rule drawn
  edge to edge… pointing at nothing" look the CX block's own comment says was removed.
- Cause: a background is painted per box, not per line of words. The decoration it replaces was per line and per word.
- Fix (preferred): put the strike back on the words. The builders wrap a cancelled item's words in an inline span (e.g.
  `<span class="cxw">…</span>` inside `ted()` when the row is cancelled), and that span carries the red `line-through`
  as a decoration of its own. The outer box keeps the amendment underline, and the browser draws both on every line,
  only under the letters. Second best: line-height bands
  (`background-size:100% 1lh;background-repeat:repeat-y;background-origin:content-box` with the gradient's red at 55%).
  That gives one per line but still box-wide, and `1lh` needs Safari 16.4.
- Failing test first: at phone width, give Monday's first Common Programme item a 60-character name, cancel it, and for
  `[data-txt="ap:0.0.prog"]` compare the band's height (computed `background-position` × box height) with each line
  rect from a Range over its text. Expect a strike within the middle third of EVERY line rect — it fails on line 1. And
  for a 3-letter remark, expect the band's width (the box's) to be no more than the text Range's width + 2px — it fails.

### 3. MEDIUM — the board: in a cancelled jet line, the band takes over the remark box's own emptied mark
- Where: the band rule's `.nts` branch (0,4,0) meets the board's jet remark `<textarea class="nts …">` (board.ts,
  `boxHTML('nts', …)` inside `.sb-line.cx`). The emptied-remark rules in 04-pucks-sections.css weigh less:
  `:is(textarea.rmkin,textarea.nts):placeholder-shown:is([data-alc],[data-aln])` (0,3,1) sets size and position, and the
  waiting image `…:placeholder-shown[data-aln]` is (0,3,1); `.alhemp` has the same weights. Only the newest-solid image,
  (0,4,1), still wins.
- What a person meets: on a published day, erase a jet's remark and cancel that jet (or its formation), then open the
  Scheduler Board.
  - While waiting: the Remarks box should show the 34px dotted short mark under "Remarks". Instead it shows one solid
    red 1px line across the full width of the box at mid-height. The amendment's mark is gone entirely, because the
    hint rule also sets `text-decoration:none`.
  - Once out, the newest: the solid line keeps its image but takes the band's `100% 1px` at 55%, so it is a full-width
    line in the amendment's colour through the "Remarks" hint. That reads as a strike in the amendment's colour.
  - A typed remark that wraps to two lines in the same cancelled line gets one band between its lines (finding 2's
    cause, on a textarea).
- Fix: keep the band off a box showing its hint — add `:not(:placeholder-shown)` to the band, as the word rules do.
  Weigh whether the board's textarea should take the band at all: its strike was a decoration, which a textarea draws
  per line.
- Failing test first: publish Monday, erase a jet remark by typing on the board, cancel the jet, and expect
  `#schedBoard .sb-line.cx textarea.nts[data-aln]` to have computed `backgroundSize` `34px 1.5px` and a
  `backgroundImage` containing `repeating-linear-gradient` — today `100% 1px` and a plain linear-gradient.

### 4. MEDIUM — a cancelled REQUEST's name: the C9 fix missed its class, so its line still replaces its strike
- Where: `.inp-cx{text-decoration:line-through …}` (12-schedule-editing.css, (0,1,0)) is the cancelled request's name on
  Edit Schedule's Unavailable and Personal Inputs lines (`button.ntx.inpedit.inp-cx`, html.ts `inpEditLabel` with
  `inpCxCls`, marked by `unavMarkAtt`), on the board's pill (`button.sbi-ty.inpty.inp-cx`, `pend`) and on View-only
  Sched and a read-only board (spans). The line rules out-weigh it: `button.inpedit[data-aln]` (0,2,1) and
  `button.inpedit[data-alc]:not([data-alo])` (0,3,1), `.sbi-ty[data-aln]` (0,2,0), and the word rules (0,10,1) for the
  spans. The band covers only items under a `.cx` row, and a request's own line is deliberately not `.cx` (D767).
- What a person meets: on a published day, cancel a request that stands on the Unavailable list. That is a change to the
  request, so its name wears the waiting mark (D1784). The name shows the dotted line in the amendment's colour and no
  red strike — on Edit Schedule, the board and View-only Sched alike. Once out and newest: a solid line, no strike. The
  red "CX" tag before it still shows, so the harm is smaller than C9's, but the name says "changed", not "cancelled":
  the same fault, on a page drawn by other classes.
- Fix: give `.inp-cx` the band too, wherever it carries `[data-aln]` or `[data-alc]:not([data-alo])`. Better still,
  finding 2's inner-span fix, which serves both.
- Failing test first: publish Monday, cancel an Unavailable request through its dialog, and for
  `#eWeek button.ntx.inp-cx` expect a red strike: `textDecorationLine` includes `line-through`, or `backgroundImage`
  contains `rgba(240, 85, 95, 0.85)`. Neither holds today. Repeat on `#schedBoard button.sbi-ty.inp-cx` and on
  View-only's span. (Host: confirm the cancel puts the request among the waiting ones, `pendingInputIds`. If it does
  not, the newest-out case still applies after the next amendment.)

### 5. MEDIUM-LOW — the mouse over an UNMARKED cancelled request's name takes its strike away
- Where: `14-input-editors.css` `.inpedit:not(.sbi-ty):not([data-alc]):not([data-aln]):hover{text-decoration:underline;…}`,
  weight (0,5,0). Being the shorthand, it resets the line to underline only and the colour to the text's, beating
  `.inp-cx` (0,1,0).
- What a person meets: any cancelled request with no amendment mark — every one on a draft (unpublished) day, or an
  accepted one (`acc` gives no mark). On Edit Schedule, put the mouse on its name: the red strike vanishes and a plain
  underline appears. Under the mouse, a mark changes its meaning, which is the very thing D3068's wording rules out; the
  brief's own question ("an unmarked one it wrongly takes the hint from … a cancelled one with its strike"). On the board
  the change incidentally fixed this: the pill's hover no longer sets any line.
- Fix: `.inpedit:not(.sbi-ty):not([data-alc]):not([data-aln]):not(.inp-cx):hover`. Or keep the strike by setting
  `text-decoration-line:underline` only, with `.inpedit.inp-cx:hover{text-decoration-line:line-through underline}`.
- Failing test first: in the D3068 test, add the case "unmarked, cancelled": add the class `inp-cx` (or cancel a request
  on a draft day by its dialog), hover, and expect `textDecorationLine` to include `line-through` — today it is
  `underline`.

### 6. LOW-MEDIUM — D3069 stops at Edit Schedule, but the board's cleared area is 1px, not "already 1.5px"
- Where: the new rule `#eWeek [contenteditable]:empty:is([data-alc],[data-aln]){text-decoration-thickness:1.5px}` is
  scoped to `#eWeek`. On the working board the cleared area and area-time are typed spans too (board.ts `.areacell` /
  `.timecell`, `contenteditable`, `alemp`). Since fix 8 their one mark is the word rules' underline under the "—", which
  is 1px. Every other emptied box on the board is a background line of 1.5px.
- What a person meets: clear a formation's area on a published day. Edit Schedule now draws its line 1.5px, while the
  Scheduler Board draws the same box's line 1px. D3069 rests on "as the Scheduler Board … already draw[s] it", which
  is untrue for this one box, so after the change the two pages disagree on the same emptied box.
- Fix: `:is(#eWeek,#schedBoard) [contenteditable]:empty:is([data-alc],[data-aln]){text-decoration-thickness:1.5px}`. Put
  the board half to him in a line if it is read as outside D3069's words. Its premise was the board matching.
- Failing test first: in the fix-8 test (`the working board: a cleared area wears one mark`), add
  `expect(getComputedStyle(e).textDecorationThickness).toBe('1.5px')` — it is `1px` today.

### 7. LOW — the board's brightening also brightens the amendment's colour
- Where: `button.sbi-ty.inpedit:hover{filter:brightness(1.3)}` brightens the whole pill, its amendment line included,
  and once older (D3060) its words in the amendment's colour.
- What a person meets: under the mouse, AL6's azure (#19AFFE) moves toward the app's selection cyan (about #20E3FF), and
  AL4's lilac turns near-white. The line's kind (solid, dotted or none) is kept, as D3068 asks. Its colour shifts while
  the mouse is there. D3068 chose "only brightens", so this is a note for the walk's picture, not a change.
- If wanted: brighten only the pill's own frame (`border-color` / `background`) rather than `filter`.

## The tests (the last three of e2e/amendbatch.spec.ts)
- D3068 test: proves the stylesheet by hand-set attributes on the first name found, not through a real late request,
  its amendment and its look. That is acceptable for a pure-style ruling, but nothing proves a real marked name carries
  the attributes the test assumes. It does not cover a cancelled name (finding 5), keyboard focus or a tap, or the
  board's colour under the mouse (finding 7).
- D3069 test: real keys for the area, but the remark is erased by `txtSet` + `afterSchedMutate`, which skips the typing
  route. It covers only the remark and the area: not the scheduler note box (`.blknote.ed`), the area time
  (`.timecell`), an emptied time without the outline, or the older state. It reads the computed thickness only, never
  the drawn pixels (1.5px snaps differently on his 125% screen and in WebKit), and it does not hold the board's parity
  (finding 6).
- C9 test: real route (the board's CX button), good. But it proves only that a red `backgroundImage` is set. It does
  not hold that the band lies through the words (position, width, every line — finding 2), that it survives History
  being on (finding 1), the board (finding 3), or a cancelled request's name (finding 4).

## Checked and found right
- D3068: `data-alp` never comes without `data-aln` (publish.ts 1427, html.ts 2634), and `data-alo` never without
  `data-alc`, so the `:not()` chain cannot miss a marked name. Focus only draws an outline. The board's pill no longer
  turns a waiting line off (its old hover, (0,3,1), out-weighed `.sbi-ty[data-aln]`). There is no other request-name
  builder (`inpEditLabel` is the only one; the board's read-only and View-only names are spans with no hover).
- D3069: the id rule (1,3,0) out-weighs the word rules (0,10,1), and it sets thickness only, so it adds no line to a
  never-emptied `alnemp` box or an older one. Typed words stay 1px (`:empty`). A `<br>` or stray child left by typing
  is cleared by `heal()` on leaving the box (textedit.ts), so `:empty` holds after an erase. Emptied stores
  (`.stgone`, not editable) already draw the 1.5px short line.

## TIDINESS (filed, not fixed)
1. Repeated: the band's red `rgba(240,85,95,.85)` is the strike's colour typed a third and fourth time (`.cx` strike,
   `.inp-cx`, the band). One custom property would hold it. `#eWeek .tg-miss[data-aln]:empty`'s
   `text-decoration-thickness:1.5px !important` is now also set by the new D3069 rule for the same boxes. One of the
   two can go, once the `!important`'s reason is checked. The underline triplet
   (`thickness:1px;offset:0;skip-ink:none`) is repeated in seven rules.
2. Misleading: the D3069 comment names "the stores box" among the boxes the rule reaches, but `.bombs` never carries
   an amendment mark (the stores' mark sits on the remark cell, and emptied stores draw `.stgone`), so the rule never
   touches it. The band comment's "`clone` carries it across a name broken over lines" is untrue for the inline-block
   and block boxes it mostly lands on (finding 2). The `.inpedit` block's lead comment still promises "an underline
   under the pointer" without the new exception.
3. Unused: the band's `.rmk` and `.ah-note` branches match nothing. `span.rmk` never carries a mark (html.ts 929–937),
   and a day note is never in a cancelled row. They were copied from the strike's list.
