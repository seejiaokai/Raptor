# KR (his D2825) — the walk's open points settled against his rulings

Input: `kr-scenarios-combined.md` (O1–O18, C1–C7). Rulings read whole with the shell's grep in the live checkout's
`.claude/decisions-full/`, `DECISIONS-ARCHIVE.md`, `OUTSTANDING.md`; code read in the reading copy `D:/rr/a300-scen`
(KR-3 only). The KR-4 brief is removed from the reading copy, so KR-4's doors are taken from the plan
(`raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §5, §11, §13, §14).

**Tally: SETTLED 15 · READING 8 · technical (the host's) 1 · HIS QUESTION 1, conditional (KR-Q1, already drafted and
held — put only if the walk reaches one of its presses).**

---

## What depends on KR-4 (read first)

In the copy `ui/guard.ts NO_BLOCK_DOORS = {'pick','toMember','toAdmin'}` — only the pick and the view switch go through
with open work. Every other door still asks `whatIsOpen()` and REFUSES for an open window. The plan says KR-4 converts
them all and deletes `NO_BLOCK_DOORS` (§11 KR-4); the one merge boundary is after KR-4 (§14 risk 8). Per §5's table, after KR-4:

| Door | After KR-4 (plan §5) |
|---|---|
| a bell line, the lit bell, the bell's OIL tap, the SANS reminder, a holiday's line (`belltap.ts enterForLine`, `openBellRequest`; `topstate.ts bellTap`/`openNotice`) | `closeShown()` → steps 6–7: open work closed (box blurred first, saving into its own squadron), then the entry; refused only for "Not saved" |
| the page door, `ownSquadronFirst`, the landing's second ask (`store.ts landOwn`, `landAfterAsk`, `ownFirst`) | steps 6–7 inside the landing |
| the OIL list's card (`OilDayList.tsx openInput`, `skip: ['oilday']`) | the list stays open, re-keyed to the squadron entered, its picks reset (R10 — the planner's reading) |
| Undo / Redo row 21 (`undo-wire.ts squadronRefusal`) | synchronous: runs 2 (Not saved), 6 (close) and the step — NOT 3 (save wait), 3b, 4 (Tracker question) or 7 — a known limit filed for group B's Undo (D2636; §14 risk 7) |
| Undo / Redo row 13 (`store.ts stepPage` → `landOwn`) | the full order through the landing |

Not in KR-4: D2827 B (Edit chart layout at the switch on his own squadron) is **KR-6** (§9, §11) — `trackerEndArrange`
is not in the copy. If the walked build stops at KR-4 or KR-5, W31's badge case is KR-6's, not a fault (see C5).

---

## The open points

### O1 — Which build is walked — SETTLED (technical, the host's)
- Rulings: D2825 makes every bell route, the page door, the card and the squadron-changing Undo go through; the copy
  (KR-3) still refuses them. Plan §11/§14 risk 8: one merge boundary, after KR-4.
- EXPECTED: walk only a build that holds KR-4 (check: `NO_BLOCK_DOORS` gone from `ui/guard.ts`, or the KR-4 commit on
  the branch). A KR-3 build fails W15–W25 and parts of W34 for the wrong reason. If KR-6 is not in it either, W31's badge
  case is recorded as KR-6's (C5).

### O2 — The Retry note's ending at each door — SETTLED
- Rulings: D2627 A13 (his words: "Blocked: press Retry to save your changes, then pick 149." / "…then switch to the
  member view." / "…then switch back to the admin view." / "…then press this line again."); D2996 (the pick, switch, line
  endings); D2627 A8 (the bell's ending "…then press the bell again."); D2729 (section 1 built as its page drew it — the
  Undo ending "…then press Undo again."); `OUTSTANDING.md [KR-Q1-HELD]` (Redo, the OIL card, a press naming no door —
  held, silent).
- Code (`ui/guard.ts GUARD_ENDINGS`, `guardEnding`; door names in `topstate.ts`, `belltap.ts`, `OilDayList.tsx`,
  `store.ts`, `undo-wire.ts`):
  - pick (bar, ☰, **and "Edit on 142 →"**, which is the pick door) → "…then pick 142." (the number picked);
  - badge / ☰ switch → "…then switch to the member view." / "…then switch back to the admin view.";
  - a bell line, **the holiday's line and the SANS reminder** (all door `line`) → "…then press this line again.";
  - the lit bell **and the bell's OIL tap** (door `bell`) → "…then press the bell again.";
  - Undo → "…then press Undo again.";
  - **the OIL list's card (`card`), the page door (`page`) and Redo → refused with NO note** (ending null — held, KR-Q1).
- EXPECTED: those words exactly, the lead always "Blocked: press Retry to save your changes", never "Not saved" in it.
  The silent three are AS BUILT, not a fault. If the walk reaches one of the silent three by ordinary presses, record it
  — that is the trigger in `[KR-Q1-HELD]` to put KR-Q1 to him (see O14).

### O3 — The chip's window: does it keep what was typed? — READING (moot: see O4)
- Rulings: none on the window's contents after the chip. D2389's chip rests on a window held by the member-view switch;
  D2403 and D2405 leave no press that holds one.
- Code: the chip passes `skip: ['inputedit','inputdlg']` (`InputWindow.tsx CHIP_SWITCH`), so the window stays mounted;
  its draft is the component's own state, not reset by the switch — it would keep the words (the reading).
- Walker: unreachable (O4), so nothing to record. If somehow reached: record what the window shows; not a fault either way.

### O4 — Is the chip reachable by ordinary presses? — SETTLED: NOT REACHABLE
- Rulings: D2389 (the band and chip for a window held by the switch) — narrowed by D2403 ("shows only where the view
  changes without his press") and D2405 ("no case is left for this band; the build removes it"); D2825 closes the window
  at the switch. Plan §5 table: "the chip's skip = 'left open' (no press reaches it, B16)".
- Code: the chip draws only while `heldMv = held && heldByMemberView(openedSqn)` and `!win` (`InputWindow.tsx` ~l.917,
  `liftChip`). Opening his own input in the member view (Fable's route) is not "held" — no chip.
- EXPECTED: W14 and W36's chip half → **NOT REACHABLE BY APP CONTROLS** (Astra's handling), never PASS; the unit tests
  carry it.

### O5 — Undo greyed on another squadron vs "Undo brings that squadron" — SETTLED (W22 as written is not a route)
- Rulings: D2593 — "Undo and Redo reach only the squadron in view: a step made on another squadron waits, and is there
  again when that squadron is picked"; D148 (own changes only). D2825: "an Undo that changes the squadron" goes through.
- Code (`undo/timeline.ts inUnitView`, `ownStepInView`; `perms.ts pageUnit`): with Plan of 149 picked, Hunter's own
  pages ARE 149's, so a 142 Inputs step waits — Undo on 149 takes his latest 149 step or nothing; it never brings 142.
  An own-page step of his own pages' squadron is his "wherever he presses" only where his own pages stay 142's — i.e.
  with a squadron he only **Views** (150) picked, or in the member view.
- EXPECTED for the walk: (a) W22's run as written → Undo on 149 does NOT undo the 142 leave and does not change squadron
  (record what Undo shows — greyed, or 149's own step); (b) the real squadron-changing Undo, **row 13**: Hunter files
  an input on 142, picks **150** (View), opens ALL AVAIL / Insights there, presses Undo → 142 in view on Inputs, the
  input gone, the show-only windows closed, no note (D2825, D2596, D2597); Redo from there as offered; (c) **row 21**
  is W23. Whether the top-bar Undo is visible on 150's View-only Sched on a phone: record it; none visible = route not
  walkable on that size, not a fault.

### O6 — An import stopped for good after Stay — READING
- Rulings: none. D2825 keeps the Tracker's question; Stay means "nothing more closed, nothing changed" (D2627 A20).
- Code/plan: §5 step 3b — a Tracker prompt (`dlg`) must end before the switch question can draw (`onBeforeTrackerSwitch.ask`
  returns false while `dlg` is up); the bridge bumps `sessionSerial` so the import's `ended()` stops it; R4: "a prompt
  is open work, gone even if he then answers Stay".
- Walker: record — after Stay, 149 stays, the first chart saved once, the third not imported, no further prompt. Not a
  fault. What I would do: keep it (one prompt at a time is the only way to draw the question; nothing saved is lost,
  the file can be imported again).

### O7 — A new calendar note kept with no people — SETTLED
- Rulings: D2838 — "A box that saves itself when he clicks away (a plan's name, **a calendar note** — no Save button)
  keeps what he typed at a squadron switch: it is saved into its own squadron first"; D2825 — the rest closes "as within
  one squadron" (half-done picks dropped).
- Code: `inputsday` closes by `closePop()` — the ✕'s own path (`showDay(null)` → `settlePick` → `cancelPick` →
  `finishNewNote([])`).
- EXPECTED: the note's words on 142 once, the unfinished picker's people not applied (exactly what the ✕ does within one
  squadron); nothing on 149 or 150; no note.

### O8 — A value the box refuses (empty / duplicate plan name, duplicate preset) dropped silently — READING (data settled)
- Rulings: D2838 keeps a self-saving box's value; "if that save fails, the switch is stopped" means a failed store save
  ("Not saved", D2594), not a value the box itself refuses. D2825: "no note".
- Code: `DraftsModal.tsx commitName` — the rename refused, the plan keeps its old name; the warning ("A plan needs a
  name" / "Another plan on this day already has that name") is skipped while `closingForDoor()`; `EventSheet.tsx
  boxDone`/`typesBack` the same, and the sheet is not held open.
- SETTLED part: the stored name / preset stays as it was (the box never stores a refused value, within one squadron
  either). READING part: no warning toast at a door (the planner's R2). Walker records the toast's absence; not a fault.

### O9 — Add event's name question cancelled at a door, not restarted after Stay — READING
- Same as O6 (plan §5 3b, R4). Walker records: after Stay the earlier chart edit is kept, the abandoned addition is not
  restarted, no delayed second prompt. Not a fault.

### O10 — A second press while a door waits; a door pressed while the Tracker's question stands — READING
- Rulings: D2627 A9 — "a pick waits for a save in flight only until it lands or 'Not saved' shows, then goes through or
  is refused with the Retry note — never waiting without end"; D2742 (the wait built). Nothing on a second press.
- Code: `store.ts switchRoleView` → `dropDoorWait()`; `pick.ts` the same — a new press drops the waiting one (plan §5
  step 7, "a press meanwhile drops the wait"); a door by the keys under a standing Tracker question answers the old one
  Stay and asks its own (step 4, R5).
- Walker: record what is seen; EXPECTED by the reading: he ends where the last press takes him (or stays on 142 if the
  last press was not a door), one question at a time, never two, never a dead screen, the time stored on 142 only.
  Not a fault unless two squadrons' pages mix or a question is left with no way out.

### O11 — Edit chart layout at the switch — SETTLED (= C5)
- D2827 B: "'Edit chart layout' left open, nothing moved, closes at the member-view switch on his own squadron too, as on
  another." Built in **KR-6**, not KR-4 (no `trackerEndArrange` in the copy). EXPECTED: closes; if the walked build
  lacks KR-6, record "KR-6 owed", not a KR-3/KR-4 fault. A pick of another squadron closes it anyway (the Tracker follows
  the pick, D2395).

### O12 — The creation-Undo (151) — SETTLED
- Rulings: D2825 ("an Undo that changes the squadron go[es] through"; sets aside D2654 E7's refusal); D2594 (Not saved
  still refuses); D2636 (group B's Undo deferred to him).
- EXPECTED (W23): 151 gone from Schedules, 142 in view, Logic not in edit mode, the Calendar draft not stored, the value
  typed on 151's Logic never on 142, no note; Redo offered, restoring 151 once without the draft.
- Known limit, NOT a KR fault (plan §14 risk 7, filed for group B — D2636): row 21 does not wait for a save, does not
  ask the Tracker's question, and has no save-after-close wait. Record those apart.

### O13 — "Not saved" at Undo / Redo (and the OIL card) — SETTLED (expected) · reachability recorded
- EXPECTED if reached: Undo → refused, "Blocked: press Retry to save your changes, then press Undo again." under Undo,
  nothing closed; Redo and the card → refused with no note (KR-Q1-HELD).
- Reachability: a ?savefail tab fails the very change Undo would take back, and "Not saved" refuses the pick needed to
  stand on 150 or 151; the Undo list does not survive a reload into ?savefail. Walker tries only ordinary presses; if
  none reaches it, NOT WALKED (no planted state — D2955 for code typed in the browser's tools); the unit tests D2 carry it.

### O14 — "Not saved" at the page door from 150 — HIS QUESTION, CONDITIONAL (KR-Q1, already drafted)
- Rulings: D2594 (refused); D2627 A18's ending ("…then press Check my quals again.") was ruled for the window refusal
  D2825 set aside; the Retry ending for the page door, the card and Redo is `[KR-Q1-HELD]` — open, held by the
  coordinator because "no button reaches any of them today"; its own To do: "put it to him if a later change makes one
  reachable".
- Code: the page door's door name is `page` → `guardEnding` null → refused silently.
- EXPECTED as built: refused, nothing changes, **no note**. Reachability: Hunter on 150 (View) has only View-only Sched
  and Help (D2381); a "Not saved" must arise from a write ON 150 (try what Help or the bell offers — e.g. marking lines
  read — and record whether any raises "Not saved"); never fail first on 142 and pretend.
- If — and only if — the walk reaches it: the question to him (the drafted card in
  `docs/superpowers/briefs/2026-11-27-msq-s1-round-kr-draw-report.md` on chat 204's branch): *"Hunter's save has failed
  ('Not saved' with Retry is up). He is looking at 150's schedule and taps a bell line of his own 142 input. The tap is
  stopped, as you ruled — should the grey note say 'Blocked: press Retry to save your changes, then try again.' as every
  other stopped press does, or say nothing?"* Recommended: say it (one rule everywhere).

### O15 — His own midnight move with a held window — SETTLED (= C6)
- D2836: "A window held since his own midnight move (typed in, never saved) closes at his pick of its squadron, its words
  dropped, no note."
- EXPECTED if walked: as D2836. Route: the app has no date switch (`storage/boot.ts` reads only `?fresh`, `?nostore`,
  `?savefail`); only a real midnight with the page kept open reaches it; no browser-code clock (D2955), no changing the
  PC's clock (a system setting). Otherwise NOT WALKED, the unit tests carry it.

### O16 — A cross-squadron card on the OIL list — READING
- Rulings: none for the card's case. D2403's reading "the OIL list counts as a window"; D2825 "what is open closes".
- Code/plan: `OilDayList.tsx openInput` → `enterForLine(..., 'card', {skip:['oilday']})` — the list is left open and
  re-keyed to the squadron entered, its picks reset (R10, the planner's reading, §13).
- Walker: try both routes (a moved man's open input — D2621/D2835 make his inputs follow; a borrowed man's input on a
  149 day); if neither reaches a card of another squadron, NOT WALKED with the roads tried. If reached: record whether
  the list stays open and re-keyed (the reading) — not a fault either way, unless old picks are applied to the other
  squadron's inputs (that would be a real fault: data in the wrong squadron).

### O17 — A holiday "waiting for a leave period" — SETTLED
- Rulings: D2837 ("dropped at a squadron switch, the form closing with no note, as its ✕ already drops it"); D2900 (the
  form's words: "It is kept only while this window stays open, and saved by itself as soon as a leave period covers
  it."); D2825 ("as within one squadron") for a changed saved one.
- EXPECTED: Fable's route is genuine (a new holiday on a date no leave period covers): the words above shown, then the
  door → dropped, no note, none appears later when a leave period is made. A saved holiday's dates changed into an
  uncovered year is also an ordinary route — try it; if the form says it is waiting, the door drops the change and the
  saved holiday stays as it was. If it never says waiting, record it — nothing manufactured.

### O18 — Which control is the page door while 150 is picked — SETTLED
- D2381: "While a squadron he holds only View of is picked, a person's top bar and ☰ menu offer only that squadron's
  View-only Sched, read only, and Help … picking his own squadron brings them all back." The store's landing names the
  presses that open his own pages from there: a bell line, a link, the OIL list, "Check my quals" (`store.ts
  landOnOfferedPage`).
- EXPECTED: no Inputs tab or ☰ page entry on 150 — its absence is ruled, never MISSING. The page door is reached by a
  bell line of his own input (W21) or "Check my quals" where shown (D2627 A18: nothing built for it if the card stays
  at home); picking 142 is the pick door, not the page door. W20 and W44's "press the page that brings 142 back" use
  those.

---

## The contradictions

### C1 — The bell's OIL tap: what opens — SETTLED: Astra (A15)
- D769: "a tap on the bell still goes straight to an OIL question"; D2621: "a bell line about such an input brings its
  squadron into view first, then opens it". Code `topstate.ts bellTap`, `oilHit` branch: enter the input's squadron,
  then `openInputOnPage` with the toast "Weekend/PH work — confirm your OIL" and the OIL question.
- EXPECTED: the input's squadron first, then THAT input opens with its OIL question. Fable's "that day's OIL list" is the
  **holiday's line** (W17, D2627 A19, D783). Set-up note: an own input on a day a holiday's line already covers does NOT
  take the bell's tap — it falls through to the bell's list (`bellTap`, D782/D783) — so W18 needs Astra's set-up (an own
  non-working-day input needing OIL, no holiday over it), not Fable's.

### C2 — The ☰ menu after a successful pick — SETTLED: Fable (B2 / B10)
- D2384: "a pick switching the squadron with the menu staying open and its pages changed at once"; D2642: "On a phone,
  the squadron number's two fades wait until the ☰ menu has closed". Code `Drawer.tsx pick`: closes only for a refused
  pick (D2627 A16) or one that will ask the Tracker's question.
- EXPECTED: menu stays open, pages changed at once behind it, the two flashes when he closes it. A refused pick closes
  the menu, the Retry note at the foot. Astra's "destination appears after the menu closes" is wrong.

### C3 — The chip's window contents — neither (the chip is unreachable — O4)
- W14 → NOT REACHABLE BY APP CONTROLS. Astra's conditional handling is the right one; the "kept" expectation is not
  ruled (O3).

### C4 — Reaching a door under a sheet's shade by the keys — READING (neither ruled)
- No ruling on it. D2955 bars only code typed in the browser's tools; the keys are the app's own controls, and the plan
  designs for this case (§5 3b: "by the keys — its shade covers the bar").
- EXPECTED for the walker: press Tab from the open sheet; if focus genuinely reaches "Schedules" (no script, no forced
  click), it is a real route — walk Fable's case. If the sheet keeps focus inside it, record the boundary (Astra's rule)
  and the case is NOT WALKED; a sheet that keeps the keys is not a fault of this build.

### C5 — Edit chart layout — SETTLED: Fable's EXPECTED (D2827 B), with Astra's scope note
- D2827 B rules it closes at the member-view switch on his own squadron too. KR-6 builds it (not in the copy). Record it
  as KR-6 owed if the walked build lacks KR-6.

### C6 — The midnight move — SETTLED: D2836's EXPECTED; the two handlings agree
- Walk only across a real midnight with the page kept open; otherwise NOT WALKED, unit tests carry it (O15).

### C7 — Sizing — technical, the host's (D607, D608: the host sizes the walk; the walk ledger)
- No ruling decides. What I would do: both sizes wherever the door is a phone route (☰, bell list, badge) or focus /
  keyboard decides the outcome (W1–W6, W10–W13, W15–W24, W34, W37, W42, W44, W46 — D1281's phone pictures); one desktop
  pass where the build changes nothing on screen (W32's regression, W35, W41, W49).

---

## Other notes for the walker's brief

- Not findings: data only already stored (D56); a road needing code in the browser's developer tools (D2955); two or
  more boxes dropped silently ("Discard what you typed?" is G1's — D3349, D3613, not built).
- Settled by rulings, not open: D2838 (self-saving boxes saved into their own squadron — W1, W3, W5, W6's remarks, W28's
  Logic value); D2837/D2900 (W29's waiting holiday); D2596/D2597 (show-only windows close); D2627 A4 (edit modes end);
  D2627 A16 (☰ closes after a refused pick); D2627 A11 (a refused line stays unread, its list open); D2592 (Logout asks,
  never refused — W35).
