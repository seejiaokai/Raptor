# G1-0 — "Discard what you typed?" drawn on the real app (his D3349, 5 Dec 26)

Drawn first, nothing built (D1625). Plan: `../../superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §16 (Q-A … Q-J,
G1-0). Drawn 5 Dec 26 by a fresh Opus helper on the build `dist-g1` (branch `claude/msq-s1-guard-6ae5e1` at 42394b9b2),
signed in as Saber (`ad`), a master admin who sees 142 and 149.

**Sizes:** his iPhone, 402 x 874, WebKit, touch, 3x; a desktop 1536 x 864 in Chromium at 2x — 1536 is the width his PC
shows at its 125% (1920 / 1.25). The 125% itself is not started here (the browser draws at 1, pictured at 2x); the
card's fit at 125% is K12's check, not this one.

**Run:** from `raptor-port/`, a served build on port 4291, then `node docs/mock/2026-12-05-g1-discard-card/draw.cjs`
(`ONLY=desk|phone|today|oos` for one flow). Every staged value is read back off the screen before a picture
(`run.log`); every measure is in `measures.json`. No console error, page error or 4xx response in the run.

## The pictures — which are real, which drawn in

Every page, form, menu and note is the real app. The ONLY drawn-in part is the question card (outlined magenta, tagged
**New**) — a clone of the app's own question card (`.askcard`, the same surface, edge, shadow, words and buttons as the
input window's "Close it and lose them?"), placed by a copy of the app's own placing rule (`ui/AskCard.tsx`). The
magenta outlines on the 149 row (01) and the Initials box (05) are marks for him, not design.

| # | Picture (each also as `-crop`) | What it shows |
|---|---|---|
| 01 | `01-today-desktop`, `01-today-phone` | Real. Admin → Users, "Add a person" open, Callsign/Name "Bandit" and Initials "BK"; the squadron menu open; the 149 row (outlined) is the one about to be pressed. |
| 01b | `01b-today-after-press-desktop`, `…-phone` | Real: 149 actually pressed. **On this build the pick is refused**: "Blocked: add or cancel the new person, then pick 149." — the form kept, still on 142 (desktop: the note under the squadron button; phone: at the foot). See "Where the app differed". |
| 02 | `02-wordsA-desktop`, `…-phone` | Drawn: words A, his alone — "Discard what you typed?", **Discard** · **Keep typing**, hanging from the 149 row, the menu kept open, 149 in its pressed (raised) look. Desktop: the keys on Keep typing (the app's own cyan focus ring). |
| 03 | `03-wordsB-desktop`, `…-phone` | Drawn: words B — "Discard what you typed in Add a person?" ("Add a person" is the form's own heading on screen). |
| 04a | `04a-outofsight-scrolled-phone` | Real: the same form typed, then the people list scrolled down — the form is off the screen above, still holding Bandit / BK. |
| 04b, 04c | `04b-outofsight-wordsA-phone`, `04c-outofsight-wordsB-phone` | Drawn: the out-of-sight case on his phone, words A then words B, the form nowhere on screen. Their crops were redrawn by chat A294 on 5 Dec 26: the first run's two were one file showing the list and no card (the crop added the page's scroll twice — Fable's read P1; fixed in `draw.cjs`). |
| 04d | `04d-outofsight-wordsC-phone` | Drawn (A294, after Fable's read W1–W3): words C — his question unchanged, "Add a person" on the card's lighter second line. Card 119's B on the questions page. |
| 04x | `04x1-newleavewar-half-filled-{phone,desktop}`, `04x2-newleavewar-after-press-{phone,desktop}` | Real: the brief's out-of-sight route, tried. "New leave war" with a name typed and dates picked (1–28 Jan 28); then the squadron button pressed: the sheet is gone, its name and dates with it, and the press did nothing else (no menu). |
| 04y | `04y1-tracker-editdetails-half-filled-phone`, `04y2-tracker-after-press-phone` | Real: the same with the Tracker's "Edit details" (Hours 0.5 → 2.0 Hrs, Crew typed), then ☰ pressed: the window gone, the ☰ menu not opened. |
| 05 | `05-keeptyping-desktop`, `…-phone` | Drawn result of Keep typing (the card removed, the menu closed by the app's own Escape): the form exactly as typed, the caret back in Initials (outlined). Desktop: real focus and caret in the box; phone: the outline only (see readings). |

## Where the app differed from the brief

1. **"Today" on this build is a refusal, not a silent loss.** Pressing 149 with two boxes typed gives the grey
   "Blocked: add or cancel the new person, then pick 149." and stays on 142 (01b). This build is the guard-rail branch
   before KR-1b … KR-4; the plan (§16.3) says KR-4 makes it close quietly and drop the typing, and G1 then puts the card
   in front. So 01 is the real moment before the press; the "silent loss" the ruling stops is not yet on any build.
2. **The out-of-sight case the brief and the plan describe cannot happen.** Every Leave War sheet but two (the Required
   panel and the picked-days panel are the exceptions) and the Tracker's "Edit details" close on any press outside
   them — a page name, ☰, the squadron button — and that press does nothing else (04x on both sizes, 04y on the phone;
   under the squadron button's middle the script found the sheet's scrim on a desktop, and on a phone the sheet's
   page-wide shield took the tap). So Saber can never stand on the Inputs page with "New leave war" half filled: the
   sheet is gone, silently, before he gets there. **Consequence for the plan:** Q-D's worked example and G1-0's
   out-of-sight case rest on a state the app never reaches by a press; and these forms already lose two boxes to one
   stray tap with no question, a door §16.1's "told, not asked" list does not name (it names Cancel, ✕ and Escape).
   Whether D3349 covers that press is a question for him, not settled here.
3. **The out-of-sight case drawn instead (04a–04c)** is one that does arise on his phone: "Add a person" typed, then the
   list scrolled down past it, then 149. A form of §3's "Lost" column (`addperson`), the brief's fallback.
4. "A name and a callsign": the form has one box for both ("Callsign/Name"); the second box filled is Initials.

## Readings taken (each his to answer)

- **The card hangs from the 149 row, the menu kept open under it** (D1626: at the control pressed, where the hand is).
  The other way — the menu closing on the press and the card hanging from the squadron button, where today's "Blocked"
  note stands on a desktop — is not drawn. **Found while drawing, a requirement:** the menu closes when the keys leave
  it (it shuts on blur) and on a press outside it, so a card that takes the keys on Keep typing must be drawn inside the
  menu's own wrapper, and above the menu's layer (490) — the drawing uses 495, a layer the app does not have.
- **Keep typing closes the menu** (the brief), and puts the caret back in the box it was in. On the phone the box is
  only outlined: putting the caret in it on the test phone would zoom the page (the guide's trap); on his iPhone the
  keyboard would come back up (the plan's K12 check).
- **The keys land on Keep typing**; Enter there keeps typing, Escape = Keep typing, a press off the card = Keep typing
  (the app's card rule, D3225). Discard is the app's danger button (pink words, red edge, as "Discard and close"), on
  the left; Keep typing the filled safe button on the right, as every question card has it.
- **Words B name the form by its heading on screen**, "Add a person". On the phone, with the form in view (03-phone),
  the card covers the form's heading and its first boxes — words B then name a form the card itself hides; out of
  sight (04c) that does not arise.
- Not drawn (the plan's G1-0 lists them, this brief did not): Keep typing's bell-line and ☰-menu readings, the ☰ menu's
  own squadron list, a page change, Undo / Redo.

## The new part's measures against its neighbours (`measures.json`)

| | Desktop | Phone |
|---|---|---|
| Card width x height | 300 x 88.9 | 300 x 96.9 |
| Gap from the 149 row's foot to the card | 9 (AskCard's GAP) | 9 |
| Card's left edge − the 149 row's left edge | 0 | 0 |
| Card's left edge − the row's first letter ("1") | −38, on purpose: AskCard lines a card up with the control's box, not its words | −38 |
| Question | 12.5px, bold, one line in both wordings | the same, one line in both |
| Discard / Keep typing | 70 / 94.7 wide, 36 tall | 70 / 94.7 wide, 44 tall (the app's own phone height for these buttons) |
| Buttons' right edge inside the card | 13 (12 padding + 1 edge) | 13 |
| Pointer | at the 149 row's middle | at the row's middle |

The card stays inside the screen in every picture; on the desktop it ends just short of Admin's Users card beside it
(read off the picture, not measured).
