# G1 round two — the facts pressed on the running app, then the cards drawn (his D3349 / D3364, 7 Dec 26)

Brief: `../../superpowers/briefs/2026-12-07-msq-guard-g1-round2-draw-brief.md`. Plan: `../../superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md`
§3, §16.1–§16.3. Drawn 7 Dec 26 by a fresh Opus helper for chat 308, on the build `dist-g1r2` of the branch
`claude/msq-s1-guard-6ae5e1` at 2d9ec13c1 (KR-4 built), served on port 4295, signed in as Saber (`ad`), a master admin
who sees 142 and 149. Nothing under `src` was changed; nothing is built.

**Sizes:** his iPhone 402 × 874, WebKit, touch, 3×; a desktop 1536 × 864, Chromium, pictured at 2× (round one's).
**Run:** from `raptor-port/`, `node docs/mock/2026-12-07-g1-round2/draw.cjs` (`ONLY=F1 … F7 | P1 … P7` for one flow,
into `./only-<flow>/`). Every value staged was read back off the screen before its picture (`run.log`); the facts as
read are in `facts.json`, the drawn cards' measures in `measures.json`. Every control was pressed as a person presses it
(a click or a tap on the control, a pick in its list, Escape); words were put into boxes through the box's own input
event, as round one did, so the phone does not zoom. No console error, page error or 4xx response in the final run.

**The card's look — look A, "Panel" (his D3365).** The drawn card is round one's clone of the app's question card
(`ui/AskCard.tsx`: `.askcard`, `.askcard-q`, `.askcard-sub`, the buttons `.abtn.danger` and `.abtn.primary`), placed by a
copy of AskCard's placing rule (9px from the control, 8px from the screen's edge, below where there is room, its pointer
at the control's middle). Look A is the menus' own surface and edge, read from `.sb-moremenu`
(`ui/scheduler/18-oil-board.css`): background `var(--panel)` (#14181D), a 1px `var(--edge-2)` edge (#39424D), the menus'
shadow `0 10px 28px rgba(0,0,0,.5)`, corner 12px; the question 13px bold, the lighter second line 12px `var(--ink-3)`;
buttons unchanged. These are the exact rules of the look's drawing of record (`../2026-12-05-qcard-redesign/draw.cjs`,
`LOOKS.A`), scoped here to the drawn card only. Every measure reads the look back off the screen (`lookA` in
`measures.json`: rgb(20, 24, 29), rgb(57, 66, 77) 1px) and, where a menu is open beside it, the menu's own surface —
the same rgb(20, 24, 29). The app's own built card ("Close it and lose them?") is pictured as it is today: its look A is
D3365's build, not yet done.

## Facts (Part 1) — each pressed on the running app

**F1 (Q-C) — two counted forms open at once.**
- **Reached: the Input window + the Calendar window's "Add a holiday", both on the Inputs page.** Inputs → 15 Dec →
  + Input: Remarks "Dental check", Type LL. The gear stays pressable with the Input window open (nothing over it) → Inputs
  calendar settings → Calendar… → Holidays + Add → "Add a holiday": Name "Founders Day", 21 Dec picked. All four windows
  open together (`F1a-two-forms-open-desktop`). Then the squadron button → 149: the pick went through (the bar reads
  149), and the Input window, the settings, the Calendar and "Add a holiday" were all gone, with no note — both counted
  forms lost silently by one press (`F1a-after-149-desktop`).
- **Reached: "Add a holiday" + Admin → Users' "Add a person".** "Add a holiday" typed on the Inputs page, then Admin: the
  Calendar window and its holiday form float and stay open across the page change; "+ Add a person" typed (Bandit, BK)
  — both open (the Calendar window stands over the Users page and covers "Add a person" — its Callsign box lies under
  the Calendar's grid: `F1d-holiday-and-addperson-open-desktop`). Then 149: the pick went through and both were gone, nothing said.
- **Not reachable: the Input window + "Add a person".** With the Input window open on Inputs, Admin pressed: **the Input
  window survives the page change** — it comes back over Admin as a full-screen window (its dark surround covers the whole
  page and the top bar's page names), "Dental check" and LL kept (`F1b-inputwindow-follows-to-admin-desktop`). "+ Add a
  person" and the Inputs link cannot be pressed under it. The other way round, "Add a person" typed then Inputs: back on
  Admin, the form is gone (Admin draws only while shown) — so a page change itself loses "Add a person".
- No pair needed a picture beyond those; the surprise is the Input window following to Admin as a full-screen window.

**F2 (Q-E) — Logout.** The button reads **"Logout"** (one word), not "Log out".
- Desktop: the top bar's right end, before the "Saber · Admin" chip. Phone: not on the top bar — it is in the ☰ menu,
  under ACCOUNT, below "Switch to the member view" (`F2-logout-in-menu-phone`); opening the ☰ menu keeps "Add a person"
  typed behind it.
- Pressed with "Add a person" typed (two boxes), on both: **nothing is asked** — the page reloads to the sign-in screen
  (`F2-after-logout-*`). Signed in again, Admin → Users: the form is closed, its typing gone. Lost silently.

**F3 (Q-F) — opening another row in its place.**
- Users: Ace's row opened, Sign-in "ace" typed and Role picked Admin (two boxes), then Anvil's row pressed: **Ace's row
  closes and Anvil's opens, no note**; Ace's row opened again shows an empty sign-in and the Member role — the typing
  dropped silently.
- Squadrons: "+ New squadron" with 249 typed and an admin picked (Hunter · 142) — the Place list offers only "Home base"
  (already picked as the form opens) and "+ New place…", so the admin was the second box — then 149's row pressed: **the
  new-squadron form closes and 149's row opens, no note**; "+ New squadron" opened again is empty
  (`F3b-after-149-row-desktop`).

**F4 (Q-H) — Undo.**
- **Undo cannot take back adding Bandit.** Straight after "Add person", Undo is greyed, its hover: "Adding, archiving or
  restoring a person, and a posting, aren’t undone here — use Restore, Delete or the posting sheet’s own Undo. A delete
  is final." (D350; `F4a-undo-after-adding-bandit-desktop`). So the brief's case does not arise as written.
- What Undo can take back on his row: **giving him a sign-in** ("Bandit can sign in now"; Undo then reads "Undo — giving
  a sign-in"). His row opened again, Sign-in changed to "bandit.k" and Role to Admin (two boxes), then Undo pressed: the
  sign-in is taken back **and the open row closes, its typing dropped**, with the grey note **"Bandit’s row changed while
  it was open, so nothing was saved. Open it again."** (`F4a-after-undo-desktop`). Not silent — a note, no question.
- **The Tracker:** a chart edit made (+ Acad, "Save changes" lit, the Tracker's own Undo lit: "Undo a chart edit
  (Ctrl+Z)"), then ST-02's "Edit details" opened and Hours and Crew changed. The Tracker's Undo cannot be pressed: the
  window's dark surround stands over the whole top bar. A press where Undo is **closes "Edit details" silently, its two
  boxes gone, and undoes nothing** (the chart edit still there, Undo still lit) (`F4b-tracker-undo-press-desktop`).
  Ctrl+Z with the keys in the Hours box does nothing either: the window stays, "2.0 Hrs" kept, the chart edit kept. So
  the Tracker's own Undo never closes "Edit details" — a press aimed at it does, through the surround.

**F5 (Q-J) — the Inputs page's own tabs and month.**
- A note on the Inputs calendar has no type: "+ Note" gives words and an "Add people to this note" button, which opens a
  people picker over the page. So the two boxes were the words ("Brief prep") and a person ticked (Ace) in the picker.
- Words only, then **Medical**: the day closes; back on 15 Dec the note is written, "Brief prep" kept (§3's "a note's
  words are kept").
- Words only, then **the next month**: **the day stays open** (Tue 15 Dec) while the month turns to January 2027; the
  note is kept.
- Words + Ace ticked, then **Medical**: the first press lands on the picker's dark surround and only closes the picker;
  the second press opens Medical. Back on 15 Dec: "Brief prep" **written with no people** — Ace's tick lost silently (as
  §3 says).
- Words + Ace ticked, then **the next month**: the picker stands over the month's arrows; two presses there land on the
  picker's head and do nothing — the month cannot be turned while the picker is up.
- **The Input window (two boxes) is not closed by a tab or a month:** Medical, SANS and the next month each leave it open,
  "Dental check" and LL kept (`F5-inputwindow-medical-after-desktop`). Nothing asked, nothing lost.

**F6 — ✕, Escape and Cancel with two boxes filled.** Nothing asks anywhere; every one closes and drops the typing.
| Form | ✕ | Escape | Cancel |
|---|---|---|---|
| "Add a person" | none | closes, typing gone | closes, typing gone |
| A Users row (Ace) | none | closes, typing gone | closes, typing gone |
| "New leave war" | closes, typing gone (its ✕ is named "Cancel" for a screen reader) | closes, typing gone | none |
| The Tracker's "Edit details" | none | closes, typing gone | closes, typing gone |
- The Input window's ✕ with ONE change (a remark): it asks — **"This input has unsaved changes. Close it and lose
  them?"**, buttons **"Discard and close"** and **"Keep editing"**. Escape on that card keeps the window ("Dental check"
  kept); Escape again on the window asks the same question.

**F7 (Q-I) — the Tracker's question.** Two chart edits made by the walk scripts' own way (+ Acad twice — a ball dragged
only saves its position, so a drag makes no unsaved edit; this differs from the brief's "move two events"), then
"Edit details" with Hours and Crew changed, then the squadron button: **the first press lands on the window's surround
and only closes "Edit details", its two boxes lost silently; the squadron menu does not open.** The second press opens
it; 149 then raises the Tracker's own question: "You have unsaved chart edits on “2026”. Save them before switching to
149?" — **Stay · Discard them · Save them** (`F7-question-after-149-desktop`). So on a desktop the two never meet in
one press: "Edit details" is gone before the pick. (The phone's ☰ does the same — round one's 04y.)

## The pictures (Part 2) — which are real, which drawn in

Every page, form, menu and window is the real app. The only drawn-in part is "Discard what you typed?" (outlined
magenta, tagged **New**) and, in 06A, the drawn result (the Initials box outlined and tagged). Each picture has a `-crop`
twin cut to what it is about, except 07 (crops only).

| # | Picture | What it shows |
|---|---|---|
| 01 | `01-undo-desktop` | Drawn. Bandit's Users row open, Sign-in "bandit.k" and Role "Admin" changed; the card hangs from the top bar's Undo, second line **"Bandit"** (the row's heading). The keys on Keep typing. Undo here would take back giving Bandit his sign-in — adding him cannot be undone (F4). |
| 02 | `02-logout-phone`, `02-logout-desktop` | Drawn. "Add a person" typed (Bandit, BK). Phone: the ☰ menu open, the card hanging from its Logout, under ACCOUNT ("Add a person" is behind the menu). Desktop: from the top bar's Logout; the form in view. Second line "Add a person". |
| 03 | `03-otherrow-desktop` | Drawn. Ace's row with Sign-in "ace" and Role "Admin"; the card hangs from Anvil's row (outlined: the row pressed), second line **"Ace"**. |
| 04 | `04-newleavewar-x-phone` | Drawn. "New leave war" with "Winter block" and 1–28 Jan 28; the card hangs from its ✕, second line "New leave war". On the phone the card covers the Name box and the top of the calendar. |
| 05 | `05-inputwindow-x-real-phone` | Real, today. The Input window's ✕ pressed with one change (a remark): "This input has unsaved changes. Close it and lose them?" · Discard and close · Keep editing. Its look is today's (look A not yet built). The ✕'s red edge is the app's own look of the ✕ just tapped. |
| 06 | `06-outofsight-card-phone` | Drawn (round one's `04d`, now in look A). "Add a person" typed, the list scrolled until the form is off the screen, the squadron menu open, 149 in its pressed look, the card from it. |
| 06A | `06A-keeptyping-broughtback-phone` | Drawn result A of Keep typing: the menu closed, the page brought back so the form stands just under everything pinned at the top (the top bar and Admin's own pinned strip — Find, Filter, People · Others), Bandit / BK as typed, the caret's box (Initials) outlined, tagged New. |
| 06B | `06B-keeptyping-leftwhereitwas-phone` | Drawn result B: the menu closed, the page left where it was, the form still off the screen above. Nothing outlined: what B shows is that the form is out of sight. |
| 07 | `07-two-cards-desktop-crop` (and `07a-real-closeit-desktop-crop`, `07b-drawn-discard-desktop-crop`) | Side by side, the same scale: the Input window's real "Close it and lose them?" (Discard and close · Keep editing, today's look) and the drawn "Discard what you typed?" (Discard · Keep typing, look A) at the 149 pick. |

Fact pictures (not cards): `F1a-two-forms-open-desktop`, `F1a-after-149-desktop`, `F1b-inputwindow-follows-to-admin-desktop`,
`F1d-holiday-and-addperson-open-desktop`, `F2-logout-in-menu-phone`, `F2-after-logout-{desktop,phone}`,
`F3b-after-149-row-desktop`, `F4a-undo-after-adding-bandit-desktop`, `F4a-after-undo-desktop`,
`F4b-tracker-undo-press-desktop`, `F5-*` (each note case before, after and the day again;
`F5-inputwindow-medical-after-desktop`), `F7-question-after-149-desktop`.

## Where the app differed from the brief

1. **Undo cannot take back adding a person** (D350): greyed, with its reason. Picture 01 uses the step Undo can take
   back on his row — giving him a sign-in — and the fact is that Undo then closes the open row **with a grey note**
   ("…changed while it was open, so nothing was saved. Open it again."), not silently.
2. **The Input window survives a page change** and comes back over the new page as a full-screen window that covers the
   top bar's page names; so it and "Add a person" can never be open together, and a page change never loses it.
3. **A tab or a month turned does not close the Input window.** Q-J's question is real only for the day's new note: its
   words are written whatever closes the day, and only the people picker's ticks are lost — the second "box" lives in a
   picker window of its own, which a first press outside closes before the tab can be pressed.
4. **The next month does not close the opened day** (Tue 15 Dec stays open over January); Medical does.
5. **A note has no type** — words and people only.
6. **"Edit details" (the Tracker) has no ✕**, only Reset to doc · Cancel · Save; **"New leave war" has no Cancel**, only
   its ✕. **"Add a person" and a Users row have no ✕.**
7. **The Tracker's own Undo is out of reach under "Edit details"**, and on a desktop a squadron pick cannot reach "Edit
   details" either: in both cases the first press closes the window through its surround, silently. Q-I's order (this
   card first, then the Tracker's) does not arise from one press on a desktop.
8. **"Logout", one word**, on the top bar on a desktop and in the ☰ menu on the phone.
9. **"+ New squadron"'s Place** offers only Home base (already picked) and "+ New place…"; the admin pick was the second box.
10. Brief F7's "move two events": a dragged ball saves only its position (the smoke suite's note in the walk scripts), so
    the unsaved chart edits were made with "+ Acad", as `scripts/handpass/ask-at-tracker.mjs` does.

## Readings taken in the drawings (each his to answer)

- **Undo's card names the row by its heading** ("Bandit"), and a Users row's card at another row names the row being
  lost ("Ace"), not the one pressed.
- **The card at Logout on the phone hangs inside the ☰ menu**, from its Logout, the form out of sight behind the menu —
  so his phone's card names a form he cannot see (the second line is what tells him).
- **The card at "New leave war"'s ✕ hangs inside the sheet**, so the sheet stays up under it; on the phone it covers the
  Name box and the top of the dates.
- **06A brings the form back just below everything pinned** (the top bar and Admin's own strip), never only below the
  top bar — under the top bar alone, the strip covered the Initials box (found while drawing).
- **The card's layer** is the highest layer among the pressed control's own parents + 5 (logged in `run.log`): 65 over
  the top bar, 445 inside the ☰ menu, 495 inside the squadron menu (490), 85 inside the Leave War sheet, 35 on a Users
  row. A build gives the card its own layer; these are the drawing's.

## The new part's measures (`measures.json`)

| | Card w × h | Gap to control | Card edge vs control | Question | Second line | Discard / Keep typing |
|---|---|---|---|---|---|---|
| 01 Undo, desktop | 300 × 111.7 | 8.5 (the button's box ends at 42.5) | right edges together (+0.6) | 13px bold, 1 line | "Bandit", 12px, 1 line | 70 / 94.7 × 36 |
| 02 Logout, phone | 300 × 119.7 | 9.8 | left edges together | 13px, 1 line | "Add a person", 1 line | 70 / 94.7 × 44 |
| 02 Logout, desktop | 300 × 111.7 | 9 | right edges together | 13px, 1 line | 1 line | 70 / 94.7 × 36 |
| 03 Anvil's row, desktop | 300 × 111.7 | 9 | right edges together | 13px, 1 line | "Ace", 1 line | 70 / 94.7 × 36 |
| 04 ✕, phone | 300 × 119.7 | 9 | right edges together | 13px, 1 line | "New leave war", 1 line | 70 / 94.7 × 44 |
| 06 149, phone | 300 × 119.7 | 9 | left edges together | 13px, 1 line | "Add a person", 1 line | 70 / 94.7 × 44 |
| 07 149, desktop | 300 × 111.7 | 9 | left edges together | 13px, 1 line | "Add a person", 1 line | 70 / 94.7 × 36 |

Every card stands inside the screen. Look A read back on each: surface rgb(20, 24, 29) — the squadron menu's own,
measured beside it in 06 and 07 — edge rgb(57, 66, 77) 1px, shadow rgba(0,0,0,.5) 0 10px 28px, corner 12px, second line
rgb(138, 150, 163). The real card in 05 measures 300 wide on today's lighter surface (`P5-real-card-phone`). Look A's
card is 112 / 120 tall where round one's (today's look) was 110 / 118 — the 13px and 12px words.

**Where the F pictures are (his D3374, 7 Dec 26):** the fact pictures named above (`F1a-…` to `F7-…`) are a check's pictures, not the cards', so they are kept off the project, in `D:/raptor-work/chat-308/walks/2026-12-07-g1-round2-facts/` on his PC (two weeks past merge live). The cards' pictures (01–07) and the page are here.
