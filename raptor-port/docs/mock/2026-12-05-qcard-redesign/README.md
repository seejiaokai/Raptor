# [QCARD-REDESIGN] — the question card, three directions drawn on the real app (his D3361, 5 Dec 26)

Drawn first, nothing built (D1625, D3361). Drawn 5 Dec 26 by a fresh Fable designer for chat A297, on a build of the
working copy (branch `claude/msq-s1-guard-6ae5e1`, with the other builder's uncommitted guard changes in it) made into a
folder of its own, signed in as Saber (`ad`). No console error, page error or 4xx in the run (`run.log`).

**His words:** of the "Discard what you typed?" card — "not something more dark and cool design?"; then "i want it
everywhere but i wanna see your design first".

**The reading to name on his page (D3361's own):** "everywhere" is every card that hangs from a pressed control, not
the full-screen questions (the OIL question, the medical clash).

## How it is drawn

- **One transform:** `draw.cjs` `setLook(page, 'A' | 'B' | 'C' | 'today')` swaps one injected stylesheet on the card's
  own classes. No markup of the app's is redrawn. The rules in `LOOKS` are the exact rules a build would take.
- **Two scenes, four pictures each (today, A, B, C), all four cropped by one box:**
  - `discard` — G1's "Discard what you typed?" / "Add a person" / Discard · Keep typing, at a pick of 149 with "Add a
    person" half typed (Bandit, BK). **The card itself is drawn in**, as in G1's drawing: a clone of the app's card
    markup, placed by a copy of the app's placing rule, inside the squadron menu's wrapper. Its "today" picture is the
    app's present card look on that clone. It carries no magenta "New" outline here: an outline would hide the edge and
    shadow being judged.
  - `close` — the input window's "This input has unsaved changes. Close it and lose them?" — **real and built**,
    reached by the app's own controls: Inputs calendar, 15 Dec, + Input, a remark typed, the window's ✕. The red edge
    on the ✕ in the phone pictures is the app's own look of the ✕ just tapped.
- **Sizes:** his iPhone 402 x 874 (WebKit, touch, 3x); a desktop 1536 x 864 (Chromium, pictured at 2x); and the discard
  scene again in a Chromium **started** at 125% scaling (`--force-device-scale-factor=1.25`; the page 1536 x 864 at
  1.25x, the picture 1920 x 1080 — his PC's own).
- On a desktop the keys stand on the safe answer in every picture (the app's own cyan ring, reached by Tab). On the
  phone nothing is focused.

## The pictures

`<look>-<scene>-<size>.png` is the whole screen, `…-crop.png` the card and its pressed control.
Looks `today`, `A`, `B`, `C`; scenes `discard`, `close`; sizes `phone`, `desktop`, and `desktop125` (discard only).
40 pictures. `sheet-<scene>-<size>-crop.png` and `…-whole.png` (10) lay today beside A, B and C for the host's own
look — put the single pictures to him, a sheet blurs on a phone (`sheet.cjs` makes them).

## The three directions

### A — Panel (closest to the app, made cleaner)
The question card joins the app's menus: it takes the menu's own dark surface and edge, so a question reads as one of
the family instead of a lighter grey box of its own. Nothing else moves; every button keeps its size, place and look.

| | Today | A |
|---|---|---|
| Surface | a grey a step lighter than a window, rgb(38,42,46) | the menus' `--panel` #14181D |
| Edge | 1px rgb(69,72,77) | 1px `--edge-2` #39424D (the menus') |
| Corner, padding | 12px, 12px | the same |
| Shadow | 0 10px 28px black 55% | 0 10px 28px black 50% (the menus') |
| Question | 12.5px bold | 13px bold (the menu rows' size) |
| Second line | 11.5px, `--ink-2` | 12px, `--ink-3` (quieter) |
| Buttons | right-aligned, own widths | unchanged |
| Card, discard scene | 300 x 110 desktop, 300 x 118 phone | 300 x 112, 300 x 120 |

Cost: none in speed; no ruling set aside; no button size. It is a small change — beside today's it is hard to tell at a
glance, and hanging from a menu row (the discard scene) the card and the menu are the same colour, held apart by the
edge and shadow only.

### B — Night (the bold answer to "dark and cool") — recommended
The card becomes the darkest, crispest thing on the screen: blue-black, one cool slate edge, a deep dark shadow under
it. The two answers become equal halves that fill the card, so the safe answer is a bigger target and the pair reads
as a pair.

| | Today | B |
|---|---|---|
| Surface | rgb(38,42,46) | #0A0F16, darker than the page (#0B0D10) and cooler |
| Edge | 1px rgb(69,72,77) | 1px #33455A (cool slate; not cyan — cyan stays "press me") |
| Corner | 12px | 16px (the buttons' 9px + the 8px between them and the edge) |
| Padding | 12px all round | 14px top, 8px sides and foot; the words 14px in from the edge |
| Shadow | 0 10px 28px black 55% | 0 18px 44px black 72% + 0 2px 8px black 50% + a 1px top light inside (white-blue 7%) — dark, so depth, not a glow (D887) |
| Question | 12.5px bold | 14px bold |
| Second line | 11.5px `--ink-2` | 12.5px `--ink-3` |
| Buttons | right-aligned: Discard 70, Keep typing 94.7 (Discard and close 128.7, Keep editing 98) | two equal halves, 137 each, 8px apart; **heights unchanged** (36 desktop, 44 phone) |
| Discard | pale red words, red edge, the plain button fill | the same words and edge, plus a faint red fill (red 10%) — the app's own "hard" pill recipe, so it reads as a button on black |
| Card, discard scene | 300 x 110, 300 x 118 | 300 x 111, 300 x 119 — no taller |

Contrast, worked out: question 17.4 to 1, second line 6.4 to 1, Discard's words on its tint 10.3 to 1.

Cost:
- **Button sizes (D487) — a question for him, not taken silently:** the answers get wider (70 → 137, 94.7 → 137; 128.7 →
  137, 98 → 137). Heights and places stay. Lesson 176 (pairs drawn the same size) points the same way, but that it
  reaches every pair is the agent's reading.
- Two colours the app does not have (#0A0F16, #33455A) and the faint red fill on Discard: new styles, his to approve.
- Speed: none measurable — no blur, no see-through (lesson 72), three shadows on one small card that is seldom up.
- Over the page's own near-black (the phone's discard picture) the card is held apart by its edge (about 2 to 1 against
  the page, today's is 2.1 to 1) and its shadow; in the pictures it reads clearly.

### C — Stack (the question as a short menu)
A's dark surface, with the two answers as full-width rows one over the other, the safe one last. Nothing to aim at on
a phone, and a long answer ("Discard and close") can never crowd its neighbour.

Surface, edge, shadow, question and second line as A; corner 14px; padding 12px top, 8px sides and foot; buttons 282
wide, 6px apart, heights unchanged.

Cost:
- **A row taller:** 300 x 150 desktop (today 110), 300 x 166 phone (today 118) — it covers more of the form under it,
  against "never added height".
- **Button sizes (D487), a question:** every answer becomes 282 wide.
- The destructive answer becomes as large as the safe one and sits nearer the control just pressed.

## Not changed by any direction
Where a card hangs, its pointer, its 9px gap from the control and its 300px width; that it closes on a press off it
(D3225, D3286); the words; button heights; Discard on the left in the danger look, the safe answer on the right (C:
last) in the app's filled cyan; the cyan focus ring (D1646). No motion is added — as today, the card simply appears.
No blur is used anywhere. Considered and left: a see-through "glass" card (lesson 72, and the phone's speed), a cyan
edge or cyan light round the card (a glow, and cyan as decoration), a dimmed page behind it (the page behind stays
working).

## The keyboard set (all three, unchanged from today's design)
- The keys start on the safe answer (Keep typing / Keep editing); Enter there keeps.
- Escape is the safe answer; a press off the card is the safe answer.
- Tab and Shift+Tab should go round inside the card; when it closes the keys go back to the control it hung from.
- Focus is the app's cyan ring, 2px, 2px off the button — it fits inside every direction's padding (B and C: 8px).
- **Found, about the app today, not the designs:** on the built ✕ card Tab does not stay inside. From Keep editing,
  four Tabs went to the form's Person box, "several", the Type help and the Type box (`measures.json`,
  `today-close-desktop.tabWalk`). A handoff note of 5 Dec already names a desktop Tab-trap finding; this is the
  measure of it.

## What the transform had to touch that the brief did not name (requirements for a build)
1. **The ✕ card is a second copy of the card, under its own class names** (`.inped-xask`, `.inped-xask-q`,
   `.inped-xask-btns` in `25-inputs-calendar.css`), not `.askcard`. "One look for every card" needs both restyled — or
   the copy folded into the one card.
2. The Leave War's posting card is the same `.askcard` inside `.bidsheet`, with a rule of its own for its delete button
   (`bidpicker.css`). It will follow the new look; it is **not drawn here** and should be looked at before a build.
3. A look changes the card's height, and the app places a card by its height (below, else above): C's extra row will
   flip some cards above their control sooner.
4. G1's two from its own drawing stand: its card inside the squadron menu's wrapper, above the menu's layer.

## Recommendation
**B — Night.** It is the only one that answers what he asked — at a glance it is darker and cooler than today's grey —
and it does it with depth and one cool edge, not with glow or see-through, so it sits inside his rulings. The equal
halves make the safe answer a larger target at no extra height, and the card's corner finally follows its buttons'.
Its one real cost is the wider buttons, which needs his word (D487). If he would rather not change a button's size,
**A** is the fallback: the same idea of a darker card, quieter, with nothing else touched. C is drawn so he can see
the stacked layout; it costs a row of height and is not recommended.
