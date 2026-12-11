# G1-6 brief — a fresh Fable's second check, the re-read against tonight's builds (8 Dec 26, the night)

Brief read: `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md` (Revision 2 over the body), on
`claude/msq-s1-guard-6ae5e1` at 50bd4228a (the branch moved to fccdf8473, a notes commit, while I read). Read only:
nothing run, nothing pressed, no file changed but this report. Read with it: its first Fable check; the KR plan §16.3's
G1-6 paragraph; the G1-3b, G1-2b and G1-4 reports; round three's page (cards 151, 152, 153, 154 parts 1–2) and its
README, pictures 11b and 14 opened; round four's page (156–158); the full rows D3442, D3436, D3413, D3613, D3349,
D1622, D2176, D1626, D3490, D3350; the People & accounts page's lines 185–197 and the Leave War page's line 72;
`[MSQ-PICK-GUARD]`, `[LW-SILENT-DROPS]`, `[LW-EVENTS-NOTE-UNDER]`; and the code named below, each line read where it is
cited. Paths are under `raptor-port/src/` unless said.

**Verdict: not ready to hand to a builder as written — but close, and nothing in it is blocked on him any more.**
Revision 2 was written before his D3436 and D3442 and before three builds. Five of its seven "Waits for his answer"
are now answered, so the build rule "only the drawn ones" (its item 6) is spent. What still stops a builder is not his
word but eight concrete faults the brief would lead to (F1–F8) and a set of stale names and lines (part 1). With those
folded in as a Revision 3, G1-6 can be built in three parts (part 4).

The faults that matter most: **F1** (a card for a window with no ✕ cannot be placed "at its top right corner" by the
card as built — it lands at the screen's corner); **F2** (on the Tracker's page the card's buttons take the Tracker's
own button look); **F3** (the two Leave War panels that do not block DO close on a tap outside — a click on a grid day
— and the brief says they have none; built as briefed that road stays silent, and built naively the day's window opens
before the question); **F4** (a grid day is not "a real control" by the brief's own test, so the card would hang from
the ✕ where he was told it hangs from the day); **F5** (the OIL tracker's two click-aways asked separately give two
cards for one click).

---

## 1. The re-read — every stale point, with its correction

### 1a. What his rulings since Revision 2 changed (the brief predates D3436 and D3442)

| Brief says | Now | Correction |
|---|---|---|
| Header, item 6: "G1-6b waits whole for the drawings"; "G1-6a, after his answer and drawings: the OIL award editor's own ask; the credit bar" | Answered: D3436 152 A (a window with no ✕ asks at its top right corner — "Edit details", "Edit poke-ball", the OIL award editor); D3442 readings 7, 13, 14, 16, 17; card 154 part 1 told him, as his rule, the holiday window's ✕, a click on another award, a tap on another day on his iPhone, Escape at a Leave War window (pages.txt l.94 of my extract — round three's page, part 1's "No picture here" line) | Strike item 6's "waits" list. Everything in the roll-call is buildable now except what part 6 below keeps apart. |
| "Waits" 1 — the schedule's Input pop-up "a filed item, not G1-6's" | Ruled: D3442 reading 14 ("asks after one change at a tap on its grey surround, as at its ✕"); card 154 part 1 ("its ✕ and Escape ask the same question the Inputs page's window asks, right under the ✕ … built with this same batch"); `[MSQ-PICK-GUARD]` says built WITH this batch | No builder is named anywhere (the plan, the handoff block, the backlog item — searched). Name one: part 4's **G1-6c**. |
| "Waits" 2 — corner or Cancel | D3436 152 A: the corner. "From Cancel" is dead | Strike "How it works"'s "where it has none: from its Cancel" and Readings' "where there is no ✕, from Cancel". See F1 for how. |
| "Waits" 3, row B′, Open item 3 — the credit bar "a reading, put to him" | Ruled: D3442 reading 7 (the person picked counts as one box — "picked with a reason typed asks, picked alone closes quietly"), reading 13 ("with no ✕, shows the question over its right end, named 'OIL credits · Cinch'"); card 154 part 1: a tap on another award asks under the award, "After Discard the tap does what it would have done: that award opens" | Row B′ is G1-6a's to build. Its count is **the picked one plus the bar's boxes** (`leavewar/ui/OilTracker.tsx` l.509 `picked`, l.238 `barBoxes`) — the brief's "the bar's own part … (`CreditForm`'s `onCount`)" leaves the picked one out and would never ask at "Cinch picked and a reason typed". |
| Row B′: "its ✕ chip, named 'Cancel' (`CreditForm.tsx` l.147)" | There is no ✕ chip in the tracker: the chip is drawn only when `onCancel` is handed (`CreditForm.tsx` l.148), and the tracker hands none (`OilTracker.tsx` l.910). Round three's README, fact 8, pressed it | Strike the chip. The bar's ways out: Save, a tap outside, the tracker's own ✕ / scrim / shield / Escape (those four are the sheet's ask, for the tracker's whole count). |
| "Waits" 5, F8 — the move band's Close "the planner's reading" | Ruled: D3442 reading 17 ("its strip's Close asks nothing, the window's own ✕ asks") | Cite it as his rule. See F8 for the trap under the band. |
| "Waits" 6 — Escape at a war sheet "told in one line" | Told on card 154 part 1 ("Escape at a Leave War window asks right under that window's ✕") | Done; cite it. |
| "Waits" 7 — the holiday form opened over by Every-Monday | Round four's card 157, not published yet, recommended A (ask) | G1-6b pins today, as briefed. If he answers A before G1-6b ends, it is G1-6b's (`ui/DaysWindow.tsx` l.289–290, the `side` swap) — say so in the brief. |
| Readings: "The second line's names — the OIL editor's part and the Tracker's two other windows need lines of their own (new words)"; F9: "the war sheets' labels are new words on the card" | Built and word-read: `ui/discard-names.ts` l.30–49 names every war sheet by its head (`sheetHead`, l.55), l.98 names any Tracker window by its heading; the names review lists "ST-02 details", "Edit poke-ball", "Flex settings", "OIL tracker" (`…-g1-2a-names-fable.md` l.53–61). D3442 reading 16 rules "OIL tracker" for the award editor and "Cinch, Sun 13 Dec" | The only new name is the bar's, **"OIL credits · Cinch"** (ruled) — see F6. No war-sheet label is handed to the card: the name is `DISCARD_NAMES.lwsheet({ head: sheetHead(panel) })`. |
| "the tap that raised it does nothing more" / F4's "Discard does what that click does today" | Unchanged, and now told to him for the award and the bar | Keep F4's rule everywhere: **Discard does exactly what that press does today.** See F3 for the one place a builder would break it. |

### 1b. Names and seams the builds changed

- **"Start once G1-2a is joined"** — G1-2a, G1-2b, G1-3b and G1-4 (a–d) are on the branch; G1-4's part (e) (the Users
  rows, `ui/UsersPanel.tsx`) is being built now. Correction: "start after G1-4's part (e) is committed; re-read
  `leavewar/ui/Sheet.tsx` and `SelectSheet.tsx` first — G1-4 changed both".
- **The helper is as briefed**: `ui/discard.ts` l.19–20 `DiscardForm { name, open, el }`, `askDiscard({ forms, at })`
  l.27. One card at a time: a second call answers the first "Keep editing" (l.28). The card drops itself when none of
  its forms is `open()` (l.45–48) — so each form's `open` must be **that form's**, never its row's (the `trk` row's
  `open()` is "any Tracker window up", `ui/guard.ts` l.160–161).
- **`ui/guard.ts` moved** (off limits, read only): `closeCalendar` l.185 (was 176); the `everywd` / `holiday` rows
  l.202–203 (were 193–194); `holimport` l.243 (was 234); `leaveFocusedBox` l.401–405 (was 386–390); `countsOf`
  l.523–527; `countAsks` l.529 (was 514); `formsAtRisk` l.533; `discardName` l.667; `guardRow` l.611. `formEl` (l.640) is
  **not exported**: a G1-6 caller finds its own form's element itself.
- **`discardName(f)` works only on a count it can trace**: for a war sheet it finds the panel through
  `state/guard.ts warSheetKeyOf` (l.217), which matches the very object the sheet's `count()` returns. Inside `Sheet.tsx`
  the sheet has its own panel: call the names table direct (`DISCARD_NAMES.lwsheet({ head: sheetHead(panelRef.current) })`)
  and skip `discardName`.
- **`DiscardMark` is `'undrawn'` alone** (G1-4, S1); G1-6 touches no mark. **`state/guard.ts`** gained `DiscardStep`,
  `WarSheet.goesAt`, `warSheetGoesAt`; the `Sheet` prop `goesAt` exists (`Sheet.tsx` l.451, l.496) — G1-6a leaves it alone.
- **The card's menu hosts** are now four (`ui/DiscardCard.tsx` l.92); none is G1-6's. Outside a host the card is always
  drawn by `portal` (l.213–215) — this is what makes F1 and F2.
- **`27-ask-card.css`** was changed by G1-2a, G1-3 and G1-2b (l.21–47). By F1's and F2's fixes G1-6 needs **no card
  layer of its own** except possibly one case (part 5, browser case 6); if a rule is needed it goes in the surface's own
  stylesheet, as the brief's planner recommends.

### 1c. Line numbers (each read at HEAD)

| File | Brief | Now |
|---|---|---|
| `leavewar/ui/Sheet.tsx` | count l.449; `countRef` l.502–503; `MARK` l.523; `onScrimClick` l.538, its close l.540; the scrim l.645; the shield l.176–205, its exempt list l.194, l.200, the close on `click` l.203; Escape l.561–588, the card test l.583, `closeRef.current()` l.585; the Tab hold l.602–623; the move band l.64–102, its `onClose` l.526 | prop l.450 / l.492; `countRef` l.508–509; `MARK` l.60, set l.529; `onScrimClick` l.544, close l.546; the scrim l.651; the shield l.177–205, exempt l.195, l.201, close l.204; Escape l.567–595, the card test l.589, `closeRef.current()` l.591; the Tab hold l.605–631; the band l.74–104, l.532 |
| `leavewar/ui/SelectSheet.tsx` | ✕ l.465; `<Sheet>` l.459 | ✕ l.467; `<Sheet>` l.461; `closeKeeping` l.394; the close on a grid click l.242 |
| `leavewar/ui/OpenDatesSheet.tsx` | ✕ l.210 | ✕ l.217; `<Sheet>` l.212 |
| `leavewar/ui/CreditForm.tsx` | chip l.147 | l.148 (never drawn in the tracker) |
| `leavewar/ui/OilTracker.tsx` | bar's tap outside l.411–421; click-away l.467–485; `eOpened` l.237 | l.412–421; l.469–487 (its `onClick` l.475–480); l.237 — unchanged otherwise; the count l.507–510; the bar l.910 |
| `ui/HolidaysPanel.tsx` | l.379 | l.381 |
| `ui/InputWindow.tsx` | pop-up l.1563–1573 | l.1567 (the veil's click l.1568), ✕ l.1573; `askClose` l.588; `close` l.567; Escape's `win &&` l.559 |
| `tracker/app/core.js` | Escape l.6889, l.6895; `closeInfo` l.5746; `closeEdit` l.4815; the doors' closer l.240–245 | l.6891, l.6897; l.5748; l.4817; l.242–243 |
| `tracker/role.js` | l.158–160 | `onTrackerFormCount` l.157, `trackerFormCount` l.159; `trackerFormWindow` l.170 |
| unchanged, checked | `ui/FloatWindow.tsx` (✕ l.269, Escape l.227–245, `closeRef.current()` l.241); `tracker/components/Modals.jsx` (l.242, l.261, l.273, l.305–307, l.317); `tracker/components/FlexSettings.jsx` (Escape l.64–72, scrim l.100, ✕ l.105, Cancel l.131); `EventSheet.tsx` (l.344 Back, l.202–208 `boxDone`, l.209 `typesBack`); `GradesSheet.tsx` (l.61, l.197, l.200, l.241); the five floating forms but the holiday's | — |

### 1d. Facts the brief states that the code does not bear out

- **Row A′, "a tap outside: none"** — wrong for the two counted ones. F3.
- **"the Tracker's own Escape (`core.js`) … run[s] before a card's — each stands aside"** — it does not run before: it
  is a **bubble** listener on the document (`tracker/App.jsx` l.119, l.142), and the card's Escape is a **capture**
  listener that stops the key (`ui/sheetfocus.ts` l.186–200), so the Tracker's two Escape branches never hear an Escape
  the card takes. Nothing to build there. The flex settings' own Escape is a capture listener (l.64–72) and does need
  the change — F7.
- **"`FRAME` holds `[role="dialog"]`, so the card is drawn inside the frame by itself"** — true for a war sheet, a
  floating window and the flex settings (each `role="dialog"`); **false for "Edit details" and "Edit poke-ball"**
  (`Modals.jsx` l.242, l.306: `class="modal"`, no role) — round three's README fact 7 says the same. F1.
- **The roll-call's "twelve" head ✕** — twenty-two `button.x` stand in a `.bidsheet-hd` under `leavewar/ui/`, in
  seventeen files (grep at HEAD): the brief's twelve, plus `BidPicker.tsx` l.1323, l.1424, l.1519, l.1638,
  `ClosedNoteSheet.tsx` l.69, `EventsSheet.tsx` l.246, `GradesSheet.tsx` l.200, `PersonWindow.tsx` l.246,
  `RemarksSheet.tsx` l.53, `SettingsSheet.tsx` l.231; `EventSheet.tsx` l.344 is "Back". The roll-call test and the size
  must count twenty-one.

---

## 2. Does it read his rulings right

**Right:** 140 A (✕ and Escape ask, Cancel never); 141 A and D1622 (the Input window's own question, never doubled);
121 A (a tap outside a sheet that closes on it); D2176 as narrowed; 144 A (each form on its own); the first check's F1
(Escape never saves a blur-only box) — nothing since changes it; F4's "Discard does what that click does today", now
the very words card 154 told him for the bar.

**To correct, each against a ruling:**
1. **D3436 152 A** — the corner, not Cancel; and the brief has no way to build the corner (F1).
2. **D3442 reading 7** — the bar's count includes the person picked (part 1a).
3. **D3442 reading 13** — "over its right end", and the name "OIL credits · Cinch": as built the card would print
   "OIL credits, Cinch" (F6).
4. **D3442 reading 14** — the pop-up asks at its surround as at its ✕, its own question, one change; nobody is named
   to build it (part 4, G1-6c).
5. **D3442 reading 16** — the award editor's card reads "OIL tracker"; a one-day window "Cinch, Sun 13 Dec" (both
   already what the names table gives).
6. **D3442 reading 17** — the strip's Close asks nothing, the window's own ✕ asks (F8).
7. **Card 154 part 1, "a tap on another day on your iPhone … asks, right under … the day"** — the brief's own control
   test would hang it from the ✕ (F4).

**Built on a reading he has not answered** (none is new in Revision 2; each must stay marked in the report):
- the Tracker's "Edit poke-ball" and flex settings count as forms (G1-1's reading of "every window he fills in"; 152 A
  itself names "Edit poke-ball", so only the flex settings rest on the reading alone);
- blur-first at a ✕ and a tap outside (the builder's fix for his iPhone; a desktop already does it);
- for the two panels that do not block, after Discard the day's own window opens (F3 — "what the press does today");
- the day list's award editor replaced by another award's `Edit…` asks nothing (the brief's row B″);
- a new drag over the Selected-days panel re-aims it and drops its typing, asked nowhere (part 6, item 2).

---

## 3. What a builder would get wrong — the findings

### F1 — A card for a form with no ✕ cannot stand "at its top right corner" as the card is built; it lands at the screen's corner
**Where:** "How it works" ("where it has none …"); the first check's answer 2 ("`AskCard.tsx` l.240, l.258–261 already
does this with no control"). Code: `ui/DiscardCard.tsx` l.213–215 — outside a menu the card is always drawn with
`portal`; `ui/AskCard.tsx` l.307 — with no control a portalled card goes to `document.body`; l.260–263 — with no
control it measures `c.parentElement?.closest(FRAME)`, which on the body is nothing, so it stands at the **screen's**
right edge, 48px down.
**Failure:** Escape on "Edit details": the card appears at the top right of the screen, over the top bar, nowhere near
the window — not picture 10. The same for the award editor on bare page (12b) and the credit bar (11b: it must stand
**above** the bar, which is at the screen's foot). A builder who notices will reach into `ui/discard.ts`,
`ui/DiscardCard.tsx` and `ui/AskCard.tsx` — off limits, and two builders would both do it.
**Fix — add to "How it works", for both builders, and no shared file changes:**
> **A form with no ✕ gets a stand-in for the ✕ it does not have, and the card hangs from that.** Before `askDiscard`,
> make one empty `span` (`aria-hidden`, no pointer events, 44px wide, no height) whose right edge is 8px in from the
> form's right edge and whose lower edge is 39px under the form's top; hand it as `at`; remove it when the promise
> settles. `AskCard` then places the card by its ordinary rule (9px under the control, right edges together, the pointer
> 22px from the card's right — l.253–265): exactly the "8px in, 48px down" of pictures 10 and 12b. Where there is no room
> below (the credit bar, at the screen's foot) `AskCard` itself puts the card above (l.258–259), the pointer down at the
> bar's right end: picture 11b.
> **Where the span lives:** for the Leave War's two (the award editor `.oil-e.editing`, the bar
> `[data-testid="oil-credit-panel"]`) inside the form itself, so it follows a scroll of the list and the card is drawn
> inside the tracker's sheet (give the form `position: relative` only if it is not positioned already — check, do not
> assume); for the Tracker's two (`#infoModal`, `#editModal`) **on `document.body`, `position: fixed`, from the
> window's measured place** — F2 says why.
> **Assert in the browser file, never in jsdom:** card's right = form's right − 8 (±1); card's top = form's top + 48
> (±1), or for the bar card's bottom = bar's top − 9 (±1); the point at the middle of Keep editing is Keep editing.
One small helper each side is fine (`leavewar/ui/` and the app's Tracker file of F7); they share no file.

### F2 — On the Tracker's page the card's buttons take the Tracker's own button look
**Where:** the brief's Tracker lines; nothing warns of it. Code: `tracker/tracker.css` l.48 wraps every rule in
`#page-tracker`; l.162 `select,button,input{background:var(--panel2);color:var(--ink);border:1px solid var(--line);
border-radius:7px;padding:6px 9px;font-size:12.5px}`, l.166 `button:hover{border-color:var(--accent)}`, l.167
`button.primary{background:var(--on);…}` — an id and an element, so each beats the card's own `.askcard-btns .abtn`
(`ui/scheduler/27-ask-card.css` l.19) and the app's `.abtn.danger` / `.abtn.primary`. `AskCard.tsx` l.307 draws a
portalled card into the control's window, **else into its page** — for any control inside the Tracker that is
`#page-tracker`; the flex settings' window (`role="dialog"`) is inside it too.
**Failure:** at the flex settings' ✕ and at "Edit details", Discard and Keep editing are drawn as Tracker buttons — the
wrong fill, edge, corner radius, padding and size; Keep editing loses its filled look. Not look A (his D3614), not
picture 10; the drawing check goes red. The file's own head says how the Tracker solved this before: its details
bubble is hung on `<body>` (l.14–16).
**Fix — add to G1-6b's Tracker lines:**
> **Every card for a Tracker form is drawn on `<body>`, never inside `#page-tracker`.** The control handed as `at` is
> always a stand-in on `document.body` (F1's span, `position: fixed`): for "Edit details" and "Edit poke-ball" at the
> window's corner; **for the flex settings, laid exactly over its ✕** (the ✕'s own measured box), not the ✕ itself — so
> `AskCard` finds no window and no page and draws on the body, at its own layer 415 (`.ac-over`), above the Tracker's
> surround (90), windows (91) and flex window (70).
> **Test, in the browser:** the computed background, border, radius, padding and font size of `discard-go` and
> `discard-stay` on the Tracker equal those of the same card raised from a floating window's ✕ on the Inputs page.

### F3 — The two Leave War panels that do not block DO close on a tap outside — a click on a grid day — and the question must come before the day's window opens
**Where:** row A′ ("a tap outside: none"); "Tests first" ("the two non-blocking sheets: a press outside → nothing (as
today), their ✕ asks"). Code: `leavewar/ui/gridclick.ts` l.18–29 — a document click on a grid cell (`cell-`, `event-`,
`req-`, `avail-`) closes the panel; used by `SelectSheet.tsx` l.242 (`closeKeeping`) and `ReqPanel.tsx` l.58. Both
panels are counted (`SelectSheet.tsx` l.449, `ReqPanel.tsx` l.116). It listens on the **bubble** phase on purpose
(l.9–13); React's own click for the day (`MatrixRows.tsx` l.460, `setOpen`) runs first, at the app's root.
**Failure, as briefed:** Saber drags Cinch's 14–16 Dec, types "Family trip", picks AM, then clicks Ranger's 16 Dec: the
panel closes, AM and the words go, Ranger's window opens, nothing asked — the commonest tap outside on the Leave War,
and the one card 154 told him asks. **Failure, built naively** (the guarded close put into that bubble listener): the
question comes up with Ranger's window already open over the panel; Keep editing leaves a window he never chose.
**Fix — replace row A′'s "a tap outside" cell and add under "How it works":**
> Row A′: "`ReqPanel`, `SelectSheet` — counted: **a click on a grid day closes them and opens that day**
> (`gridclick.ts`); Grades, a person's window — not counted, no tap outside."
> **The grid click is asked on the way down and held.** Where the panel's own count asks (`countAsks`), a capture
> listener **on the grid's own element** (`.mx`, the element `gridclick.ts` l.24 tests — below the document, so a
> drag's own trailing click, swallowed at the document with `stopImmediatePropagation`, `select.ts` l.519–526, never
> reaches it) stops the click and asks, the card from the day (F4). **Keep editing:** nothing closes, nothing opens.
> **Discard:** the panel is closed by its own close (`closeKeeping` / `onClose`, committed at once), then the held day
> is pressed (`td.click()`) — the day's own window opens, as that click does today. Fewer than two boxes: nothing is
> stopped, today's bubble listener closes it as today. `gridclick.ts` itself is left as it is.
> **Tests, red first:** two boxes, a click on another day → the card from that day, the panel open, the day's window
> **not** open; Keep editing → the same, caret back; Discard → the panel gone, the day's window open, what
> `closeKeeping` keeps kept and nothing else written; one box → today; a second drag over the grid with two boxes typed
> → no card (pin today — part 6, item 2); the Required panel the same with its number and mode.

### F4 — A grid day is not "a real control" by the brief's own test: the card would hang from the ✕ where he was told it hangs from the day
**Where:** Revision 2's F5 ("`lastPressed()` … only where it is a real control (it matches the listener's own list of
pressable things)" and "a grid day is a real control"). Code: `ui/lastpress.ts` l.6 — the list is buttons, links, tab
stops and boxes; l.10 — anything else returns the element itself. A day is a plain `td` with a click handler
(`MatrixRows.tsx` l.456–463), and a tap usually lands on the box inside it (`span.c`, l.465).
**Failure:** the builder applies the list: a day does not match, so the card goes to the sheet's ✕ — against picture
14 and card 154's "right under … the day". Or he hands `lastPressed()` as it is: the card hangs from the little box
inside the day, or from the bare `td` on one tap and the box on the next.
**Fix — replace F5's sentence with:**
> **A tap outside hangs the card from what was tapped where that is (a) a control by `lastpress.ts`'s own list, or (b)
> a grid day — `target.closest('.mx td[data-testid]')` whose test id starts `cell-`, `event-`, `req-` or `avail-`
> (`gridclick.ts` l.16), the `td` itself handed, never the box inside it; (c) in the OIL tracker, an award's own box
> (`.oil-e`) or a name's (`[data-oilpick]`). Anything else — a scrim, bare page, a heading — is no control: the form's
> ✕, or F1's stand-in where it has none.** Take the element from the event the listener itself heard (`e.target`), not
> from `lastPressed()` — the listener has it in hand, and `lastPressed()` is one more thing that can be stale.

### F5 — The OIL tracker's two click-aways, each asking by itself, give two cards for one click
**Where:** Revision 2's F4 (the award editor's click-away asks) and item 6 / row B′ (the bar's tap outside asks).
Code: the bar's fold is a document `pointerdown` listener (`OilTracker.tsx` l.412–421); the editor's is a document
`click` listener (l.469–487); both can be armed at once (an award open for editing while a person is picked — nothing
prevents it). `ui/discard.ts` l.28: a second ask answers the first "Keep editing".
**Failure:** Cinch picked and "Weekend recovery" typed in the bar, Drifter's 3 Jan award open with two boxes changed; a
click on Drifter's 14 Mar award. The bar asks; the editor asks an instant later, silently answering the bar's card
"Keep editing"; he presses Discard on the one card he sees: the editor's change goes, the held click goes through, and
the bar is still there half typed — or, built the other way round, the bar folds unasked. Also, as the first check
said, the bar's listener is on `pointerdown`, so asked there it would ask at a slide of the list (his D2175).
**Fix — replace the two with one:**
> **One listener, one question, for whatever that click would close.** In `OilTracker.tsx`, a single document `click`
> listener on the way down (keep the editor's own press bookkeeping, l.473–476, word for word) works out what this
> click closes: the editor, if the click is outside it (today's test, l.478) and the editor's own boxes ask (2 or more
> — `editBoxes`, l.507); the bar, if the click is outside the bar, not on a name and not in the date calendar (today's
> test, l.416) and `picked + barBoxes` is 2 or more. A click that closes the whole tracker (its head ✕) is not this
> listener's: it stands aside and the sheet asks once for the whole count (F4 of the first check, unchanged).
> - Neither asks → exactly today: the editor closes on the click; the bar folds — **move the bar's fold from
>   `pointerdown` to this click** for every case, and pin that a slide of the list folds nothing (D2175's rule, now the
>   bar's too; name it in the report as a change he can feel: the bar folds on the let-go, not the touch).
> - One or both ask → the click is stopped and held; **one** `askDiscard` naming each form that asks, the editor first
>   ("OIL tracker" — D3442 reading 16; the bar "OIL credits · Cinch" — reading 13, F6), from the thing clicked (F4's
>   rule), or F1's stand-in on the form the click would close (the editor's where both).
> - **Discard:** each named form closed by its own way (`setEditId(null)`; `setSel(new Set())`), committed, then the
>   held click pressed again — another award opens, a name is picked (card 154's own words). **Keep editing:** nothing.
> - Every test proves the OIL record holds what it held before — by the card, by Discard and by Keep editing.

### F6 — "OIL credits · Cinch" would be printed "OIL credits, Cinch"
**Where:** nothing in the brief; his D3442 reading 13 names the bar "OIL credits · Cinch" — the bar's own words
(`OilTracker.tsx` l.910). Code: `ui/DiscardCard.tsx` l.186 prints every name through `oneName`, and
`ui/discard-names.ts` l.19 turns a middle dot inside a name into a comma (the rule that made "New input, Dec 15").
**Failure:** the builder hands the ruled name; the screen reads "OIL credits, Cinch"; a test that reads the card's text
against his words fails, or is written to the comma and nobody notices the words are not his.
**Fix:** it is a one-line choice, and not the builder's. Recommended: **build his words exactly.** Add to
`ui/discard-names.ts` a name the card prints as given (for instance a `whole` mark on the name, read by `NamesLine`),
used for this one name — which needs the coordinator's grant of `ui/discard-names.ts` and one line of
`ui/DiscardCard.tsx` to G1-6a, named in the brief. The other way — keep the comma rule and tell him the card reads
"OIL credits, Cinch" — is consistent with every other name but is not what he approved. Either way a test pins the
exact string, and with several people picked the bar's own "OIL credits · Cinch, Drifter +2" (l.910, `namesOf`).

### F7 — The flex settings' Escape closes the window under the card; and the Tracker's other keys act behind it
**Where:** "the flex settings' Escape … stands aside" (true, but no how); nothing on the other keys. Code:
`FlexSettings.jsx` l.64–72 — a document capture listener with no `defaultPrevented` test; the card's Escape joins the
app's list (`sheetfocus.ts` l.186–200), whose one document capture listener is added when the list goes from empty to
one (l.207) — so which of the two hears the key first depends on what else is open. `core.js handleDeleteKey` l.6903 and
`handleUndoKey` l.3600 act when the keys are on a button — and under the card they always are (Keep editing holds them).
**Failure:** (a) the card up over the flex settings, Escape: the flex window closes under the card (or asks again and
replaces the card) instead of Keep editing. (b) the card up over "Edit poke-ball" in Edit chart layout with a line
selected: Delete or Backspace deletes the line behind the card (l.6913–6916); Ctrl+Z undoes a chart step behind it
(l.3605–3608).
**Fix — add to G1-6b:**
> - `FlexSettings.jsx`'s Escape: first lines `if (e.defaultPrevented) return;` and `if (document.querySelector('.askcard')) return;`
>   — left to the card, whichever listener runs first.
> - **While the Tracker has asked and not been answered** (one flag in `core.js`, set as the seam is called, cleared as
>   its promise settles), `handleDeleteKey` and `handleUndoKey` return at once — as both already do behind the
>   Tracker's own question (`dlg`, l.6908, l.3606). This is two lines in `core.js` beyond "its Escape and close roads":
>   the brief's off-limits line must grant them.
> - **The seam** (`tracker/role.js`, beside `onTrackerFormCount`): the app installs one function, the Tracker calls it
>   at its three forms' ways out with the window's id (`infoId`, `editId`, `flexWinOpen`) and the way's own element (the
>   flex ✕, or none), and gets back a promise — true: close as today; the Tracker never imports the app. Installed from
>   a **new file of the app** (not `ui/guard.ts`, which is off limits) loaded with the app (`ui/App.tsx`, one import).
>   It finds the form with `formsAtRisk([], r => r.id === 'trk')` narrowed by `trackerFormWindow(f.count) === id`, names
>   it with `discardName(f)`, and hands `open: () => trackerFormWindow(f.count) === id` and `el` the window's own
>   element (`#infoModal`, `#editModal`, `#trkFlexWin`). No form asks → it answers true at once, in the same turn, so
>   one box still closes without a flicker.
> - **Tests:** the flex window open and changed twice, card up, Escape → the window still open, the card gone, with
>   another Escape-list entry open first and without; the card up over "Edit poke-ball", a line selected, Delete → the
>   line still there; Ctrl+Z → no step undone.
> - **Nothing to build** in `core.js`'s two Escape branches beyond asking in place of `closeInfo()` / `closeEdit()`
>   (l.6891, l.6897): the card's Escape never reaches them (part 1d).

### F8 — Under the move strip the card's own buttons are locked
**Where:** F8 of the first check / D3442 reading 17 ("the window's own ✕ asks"). Code: `Sheet.tsx` l.96–101 — where the
strip marks the window read only, `holdReadOnly(panel, '.bidsheet-hd, .moveband-slot')` makes every other part of the
panel `inert` and greyed, **and a part drawn later too** (`ui/heldro.ts` l.9, l.31–32). The card for the ✕ is drawn
inside the panel (`AskCard.tsx` l.307), as a new child. The Input window already lists its own card as live for this
reason (`InputWindow.tsx` l.253, `.inped-xask-at`).
**Failure:** his squadron changes under a half-typed Leave War window; he presses its ✕: the card comes up greyed and
dead — neither Discard nor Keep editing can be pressed; only Escape or a tap elsewhere gets him out, and the window
cannot be closed by its ✕ at all.
**Fix:** `Sheet.tsx` l.100 reads `holdReadOnly(panel, '.bidsheet-hd, .moveband-slot, .askcard')`. Tests, red first:
under the read-only strip, two boxes, the ✕ → the card, Keep editing pressable and Discard closes it; the strip's Close
→ closed, no card (reading 17); nothing saved by either (his D2243 Q7).

### F9 — The refused-name case of Revision 2's F7 cannot be met, and its natural shortcut loses a rename without a word
**Where:** Revision 2 item 4, F7 ("a preset's name box refused … the refusal must not be said under the card, and after
Keep editing the box still holds what he typed … STOP if `EventSheet.tsx`'s box must change"). Code: `EventSheet.tsx`
l.364–368 — on leaving, a refused name is put back to the stored one at once (`e.target.value = d.name`) and its
reason shown (`boxDone`, l.202–208) — today, on a desktop, at any click that leaves the box.
**Failure:** "still holds what he typed" is not how the box behaves anywhere, so the builder stops (an hour lost in an
unattended run) — or wraps the blur in the doors' "say nothing" switch (`whileClosingForDoor`), and then Keep editing
leaves him in the sheet with his new name silently gone and no reason shown.
**Fix — replace that case with:**
> Blur-first at a tap outside does **what a desktop's click outside does today, no more**: the box's own leave runs —
> saved, or refused with its sentence shown and its old value back. Never inside `whileClosingForDoor`: with Keep
> editing someone is there to read the sentence. Then the card asks about the event's counted boxes only. Test: the
> presets opened from an event with two boxes changed, a preset's name retyped to a name already taken and still
> focused; the shield's tap → the box shows the old name, the reason is shown, the card stands; Keep editing → the
> sheet as it stood, the reason still readable; Discard → closed, as today. No STOP: `EventSheet.tsx`'s boxes do not
> change.

### F10 — The shield, Escape and Tab hold: confirmed, with the exact lines
The brief's three "stand aside" points for a card hung **outside** the panel (the squadron button, a grid day) are each
real at HEAD, and each is a one-line change in `Sheet.tsx`:
- the shield: a tap on the card is eaten and, on its click, **closes the sheet** (l.202–204) — add
  `.askcard` to the spared list at l.195 (`'.bidsheet, .dcal-layer, .sheet-part, .askcard'`);
- Escape: l.589 tests for a card **inside** the panel only; the sheet's listener was added before the card's, so it
  hears the key first and would ask again (replacing the card, which then jumps to the ✕) — l.589 becomes
  `if (document.querySelector('.askcard')) return`;
- the Tab hold: l.625 pulls the keys back into the panel from a card outside it — treat a card as inside
  (`inside`, l.621: add `|| !!el.closest('.askcard')`), and leave Tab to the card while the keys are in it.
Round three's README fact 11 found the same hold on the drawings ("the keys could not be put on the drawn card").

### The caller's five named traps, in one place
- **The blur-only boxes on his iPhone:** press only, never Escape (the first check's F1 — kept; `OilTracker.tsx`
  l.158 "OIL lasts"); only the head ✕ and a tap outside blur, never another button (`GradesSheet.tsx` l.241 would add
  the new grade twice); do today's leave, never the doors' silent one (F9); and blur **before** counting — a held
  bid's words are saved by that blur exactly as a desktop click saves them today (`BidPicker.tsx` l.513–528), then the
  count is read.
- **The window's own question never doubled:** `InputWindow.tsx` never passes FloatWindow's new prop (its ✕ is
  `askClose`, l.1503; its Escape marks the key used before the shell hears it, l.544–545); the pop-up's new question is
  its own "Close it and lose them?", never `askDiscard`; at a pick, the switch and Logout G1-2b / G1-3b close it by its
  quiet close (`ui/guard.ts` l.180) — pin all three again with the pop-up's card **standing** when the door is pressed.
- **Escape order:** the card's Escape is the app's list (document, capture). Ahead of it or beside it: the war sheet's
  (document capture, added earlier — F10), the flex settings' (document capture — F7), the Input window's (document
  capture; untouched). Behind it, cut off by it: the floating windows' (window, bubble, tests `defaultPrevented` —
  nothing to add), the Tracker's own (document, bubble — nothing to add).
- **A tap outside that lands on another control:** "Discard does exactly what that press does today." A blocking war
  sheet's shield or scrim: nothing more (the day is not opened, the squadron menu is not opened). A panel that does not
  block, on a grid day: the day opens (F3). The OIL tracker: the award opens, the name is picked (F5). The Tracker's
  surround: nothing more — the surround took the press, on his iPhone too (it covers the top bar; the tap "aimed at ☰"
  lands on the surround, so the card stands at the window's corner, 152 A, never from ☰).
- **A window with no ✕:** F1 and F2.

---

## 4. The split, the files, the order

**Yes, split — into three, not two.**

| Step | What | Files it owns | Size |
|---|---|---|---|
| **G1-6b** | The floating windows (the two settings windows, a holiday, Every Monday, the Calendar) by one prop on the shell; the Tracker's three across a new seam; F1 (the Tracker's side), F2, F7; the holiday-over-Every-Monday pin | `ui/FloatWindow.tsx`, `ui/InputsSettings.tsx`, `ui/SansSettings.tsx`, `ui/HolidaysPanel.tsx`, `ui/EveryWeekday.tsx`, `ui/DaysWindow.tsx`; `tracker/role.js`, `tracker/components/Modals.jsx`, `tracker/components/FlexSettings.jsx`, `tracker/app/core.js` (the two Escape branches, the flag and its two guards — granted by name); one new app file for the seam's install and one import in `ui/App.tsx`; its tests and one browser file | about 5–6 h |
| **G1-6c** | The schedule's own Input pop-up: its ✕, Escape and a tap on its grey surround ask "This input has unsaved changes. Close it and lose them?" after one change, the card under its ✕ (pictures 09a, 09b; D3442 reading 14; D1622; 141 A); Cancel closes | `ui/InputWindow.tsx` (l.559 drop `win &&` for the ask; l.1568, l.1573 → `askClose`; the card of l.1523–1533 drawn in the second shape too; `bringForward` only for the window shape), its stylesheet `ui/scheduler/25-inputs-calendar.css` if the card's anchor needs it, its tests | about 2 h |
| **G1-6a** | The Leave War: the guarded close on all twenty-one head ✕; the scrim, the shield and Escape; blur-first for a press; F3, F4, F5, F6, F8, F9, F10; F1's Leave War side | `leavewar/ui/Sheet.tsx` and the seventeen sheet files, `OilTracker.tsx`, (`gridclick.ts` read only), one new helper under `leavewar/ui/`; by grant, one name line in `ui/discard-names.ts` and one in `ui/DiscardCard.tsx` (F6); its tests and one browser file | about 8–9 h (the brief's 6–7 h was for twelve ✕ and without F3 and F5) |

They share no file once F1 and F2 are built as written (no change to `ui/discard.ts`, `ui/AskCard.tsx` or
`27-ask-card.css`), so **any two may run side by side**, each beside G1-5, never beside a builder in the guard's core
(D3490) — and G1-6c beside nothing else that touches `InputWindow.tsx`.

**Order, if one at a time: G1-6b, then G1-6c, then G1-6a.** G1-6b and G1-6c rest wholly on answered rulings and on
files tonight's builds have finished with. G1-6a is the earned-leave one, the largest, and the only one with points
still for his look (part 6) — and `Sheet.tsx` / `SelectSheet.tsx` are fresh from G1-4. All three still reach the batch
together (the merge boundary, F20).

---

## 5. Tests

**Unable to fail on the old code, or to prove the thing, as the brief words them:**
- "the two non-blocking sheets: a press outside → nothing (as today)" — passes on any press that is not a grid day, and
  hides F3. Replace with F3's.
- "the card at the control" asserted in jsdom — jsdom lays nothing out; every placement claim (F1, F2, F4, the ✕)
  belongs to the browser file, with measures.
- "Escape on the card → the sheet still open" for a card inside the panel passes today (l.589 already stands aside);
  the failing case is the card **outside** the panel (F10).
- "the flex settings' and the Tracker's Escape do not close the window under the card" — the Tracker half passes on
  the old code (part 1d); the flex half must be run both ways round (F7).
- "Cancel → closes, no card" and "one box → closes quietly" are pins: list them apart, as G1-3b's and G1-2b's reports
  do.

**Missing:**
1. Save with two boxes changed → saved, closed, no card — at every form (the first check's F3, kept).
2. A door while a G1-6 card stands (a pick by the keys, Logout): the standing card is replaced by the door's, one card,
   never two; and the pop-up's own card standing at a pick: closed quietly, never doubled.
3. The card dropped when its form goes by another road (an Undo closes the panel; the Tracker's window closed by a
   door): `open` false → no card left on screen.
4. The ✕ pressed again by a pointer while the card stands → Keep editing, nothing closes (a press off the card).
5. `closeKeeping` at Discard: a held bid's words changed **and** two other boxes → exactly the one write the ✕ makes
   today; at Keep editing nothing is written beyond what the blur itself saved.
6. The OIL record byte-for-byte the same after the card, Keep editing and Discard, at the editor, the bar and the
   tracker's own ✕ (the first check's F4 — kept) — and "OIL lasts" focused and changed: Escape → not saved.
7. F8's two under the strip; F5's both-forms click; F6's exact string; F9's refused name.
8. The roll-call test over **twenty-one** `button.x` in a `.bidsheet-hd` (Back alone excepted by name), and one over
   every `<FloatWin`: the five counted forms pass the prop, the Input window and the four show-only windows do not.
9. The existing tests whose premise changes must be found before building, not after a red run: at HEAD, unit files
   that press `sheet-scrim` 10, `bid-cancel` 12, `sel-cancel` 3, `war-cancel` 2, `event-cancel` 2, `oil-close` 3,
   `win-days-x` 5; browser files `bid-cancel` 4, `win-days-x` 4, `win-inputsset-x` 4, `sheet-scrim` 2, `oil-close` 2.
   Each that fills two boxes and then closes is re-pointed with its ruling named; several browser files run only on
   GitHub — run those files here, under the lock, before the report.

**Browser cases (Playwright, his iPhone's size 402 × 874 with touch, and a desktop), each with the point at the middle
of Keep editing being Keep editing:**
1. "New leave war", two boxes: its ✕ (phone) — picture 04 of round two; a tap on the squadron button (phone) — the card
   from the button, the sheet still open after a tap on Keep editing; a click beside the sheet (desktop) — from the ✕.
2. Picture 14: Cinch's 13 Dec window, a tap on Ranger's 16 Dec — the card from the day, second line "Cinch, Sun 13
   Dec"; Discard → the window gone, Ranger's **not** opened.
3. F3: the Selected-days panel, a click on another day (desktop) and a tap (phone) — Discard → that day's window open.
4. The keyboard on his iPhone (142 A): Keep editing at a war sheet's ✕ → the caret in the box and the keyboard up.
5. Pictures 12a, 12b, 11a, 11b: the award editor and the bar, with F1's measures.
6. **A raised sheet** (the New-period sheet asked for from the Calendar's holiday form on his iPhone — its scrim 480,
   the sheet 481, `leavewar/ui/bidpicker.css` l.54–55): a tap behind it lands on the Calendar, and a card drawn there
   stands at 415 inside a window at 411 — under the sheet's layers. Press it and see; if Keep editing is not the point
   at its middle, this case hangs the card from the sheet's own ✕ instead (the builder's reading, named).
7. Picture 13: the holiday window's ✕ (desktop and phone — on a phone the window is a foot panel; the card must not
   pull it tall or be cut by it). Escape on the front window of two.
8. Picture 10: "Edit details", Escape and a tap on the surround (phone: the tap aimed at ☰) — F1's measures, F2's
   button look; the flex settings' ✕, scrim and Escape; "Edit poke-ball"'s surround closing the syllabus editor too
   after Discard.
9. Pictures 09a, 09b: the pop-up's ✕, its surround, Escape — one change; the card under the ✕; Cancel closes.

---

## 6. Kept apart — what needs his word, or the coordinator's, first

**For him (none blocks G1-6b or G1-6c; items 1–3 ride with G1-6a's look):**
1. **The bar's name on the card** — "OIL credits · Cinch" as he approved, or "OIL credits, Cinch" as every other name
   with a dot is printed (F6). *Recommended:* his words exactly; it is the coordinator's grant, and he is told only if
   the comma is kept.
2. **A second drag while the Selected-days panel is half typed** re-aims the panel and drops what was typed, nothing
   asked (`gridclick.ts` l.5–6 — "a new DRAG replaces what the panel is acting on"). No answer of his names it; it is
   the Leave War's twin of card 157. *Recommended:* left as today and told as a fact with 157; asking there is a new
   ruling.
3. **Picking another person while the credit bar is half typed** empties the bar's boxes without a word (the bar is
   drawn afresh for each set of people — `OilTracker.tsx` l.910). Not a ✕, Escape or tap outside. *Recommended:* a
   fourth line of `[LW-SILENT-DROPS]`, put to him with its three.
4. **The bar now folds on the let-go, not the touch** (F5) — needed so a slide of the list never asks. *Recommended:*
   told in the report with the look; nothing to answer.
5. **Card 157** (a holiday, then a weekday's heading) is not answered: G1-6b pins today. If A, it is G1-6b's.
6. **Pictures 12a, 13 and 14 were drawn but are not on the page he read** (part 1 says "No picture here"). His rule
   covers each, and he was told in words. *Recommended:* add the three to the page for his morning look (D1625); the
   build does not wait.

**For the coordinator, before a builder starts:**
- name G1-6c's builder and file it (`[MSQ-PICK-GUARD]`);
- grant G1-6b the two guards in `tracker/app/core.js` (F7) and the one import in `ui/App.tsx`;
- grant G1-6a the F6 lines, or decide the comma;
- write Revision 3 from part 1 and F1–F10, striking Revision 2's item 6 and its "Waits" 1–6.

## Not found, said so
- No fault in the first check's F1 (Escape never saves), F3 (ask at the way out, never inside the close) or F6 (the
  blur rides the guarded close) — each still holds against the code at HEAD.
- The floating windows' Escape needs no second mark (the first check's F10) — confirmed (`FloatWindow.tsx` l.229;
  `sheetfocus.ts` l.199).
- I did not check whether `.oil-e.editing` and the credit bar are positioned elements (F1 tells the builder to check),
  nor press anything: every "today" above is read from the code, and round three's README where it says it pressed.
- A problem living only in stored data: none raised.

**Size of this check's own findings:** F1, F2, F3, F5 large (each changes how a part is built); F4, F7, F8, F9 medium;
F6, F10 small. Revision 3 is about an hour's writing.
