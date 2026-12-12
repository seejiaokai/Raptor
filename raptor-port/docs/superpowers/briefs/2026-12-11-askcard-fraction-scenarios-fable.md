SCENARIO LIST — AskCard placed to parts of a pixel (commit 88de0e171). Designed blind, from the copy at D:/raptor-work/344/job1/sx only. No file changed.

WHAT I READ: the brief; REVIEW-DIFF.patch; raptor-port/src/ui/AskCard.tsx (the placing code whole, the off-card press code); raptor-port/src/ui/scheduler/27-ask-card.css; the caller list (grep of src/); DiscardCard.tsx's host/portal part; design.md's question-card lines and D3613's row; the test titles of e2e/msq-guard-discard*.spec.ts and the new half-pixel test; the one-line lessons list in bug-check-checklist.md.
NOT READ (say so to the host): the two MSQ-PICK-GUARD plans, the 9 Dec walk sheet, OUTSTANDING.md's item, and §7.11's full text — only its one-line list. Steps below name controls from the tests' own helpers and the caller list; a walker should confirm a control's exact name on screen.

WHAT THE BUILDER'S TESTS LEAVE OUT (the reasoning behind the ranking)
1. The only new test hangs a card BELOW a top-bar tab on a desktop in Chromium. The card's own height is always a fraction (its question line is 13px x 1.35 = 17.55 tall), so the "hung ABOVE" path — where the height now enters the sum unrounded — has no test to 0.1px. Other spec files (…-leavewar, …-rows, datecal) may still round gaps to whole pixels; the walk must measure raw.
2. The size is now read with getBoundingClientRect, which — unlike the old offsetWidth/offsetHeight — includes any scale or zoom on the card or what it is drawn in. No test hangs a card inside anything scaled or zoomed, or raises one while a window/sheet/menu is still animating open.
3. Nothing looks at sharpness: a card at left 1104.45 / top 56.5 may draw a soft 1px edge, uneven left/right edges, a fuzzy pointer, or soft text — different in Chromium at 1.25, at 1.0, and WebKit at 3 dots.
4. The pointer's place is still rounded to a whole pixel while the card's left is not: the pointer's middle can sit up to 0.5px off the control's middle, and its seam with the card's edge may show a hairline.
5. "Within 0.05 = no move": no test scrolls or resizes while a card stands and re-measures; a slow scroll, a window drag, or a browser zoom change is where a stale or creeping place would show.
6. Leave War windows are moved by a transform (dragged: translate by --lw-dx/--lw-dy) — the offset sum (where the card is, less the left/top it was given) now works on fractions; a window dragged to a fractional place is untested.
7. Edge clamps (8px from the screen, 4px inside a window ≥316 wide) with a fractional width: right edge must not pass the limit by a fraction (a 0.3px overshoot shows as a sideways scroll on the phone or a cut edge in a window).

HOW TO MEASURE (every scenario): read both rectangles with getBoundingClientRect, unrounded. GAP = card.top − control.bottom (below) or control.top − card.bottom (above); pass = |gap − 9| < 0.1. Right edges together = |card.right − control.right| < 0.1 (when the control's middle is right of its frame's middle; else left edges). On screen = left ≥ 8, right ≤ innerWidth − 8, top ≥ 0, bottom ≤ innerHeight, each to 0.1. Also record card.left/top/width/height raw, the card's class (ac-below / ac-above), and take a close-up picture (device scale ×4 crop of the card's edge, pointer and first line of text) — the host opens these. "Two boxes typed" on Admin → Users = press "Add a person", type Callsign and Initials (the tests' addPersonTwo).
Sizes: P = iPhone 402×874 WebKit touch, scale 3. D = 1536×864 Chromium scale 1.25. H = D with a forced half pixel (below).

MUST-RUN, ranked by likelihood of finding a fault

S1 (MUST) — Hung ABOVE, fractional height, both sizes. D and P.
Steps: Admin → Users, "Add a person" two boxes typed; scroll so a control low on the screen raises the card with no room below: (a) D: shrink to 1536×420 and press a top-bar tab — expect still below (no room above either: check the rule "below unless it fits above only"); (b) P: Leave War → open a day's window/sheet, type in it, press a control in the bottom third of the screen that asks (the posting's Delete chip / "Post out" in the one-day sheet; another man's day low on the grid — the tests' case 2 "a tap on another man's day"); (c) D: OIL tracker's credit bar typed, click bare page (the tests' picture 11b: "9px above it").
Expected: class ac-above, control.top − card.bottom = 9.0 ±0.1, pointer on the card's lower edge touching nothing but pointing at the control, card wholly on screen.
Why: the above path uses the measured height; before it was a whole number. No builder test reads it to 0.1.

S2 (MUST) — Forced half pixel at EVERY opener kind, not only a tab. H.
Steps: add a style that puts each opener on a half pixel in turn (top bar: `#topnav a{line-height:19.5px}` as the builder did; then also give the page a 0.5px top offset, e.g. `body{padding-top:.5px}` or `#topnav{margin-top:.5px}`, so every control below shifts by half; and a 0.5px left offset `body{padding-left:.5px}` for the left/right sums). Then, with two boxes typed, press in turn: a top-bar tab; Undo; Redo; Logout; the name badge; the bell, then a bell line; the squadron menu's row for 149; on Users another person's row and "Give access"; Admin → Squadrons a squadron's row with "+ New squadron" half filled.
Expected at each: gap 9.0 ±0.1; right (or left) edges together ±0.1; on screen.
Why: the builder forced only a vertical half pixel on one control; the horizontal sum (control.right − card width) and the cards drawn inside a menu or the bell list (a different parent, not the page) are unproved.

S3 (MUST) — Sharpness close-ups. D, P, and D at device scale 1.0 and 1.5.
Steps: for S2's tab case and S1's above case, picture the card at ×4: all four edges, the pointer and its seam with the edge, the question's text, both buttons' edges and words. Beside each, the same card with the half-pixel style removed.
Expected: the 1px edge the same weight on all four sides, no doubled/grey edge, no hairline between pointer and card, text no softer than the unforced card, buttons' outlines even.
Why: the old rounding guaranteed whole-pixel placing; this is the one thing the change gives up, and no test can see it.

S4 (MUST) — A card inside a Leave War window moved by a transform, dragged to a fractional place. D.
Steps: Leave War → open a person's window (the 560-wide person window) or the balances window (470 wide); drag it by its head a short, slow, odd distance (aim for a non-whole offset; confirm --lw-dx / --lw-dy or the window's rect is fractional — if dragging only gives whole numbers, set the window's translate to 37.4px, 21.7px by a forced style); type in it; press its ✕. Then the posting's "Delete <name>?" from its Delete chip, and from "Post out" in the one-day sheet.
Expected: gap 9.0 ±0.1 under the ✕ / chip, right edges together ±0.1, card at least 4px inside the window's edges, never outside it. Then drag the window again with the card up (if the app allows) — the card closes or follows; it never stays behind.
Why: in a transformed window the card's left/top are relative to the window, and the correction is "where it stands now less what it was given" — now a sum of fractions read back at 1/64 steps.

S5 (MUST) — Scroll and resize while the card stands. D and P.
Steps: (a) D: two boxes typed on Users, scroll the page so the list is mid-way, press another person's row (card from the row). With the card up, turn the mouse wheel one notch at a time over the page, then drag the scrollbar slowly; measure after each. (b) D: resize the browser 1536→1535→1534.5-equivalent (step the width by 1px ten times; also change browser zoom 100→110→90→100 with the card up). (c) P: Leave War sheet with a card from a control inside the sheet's own scrolling body; scroll the body by a slow finger drag of ~3px and a quick flick (lesson 2). (d) P: rotate/resize 402×874 → 874×402 → back with the card up.
Expected: after every step the gap is 9.0 ±0.1 and edges together, or the card has closed as its Cancel — never left hanging off its control, never 1–2px adrift, never flickering between above and below; when the control scrolls out of sight the card does what it did before the change (note which).
Why: "within 0.05 is not a move" is new; scrolls and resizes are where a skipped update or a see-saw between two places would show. Count how many times the card's place changes per scroll (a MutationObserver on its style) — it must settle, not keep changing while nothing moves.

S6 (MUST) — iPhone, cards inside the ☰ menu, the squadron list and the bell list. P.
Steps: two boxes typed; ☰ → a page link; ☰ → Logout; ☰ → the squadron row; ☰ → the switch line; bell → a line about another squadron; Undo.
Expected: each card inside the open menu/list, gap 9.0 ±0.1 (above or below — record which), left ≥ 8.0 and right ≤ 394.0 exactly (width is min(300, 402−16)), nothing cut by the menu's edge, the middle of "Keep editing" is that button (elementFromPoint at its middle), ×4 close-up sharp at 3 dots. No sideways scroll appears on the page (document.scrollingElement.scrollWidth ≤ 402).
Why: these cards are drawn into a menu host that may be a positioned/animated panel — the offset correction matters, and a fractional right edge at the clamp can overshoot 394 by a hair.

S7 (MUST) — Card raised while its window, sheet or menu is still opening (scaled or sliding). D and P.
Steps: open the ☰ menu and press Logout as fast as a person can (within ~100 ms, during its slide); open an Input window / the holiday window / Tracker "Edit details" and press ✕ or Escape immediately after typing two boxes by script right as it opens; P: open a Leave War sheet and tap outside at once. Repeat 5 times each; also with "reduce motion" on.
Expected: once things settle (500 ms later) the card is 9.0 from its control, right edges together, its width exactly 300 (or the phone's min) and not a scaled figure; if it was placed mid-animation it has not stayed at the mid-animation place.
Why: the size now comes from the drawn rectangle; if any host scales or the card itself has an entry animation, the measured width/height is the scaled one. (Old code had the same "placed once, mid-slide" risk for position but not for size.) Record card width/height read at first placement vs settled.

S8 (MUST) — Clamps at the screen's edges with a fractional width or control. D at 1536 and narrow (700, 330 wide), P.
Steps: openers hard against each edge: D Logout / name badge (right edge), the first top-bar tab (left), Undo on P (the tests' "left edge clear of the screen's"); narrow the desktop to 330 wide (card width becomes 314, the whole screen less 16) and 316/317 wide; a Leave War window narrower than 316 (frame ignored) and one just over.
Expected: left ≥ 8.0, right ≤ width − 8.0 to 0.05; inside a window ≥316 wide, ≥4px inside both its sides; pointer still under the control's middle, never nearer than 14px to the card's corner, never detached.
Why: min/max sums with fractions; the 316 threshold against a fractional window width.

S9 (MUST) — Plain-user round: every card's answers, Escape, a press off it. D and P, half-pixel style ON for D.
Cards: "Discard what you typed?" (from a tab, a Users row, the Days window's side switch, a float window's ✕, Tracker "Edit details" ✕/surround, Leave War "New leave war" ✕); "Delete this input?" (Inputs calendar, an input's Delete in the opened day, and by the Delete key); "Take yourself out?" and "Delete for everyone?" (Input window, as us/us and ad/a); "Unsaved changes" (Input window with changes, press another input on the page — the card drawn outside the window); "Delete <name>?" (posting's Delete chip; PO-from date; Post out in the one-day and drag sheets; Selected-days sheet).
Steps for each: raise it → press the safe answer; raise → press the other answer; raise → Escape; raise → press bare page; raise → press another control (first press only closes, second press works); raise → Tab/Shift+Tab stays in the card; P: tap the card's own words (nothing happens, nothing under it pressed).
Expected: as before the change in every case; the keyboard returns to the control; elementFromPoint at each button's middle is that button; the gap 9.0 at each.
Why: a card now at a fractional place could put a button's middle on a boundary; WebKit's tap-retargeting near the card (the SANS chip fault of chat 246) is sensitive to exactly where the card lies.

SHOULD-RUN

S10 — Controls inside a zoomed area. P and D.
Steps: Leave War grid pinched/zoomed out (its grid carries a zoom), type in a day's window, tap another man's day in the zoomed grid; OIL tracker likewise (award editor typed, click another award); P: Quals table zoomed (phones only) and the wide schedule board zoomed, with a form at risk, press a control there that asks; Leave War sheet's "dl-box" (drawn at zoom 1.25) if it raises a card.
Expected: gap 9.0 ±0.1 measured on screen, edges together; the card itself not zoomed (300 wide).
Why: zoom makes control edges land on arbitrary fractions (the real-life source of half pixels on his PC), and zoom changes what getBoundingClientRect returns relative to left/top.

S11 — Browser zoom and Windows scaling. D.
Steps: Chromium launched at device scale 1.25 (his PC — started so, not emulated), then page zoom 90%, 110%, 125%, 150%, 67%; at each raise a card from a top-bar tab, Undo, a Users row, an Input window's ✕. Lesson 11: also at 2560 wide.
Expected: gap 9.0 ±0.1 CSS px at each; sharp close-up; no above/below flip that was not there at 100% unless room truly ran out.
Why: at these zooms nearly every control edge is fractional — the widest natural test of the change.

S12 — Above/below boundary. D.
Steps: set the window height so that control.bottom + 9 + card height sits within ±1px of height − 8 (step the height 1px at a time through it, 6 steps) for a Users row's card.
Expected: one clean switch from below to above at one height; on neither side is the card cut or nearer than 8px to the bottom; no flicker at the boundary height; when neither fits, below (the code's rule) — record whether it is then cut off and whether that was so before.
Why: the fit test now compares fractions; a height of x.55 can sit exactly on the line.

S13 — The card with no control (stands at its window's top right). D and P.
Steps: Tracker "Edit details" typed → click the dark surround / Escape; "Edit poke-ball" surround; OIL tracker award editor typed → click bare page.
Expected: 8px in from the window's right, 48px down, ±0.1 (the tests' own figures); sharp.
Why: the other branch of the placing sum, also now unrounded; windows centred on screen sit on half pixels at odd widths (try 1535 wide).

S14 — Card height change while standing. D.
Steps: Logout with the Input window changed AND "Add a holiday" half typed (the two-form names line, wraps to two lines); a long form name; narrow the window with the card up so the names line re-wraps.
Expected: still 9.0 from the control when hung above after the height changed (or re-placed on the resize); never overlapping its control.
Why: the height is read once per placing; an above-hung card whose height changes without a scroll/resize keeps its old top — pre-existing, but now visible to 0.1; note it as before/after.

S15 — Two cards and a blocking question. D.
Steps: Input window's "Close it and lose them?" up, press Add (OIL question); the opened day's Delete key card with the ✕ card up; press the first answer on each.
Expected: per D3287/D3292 — the first click counts; cards placed 9.0 from their own controls.
Why: a regression check of the off-card rule near a moved card.

S16 — Member sign-in (us/us). P.
Steps: Input window → "Take yourself out?"; Leave War own row's sheet typed → tap outside / ✕; ☰ → Logout with a box typed.
Expected: as S6/S9.
Why: the member's phone is the commonest real use.

S17 — WebKit desktop size and Firefox once (if the walk rig has them): S2's tab and S1's above case.
Why: each engine snaps fractions differently; the reason for the change was a Linux font difference.

NOT FINDINGS: anything only in stored demo data (D56); a scheduler who is not an admin (D785).

THINGS FOR THE HOST TO DECIDE BEFORE THE WALK
- Which windows/sheets/menus animate open with a scale (I found none on .floatwin/.bidsheet by a quick search of the style files, but did not check every keyframe) — S7 rests on it; if none scale, S7 drops to should-run.
- The other spec files' gap measures: check whether they still round to a whole pixel; if so they cannot catch a 9.4.
- Time: S1–S9 ≈ 45 min for two walkers (one P, one D/H); S10–S13 next if time remains.