# G1 round four — "Discard what you typed?" at the last undrawn presses, and three cases sent as questions (8 Dec 26)

Drawn for his next round by a fresh Opus helper for chat 323, from the brief
`D:/raptor-work/323/2026-12-08-msq-guard-g1-round4-draw-brief.md`: the G1-3 brief's roll-call rows 5, 6, 8, 9 and 10, the
Input window's "Back to the admin view" chip, and three cases (a holiday's form and a weekday's heading; the Inputs page's
"Default window"; Admin → Data's two clear forms). Build `dist-g1draw4` of `claude/msq-s1-guard-6ae5e1` at 86108b676
(G1-1, G1-2a and G1-3's Logout built), served on port 4296, signed in as Saber (`ad`, the master admin of 142) unless
said. Nothing under `src` was changed; nothing here is built. The page source is `page/index.html` (cards **156** and
**157** — the coordinator moved the numbering from 155 to 156 on 8 Dec); not published.

**Sizes:** a desktop 1536 × 864, Chromium, 2×; his iPhone 402 × 874, WebKit, touch, 3× (as rounds one to three).
**Run:** from `raptor-port/`, `node docs/mock/2026-12-08-g1-round4/draw.cjs` (`ONLY=<flow>` for one flow, into
`./only-<flow>/`; `ONLY=X1 … X11` are the fact checks run while finding the roads — logs and pictures only). Every staging
step is a press of the real control (a click, a tap, a pick in a list); words go into boxes through the box's own input
event, as before; every value staged was read back off the screen before its picture. The run's log and the fact
pictures are kept outside the project (`D:/raptor-work/323/draw4-out/`, his D3374); the facts as read are in `facts.json`,
the drawn cards' measures in `measures.json`. No console error, page error or 4xx in the final run.

**The card** is round three's clone of the app's question card (`ui/AskCard.tsx`) in look A (`ac-panel`, his D3365), with
"Discard" · "Keep editing" (his D3413 143 A), placed by round three's copy of `AskCard.place()`: 9px from the control,
8px from the screen's edge, kept inside the control's own window where that is 316 wide or more, below where there is
room, else above. Each card was checked to stand on top where it stands (the point at the middle of Keep editing is Keep
editing). Outlined magenta and tagged **New**; a **dashed** outline marks a press on a heading. Each picture has a `-crop`
twin cut to what it is about, its plain name above it (his D1222, D3121); a crop of the app as it is today, with no card
drawn, is tagged a grey **Today** instead of **New**.

## The pictures

| # | Picture | Size | What it shows |
|---|---|---|---|
| 01 | `01-bell-input-line-desktop`, `01-bell-input-line-phone` | both | Row 5. Hunter (`ad2`) filed an LL for Saber on 17 Dec; Saber, "Add a person" half typed (Bandit, BK), opens the bell: the line "LL · Thu 17 Dec · You were added · Hunter" (opens Inputs), in its pressed look; the card under it, inside the bell's list (layer 505), the list open beneath. On the phone the card covers "Mark all read" and the Show row. |
| 02 | `02-bell-leave-war-line-desktop` | desktop | Row 5. Hunter placed an LL on Saber's 22 Dec on the Leave War; the line "Your leave · Tue 22 Dec · LL added and approved · Hunter" (opens the Leave War); the card under it. |
| 03 | `03-bell-line-ace-row-desktop` | desktop | Row 6. Hunter gave Kestrel (149's admin) Plan of 142; Saber on Admin → Users with Ace's row open, sign-in "ace" and Role Member → Admin (two boxes); the line "Kestrel · Tue 8 Dec · Given Plan of 142 · Hunter"; the card under it, grey line "Ace". |
| 04 | `04-welcome-check-quals-desktop` | desktop | Row 8. Saber archived and restored Hunter; Hunter signs in ("Welcome back, Hunter — check your quals and CAT."), "Add a person" half typed; "Check my quals" pressed; the card under it (layer 70, over the Admin panels). |
| 05 | `05-add-leave-period-desktop` | desktop | Row 9. A leave period for January 2028 made on the Leave War ("+ New period", 1–31 Jan 28); the Calendar's "Add a holiday", Founders Day on 14 Feb 2028, saved: refused, kept waiting, "Add a leave period for 1 Feb – 31 Dec…"; Admin → Users under the Calendar, "Add a person" half typed; the button scrolled into view (it sits under the form's sticky foot until then); the card **above** it, inside the holiday window (no room below), grey line "Add a person" only. "Add a person" is hidden behind the Calendar. |
| 05b | `05b-add-leave-period-alone-desktop` | desktop | Row 9's owed fact: the holiday form alone → the press goes straight to the Leave War's "New leave war" window, 1 Feb – 31 Dec 28; no card; the Calendar and the holiday form stay open. No card drawn. |
| 06a, 06b | `06a-holiday-then-every-friday-before-desktop`, `06b-…-today-desktop` | desktop | Q1, today. "Add a holiday" half typed (Founders Day, 21 Dec); Friday's heading (dashed) pressed: "Every Friday" opens in the holiday form's place, the typing gone, no note; "+ Add" again gives an empty form. |
| 06 | `06-holiday-then-every-friday-desktop` | desktop | Q1, A. The card under Friday's heading, grey line "Add a holiday", over the Calendar (layer 420). |
| 07a, 07b | `07a-default-window-before-desktop`, `07b-default-window-today-desktop` | desktop | Q2, today. Inputs → List → the date window → "Default window": Weeks ahead 2 → 4, "run to that week's Sunday" ticked; Quals pressed, then Inputs again: the window as before ("Next 2 weeks"), the changes gone, no note. |
| 07 | `07-default-window-page-tab-desktop` | desktop | Q2. The card under the Quals tab, grey line "Default window". |
| 08b | `08b-clear-old-clutter-today-desktop` | desktop | Q3, today. Admin → Data, "Clear old clutter…": "A date range", 1–4 Dec picked; Inputs pressed, then Admin → Data again: "Anything older than a date", nothing picked, no note. |
| 08 | `08-clear-old-clutter-page-tab-desktop` | desktop | Q3. The card under the Inputs tab, grey line "Clear old clutter". |

## Not drawn, and why

- **Row 5, his own SANS reminder.** Not made: ticking SANS for Saber on Quals (by Hunter, and by Saber for himself and
  Hunter) made no reminder (pressed). It lists only days from today (the clock's, 8 Dec 26) on which he sits in a flying
  seat or a sim with nothing filed (`leavewar/sansunfiled.ts`); the one week planned is 13–19 Jul 26 (its "Today" mark is
  the demo week's own), so there are none. Staging one needs a week from today planned with Saber in a flying seat — not
  done. Its card would hang from the line as 01 and 02 do.
- **Row 5, a posting or Plan line, and the lit bell's access request, of his own squadron.** They open Admin → Users —
  from Admin, the page already shown — so with "Add a person" half typed nothing is lost (a ring does not close "Add a
  person": the judge's own comment, `ui/UsersPanel.tsx`); read from the code, the Plan line pressed in row 6's check. Only
  an open row is at risk: row 6 (03).
- **Row 10, Quals' "+ Add person".** It would never ask: on Quals the new qualification counts as one box
  (`ui/QualsPage.tsx`, `boxes: 1`) and "Edit" saves each change as it is made (`ui/guard.ts`, the `qedit` row) — read from
  the code; the boxes on Quals seen (pressed): the filter box, and in Edit each person's cells (136 boxes in the table).
- **The Input window's "Back to the admin view" chip.** Cannot be reached by presses. Kestrel gave Hunter Plan of 149;
  Hunter picked 149, opened a new input on the Inputs calendar, typed "Dental check" and pressed his name badge: the view
  switched to the member view ("Hunter · View only", View-only Sched) with **no question, the Input window closed and its
  typing gone** (pressed). The chip is drawn only while a member view holds an open Input window, and no press leaves one
  open (its own test, `ui/msq-night-held-input.test.tsx`, reaches it by the raw switch for that reason). See "Looked like a
  fault" below.

## Facts read off the app that a card rests on

1. Each row-5 line, pressed today with "Add a person" half typed, opens its page (Inputs with the input's window; the
   Leave War) and "Add a person" is gone on coming back to Users — no note (`R5-*-today`).
2. Row 6 today: the Kestrel line pressed with Ace's row open and changed shows Kestrel's row; Ace's row is closed, its two
   changes gone, no note (`R6-today`).
3. Row 8 today: "Check my quals" opens Quals; "Add a person" gone, no note (`R8-today`). The welcome card shows on every
   page of his own squadron after a Restore; Restore's note says so ("he'll be asked to check his quals and CAT").
4. Row 9: "Add a leave period for …" shows only where a leave period covers part of the year (a year with none shows
   "Create the 2028 leave period" instead); the Holidays part of the Calendar shows the same road as "Add a period for 1 Feb
   – 31 Dec…". Over Admin → Users the button sits under the holiday form's sticky foot until scrolled.
5. Q1: the Calendar shows one side form at a time; Monday's heading lies under the holiday form on a desktop, so the
   drawing presses Friday's (`Q1-today`: Monday's heading "under .every-lab", Friday's free).
6. Q2: the "Default window" editor lives in the Inputs List's date window, admins only, saved only by its Save.
7. Q3: the two clear forms open on "Anything older than a date" with no date; their state is the panel's own and goes when
   the page is left.

## Readings taken in the drawings (each his to answer)

- **The names on the grey line:** "Default window" (its button's words), "Clear old clutter" (its button's, without the
  dots); "Clear edit history" for the other — new words, for the fresh Fable word read (D2441).
- **Q2 and Q3 are drafted as his rule, not questions** (D3438): his 5 Dec answer covers "every window or row with boxes he
  fills", counts a pick once changed, and asks at a change of page — so both are "say if you object" lines on card 156,
  part 2. Q1 stays a question (157): no answer of his names a press that opens another form in the holiday form's place.
  The fact pictures for both ways (07a/07b, 08b) are kept here should the Fable check make them questions again.
- Row 9's card stands **above** the button, inside the holiday window (`AskCard.place()`'s "else above").

## The new part's measures (`measures.json`)

| | Card w × h | Gap | Card edge vs control | Layer | Second line | Discard / Keep editing |
|---|---|---|---|---|---|---|
| 01 input line, desktop | 300 × 111.7 | 9.2 | right edges together | 505 | "Add a person", 1 line | 70 / 98 × 36 |
| 01 input line, phone | 300 × 119.7 | 9.2 | left edges together | 505 | "Add a person", 1 line | 70 / 98 × 44 |
| 02 Leave War line, desktop | 300 × 111.7 | 9.2 | right edges together | 505 | "Add a person", 1 line | 70 / 98 × 36 |
| 03 Plan line, Ace's row | 300 × 111.7 | 9.2 | right edges together | 505 | "Ace", 1 line | 70 / 98 × 36 |
| 04 Check my quals | 300 × 111.7 | 9 | left edges together | 70 | "Add a person", 1 line | 70 / 98 × 36 |
| 05 Add a leave period for … | 300 × 111.7 | 9.1 above | left edges together (inside the holiday window) | 420 | "Add a person", 1 line | 70 / 98 × 36 |
| 06 Friday's heading | 300 × 111.7 | 9 | left edges together (+0.7) | 420 | "Add a holiday", 1 line | 70 / 98 × 36 |
| 07 Quals tab | 300 × 111.7 | 9 | left edges together (+0.6) | 65 | "Default window", 1 line | 70 / 98 × 36 |
| 08 Inputs tab | 300 × 111.7 | 9 | left edges together | 65 | "Clear old clutter", 1 line | 70 / 98 × 36 |

Every card stands inside the screen and on top where it stands. Look A read back on each: surface rgb(20, 24, 29), edge
rgb(57, 66, 77) 1px.

## Looked like a fault on the way (reported, nothing fixed)

**The name badge closes a changed Input window with no question.** Saber on 142's Inputs, a new input for 15 Dec, Remarks
"Dental check" and Type LL (two boxes); the badge "Saber · Admin" pressed: the member view at once ("Saber · Member"), no
card, the Input window gone; the badge pressed again (back to the admin view): no window (`BADGE-saber-142`). The same for
Hunter on 149 with one change (`CHIP-hunter-149`). His rules say the switch to or from the member view asks (D3349) and the
Input window asks at one change (D3413 141 A).
