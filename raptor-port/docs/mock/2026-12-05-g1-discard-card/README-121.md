# Card 121 — a tap outside a half-filled window, drawn two ways (chat A294's brief, 5 Dec 26)

Drawn first, nothing built (D1625). Brief: `../../superpowers/briefs/2026-12-05-msq-guard-g1-121-draw-brief.md`. Drawn
5 Dec 26 by a fresh Opus helper on the served `dist/` of branch `claude/msq-s1-guard-6ae5e1` (at ce382dec1), signed in
as Saber (`ad`). His iPhone 402 x 874, WebKit, touch, 3x; the desktop 1536 x 864, Chromium, 2x.

**Run:** from `raptor-port/`, `npx vite preview --port 4292 --strictPort`, then
`G1_ORIGIN=http://localhost:4292/ node docs/mock/2026-12-05-g1-discard-card/draw-121.cjs` (a copy of `draw.cjs`; it
replaces only the `121-` pictures). Every staged value is read back off the screen before a picture (`run-121.log`);
every measure is in `measures-121.json`. **No console error, page error or 4xx response in the run.** The eight
pictures' hashes all differ (listed in `measures-121.json`).

## The pictures — which are real, which drawn in

Every page, window, form and menu is the real app, really opened and filled. Drawn in, outlined magenta and tagged
**New**: the action sheet with its dim (A), or the question card (B and the desktop). The magenta "Click" ring on the
desktop is a mark for him, not design.

| # | Picture (each also as `-crop`) | What it shows |
|---|---|---|
| 1 | `121-A-sheet-phone` | Real: the Leave War, "New leave war" open, name "Winter block", dates 1–28 Jan 28 picked (as 04x1). Drawn: the page and the window dimmed but in view; from the bottom the action sheet — "Discard what you typed?" small, grey, centred, "New leave war" under it smaller, a hairline, **Discard** in the danger button's pink; under it a separate panel, **Keep typing**, bold white. |
| 2 | `121-B-card-phone` | The same moment, the app's question card instead (draw.cjs's clone of the built card), hanging from the squadron button "142 ▾" the tap landed on: "Discard what you typed?", "New leave war" on its quieter second line, Discard · Keep typing. No dim — the built card has none. |
| 3 | `121-A-sheet-pick-phone` | Real: Admin → Users, "Add a person" with Bandit / BK typed (as 02), the squadron menu open, 149 in its pressed (raised) look. Drawn: the action sheet up from the bottom, "Add a person" under the question. What one look for every such question on a phone would mean. |
| 4 | `121-desktop` | Real: "New leave war" half filled on the desktop. Marked: where a click on the grid beside it lands (the "Click" ring, on the grid's cells left of the window — today that click closes the window, 04x2). Drawn: the question card hanging from the window's own ✕, the window kept, words as in 2, the keyboard's ring on Keep typing. |

## The measures (`measures-121.json`)

**The action sheet (1 and 3 alike):**

| | |
|---|---|
| Sides | 8 from each edge of the screen; both panels 386 wide |
| Question panel | 120.7 tall: the title area 62.7, then the hairline, then Discard's row 56 |
| Keep typing panel | 58 tall (its row 56, plus the panel's 1px edge top and bottom) |
| Gap between the panels | 8 |
| Keep typing's foot to the screen's foot | 34 — the height of his iPhone's home-bar strip (the reading below) |
| Question | 13px, semi-bold, `--ink-2` grey (182,192,203); the window's name 12px, `--ink-3` (138,150,163) |
| Discard | 16px, semi-bold, (251,180,185) — checked equal to the app's danger button's words at run time |
| Keep typing | 16px, bold, `--ink` white (241,244,247) |
| Surface / edge / radius / shadow | the question card's own: ink 8% over the panel colour, edge ink 22%, radius 12, its shadow |
| Dim | rgba(4,7,10,.55) — the side menu's own dim (08-windows-tools.css `.drawer`, and `.airpop` the same) |
| Font | the app's Inter Tight (system-ui on a machine without it, as the whole app) |

**The card:**

| | Phone (2) | Desktop (4) |
|---|---|---|
| Card width x height | 300 x 118.4 | 300 x 110.4 |
| Hangs from | the squadron button (54–151 across, foot 37.3) | the window's ✕ (1016–1035 across, foot 375) |
| Gap from the control's foot | 9.8 (AskCard's 9; the button's foot is at a part pixel) | 8.9 |
| Lined up | card's left edge on the button's left edge (its middle is in the screen's left half) | card's right edge on the ✕'s right edge (its middle in the right half) |
| Question / name | 12.5px bold one line / 11.5px, `--ink-2` | the same |
| Discard / Keep typing | 70 / 94.7 wide, 44 tall | 70 / 94.7 wide, 36 tall |

## Readings taken in drawing (each his to answer)

- **Where the sheet stops at the foot:** 34 from the screen's foot, the strip his iPhone's home bar sits in, so Keep
  typing ends on that line as iOS's own Cancel does. Built, the gap is the browser's own safe-area figure; in a Safari
  tab with its toolbar showing, the page already ends above the bar, so there it would sit lower.
- **The rows' words at 16px:** the brief gave no size. The app's buttons are 12px; iOS's action-sheet words are about
  20. 16 is in between, so the rows read as big, easy targets without looking out of place in this app.
- **Radius 12, the card's own,** not iOS's slightly rounder corner; and the sheet's panels carry the card's thin edge
  and shadow, since iOS's sheet has none and the app's surfaces all have one.
- **In 3 the squadron menu stays open under the dim**, 149 in its pressed look, as the brief asked. The menu brings its
  own dim on a phone, so the page behind it is dimmed twice and reads darker than in 1.
- **The B card has no dim**, being the built card unchanged.

## What differed from the brief, and found while drawing

1. **Found, a requirement: on the desktop the window keeps the keys inside itself.** The Leave War's windows have a
   Tab trap: a Tab pressed anywhere outside the window sends the keys back to the window's first button, its ✕. So
   the card in picture 4, drawn outside the window, could not be reached by Tab (run-121.log: Tab from Discard went
   to the ✕). A built card here must stand inside the window's own box, or the trap must let it in, or Keep typing
   cannot take the keys as every question card's safe answer does. For the picture the keys were put on Keep typing
   directly, showing the app's own cyan ring.
2. In 2 the card covers the Leave War's tab row and part of the View line; nothing of the window under it is hidden.
3. In 1 the action sheet covers the window's lower half — the rest of the calendar and the Create button — the
   window's head and name still in view under the dim.
4. Nothing else differed: every value the brief named (Winter block, 1–28 Jan, Bandit / BK, 149 pressed, the words)
   was read back off the screen before its picture.
