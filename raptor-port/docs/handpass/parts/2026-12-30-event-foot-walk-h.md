# Walk h: the event window's mends, walked again (31 Dec 26)

WALK H, the event window's mends walked again.

- **Bundle:** `index-BqYMy8Eo.js` (style file `index-CA6Ptvli.css`). The page served at port 4604 is the same bundle.
- **Time:** start 02:33, end 02:56 on 31 Dec 2026. thinking=high.
- **Wait for a place:** the 02:45 ask was refused after its 5 minutes. I asked again and got in. Two runs waited, about 8 to 10 minutes in all.
- **Result:** H4 fails on one point, a near-miss tap beside Save. The other six pass.

| Scenario | Size, engine | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| H1 | P, Chrome and WebKit, keys 300 | PASS | h1-P-wk-300-04-PH, -10-PD | The box was whole and in sight at every letter. Save stood at 247-279 (Chrome) or 249-279 (WebKit) and never moved. |
| H1 | P, both, keys 380 | PASS | h1-P-cr-380-04-PH, h1-P-wk-380-04-PH | Same; Save never moved. |
| H1 | S, both, keys 190 | PASS | h1-S-wk-190-04-PH, -11-down | The box was whole at every letter. Save waited at the form's end (known) and was held again once the keys were down. |
| H2 | P, both; Name and On grid | PASS | h2-P-wk-name-04-typed, h2-P-wk-grid-04-typed, h2-P-cr-name-04-typed | The box was half under the strip when tapped. With the keys up it stood whole, 10 px below the strip, and "PO" landed in it. |
| H3 | P Chrome by finger; D and L by wheel | PASS | h3-P-cr-09-d16-settled, -11-d20-settled, -13-d21-settled; h3-L-cr-09, -13 | No press on a date, a kind or A range slid the form. 15 Jul moved 0 px as THE LINE came and went. Each date picked was the one pressed. This day shortened the form, as the order says. |
| H4, words and refusal | P WebKit, S WebKit, P Chrome | PASS | h4-P-wk-03-top+1, -04-middle, "refused" and "refusal-middle" | Every tap (1, 4, 8, 12 px under the words' top edge, the middle, THE REFUSAL) stayed: dates 15 to 16 kept, nothing slid. In Chrome an upward swipe begun on the words slid the form 55 px. A proper Save saved. |
| H4, foot beside Save | P and S, both engines | **FAIL** | h4b-P-wk-…-right6, h4b-P-wk-…-below6, h4b-P-cr-…-above6 | FIND 1. The bare foot at its far left, and 10 to 12 px off Save, stayed. |
| H5 | P both, D, L | PASS | h5-P-wk-02, -04, -06; h5-L-cr-06 | At the first and the second pick no button, box or date in the window moved (nothing over 0.6 px), in December and again in November. The title showed nothing odd before the pick and read both dates whole after it. See the note under FIND 1. |
| H6 | S at 874 x 300 WebKit, P WebKit, D | PASS | h6-S300-wk-05, -08; h6-P-wk-05, -08; h6-D-cr-08 | THE REFUSAL was whole and in sight just above the buttons, THE LINE whole above it. Done twice and ‹ twice at each size. |
| H7 | P WebKit, D Chrome, real storage | PASS | h7c-P-wk-13-moved, -20-reloaded, -22-reloaded-open; h7-D-cr-01, -07, -21 | THE LINE read word for word as ordered. ✕ asked "Discard what you typed?" and Keep editing kept both boxes. Move to 20 Jul, Undo, Redo, Delete and Undo were all right, and the same event was there after the reload. Save was in sight at every reading. |

**H1, how far the form moves at a letter**
- Most letters move it 0.
- It does move at letters where the box was in sight already, when the typed name becomes or stops being a preset's name. "PH" lights the preset, takes the Kind row away and brings THE LINE.
- At the H of "PH":
  - P at 300: up 42 px (Chrome) or 38 px (WebKit).
  - P at 380: down 21 px or 19 px.
  - S: 0 for the box.
- At the "x" after it: up 21 px or 19 px on P; on S 10 px in Chrome and 19 px in WebKit. Backspace gives the same moves back.
- "Polling Day" and "PD" moved nothing.

**FIND 1: a tap just beside Save saves the event and closes the window**
- **Who and where:** an admin (Saber, signed in as `ad`), on the Leave War's event window, on a phone.
- **Presses:** tap Mon 20 Jul's empty Event cell, PH, A range, then tap the bare foot 6 px off Save.
- **What happens:** the browser hands the tap to Save. The event is saved, the window closes and the OIL question opens.
- **What should happen, by the order:** nothing.
- **How often:** 3 of 3 at each spot below, each in a freshly opened window.

| Spot, 6 px off Save | WebKit, P and S | Chrome, P and S |
|---|---|---|
| Right | SAVES | stays |
| Below | SAVES | SAVES |
| Above | stays | SAVES |
| Left | stays | SAVES |

- 10 px above, 11 px right, 12 px left and the far left of the foot all stayed, in both engines.
- The recorded events show the press starting on the bare foot and the click landing on Save. Example, WebKit P: press at 383,658 on the foot, click at 374,649 on Save.
- `eventfoot.ts` puts an empty click listener on the foot to stop this. It holds for the words but not within about 6 px of Save.
- My reading: this is the browser's own help for a near miss, the aim was Save, and Undo takes it back, so the harm is small. The code comment and the order both claim more than it does.
- I did not try it beside Move… or Delete. The same behaviour there is likely but not shown.

**Note, not counted as a fault: the title strip wraps on a phone at 402 px**
- With the calendar up, "EVENT 1" and "Edit presets" each break onto two lines in WebKit (h7c-P-wk-17). In Chrome they stay on one line for "EVENT 1".
- In a new event "NEW EVENT", "Edit presets" and the two dates ("15 Dec 26 – 18 Dec / 26") break in both engines (h5-P-wk-06, h5-P-cr-06).
- Everything is readable, and it is that way before the first pick, so nothing moves.
- I did not compare it with the live build. The letters are this PC's, not an iPhone's.

**Not looked at, or done differently**
- **A real iPhone:** WebKit here is the desktop driver, and the keys were a stand-in at rest, so their motion was not seen.
- **H6 with the keys up:** after Done or ‹ the cursor stands in Name, which could raise the keys on a real phone. I walked it with the keys down only.
- **H5's arrow:** › from December leads to January 2027, outside the war, where no date can be pressed. I used ‹ to November.
- **H3's optional last letter:** the cursor was no longer in Name, so nothing was typed.
- **H3 on WebKit:** not ordered, not done.
- **H7 on the phone:** my first run missed the Move because 20 Jul was off the screen's right edge. That was my script's fault; its pictures are the h7-P-wk set. The h7c run slid the grid first and is the one cited.
- **How dates were reached:** by setting the window's scroll position in WebKit and wherever H4 to H7 needed it, and by real swipe or wheel in H3.

**Pictures:** 445 in `D:/raptor-work/678/walks/2026-12-31-event-foot-h/`, h7-P-wk set included. Scripts and logs are in `D:/raptor-work/678/walk/h/`. No page errors in any run. Every browser run ended by itself. No project file changed.

FINDS:
FIND 1 | TODAY | an admin ; the Leave War's event window on a phone ; tap an empty Event cell, PH, A range, then tap the bare foot about 6 px right of or below Save (iPhone's engine), or above, left of or below it (Chrome): the event is saved and the window closes

END: 7 of 7
