# G1 placements — "Discard what you typed?" at the controls not drawn before, and question 3's case (8 Dec 26)

Drawn for his morning look by a fresh Opus helper for chat 321 (the G1-2 brief's Fable check F1, F5, F6; the brief's
Revision 2, items 2 and 3). Build `dist-g1draw` of `claude/msq-s1-guard-6ae5e1` at 37a34bb05 (G1-1 built, no G1-2),
served on port 4297, signed in as Saber (`ad`), a master admin who sees 142 and 149. Nothing under `src` was changed;
nothing here is built.

**Sizes:** his iPhone 402 × 874, WebKit, touch, 3×; a desktop 1536 × 864, Chromium, 2× (round two's).
**Run:** from `raptor-port/`, `node docs/mock/2026-12-08-g1-placements/draw.cjs` (`ONLY=P1 … P8` for one flow, into
`./only-<flow>/`). Every value staged was read back off the screen before its picture; the run's log is kept outside the
project (`D:/raptor-work/321/draw-logs/run.log`), the facts as read in `facts.json`, the drawn cards' measures in
`measures.json`. Every staging step is a press of the real control (a click or a tap, a pick in a list, Escape); words go
into boxes through the box's own input event, as rounds one and two did. Each crop carries the change's plain name above
it (his D1222, D3121).

**The card** is round two's clone of the app's question card (`ui/AskCard.tsx`) in look A (his D3614 — `.sb-moremenu`'s
surface `var(--panel)`, 1px `var(--edge-2)` edge, the menus' shadow, corner 12px, the question 13px bold, the second line
12px `var(--ink-3)`), placed by a copy of AskCard's rule (9px from the control, 8px from the screen's edge, below where
there is room, its pointer at the control's middle). New since round two: **the buttons read "Discard" · "Keep editing"**
(his D3413 143 A), and **the card is drawn inside the open menu's or list's own wrapper, above its layer** (the Fable
check's F1): inside the ☰ menu (440 → 445), the bar's squadron menu (490 → 495), the bell's list (500 → 505); a control on
the top bar takes the bar's layer + 5 (65), one on a page 35. Every card was checked to stand on top: the point at the
middle of Keep editing is Keep editing (`keepOnTop` in the log). Outlined magenta and tagged **New**: the drawn card only
(and, in 08B, the drawn result).

## The pictures

Every page, menu, list and row is the real app. Each picture has a `-crop` twin cut to what it is about, its plain name
above it. Where a control exists at one size only, that is said, and the other size is not drawn.

| # | Picture | What it shows |
|---|---|---|
| 01 | `01-menu-squadron-row-phone` | "Add a person" half typed (Bandit, BK) on 142's Admin → Users; the ☰ menu open, its squadron button pressed, its list open (142 · Your squadron, 149 · Full access), 149 in its pressed look; the card hangs 9.8px under the 149 row, inside the ☰ menu, left edges together; the menu stays open under it. Phone only: at 1536 there is no ☰ menu (the page names stand on the top bar). The card covers the menu's head and its first page names. |
| 02 | `02-menu-switch-line-phone` | The same form; the ☰ menu open; the card hangs from "Switch to the member view" under ACCOUNT, inside the menu. Phone only (the desktop's switch is the badge, 03). The card covers Logout, just below the switch. |
| 03 | `03-name-badge-desktop` | The same form; the card hangs from the name badge "Saber · Admin" (a button, its hover "Switch to the member view"), right edges together; the keys on Keep editing. Desktop only: the badge is hidden on the phone. |
| 04a | `04a-bell-line-desktop`, `04a-bell-line-phone` | The same form on 142; the bell's list open with one line about 149: **149 · Hunter 142 · Tue 8 Dec · Given Plan of 149 · Kestrel**; the card hangs from the line inside the bell's list (its layer 505), the list open under it. On the phone the card covers the list's foot (the Show row and "Mark all read"). |
| 04b | `04b-lit-bell-desktop`, `04b-lit-bell-phone` | The same form on 142; the bell lit by an access request waiting on 149 (a press goes straight to it: 149's Admin → Users — checked on this build); the card hangs from the bell, right edges together. |
| 06 | `06-edit-on-142-desktop`, `06-edit-on-142-phone` | 149 picked; "Add a person" half typed on 149's Users; under "From other squadrons", 142's fold opened and Ace's row open (No sign-in · Cancel · "Edit on 142 →"); the card hangs from "Edit on 142 →", right edges together. The form it names is "Add a person" — Ace's row never counts (below). |
| 08 | `08-other-section-card-desktop`, `08-other-section-card-phone` | Question 3's case: "Add a person" half typed on Users, then Squadrons shown (desktop: the Squadrons section pressed; phone: ‹ to the sections, then Squadrons), then the bar's menu open and 149 pressed; the card under the 149 row inside the menu, its second line "Add a person" — the form out of sight on the other section. |
| 08A | `08A-keep-editing-nothing-moves-*` | Drawn result A (as ruled, 142 A — scrolling only): Keep editing; the menu closes, Squadrons stays shown, the bar still 142; "Add a person" kept, typed, out of sight. Nothing outlined: what A shows is that nothing moved. |
| 08B | `08B-keep-editing-users-shown-*` | Drawn result B (the alternative): Users shown again by its own section button (desktop) or ‹ then Users (phone), the form just under everything pinned at the top, Bandit / BK kept, the caret in Initials (outlined, tagged New). |

Not drawn, with the reason (each fact read off this build, pictures of it kept outside the project in
`D:/raptor-work/321/draw-logs/`, his D3374):
- **5, the OIL list's card bringing another squadron.** The list always opens for the squadron in view (a holiday saved
  names its own; a holiday line enters its squadron first), and a door closes it: staged here — Saber files a Duty
  ("Range duty") on Mon 21 Dec, saves the holiday "Founders Day" on 21 Dec, the list opens ("OIL — Mon 21 Dec … 1 to
  answer · Saber · Duty"), for 142 over 142; a pick of 149 then goes through and the list is gone, nothing said
  (`F5-oil-list-after-149-desktop.png`). So a card of the list is always of the squadron in view; the case is reached only
  by the test kit's raw entry (`ui/msq-guard-drops.test.tsx` D7 says so: "a belt … reached by the raw entry").
- **7, a page link on the top bar while a squadron he only views is in view.** In the demo the only such case is Saber
  in the member view on 149 (Hunter and Kestrel see one squadron each): there the bar offers **View-only Sched and Help
  only**, and the ☰ menu the same (`F7-view-only-149-*.png`) — both pages the squadron offers, so no link reaches the
  page door, and nothing counted can be typed there. The page door from there is reached by a bell line of his own
  squadron (the tests open an Input window by hand first — in the app the Input window covers the top bar, D1645).

## The new part's measures (`measures.json`)

| | Card w × h | Gap | Card edge vs control | Layer, drawn inside | Second line | Discard / Keep editing |
|---|---|---|---|---|---|---|
| 01 ☰ 149 row, phone | 300 × 119.7 | 9.8 | left edges together | 445, the ☰ menu | "Add a person", 1 line | 70 / 98 × 44 |
| 02 ☰ switch, phone | 300 × 119.7 | 9.8 | left edges together | 445, the ☰ menu | "Add a person", 1 line | 70 / 98 × 44 |
| 03 badge, desktop | 300 × 111.7 | 9 | right edges together | 65, the page (the bar's + 5) | "Add a person", 1 line | 70 / 98 × 36 |
| 04a line, desktop | 300 × 111.7 | 9.2 | right edges together | 505, the bell's list | "Add a person", 1 line | 70 / 98 × 36 |
| 04a line, phone | 300 × 119.7 | 9.2 | left edges together | 505, the bell's list | "Add a person", 1 line | 70 / 98 × 44 |
| 04b bell, desktop | 300 × 111.7 | 9 | right edges together (+0.6) | 65, the page | "Add a person", 1 line | 70 / 98 × 36 |
| 04b bell, phone | 300 × 119.7 | 9 | right edges together | 65, the page | "Add a person", 1 line | 70 / 98 × 44 |
| 06 "Edit on 142 →", desktop | 300 × 111.7 | 9 | right edges together | 35, the page | "Add a person", 1 line | 70 / 98 × 36 |
| 06 "Edit on 142 →", phone | 300 × 119.7 | 9 | right edges together | 35, the page | "Add a person", 1 line | 70 / 98 × 44 |
| 08 bar's 149 row, desktop | 300 × 111.7 | 9 | left edges together | 495, the bar's menu | "Add a person", 1 line | 70 / 98 × 36 |
| 08 bar's 149 row, phone | 300 × 119.7 | 9 | left edges together | 495, the bar's menu | "Add a person", 1 line | 70 / 98 × 44 |

Every card stands inside the screen, and on top where it stands. Look A read back on each: surface rgb(20, 24, 29), edge
rgb(57, 66, 77) 1px, second line rgb(138, 150, 163). Keep editing is 98 wide (round two's "Keep typing" was 94.7).

## The values staged, read back off the screen

- "Add a person": Callsign/name "Bandit", Initials "BK" (every card).
- The bell's Show row: 149 was **off** in his bell at sign-in, switched on by its own button (his choice, saved).
- 04a: Kestrel (149's admin) opened Hunter's row under "From other squadrons" (None · View · Plan), pressed Plan, Save —
  the note "Saved"; Saber's bell then lit, its list: "149 · Hunter 142 · Tue 8 Dec · Given Plan of 149 · Kestrel · now".
- 04b: a stranger "maverick" asked 149 for access — Maverick, MV, Pilot, CAT B — the screen "Waiting for an admin …
  Request sent"; Saber's bell lit, a press goes straight to 149's Admin → Users (no line in the list).
- 06: 149 in view (the bar "149"); Ace's row: "Ace · Pilot · CAT A · No sign-in. Ask 142's admin to give him one first. ·
  Cancel · Edit on 142 →"; "Add a person" kept beside it.
- 08: with Squadrons shown, "Add a person" kept in the page (Bandit, BK), not on screen; A — after Keep editing,
  Squadrons still shown, the bar 142; B — Initials in view (its top 182 under 172 pinned on the desktop, 217 under 207 on
  the phone), focused.
- No console error, page error or 4xx in the final run.

## What the app showed that the G1-2 brief and its Fable check do not say

1. **"Edit on 142 →": the row it is pressed in is never the form at risk** (F5, item 1, says it is). It is another
   squadron's man's short row (Admin → Users, "From other squadrons"), which holds one choice at most — None · View ·
   Plan, and none when he has no sign-in — so it counts at most one box and never asks by itself
   (`ui/UsersPanel.tsx rowBoxes`, the short row). The card at the link comes only from another form of two boxes open
   on the same page: "Add a person" stays typed beside the short row, as drawn in 06.
2. **The page door is never reached by a page link** (F1's list, F5 item 4: "the ☰ menu's page links, the bar's"): on
   a squadron he only views, both offer View-only Sched and Help alone, which never pass the door, and nothing counted
   can be typed there. In the demo the only person who only views another squadron is Saber in the member view.
3. **The OIL list's card never brings another squadron by a press** (item 5): the list is opened for the squadron in
   view and every door closes it (checked: a pick of 149 closed it, nothing said).
4. **The ☰ menu exists on the phone only, the name badge on the desktop only**, at his two sizes.
5. **His bell starts with 149 switched off** in its Show row: neither a 149 line nor 149's access request reaches it until
   he switches 149 on. An access request makes no line — the lit bell goes straight to it.
6. **The card inside a menu or list covers what is below the control:** Logout under the ☰ menu's switch (02); the menu's
   page names under its squadron list (01); the bell list's foot (04a, phone).
7. **On the phone, Admin's sections stand alone** (Users has a ‹ back to the sections); "Add a person" stays typed when he
   goes ‹ → Squadrons, so question 3's case is real on both sizes; B on the phone needs ‹ then Users.

## Readings taken in the drawings (each his to answer)

- **The card names only the forms at risk:** at "Edit on 142 →" the second line is "Add a person", not Ace's row.
- **Inside a menu or list, the card's edge follows AskCard's rule** (the control's middle in the left half: left edges
  together), so on the phone the cards at the ☰ menu sit at its left, the bell line's at the screen's left.
- **08B shows Users by its own section button** and brings the form just below everything pinned, the caret in Initials
  (the last box typed) — not his ruling (142 A rules scrolling only); drawn so he can compare.
