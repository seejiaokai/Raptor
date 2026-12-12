# G1 round five — Escape over an Admin row, a row's own name pressed again, Keep editing under a search (9 Dec 26)

Drawn for his next round by a fresh Opus helper for chat 325, from the brief
`D:/raptor-work/325/2026-12-09-msq-guard-g1-round5-draw-brief.md`: card **159** (G1-5's row E — where the question stands
at Escape over a changed Users row or "Add a person"), a line under it (the Calendar asked for again at another month),
card **160** (the row's own name pressed again — G1-5's U8 / S5, the Fable check's F5) and card **161** (Keep editing when
the search hides the row — the Fable check's F6). Build `dist-g1draw5` of `claude/msq-s1-guard-6ae5e1` at `ae43d8de7`
(G1-1 to G1-4, G1-6b and three parts of G1-6c built; G1-5 not), served on port 4297, signed in as Saber (`ad`, the master
admin of 142). Nothing under `src` was changed; nothing here is built. The page source is `page/index.html`; not published.

**Sizes:** a desktop 1536 × 864, Chromium, 2×; his iPhone 402 × 874, WebKit, touch, 3× (as rounds one to four).
**Run:** from `raptor-port/`, `node docs/mock/2026-12-09-g1-round5/draw.cjs` (`ONLY=<flow>` for one flow, into
`./only-<flow>/`, `HERE=1` to write into this folder; `ONLY=X2 … X6` are the fact checks run while finding the roads — logs
only). Started from round four's script (copied, never edited): its helpers taken whole, its own flows left out. Every
staging step is a press of the real control (a click, a tap, a key, a pick in a list); words go into boxes through the
box's own input event, as before; every value staged was read back off the screen before its picture. The run's log and
the fact pictures are kept outside the project (`D:/raptor-work/325/draw5-out/`, his D3374); the facts as read are in
`facts.json`, the drawn cards' measures in `measures.json`. No console error, page error or 4xx in the final run.

**The card** is round four's clone of the app's question card (`ui/AskCard.tsx`) in look A (`ac-panel`, his D3614), with
"Discard" · "Keep editing" (his D3413 143 A). Under a control it is placed by round four's copy of `AskCard.place()`
(9px from the control, below where there is room). **159 A** uses the same function's no-control place — the form's own
box taken as the frame: 8px in from its right edge, 48px down from its top (the place `AskCard.place()` gives a window
with no ✕, his D3436 152 A). **159 B** hangs from the box the keys were in (the sign-in box; "Initials"). Each card was
checked to stand on top where it stands (the point at the middle of Keep editing is Keep editing), and what it covers was
measured. Outlined magenta and tagged **New**; a **dashed** outline marks a press on a name or a button about to be
pressed. Each picture has a `-crop` twin cut to what it is about, its plain name above it (his D1222, D3121); a crop of the
app as it is today carries a grey **Today** tag. The phone's pictures hide the app's note "Couldn't save that document:
your browser storage may be full…", which the emulated WebKit says at its first save (the test browser's storage — a fact
of the drawing, not of the case; it shows in the facts as read).

## The pictures

| # | Picture | Size | What it shows |
|---|---|---|---|
| 159 today | `159-today-ace-desktop`, `-phone`; `159-today-add-desktop`, `-phone` | both | Today, pressed: Ace's row (Role → Admin, sign-in "ace", keys in the sign-in box) after Escape — folded shut, no note; opened again, empty. "Add a person" (Bandit, BK, keys in Initials) after Escape — closed, no note; opened again, empty. (Phone twins not on the page: the same.) |
| 159 A | `159A-ace-desktop`, `-phone`; `159A-add-desktop`, `-phone` | both | The card at the form's top right corner, inside it. |
| 159 B | `159B-ace-desktop`, `-phone`; `159B-add-desktop`, `-phone` | both | The card right under the box the keys were in. |
| 159 line | `159-cal-before-desktop`, `159-cal-today-desktop` | desktop | Today, pressed: the Calendar opened from Inputs on December, "Add a holiday" (Founders Day, 21 Dec), the Inputs calendar moved on to January (its ›), "Calendar…" pressed in the Inputs calendar settings window: the Calendar opens again on January, the holiday form gone, no note; "+ Add" gives an empty form. |
| 159 line | `159-cal-kept-desktop` | desktop | Drawn, not pressed: the form kept, the Calendar on January — staged with the Calendar's own › (pressed from the keys: the holiday form stands over it), which keeps the side form. The holiday form outlined. |
| 160 today | `160-today-desktop`, `-phone` | both | Today, pressed: Ace's name pressed again with two boxes changed — the row folds, changes gone, no note; opened again, empty. |
| 160 A | `160A-desktop`, `-phone` | both | The card right under Ace's name (dashed), grey line "Ace". |
| 161 | `161-before-desktop` | desktop | Today, before: Ace's row changed, "anv" in the search; only Anvil shows. Pressed today: Anvil's row opens, no card (G1-5 not built), Ace's row closed with its changes gone (seen once the search is cleared). |
| 161 | `161-card-desktop` | desktop | Drawn, not pressed: the card G1-5 builds, under Anvil's row, grey line "Ace". |
| 161 A | `161A-desktop` | desktop | Drawn, not pressed: after Keep editing — staged by clearing the search box, which today shows the open row as typed (his D3098); the keys in his sign-in box. |
| 161 B | `161B-desktop` | desktop | Drawn, not pressed: after Keep editing — the search still "anv", only Anvil shown (the screen as it stood before the press). |

## Facts read off the app that a card rests on

1. Escape with the keys in a box of a changed Users row, or of "Add a person", closes it quietly today, desktop and phone;
   opened again it is empty (`159-today-*`). Escape on a place's row on Admin → Squadrons, two boxes changed: closed
   quietly (`X3-place-escape`). Give access has no Escape (read from the code, `UsersPanel.tsx` — not pressed).
2. A row's own name pressed again folds it quietly, its changes gone (`160-today-*`); a place's row's name pressed again
   the same (`X3-place-head-again`, its name back to "Home base" when reopened).
3. The Users button in Admin's left list, and its "People" jump, pressed with Ace's row changed: nothing folds, the row
   stays as typed (`X2-users-cat-desktop`, `X2-people-jump-desktop`). No heading stands over a man of 142 in the demo; a
   heading folded over an open row (`pressFold`) closes it as its Cancel does — his D2654 E9h, read from the code, not
   pressed.
4. With "anv" in the search Ace's open row is not drawn at all; pressing Anvil's row today opens it and drops Ace's
   (`161-today`). Clearing the search before that press shows Ace's row open as typed (`161A-staged`).
5. "Calendar…" in the Inputs calendar settings asks for the Calendar at the Inputs calendar's month; the Calendar is keyed
   by that date (`DaysWindow.tsx`), so a new month remounts it and its side form goes (`159-cal-today`). The Calendar's own
   month arrows keep the side form (`159-cal-kept-staged`).

## The measures (`measures.json`)

| | Card w × h | Place | Covers | Keep editing on top |
|---|---|---|---|---|
| 159 A, Ace, desktop | 300 × 111.7 | row's right edge −8, top +48 | Role box 100%, sign-in box touched at its edge | yes |
| 159 A, Ace, phone | 300 × 119.7 | same | sign-in 81%, Role 100% | yes |
| 159 A, Add a person, desktop | 300 × 111.7 | form's right edge −8, top +48 | Initials 80%, Callsign 3% | yes |
| 159 A, Add a person, phone | 300 × 119.7 | same | Callsign 68%, Initials 74% | yes |
| 159 B (all four) | as above | 8.5–9px under the box | neither box | yes |
| 160 A, desktop | 300 × 111.7 | 8.5px under the name | sign-in 69%, Role 32% | yes |
| 160 A, phone | 300 × 119.7 | 8.5px under the name | sign-in 100%, Role 82% | yes |
| 161 card | 300 × 111.7 | 9px under Anvil's row | — | yes |

Look A read back on each: surface rgb(20, 24, 29); second line 12px, one line; Discard / Keep editing 36px tall (44 on the
phone).

## Readings taken in the drawings (each his to answer, or the coordinator's)

- **159 is a question** (D3438): his 7 Dec answer (140 A) says Escape asks; his 8 Dec 152 A places the card only for a
  window with no ✕. A row and "Add a person" are not windows, so neither A nor B is an exception to a rule of his — the
  place is genuinely open (the Fable check's part 4: a placement here would be a builder's reading passing as his rule).
- **The line under 159 is a "say if you object" line**: keeping the half-typed form honours his 5 Dec rule that two boxes
  are never lost without a word; asking first is drawn as its other way, in words.
- **160 is a question**: no answer names the row's own name pressed again (F5); quiet is not an exception to a rule of his
  (E9h covers headings, not the row's own name), so both ways stand. The heading fold is said on the card to stay quiet by
  his E9h; not asked.
- **161 is a "say if you object" card, not a question** (D3438): his D3413 142 A and D3442 reading 1 already say Keep
  editing brings the form back into view, the cursor in its box; B (the row stays hidden) would be an exception to that.
  Letting go of a Filter tick that hides the row is the agent's reading, from D3005 / D3007 (a bell tap on a hidden man).
  D3293's open reading (which searches clear at a squadron pick) does not change it — not named on the card.

## Not drawn, and why

- **Give access at Escape** — it has no Escape today; nothing to place (read from the code, not pressed).
- **Admin → Squadrons' rows at Escape and pressed again** — said on cards 159 and 160 in words; a place's row pressed for
  the facts (X3), not drawn: the card would stand the same way as on a Users row.
- **A heading folded over an open, changed row** — none can be staged on 142's own list in the demo (the folds there hold
  other squadrons' short rows, one box each); his E9h keeps it quiet.
- **161 and the Calendar line on the phone** — desktop only: the search case and the Calendar are desk work (his D820).
