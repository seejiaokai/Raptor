# G1 round four — the cards' Fable read (fresh, blind; chat 323, 8 Dec 26)

Read: the drawing brief, the drawer's report, the drafted page with its README, facts.json and all 15 `-crop` pictures,
round three's card 154, the full rows of D3349, D3364, D3413, D3436, D3442, D2821, D3438, D1625, D2592, the People &
accounts page's "Discard what you typed?" lines, and the code the drawer's readings rest on (`state/store.ts`,
`state/guard.ts`, `ui/guard.ts`, `ui/discard-names.ts`, `ui/DaysWindow.tsx`, `ui/HolidaysPanel.tsx`, `ui/InputsPage.tsx`,
`ui/InputWindow.tsx`, `ui/WelcomeBack.tsx`, `ui/AdminPage.tsx`). Changed: only
`D:/raptor-work/323/draw4/raptor-port/docs/mock/2026-12-08-g1-round4/page/index.html`. Nothing committed, pushed,
published or run in a browser (the page was not re-rendered after my edits — text only, no tag or picture changed).

## Verdict

Fit to go to him after the edits below. Cards stay 156 and 157; 155 is used nowhere. One point is the coordinator's call
(finding 3).

## Findings, each with what I changed

**1. Card 156 part 1 — every line is truly his rule.** Checked one by one:
- Own-squadron bell line that opens another page (input line, Leave War line): D3349 — a form with two or more boxes is
  asked about at "a bell line" and at "a page change within one squadron"; the card at the control pressed, phone too
  (D3364). Covered.
- Bell line about another man with Ace's row changed: D3349's narrowing of D2821, word for word ("where the form left
  holds two or more boxes filled or changed, a bell line about another man of the same squadron asks first"); the row
  named by callsign (D3413, D3442 (16)). Covered. *Changed:* the line now says "with two or more boxes changed" (the draft
  dropped the condition) and that the grey line is the callsign.
- "Check my quals": a change of page (D3349). Covered. *Changed:* "at his first sign-in" was wrong — the code shows it at
  his next sign-in after a Restore; reworded, and the line now says why it asks (a change of page), which the draft left
  out. Added "rarely".
- "Add a leave period for …": a change of page with "Add a person" behind the Calendar (D3349); the holiday form neither
  named nor closed (D3442 (8)). Covered. *Changed:* the "when" was unclear ("a year a leave period covers only in part");
  now "the holiday's date is one no leave period covers yet (here 14 Feb 2028)", as the picture itself reads; said that
  the button opens the Leave War; said the question sits just above the button (the picture shows it above, the draft
  said "at"); "not named" became "not named and not closed".
- *Changed (intro):* "In each picture someone has 'Add a person' half typed" was untrue of the Ace picture — now "in most";
  the rule is stated with its two-box condition; the part is tied to round three's "still to draw" list, which is what
  he was told to expect.

**2. Q2 ("Default window") and Q3 (the two clear forms) as "say if you object" lines — right under D3438, kept.**
Neither form is named in any answer (D3364's "Inputs calendar settings" is the Calendar's settings window, not this box),
but the press is his rule (a change of page), a pick and a tick count (D3349 reading 1, answered by D3364), and an
all-picks form already counts as built ("Every Monday"). The only other choice for each is an exception to his rule, so
each is a line with its other way, in the shape he approved for card 154 part 2. Q3 is the weaker of the two (nothing
typed is lost, only two picks) and the line now says so plainly. *Changed:*
- The intro quoted "every window or row with boxes he fills" in quote marks as if his words — they are the record's
  summary of answers he gave as "as recommended". Quote marks removed; it now opens "No answer of yours names these two
  forms", then gives the reading. "So I read both as your rule" became "as covered, and did not make them questions".
- "It asks first" (present tense, as if built) → "would come first"; "Neither is built yet" added.
- Default window: said where it is (under the dates button) and what it sets ("how many weeks ahead the Inputs list shows
  by default"); added the one-box case (closes quietly).
- Clear forms: named as the screen names them ("Old clutter", "Edit history", each a Period and its dates above its Clear
  button); added "nothing is cleared either way"; the one-box sentence made clear; the other way spelled out.
- Grey-line names: "as the app labels them" was not quite true (the headings read "Old clutter" / "Edit history"; the
  names come from the buttons) → "each taken from the form's own button".

**3. Card 157 (Q1) — kept as the one question; reworded; widened. Coordinator's call noted.**
- *Open or not:* no answer names a press that swaps one Calendar form for another; D3413's 139 A named it only for rows
  on Users and Squadrons. Strictly by D3438 its B is also an exception to his rule, so it could be a third "object" line.
  I kept it a question because round three's card 154 part 3, which he read and answered, told him in so many words "A
  real question, next round, with its picture". The card now says what D3438 requires: A carries his rule over and changes
  no earlier answer; B would be the one press where two boxes still go without a word. If the coordinator prefers a line,
  the card's text converts with its heading and the top list only.
- *Recommendation:* A is right (same shape as 139 A; the holiday form is a named form; "Every Friday" itself is already a
  counted form).
- *Shape:* correct — when, example, today's two pictures above the boxes, each choice a box with its own picture, said
  back. B reuses today's "after" picture, which is right for "as today".
- *A gap the draft missed, added:* the same loss happens at three more presses in the Calendar — "+ Add" pressed again
  (the form is remade empty), a holiday in the list pressed, and another weekday's heading with "Every Friday" changed
  (`ui/DaysWindow.tsx` `setSide`, `HolidayForm key={side.n}`, `EveryWeekday key={every}`). The card now says his answer
  settles those too, marked "read from the code, not pressed". Without this, G1 would have come back with a round five.
- *Other changes:* heading "another weekday's heading" → "a weekday's heading" (there is no first weekday); a note that
  round three called it "Every Monday"; "Pressing '+ Add' again" → "afterwards" (it was pressed after the loss); A's text
  says "Every Friday" does not open on Keep editing and that one box still opens quietly; B's caption "Cheaper to build"
  → "Nothing to build; he types the holiday again"; said back now carries "as your rule does everywhere else".

**4. Words.** Besides the above: "three cases sent to me as questions" (the lede and the top list — the agent's own
process, meaningless to him) → "three cases the builders found on the way" and "I read your rule as covering them
already"; "turned out to be your rule already" overstated a reading as his rule → reworded; "today's demo" → "the demo";
the phone caption "covers 'Mark all read'" → "covers part of" (the picture shows half of it); the leave-period caption
"under the Calendar" → "behind the Calendar (out of sight here)". No ruling numbers or code words on the page. Facts
marked: the posting/Plan/access line and the Quals line now carry "read from the code, not pressed" (the draft stated
them bare; the README says they were read).

**5. Pictures against captions.** All 12 pictures used on the page match their page captions after the edits above
(the two mismatches — "at the button" and "covers Mark all read" — are fixed in the words, no redraw needed). Three
`-crop` pictures are copied to `page/img` and not used (07a, 07b, 08b — the "today" pictures of Q2 and Q3); that is
fine for lines, and they are there if either becomes a question. The captions burnt into the pictures say "The card
hangs from…" where the page says "the question"; round three's did the same, so left.

**6. The drawer's fault note — not a new fault.** It is today's known road for a press whose card is not built.
`state/store.ts` `closeThenSwitch` hands every switch of view — the name badge, the ☰ menu's switch line, the Input
window's chip — to the closing with the mark `'undrawn'` ("No press of the switch asks 'Discard what you typed?' yet"),
and `state/guard.ts` lists exactly those presses under that mark. Card 154 part 1 showed the badge and the ☰ switch to
him as his rule, "not built yet". So the Input window going without a word at the badge is the same unbuilt step, seen
with a different form open. One thing for the builder, not a fault: when the switch's card is built, the Input window
must be counted at one change and named (D3413 141 A) — the Input window's row in `ui/guard.ts` is `form: { at: 1,
page: false }`, and a view switch closes it where a page change does not, so the switch must not borrow the page
change's "kept, so not asked" reading. The chip itself: `ui/InputWindow.tsx` says no press reaches a window the member
view holds — the drawer's "cannot be reached" agrees. *Changed:* part 3's chip line now says what he should know: the
button cannot be reached; the switch itself drops a changed Input window today (pressed at the badge); that is his rule
already, shown in round three, not built, one change enough.

## Left for the coordinator

1. **157 as a question or a line** — your call (finding 3). I kept the question because round three promised him one.
2. **Three presses stated from the code, not pressed** (card 157's second paragraph): "+ Add" again, a holiday in the
   list, another weekday's heading with "Every Friday" changed. Worth one press each before the page goes out; if any
   behaves otherwise, strike it from that paragraph.
3. **The page was not re-rendered** after my edits (text only). A look at his iPhone's width before publishing.
4. **For the builder (not for him):** the switch's card must count the Input window at one change (finding 6); and if he
   says nothing against Q2, "Default window" needs a name in the names table and a count (two boxes: the weeks, the
   tick), Q3 likewise for both clear forms (the Period one box, the dates one box).
5. **A record note:** D3442's row and card 154 part 3 still say "Every Monday opened over it"; the fact is "in its
   place" (pictures 06a/06b). No picture needs redrawing. No question here that only he can answer beyond 157 itself.
6. Nothing recorded as a ruling by me; no lessons added.
