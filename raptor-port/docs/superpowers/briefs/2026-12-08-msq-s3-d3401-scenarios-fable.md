Read an exported copy of 15f01d22b (branch claude/msq-s3-bell-next), inside D:/raptor-work/317/copy only; no file changed.

# Walk scenarios — D3401 card 135, Admin → Display's sliders take a finger across 44 (a fresh, blind Fable designer, 8 Dec 26)

What I read: the brief; `_review/change.patch`; the full rows D3400 and D3401 (shell grep); `15-admin-help.css` (the
Display block, lines 250–293); `DisplayPanel.tsx`; `sqncolour.ts` (head); `e2e/msq-s3-display-touch.spec.ts`; the
lessons list of `bug-check-checklist.md`; the BL2 sheet's C4, C10, C11, C16 and §12; the Display lines of
`people-accounts.md` (212–214) and `design.md` (D1567). Not read: `OUTSTANDING.md`'s item paragraph (my grep for
"card 135" returned nothing printable in the same call; the row D3401 was read whole and wins).

The ruling walked (D3401, card 135): "the sliders' touch area grows from the 14-tall strip to 44 tall (Apple's size for
a finger), nothing on screen changing, a finger landing just above or below the strip catching it." Kept from D3400:
any slide lights Save and it stays lit; Reset greys on the starting colour; after Save or Reset the keys go to the
Colour slider; Escape, another row and leaving Display drop a slide quietly. D1567: the page never zooms.

## What the code's own arithmetic says the walk should aim at (stated so the walker knows where to press)

- Each slider now reaches 15 above and 15 below its strip. Above, that is 6 into the lower part of its own label
  ("COLOUR", "BRIGHTNESS" — the label box ends 9 above the strip). Below, it stops 10 short of what follows (the
  Brightness label under Colour; Save and Reset under Brightness). The slider is later in the page than its label, so
  where they overlap the slider is on top.
- The existing test presses 18 and 21 from the strip's middle (inside) and 40 (far outside), at the handle's own
  place, in Chromium only, on the first row only, phone size only. It never presses the label, Save, the row's button,
  the page's scroll, a tablet, a touch laptop's mouse, WebKit, or the keys. Those are the gaps below.
- The rule is switched on by "any touch pointer". Nothing proves the walk's browsers switch it on (WebKit under
  Playwright especially), and a touch laptop switches it on for its mouse too.
- The keys' ring is now drawn round an inner part of the slider that only Chromium and Safari have. Firefox has no such
  part: on a touch device in Firefox the ring is removed from the slider and drawn nowhere (not in the walk's browsers;
  named in S13 as a record, and a finding by reading if the host reproduces it).

## The scenarios, ranked — most likely to find a fault first

Sign-in for all: `ad` / `a` (Saber). "P" = 402×874 at 3 with touch; "T" = a tablet with touch, upright 820×1180 and on
its side 1180×820 (so both sides of the 1100 break); "D" = 1536×864, mouse only; "DT" = 1536×864 with touch switched on
and a mouse used (a touch laptop). Every tap pictured within about 100ms of the lift and again settled (lesson 30);
every look checked by what is drawn, not by the element's box (lesson 22).

### S1. Is the rule on at all in each browser the walk uses — and off where it must be (the walk's own footing)
- **Steps.** In each walk browser and size (Chromium P, T, DT, D; WebKit P and T): Admin → Display, press the first
  squadron's row. Read each slider's box height, and whether the page reports a touch pointer. Then press 18 above the
  strip's middle at the far end from the handle.
- **EXPECTED.** Chromium P, T, DT: the slider's box 44 tall. Chromium D: 14 tall, as before the change (the brief: "a
  mouse-only device is untouched"). WebKit P and T: **RECORD exactly what it shows** — if WebKit there does not report
  a touch pointer, every WebKit scenario below is walking the old 14-tall slider and proves nothing about the change;
  say so on the sheet rather than passing them.
- **Why it could fail.** A walk that never switched the rule on passes everything. Playwright's WebKit is desktop
  WebKit with taps laid on; whether it answers "touch pointer" is not known from the code.

### S2. A finger scrolling the page that starts on or crosses a slider (P, T upright; Chromium touch, WebKit recorded)
- **Steps.** P: open the LAST squadron's row so the card sits mid-page with the preview below. (a) Put a finger down
  inside the 44 area of Colour — on the strip, 18 above it, 18 below it — and drag straight up 300, then straight down,
  slowly; (b) the same as a quick flick (lesson 2); (c) a scroll that starts on the lead text above and passes over
  both sliders without stopping; (d) a slanted drag, about 30° off upright, starting 18 above the strip. Before and
  after each: both sliders' values, the row's swatch and number, the preview, Save and Reset lit or grey, the page's
  scroll position.
- **EXPECTED.** (a)–(c): the page scrolls as it does when the finger starts beside the sliders; neither slider's value
  changes; Save stays grey (D3400: Save lights only at a slide; "nothing on screen changing" — D3401). Source: as before
  the change for a finger starting on the strip itself; walk the same four on the build before the change (or on D-size
  with touch off is no stand-in — use the parent commit) and the two must agree. (d): **RECORD exactly what it shows** —
  whether the colour jumps to the finger's place, then the page scrolls away with Save left lit.
- **Why it could fail.** The two sliders now take 88 of the open card's height instead of 28, right where a thumb
  travels to reach the preview under the colours on a phone. A touch-down that sets the value to the finger's place
  before the scroll takes over would change the colour and light Save with nobody meaning it — and D3400 keeps Save
  lit after that.

### S3. Fingers meant for something else: the label, Save, Reset, the row's own button, the other slider (P, T; Chromium touch and WebKit taps)
- **Steps.** With a row open and nothing slid, tap in turn, each from a fresh open of the row, each at a place far
  along the strip from the handle (so a caught tap would show as a jump): (1) the word "COLOUR" — its top edge, its
  middle, its bottom edge; (2) the word "BRIGHTNESS" the same three; (3) the gap between Colour's strip and the
  Brightness label — 16, 20 and 24 below Colour's strip middle... i.e. just inside, on, and just past Colour's lower
  edge (22); (4) Save's top edge and Reset's top edge (2 inside the button) after a slide has lit Save; (5) the row's
  own button along its bottom edge (to close the row); (6) the card's blank band left and right of the strips (the 9
  each side) level with a strip. Picture each within 100ms.
- **EXPECTED.** (1)–(2) top edge and middle of a label: no colour change (as before the change — a label tap only puts
  the keys on its slider). Bottom edge of a label: it is inside the 44 area, so by D3401 the slider takes it —
  **RECORD exactly what it shows** (the colour jumps to under the finger? Save lights?) and name it for the host: a
  tap on the word now changing the colour is a consequence nobody drew for him. (3) inside 22: Colour takes it, never
  Brightness; past 22: nothing moves (the test's "40 away leaves it", nearer in). (4) Save saves and greys; Reset
  resets — the press never moves Brightness instead (D3400 card 132). (5) the row closes, the slide dropped quietly
  (D3400 card 131), Colour unmoved. (6) nothing.
- **Why it could fail.** The area now lies over the lower 6 of each label and ends 10 above Save; Chromium's touch
  counts a finger a little outside a control as on it (the test's own note), so a tap on Save's top edge or between
  the sliders can go to the wrong one. The test never presses any of these.

### S4. Nothing on screen has moved — whole-page pictures laid over each other (P, T both ways, DT, and 874×402 the phone on its side)
- **Steps.** For each size, two sittings of the same build and same data: one with touch (the rule on), one identical
  but mouse-only (rule off). In each: Display with no row open; first row open; last row open; a row open with both
  sliders slid to the same values by the keys (so the handles match); after Save; after Reset; scrolled to the page's
  foot. Take the picture of the whole Display page each time and difference the pair pixel by pixel; also read the
  page's scroll height and scroll width, and each box's place: the row button, both labels, Save, Reset, the card's
  bottom edge, the next row's top, the preview's heading.
- **EXPECTED.** No pixel differs and no box has moved by even 1 (D3401: "its look unchanged … nothing on screen
  changing"); scroll height and width equal; no sideways scroll (BL2's C10). The strip 14 tall, 9 under its label's
  box, 25 above what follows, handle 20 and centred (the test's LOOK figures, measured before the change).
- **Why it could fail.** The 30 is given back by negative margins inside a column that spaces its parts by a gap; a
  half-pixel at 3× or on the tablet, the card's bottom padding, or the last row's card could each shift. The test
  measures two gaps on the first row at two sizes only; a pixel difference catches what it did not think to measure
  (the handle's shadow cut off, the strip's rounded ends, the strip's colours).

### S5. The same look in WebKit, by pixels (WebKit P and T, only if S1 shows the rule on there)
- **Steps.** Open a row; picture each slider at 3×; measure the strip's painted top and bottom, the handle's painted
  top and bottom, both at rest, at the far left and far right ends (keys: Home, End), and mid-way.
- **EXPECTED.** As S4's figures: strip 14, handle 20, the handle's middle on the strip's middle (off by 0), the Colour
  handle inside the strip's ends (D3401 card 136). Two places that must agree: WebKit with the rule on and WebKit with
  it off.
- **Why it could fail.** The handle is pulled up 3 on the belief that it hangs from the strip's top, measured in
  Chromium only. If Safari's engine already centres the handle on the strip, the pull leaves it 3 high — a visible
  step on his iPhone that no Chromium test can see. The existing test runs Chromium.

### S6. The strips and handles still change colour as he slides (P and T, Chromium and WebKit; D as the twin)
- **Steps.** Open 142's row. Drag Colour slowly from end to end by finger; stop at four places. At each: picture the
  Brightness strip, both handles, the row's number box and swatch, the preview. Then drag Brightness end to end. Then
  open 150's row (its starting blue sits below Brightness's dark end) and move Colour once.
- **EXPECTED.** At every stop the Brightness strip runs from the dark end to the pale end of the colour now in hand,
  both handles wear the slid colour, the row and the preview change at once (D2652 N2 c; D3400). On 150 the Brightness
  handle starts at the dark end when a slider first moves (the builder's choice shown at BL2). Two places that must
  agree: the same stops on D.
- **Why it could fail.** The strip's picture is now drawn by an inner part of the slider that takes its colours from
  the slider by inheritance; the Colour strip is fixed, but the Brightness strip must be redrawn on every move. An
  engine that does not redraw the inner part when the colours change leaves a stale Brightness strip — unchanged
  figures, wrong picture — and a transparent slider with no strip at all if the inner part is not drawn.

### S7. A touch laptop: the mouse on a device that also has a touch screen (DT, Chromium; also started at 125% scaling)
- **Steps.** With touch switched on but using the mouse: open a row. Move the pointer over the strip, 18 above it
  (over the lower part of the label) and 18 below it — note the pointer's shape. Click 18 above the strip far from the
  handle; click the bottom edge of the word "BRIGHTNESS"; press on the handle and drag it, wandering 60 up and down
  off the strip, release off the strip; click the strip; then use a finger for S3's taps once. Repeat the look check
  (S4's figures) with the browser started at 125%.
- **EXPECTED.** By the ruling's words ("on a touch screen each slider takes a touch across a 44-tall area") the mouse
  is not named; by the brief only a mouse-only device is untouched. **RECORD exactly what it shows** — a mouse click 18
  above the strip moving the colour, and the hand pointer showing over blank card and over the label's lower edge, are
  each a change a mouse user sees, for the host to name to him as a reading, not pass. The look itself: as S4, also at
  125% (strip 14 by the page's measure, handle centred, no blurred or doubled edge).
- **Why it could fail.** The rule turns on for any device that has a touch pointer, whatever is pressing. The test's
  desktop case is mouse-only, so a touch laptop — and his own PC at 125% if its screen takes touch — is walked nowhere.

### S8. The keys: Tab, the ring, the arrows (D, DT, T with a keyboard; Chromium and WebKit)
- **Steps.** From the row's button, Tab to Colour, to Brightness, to Save, to Reset, and Shift+Tab back. On each
  slider: picture the ring whole, all four sides and both rounded ends, with the handle at the far left and at the far
  right; press Right, Left, Up, Down, Home, End, PageUp, PageDown, reading the value after each. Slide by keys, press
  Save with Enter, then Reset with Enter — picture where the ring is after each. Press Escape. Then tap a slider with a
  finger (T, DT) and picture: is there a ring? Then press an arrow key and picture again.
- **EXPECTED.** One ring per focused slider, the app's cyan, round the 14-tall strip with the same gap as on D with
  touch off (two places that must agree: DT against D, laid over each other — "the keys' ring drawn round the strip as
  before", the change's own note; D1646). No part of the ring cut off at the slider's ends or by the card's edge; never
  a 44-tall ring; never two rings; never none. Arrows move one step, as before. After Save and after Reset the keys are
  on Colour with its ring (D3400 card 134; BL2's V46). Escape closes the row, ring on the row's button. After a finger
  tap: **RECORD** (as before the change on the parent commit — the two must agree).
- **Why it could fail.** The ring moved from the slider to its inner strip. Its rounded ends, its gap of 3, and
  whether the slider's own edge cuts it at the left and right ends are all new; in WebKit the inner part may draw no
  ring at all, leaving a keyboard user on an iPad with no sign of where the keys are. The test never presses Tab.

### S9. The gesture the ways a hand makes it (P and T; Chromium touch — lessons 2, 20, 26)
- **Steps.** On each slider, each starting 18 above and 18 below the strip as well as on it: a slow drag end to end;
  a quick flick of about 80 in under 100ms; a short hold (600ms) then lift without moving; a hold then drag; a drag
  that curls up 70 off the strip and comes back; a drag that leaves the card and the screen's edge and lifts there; a
  second drag begun before the first has settled; a tap at the handle's own place 18 above it; a tap at the far end.
  Frame by frame: the handle against the finger's place.
- **EXPECTED.** Once caught, the handle stays under the finger sideways the whole way, wherever the finger wanders up
  or down (lesson 26; BL2's C10: "the handle follows the finger and the row with it"); the row, swatch and preview
  follow at once; lifting anywhere leaves the value where the finger last was; no page zoom (D1567). A hold without
  moving, and a tap at the handle's own place: **RECORD** whether the value changes by a step and Save lights (any
  slide lights Save — D3400; a tap that changes nothing must leave it grey). A quick flick: caught, like the slow one.
- **Why it could fail.** The test makes one kind of drag: ten even steps, level, from the handle's own place. A curl
  that hands the gesture to the page's scroll part-way, a flick too quick to be read as a slide, or a still tap that
  nudges the value by one are each a way a real thumb differs.

### S10. Brightness's lower edge against Save and Reset, and repeated Saves (P; lessons 27, 17)
- **Steps.** Slide Colour (Save lights). Drag Brightness starting 20 below its strip (2 inside its lower edge), ending
  with the finger resting over Save; lift. Then slide, tap Save, slide, tap Save, five times, tapping Save near its top
  edge each time; then Reset the same. Measure Save's, Reset's and both sliders' boxes before and after every press.
- **EXPECTED.** The drag moves Brightness and the lift over Save does not press Save. Every Save tap saves (Save
  greys, Reset lights), the row stays open, nothing moves by 1, the handle does not hop (BL2's C16; D3400 card 132).
  After each Save the keys are on Colour, with no ring appearing for a finger press unless it did before the change
  (two must agree: the parent commit).
- **Why it could fail.** Ten pixels now separate Brightness's area from Save. A lift over Save, or a tap on Save's top
  edge taken by Brightness, would either save by accident or slide instead of saving.

### S11. The tablet across the 1100 break, and the phone turned on its side (T upright → on its side → back; P turned)
- **Steps.** T upright (820 wide): open a row, slide by finger, do not save; turn to 1180 wide (the preview goes
  beside); turn back. P: the same, 402×874 to 874×402 and back. At each resting size: S4's figures, the sliders' width,
  a finger 18 above and 18 below each strip, and one sideways drag from the slider's right end towards the preview
  beside it (T on its side).
- **EXPECTED.** Preview beside from 1100, under below (D3401 card 133); the look figures unchanged at every size; the
  44 area holding at every size; a drag that runs off the slider's right end into the preview keeps the handle at the
  end and presses nothing in the preview. Whether the unsaved slide survives the turn: **RECORD** (BL2's C11 recorded
  it; as before).
- **Why it could fail.** The slider's width is worked out from its column; at 1100–1180 with touch the column is at
  its narrowest beside the 360 preview. The test covers 402 and 1536 only, and 1536 without touch.

### S12. The plain-user round (D1557) — P, T and D, start to finish
- **Steps.** Admin (the burger on P) → Display. Open the first row, slide both by finger, Save. Open the bell over the
  page and close it each way. Open the second row (the first closes), slide, press the phone's "‹" without saving,
  come back. Open a row, slide, Escape (T with keys, D). Reset a saved one. Leave to the schedule and open the real
  bell. Sign out; sign in again.
- **EXPECTED.** Every control opens and closes as before; the saved colour on the row, the preview, the Show buttons
  and the real bell's lines (D2638, D2639); an unsaved slide dropped quietly by "‹", another row and Escape (D3400 card
  131); Reset back to the starting colour at once (D3359); the colour kept after signing in again. Nothing on Display
  looks different from D with the rule off.
- **Why it could fail.** It is the everyday path; the change sits in the middle of it, and a walk of edges alone can
  miss an ordinary slide-and-save that now behaves differently on a phone.

### S13. Records the walk cannot settle but must write down
- **Steps and what to record.** (a) Two fingers at once, one on each slider, and a pinch begun on the sliders (P, T):
  **RECORD**; the page must not zoom (D1567). (b) The bell's list open over Display with its lower edge across the
  sliders (P): a tap on the list above a slider's area goes to the list, never through to the slider — EXPECTED as
  before the change. (c) Firefox on a touch device (not a walk browser): by reading, the slider's ring is switched off
  and drawn nowhere, and the strip is still drawn — the host to reproduce in Firefox with touch before it counts, then
  decide whether Firefox matters for him (he uses an iPhone and his PC). (d) A stylus on a tablet: **RECORD** only if
  the walk can make one.

## What only his iPhone can show (lessons 6, 21)

1. **Whether Safari's slider takes a finger across the 44 at all.** On an iPhone the part Safari lets a thumb grab may
   be the handle itself (20 across), with a tap elsewhere on the strip doing nothing. If so, making the slider 44 tall
   changes little there: a finger 18 above the strip but away from the handle would still miss. Ask him for three
   things, each on both sliders: put a thumb just above the strip at the handle and drag; just below it and drag; tap
   the strip far from the handle. Chromium's touch and Playwright's WebKit taps cannot answer this — this is the one
   that decides whether the change does what card 135 says on the device it was ruled for.
2. **Where the handle sits on the strip** — centred, or 3 high (S5): desktop WebKit is the nearest stand-in and is not
   iOS Safari; one look by him, a picture at full size.
3. **Scroll against slide under a real thumb** (S2): Safari's own judging of "this finger is scrolling" against "this
   finger is sliding", its rubber-band at the page's ends, and whether a scroll begun on a slider leaves Save lit.
4. **The edge of the 44**: how far outside it Safari still counts a finger (the test leaves the few pixels past the
   edge unasserted for this reason) — so whether a tap on Save's top edge or on the word "BRIGHTNESS" goes astray (S3,
   S10).
5. **A long press** on the area where it lies over the label: Safari's own text-selection bubble or magnifier, which
   no test browser draws.
6. **The swipe from the screen's left edge** (Safari's "back") when the handle is at the far left end, near the edge
   of the screen.
7. **His phone's own letters and text size**: the app loads no fonts, so the label's height on iOS differs from
   Windows; the gap from label to strip and how much of the word the area covers are measured on Windows only.
8. **Whether Safari reports the rule on** at all is near-certain on an iPhone, but S1 can only prove it for the walk's
   browsers.

## For the host, plainly

- Ranked 1–13; S1 first because it decides whether the rest mean anything, S2 and S3 because they are where a finger
  meant for something else is most likely caught, S4–S6 because "nothing on screen changing" is the other half of the
  ruling and is held in one browser at two sizes today.
- Three places where what the walk shows is a reading to name to him, not a pass or fail: a tap on a label's lower
  edge changing the colour (S3); a mouse on a touch laptop catching the 44 (S7); and, if his iPhone only lets the
  handle be grabbed (iPhone item 1), whether the change meets card 135 at all.
- Not findings (D56): none of these concerns stored data.
