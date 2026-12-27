# G1 round three — "Discard what you typed?" at the presses G1-3, G1-4 and G1-6 left undrawn (8 Dec 26)

Drawn for his morning look by a fresh Opus helper for chat 321, from the three briefs' "Waits for his answer" (G1-3 items
1, 2 and 5; G1-4 items 2 and 3; G1-6 items 1–4) and their Fable checks. Build `dist-g1draw3` of
`claude/msq-s1-guard-6ae5e1` at cf144d099 (G1-1 and G1-2a built), served on port 4298, signed in as Saber (`ad`), a
master admin who sees 142 and 149. Nothing under `src` was changed; nothing here is built.

**Sizes:** his iPhone 402 × 874, WebKit, touch, 3×; a desktop 1536 × 864, Chromium, 2× (rounds one, two and the
placements round).
**Run:** from `raptor-port/`, `node docs/mock/2026-12-08-g1-round3/draw.cjs` (`ONLY=A … N` for one flow, into
`./only-<flow>/`; `ONLY=X1 … X9` are the fact checks run while drawing — logs and pictures only). Every staging step is a
press of the real control (a click, a tap, a drag, a pick in a list); words go into boxes through the box's own input
event, as before; every value staged was read back off the screen before its picture. The run's log and the fact
pictures are kept outside the project (`D:/raptor-work/321/draw3-out/`, his D3374); the facts as read are in
`facts.json`, the drawn cards' measures in `measures.json`. No console error, page error or 4xx in the final run.

**The card** is the placements round's clone of the app's question card (`ui/AskCard.tsx`) — now in the look G1-2a built,
`ac-panel` (look A, his D3614) — with "Discard" · "Keep editing" (his D3413 143 A), placed by a copy of `AskCard.place()`
**as it stands on this build**: 9px from the control, 8px from the screen's edge, kept inside the control's own window
or sheet where that is 316 wide or more, below where there is room; with no control, at the top right of its frame, 8px
in and 48px down, its pointer 22px from its right. Each card was checked to stand on top where it stands (the point at
the middle of Keep editing is Keep editing). Outlined magenta and tagged **New**: the drawn card only — the tag now sits
on the card's corner away from its pointer, so it never hides where the card points. A **dashed** magenta outline marks
the place pressed where that is not a button (an award, a grid day); a **dashed ring** marks a press on bare page or on a
window's grey surround. Each picture has a `-crop` twin cut to what it is about, its plain name above it (his D1222,
D3121).

## The pictures

| # | Picture | Size | What it shows |
|---|---|---|---|
| 01 | `01-page-tab-desktop` | desktop | G1-3 (a). "Add a person" half typed (Bandit, BK) on Admin → Users; the **Inputs** tab on the top bar pressed; the card hangs 9px under the tab, left edges together; second line "Add a person". The keys on Keep editing. |
| 02 | `02-menu-page-link-phone` | phone | G1-3 (b). The same form; the ☰ menu open, **Inputs** tapped (its pressed look); the card inside the menu (its layer 445), left edges together; the menu stays open under it. The card covers Quals, Logic, Leave War and Tracker below the link. |
| 03 | `03-logout-two-forms-desktop` | desktop | G1-3 (c). The Input window changed (Remarks "Dental check", Type LL) **and** the Calendar's "Add a holiday" half typed (Founders Day, 21 Dec), both open on the Inputs page; Logout pressed; **one card** naming both: **"Add a holiday · New input, Dec 15"** (the window on top first, its dot made a comma, by the names table's joining rule). The card stands over the floating windows (layer 420). Phone: not reachable (below). |
| 04 | `04-bell-bug-report-desktop`, `04-bell-bug-report-phone` | both | G1-3 (d). Ranger (a member) sent a bug report from Help; Saber's bell lit; "Add a person" half typed; the card hangs from **the bell itself**, right edges together. There is no bug-report line in the bell's list on this build — the lit bell is the press (below). |
| 05 | `05-redo-desktop` | desktop | G1-4 (e). Bandit given a sign-in, his role changed Member → Admin and saved, that change undone; his row open again with Sign-in "bandit.k" and Role changed; **Redo** (its hover "Redo — Bandit's role") pressed; the card hangs from Redo, right edges together; second line "Bandit". |
| 06 | `06-undo-phone` | phone | G1-4 (f). Round two's 01 on his iPhone: Bandit's row, two boxes changed; **Undo** tapped (its hover "Undo — giving a sign-in"); the card from Undo. Its left edge stops 8px from the screen's edge (right edges together would run off), its pointer at Undo's middle. |
| 07 | `07-board-undo-desktop` | desktop | G1-4 (g). 249 added on Admin → Squadrons and picked; "Add a holiday" half typed on 249's Inputs page; Edit Schedule → Wed's board; the holiday window floats over the board; **the board's own Undo** ("Undo — adding a squadron") pressed; the card from it, over the holiday window (layer 420). Undo here would take back adding 249, the squadron in view — the one road found to a board Undo that closes a form (below). |
| 08 | `08-picked-days-undo-desktop` | desktop | G1-4 (h). On the Leave War, LL filed on Cinch's 10 Dec (the step Undo would take back); then his 14–16 Dec dragged — the panel "Cinch 14–16 Dec · 3 days"; Remarks "Family trip" typed and **AM** picked (two boxes); the top bar's **Undo** ("Undo — placing and approving leave"); the card from Undo, second line **"Selected days"**; the panel in view below. |
| 09a | `09a-input-popup-x-desktop` | desktop | G1-6 (i). Edit Schedule: Quill's LL opened from its label on the week (the pop-up "Quill · 14 Jul"); Remarks "Local leave" → "Overseas leave, Bali" and Type LL → OL; its **✕** pressed. Drawn: **the Inputs page's own card**, "This input has unsaved changes. Close it and lose them?" · Discard and close · Keep editing, cloned from the Input window's markup and placed as that window places it — under the ✕, its pointer under the ✕'s middle (0.4px off). Today's look of that card (look A for it is [QCARD-REDESIGN], not built). |
| 09b | `09b-input-popup-surround-desktop` | desktop | G1-6 (i). The same pop-up, a press on its grey surround (ringed): the same card in the same place — the window's top right, under its ✕. |
| 10 | `10-edit-details-escape-desktop` | desktop | G1-6 (j). The Tracker's "Edit details" (ST-02): Hours 0.5 → 2.0 Hrs, Crew → UP/UW; Escape pressed. No ✕ (Reset to doc · Cancel · Save), so the card stands at the window's top right corner, 8px in and 48px down; second line "ST-02 details". It covers the Name, Type and Hours rows — Hours is one of the two boxes changed. |
| 11a | `11a-credit-bar-tap-award-phone` | phone | G1-6 (k), the case chosen. The OIL tracker's credit bar half typed — Cinch tapped, 1 day, reason "Weekend recovery" — then a tap on **Drifter's 3 Jan award** (dashed), a real control: the card hangs from the place tapped, second line "OIL tracker". |
| 11b | `11b-credit-bar-bare-page-desktop` | desktop | G1-6 (k), the other case. The same bar, a click on bare page (an empty row, ringed). The bar has **no ✕**, so the card stands at the bar's top right corner — **over** the bar, its pointer down at the corner (the bar sits at the screen's foot; AskCard's 48px-down rule would run off the screen). |
| 12a | `12a-award-editor-other-award-desktop` | desktop | G1-6 (l). The award editor on Drifter's "+1 3 Jan Weekend recovery": reason → "Weekend recovery, Sat 3 Jan", given by → "OC Ops"; then a click on **his 14 Mar award** (dashed): the card from that award, left edges together. |
| 12b | `12b-award-editor-bare-page-desktop` | desktop | G1-6 (l). The same editor, a click on bare page (ringed): no ✕ on the editor (AM · PM · Save · Cancel · Delete), so the card at the editor's top right corner, 8px in, 48px down. It covers the editor's reason and given-by boxes — the two changed. |
| 13 | `13-holiday-window-x-desktop` | desktop | G1-6 (m). The Calendar's "Add a holiday" window (name Founders Day, 21 Dec picked) — its **✕** pressed; the card hangs from the ✕ inside the window, right edges together, over its Kind row. |
| 14 | `14-grid-day-tap-phone` | phone | G1-6 (n). On his iPhone, Cinch's Sun 13 Dec window open, Remarks "Family trip" and AM; then **Ranger's Wed 16 Dec** tapped (dashed box) above the window: the card from the day, second line **"Cinch, Sun 13 Dec"**, standing between the day and the window (layer 420). |

## Not drawn, and why

- **(c) on the phone — Logout with the Input window changed.** On his iPhone the Input window stands over the whole screen
  (378 × 850 at 12, 12), the ☰ button under its bar, and Logout lives only in the ☰ menu: Logout cannot be pressed with
  the window open (D2592's phone road, not built). Fact picture `C-phone-inputwindow-covers-the-menu.png`, outside the
  project. The desktop picture (03) stands for the two-forms card.
- **(d) as "a line" in the bell's list.** No such line exists on this build: a bug report makes **no line**; a press on
  the lit bell goes straight to Help with the passing note "1 new bug report", the list never opening (checked on both
  sizes, `D-bell-goes-to-help-*.png`, outside the project). So 04 draws the press that is real — the lit bell (G1-3's
  roll-call row 7, "the bell's bug-report tap").

## Facts read off the app that a question would rest on

1. **On the Inputs page the Input window is a floating window on the desktop:** Logout and the gear stay pressable with it
   open (the point at each one's middle is that control); the Calendar's "Add a holiday" opens beside it, on top (layer 411 over 410). So "Logout with
   the window changed and another form half typed" is real on the desktop only.
2. **The Input window's title has no weekday on the Inputs page:** "New input · Dec 15"; the card's line reads "New
   input, Dec 15" (the names table's comma rule).
3. **The bell's bug report is a lit bell, not a line** (above); Saber's bell lights for a member's report at once.
4. **The board's Undo cannot be pressed with the schedule's Input pop-up open** — its grey surround lies over the board's
   bar (`X2-board-popup.png`, outside the project). The forms that can be open with the board up and its Undo free are
   the Calendar's floating windows. The only board Undo found that would close one is row 21 — taking back a new
   squadron while it is picked (07). An Undo of a schedule change on the board lands on the page shown and, by the G1-4
   brief's reading (not pressed here), closes no form.
5. **The picked-days panel stays open with its Remarks and Duration typed while Undo is pressable** (the top bar's Undo
   free over it, lit "Undo — placing and approving leave"); the panel's heading is "Cinch 14–16 Dec · 3 days", its name
   on the card "Selected days" (the names table).
6. **The schedule's Input pop-up today asks nothing at its ✕** and closes; its ✕ is named "Close". The Inputs page's
   window asks "Close it and lose them?" (round two 05).
7. **"Edit details" is not a window AskCard knows** (`#infoModal`: not a floating window, a sheet or a dialog by role), so
   AskCard's own no-control placing would put the card at the **screen's** top right (48px down), not the window's. 10
   draws it at the window's corner, as the brief recommends — the builder must hand the window over as the card's frame.
8. **The OIL tracker's credit bar has no ✕ chip.** G1-6's row B′ names "its ✕ chip" (`CreditForm.tsx` l.147), but the
   tracker never hands the bar a Cancel, so the chip is never drawn: the bar is + · days · date · reason · given by ·
   Save. Its only ways out are Save, a tap outside, and the tracker's own ✕.
9. **The award editor has no ✕ either** (AM · PM · Save · Cancel · Delete), and its card at its corner covers the two
   boxes changed (12b); the same at "Edit details" (10, the Hours box).
10. **On his iPhone a tap on a grid day above an open war window meets the day itself** (the point at the day's middle is
    the day), with the window open below; the day stays in view above the window.
11. **The OIL tracker and the board hold Tab inside themselves:** the keys could not be put on the drawn card there, so
    07, 11b, 12a and 12b are drawn without the keyboard's ring on Keep editing; the desktop pictures elsewhere show it.

## Readings taken in the drawings (each his to answer)

- **(k) — which tap:** drawn both ways. The phone picture (11a) takes a tap on a real control (another award): the brief's
  rule (F5) is "the place tapped, where it is a real control". The desktop picture (11b) takes a click on no control: the
  bar has no ✕, so the card stands at its top right — and, the bar being at the screen's foot, **over** it. That "over"
  is the drawing's reading.
- **The name on the card for the OIL editor and the credit bar is "OIL tracker"** — the names table has no name for
  either alone (it names the whole sheet); a name of their own would be new words for the Fable word read (D2441).
- **(i) is drawn as the Inputs page's own question** ("Close it and lose them?", at one change — G1-6's "Waits" 1
  recommended), not "Discard what you typed?"; its look is today's, not look A.
- **The surround tap (09b) and the ✕ (09a) put the card in the same place**, under the ✕ — the window's own card has one
  place.
- **No-control cards follow AskCard's rule as built** (8px in, 48px down from the frame's top), the frame being the form
  itself (10, 12b) — so they cover the form's top boxes.
- **The 03 card stands over the floating windows** (layer 420); the app's own question card does the same only where it
  is portalled (`ac-over`, 415).

## The new part's measures (`measures.json`)

| | Card w × h | Gap | Card edge vs control | Layer | Second line | Discard / Keep editing |
|---|---|---|---|---|---|---|
| 01 Inputs tab, desktop | 300 × 111.7 | 9 | left edges together | 65 | "Add a person", 1 line | 70 / 98 × 36 |
| 02 ☰ Inputs, phone | 300 × 119.7 | 9.8 | left edges together | 445 | "Add a person", 1 line | 70 / 98 × 44 |
| 03 Logout, desktop | 300 × 111.7 | 9 | right edges together | 420 | "Add a holiday · New input, Dec 15", 1 line | 70 / 98 × 36 |
| 04 bell, desktop | 300 × 111.7 | 9 | right edges together (+0.6) | 65 | "Add a person", 1 line | 70 / 98 × 36 |
| 04 bell, phone | 300 × 119.7 | 9 | right edges together | 65 | "Add a person", 1 line | 70 / 98 × 44 |
| 05 Redo, desktop | 300 × 111.7 | 8.5 (the button's box ends at 42.5) | right edges together (+0.6) | 65 | "Bandit", 1 line | 70 / 98 × 36 |
| 06 Undo, phone | 300 × 119.7 | 9 | 8px from the screen's left (right edges together would run off); its right 29px past Undo's | 65 | "Bandit", 1 line | 70 / 98 × 44 |
| 07 the board's Undo, desktop | 300 × 111.7 | 8.5 | right edges together | 420 | "Add a holiday", 1 line | 70 / 98 × 36 |
| 08 Undo, desktop | 300 × 111.7 | 8.5 | right edges together (+0.6) | 65 | "Selected days", 1 line | 70 / 98 × 36 |
| 09a/09b the pop-up's ✕ | 300 × 105.8 | 19 under the ✕ (6 under the head's line) | pointer 0.4px from the ✕'s middle | its window's | — (one line question) | "Discard and close" / "Keep editing" × 36 |
| 10 "Edit details", no control | 300 × 111.7 | 48 down from its top | 8px in from its right | 96 | "ST-02 details", 1 line | 70 / 98 × 36 |
| 11a award tapped, phone | 300 × 119.7 | 8.9 | right edges together | 85 | "OIL tracker", 1 line | 70 / 98 × 44 |
| 11b bar, bare page, desktop | 300 × 111.7 | 9.3 above the bar | 8px in from its right | 85 | "OIL tracker", 1 line | 70 / 98 × 36 |
| 12a other award, desktop | 300 × 111.7 | 8.8 | left edges together | 85 | "OIL tracker", 1 line | 70 / 98 × 36 |
| 12b editor, bare page, desktop | 300 × 111.7 | 48 down from its top | 8px in from its right | 85 | "OIL tracker", 1 line | 70 / 98 × 36 |
| 13 holiday ✕, desktop | 300 × 111.7 | 9 | right edges together | 416 | "Add a holiday", 1 line | 70 / 98 × 36 |
| 14 grid day, phone | 300 × 119.7 | 9.1 | 8px from the screen's left (right edges together would run off); its right 22.5px past the day's | 420 | "Cinch, Sun 13 Dec", 1 line | 70 / 98 × 44 |

Every card stands inside the screen and on top where it stands. Look A read back on each: surface rgb(20, 24, 29), edge
rgb(57, 66, 77) 1px.

## The values staged, read back off the screen

- "Add a person": Bandit, BK (01, 02, 04). Bandit: Pilot, CAT C, sign-in "bandit" ("Bandit can sign in now"); his row:
  Sign-in "bandit.k", Role changed (05, 06).
- 03: Input window "New input · Dec 15", Remarks "Dental check", Type LL; "Add a holiday": Founders Day, 21 Dec.
- 04: Ranger's report "The week will not scroll past Friday on my phone" — "Report sent — thank you".
- 05: Role Member → Admin saved ("Saved"), then Undo ("Undid: Bandit's role"); Redo "Redo — Bandit's role".
- 07: "+ New squadron" 249, admin Hunter · 142, picked (the bar "249"); board of Wed 15 Jul.
- 08: LL on Cinch's 10 Dec (the day reads "LL"); the panel over 14–16 Dec.
- 09: "Quill · 14 Jul", Remarks "Local leave" → "Overseas leave, Bali", Type LL → OL.
- 10: Hours "0.5 Hrs" → "2.0 Hrs", Crew "" → "UP/UW".
- 11: OIL credits · Cinch, days 1, reason "Weekend recovery".
- 12: Drifter's "+1 3 Jan Weekend recovery 1 left"; reason → "Weekend recovery, Sat 3 Jan", given by "" → "OC Ops"; the
  other award "+2 14 Mar OC Ops Exercise recovery 2 left".
- 14: Cinch, Sun 13 Dec, Remarks "Family trip", AM; Ranger's Wed 16 Dec tapped.
