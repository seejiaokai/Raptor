# Evidence sheet — the question card placed to the part of a pixel (chat 344's night, job 1) — WALK check, 11 Dec 26

Branch `claude/msq-s1-guard-340` (folder `D:/raptor-work/chats/guard-323`). The change: commit `88de0e171`
(`raptor-port/src/ui/AskCard.tsx`; test `raptor-port/e2e/msq-guard-discard.spec.ts`) — every question card is hung 9px from
the control pressed with parts of a pixel kept (it used to round its left, top and its own size to whole pixels: 9.5px from a
control whose edge fell on half a pixel, 9.3 when hung above). Checked by a fresh Opus helper of chat 344 that did not build
it, unattended (the night of 11 Dec 26, Medium). Frozen build: the builder's own production build of this code (made at 01:46
from the working copy that became `88de0e171`; no source file newer, none changed to `b4bb5887e`; the new placing code read in
its bundle), frozen at `D:/raptor-work/344/job1/frozen-b4bb5887e`, page bundle `index-Clae-I3i.js`, served on 4344. For
telling older faults from new ones, the code before the change (`2db029ea4`) built once under the checks lock and frozen at
`D:/raptor-work/344/job1/frozen-2db029ea4` (`index-CD_Q6XJB.js`, port 4346). Raw files, walkers' scripts and pictures:
`D:/raptor-work/344/job1/` (`walk/A`, `walk/B`, `host/`); the few deciding pictures in
`docs/handpass/kept/2026-12-11-askcard-fraction/`.

`Walk: docs/handpass/2026-12-11-askcard-fraction.md · 369 pictures · 31 surfaces · 23 orders · MISSING: fixed 0 / ruled 0 / filed 3 (older faults met in passing, §14 — none caused by this change)`

How counted: **pictures** — every PNG the walk saved: walker A 180, walker B 147, the host 42 (route check, row 27, the
re-checks on both builds). **Surfaces** — roll-call rows walked with a result (§3): 31 of the 34 (row 15 not reached; 24 and
25 are not this card). **Orders** — the combined scenarios walked with a result (§5): 23 of 26, the other three set aside with
their reasons (§11).

## 1. The eight answers and the tier

| # | Question | Answer |
|---|---|---|
| 1 | Money — OIL, who counts as present | NO — the change moves where a card is drawn by under a pixel; no figure, count or award is read or written by it. |
| 2 | The published record | NO — nothing published, signed or amended is read or written; the card's answers are unchanged. |
| 3 | Saved data | NO — the card's place is screen state only, never stored. |
| 4 | A shared drawer | **YES** — one component draws every question card, from about sixty doors and eight other questions (§3). |
| 5 | A new gesture or mode | NO — no control, tap target or mode added; the card's buttons and keys are as they were. |
| 6 | A new surface | NO — the same card on the same surfaces. |
| 7 | Roles | NO — who sees a card, and when, is untouched. |
| 8 | The warning list | NO — no warning or rule is read. |

**Tier: WALK** (YES to 4 only). A cosmetic change to a shared drawer is never LOOK (§5). No security read: nothing touches
sign-in or who may see what (D1411).

## 2. The rulings that apply

Swept from `.claude/rules/decisions/design.md` (lines on question cards) and their full rows. Each is checked on the running
build in §6.

| Ruling | In the app's words | Checked by |
|---|---|---|
| D3364, D1626 | A question raised by pressing a control appears right at that control, a small card hanging from it | every walked row: the card 9px from the control pressed, beside it, wholly on screen |
| D3225, D3286, D3292, D1628 | The card closes on a press anywhere off it, as its Cancel; a press on another control only closes the card | the plain-user round, each walked card |
| D3287 | In an input's window, Add with "Close it and lose them?" up closes that card at once | carried by `src/ui/inpwin-add-closes-xcard.test.tsx` (unchanged by this change) |
| D3361, D3365 | Every question card hanging from a pressed control takes look A (Panel) — [QCARD-REDESIGN]; until then "Discard what you typed?" alone has it | the close-ups (§8): the look as before, only its place moved |
| D56 | A problem only in demo data already stored is not a finding | in every reader's and designer's brief |
| D785 | A scheduler is always an admin | in the designers' brief |
| D2443, D3362, D3391 | Scenarios by Astra and a fresh, blind Fable; Sonnet walkers; pictures kept on D | §5, §6, §8 |

No clash between them was met. No ruling is changed by this change.

## 3. The roll-call

**The thing:** the question card, drawn by one component (`AskCard`) — its place: 9px from the control pressed, below or above,
kept 8px inside the screen (4px inside a window or sheet 316px or wider), or, with no control, at its window's top right.
**Every place it is drawn**, found by a search of `src/` for the component and for every piece of code that asks through it
(`askDiscard`, `askDiscardAt`, the Tracker's ask, and the eight direct uses — lesson 59), each row one distinct place; the
doors of "Discard what you typed?" are the 62 of the G1 FULL check's roll-call (`D:/raptor-work/325/fullcheck/roll-call.md`,
named "G1 n" here), grouped by the place the card stands, since the change alters where a card stands and nothing about which
door asks. Columns: SHOW — drawn 9.0px (±0.1) from its control, on the right side, wholly on screen; USABLE — each answer
pressed, the point at its middle is that button; PAINTED — what else is on the same pixels. D = desktop 1536 × 864 at 125%,
H = the same with a control forced onto half a pixel, P = his iPhone's 402 × 874 WebKit by touch.

| # | Place (the doors it covers) | Placing case | SHOW | USABLE | PAINTED |
|---|---|---|---|---|---|
| 1 | Top-bar page tab (G1 16) | page, below | YES — 9.000 below, D, H (the tab ending at 47.5) and WebKit desktop (A1, B10); left edges together | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says (A1) | YES — the card at its centre, over the top bar |
| 2 | Top-bar Undo / Redo (G1 28, 29) | page, below; P: the screen's left edge | YES — 9.000 below Undo and Redo, D and H (A1); P: left edge exactly 8.000 from the screen's (B2) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Discard takes the step (A1, B2) | YES — over the bar and the page |
| 3 | Top-bar Logout (G1 26) | page, below; the screen's right edge | YES — 9.000 below, right edges together, D and H (A1); at 316 / 317 wide the ☰ Logout is pushed in to exactly 8 (A6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says (A1) | YES — over the bar |
| 4 | Name badge (G1 6) | page, below | YES — 9.000 below, D and H (A1) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 5 | The lit bell (G1 10, 18) | page, below | YES — 9.000 below, right edges together, D, H, P, PH (A1, B1) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 6 | Squadron menu's row (G1 1, 2) | inside `.sqm-wrap`, below / its last row | YES — 9.000 below the 149 row inside `.sqm-wrap`, D, H, P (A1, B1); its last row not walked apart | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES — the card above the open menu |
| 7 | ☰ menu: page link, Logout (G1 17, 27) | inside `#drawer .drawer-panel` | YES — 9.000 inside the open panel, P and PH; at 700, 330, 317, 316 wide on a desktop (B1, A6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Keep editing closes the menu (B1); a fast tap during the menu's slide, 5 runs: settled 9.000, width 300 (B5) | YES — over the ☰ panel |
| 8 | ☰ menu: the switch line (G1 7) | inside `#drawer .drawer-panel` | YES — 9.000, P and PH (B1) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 9 | ☰ menu: squadron row (G1 4) | inside `#drawer .drawer-sqn` | YES — 9.000 inside `.drawer-sqn`, P (B1) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 10 | A bell line (G1 9, 11–13, 15, 19, 20) | inside `.bell-list` | YES — 9.000 inside `.bell-list`, D, H, P, PH (A1, B1) — the line put in the bell as the browser test does | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES — above the bell's rows |
| 11 | Users: another row, Give access, "Add a person", a row's own name (G1 50, 54) | page, below | YES — 9.000 from another row and a row's own name, D and P (A6, B11); "Give access" NOT REACHED (needs a stranger's request); scrolled and resized with it up (A4, B4) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 12 | Squadrons: another row, "+ New squadron" (G1 51) | page, below | YES — 9.000 from 149's row, D and P (A6, B11) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 13 | Escape on a Users / Squadrons row (G1 52) | a mark of no size: the form's top right | YES — 8.000 in, 48.000 down from the form's corner (A6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 14 | "Edit on 142 →" (G1 5) | page, below | YES — 9.000 ABOVE the link (it stood low), D (A6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 15 | Welcome card's "Check my quals" (G1 21) | page, below | NOT REACHED — no route draws the welcome card without changing data by hand (A6); same placing case as row 1, walked in G1's check (G1 21: PASS) | NOT REACHED — as SHOW | NOT REACHED — as SHOW |
| 16 | A floating window's ✕ / Escape — Inputs settings, SANS settings, "Add a holiday", "Every …", the Calendar (G1 34, 35) | inside `.floatwin` (frame) | YES — 9.000 under the ✕, right edges together, inside the window, D and P; the window not pulled taller (A4b, B5, B7) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES — the window's boxes; on P the window kept its size |
| 17 | The Calendar's side forms and leave-period buttons; the Days window's side switch (G1 23, 37) | inside `.floatwin` | YES — 9.000 from Friday's heading, "+ Add", a holiday line and a leave-period button, inside the window (A6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 18 | A Leave War window's ✕, surround / shield, Escape, the presets' Back (G1 40–43) | inside `.bidsheet`, moved by a transform when dragged | YES — 9.000, sheet dragged (a transform) first, right edges together, ≥4px inside, D and P; surround / shield and Escape too (A3, B3) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; a fast double tap on Keep editing pressed nothing under it (the month ‹ there was not pressed — re-checked by the host, 3 runs) | YES — over the sheet and its surround |
| 19 | "Selected days" / Required panel: another grid day (G1 44) | the grid day, page | YES — 9.000 from the other grid day, D and P (A19, B3) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Discard opens that day | YES |
| 20 | OIL tracker's award editor, a click outside (G1 45) | the award / the editor's corner | YES — 9.000 below another award; the bare-page case 9.000 in from the editor's right (8 asked): finding 2 | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 21 | OIL credit bar, a click outside (G1 46) | **above** the bar | YES to its stand-in (9.000 above, D, R, WebKit); 8.0 from the bar's own outer edge (8.2 in WebKit at 125%) — finding 2, older (8.27 before the change) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES — buttons are themselves |
| 22 | Tracker "Edit details" / "Edit poke-ball" (G1 48) | no control: a stand-in, 8px in, 48px down | YES at rest — 8.000 in, 48.000 down, D and P (A7, B7; it was 47.6 / 48.5 before the change); NO on a resize — the card stays while the centred window moves: finding 1, older | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES — over the dark surround |
| 23 | Tracker flex settings ✕ (G1 49) | on the page's body | YES — 9.000 under the ✕, right edges together (A7) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 24 | The Input window's own "Close it and lose them?" — ✕, Escape (G1 57) | not this card | NO-because it is the window's own card (`.inped-xask`), placed by its style sheet, not by AskCard — untouched by this change; at a door the window's question steps down to "Discard what you typed?" (rows 1–15) | NO-because as SHOW | NO-because as SHOW |
| 25 | The schedule's Input pop-up — ✕, grey round, Escape (Edit Schedule, the Board) (G1 58, 59) | not this card | NO-because the same window's own card (`.inped-xask`) as row 24 | NO-because as SHOW | NO-because as SHOW |
| 26 | Default window / Clear old clutter / Clear edit history, at a door (G1 60) | as the door | YES — 9.000 from the tab, "Default window" and "Clear old clutter" named (A11); "Clear edit history" not run | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 27 | Help's "Report a problem", at a door (G1 62) | as the door | YES — with BOTH its boxes changed (the subject and the words), 9.000 below Inputs and Quals, "Report a problem" named (the host, `host/row27.mjs`); walker A typed one box only, which by D3364 asks nothing — not a finding | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 28 | Input window: "Take yourself out?" (`inped-takeout-ask`) | inside the window | YES — 9.000 ABOVE "Take me out" (a fraction tall: 113.75), D and P, as us/us (A8, B6) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Take me out removes only him | YES |
| 29 | Input window: "Delete for everyone?" (`inped-delall`) | inside the window | YES — 9.000 above Delete at every height 864 → 420 (A2b); a card below NOT REACHED: the window always reaches the screen's foot | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |
| 30 | "Open the other input and lose them?" (`inped-swap`) | drawn on the page's body, from a control outside the window | YES — 9.000 below the second input's bar, on the page's body, in front, D (A5); on P NOT REACHED: the window covers the day (as the browser tests accept) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; "Discard and open" opens the second | YES — all four corners are the card |
| 31 | Inputs calendar: "Delete this input?" (`idy-ask`) | the opened day | YES — 9.000 below the input card, by the Delete key, D and P (A8, B6); the opened day has no Delete button on this build | YES for each answer, Escape and a press off it; a fast DOUBLE TAP on Keep on the phone opens the input under it — finding 3, older | YES |
| 32 | Posting's "Delete Hex?" from its Delete chip (`po-delete-ask`) | inside the bid window (`.bidsheet`) | YES — 9.000 ABOVE Post out (a fraction tall: 133.9 / 125.9), the bid window dragged first, ≥4px inside, D and P (A3, B3) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Delete deletes him once | YES |
| 33 | Post out sheet: "Delete Hex?" / "Delete Hex now?" (`postout-delete-ask`) | inside the sheet | YES — "Delete Hex?" 9.000 below the Delete chip, and "Delete Hex now?" 9.000 above the date, D (A3); the chip case on P (B3) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says; Cancel puts the date back | YES |
| 34 | "Selected days" sheet: "Delete Hex?" (`sel-po-delete-ask`) | inside the sheet | YES — 9.000 above its Delete chip, the sheet dragged to the foot (A3) | YES — each answer's middle is that button; Keep editing / Escape / a press off it keep the work; Discard does only what it says | YES |

**Rows by kind of change (§6), run each time:**

| Kind | This change's case | Answered by |
|---|---|---|
| A floating surface — every surface it opens over, `elementFromPoint` at its centre | the card over the top bar, the squadron menu, the ☰ panel, the bell's list, a floating window, a Leave War window and its surround, a Tracker surround, the Input window | each walked row's PAINTED cell: the element at the card's centre and at each button's middle is the card |
| A part drawn inside another surface, owned by another component (a portal) | the card portalled into `.sqm-wrap`, the ☰ panel and its squadron list, the bell's list, the page's body (`inped-swap`, the Tracker's stand-in) | rows 6–10, 22, 30: its answer buttons pressed and Escape typed, at P |
| A part drawn in several copies | none: one card at a time, one copy each (a second card closes the first) | — |
| A changed quantity — where shown, where branched on | the card's place: branched on in its "fits below, else above" test and the screen / window clamps, now in parts of a pixel | rows 2, 3, 21 (above, the edges) and the boundary scenario (§5) |
| A listener above its component | the card's place is re-worked on every scroll and resize of the page (unchanged listeners; the "within 0.05px" skip is new) | the scroll and resize scenarios (§5) |
| Removed / renamed selector, storage, skipped call, dry-run save, new kind of record, a second answer | none of these | — |

## 4. The sizing lines (§7.0, `docs/walk-ledger.md` §Before any walk)

1. **The type of change:** E (the geometry of a drawing — one shared card, so every place it stands), with A's question
   (one shared calculation, its place; the readers are the 34 places above). Not D: no place draws the card by its own code.
2. **What only a walk could find here:** the gap as drawn on a real screen where a control's edge falls on a part of a pixel —
   his PC's 125% (every edge a part of a screen dot), his iPhone's 3 dots a pixel, a forced half pixel — at every placing case
   the roll-call names (page, each menu host, a floating window, a Leave War window moved by a transform, above, the screen's
   and a window's edges, no control); whether text and edges stay sharp at a part-pixel place (a picture only, lesson 22);
   whether a scroll or resize while the card stands leaves it adrift or flickering (the new 0.05px skip). The tests cover the
   gap below a top-bar tab on a desktop (one forced half-pixel case) and many doors at ±1 or ±1.5px; the reads cover the
   arithmetic.
3. **What the ledger says:** the G1 FULL check (9 Dec 26, B C D G H, 4485 pictures, 59 surfaces) walked every door of
   "Discard what you typed?" two days ago on code whose doors this change leaves alone; [ASKCARD-TAP-OUTSIDE] (4 Dec 26, C D A)
   walked eight cards × neighbour at both sizes. No walk of type E on the card alone before; G1's walk found its faults at the
   doors, not in the place.
4. **The walk chosen:** two Sonnet 5.5 walkers side by side (D3362; the night runs Medium), each in its own fresh browser
   worlds on the one frozen build: **A** the desktop — 1536 × 864 at 125% (D), the same with a top-bar tab forced onto half a
   pixel (H, `#topnav a{line-height:19.5px}` — the tab ends at 47.5), 1536 at 100% for close-ups (D1), a real window started at
   125% with no size emulated at heights 900 → 897 (R, lesson 31), 2560 × 1440, and narrow 700 / 330 / 317 / 316; **B** his
   iPhone — WebKit 402 × 874 at 3 dots a pixel by touch (P), on its side (PS), with menu rows forced onto parts of a pixel
   (PH), and WebKit at 1536 (WD). The 26 combined scenarios (§5), every roll-call row by its own control, the plain-user
   round on every card reached (lesson 55's fast double tap and Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z included). Repeated cases
   carried by a test: none — every row was driven. The host: the route check first (`host/route-check.mjs`), opens every
   deciding picture, re-runs every FAIL on this build and on the code before the change. Lessons (§7.11): applied — 3 (a
   picture after every press), 5 (the card at rest against what stands over it: `elementFromPoint` at its centre and buttons),
   12 (each card from every page it opens from — the roll-call), 17 and 40 (widths changed with nothing pressed, A4b, A6), 19
   (each way to close it, touch and desktop), 21 (what only his phone shows: below), 22 (sharpness judged on the pixels,
   A9 / B8), 23b (the two buttons side by side, one height — in every close-up), 24 (flicked to the page's foot with a card up,
   B4a; a finger's flick closes the card first, §11), 28 (on the phone, what a press opens proved on screen first),
   30 (a picture within ~100ms of the lift, B), 31 (A10), 47 (the visible-screen measure: not used by the card, which reads the
   layout only — no keyboard is up while a card stands), 55 (the double tap and the undo keys, every card), 59 (the roll-call
   found by a search). Not applicable, each because nothing of the kind is in this change: 1–2, 4, 6–11, 13–16, 18, 20, 25–27,
   29, 32–46, 48–54, 56–58, 60 (no new state, gesture, list, print, wording, record, guard, count, hold, clock or door; the
   card's doors are unchanged since G1's check).
5. **After the walk:** the ledger row is added (`docs/walk-ledger.md`, 11 Dec 26).

## 5. The scenarios (Astra and a fresh, blind Fable — D2443)

Designed blind, each on its own export of `b4bb5887e` (HANDOFF.md blanked) from one brief
(`D:/raptor-work/344/job1/scenario-brief.txt`): GPT-6 Astra 12 (`astra-scenarios.md`, Q01–Q12), a fresh Fable 17
(`fable-scenarios.md`, S1–S17). Combined by the host into 26 (both designers' cases kept; where they met, one line):

| # | Scenario | From | Walked by | Result |
|---|---|---|---|---|
| C01 | The top bar on half a pixel — tab, Undo, Redo, Logout, badge, lit bell, squadron menu, bell line | S2, Q10 | A1, B1 (PH), B10 | PASS — 9.000 every one |
| C02 | Hung ABOVE, a card a fraction tall | S1, Q01 | A2, B3, B6 | PASS — 9.000 (heights 88.88, 111.73, 113.75, 125.91, 133.91); the OIL bar: finding 2 |
| C03 | The height stepped 1px through the above / below line | S12, Q01 | A2c | PASS — one clean switch at 480, 9.000 both sides, never nearer the foot than 8 |
| C04 | Leave War windows and sheets moved by a transform; every posting card | S4, Q02 | A3, B3 | PASS |
| C05 | Scroll and resize with a card standing; no re-placing at rest | S5, Q03 | A4, B4 | PASS — 9.000 after every step; 0 changes of place in 2s at rest; browser zoom: the test browser's zoom keys do nothing — set aside (§11) |
| C06 | The phone's ☰ panel, its squadron list, the top-bar menu, the bell | S6, Q04 | B1 | PASS — and no sideways scroll |
| C07 | "Unsaved changes" from another input | Q05 | A5 | PASS on D; on P not reachable (the window covers the day) |
| C08 | The member's "Take yourself out?"; "Delete this input?" by the Delete key | Q06, S16 | A8, B6 | PASS; the double tap: finding 3 |
| C09 | A bell line made by a real filing, and its list scrolled | Q07 | A1, B1 (line put in as the browser test does) | PASS for the place; the real filing and the list scroll set aside (§11) |
| C10 | The Tracker's corner card; resized while it stands | S13, Q08 | A7, B7 | PASS at rest (8.000 in, 48.000 down); finding 1 on a resize |
| C11 | Users, Squadrons, the Calendar — rows and edges | Q09 | A6, B11 | PASS |
| C12 | Clamps at the screen's edges, narrow desktop widths | S8 | A6, B2 | PASS — exactly 8 at 316 and on the phone's Undo |
| C13 | Sharpness close-ups at 1.25, 1 and 3 dots a pixel, forced and not | S3 | A9, B8 | PASS — even edges, the pointer joined, the words crisp (§8) |
| C14 | A card raised while its menu or window is still opening | S7 | B5 | PASS — settled 9.000, width 300, 5 runs |
| C15 | The plain-user round on every card; the double tap; the undo keys | S9 | A, B | PASS but finding 3 |
| C16 | A control inside a zoomed area | S10 | — | set aside (§11) |
| C17 | 2560 wide; zoom levels | S11, lesson 11 | A11 | PASS at 2560; zoom levels set aside (§11) |
| C18 | A card whose height changes while it stands | S14 | A12 | PASS below (9.000); the above case not reached |
| C19 | Two cards and a blocking question | S15 | — | carried by a test (§7) |
| C20 | The member on the phone | S16 | B6 | PASS |
| C21 | WebKit on a desktop | S17 | B10 | PASS — 9.000 natural and forced |
| C22 | A real window at 125%, neighbouring heights | Q11, lesson 31 | A10 | PASS — the page never scrolled by itself |
| C23 | No room either side — the phone on its side | Q12 | B4b | the card follows Logout exactly, off screen with it — not a finding (§14) |
| C24 | Flicked to the page's foot and back with a card up | lesson 24 | B4a | PASS (WebKit by `scrollBy`, Chromium by a real touch flick — the card closed as its Cancel) |
| C25 | Help's "Report a problem" at a door | row 27 | the host | PASS |
| C26 | Slow drift: sub-0.05px moves accumulating | Q12 | — | carried by the reads (§13): each new place is compared with the last one SET, so no drift past 0.05px |

## 6. The orders walked, with what the screen said

Each scenario's raw numbers are in the walkers' reports (`walker-A-report.md`, `walker-B-report.md`) and outputs (`walk/A/ja-*.out`,
`walk/B/jb-*-out*.txt`). In short: every card measured on this build stood 9.000px from its control (or exactly 8.000 / 48.000
at a corner), on the right side, wholly on screen where its control was, the point at its centre and at each button's middle
the card's own; the place never changed at rest; no page error, console error or failed request in any run.

## 7. The cases carried by a test

| Case | Test | What it proves | Through the real controls? |
|---|---|---|---|
| The tab on half a pixel, 9 to 0.05px | `e2e/msq-guard-discard.spec.ts` "G1-3b on a desktop: a top-bar tab ending on half a pixel…" | the card exactly 9 from a tab ending at 47.5 — failed before the change (9.5), passes now | yes (a forced style, then a real click) |
| C19 two cards and a blocking question | `src/ui/inpwin-add-closes-xcard.test.tsx` (in the gate run) | Add with "Close it and lose them?" up closes that card at once (D3287) | no — jsdom; the placing code is not on this path |
| C26 no slow drift | the three code reads (§13) | the skip compares with the last place set | reading, not a test |

## 8. The pictures

On D (his D3391): `D:/raptor-work/344/job1/walk/A/pics/` (180), `walk/B/pics/` (147), `host/` (42). The host opened, cropped
to the card: the tab card on half a pixel at 125% (`ja-a1-H-tab-close.png` — crisp, edges even, pointer joined), the phone's
"Delete Cinch?" hung above Post out at 3 dots a pixel (`jb-po-delete-close.png` — crisp), the OIL bar's card above the bar
(`ja-a2a-oilbar-close.png`), and the input window the double tap opened (`jb-idy-dbl-keep-settled.png`). Kept in the project,
`docs/handpass/kept/2026-12-11-askcard-fraction/`: those four. No everything-day picture: the walk is of one card's place, and
no day's content is drawn by it.

## 9. The break tests

- The builder's new browser test failed on the code before the change — "measured 9.5, the tab's lower edge at 47.5" — and
  passes now (`D:/raptor-work/344/job1/newtest-before.log`).
- The walk's own corner check failed on the code before the change (the Tracker's card 47.594 and 48.500 down where 48 is
  ruled) and passes on this build (48.000) — the walk's measure can fail (`host/rep-old-A/a7.out`, `host/rep-new-A/a7.out`).

## 10. Errors seen

None: no page error, console error or failed request in any walker's or the host's run on either build.

## 11. What was NOT walked, and why
- Row 15 (the welcome card's "Check my quals"): no route draws the welcome card without changing data by hand; the same
  placing case as row 1, walked in G1's check.
- C05 / C17 browser zoom levels: the test browser's zoom keys changed nothing; 125% itself is walked (D, R). **For his PC:**
  Ctrl + and Ctrl − with a card up.
- C09 a bell line made by a real filing and its list scrolled: the line was put in the bell as the browser tests do; the
  card's place from a line inside the list was walked, the list's own scroll was not.
- C16 a control inside a zoomed area (the Leave War's and Quals' zoomed tables): not walked — owed, low (the card is drawn
  outside any zoomed area, by both readers' search).
- Row 29 below its control, and C18 an above card whose height changes while it stands: not reachable on this build (the
  input window always reaches the screen's foot).
- **What only his iPhone can show:** the letters' own sharpness on his screen — for his look. The bounce and Safari's folding
  toolbar (lesson 24) cannot carry a standing card: a finger's flick is a press off the card, which closes it as its Cancel
  (the real touch flick in Chromium did exactly that, C24); a scroll by other means kept the card at 9.000 from its control.

## 12. The gates

Run on his PC under the checks lock, in the checkout at `b4bb5887e` (11 Dec 26, ~03:00); logs `D:/raptor-work/344/job1/gate-*.log`.

| Gate | Files | Result |
|---|---|---|
| The unit tests of every file that names the card or one of its callers' cards (61, found by a search for `AskCard`, `askcard`, `DiscardCard`, `discard-card` and the five cards' names) and the two source-scanning tests (`perms-scan.test.ts`, `inputs-readers.test.ts`) | 63 | 1735 passed, 7 to-do, 0 failed |
| The browser tests of every file that measures a question card — `msq-guard-discard`, `-leavewar`, `-rows`, `datecal`, `inputs-calendar`, `inputs-batch2`, `feedback-marks`, `grouprow` | 8 | 225 passed, 11 skipped, 0 failed |

GitHub's run on the last pushed commit: owed — chat 344's coordinator pushes this branch and reads its run.

## 13. The code reads (§4)

All three on the same export of `88de0e171` (`D:/raptor-work/344/ax1`, HANDOFF.md blanked), the same brief (the start of
`D:/raptor-work/344/ax1-astra.log`), each blind to the others and to the walk. The reports: `D:/raptor-work/344/ax1-astra-report.md`
(Astra, started by chat 344's coordinator), `D:/raptor-work/344/job1/reader-opus-report.md` (a fresh Opus),
`D:/raptor-work/344/job1/reader-fable-report.md` (a fresh Fable — his standing call for every code read of the
multi-squadron build).

| Reader | Verdict | Notes (filed, not fixed — tidiness, D489) |
|---|---|---|
| GPT-6 Astra | no finding | the new test repeats a gap measure the spec's helpers already have; the code comment could keep the reason and the tolerance and drop the history |
| Fresh Opus | no finding | the gap measure written three times in the spec, tolerances 0.05 / 0.1; `same` could sit beside GAP and EDGE; the comment longer than its rule |
| Fresh Fable | no finding | two claims of the comment have no test — a card ABOVE a fraction-tall control, and at a right edge (the walk now covers both: C02, C12); the leavewar and rows specs still pass a card 1–1.5px out; the pointer stays whole on purpose, unsaid |

No claim needed a failing test: no reader made one. The readers' points that only a picture could settle (sharpness,
re-placing on scroll and resize) were walked (C05, C13).

## 14. What the walk and the reads found, and each disposition

Every finding re-run by the host on this build AND on the code before the change (`frozen-2db029ea4`, port 4346):

| # | Found by | What | Reproduced | Before the change? | Disposition |
|---|---|---|---|---|---|
| 1 | walker A (A7) | The Tracker's "Edit details" / "Edit poke-ball" card (no control — hung from a stand-in at the window's corner): with it up, a 1px narrower window moves the centred window half a pixel; the card stays — 7.5, then 7.0 in from its right instead of 8. A large resize would leave it far from the corner | yes, both windows, 3 contexts | **yes** — the same on the old code (and there it was also 47.6 / 48.5 down; this change made it exactly 48) | older fault met in passing, low: **to file** (the stand-in is placed once and never follows its window) — the coordinator files it |
| 2 | walkers A and B (A2a, B10) | The OIL credit bar's card stands 8.0 above the bar's outer edge (8.2 in WebKit at 125%), the award editor's corner card 9 in where 8 is the rule: each hangs exactly 9 (8) from an invisible stand-in placed 1px inside the panel's border | yes, 5 contexts, Chromium and WebKit, 1 and 1.25 | **yes** — 8.27 on the old code; the browser test's ±1 accepts both | older, 1px, low: **to file** — set the stand-in on the panel's outer edge, and tighten the leavewar spec's tolerance with it |
| 3 | walker B (B6) | "Delete this input?" on the phone: a fast double tap on Keep — the first tap closes the card, the second lands on the input card under it and opens its window (nothing changed or lost) | yes, twice, and on the old code | **yes** | older, low: **to file** — "Discard what you typed?" already eats the second tap (G1 fix 2 item 13); the other question cards do not (lesson 55's case) |

Not findings, each checked by the host: walker A's "Help's report asks nothing" — one box was typed, and by D3364 a form asks
at two; with both boxes changed the card stands 9.000 below the tab (C25). Walker B's "a double tap on Keep pressed the month
‹" — the month was unchanged in 3 runs (`host/rep-new-B/war-dbl.mjs`); the script compared the sheet's text with the card's
own words inside it. A card that follows its control off the screen (scrolled away, or the phone turned with ☰ → Logout below
the fold) — the card does what it did before the change and stays with its control. Pressing Post out again while "Delete
Hex?" stands closes the card — as ruled (D3225).

**The change itself: no fault found** — by the walk, by the three reads, or by the gates (§12).

## 15. The order's §12 boxes

Ticked: the eight answers and the tier (§1); the rulings, no clash (§2); `npm run readings` — 30 open, 13 not asked, none on
this change, which builds and words nothing new; the roll-call, no blanks (§3); the exact production build driven at both
widths and the phone (§4); the fixture made through the app's own controls (the walkers' briefs; the bell line and the
Leave War's "today" set as the browser tests set them — §11); every required surface seen and operated but row 15 (§11); the
walk sized before it started (§4); no money or record downstream of a card's place; the three reads done, none with a finding
(§13); the sheet with its pictures and what was not walked (§8, §11). **Not ticked, owed:** GitHub's run on the last pushed
commit (the coordinator's); one red break test per surface — two stand (§9: the tab, and the corner measure), the other
placing cases' measures were not run against the old build; his look (below).

**His look** (three lines, the app's own words): press a top-bar page with "Add a person" half typed on your PC at 125% — the
"Discard what you typed?" card hangs just under the page's name, its edges crisp; then Ctrl + and Ctrl − with it up. On your
iPhone: the ☰ menu's Logout with two boxes typed — the card inside the open menu, its words sharp; and Undo with a box half
typed — the card wholly on screen at its left edge.
