Read an exported copy of 15f01d22b (D:/raptor-work/317/copy) — the brief `2026-12-08-msq-s3-d3401-scenario-brief.md`,
the patch `_review/change.patch`, the full rows D3400 and D3401 (shell grep), the job item [MSQ-S3-BELL] (its 7 Dec 26
paragraph, card 135), `src/ui/DisplayPanel.tsx`, the Display rules in `src/ui/scheduler/15-admin-help.css` (with
`.mfield` in `08-windows-tools.css` and `html{touch-action:pan-x pan-y}` under `pointer:coarse` in
`00-foundation-login.css`), the first walk's sheet `docs/handpass/2026-12-05-msq-s3-bl2.md` (C9, C10, C11, §12) and the
checklist's lessons list. No file changed.

# Scenario design — D3401 card 135, Admin → Display's sliders under a finger (fresh, blind Opus designer)

## What the change does, as I read it (for the walker, so the expectations below make sense)

- Only where `(any-pointer:coarse)` matches. Each slider (Colour, Brightness) becomes a 44-tall box with negative margins
  (-9 above, -15 below), so its outer size in the column is unchanged (before: margin 6 + 14 + 0 = 20; after:
  -9 + 44 - 15 = 20). The box now reaches about 6px up into its own label ("COLOUR" / "BRIGHTNESS", 10px capitals, a
  `label for=` the slider) and 15px down into the 25px gap before the next thing (the Brightness label, or Save / Reset).
- The strip is now painted by the slider's track part, not the box; the handle is pulled up 3; the keys' ring moves
  from the box to the track.
- Every other device: untouched.
- Its test drives Chromium's touch only (CDP touch drags starting at the handle's x, 18 / 21 / 40 off the strip's middle)
  and measures the look in Chromium only. It never: taps without dragging, starts a drag away from the handle, swipes
  up or down, drives WebKit, a tablet size, the 1100 break, the keys, or a finger with a contact size.

## Set-up for every scenario

- Two builds served side by side: **this commit** and **the commit before it** (`d11e68762`, the parent) — "as before
  the change" below means the same steps on the parent build, pictured beside.
- Sign in `ad` / `a` (Saber, admin). Desktop: top bar **Admin** → left column **Display** → press a squadron's row.
  Phone: **☰** → **Admin** → Admin's list → **Display** card → the page with **‹** → press a row. Open **the first row**
  and, separately, **the last row** (the card lowest on the page).
- Sizes: phone 402×874 at 3 with touch (Chromium: real CDP touch events; WebKit: taps); the phone on its side 874×402;
  tablet upright 820×1180 and 821×1180 (the phone/desktop Admin break is 820/821) and on its side 1180×820 (over the
  1100 break, so the preview stands beside the colours) — all with touch; desktop 1536×864 with no touch; and a
  "touch laptop": 1536×864 with touch AND the mouse.
- **First step of every run, in every browser and size: RECORD `matchMedia('(any-pointer:coarse)').matches` and the
  Colour slider's box height (14 or 44).** If WebKit's test browser does not match the query with touch on, every WebKit
  result below tests the mouse look, not the change — say so on the sheet, never count it as a pass.
- Finger drags in Chromium by CDP `Input.dispatchTouchEvent`, **with a contact size** (`radiusX`/`radiusY` 8–12) as well
  as the point the existing test uses — a real thumb is not a point. Every tap pictured within ~100ms of the lift and
  settled (lesson 30).

## Scenarios, most likely to find a fault first

### S1. Scrolling the page with a thumb that lands on a slider's new band (phone, both rows)
**Steps.** Phone 402×874, Chromium touch. Open the first row, the page scrolled so the open card is mid-screen. Swipe
UP (to reach the preview below the colours) with the finger starting: (a) on the Colour strip itself; (b) 10 and 14
above it; (c) 10 and 14 below it; (d) the same three on Brightness; (e) in the gap between the Colour band and the
Brightness label. Each slowly (~300ms), then as a quick flick (~80ms), then with a slight sideways drift (a thumb's arc,
~20px across in 200px up). Read both sliders' values, the row's number and swatch, Save's state, and the page's scroll
position before and after each. Repeat swiping DOWN. Repeat on the last row, and on the phone on its side (874×402,
where the card fills most of the height).
**EXPECTED.** (b)–(e) as before the change for (b),(c),(e): the page scrolls, no colour changes, Save stays greyed.
(a) RECORD (unchanged by this change — compare with the parent build). For (b)/(c)/(d) after the change: RECORD exactly
what it shows — whether the page still scrolls and whether the value moved, Save lit (D3400 card 132: any slide lights
Save and it stays lit). The ruling (D3401) grows where a finger *catches* the slider; it says nothing about a scroll, and
the plain-user expectation is that an up-and-down swipe scrolls the page. A colour change, a lit Save, or a page that
will not scroll from the band is a finding to name to him with before/after pictures.
**Why it could fail.** The bands add 60px of "slider" to the card on a phone (four 15px bands). If the slider takes the
value at the touch's first point, or claims the gesture before the browser decides it is a scroll, an ordinary scroll
to the preview now changes a colour, or the page sticks. The first walk (C10) swiped from the 14px strip only; the
existing test never swipes vertically.

### S2. His iPhone's Safari: does a finger above or below the strip catch at all?
**Steps.** (His look — see "What only his iPhone can show".) In the walk: WebKit 402×874 with touch — tap 18 above and
18 below the Colour strip, at the handle's x and at a far x; tap on the strip at a far x; RECORD values.
**EXPECTED.** D3401: "a finger landing just above or below the strip catching it". RECORD exactly what WebKit's test
browser shows; it is not his phone.
**Why it could fail.** iPhone Safari, as I understand its slider, starts a drag only from a touch that lands on the
**handle itself** (a tap on the track does not jump the value, unlike Chromium). The handle is still 20 tall, centred on
the strip — ±10. A finger 15–22 above or below the strip is outside it whatever height the box has, so on his phone the
change may catch nothing new. This is the scenario most likely to show the ruling unmet on the device he uses, and no
test browser on his PC can show it. (My understanding of Safari here is not checked against its source; the iPhone look
is how it is found out.)

### S3. Who a finger lands on, top to bottom of the open card — a hit map, before and after
**Steps.** Phone 402, tablet 820 and 821 upright, tablet 1180 on its side, touch laptop 1536 — first and last row open.
For two columns down the card (the handle's x; 85% across the slider), for every y from the row's own button down to
the next row's button (the preview's first line on a phone), RECORD the element under the point
(`document.elementFromPoint`) — on this build and on the parent. Also RECORD the boxes of: the row button, each label,
each slider, Save, Reset, the next row's button, the preview's heading.
**EXPECTED.** The two maps differ only in four 15px bands, each now the slider where before it was its label's lower
part or the gap: the top of each band no higher than the label's box top, never inside the row's own button; the bottom
of Brightness's band clear of Save and Reset; Colour's lower band clear of the Brightness label's box (about 10px
above it); each upper band about 6px into its own label's box, never higher (RECORD each overlap exactly). No band reaches the row's own button, Save, Reset, the next
row or the preview. Source: D3401 ("a finger landing just above or below the strip"), and as before the change for
every other row of the map.
**Why it could fail.** The label's height is the browser's 10px line (Apple's font on WebKit, another on Chromium); a
label shorter than expected, or `.dsp-edit` with no top padding, lets the Colour band reach into the row's own button —
a finger meant to close the row (which drops a slide not saved, D3400 card 131) would land on the slider, or the
reverse. The test measures only the painted strip, never what the band covers.

### S4. A plain tap (no drag) above and below the strip, and on the strip far from the handle
**Steps.** Phone Chromium touch, with a contact size and as a point: on each slider, a single quick tap (down–up within
80ms, no movement) at a far x: on the strip; 10, 18 and 21 above; 10, 18 and 21 below; 30 away. Then the same as a short
hold (400ms) without moving. WebKit: the same taps.
**EXPECTED.** Chromium: a tap 10–21 off the strip does what a tap on the strip does (jump the handle there, row, swatch
and preview following, Save lit — D2652 N2 c, D3400 card 132) — D3401 "catching it"; a tap 30 off does nothing, as
before. WebKit: RECORD exactly what it shows, beside a tap on the strip.
**Why it could fail.** The test only drags, and only from the handle's own x. A tap's path (pointer down, then click,
possibly retargeted to the label by its `for`) is a different route: the band over the label may hand the tap to the
label, which focuses the slider without moving it, so a tap above the strip "does nothing" while a tap below works —
two halves of one band behaving differently.

### S5. The look in WebKit with touch, and in the parent build — nothing on screen changed
**Steps.** WebKit and Chromium, 402×874 at 3 with touch; also 1180×820 touch: open the first row, then the last. Picture
the open card at 2x, and measure by pixels (lesson 22): the strip's painted height and its ends (rounded, 7 radius),
the handle's height and centre against the strip's, the gap label-to-strip and strip-to-next, the open card's height,
the top of Save, of the next row, and of the preview's heading — on this build and the parent. Then slide the Colour
slowly across its whole length and watch the Brightness strip's shades follow, frame by frame; picture the Brightness
strip after Save and after Reset.
**EXPECTED.** Every measure equal to the parent build's, both engines (D3401 "its look unchanged … nothing on screen
changing"; the drawn figures the test holds: strip 14, label 9 above, 25 to the next, handle 20, centred). The
Brightness strip's shades follow the Colour at once, as before (D2652 N2 c, D3401 card 136: only the shades that can be
picked).
**Why it could fail.** The test measured the look in Chromium only. WebKit places a styled handle against a styled track
its own way — the "-3" may leave it 3px high or low there; the track part may paint its corners or its colour
differently from the box it replaced. The Brightness strip's colour now comes through the track part reading a value
set on the slider each slide; a browser that does not repaint that part when the value changes would leave the strip
a step behind the handle.

### S6. Save, Reset, the row's own button and the next row — pressed at their edges by a real-size finger
**Steps.** Phone Chromium touch with a contact size (radius ~10) and WebKit taps. Slide Colour so Save lights. Tap
Save at its top edge (2px and 5px inside), then in the gap just above it (3px above). Same for Reset. Tap the row's own
button at its bottom edge (2px inside). Tap the next row's button at its top edge. Tap the Brightness label's middle,
and the Colour label's middle.
**EXPECTED.** As before the change: Save and Reset pressed (D3400 card 132: after Save the row stays open, Save greys,
Reset lights; the keys go to the Colour slider, card 134); the row's own button closes the row and drops the slide with
no note (D3400 card 131); the next row's button opens that row; a label tap moves no value. A tap in the gap above
Save: RECORD exactly what it shows, beside the parent build (before: nothing, or Save by the browser's finger fudging).
**Why it could fail.** Chromium nudges a fat finger's tap to the nearest pressable thing; the Brightness slider is now
10px from Save instead of 25, so a tap meant for Save's upper edge can be taken by the slider (moving the colour and
leaving Save unpressed). Same for the row's button against the Colour band.

### S7. After Save and after Reset, the page does not jump (the keys land on the Colour slider)
**Steps.** Phone 402 touch, Chromium and WebKit; then tablet 820. Open the last row; slide; scroll so the Colour strip
sits 5–14px below the top bar's lower edge (and again: at the screen's top edge itself). Tap Save. Picture before, at
~100ms and settled; RECORD the page's scroll position. Repeat with Reset. Repeat on the parent build.
**EXPECTED.** The page moves no more than it did before the change (as before the change); the keys on the Colour slider
(D3400 card 134), no ring shown after a finger's press (as before).
**Why it could fail.** Save and Reset put the keys on the Colour slider by script, and a browser scrolls a focused box
into sight if any of it is out of sight. The box now reaches 15px above the strip, so a strip fully in view with its
band under the top bar or off the top now makes the page jump by up to 15px (or more, to bring the box under a pinned
bar) — "nothing on the page moves" broken by a press (lesson 26, 27).

### S8. A drag that wanders, a flick, a short hold — the ways a hand makes it (lessons 2, 20)
**Steps.** Phone Chromium touch, each slider: start 18 above the strip at the handle and drag sideways, the finger
drifting (a) 40 further up, (b) down across the strip and 40 below it, (c) past the slider's right end and off the card;
a quick flick (80ms, 150px) from 18 below; a short hold (500ms) at 18 above then a drag; a drag started on the label's
middle; a second drag begun before the first's preview settles. Picture frames mid-drag and at lift.
**EXPECTED.** Once caught, the handle follows the finger's sideways position until lift, wherever it wanders up or down,
stopping at the ends; the row's number, swatch and preview follow (D2652 N2 c) — as a drag begun on the strip did before
the change. A hold then drag: the same, with no text selection, no menu and no magnifier. A drag from the label's
middle: RECORD (before: nothing moved, or the page scrolled).
**Why it could fail.** The existing test drags straight and level at an even pace. A hold over the band — which covers
the label's letters — may now start text selection of "COLOUR" or a long-press menu instead of the slide; a flick may
release the slider early and hand the rest to the page's scroll.

### S9. The keys on a touch-capable screen — Tab onto each slider, the ring, the arrows
**Steps.** Chromium with touch at 1536×864 and 1180×820 (a tablet with a keyboard / a touch laptop); WebKit the same;
then desktop with no touch. Tab to Display, Enter; Tab to a row, Enter; Tab onto Colour, then Brightness; ←/→, Home,
End, PageUp/PageDown; Tab on to Save. Picture each slider's ring at 2x and measure its painted box; the same on the
parent build. Then: tap a slider with a finger and press → (finger then keys).
**EXPECTED.** The ring is the app's cyan (D1646), drawn round the strip — the same painted box as before the change
(2px, 3 off the strip, all four sides and both rounded ends whole), never round the 44 box; arrows move the slider,
never the page; desktop with no touch unchanged.
**Why it could fail.** The ring now hangs on the track part. If a browser does not draw an outline on that part, or
clips it at the slider's own left and right edges (the ring sits 5px outside the strip's ends), keyboard users on a
touch screen lose the ring, or see it cut at both ends — the element's own ring is switched off under the same query.

### S10. Tablet and the two breaks — 820/821 and 1100 — with touch
**Steps.** Touch on: 820×1180 (phone layout, drill with ‹), 821×1180 (Admin's two columns, preview under the colours),
1180×820 (the preview beside the colours from 1100, D3401 card 133). In each: the S3 hit columns on the Colour slider;
a drag starting 18 above and 18 below at the handle; a 30-away drag; a swipe up from the band (as S1). Resize 1099↔1101
with a row open and a slide not saved.
**EXPECTED.** At every size the band catches 18 off and not 30 off (D3401); the preview's place as D3401 card 133; the
open card's height and the preview's top as before the change; the slide kept across the resize as before (RECORD, the
first walk's C11).
**Why it could fail.** The test runs at 402 only. At 1100–1180 the slider is narrower (the colours column shares the
width with the 360 preview); the bands and the preview stand side by side at the same height, and the page's own scroll
on a tablet is the common gesture.

### S11. The touch laptop — a mouse on a screen that also has touch
**Steps.** Chromium 1536×864 with touch on, the mouse used: hover 10 above the Colour strip (RECORD the pointer: hand or
arrow); click 18 above the strip at a far x; click on the label's lower part; drag with the mouse from 18 above. Then
the same with touch off (the real desktop) — and on the parent build.
**EXPECTED.** No touch: as before the change (D3401 "on a touch screen"; the test's desktop half). Touch on: RECORD
exactly what the mouse does — a click 18 above now moves the colour and the hand pointer shows over the label's lower
part. D3401 names "a touch screen", so this may be as he ruled, but it is a change he sees with a mouse — name it to him
with its picture (it also tells him whether his own PC, if it has a touch screen, now behaves differently from the
desktop pictures he approved).
**Why it could fail.** The query matches any device that has *any* touch pointer, so a laptop's mouse inherits the
44 band and the label's hand pointer — "nothing on screen changing" broken by the pointer's shape.

### S12. The two sliders' bands against each other and the label between
**Steps.** Phone Chromium touch, at the handle's x: drags starting 14 below the Colour strip, 21 below it, in the
middle of the Brightness label, 21 above the Brightness strip, 14 above it. RECORD which slider moved, if any.
**EXPECTED.** 14 and 21 below Colour: Colour moves; 14 and 21 above Brightness: Brightness moves; the label's middle:
neither (as before the change); never both, never the wrong one (D3401: each slider its own area).
**Why it could fail.** The gap between the strips is about 25 + the label + 9 ≈ 46px; the bands take 30 of it. On a
browser with a shorter label line the bands meet or overlap, and the later slider in the page (Brightness) takes a touch
meant for Colour.

### S13. Firefox on a touch laptop — the ring may vanish (only if Firefox is in the walk's browsers)
**Steps.** Firefox 1536×864 with touch on (or a real touch laptop). Tab onto each slider; picture the ring. Drag 18
above.
**EXPECTED.** The cyan ring round the strip (D1646) as before the change.
**Why it could fail.** The rule that switches the slider's own ring off is plain CSS every browser takes; the rule that
draws it on the track names a Chrome/Safari-only part, which Firefox throws away whole — so under the query Firefox
draws no ring at all. Firefox is not his target (Edge in Power Apps, Safari on his iPhone), so rank it last; walk it only
if Firefox is in the walk's set, and name the result either way.

## What only his iPhone can show (lesson 21)

1. **Whether a finger 15–20 above or below the strip catches the slider at all** — at the handle's own place, and far
   from it. Safari on an iPhone may start a slide only from a touch on the handle (20 tall), so the 44 box may change
   nothing for him (S2). Ask him: put the thumb just above the Colour strip beside the handle and slide; then just
   below; then on the strip far from the handle; say which moved.
2. **A scroll that starts on a slider's band** — swiping up to the preview with the thumb landing just above or below a
   strip: does the page scroll, or does the colour change and Save light (S1)? Only Safari's own decision between scroll
   and slide shows it.
3. **The look under Apple's font and Safari's slider drawing** — the strip's height and rounded ends, the handle centred
   on the strip (the "-3"), the gaps, the Brightness strip following the Colour as he slides (S5). WebKit on his PC is
   the nearest stand-in, not proof.
4. **A short hold over the band** — no loupe, no text selection of "COLOUR", no callout (S8).
5. **Save and Reset pressed at their top edge** with his thumb, and whether Save then jumps the page as the keys move to
   the Colour slider with Safari's bars folding (S6, S7).

If any of these fails on his phone and not in the walk, the first step is an on-screen log of what his phone hands the
page (touch start point, target, value before/after) — never a guessed fix (lesson 21).

## Not a finding (D56)

A colour already saved in the demo data on an odd value is not a finding; only what a finger does to a slide from now
on is.
