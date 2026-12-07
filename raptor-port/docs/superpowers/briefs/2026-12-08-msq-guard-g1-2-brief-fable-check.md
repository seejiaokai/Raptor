# G1-2 brief — a fresh Fable's check (8 Dec 26)

Brief read: `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md`. Read only; nothing run, no file changed but this report. Checked against the full rows (D3349, D3364, D3413, D2825, D2594, D2627, D2821, D2592, D3365, D1626, D3225, D3350, D3423), the People & accounts page (lines 185–196), the KR plan §5, §14 risk 7, §16, both drawings' READMEs and SUMMARY, the earlier reads, and the code as it stands at `d4220d66d`.

**Verdict: not ready to hand to the builder as written.** The order (step 3a), the carried answer and the choke point are right and match the plan. But twelve points below would have the builder build the wrong thing or pass its tests on an app that fails in the hand. The four that matter most: F1 (the card has nothing to hang from at most presses, and the brief tells the ☰ menu to close first), F2 (the caret never comes back in the real app), F3 (the bell doors rebuild their opts, so the carried answer is lost and the card asks twice), F4 (the choke point throws on two roads G1-2 must not ask at).

Code claims checked and true: `ui/guard.ts closeOpen` l.391–406 and `leaveFocusedBox` l.386–390 (the blur comes first, inside the closing); `formsAtRisk` l.518–527; `guardAsk` l.607; `state/pick.ts pickWillAsk` l.52, `pickFrom` l.98, `afterAsk` l.106; `state/doorwait.ts closeThenEnter` l.71; `state/belltap.ts enterForLine` l.76 (its own `closeOpen`, l.83), `openBellRequest` l.99; `state/store.ts landOwn` l.151, `landAfterAsk` l.184, `landThrough` l.195 (`closeOpen`, l.200), `ownFirst` l.328, `switchFrom` l.910, `afterSwitchAsk` l.922; `ui/topstate.ts bellTap`'s OIL tap l.88, `openNotice` l.207, the holiday's line l.225, `offCaret` l.332; `ui/OilDayList.tsx openInput` l.147–153; `ui/AskCard.tsx` has the second line (`sub`, l.200, l.298).

---

## The four questions

**1. ✕, Escape and a tap outside — a step of its own (G1-6)?** Yes, its own step, after G1-2. Do not put it in G1-2. Three conditions:
- It joins the merge boundary (§16.3, F20): G1-2 … G1-6 reach the batch together. 140 A and Q-K are ruled; a build that asks at a pick and not at ✕ must not go to his look.
- G1-2's helper is built for it now: it takes the forms to ask about and the control to hang from, and it closes nothing itself (see F12).
- Its list in the brief is short of what the rulings name: add the two OIL award editors (D3364 names D2176), the Tracker's "Edit details" dark surround (the drawing's 04y, F7), and the Leave War's phone-wide shield. The Leave War's `Sheet.tsx` is on G1-2's off-limits list, so G1-6 needs its own word on those files. Write the G1-6 line into the plan §16.3 with a size (my estimate 5–6 h) before G1-2 starts.

**2. A reading stated as his rule?** Yes, three in "What he ruled", all from D3413's "told on the page, not contradicted" list, which the row itself marks as readings: (a) "this question first, then the Tracker's"; (b) "a change he did not press asks nothing"; (c) a person's row named by his callsign (under "The card's words"). Also the keyboard line (Escape, Enter, Tab) is the design guide and D3225, not a G1 ruling. Fix: F11. More readings the brief does not name at all: F1, F2, F6, F7.

**3. A road to `closeOpen` the brief does not name?** Yes. Four code roads reach it: `doorwait.ts closeThenEnter` l.71 (the pick, the switch), `belltap.ts` l.83, `store.ts landThrough` l.200, `undo-wire.ts squadronRefusal` l.667. The presses the brief leaves out:
- **"Edit on 142 →"** on Admin → Users (`ui/UsersPanel.tsx editOnPress`, l.1001) — a third press of the pick, with no `from`; `pick.ts`'s own head names it.
- **The Input window's "Back to the admin view" chip** (`ui/InputWindow.tsx` l.1578, `skip` its own window) and the ☰ menu's switch line (`ui/Drawer.tsx` l.145) — the switch is not only the name badge (`ui/Shell.tsx` l.540).
- **The Undo's page landing, row 13** (`store.ts stepPage` l.318 → `landOwn` with the kept `STEP`) — it reaches door 4's own function.
- **The Undo's row 21** (`undo-wire.ts` l.667) — `closeOpen()` with no door at all.
- Every caller of the store's `setPage` while a squadron he only views is in view (the ☰ menu's page links `Drawer.tsx` l.117, the bar's `Shell.tsx` l.334, "Check my quals", `openAdminUsers`, `openWarAt`, `openNewPeriod`) — all through `ownFirst`.
Fixes: F4, F5.

**4. Size.** Bigger than 6 h. Ten presses over four roads, two menus and the bell's list each needing the card inside its own wrapper, the caret tracker, the carried answer threaded through four `again` closures, the choke point, the names table, and about eight cases at each door. **10–13 h.** Split it, one builder, one after the other (D3423: never two builders in the guard's core): **G1-2a** — the helper, the card, the carried answer, the choke point, the pick (bar, ☰, "Edit on 142 →") and the switch (three presses); **G1-2b** — the bell's four taps, the page door, the OIL list's card.

---

## Findings

### F1 — The card has nothing to hang from at most presses; the brief tells the ☰ menu to close first
**Place:** "How it works", the ☰ menu bullet. Code: `ui/Drawer.tsx` l.200–204 (the pick closes the menu when `pickWillAsk`), l.145 (the switch line closes the menu before the door), l.117 (a page link closes it straight after); `ui/SquadronMenu.tsx` l.73 (`setOpen(null)` before the door, then `btn.focus()`); `ui/topbits.tsx` l.74–84 (the bell's list closes on any press outside `.bell-list`, and on any Escape); `ui/AskCard.tsx` l.15, l.304 (`portal` draws into a window, sheet or page — never a menu or the bell's list); layers: the card 30 / 415 (`27-ask-card.css` l.7, l.12), the ☰ menu 440, the squadron menu 490, the bell's list 500 (`02-shell.css` l.62, l.220; `08-windows-tools.css` l.411).
**Failure:** told "`pickWillAsk` must also say yes", the builder closes the ☰ menu before the card. The pressed row is gone, so `AskCard` falls back to "no control" and stands the card at the top of a window — not "at the control pressed" (D3364, D1626), and not what he saw: round two drew the card inside the ☰ menu, hanging from Logout, the menu open. At the bar's menu the list is closed before the door, so the same happens. At a bell line a card drawn outside `.bell-list` closes the list the moment he presses Keep editing, and Escape on the card closes the list too — against "its list as it was". Drawn at the app's default layer it sits under all three.
**Fix — replace the ☰ menu bullet with:**
> **The card hangs from the control pressed, which stays on screen until it is answered (D3364, D1626; G1-0's drawing; round two's 02).** For every press below, nothing of the press's own tidying runs before the answer — no menu or list closed, no focus moved, nothing marked: the bar's list (`SquadronMenu.tsx pick`: not `setOpen(null)`, not `btn.focus()`), the ☰ menu's list, switch line and page links (`Drawer.tsx` l.117, l.145, l.200–204 — the menu is **not** closed for G1's card; `pickWillAsk` stays the Tracker's question's alone), the bell's list, the welcome card's "Check my quals". The card is drawn inside that menu's or list's own wrapper (`.sqm-wrap`, `.drawer-sqn` / the drawer, `.bell-list` — by a portal into the element, so `topbits.tsx` is not edited) and above its layer: 490 the bar's menu, 440 the ☰ menu, 500 the bell's list. Escape on the card answers Keep editing and reaches no other Escape listener (the menus' `escCloses`, the bell's list `topbits.tsx` l.81). The control is found by `ui/lastpress.ts lastPressed()` read as the card is raised — "Edit on 142 →", the OIL list's card and the Input window's chip have no `from`.
> **After the answer — the planner's readings, named for his look:** Keep editing closes the bar's menu and the ☰ menu (drawn so, 05 and 06A) and leaves the bell's list open, the line unread; Discard goes on exactly as the press does today (the bar's list closes, the ☰ menu stays open, D2384).
> **Proved in a browser, not jsdom:** one Playwright file — at the bar's row, the ☰ menu's row and a bell line, the point at the middle of "Keep editing" is that button (never the menu over it), at 402 × 874 and a desktop.

**For him (D1625, the plan's own P7 "drawn before those doors are built"):** the card has been drawn only at the bar's menu, Undo, Logout, a Users row and a sheet's ✕. Not drawn: at the ☰ menu's squadron row, a bell line, the lit bell, the name badge, the OIL list's card, "Edit on 142 →". The coordinator should have these drawn (a helper, an hour) and shown with G1's look, or say to him plainly that they follow the drawn rule.

### F2 — "The caret back in the box it was in": in the real app that box is never the focused one at the press
**Place:** "How it works", the Keep editing bullet; "Tests first". Code: `SquadronMenu.tsx` l.86–97 (the menu's button and rows are buttons), `ui/AskCard.tsx` l.280–290 (on closing, the card hands the keys back to its control).
**Failure:** to reach any of these doors he first opens a menu or the bell's list — that click already took the caret out of the form. At the press, the focused thing is the menu's row. A builder who saves `document.activeElement` at the door restores the row; a jsdom test that focuses the box and calls `pickSquadron()` passes. On the app, Keep editing leaves him with no caret and, on his iPhone, no keyboard — 142 A unbuilt, found by him. Second trap: iOS raises the keyboard only when the box is focused inside the tap's own handler; a builder who scrolls first and focuses on a timer gets a caret and no keyboard.
**Fix — replace the Keep editing bullet's second half with:**
> The caret goes back to **the last box he typed or picked in**, kept by one small listener of the app's (a new `ui/lastcaret.ts` in the shape of `ui/lastpress.ts`: on `focusout` of a typed box, the box and its selection). On Keep editing: if that box is still on the page and inside a form the card named, it is focused **inside the Keep editing press's own handler — never after a timer, a frame or a smooth scroll** (his iPhone's keyboard, 142 A), with `preventScroll`, its selection put back; the form is scrolled into view in the same handler, clear of everything pinned (round two's 06A: the top bar and Admin's own strip), only when it is out of view. **The builder's reading, named:** where that box is not in a named form (he only picked dates), the caret goes to the form's first changed box.
> **Tests press as a person does:** open the menu or the bell's list by a click, then click the row — never call the door function with a box focused.

### F3 — The carried Discard is lost at every bell door: `again` rebuilds its opts
**Place:** "Discard is carried with the press, in its opts as `skip` is". Code: `belltap.ts enterForLine` l.76 returns `'asked'` and runs `again()`; the callers' `again` closures take no argument and build new opts — `topstate.ts` l.88 (`() => bellTap(from)`, no opts at all), l.198–199 (`openNotice`), `belltap.ts` l.102 (`openBellRequest`), `OilDayList.tsx` l.148–150.
**Failure:** Discard → `again()` → the tap runs from the top with fresh opts → step 3a finds the same form → the card again, for ever; or the builder reaches for a module flag, which the brief forbids.
**Fix — add after that bullet:**
> At the bell's doors the press is run again by its caller (`again`), which builds its own opts. `again` therefore takes the carried answer and each caller hands it on: `bellTap(from, carried)`, `openNotice(n, carried)`, `openBellRequest(open, toast, carried)`, `openInput(r, carried)`. The answer lives only in that one call chain; a tap that is not run again (Keep editing, a line no longer his — `stillHis`) drops it. Test at each of the four: Discard → exactly one card.

### F4 — The choke point as written throws on two Undo roads G1-2 must not ask at
**Place:** "The choke point"; "Not G1-2's". Code: `undo-wire.ts` l.667 (row 21: `closeOpen()`), `store.ts stepPage` l.318 → `landOwn` l.151 → `landThrough` l.200 (row 13). The plan §16.3 G1-3: "the Undo's own page change is never given the question".
**Failure:** (a) a builder who puts 3a inside `landOwn` raises the card on an Undo's landing after the step has written — Keep editing then stops the page but not the Undo. (b) with `closeOpen` throwing when no answer is carried, every row-21 and row-13 test with a two-box form goes red, and the builder either weakens the check or builds G1-4 early.
**Fix — add to "The choke point":**
> Two roads reach `closeOpen` with no card in G1-2, each passing a named mark, never a missing argument: the Undo's row 21 (`undo-wire.ts` l.667) and the Undo's page landing (`store.ts landOwn` with the kept `STEP`). Each passes `{ asks: 'G1-4' }`; the choke point lets exactly that through and the roll-call lists both, so G1-4 removes the mark. Step 3a for the page door is asked in `ownFirst` (after its refusal and its wait, **before** `view.setPage(p)`), never in `landOwn`. The check is a new call on the test set-ups' checker (`state/guard.ts EntryChecker`, told as `closeOpen` starts) — at the entry itself the forms are already closed, so the entry check cannot see it; no test-only branch in app code.

### F5 — Three presses are missing from "The doors"
**Place:** "The doors G1-2 asks at", items 1, 2, 4. Code: as question 3.
**Failure:** "Edit on 142 →" is pressed from an open Users row — the commonest two-box form — and is tested by nobody; the chip's `skip` is not proved to leave the Input window out of the count.
**Fix:** item 1 gains "and Admin → Users' 'Edit on 142 →' (`UsersPanel.tsx editOnPress` — the row it is pressed in is the form at risk; the card hangs from the link)"; item 2 reads "the name badge, the ☰ menu's switch line and the Input window's 'Back to the admin view' chip (`skip`: its own window is never counted; another form open beside it is)"; item 4 gains "every caller of the store's `setPage` and `ownSquadronFirst` while his own squadron is not in view; **not** `stepPage` (F4)". Each gets the door's test set.

### F6 — "Bring it into view" is wider in the brief than his ruling
**Place:** "Off limits" (`usersOutOfSight`, `squadronsOutOfSight`, `calendarOver`, `winAbove`, `trackerBehindInfo` "are G1-2's to read for 'bring it into view'"). Ruling: 142 A — "scrolls the form back into view only when it is out of view".
**Failure:** the builder makes Keep editing change Admin's section, raise a window over the Calendar, or flip the Tracker's phone tab — moves he never ruled and never saw drawn; changing page would also be G1-3's door run backwards.
**Fix — add to the Keep editing bullet:** "His ruling covers scrolling only. Keep editing never changes the page. **The planner's reading, named for his look:** a form in Admin's other section shows that section; a settings window under the Calendar on a phone is brought to the front; a form on another page (the two Leave War panels that stay open) is left where it is, the card's second line having named it." **For him:** this is a product question — put it with G1's look, with a picture of the hidden-section case.

### F7 — Look A is not built; the brief points the builder at the old look
**Place:** "the card's look: his D3365, look A"; "Built cards to copy: `ui/AskCard.tsx`". Code: `27-ask-card.css` l.7–9 is today's lighter surface; `[QCARD-REDESIGN]` is open in `OUTSTANDING.md` (l.279, l.395), "a job of its own".
**Failure:** the builder either restyles `.askcard` (changing every question card in the app — another job's work, undrawn for those cards) or ships G1's card in the old look against drawings in look A, and the drawing check goes red.
**Fix — add:** "Look A for this card only, by one class on `AskCard` (`ac-panel`): surface `var(--panel)`, edge 1px `var(--edge-2)`, shadow `0 10px 28px rgba(0,0,0,.5)`, corner 12px, the question 13px bold, the second line 12px `var(--ink-3)` (round two's README). No other card changes; `[QCARD-REDESIGN]` makes it the default. Say in the report that two looks stand until then."

### F8 — The event's draft under its presets is lost unasked, and the brief's check cannot fix it
**Place:** "Carried …", the survey's finding 2. Code: `leavewar/ui/EventSheet.tsx` l.321–322 — the presets are a different `<Sheet>` with no `count`; the event's own sheet (l.410) is not mounted while they show.
**Failure:** the answer to "is the count still in the list" is no. The fix is in a file the brief marks read-only, so the builder stops or leaves it.
**Fix — replace that bullet with:** "The presets view opened from the event sheet (`presets === false`) hands no count (`EventSheet.tsx` l.322): the coordinator has the G1-1 helper pass the event draft's own count on that `<Sheet>` before G1-2 starts; G1-2 only tests it (an event half filled, its presets open, a pick → the card)." **Precondition for the whole brief:** in this working copy only five war sheets carry a count (`ManningSheet`, `Matrix`, `ReqNameForm`, `ReqPanel`, `WarSheet`); the helpers' eight are not joined. G1-2 starts from the commit that has them. The reports' path `C:/…/scratchpad/…` cannot be opened — give the full path or the plan section.

### F9 — A box that says its own refusal when left will say it under the card
**Place:** "The form is closed by step 6 … `closeOpen` already blurs the focused box first". Code: `ui/guard.ts` l.391–393 (the blur is inside `whileClosingForDoor`); `SquadronMenu.tsx` l.69–72 (the fault KR-3 met: a box left outside the closing "said its own warning").
**Failure:** on his iPhone a tapped button takes no focus, so the box still holds the caret at the press. The card takes the keys → the box is left **outside** the closing → a box that saves on leave saves then (before any answer), and one that refuses its value (a plan's name emptied, a preset's name) raises its note under the card and may put its old value back; Keep editing then returns him to a form that is not "as it stood".
**Fix — add a test and a line:** "The card taking the keys leaves the focused box before the answer. State and test, Safari's way (the box still focused at the press): a box that saves on leave is saved on 142 once, at the card, and not again at Discard; a box that refuses its value (a plan's name emptied) says nothing while the card stands, and after Keep editing still holds what he typed. If the builder cannot get both without changing that box's own file, STOP and report — do not pick one."

### F10 — Two test lines would be written wrong
**Place:** "Tests first".
- "the ☰ menu and the bell list never under the card" is the wrong way round. Fix: "the card never under the ☰ menu, the squadron menu or the bell's list" (and see F1: a browser file).
- "the focused blur-only boxes saved into 142 at a pick" — both boxes live in Leave War sheets, which a press on the bar closes first through the sheet's backdrop (G1-0's finding 2), so the pick is reached only by the keys. Fix: "…at a pick made by the keys (the sheet's backdrop takes a pointer's press — G1-6)".

### F11 — Readings in "What he ruled"
**Fix — in that section**, move to "Readings to name": "where both are due at one press, this question first, then the Tracker's"; "a change he did not press asks nothing"; "a person's row is named by his callsign". Mark each "told on the page, not contradicted (D3413's row) — a reading". Under "Keyboard" add "(the design guide and D3225 — a press off the card is Keep editing — not a ruling of G1's)".

### F12 — The helper's shape is left open, and four later steps reuse it
**Place:** "One helper, `askDiscard(…)`".
**Failure:** built to call `formsAtRisk(skip)` itself and to know only the squadron doors, it is rewritten by G1-3 (a `which` filter), G1-4, G1-5 and G1-6 (one form, closed by its own ✕) — in the file D3423 says no two builders share.
**Fix:** "`askDiscard({ forms, at })` → a promise, true for Discard: the caller hands the forms at risk and the control; the helper counts nothing, closes nothing and knows no door. One card at a time: a second call answers the first Keep editing. While it stands it re-reads on every store notify: the person signed in changed, or none of its named forms is still open, or the squadron in view moved → Keep editing, dropped. Its open state is in `ui/pops.ts`'s reset list, so a sign-out closes it."

---

## For him (product questions, not brief fixes)
1. F1 — whether the undrawn placements (the ☰ menu's row, a bell line, the name badge, the OIL list's card, "Edit on 142 →") are drawn for him first.
2. F6 — what Keep editing does for a form that scrolling cannot reach (Admin's other section; under the Calendar on a phone; another page).
3. F2 — where the caret goes when the last box he was in is not in the form (the first changed box is the reading).

## Not found, said so
- No fault in step 3a's place, the carried answer's life, or step 6 closing the form: each matches §16.2 and the code's order.
- Nothing checked in a browser; no test run.
